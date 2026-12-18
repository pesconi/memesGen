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

## Quinta rodada (2026-12-18): ensaio da história contínua

O dono rejeitou a montagem da primeira versão: cortes demais, sem continuidade. O `roteiro-v4.md` conta a mesma noite em 4 tomadas longas. O ensaio está em `cenas/prova/para-ver/ensaio-v2-celular.mp4` (41 s). **Nenhum clipe do Kling 4 foi gerado nesta rodada.** Gasto: **1,96 US$** de 2 (total 15,88 de 21): 2 cozinhas e 2 quadros no Nano Banana 2 (0,32), 26 quadros no Seedream 4.5 (1,04) e 12 trechos no Wan 2.2 turbo (0,60).

### O que a fal.ai permite (esquema publicado, lido em 2026-12-18)

| Recurso | `kling/v4/image-to-video` | `kling/v4/reference-to-video` |
|---|---|---|
| Duração | 3 a 30 s | 3 a 30 s |
| Quadro inicial, final e até 8 intermediários | sim | sim |
| Voz fixa (`voice_ids`) | **não** | **sim, na mesma chamada** |
| Preço a 720p | 0,157 US$/s | o mesmo, sem vídeo de referência |

- **As quatro tomadas usam o `reference-to-video`**, com voz e quadros juntos. O esquema aceita e não lista conflito, mas **a combinação ainda não foi testada**.
- Não há campo para dizer em que segundo cada quadro intermediário aparece. O modelo decide; a página não diz como.
- Plano B, se voz e intermediários não funcionarem juntos: gerar só com início, fim e voz, dividindo a tomada num quadro-chave.

### Quadros-chave

- Treze quadros: 1a a 1d, 2a a 2c, 3a a 3c e 4b a 4d (a tomada 4 abre no 3c). Textos em `scripts/ensaio-prova.ts`.
- **O que manteve cozinha, luz e posições iguais:** mandar o quadro anterior como referência de enquadramento, com o rosto do cliente borrado. O rosto vem sempre das fotos, nunca de um quadro gerado.
- A corrigir antes do vídeo final: no 2c, o prato vira uma ave inteira; no 4b e no 4c, o rosto do cliente fica de lado demais; no 4b, o bilhete aparece em branco; no 3b, o filtro de barro some; a travessa da ceia muda no 4d. São cerca de 6 imagens, 0,24 US$.

### O modelo barato não serviu para testar as ligações

O Wan 2.2 turbo aceita rosto e quadro final, e cada vídeo tem 5 s, sem ajuste. Em **10 de 12 trechos ele ignorou o quadro inicial** e já abriu no quadro final. Trocar o tamanho das imagens não mudou nada (2 tentativas); a causa é desconhecida. Só o 1a → 1b e o 2a → 2b fizeram o caminho inteiro, e com defeito: o Papai Noel sai de quadro no primeiro, e um homem diferente aparece no segundo. **Esses pontos viraram fusões na montagem.** O ensaio prova a ordem, o enquadramento, o ritmo, a legenda e o som; **não prova** os movimentos de sentar, entrar na cozinha e recuar a câmera.

### Custo do vídeo final

| Tomada | Segundos | Uma passagem | Risco | Por quê |
|---|---|---|---|---|
| 1, o flagrante | 10 | 1,57 | alto | ponta dos pés, cliente entrando no quadro e susto, tudo junto |
| 2, o prato | 9 | 1,41 | alto | câmera sobe do prato aos dois; sentar e pegar o garfo; o bilhete tem de continuar legível |
| 3, nunca ninguém | 11 | 1,73 | médio | pouca ação, mas três falas e dois rostos de perto |
| 4, a família | 10 | 1,57 | muito alto | quatro rostos, duas pessoas andando e sentando |
| **Total** | **40** | **6,28** | | |

- Uma passagem: **6,28 US$**. Com uma repetição de cada tomada: **12,56 US$**. Mais 0,24 de quadros corrigidos.
- Restam **5,12 US$** dos 21. **Não cobre uma passagem:** faltam 1,40; com uma repetição de tudo, faltam 7,68.
- A luz se acende na montagem: a tomada 1 é gerada inteira com a lâmpada acesa e escurecida até o clique. É um risco a menos.
- Ordem sugerida: gerar a tomada 3 primeiro (1,73). É a mais calma e responde se voz e quadros intermediários funcionam juntos.

### Por cliente

O cliente aparece nas quatro tomadas, então **todas são refeitas em cada pedido**: 6,28 US$ numa passagem, mais cerca de 0,50 de quadros. Com uma repetição de tudo, perto de 13 US$. No roteiro v3 o pedido Simples refazia 4 planos curtos, 1,88 US$. A história contínua custa cerca de 3 vezes mais por pedido em vídeo; os preços de venda foram pensados antes disso.

## Sexta rodada (2026-12-18): plano-sequência, preparo sem custo

O dono confirmou a história e deu o método: cada cena tem primeiro e último quadro, e uma mini cena de conexão liga uma à outra, "como se realmente estivesse sendo filmado". O filme passa a ser um plano-sequência de 45 s, em 13 trechos, 4 deles conexões (tabela e comparação das duas formas de gerar a conexão no `roteiro-v4.md`). **Os custos da tabela da quinta rodada ficam substituídos por estes:**

| | US$ |
|---|---|
| Vídeo final, uma passagem (4 tomadas, 45 s) | 7,07 |
| Com uma repetição de cada tomada | 14,13 |
| Por cliente, uma passagem (todas as tomadas, mais cerca de 0,50 de quadros) | 7,57 |

- **Modelo do novo ensaio:** `minimax/h3-max-turbo/image-to-video`, com primeiro e último quadro, de 0,92 a 15 s, 0,025 US$/s a 480P (página lida em 2026-12-18; **ainda não testado**). Os 13 trechos custam cerca de 1,36 US$. O primeiro teste é um trecho que começa com o cliente em quadro: foi nesse caso que o Wan falhou 10 vezes em 10.
- **Quadros a fazer:** 0a (o Papai Noel entrando) e 1b (o cliente 1 assustado, no lugar do sorriso); a corrigir: 2c, 3b, 4b e 4c.
- **Emendas:** `scripts/emendas.ts` mede salto de imagem, luz, cor e velocidade. Nos trechos do ensaio v2 ele aponta salto nas 6 junções medidas, como se vê no vídeo.

## Sétima rodada (2026-12-18): cadeia completa, animatic e tomada 1 pronta

O segundo ensaio no modelo barato não foi liberado: o teste será a tomada 1 no próprio Kling 4. Liberado só para imagens: até 16,38 no livro. Gasto: **0,48 US$** (total **16,36 de 21**): 1 quadro no Nano Banana 2 (0,08) e 10 no Seedream 4.5 (0,40). Um desses 10 foi contado como cobrado porque o programa foi interrompido depois do envio; a imagem foi refeita.

- **Cadeia:** 14 quadros, do 0a ao 4d. Folha na ordem: `node scripts/montagem-sequencia.ts folha`.
- **Corrigido sem custo, por composição de versões com a mesma câmera:** 3b (o filtro de barro veio do 3c), 4b (o prato veio de outra versão) e 4c (o cartão em branco foi coberto com a toalha). No 1b voltou uma versão anterior: a nova parecia selfie e olhava quase para a câmera.
- **Defeitos que ficam:** no 4b e no 4c o cliente 1 está quase de costas (o rosto volta no 4d); no 2c o garfo já está perto da boca, e o roteiro pedia o meio do caminho; a travessa do 4d mostra a ave inteira, e antes eram fatias; no 4c Dona Lurdes ainda não sorri e as duas seguem na porta.
- **Animatic:** quadros parados com uma câmera virtual contínua. Nas conexões, prato ou rosto têm a mesma posição e o mesmo tamanho nos dois quadros. Na confissão, a câmera chega ao rosto do Papai Noel e o clipe 13 entra com imagem e voz. Ele prova ordem, ritmo, legenda e som; **não prova** movimento de pessoas.
- **Tomada 1 (0a → 1a → 1b → 1c → 1d, 11 s, 1,73 US$):** prompt em `scripts/tomadas-prova.ts`, com voz fixa, gerada com a luz acesa. O programa só mostra o pedido; nenhum clipe está liberado. Voz e quadros intermediários juntos nunca foram testados.
- **Se a tomada 1 sair boa,** o livro vai a 18,09 e restam 2,91; as outras três custam 5,34 numa passagem. **Faltam 2,43 US$** para terminar sem nenhuma repetição.

## Oitava rodada (2026-12-18): tomada 1 no Kling 4

Uma geração, `kling/v4/reference-to-video`, 11 s, 720p, 1,73 US$, 234 s de espera; mais 0,01 da transcrição. Total **18,09 de 21**. O custo é o estimado pelo preço publicado; a fatura da fal.ai não foi consultada.

- **Voz fixa e quadros intermediários funcionam juntos** na mesma chamada.
- **Câmera:** os quadros tinham a câmera parada. Cada um foi recortado por uma janela que abre de 1,75 até 1 (`JANELAS` em `scripts/tomadas-prova.ts`), e o modelo seguiu o deslize.
- **Passagem pelos quadros:** abriu no 1a (0 s), 1b em 4,1 s, 1c em 5,7 s, 1d em 11 s, todos quase exatos. **O 0a foi ignorado:** o Papai Noel já aparece com o presente na bancada. Causa desconhecida; pode ser a diferença pequena entre 0a e 1a.
- **Continuidade:** nenhum corte nem salto de luz nas medidas e nos quadros olhados. A velocidade não é constante: a câmera anda nos primeiros 4 s e quase para depois.
- **Fala:** "Ho, ho, ho?" na transcrição, com a boca do Papai Noel acompanhando.
- **Defeito:** o cliente 1 ri com os dentes à mostra de 8 a 9,5 s; o pedido era boca fechada. Não fala.
- **Montagem** (`scripts/montagem-tomada1.ts`, sem custo): noite até 3,9 s, com o vidro da lâmpada seguido quadro a quadro; clique quando a mão chega ao interruptor. Do som do modelo fica só a fala.
- **Para as próximas:** o primeiro quadro tem de ser bem diferente do segundo, ou sair da lista; escrever "sorriso sem mostrar os dentes".
- **Falta:** tomadas 2 a 4, 5,34 US$ numa passagem; restam 2,91. **Faltam 2,43 US$**, sem repetição.

## Nona rodada (2026-12-18): correções antes da tomada 2

Gasto: **zero** (total 18,09, máximo liberado 28,09). Os cinco pedidos de imagem voltaram com erro 403, saldo esgotado na conta da fal.ai, sem cobrança.

- **Mão a mais no interruptor (fim da tomada 1 e 1d):** em vez de apagar, a montagem faz uma aproximação lenta de 7,2 a 9,5 s, até 1,12, encostada à direita. A mão sai do quadro e a câmera deixa de parecer parada. A tomada 2 começa na mesma janela (`JANELAS['1d']`), então o modelo não recebe a mão.
- **Cliente 1 antes do clique:** cabeça e corpo ficam em sombra, acompanhando a câmera; ele só aparece de fato quando a luz acende.
- **2b e 4d:** textos novos em `scripts/ensaio-prova.ts`. No 2b ele senta na ponta esquerda, com a câmera do 2c; no 4d ninguém olha para a câmera, a ave inteira vira fatias e o bilhete fica na mesa. **Ainda não gerados:** os antigos viraram `2b.v3` e `4d.v3`, e a folha e o animatic não rodam até os novos existirem.
- **Revisão da cadeia:** o bilhete some do 3a em diante, e o prato cheio do 3c aparece pela metade no 4b. Dois retoques prontos em `cenas/prova/v4/retoques.json` (fora do Git); entra só a região da mesa, sem tocar nos rostos.
- **Tomadas 2 a 4:** prompts em `scripts/tomadas-prova.ts`. Nenhum clipe está na lista de liberados do programa: cada um entra depois de conferido o anterior.

## Décima rodada (2026-12-18): tomadas 2 a 4 e o filme de 45 s

Gasto: **8,49 US$** (total **26,58 de 28,09**), pelo preço publicado; a fatura da fal.ai não foi consultada.

| O que | US$ |
|---|---|
| Tomadas 2, 3 e 4 | 5,34 |
| Pontes: 4 de 3 s e 1 de 5 s (uma das de 3 s ficou fora do filme) | 2,67 |
| Imagens: 3 no Seedream 4.5 e 4 retoques no Nano Banana 2 | 0,44 |
| Transcrições | 0,04 |

- **Quadros:** 2b com ele na ponta esquerda; 4d sem ninguém olhando para a câmera (o cliente veio da versão anterior, com a mesma câmera); mesmo prato e bilhete do 2c ao 4d.
- **Tomada 2:** fala "Pra mim?" certa. O modelo fez dois cortes secos (4,5 e 7,6 s) e um tranco (2,4 s).
- **Tomada 3:** sem corte, três falas certas, rosto estável. É a que tinha os quadros mais parecidos entre si.
- **Tomada 4:** fala certa. Abriu direto no 4b, pulando o 3c, e cortou em 7,2 s.
- **Pontes** (`PONTES` em `scripts/tomadas-prova.ts`): a 2a e a 34 saíram contínuas. A 2b e as duas da tomada 4 cortaram de novo, quando alguém muda de lugar na tela. Nesses pontos, e no tranco da tomada 2, 8 a 10 quadros são feitos por deformação entre os dois lados (programas em `cenas/prova/v4/*-une.py`, fora do Git).
- **Montagem** (`scripts/montagem-filme.ts`): só os trechos sem fala aceleram, de 1,15 a 1,7 vez, para caber em 45 s. Na ponte 34 a janela sobe por 1,5 s, porque o modelo criou um segundo prato.
- **Nitidez na emenda 1 → 2:** a aproximação de 1,12 não aparece na medida (206 antes, 190 depois).
- **Defeitos que ficam:** o Papai Noel não é visto entrando; giro rápido em 40,2 s, com o Papai Noel borrado por 0,4 s; tranco leve em 12 e em 18 s; o cliente 1 ri com dentes em 8 s; a tigela de maionese some da mesa em 12 s e o garfo some depois da garfada; o prato quase não diminui; o gorro ora tem pompom, ora não; as travessas aparecem na mesa quando a câmera recua no fim; a letra do bilhete treme nas uniões.
- **Regra para as próximas:** quadros vizinhos com a mesma câmera ou quase, e ninguém trocando de lado na tela. Foi isso que separou a tomada 3 das outras.
- **Custo para outro cliente:** cerca de **10 US$** numa passagem (tomadas 7,07; pontes 2,2; imagens 0,8) e até **14** com duas repetições. O tempo de geração foi de cerca de 4 minutos por clipe.
