# Vídeo-prova: quadros aprovados antes do vídeo

Escrito em 2026-12-18. Complementa o `roteiro-v3.md`. As imagens, o livro de gastos e as fotos ficam em `cenas/prova/`, fora do Git. Os planos, prompts e tempos estão em `scripts/quadros-prova.ts`.

## O método

1. Esboços baratos, montados com os tempos e as legendas, para conferir a história.
2. Folhas dos personagens e um quadro-mestre da cozinha.
3. Quadro inicial de cada plano e, quando a expressão ou a posição muda, o quadro final.
4. O dono aprova os quadros. Só então se paga vídeo, com início e fim fixos.

Enquanto os quadros não forem aprovados, `scripts/video-pago.ts --producao prova` recusa vídeo. A etapa das imagens para em 4 US$; a produção inteira, em 21 US$.

## Pesquisa na fal.ai (páginas dos modelos, 2026-12-18)

- **O Kling 4 aceita quadro final** (`end_image_url`) e até 8 quadros intermediários (`middle_image_urls`), sem preço separado na página: 0,157 US$/s a 720p, de 3 a 30 s. Não é preciso trocar de modelo.
- **Testar só o movimento:** Wan 2.2 turbo, 0,05 US$ por vídeo a 480p, também com quadro final. O Kling 4 não tem versão mais barata que a de 720p. Outra opção: Kling 3 Standard mudo, 0,084 US$/s.
- **Rosto a partir de várias fotos:** nenhuma comparação independente encontrada. Candidatos: Nano Banana 2 (0,08 US$ por imagem), Seedream 4.5 (0,04) e Nano Banana Pro (0,15). Os dois primeiros foram testados com as mesmas fotos; quem escolhe é o cliente.
- A fal.ai só cobra o que entrega; pedido recusado na validação não é cobrado.

## O que fez os quadros combinarem

- Fundo dos closes: recorte desfocado do quadro-mestre (`placas`), e não a cozinha inteira. Com a cozinha inteira, o modelo copia o plano aberto e põe a cozinha atrás de quem está na porta.
- Personagem virado para o lado errado: o quadro descartado, espelhado, serve de referência de pose.
- Cenas na mesa saem umas das outras por edição (7a → 8, 10 e 16; 10 → 11 → 13).

## Planos: economia e risco

Preço: Kling 4 a 720p, 0,157 US$/s, mínimo de 3 s. Uma tentativa por clipe. "Laço" = a mesma imagem como início e fim, para o rosto voltar ao ponto de partida; ainda não foi testado.

| Plano | Como se faz | Segundos pagos | US$ | Risco de repetir |
|---|---|---|---|---|
| 1 | início e fim | 3 | 0,47 | médio: passo e perna |
| 2 | laço | 3 | 0,47 | baixo |
| 3 | início e fim, com voz | 3 | 0,47 | médio: a risada |
| 4 | laço | 3 | 0,47 | baixo |
| 5 | início fixo, com fala | 4 | 0,63 | médio: voz |
| 6 | **sem vídeo**: imagem, vapor e aproximação na montagem | 0 | 0 | nenhum |
| 7a | início fixo | 3 | 0,47 | médio: mastigar de barba |
| 7b | **sem vídeo** | 0 | 0 | nenhum |
| 8 | início fixo, com fala | 4 | 0,63 | médio: mão no saco, voz |
| 9 | início e fim | 3 | 0,47 | baixo |
| 10 | **sem vídeo**: ele congela de olhos arregalados, a música corta | 0 | 0 | nenhum |
| 11 | início fixo, com fala | 4 | 0,63 | médio: voz |
| 12 | laço | 3 | 0,47 | baixo |
| 13 | início e fim, com fala | 5 | 0,79 | alto: é a cena da emoção, com voz |
| 14 | início e fim | 3 | 0,47 | alto: o sorriso muda o rosto |
| 15a | laço | 3 | 0,47 | baixo |
| 15b e 17 | **um clipe só**: início no susto, fim no sorriso; a montagem corta em dois | 3 | 0,47 | médio |
| 16 | início fixo, com fala | 4 | 0,63 | médio: voz |
| 18 | laço, depois congela | 3 | 0,47 | alto: rosto sorrindo e fundo com gente |
| **Total** | 16 clipes | **54** | **8,48** | |

O roteiro previa 64 s e 10,05 US$ numa passagem. Se metade dos clipes precisar de uma segunda tentativa (suposição), o vídeo fica perto de 12,70 US$.

Se o dinheiro apertar, os planos 2, 12 e 15a também passam a imagem parada com aproximação: menos 1,41 US$ por passagem.

**Pedido Simples: 4 planos de cliente.** 2 (surpresa), 9 (sobrancelha), 14 (sorriso) e 18 (a mesa cheia). São 12 s, 1,88 US$ numa passagem, mais cerca de 0,50 US$ de imagens. O plano 4 sai porque o som da cadeira já dá a ordem; o 12, porque a confissão pode correr direto até o sorriso.
