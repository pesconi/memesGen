# Fila durável (entrega 2.1)

Serviço local que guarda os pedidos de meme num banco SQLite e manda uma cena por vez ao ComfyUI.
Código em `src/`, testes em `test/` (com um ComfyUI simulado, sem GPU).

## Stack (decisão técnica)
Node 24 com TypeScript rodando direto (remoção de tipos), **zero dependências npm**: `node:sqlite`,
`node:test`, `node:http` e `fetch`. Ambiente isolado: nada é instalado fora desta pasta e não há
`node_modules`. Regras do código: imports com `.ts`, sem enums, namespaces nem propriedades de
parâmetro no construtor. Banco real em `data/fila.db` (fora do Git).

## Comandos
- `npm test` — 28 testes (fila, trabalhador com ComfyUI simulado, queda real do serviço).
- `npm start` — sobe o serviço em `127.0.0.1:8790`. Variáveis: `FILA_DB`, `FILA_PORTA`, `COMFY_URL`, `FILA_POLL_MS`.

## Estados
Cena e pedido: `rascunho`, `aguardando`, `gerando`, `pausada`, `pronta`, `falhou`, `cancelada`.
O estado do pedido deriva das cenas; rascunho, pausada e cancelada só mudam por ação do usuário.
As cenas de um pedido rodam em ordem.

## Garantias
- **Nunca duas em geração:** índice único parcial `uma_cena_gerando` (`WHERE estado='gerando'`); o
  próprio banco recusa. Um só serviço por banco (tabela `servico`, pid + pulso; segundo serviço sai).
- **Sem duplicar nem perder:** o `prompt_id` (UUID) é gravado em `tentativas` **antes** de enviar ao
  ComfyUI e vai no corpo do `/prompt`. Ao reabrir, a cena que ficou `gerando` é adotada: consulta
  histórico e fila do ComfyUI e termina como pronta, continua esperando, ou (3 consultas sem rastro)
  vira `interrompida` e volta à fila. Falha no envio mantém a tentativa aberta e a consulta decide.
- **Tentativas:** limite de 2 falhas por cena. Interrupções (queda de GPU, serviço morto, pausa) não
  contam como falha, mas há teto de 5. `refazer` zera as duas contagens.
- **Falha isolada ≠ servidor morto:** só 3 consultas seguidas falhando **e** porta fechada.
- **Falha de GPU** (`HIP`, `unspecified launch failure`, `out of memory`…) é tratada como interrupção.
- **Depois de cada cena:** `free_memory`; a cada 2 cenas (ou após queda) chama `reiniciar`, se o cliente
  tiver. O reinício real do ComfyUI fica para a 2.4 (ainda é só um gancho).
- **Para ceder (pausar/cancelar):** interrompe, espera até 30 s a fila parar (senão `matar`, se houver),
  libera memória e espera até 5 s a RAM voltar (35 s de reserva).
- **Portão básico** antes de cada cena: RAM livre ≥ 12 GB, VRAM livre ≥ 20 GB, fila do ComfyUI vazia.
  `npm start` usa o porteiro automático da I1 ([porteiro.md](porteiro.md)); o básico só com `FILA_PORTEIRO=basico`.

## API (só em 127.0.0.1; recusa Origin e Host não locais, contra páginas da web)
`GET /estado`, `GET /pedidos`, `GET /pedidos/:id`, `POST /pedidos` (`enviar:true` opcional),
`POST /pedidos/:id/{enviar,pausar,retomar,cancelar}`, `POST /cenas/:id/refazer`.

## Pontos em aberto para a 2.4
Confirmar no ComfyUI real que `prompt_id` informado pelo cliente é respeitado (o trabalhador já
ajusta se ele devolver outro) e implementar o reinício a cada 2 cenas com um ComfyUI gerenciado.
