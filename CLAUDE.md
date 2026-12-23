# memesGen

**Projeto encerrado pelo usuário em 2026-12-23: não gerar, não gastar e não propor continuação.** Balanço em `docs/encerramento.md`.

Fábrica local de memes em vídeo controlando o ComfyUI Desktop (RX 7900 XTX 24 GB, 32 GB de RAM). Plano em `docs/plano.md`; perfil do maestro em `.claude/sessao.md`.

## Regras do usuário (permanentes)

- Não instalar custom nodes sem perguntar ao usuário.
- Uma geração por vez, por causa da RAM.
- Fotos de pessoas: só de adultos, ou de menores com autorização do responsável, e que aceitaram participar.
- Personagens originais, sem copiar marcas.

## Código

Node 24 + TypeScript direto, **sem dependências npm** (`node:sqlite`, `node:test`). `npm test` valida; `npm start` sobe a fila (`docs/fila.md`). Banco em `data/`, fora do Git.

## Ambiente

- ComfyUI usa a instalação existente do ComfyUI Desktop; não criar outra.
- Sem `COMFY_API_KEY` e sem Comfy Cloud.
- Prioridade do PC: **total deste projeto** (usuário, 2026-12-18). Nada que exija memória roda sem permissão do memesGen. O youtubeGen (`C:\Projects\youtubeGen`) é somente leitura para este projeto e não bloqueia mais as gerações. Os limites de RAM do porteiro continuam valendo.
- Git: direto em `main`, só fast-forward.
