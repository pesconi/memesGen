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
- Validação: `npm test` na raiz (Node 24, sem dependências; ~7 s, 63 testes, não usa GPU); aceites de vídeo seguem em cada entrega
- Custo: nenhuma chamada paga; sem COMFY_API_KEY, Comfy Cloud ou nodes de parceiros; qualquer gasto vira ficha
- Contexto: estúdio local de vídeos curtos com qualidade profissional e baixo custo (rumo D5, 2026-12-17; fases A a D em docs/plano.md), com ComfyUI (RX 7900 XTX). A prioridade do PC é total deste projeto (2026-12-18): nada que exija memória roda sem permissão dele. O youtubeGen, em C:\Projects\youtubeGen, é somente leitura e não bloqueia mais as gerações; os limites de RAM continuam.
- Concluída quando: commit da entrega em origin/main e painel apontando a entrega seguinte
- Decisões: docs/decisoes.md (pendentes em: seção "Pendentes"; F1 a F11 escritas em docs/comercial.md seção 11, F12 a F18 completas em docs/decisoes.md)
- Modelo de entrega: claude-sonnet-5-5 para especificação fechada; claude-opus-5-5 para A1, A3, A4, A5, A7b, A8, I1, I2, B2, B3, B4, C1, D.2, D.3, E4, E5, E6, E7 e E9 (o painel do plano indica o modelo de cada entrega)
- Revisor: fable
- Qualidade: gerar imagem ou vídeo só nas entregas do plano aprovadas pela D5 (fase A, com `scripts/porteiro.ps1` antes de cada geração) ou com autorização expressa; janela noturna só depois da I3; uma geração por vez; custom nodes só com ok
- Canal: celular, fichas autossuficientes
