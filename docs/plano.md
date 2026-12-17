# Plano da fábrica de memes

Base: [viabilidade.md](viabilidade.md). Decisões: [decisoes.md](decisoes.md).

## 1. Painel

**Próxima: 2.2 — registro de autorização por pessoa e foto.** 2.1 concluída em 2026-12-17 (fila SQLite em `src/`, `npm test` com 28 testes passando, matar o serviço no meio não perde nem duplica cena; desenho em `docs/fila.md`; sem aceite humano pendente). 1.3 concluída em 2026-12-17 (aceite pendente: assistir `prontos/2026-12-17-zinco-delivery.mp4`, 3 cenas, 15 s, 1080x1920, com som, e conferir imagem e som; ffmpeg 9.1 Gyan instalado via winget; ver Resultado da 1.3). Antes: 1.2 concluída em 2026-12-16: 6 tempos completos, mediana 6 min 42 s (sem ficha de RAM); cancelar leva até 23 s e liberar memória até 4 s; tabelas em `docs/viabilidade.md` seção 3.1. Aceites pendentes da 1.2: abrir os clipes de teste e conferir imagem e som; D4 respondida e testada: decodificador leve reprovado (RAM a 0,2 GB, PC travou uma vez), fica o padrão. 1.1 concluída em 2026-12-16 (Claude conectado ao ComfyUI 0.49.1 em 127.0.0.1:8188; aceite pendente: aprovar o servidor comfy-mcp no próximo Claude Code aberto neste projeto). Nenhuma decisão pendente impede as entregas 1.2 a 2.4.

| Entrega | O que o usuário ganha | Depende de | Decisão do usuário | Estado |
|---|---|---|---|---|
| 1.1 | Claude conectado ao ComfyUI local | — | — | concluída (aceite: aprovar o comfy-mcp) |
| 1.2 | Clipe de teste e tempos confiáveis | 1.1 | D4 (decodificador leve testado e reprovado); RAM não precisa comprar | concluída (aceite: ver clipes; D4) |
| 1.3 | Comando `/meme`, da ideia ao vídeo pronto | 1.2 | — | concluída (aceite pendente) |
| 2.1 | Fila que sobrevive a reinício | 1.3 | — | concluída 2026-12-17 |
| 2.2 | Registro de autorização por pessoa e foto | 2.1 | — | a fazer |
| 2.3 | Porteiro: regra de ouro e leitura do youtubeGen | 2.2 | — | a fazer |
| 2.4 | Geração que cede o PC ao youtubeGen | 2.3 | — | a fazer |
| 2.5 | Primeira noite automática | 2.4 | D1 (regra da noite) | a fazer |
| 3.1 | Mesmo rosto em todas as cenas | 1.3 | D2 orienta os modelos; aprovar a semelhança | a fazer |
| 3.2 | Música, voz e legendas | 1.3 | — | a fazer |
| 4.1 | Painel local para pedir e aprovar | 2.5, 3.1 | — | a fazer |
| 4.2 | Roteiro automático, sem abrir o Claude Code | 4.1 | D3 (roteirista) | a fazer |
| 4.3 | Atendimento a clientes | 4.1, 4.2 | D2 (uso ou venda) | a fazer |

## 2. Como o sistema vai funcionar

```text
fotos + descrição
   -> autorização das pessoas conferida
   -> roteirista escreve as cenas
   -> fila (pedido > cenas)
   -> PORTEIRO: antes de cada cena
   -> ComfyUI gera 1 cena  <- VIGIA: youtubeGen pediu o PC? cancela e devolve à fila
   -> ffmpeg junta cenas, música e legendas
   -> prontos/
```

- **Serviço local** em TypeScript, como o youtubeGen, com banco SQLite próprio. Ouve só em `127.0.0.1`.
- **MCP e serviço têm papéis diferentes.** O comfy-mcp serve ao uso com o Claude presente. A fila automática fala direto com a API do ComfyUI, porque precisa funcionar sem nenhuma sessão do Claude aberta.
- A partir da 2.4, o `/meme` só coloca pedidos na fila. As ferramentas de geração do MCP ficam bloqueadas no projeto, para ninguém contornar o porteiro.
- **A cena é a unidade de pausa.** Ao ceder o PC perde-se no máximo a cena em andamento.

## 3. Regra de ouro como mecanismo

Uma cena só começa se **todas** as respostas forem "sim":

1. **Pessoas:** toda foto do pedido tem autorização válida? A noite nunca dispensa isto.
2. **Permissão para gerar:** o usuário autorizou este pedido **ou** estamos na janela noturna? A autorização guarda data, pedido e o código da versão do roteiro; mudou o roteiro, precisa autorizar de novo.
3. **youtubeGen livre:** nenhuma das duas travas está em uso, **nada está esperando para renderizar**, e isso vale há pelo menos 10 minutos?
4. **Memória:** há RAM e memória de vídeo livres acima do mínimo medido na 1.2?
5. **ComfyUI:** está respondendo e com a fila vazia, sem geração manual do usuário?
6. **Tempo:** se a permissão vem da noite, a cena termina antes do fim da janela, pelo pior tempo medido?

As perguntas 3 e 4 são refeitas logo depois de enviar a cena, porque um render pode começar nesse intervalo.

**Na dúvida, não gera.** Se o banco do youtubeGen não responder, o porteiro espera e avisa. Banco desligado não é prova de PC livre.

**Dois sinais do youtubeGen**, lidos a cada 2 segundos durante a geração, sem escrever nada:

- **Trabalhando:** as travas, pela consulta abaixo.
- **Querendo trabalhar:** linhas `queued` ou `rendering` em `project_video_exports` e `scene_assembly_renders`, `rendering` ou `checking` em `short_renders`, e Shorts escolhidos ainda sem render, respeitando a janela dele. Este sinal é indispensável: a cena 1 e os Shorts esperam memória sem pegar trava, e um Short à espera pode nem ter linha em `short_renders` (regra em `short-render-store.ts`, função `next`).

**Linhas esquecidas não contam.** Em 2026-12-16 havia uma cena 1 marcada como `rendering` sem atualização desde 2026-12-03 e sem trava. Uma linha só vale como sinal se foi atualizada há pouco; o limite é definido na 2.3 a partir do sinal de vida que o youtubeGen grava. Linha velha é ignorada e aparece no registro.

Essas tabelas pertencem ao youtubeGen e podem mudar. Um teste confere o formato a cada início; se mudou, o porteiro não gera e avisa.

```sql
SELECT count(*) FROM pg_locks
WHERE locktype = 'advisory' AND granted
  AND database = (SELECT oid FROM pg_database WHERE datname = current_database())
  AND ((classid::bigint << 32) | objid::bigint) IN
      (hashtext('render:one-at-a-time')::bigint, hashtext('export:one-at-a-time')::bigint);
```

O endereço do banco é lido na hora do arquivo do youtubeGen, nunca copiado para este repositório, e a conexão é aberta em modo somente leitura.

**Quando o youtubeGen pede o PC:** cancelar a cena, pedir ao ComfyUI que solte os modelos, conferir que a RAM livre passou do mínimo em vigor no youtubeGen (padrão 7 GB, lido do banco dele) e devolver a cena à fila. Se o ComfyUI não obedecer no prazo, encerrar o processo.

**Memória também é solta sem pedido:** quando a fila esvazia, pausa ou a janela termina.

**Sem o usuário presente, só vale o ComfyUI aberto pelo próprio memesGen**, usando a mesma instalação, porque esse pode ser encerrado. Se o ComfyUI Desktop estiver aberto, a fila automática espera: o programa do usuário nunca é fechado.

## 4. Autorização das pessoas e conteúdo

Cada registro guarda: apelido da pessoa, adulto ou menor, responsável (se menor), impressão digital do arquivo da foto, usos permitidos (privado, publicar, comercial), se a foto pode ir a uma IA externa, data, validade e a prova (arquivo assinado ou mensagem).

- Sem registro válido, a foto não entra em pedido nenhum.
- Revogou: pedidos parados, foto e cenas apagadas, vídeos prontos listados para remoção.
- Menor: só com autorização do responsável, concordância do próprio menor e nada que o exponha ou ridicularize.
- Sempre recusado: conteúdo sexual ou humilhante com pessoa real, celebridades e terceiros sem autorização, personagens e marcas de outros.
- Vídeo realista sai com aviso de IA. Fotos, vídeos e autorizações ficam só no PC, fora do Git.

## 5. Entregas

### Entrega 1.1 — Conectar o Claude ao ComfyUI
**Fazer:** ler https://docs.comfy.org/agent-tools/mcp; instalar `comfy-cli` e `comfy-mcp` com versões fixas num ambiente Python isolado; apontar para a instalação existente, sem criar outra; registrar no Claude Code com `COMFY_BIN` e `COMFY_LOCAL_URL`. **Usar `http://127.0.0.1:8188`**, conferindo antes: o pedido original dizia 8000, que hoje recusa conexão. Não configurar `COMFY_API_KEY`, Comfy Cloud nem `COMFY_MCP_ASSUME_CONSENT`. Bloquear no projeto `partner_generate`, `generate_image` e `auth_login`; exigir ok para `install_node`, `update_comfyui`, `switch_comfyui_version`, `stop_comfyui` e `restart_comfyui`. Criar o CLAUDE.md com as quatro regras do usuário: custom nodes só com ok; uma geração por vez; fotos só de adultos, ou menores com autorização do responsável, que aceitaram participar; personagens originais, sem copiar marcas.
**Aceite:** `server_info` mostra o ComfyUI 0.49.x no endereço certo; nenhuma segunda instalação; ferramentas pagas recusadas; telemetria do agente do Comfy conferida e relatada.
**Usuário:** abrir uma nova sessão do Claude Code quando avisado.

**Resultado da 1.1 (2026-12-16):** porta real 8188 (8000 recusa conexão). `comfy-cli` 1.32.0 e `comfy-mcp` 0.13.0 fixados no venv `.venv/` (ignorado pelo git); `comfy-cli` detectou sozinho a instalação do ComfyUI Desktop (`inst-1797377380582`), sem segunda instalação. `.mcp.json` define `COMFY_BIN`, `COMFY_LOCAL_URL=http://127.0.0.1:8188`, `DO_NOT_TRACK` e `COMFY_NO_TELEMETRY`; sem `COMFY_API_KEY`, Comfy Cloud ou `COMFY_MCP_ASSUME_CONSENT`. `server_info` (conferido pelo maestro via cliente stdio): `server.running=true`, url 8188, ComfyUI 0.49.1. Telemetria: o `comfy-mcp` não tem telemetria própria (log de falhas só local e opcional); o `comfy-cli` só envia analytics com opt-in e foi desligado (`comfy tracking disable`); uploads ao Comfy Cloud não ocorrem aqui. A telemetria do agente embutido no ComfyUI Desktop não foi examinada.
**Pendente (não feito):** o usuário não autorizou `.claude/settings.json`, então as ferramentas `partner_generate`, `generate_image` e `auth_login` NÃO estão bloqueadas, e `install_node`, `update_comfyui`, `switch_comfyui_version`, `stop_comfyui` e `restart_comfyui` dependem só dos pedidos de confirmação do próprio comfy-mcp (que falha fechado). Sem `COMFY_API_KEY` as ferramentas pagas não têm como cobrar. Decidir o bloqueio formal antes da 1.2. Aceite do usuário: aprovar o servidor comfy-mcp no próximo Claude Code aberto neste projeto.

### Entrega 1.2 — Clipe de teste e tempos confiáveis
**Fazer:** com o usuário ciente e o youtubeGen parado, gerar pelo MCP o modelo "LTX-2.5 Image to Video": 0,30 megapixel, 5 s, `prompt_enhance` desligado, com imagem que não seja de pessoa real. Depois, uma de cada vez: repetir com programas pesados fechados, testar o decodificador leve (pedir ok antes de baixar) e um clipe vertical. Registrar RAM, memória de vídeo, disco e tempo por etapa. Medir quanto o ComfyUI demora a cancelar e a soltar memória em cada etapa, e a RAM livre do PC com ele vazio e fechado.
**Aceite:** um clipe com som toca corretamente; tabela com ao menos 5 medições em docs/viabilidade.md; mínimos de memória e tempo de cancelamento definidos. Mediana acima de 20 minutos depois dos ajustes gera ficha sobre RAM.

### Entrega 1.3 — Comando /meme
**Fazer:** instalar o `ffmpeg`; criar `fotos/`, `musicas/`, `cenas/` e `prontos/`, ignoradas pelo Git; criar `/meme`, que recebe a ideia, escreve as cenas, **mostra antes de gerar e espera o ok**, gera uma por vez e junta tudo em `prontos/`. Até a 2.2, o comando pergunta pela autorização de cada foto de pessoa. Até a 2.5, nada roda sem o usuário presente.
**Aceite:** um meme de 3 cenas em `prontos/`, vertical, com som; sem o ok, nada é enviado ao ComfyUI; uma falha no meio não perde as cenas prontas.

**Resultado da 1.3 (2026-12-17):** `/meme` em `.claude/commands/meme.md`; peças em `scripts/` (`porteiro.ps1`, `ultimo-quadro.ps1`, `juntar.ps1`) e `workflows/ltx_i2v.json`; pastas `fotos/ musicas/ cenas/ prontos/` ignoradas pelo Git. Teste: meme de 3 cenas (personagem original "Zinco, ciborgue de neon"), 15,1 s, 1080x1920, com áudio, cada cena parte do último quadro da anterior. Sem o ok nada vai ao ComfyUI (simulação: histórico igual antes e depois). Falha no meio provada na prática: o ComfyUI morreu na cena 3 (erro de GPU AMD `unspecified launch failure` na decodificação final, 3ª geração seguida); as cenas 1 e 2 ficaram; relancei o servidor e refiz só a cena 3. Entre cenas é preciso `free_memory` e ~6 s para a RAM voltar acima de 12 GB. Cada cena ~6 min. Instalado: ffmpeg (Gyan.FFmpeg, winget). Nenhum custom node, modelo ou gasto.

### Entrega 2.1 — Fila durável
**Fazer:** serviço e banco SQLite com pedidos, cenas, tentativas e histórico; estados rascunho, aguardando, gerando, pausada, pronta, falhou e cancelada; limite de 2 tentativas por cena; testes automáticos com um ComfyUI simulado.
**Aceite:** matar o serviço no meio e reabrir não perde nem duplica cena; nunca há duas em geração; comandos de teste no perfil de sessão.
**Resultado (2026-12-17):** feito em Node 24 + TypeScript sem dependências; ver `docs/fila.md`. `npm test`: 28 testes, incluindo matar o processo com SIGKILL no meio da geração. Pendências para a 2.4: confirmar `prompt_id` do cliente no ComfyUI real e reinício a cada 2 cenas.

### Entrega 2.2 — Autorização por pessoa e foto
**Fazer:** registro da seção 4, com cadastro, consulta, validade e revogação; modelo simples de termo em português, marcado como pendente de revisão jurídica.
**Aceite:** testes provam o bloqueio de foto sem registro, vencida, revogada, trocada por outro arquivo, de menor sem responsável ou com uso não permitido; a revogação apaga os arquivos.

### Entrega 2.3 — Porteiro
**Fazer:** as seis perguntas da seção 3, com o motivo de cada espera registrado em linguagem simples; leitura dos dois sinais do youtubeGen, do horário e do mínimo de RAM em vigor nele.
**Aceite:** testes de cada "não", de linha esquecida, da virada da meia-noite e do banco indisponível; **os dois sinais são vistos em renders reais do youtubeGen (cena 1, exportação e Short)**, inclusive com um deles parado à espera de memória; nada foi escrito no banco nem no código dele.

### Entrega 2.4 — Geração que cede o PC
**Fazer:** executor que fala com a API do ComfyUI, vigia de 2 em 2 segundos e liberação de memória. O serviço abre e encerra o próprio processo do ComfyUI, usando a instalação existente. Passar o `/meme` para a fila e bloquear a geração direta pelo MCP.
**Aceite:** com uma cena em cada etapa (preparo, cálculo, finalização), cada tipo de render do youtubeGen (cena 1, exportação e Short) começa em até 2 minutos e termina sem erro de memória; o mesmo vale para um render iniciado no instante em que a cena é enviada; a cena volta à fila e termina depois. Se não passar, a geração noturna não é liberada.

### Entrega 2.5 — Primeira noite automática
**Fazer:** ligar a janela noturna conforme a decisão D1, das 0h às 7h por padrão e configurável à parte da janela do youtubeGen; início junto com o Windows; resumo da manhã com feitos, pausas e falhas.
**Aceite:** 3 noites seguidas, com ao menos um render de cada tipo do youtubeGen no período, sem nenhum cancelado ou atrasado mais de 2 minutos pelos memes. O atraso é medido no registro: hora em que o youtubeGen pediu, hora em que a memória foi solta e hora em que o render começou; nada gerado fora das regras.

### Entrega 3.1 — Mesmo rosto em todas as cenas
**Fazer:** com fotos de um adulto que autorizou, comparar três caminhos, com preferência a modelos que permitem venda (baixar modelo novo só com ok): foto direta como primeiro quadro; imagem inicial por cena com modelo de licença Apache 2.0; imagem inicial com o FLUX.3 Klein já baixado. Ler a licença do FLUX.3 com o acesso do usuário.
**Quando:** pode vir logo depois da 1.3, com o usuário presente; responde cedo à maior dúvida do projeto. Começar com 4 cenas por caminho e descartar os piores: as 36 cenas completas levariam mais de 8 horas.
**Aceite:** 12 cenas no caminho escolhido; o usuário marca "parece" ou "não parece". Aprovado com 9 ou mais em 12. Se não passar, ficha sobre mudar o produto (por exemplo, personagens originais).

### Entrega 3.2 — Música, voz e legendas
**Fazer:** testar fala em português no LTX-2.5 e música no ACE-Step 1.5; legendas, volume uniforme e ampliação vertical no ffmpeg; aviso de IA.
**Aceite:** um meme final com música original, legenda legível no celular e volume constante; licença de cada música anotada.

### Entrega 4.1 — Painel local
**Fazer:** página em `127.0.0.1` para enviar fotos, descrever, ver e editar o roteiro, autorizar, acompanhar a fila, rever cenas e refazer uma só.
**Aceite:** um pedido completo sem usar o terminal; a tela mostra por que uma cena espera; revisão de segurança dos envios de arquivo.

### Entrega 4.2 — Roteiro automático
**Fazer:** roteirista por API com fornecedor trocável, resposta em formato validado, teto de gasto mensal e só texto por padrão.
**Aceite:** 10 ideias viram roteiros válidos; o teto interrompe chamadas; custo por roteiro informado.

### Entrega 4.3 — Atendimento a clientes
**Fazer:** só se a D2 permitir: coleta de fotos e autorização, aprovação do cliente, prazos de exclusão e entrega.
**Aceite:** termo revisado por advogado; licenças de todos os modelos lidas e aceitas; um cliente piloto do pedido à exclusão das fotos.

## 6. Prompt da próxima sessão

> Execute a entrega 2.2 de docs/plano.md (registro de autorização por pessoa e foto). Leia antes `.claude/sessao.md`, o painel, a entrega e a seção 4 do plano; a fila está em `src/` e `docs/fila.md` (`npm test` valida, Node 24 sem dependências). Fotos de pessoas: só de adultos ou de menores com autorização do responsável, que aceitaram participar. Sem gastos; não gere vídeo; não instale custom nodes; sem COMFY_API_KEY nem Comfy Cloud; não altere C:\Projects\youtubeGen. Ao terminar, atualize o painel, faça commit em main e push fast-forward.
