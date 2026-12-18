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
