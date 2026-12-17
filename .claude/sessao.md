# Perfil de sessão — memesGen

Usado pela skill global /maestro (modos abrir, fechar e orquestrador). Atualize quando o
processo mudar.

## Abrir sessão
- Ler: painel de docs/plano.md, a entrega da vez e docs/decisoes.md
- Mostrar: última entrega concluída, próxima entrega e decisões pendentes, sempre pelo assunto e não só pelo código
- Antes de editar: `git fetch`, `git pull --ff-only` e `git status`; avisar se houver outra sessão no repositório

## Fechar sessão
- Passagem: atualizar o painel e a seção "Prompt da próxima sessão" em docs/plano.md
- Commit: um por entrega, em português, direto em `main`; nunca entram fotos, músicas, vídeos, autorizações, `.env*` nem `.claude/retomada/`
- Push: só fast-forward, depois de confirmar que o remoto é ancestral de `HEAD`
- Lembretes: parar só os processos que a sessão iniciou; não fechar o ComfyUI do usuário

## Maestro
- Plano: docs/plano.md; painel: `sed -n '/^## 1. Painel/,/^## 2\./p' docs/plano.md`
- Entrega: `sed -n '/^### Entrega X.Y/,/^### /p' docs/plano.md`
- Validação: `npm test` na raiz (Node 24, sem dependências; ~7 s, 28 testes, não usa GPU); aceites de vídeo seguem em cada entrega
- Custo: nenhuma chamada paga; sem COMFY_API_KEY, Comfy Cloud ou nodes de parceiros; qualquer gasto vira ficha
- Contexto: fábrica local de memes em vídeo com ComfyUI (RX 7900 XTX). O youtubeGen, em C:\Projects\youtubeGen, tem prioridade total no PC e é somente leitura para este projeto.
- Concluída quando: commit da entrega em origin/main e painel apontando a entrega seguinte
- Decisões: docs/decisoes.md (pendentes em: seção "Pendentes")
- Modelo de entrega: claude-sonnet-5-5 para especificação fechada; claude-opus-5-5 para 2.3, 2.4 e 3.1
- Revisor: fable
- Qualidade: gerar vídeo só com autorização expressa do usuário ou, depois da 2.5, na janela noturna; uma geração por vez; custom nodes só com ok
- Canal: celular, fichas autossuficientes
