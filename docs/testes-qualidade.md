# Roteiro de testes de qualidade (do mais barato ao mais caro)

Regra: uma geração por vez, só com o porteiro LIBERADO (`powershell -File scripts/porteiro.ps1`), `/free` ao fim de cada rodada. Tempos de vídeo abaixo são estimativas [inferência]; só o clipe de 5 s foi medido (mediana 6 min 42 s, `docs/viabilidade.md` 3.1). Decodificador de vídeo: o padrão (o leve foi reprovado).

## Etapa 1 — imagem inicial (minutos, pouca RAM)
Objetivo: aprovar o personagem antes de animar. Gere só a imagem (modelo de imagem local, sem vídeo), 4 a 6 variações do mesmo personagem original, em 9:16.
- Aprova se: rosto/traços iguais entre as variações, sem mãos ou texto estranhos, fundo limpo.
- Reprova: refazer o texto da imagem; não gaste vídeo.

## Etapa 2 — rascunho de movimento (clipe curto)
Uma imagem aprovada, 3 s, 0,30 MP, `prompt_enhance` desligado, 1 ação por clipe.
- Compare 2 textos: ação simples ("vira a cabeça") contra ação composta. Mesma seed, só o texto muda.
- Aprova se: o rosto não deforma e o movimento é o pedido.

## Etapa 3 — seeds
Texto aprovado, 3 a 4 seeds diferentes, 3 s. Anote qual seed dá melhor rosto. Seed boa vira padrão da cena.

## Etapa 4 — som
No clipe aprovado, mude só a parte de som do texto (ambiente, fala curta). Conferir: o som toca, bate com a cena, sem ruído estranho.

## Etapa 5 — continuidade entre cenas
2 cenas de 5 s: a cena 2 parte do último quadro da 1 (`scripts/ultimo-quadro.ps1`). Conferir se o personagem se mantém e se há "salto" no corte.

## Etapa 6 — resolução final
Só com tudo aprovado: refazer a melhor cena em resolução maior (acima de 0,30 MP) para ver se vale o tempo extra. Medir tempo e RAM mínima antes de adotar.

## Como registrar
Uma linha por teste: data, etapa, texto, seed, duração, tempo, nota (0 a 5 no rosto, movimento, som). Guardar em `docs/testes-qualidade.md` abaixo, não commitar mídia.

| Data | Etapa | Texto/seed | Tempo | Rosto | Movimento | Som | Observação |
|---|---|---|---|---|---|---|---|
| 2026-12-17 | 1 | FLUX 3 Klein distilled, 16 passos, 0,8 MP 9:16, seed 101: Pipo segurando caixa de presente | 18 s (1ª, com carga de modelo) | 5 | – | – | `cenas/tq1/tq1-a-segura-caixa.png`. Caixa vermelha com fita e laço dourados, bem reconhecível; mãos ok; sem texto; fundo limpo. Candidata. |
| 2026-12-17 | 1 | idem, seed 202: caixa no chão, Pipo levantando a tampa | 8 s | 4 | – | – | `cenas/tq1/tq1-b-caixa-no-chao.png`. Caixa ótima; mesmo personagem; boca quase invisível; a tampa não abre. |
| 2026-12-17 | 1 | idem, seed 303: tampa levantada, caixa vazia, boca aberta | 8 s | 4 | – | – | `cenas/tq1/tq1-c-surpresa-tampa.png`. Expressão de surpresa boa; o pedido da tampa fora/caixa vazia NÃO saiu (tampa fechada, forma estranha atrás). Candidata só pela expressão. |
| 2026-12-17 | 1 | idem, seed 404: close-up sorrindo com caixa pequena | 8 s | 3 | – | – | `cenas/tq1/tq1-d-closeup-sorrindo.png`. Bonita, mas textura mais felpuda que as outras e o corpo termina num corte reto na borda de baixo; traços um pouco diferentes. Não recomendada. |
| 2026-12-17 | 1 | idem, seed 505: andando de lado carregando caixa | 8 s | 5 | – | – | `cenas/tq1/tq1-e-andando-lado.png`. Melhor das seis: traços iguais, corpo inteiro, pose natural, caixa reconhecível. Candidata. |
| 2026-12-17 | 1 | idem, seed 606: sentado atrás de caixa aberta e vazia, tampa encostada | 8 s | 5 | – | – | `cenas/tq1/tq1-f-caixa-aberta-vazia.png`. Caixa aberta com interior branco vazio visível, rosto triste. Resolve a ideia do problema (a) como imagem final da cena, mas a caixa virou hexagonal e sem fita (não bate com a fechada). Candidata com ressalva. |

## Resultado da etapa 1 (TQ1, 2026-12-17)
Aprovação objetiva (minha): 6 imagens em 9:16, mesmo personagem original (Pipo: criatura redonda verde-água, boné amarelo, mochila laranja), sem texto, mãos normais, fundo limpo (exceto d, corte na base). Caixa reconhecível em todas. Ordem sugerida para o usuário olhar: **e, a, f, c, b** (d por último). ACEITE PENDENTE: só o olhar do usuário confirma o personagem e a caixa.

### Lições (texto da imagem)
- Modelo: FLUX 3 Klein destilado (template `image_flux3_klein_distilled_t2i`), ~8 s por imagem depois de carregado, sem pressão de RAM.
- Desligar o aumentador de prompt do template (slot `18.switch` = false) e escrever o texto direto em `18.value`: dá controle e poupa o modelo extra. O texto vai em `18.value`, não em `18/4.text`.
- Repetir a MESMA frase de descrição do personagem em todas as variações manteve os traços (cor, olhos, nariz, boné, mochila); só mudar a pose/cena.
- Descrever o objeto como forma geométrica ("a perfect red cube with a flat lid, thick gold ribbon crossing on all sides, gold bow on top") produziu caixa reconhecível; pedir "no text, no letters, no logos" evitou texto.
- Abrir tampa em plano fechado não funcionou (b, c); caixa aberta e vazia saiu quando o texto disse "open at the top, lid leaning against the side, inside visible, empty, plain white interior" em plano de cima (f). Para a continuidade (problema a), uma imagem inicial por estado da caixa (fechada, aberta vazia) com o mesmo personagem é o caminho; falta fazer a caixa aberta repetir a fita da fechada.
- Close-up (d) altera textura/traços e pode cortar o corpo; preferir corpo inteiro ou médio.
