# memesGen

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
- O youtubeGen (`C:\Projects\youtubeGen`) tem prioridade total no PC e é somente leitura para este projeto.
- Git: direto em `main`, só fast-forward.
