# "Frágil": do roteiro aos segundos de prova

Escrito em 2026-12-18. Conceito escolhido pelo dono em `conceitos-piloto.md`, seção 1. Roteiro corrigido, pedidos de imagem e medidas em `fragil.json`; envio e limites em `scripts/fragil.ts`. Fotos, imagens e gastos ficam em `cenas/fragil/`, fora do Git.

## 1. O que mudou no roteiro, sem mudar a história

| Furo | Conserto |
|---|---|
| Laço amarrado: a tampa não podia levantar no plano 7 nem sair no 9, e ninguém o amarrava de novo antes do 14 | a fita é costurada no corpo da caixa e o laço, na tampa solta; nada se desamarra |
| No 9 ninguém sabia onde estava a tampa | o Papai Noel a agarra no 8, segura pela borda e a devolve no 10 |
| No 10, a tampa "cobria a lente" vista de frente, o que não tem lógica | o 10 é o ponto de vista do cliente, agachado dentro da caixa |
| No 9 o cliente se abaixava inteiro: gesto grande com rosto real | a tampa entra no alto e só os olhos sobem; virar e se abaixar acontecem no corte |
| No 14 a mão puxava o laço, o que a IA faz mal e já não servia | dois toques na tampa, como quem bate a uma porta |
| A outra caixa, do mesmo tamanho, ia em cima da única roda de trás | vai num reboque baixo de duas rodas, coberta, desde o 4 |
| A porta abria batendo na caixa (13) | porta dupla já aberta; a caixa fica do lado de fora, com ele sempre à direita dela |
| Adesivo FRÁGIL só num plano | fica na lateral da caixa, que os outros planos não mostram |

**Porta 1 do auditor: aberta.** Primeira rodada: 2 graves (tampa que mudava de mãos sem se ver, no 8; porta que batia na caixa, no 13). Corrigidos, um segundo agente leu tudo de novo: **nenhum grave**, 17 médios e 10 leves. Depois disso simplifiquei ou esclareci os planos 3, 4, 6, 8, 9, 11, 12, 13, 15, 19 e 20; essa última mudança será lida de novo na porta 2, junto com as imagens. O filme passou de 24,2 para 25,2 s. **Risco aceito na prova:** sem os planos 7 e 8, o cliente surge de pé logo depois da caixa fechada; a tampa que chacoalha no 4 e o som dela saltando fazem a ponte.

**Cabe?** Caixa de 85 x 85 x 95 cm: um adulto agachado cabe, e de pé a borda bate no quadril. Plataforma de 95 x 95 cm, a 35 cm do chão: a caixa cabe. Com a tampa ela chega a 1,35 m, e os olhos do Papai Noel ficam a 1,65 m: ele enxerga a rua.

## 2. As imagens

`node scripts/fragil.ts` mostra tudo e não envia nada.

| Ordem | O quê | Quantas | US$ |
|---|---|---|---|
| 1 | Papai Noel: rosto | 3 | 0,24 |
| 1 | Caixa | 2 | 0,16 |
| 2 | Papai Noel: corpo inteiro, perfil, gesto do cachecol, a partir do rosto escolhido | 3 | 0,12 |
| 2 | Triciclo com a caixa escolhida e o reboque | 2 | 0,08 |
| 3 | Quadros dos planos 1, 2, 4 e 10 | 8 | 0,32 |
| 3 | **Plano 9 ★**: 2 só com o cliente, 2 com o Papai Noel ao fundo segurando a tampa | 4 | 0,16 |
| 3 | **Plano 16 ★** | 4 | 0,16 |
| | Soma | 26 | 1,24 |
| | Reserva para consertos (6 imagens) | | 0,26 |
| | **Teto** | | **1,50** |

- Cliente sempre das três fotos originais sem corrente, no Seedream 4.5. Imagem gerada nunca vira referência do rosto dele.
- Quadros em 2160 x 3840. A cópia escolhida (`escolher`) é a mesma que o auditor vê e que o vídeo usa.
- Roupa do cliente: sobretudo cinza-chumbo aberto sobre tricô creme. Nenhuma peça vermelha nem mostarda: essas cores são do Papai Noel e da caixa.

**"Isto parece foto de banco de imagens ou novela?"** Cada pedido tem de responder com o que está errado na cena:

| Quadro | O que impede a pose |
|---|---|
| 1 | a caixa está no ar, torta, com a sombra embaixo |
| 2 | ele encara a lente como quem manda a caixa se comportar; luz só por trás |
| 4 | uma roda fora do chão, água na lente, caixa enorme à frente dele |
| 10 | visto de dentro da caixa, com a tampa já vindo |
| 9 | figura de proa de um triciclo: vento, cidade caindo atrás, cara de quem não devia estar ali |
| 16 | ainda subindo, um ombro mais alto, papel preso no cabelo |

### O que saiu (2026-12-18)

**Gasto: 1,48 de 1,50 US$**, 30 imagens. As versões de cada cena sem o cliente caíram de 2 para 1, para pagar os consertos.

| Problema | Saída |
|---|---|
| O Seedream não sabe desenhar triciclo de carga: fez bicicleta com a caixa em cima | Nano Banana 2, descrevendo um veículo conhecido (triciclo de sorveteiro); depois o Seedream só refez em alta a partir da imagem pronta |
| "Luz azul no outro lado do rosto" virou mancha azul na pele | tirada no computador; nos pedidos novos, "a pele mantém a cor natural" |
| Cliente com o Papai Noel ao fundo: o segundo virou outro homem ou ganhou pele branca na roupa | o plano 9 ficou só com o cliente |
| Cliente "dentro da caixa" saía atrás ou em cima de um carro | recorte; no 16, a caixa fica abaixo do quadro |

**Auditor, com rostos cobertos.** Primeira rodada: 2 graves (pernas sem corpo no 1; no 9, o texto pedia uma tampa que ninguém segura). Consertados no computador e no texto. Segunda rodada, nas três partes: nenhum grave apontado pelos revisores. **O laudo ainda trava o vídeo** por um grave medido pelo programa: o rosto do Papai Noel é pequeno demais no plano 4. Depois do laudo, os quadros 9 e 10 levaram limpeza leve. Antes de pagar vídeo: fechar o enquadramento do 4, simplificar os textos (uma ação por plano) e refazer o laudo.

### Segunda leva, a pedido do dono (2026-12-18)

Imagens: 2,52 US$ no total, limite de 3,00. O Papai Noel passou a ser o clássico, grande e imponente, com pelo branco, gorro e barba longa, sem arma. Na descida, a caixa esconde as pernas e o cliente ri na ventania. Na saída, a caixa tem tamanho para um adulto. **O auditor achou 3 graves** nas cenas "Sossega" (caixa pequena) e da tampa (caixa do avesso e cenário errado): as duas serão refeitas antes de qualquer vídeo.

### Os segundos de prova (2026-12-18)

7,5 s, cinco trechos, dois deles refeitos a pedido do dono. **Imagens: 2,84 US$ no total. Vídeo: 4,97 de 5,00 US$** (acabou: nada mais sem novo ok). Laudo do auditor antes de pagar: liberado, sem grave. Aprovado pelo dono na versão 3.

- Cortes em múltiplos de meio segundo (trilha a 120 por minuto); a orquestra entra inteira no corte da descida. Montagem em `scripts/fragil-montagem.ts`.
- Trilha e vento gerados no PC. Baque, rodas e tampa vêm do próprio clipe. O cliente não tem voz: o riso só se vê.
- Antes de vender: o vento usa o Stable Audio, que pede registro comercial (`docs/audio.md`).
- Correções do dono (2026-12-18): o cliente estava de cabelo comprido na descida e "Sossega" saiu com "ê". "Vento no cabelo" faz a IA alongar o cabelo: o texto passou a dizer que ele é curto em todos os quadros, e o vento fica no casaco. Para a vogal aberta, a fala vai escrita "Sosséga", com "wide open é, as in café". A abertura se mede no som (`cenas/fragil/retoque/vogal.py`): de 331 a 408 Hz antes, de 550 a 594 Hz agora.
- **Aceite do dono (2026-12-18):** "arrume isso e está aprovado", sobre uma segunda barba que a IA fez nascer no pescoço quando o cliente joga a cabeça para trás. Retirada no PC, sem custo (`cenas/fragil/retoque/pescoco.py`). Conferir sempre o pescoço quando a cabeça inclina.
- O trecho da fala foi gerado em 720p e ampliado, para caber no limite; os outros são 1080p.
- O que funcionou: imagem já no meio da ação, uma ação por plano, vento e luz passando, câmera presa ao veículo. Para caber um adulto, mostrar a tampa mais larga que o Papai Noel e esconder as pernas com a parede da caixa.

## 3. Como o dono julga

Folha para celular, com letras, e os dois quadros de parede em tela cheia. Três perguntas: **"Sou eu?" "Eu poria na parede?" "Eu pagaria?"** Antes disso, auditor e conferência a olho; nada com defeito visível vai a ele.

## 4. Os segundos de prova

Planos 1, 2, 4, 9 e 10: 6,9 s no filme, 16 s gerados.

| | US$ |
|---|---|
| 16 s em 1080p (0,235 US$/s) | 3,76 |
| Uma repetição, a mais cara (plano 9, 4 s) | 0,94 |
| Conferir a fala e margem | até 0,30 |
| **Teto** | **5,00** |

- O plano 2 tem fala e usa o modelo com voz fixa, hoje cadastrado só em 720p. Se ele não aceitar 1080p, fica em 720p, e a conta cai 0,23.
- **Voz:** a mesma já aprovada pelo dono. O tom mais seco se pede no texto. Só muda se, no teste, ela não servir ao "Sossega."
- O programa só libera esses cinco planos, com a frase do dono, as palavras dele ao aprovar as imagens e o laudo do auditor.

## 5. O filme inteiro, antes de gastar (2026-12-18)

O dono, ao aprovar a prova: "Mudou de nível, agora o que vai dizer se é viável ou não é a continuidade entre as cenas". Esse é o critério daqui em diante. **Nada foi gasto nesta etapa.** Corte a corte: `fragil-continuidade.md`. Prévia: `python scripts/fragil-previa.py` (28 s, só recortes feitos no PC e os trechos já pagos).

### O que os trechos aprovados mostram e o texto antigo não dizia

| Trecho | O que se vê | O que mudou nos outros planos |
|---|---|---|
| 1 | o adesivo FRÁGIL está na face da frente | no triciclo e na porta, essa face fica virada para longe |
| 4 | etiqueta parda à direita; pano do reboque é cinza | etiqueta sempre à direita; pano cinza no 19 |
| 1 a 10 | luz âmbar mais forte à esquerda | regra para todos |
| 9 | gola deitada; cabelo curto; ninguém atrás do cliente: com ele de pé, o Papai Noel sumia | o Papai Noel entra atrás dele, desfocado, no PC; o 16 precisa de gola deitada e cabelo mais curto: conserto antes do vídeo dele |
| 10 | a tampa na mão direita dele, à esquerda da tela | é desse lado que ele a segura (7, 9 e 9b) e que o cliente olha (9b) |

### As passagens difíceis

| Passagem | Solução |
|---|---|
| A tampa levanta e ele se ergue | 7 e 8 viraram **uma tomada só, sem corte**: começa nos olhos pela fresta e chega ao primeiro quadro real da descida. Quem empurra a tampa é o cliente, por dentro, com as duas mãos; o Papai Noel só a apanha, já solta |
| O Papai Noel sumia do 7 ao 9b | aparece atrás do cliente, desfocado e sério, no guidão, com a tampa erguida, e começa a trazê-la quando a sombra cai. É a imagem dele do plano 10, posta no PC (`scripts/fragil_noel.py`), sem custo. **Mexe no 9 aprovado só no fundo: o cliente não é tocado, e o clipe antigo continua guardado** |
| Olhos abertos na descida | o clipe pago tinha mais: volta a olhar para nós no fim. O trecho aprovado entra inteiro, com mais 0,8 s depois. Com o plano novo, passa de 1 s seguido de olhos abertos |
| Ele se abaixa antes de a tampa fechar | plano novo, 9b: nasce do último quadro real da descida; a sombra cai, ele olha para trás e se abaixa; a parede vermelha cobre a tela e o corte some nela |
| Mesma caixa e roupa na entrega | 16 e 18 são a mesma tomada de 4 s; caixa, fita, etiqueta e lados fixados na tabela |
| A outra caixa | fita verde-escura, para não se confundir com a do cliente; coberta pelo pano cinza desde o 4 |

**Sinal só nosso, proposto:** o forro do casaco é de **chita florida**. Com o casaco fechado não aparece, então nada do que foi aprovado muda. Vê-se quando a barra varre a tela (3), numa fresta na porta (13) e na borda da prancheta (17).

### O que o auditor passou a fazer

Pedido com `cortes: true`: a porta 1 descreve também cada corte, fim de um plano contra o começo do seguinte, item por item, e não abre se faltar um. Com clipe já pago, `ultimo` aponta o quadro real em que o trecho termina, e é ele que se compara.

**Porta 1, no filme inteiro.** Primeira leitura: 2 graves (o giro do 3 não cabia em meio segundo; no 7, a IA teria de inventar a luva que pega a tampa) e 24 médios. Corrigidos os graves e os médios que eram de texto. Segunda leitura, por outro agente, com o texto novo e os 19 cortes da prévia lado a lado (rosto do cliente coberto): **nenhum grave**, 22 médios. Destes, os que eram da prévia ou do texto foram ajustados depois, sem terceira leitura; os de imagem viraram exigência do pedido de cada quadro. Os planos 3, 5, 6 e 11 a 20 ainda passam pelas portas 2 e 3 quando tiverem imagem.

Prévia conferida nos 672 quadros: todo salto de imagem cai num corte ou num gesto previsto (a varrida, a tampa, a porta, o clarão); em 2 para 3, 7 para 9 e 9 para 9b as duas pontas são quase a mesma imagem. Cinco falas ainda não têm voz gravada e aparecem como legenda.

## 6. A conta, com o preço medido aqui

Medido nesta produção: 2,84 US$ em 59 imagens e 4,97 em vídeo (7 clipes para 5 planos, mais 0,03 para conferir a fala). Daí saem três números: **0,235 US$ por segundo** em 1080p e 0,157 em 720p; **repetição multiplica o vídeo por 1,5** (4,94 pagos contra 3,29 se tudo saísse de primeira); **cada imagem final custou 0,32** (1,92 US$, sem os desenhos de personagem, para 6 imagens).

### Etapa 1: a prova de continuidade

Quatro cenas seguidas, 8,5 s: a tampa levanta e ele se ergue (7) > ri (9, pago) > se abaixa (9b) > a tampa fecha (10, pago).

| | US$ |
|---|---|
| Imagem do 7: 4 versões, 0,16; com consertos | até 0,50 |
| Vídeo: 7 (4 s) 0,94 + 9b (3 s) 0,71 | 1,65 |
| Uma repetição, a mais cara | 0,94 |
| **Teto** | **0,50 em imagens e 2,60 em vídeo: 3,10** |

**Passa se**, vendo as quatro cenas em sequência, o Papai Noel estiver sempre lá quando a caixa está aberta e não houver nenhuma troca visível de roupa, cabelo, objeto, luz ou lugar, com no máximo uma repetição. Se não passar, o filme para aqui.

Ordem: 9b primeiro (não precisa de imagem nova: nasce do clipe pago), depois a imagem do 7, auditor, e o 7.

**Frase para o dono colar:** "Libero o envio das minhas fotos e dos trechos já feitos do Frágil para a fal.ai, para a prova de continuidade: até US$ 0,50 em imagens e até US$ 2,60 em vídeo. Se o auditor não achar nada grave na imagem nova, pode seguir direto para o vídeo."

**Resultado (2026-12-18): feita por 1,97 US$** (0,32 em 8 imagens e 1,65 em 2 clipes), liberada pelo dono com a frase acima. Os dois vídeos saíram de primeira; a repetição não foi usada. **Aprovada pelo dono em 2026-12-18 ("Passou").** A etapa 2 ainda precisa de liberação própria, com valor.

- O auditor leu quatro vezes. Achou 2 graves, os dois na imagem de chegada do 9b: ela não mostrava que o cliente se abaixou; depois, a tampa mudava de face. Consertados antes de pagar o vídeo. Última leitura: nenhum grave.
- O que fez dar certo: **dar à IA a imagem de partida e a de chegada**, com o Papai Noel e a tampa nas duas.
- A imagem do 7 é uma gerada, aproximada no PC, com a parede da caixa do clipe 9 na frente, o laço refeito e a etiqueta escrita no PC.
- Na montagem (`scripts/fragil-previa.py`): etiqueta parada, porque a IA a rabisca ao balançar; trechos acelerados; sombra da tampa; aproximação até o vermelho.
- Defeitos que restam, rápidos: no 7, um volume azul-escuro atrás do cliente; no 9b, por cerca de dois quadros, o casaco vira um pano sem forma.

### Etapa 2: o resto do filme, só se a prova passar

| | US$ |
|---|---|
| 5 planos de ação em 1080p (3, 5, 6, 19, 20) | 3,53 |
| 4 detalhes em 720p (11, 12, 14, 15) | 1,88 |
| 2 planos com fala em 720p (13, 17) e as falas por cima, 5 s | 1,73 |
| Cliente: 16 e 18, 4 s em 1080p | 0,94 |
| Vídeo de primeira | 8,08 |
| **Vídeo com a repetição medida (1,5)** | **12,10** |
| 11 imagens a 0,32 (10 novas e o conserto da 16) | 3,50 |
| **Esperado** | **cerca de 15,60** |

**Filme pronto: cerca de 26 US$** (7,81 já gastos, até 3,10 na prova, 15,60 no resto), contra os 22 calculados no começo.

**Imagens feitas (2026-12-19): 3,44 de 3,50 US$**, liberadas pela frase do dono: "Libero o envio das minhas fotos e das imagens e trechos já feitos do Frágil para a fal.ai, para fazer as imagens do resto do filme, até US$ 3,50." O vídeo não está liberado.

- Continuidade consertada: etiqueta à direita no 6 como no 7; mesma rua, postes, reboque e lona cinza do 13 ao 18; etiqueta no 14; mesma folha escrita no 13 e no 17; borda da caixa aberta no 16; 17 com a câmera virada e a caixa no canto; mesmo reboque no 19 e no 20; adesivo do 1 apagado quadro a quadro (`scripts/fragil-adesivo.py`).
- Auditor, cinco leituras; a última, do 16 ao 20, sem grave. Depois dela só mudaram a cor da lona (13, 14, 16, 18) e a chuva de papel no 19 da prévia.
- Ficou fraco: 6 (a caixa parece mais baixa que no 7); 13 (o casaco parece ter duas camadas); 14 para 15 (a etiqueta vai da quina para o laço); 17 (interior da caixa parece vazio); 18 para 19 (o morro de luzes reaparece); 20 (a caixa verde um pouco à esquerda de onde pousou no 19).
- Na montagem, e não na IA: chita do 3, porta do 13, chuva de papel do 16 ao 20, subida do cliente no 16, cartão do 20; acelerar a queda do 19 e o fechar de olhos do 20.

### Cada cliente seguinte

| | De primeira | Com a repetição medida |
|---|---|---|
| Vídeo: 7, 9, 9b e 16/18, 14 s em 1080p | 3,29 | 4,94 |
| 3 imagens (7, 9 e 16) | 0,48 | 1,14 |
| Voz com o nome e as manias, 5 s | 0,79 | 1,18 |
| Conferir a fala | 0,03 | 0,03 |
| **Total** | **4,59** | **7,29** |

**Os 6,60 não valem mais: use 7,30.** Só chegam perto porque 7 e 8 viraram uma tomada e 16 e 18, outra; com um clipe por plano seriam cerca de 8,70. As imagens do cliente saíram mais caras que a média (0,38 cada), e é esse número que está na tabela. Com os clipes do cliente em 720p a conta cai para cerca de 5,65, mas a qualidade teria de ser comparada. Ninguém mediu ainda um segundo cliente: 7,30 é projeção com preços reais, não resultado.
