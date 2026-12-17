# Decisões

## Pendentes

Nenhuma decisão pendente. D1 a D4 respondidas em 2026-12-17 (ver tabela abaixo; as fichas completas estão no histórico do Git, commit 8bd30b6 e seguintes).

## Decididas

| Data | Assunto | Decisão | Quem decidiu |
|---|---|---|---|
| 2026-12-17 | D1 — geração noturna | Opção C: memes sem fotos de pessoas reais rodam sozinhos de 0h às 7h (só sobras do youtubeGen); com pessoas exigem ok do usuário; nada é publicado sozinho | usuário |
| 2026-12-17 | D2 — uso próprio ou venda | Opção A: uso próprio e de conhecidos que autorizaram, sem cobrar; venda só após provar qualidade, conferir licenças e revisar o termo com advogado; preferir modelos que permitem venda | usuário |
| 2026-12-17 | D3 — roteirista | Opção B: API da OpenAI desde já. Pendente antes de ativar (entrega 4.2): teto mensal em US$ e criação da chave pelo usuário (nunca colada no chat; guardada em arquivo local fora do Git) | usuário |
| 2026-12-17 | D4 — decodificador leve | Opção A: pode baixar `ltx-2.5-video-vae-conv-bf16.safetensors` (1,35 GB) do repositório oficial Lightricks/LTX-2.5 para testar 1 clipe de 5 s; nada mais é baixado | usuário |
| 2026-12-17 | D4 — resultado do teste | Decodificador leve **reprovado**: 2 tentativas, a RAM livre caiu a 0,2–0,4 GB e na 1ª o PC travou; manter `ltx-2.5-video-vae-bf16`. Não repetir. Ver `docs/viabilidade.md` 3.1 | técnica — maestro |
| 2026-12-16 | Prioridade no PC | youtubeGen sempre tem prioridade; memes só com autorização expressa ou de noite | usuário (pedido original) |
| 2026-12-16 | Fotos de pessoas | Só adultos, ou menores com autorização do responsável, que aceitaram participar | usuário (pedido original) |
| 2026-12-16 | Conteúdo e nodes | Personagens originais, sem copiar marcas; custom nodes só com ok; uma geração por vez | usuário (pedido original) |
| 2026-12-16 | Endereço do ComfyUI | 8188, conferido a cada início, no lugar de 8000 | técnica — decidida pelo maestro |
| 2026-12-16 | Fila automática | Fala direto com a API do ComfyUI; o MCP fica para uso com o Claude presente | técnica — decidida pelo maestro |
| 2026-12-16 | Sinal do youtubeGen | Ler as travas e as filas de render no Postgres, em modo somente leitura; na dúvida, não gerar | técnica — decidida pelo maestro |
| 2026-12-16 | ComfyUI da fila automática | Processo próprio, com a instalação existente, para poder encerrá-lo; o Desktop do usuário nunca é fechado | técnica — decidida pelo maestro |
| 2026-12-16 | Base do serviço | TypeScript e SQLite, só em `127.0.0.1` | técnica — decidida pelo maestro |

## Decisões que podem surgir

- **Comprar RAM:** só com as medições da entrega 1.2.
- **Mudar o produto:** só se a semelhança do rosto reprovar na entrega 3.1.
