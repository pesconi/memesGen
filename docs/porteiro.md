# Porteiro automático (entrega I1)

O porteiro decide, antes de cada cena da fila, se o PC pode gerar agora. Ele faz as seis perguntas da seção 3 do
plano, na ordem, e para no primeiro "não". O motivo de cada espera vai para o histórico da fila
(`evento = 'porteiro_espera'`) em linguagem simples, só quando muda.

| # | Pergunta | "Não" quando |
|---|---|---|
| 1 | Pessoas | alguma foto do pedido sem autorização válida (ganha efeito na fase B, com `podeUsar` do registro de consentimento; hoje não há fotos de pessoas) |
| 2 | Permissão | o pedido não foi autorizado **nesta versão do roteiro** e não é horário da janela noturna |
| 3 | youtubeGen | trava de render em uso, linha renderizando ou na fila, Short escolhido sem render; ou livre há menos de 10 min seguidos |
| 4 | Memória | RAM livre abaixo de 12 GB ou do mínimo em vigor no youtubeGen (o maior dos dois); memória de vídeo abaixo de 20 GB |
| 5 | ComfyUI | não responde (3 tentativas), fila não vazia (geração manual); à noite, ComfyUI que não foi aberto pelo memesGen |
| 6 | Tempo | pela janela noturna, a cena não termina antes do fim da janela pelo pior tempo medido (piso de 15 min) |

Na dúvida, não gera. Logo depois de enviar a cena, as perguntas 3 e 4 valem de novo. Durante a geração o
porteiro olha o youtubeGen a cada ~2 s: se ele pedir o PC, a cena é interrompida, a memória é liberada até o
mínimo dele e a cena volta à fila (`cedeu o PC: …` na tentativa).

## Como lê o youtubeGen (somente leitura)

- O endereço do banco é lido na hora de `C:\Projects\youtubeGen\.env.database` (ou de `YOUTUBEGEN_DATABASE_URL`),
  nunca copiado para cá. Pasta diferente: `YOUTUBEGEN_DIR`.
- Cliente Postgres próprio (`src/pg.ts`, sem dependências): só endereço local, só SCRAM-SHA-256 com a prova do
  servidor conferida, sessão aberta com `default_transaction_read_only=on`, e o cliente recusa qualquer SQL que não
  seja um único `SELECT`/`WITH`/`SHOW`. Prazo de 3 s por operação.
- **Sinal 1, travas:** as travas de sessão `render:one-at-a-time` e `export:one-at-a-time` em `pg_locks`.
- **Sinal 2, linhas:** `scene_assembly_renders` e `project_video_exports` (`queued`/`rendering`, pulso de 15 s;
  sem atualização há mais de 120 s = linha esquecida), `short_renders` (`rendering`/`checking`, sem pulso; mais de
  45 min = esquecida), `own_shorts` em `making` com trava válida, e Shorts escolhidos ainda sem render (na janela
  noturna dele, todos; fora dela, só os pedidos "renderizar agora").
- Linha esquecida é ignorada e registrada uma vez (`porteiro_linha_esquecida`).
- Também lidos: `render.freeMemoryGb` (padrão 7, faixa 2–32, teto de 60% da RAM), `render.nightStart` e
  `render.nightEnd` (padrão 0h–7h).
- Antes de cada conexão nova, confere que as tabelas e colunas usadas existem. Se o formato mudou, não gera e avisa.
- Banco desligado: não gera e avisa (desligado não prova PC livre). Durante uma geração, banco desligado não faz
  ceder: sem o banco o youtubeGen também não renderiza.

## Uso

- `npm start` usa o porteiro automático. `FILA_PORTEIRO=basico` volta ao portão simples (só para teste).
- Autorizar um pedido: `POST /pedidos` com `enviar`, ou `POST /pedidos/:id/enviar`. A autorização vale para a versão
  do roteiro daquele momento; mudar o roteiro exige autorizar de novo.
- A janela noturna do memesGen fica desligada até a I3 (`janelaNoturna: null`); à noite, só com o ComfyUI aberto pelo
  memesGen (I2).
- `npm run porteiro:vigiar` mostra os dois sinais a cada 2 s, sem escrever nada e sem mostrar endereço nem senha.
  `-- --uma-vez` lê uma vez e sai.

## Aceite com renders reais (pendente)

Com o youtubeGen ligado: rodar `npm run porteiro:vigiar` e, no youtubeGen, renderizar uma cena 1, uma exportação e
um Short, um deles parado à espera de memória. O vigia deve mostrar a trava e a linha de cada um e, ao terminar,
"youtubeGen livre".

## Limites conhecidos

- Shorts escolhidos sem render seguram o PC na janela noturna do youtubeGen mesmo que o trabalhador dele esteja
  desligado (conservador, de propósito).
- A pergunta 1 aceita tudo até a fase B ligar o registro de consentimento (`ConfigPorteiro.pessoas`).
