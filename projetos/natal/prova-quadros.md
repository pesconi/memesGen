# Vídeo-prova: quadros aprovados antes do vídeo

Escrito em 2026-12-18. Complementa o `roteiro-v3.md`. As imagens, o livro de gastos e as fotos ficam em `cenas/prova/`, fora do Git. Os planos, prompts e tempos estão em `scripts/quadros-prova.ts`.

## O método

1. Esboços baratos, montados com os tempos e as legendas, para conferir a história.
2. Folhas dos personagens e um quadro-mestre da cozinha.
3. Quadro inicial de cada plano e, quando a expressão ou a posição muda, o quadro final.
4. O dono aprova os quadros. Só então se paga vídeo, com início e fim fixos.

`scripts/video-pago.ts --producao prova` só gera os clipes que o dono liberou (lista em `PRODUCOES.prova`) e recusa repetir um clipe que já existe. Teto da produção inteira: 21 US$; cada etapa tem limite próprio.

## Pesquisa na fal.ai (páginas dos modelos, 2026-12-18)

- **O Kling 4 aceita quadro final** (`end_image_url`) e até 8 quadros intermediários (`middle_image_urls`), sem preço separado na página: 0,157 US$/s a 720p, de 3 a 30 s. Não é preciso trocar de modelo.
- **Testar só o movimento:** Wan 2.2 turbo, 0,05 US$ por vídeo a 480p, também com quadro final. O Kling 4 não tem versão mais barata que a de 720p. Outra opção: Kling 3 Standard mudo, 0,084 US$/s.
- **Rosto a partir de várias fotos:** nenhuma comparação independente encontrada. Candidatos: Nano Banana 2 (0,08 US$ por imagem), Seedream 4.5 (0,04) e Nano Banana Pro (0,15). Os dois primeiros foram testados com as mesmas fotos, e o próprio cliente 1 escolheu o Seedream 4.5 ("parece realmente eu").
- A fal.ai só cobra o que entrega; pedido recusado na validação não é cobrado.

## Custo real das imagens

**3,92 US$**, dentro do limite de 4: 20 esboços e 10 refeitos (0,24), 4 folhas e 2 ajustes (0,48), quadros e refeitos no Nano Banana 2 (2,24), cliente 1 no Seedream 4.5 (0,96, contando o teste de rosto). Resultado: 23 quadros, dos quais 3 são quadros finais. Um vídeo igual, com o método já pronto, deve custar bem menos, porque boa parte foi aprendizado.

## Segunda rodada (2026-12-18): variantes e os dois primeiros clipes

O dono gostou dos quadros; o 2 e o 12 eram os que menos pareciam com o cliente 1. Gasto da rodada: **1,67 US$** de 2 (total 5,59).

| O que | US$ | Resultado |
|---|---|---|
| 8 variantes dos planos 2, 12 e 4 (Seedream 4.5) | 0,32 | esperam a escolha, por letra |
| Plano 8 com 3 pratos | 0,08 | conta fechada: 3 no 7b e no 8; 4 no 10, 11 e 16 |
| Clipe 14, mesmo quadro no início e no fim, 3 s | 0,47 | boca fechada em 19 quadros conferidos; volta à pose inicial; olhos fechados por cerca de 1 s no aceno |
| Clipe 13, início e fim diferentes, com fala, 5 s | 0,79 | transcrição igual ao roteiro; fundo quase mudo; dois ruídos curtos a cortar |
| Transcrição (valor de segurança no livro) | 0,01 | |

Uma tentativa por clipe. Semelhança, sotaque e emoção são do dono. Para as variantes: olhos na abertura natural, rosto mais frontal e a foto séria como referência principal; a foto sorridente puxava um meio sorriso para o plano 4.

## Terceira rodada (2026-12-18): clipe 14 aprovado e variantes de fotos novas

- **Clipe 14 aprovado** pelo cliente 1, que se reconheceu em movimento. Não gerar de novo; na montagem, usar o trecho de olhos abertos. A receita dele (laço) vale para todos os planos parados do cliente 1.
- Mais 2 variantes do plano 2 e 2 do 12, a partir de fotos com a expressão e o ângulo certos: 0,16 US$. Total da produção: **5,75** de 21 US$.
- O nome da família no cartão vem de `cenas/prova/pedido.json` (`{"familia": "..."}`), fora do Git. Sem o arquivo, sai o exemplo "Silva". Textos em português e inglês em `cartaoFinal`.
- Os prompts em pt-BR dos clipes estão em `CLIPES` (`scripts/quadros-prova.ts`). `clipes` lista o que falta e o custo, sem gerar: 14 clipes, 46 s, **7,22 US$** numa passagem. `clipe <id>` gera um só, e apenas se o plano estiver liberado em `PRODUCOES.prova`.

## Quarta rodada (2026-12-18): todos os clipes e a primeira versão montada

- **Quadros escolhidos:** plano 2 = D, plano 12 = J, plano 4 = L. Na J, o pano estava no ombro errado e havia uma pessoa ao fundo: o Nano Banana 2 mudou só ombro e fundo (0,08 US$), e os pixels originais do rosto e do cabelo voltaram por cima, alinhados (99,7% idênticos na área do rosto).
- **16 clipes, 17 gerações.** A única repetida foi a do 16: "daqui" saiu "dachi" (chiado de 0,12 s no lugar do "k"). O pedido passou a escrever "daquí". **Não pôr dica de pronúncia no pedido:** o modelo leu a dica em voz alta no fim do clipe; a montagem corta antes.
- **Mesma voz em todas as falas:** o `kling/v4/reference-to-video` aceita voz fixa (`voice_id`) pelo mesmo preço por segundo, com quadro inicial e final. A voz foi criada da fala sintética do clipe 13 (`quadros-prova.ts voz`), nunca de pessoa real. Altura mediana: 102 Hz no 13; 96 a 106 nos outros quatro planos com frase.
- **Conferência da fala:** dois transcritores. Quando discordaram, o som da consoante decidiu. A transcrição da mistura final bate com o roteiro.
- **Montagem:** `node scripts/montagem-prova.ts` (cerca de 1 min, sem placa de vídeo). Trechos em `CORTES`, sons em `scripts/som-prova.ts`. 34,6 s, 1080x1920, -14,7 LUFS.
- **Origem do som:** trilha original do estúdio gerada com o ACE-Step 1.5 (licença MIT, `docs/audio.md`), 100 bpm, com os cortes da parte cômica na batida e o acorde final no cartão. Violão, pizzicato, sinos, grilos, clique, cadeira, louça e relógio são sintetizados por código próprio, sem amostras.
- **Gasto:** 13,92 de 21 US$, contando quadros, testes e variantes. Só os 16 clipes: 8,48, mais 0,63 da repetição.

## Rosto do cliente: regras que funcionaram

- Sempre a partir das fotos originais, nunca de um quadro já gerado. Para início e fim do mesmo plano, a mesma semente e o texto inteiro, não edição.
- Só correção de cor e corte na montagem; nenhum outro modelo passa pelo rosto depois.
- Dizer no prompt "três metros de distância, lente 85 mm, não é selfie". Sem isso o quadro sai com cara de selfie.
- Foto de expressão dele (sobrancelha, olhar) como referência extra, recortada acima do pescoço. Colar ou corrente que esteja nas fotos volta em todos os quadros, mesmo pedindo para tirar: só sumiu quando saiu da foto de referência.
- O visual dos dois modelos combina com uma correção de cor leve; não foi preciso refazer o Papai Noel nem a cozinha.

## O que fez os quadros combinarem

- Fundo dos closes: recorte desfocado do quadro-mestre (`placas`), e não a cozinha inteira. Com a cozinha inteira, o modelo copia o plano aberto e põe a cozinha atrás de quem está na porta.
- Personagem virado para o lado errado: o quadro descartado, espelhado, serve de referência de pose.
- Cenas na mesa saem umas das outras por edição (7a → 8, 10 e 16; 10 → 11 → 13).

## Planos: economia e risco

Preço: Kling 4 a 720p, 0,157 US$/s, mínimo de 3 s. Uma tentativa por clipe. "Laço" = a mesma imagem como início e fim, para o rosto voltar ao ponto de partida; funcionou no plano 14.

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
| 9 | laço, sobrancelha já levantada | 3 | 0,47 | baixo |
| 10 | **sem vídeo**: ele congela de olhos arregalados, a música corta | 0 | 0 | nenhum |
| 11 | início fixo, com fala | 4 | 0,63 | médio: voz |
| 12 | laço | 3 | 0,47 | baixo |
| 13 | início e fim, com fala | 5 | 0,79 | alto: é a cena da emoção, com voz |
| 14 | laço, sorriso já pronto | 3 | 0,47 | alto: o sorriso muda o rosto |
| 15a | laço | 3 | 0,47 | baixo |
| 15b e 17 | **um clipe só**: início no susto, fim no sorriso; a montagem corta em dois | 3 | 0,47 | médio |
| 16 | início fixo, com fala | 4 | 0,63 | médio: voz |
| 18 | laço, depois congela | 3 | 0,47 | alto: rosto sorrindo e fundo com gente |
| **Total** | 16 clipes | **54** | **8,48** | |

O roteiro previa 64 s e 10,05 US$ numa passagem. Se metade dos clipes precisar de uma segunda tentativa (suposição), o vídeo fica perto de 12,70 US$.

Se o dinheiro apertar, os planos 2, 12 e 15a também passam a imagem parada com aproximação: menos 1,41 US$ por passagem.

**Pedido Simples: 4 planos de cliente.** 2 (surpresa), 9 (sobrancelha), 14 (sorriso) e 18 (a mesa cheia). São 12 s, 1,88 US$ numa passagem, mais cerca de 0,50 US$ de imagens. O plano 4 sai porque o som da cadeira já dá a ordem; o 12, porque a confissão pode correr direto até o sorriso.
