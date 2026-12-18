# Modelo 2 de Natal: "Foto de família ganha vida" (roteiro de produção)

> **Estado (2026-12-18): entra na oferta como "trend" (família do modelo Dança), nos níveis da ficha C2b.** Por produzir; vem depois dos vídeos-modelo do Pai Natal e do Papai Noel. Os preços e as vagas deste roteiro, se os houver, foram substituídos por `venda/natal/combos/01-oferta-combos.md`.

Escrito em 2026-12-18 a partir da ideia do dono: "a pessoa manda [a foto de uma] confraternização em família e fazemos a foto ganhar vida, pra cada pessoa na foto fazemos uma entrada, uma dança e depois todos se posicionam para a foto, que é o último take do vídeo. [...] usar também para envio de felicitações de Natal."

**História em uma linha:** a foto da família aparece parada; uma a uma, as pessoas "saem" dela e dançam uns segundos, cada uma com o seu nome; no fim todos voltam ao lugar, o flash dispara e o vídeo termina na própria foto, transformada em cartão de Boas Festas com o nome da família.

**Usa fotos de pessoas reais: segue sempre a decisão N4.** Só adultos; autorização escrita e áudio de cada pessoa; o dono confere os rostos na prévia e depois da ampliação; nenhuma foto, recorte ou quadro de cliente vai a IA externa nem a subagente; a pasta do cliente fica fora do alcance das sessões. **O exemplo público é feito com uma família inventada** (secção 6), porque mostrar o vídeo de um cliente pede autorização de publicação de cada pessoa.

## 1. Formato

- **Quadro:** vertical 9:16, 1080×1920 no final. A foto do cliente costuma ser horizontal: entra com fundo desfocado da própria foto por trás (ffmpeg), sem cortar ninguém.
- **Duração:** 2 s de abertura + 3 s por pessoa + 4 s do regresso à pose + 3 s de cartão. Com 2 pessoas, 15 s; com 4, 21 s; com 6, 27 s. **Máximo 6 pessoas** (acima disso passa dos 30 s e os rostos ficam pequenos demais na tomada de grupo).
- **Sem fala.** Trilha original (uma de 3 trilhas de Natal já prontas, ou feita de propósito como extra).
- **Reaproveita o caminho do Dança:** `scripts/venda1.ts` (quadro por pessoa no FLUX.3 Klein, clipe de 4 s no LTX-2.5, música no ACE-Step) e `scripts/montagem-venda1.ts`. O que é novo: a entrada com nome, a tomada do regresso à pose e o cartão final.

## 2. Blocos

| # | Duração | Como é feito | O que se vê | Som |
|---|---|---|---|---|
| 0 | 2 s | ffmpeg, sem placa | a foto original, parada, com aproximação lenta; legenda "Uma foto de família…" | trilha entra baixa |
| 1 a N | 3 s cada | Klein + LTX, por pessoa | a pessoa sozinha, no cenário da foto, a dançar; entra a deslizar de um lado, com o nome em baixo ("Avó Rosa") | trilha no ritmo; um "pop" na entrada |
| N+1 | 4 s | LTX **ao contrário** (secção 3) | o grupo todo ainda a mexer-se, a rir, a ajeitar-se; vão parando até ficarem na pose exata da foto | trilha abranda; "atenção… já!" não: sem fala |
| N+2 | 3 s | ffmpeg, sem placa | clarão do flash e clique; a **foto original, em resolução inteira**, dentro de uma moldura de cartão: "Feliz Natal · Família [NOME] · 2026" e a frase extra | clique da máquina, acorde final com sinos |

O aviso "Feito com IA" fica o vídeo todo.

## 3. O último take: como o grupo chega à pose da foto

**O problema:** o gerador parte de uma imagem e inventa o que vem depois. Pedir-lhe que *termine* numa imagem dada é o caminho de primeiro e último quadro, que na revelação da máscara (entrega A5) não ficou bom e foi trocado por corte seco.

**A solução, sem nada novo: gerar para a frente e tocar ao contrário.**
1. O primeiro quadro da tomada é a **própria foto** (recortada para 9:16 com o grupo inteiro, ou com faixas desfocadas se não couber).
2. Pede-se ao LTX-2.5 um movimento de "desmanchar a pose": as pessoas relaxam, riem, olham umas para as outras, mudam o peso de perna, alguém ajeita o cabelo.
3. O clipe é invertido no ffmpeg (`reverse`). Tocado ao contrário, o grupo **vai-se compondo** e o último quadro é exatamente a foto.
4. Corta-se para a foto original em resolução inteira com o clarão do flash por cima (3 a 4 quadros brancos, que escondem a diferença de nitidez entre o clipe ampliado e a foto verdadeira).

**Prompt de movimento (tomada do grupo, 4 s):**
`Static locked camera, no zoom, no pan. The group holds the posed photo for a moment, then everyone relaxes at the same time: they laugh, turn their heads to look at each other, shift their weight, one person adjusts their hair, shoulders drop. Everyone stays in the same place, nobody walks away, nobody leaves the frame, nobody enters. Faces stay the same people. Constant lighting. No speech. No music.`

**O que o movimento não pode ter**, porque ao contrário fica estranho: alguém a andar para fora, líquidos, fumo, confete ou neve a cair, velas, objetos a cair, fala (a boca ao contrário nota-se), piscar de luzes com sentido. Se a foto tiver árvore com luzes a piscar, não é problema (pisca igual nos dois sentidos).

**Riscos e planos B:**
- **Rostos pequenos que mudam** (6 pessoas a 0,30 MP): a tomada é curta (usa-se só os últimos 2,5 a 3 s do clipe invertido, a parte mais perto da foto), e o vídeo acaba na foto verdadeira. Se mesmo assim um rosto mudar, **plano B:** fazer o regresso em 2 tomadas de meio grupo (metade esquerda, metade direita), cada uma com os rostos maiores, e juntá-las em ecrã dividido que se funde na foto.
- **O movimento invertido parece artificial:** **plano C**, o da primeira encomenda: o último dançarino faz a pose, corte seco com clarão, foto. Menos bonito, zero risco.
- **O clipe começa com um salto** (os primeiros quadros do LTX às vezes mexem a imagem toda): descartam-se os primeiros 4 quadros do clipe original, que ao contrário são os últimos; o clarão cobre a junção.

## 4. A entrada e a dança de cada pessoa (3 s)

1. **Quadro da pessoa (Klein, com a foto como referência):** `Isolate only the [posição: second person from the left] from the reference photo, same face, same hair, same clothes, same body, standing alone, full body, centered, in the same room as the photo with nobody else in frame, vertical 9:16, natural light as in the photo, no text, no logos.` Roupa: a mesma da foto (padrão) ou camisola de Natal lisa, sem letras nem marcas, se o cliente pedir.
2. **Clipe (LTX-2.5, 4 s, usa-se 3 s):** um dos três passos genéricos de `scripts/venda1.ts` (pés, balanço de braços, ombro com saltinho), descritos sem copiar coreografia de ninguém. Pessoas mais velhas ou que a foto mostra sentadas recebem o passo calmo: `sways gently side to side, clapping softly to the rhythm, smiling`.
3. **Entrada (ffmpeg, sem placa):** o clipe entra a deslizar do lado em que a pessoa está na foto (0,3 s), com um contorno branco fino que some; o nome aparece em baixo durante 2 s. Sem nome dado pelo cliente, não há legenda.
4. **Ordem:** da esquerda para a direita da foto, para o regresso à pose fazer sentido.

Tudo o resto (limites de RAM, texto codificado à parte, uma geração por vez, conferência técnica só em texto) é igual ao que a primeira encomenda fixou.

## 5. Se o cliente mandar um vídeo curto em vez da foto

- **Aceita-se** vídeo de até 20 s, filmado parado, com o grupo junto.
- Um comando extrai os 5 quadros mais nítidos em que todos olham para a frente; **o dono escolhe um**, que passa a ser "a foto". Daí em diante é igual.
- Extra possível, sem placa: os 2 s de abertura (bloco 0) usam o **vídeo verdadeiro** em vez da foto parada, sem som. É filmagem real, não IA, e torna o "antes e depois" mais forte.
- As autorizações são as mesmas: de cada pessoa que aparece no quadro escolhido. Quem aparece no vídeo mas não no quadro escolhido é cortado do trecho de abertura, ou a abertura usa só o quadro.
- Não se aceita vídeo com crianças em que seja impossível recortá-las.

## 6. O exemplo público: família inventada

Para o Instagram, a landing page e o anúncio, o vídeo é feito com uma **família que não existe**:
- **A "foto":** gerada no Klein, texto para imagem, horizontal 3:2: `A posed family Christmas photo taken with a phone flash in a modest Portuguese living room: four adults standing close together in front of a small decorated Christmas tree, smiling at the camera: Avó Rosa, a 72-year-old Portuguese grandmother with short grey hair and a burgundy cardigan; Paulo, a 48-year-old man with short dark hair, a trimmed beard and a plain dark-green sweater; Sofia, a 45-year-old woman with shoulder-length brown hair and a plain cream sweater; Inês, a 22-year-old woman with long dark hair and a plain red sweater. Slightly imperfect amateur framing, warm indoor light, photorealistic, natural skin texture, no text, no letters, no logos, no watermark.`
- **Nomes de exemplo:** Avó Rosa, Paulo, Sofia, Inês. Cartão: "Feliz Natal · Família Fonseca · 2026".
- Por ser gente inventada, os quadros deste exemplo **podem** ser conferidos por subagente revisor (rosto e mãos). Os de clientes, nunca.
- A legenda do exemplo diz "Família de demonstração criada por IA".

## 7. Custo de placa previsto (estimativa; a primeira encomenda dá a medida real)

| Parte | Conta | No PC |
|---|---|---|
| Quadro por pessoa (Klein) | ~20 s | — |
| Clipe por pessoa (LTX, 4 s) | 5 a 7 min (14 a 21 com pouca RAM) | — |
| Ampliar 3 s por pessoa | 3 × 5 a 7 min | — |
| **Por pessoa** | | **20 a 30 min** |
| Tomada do regresso (LTX 4 s + ampliar 3 s) | | 20 a 30 min |
| Trilha pronta / trilha própria | 0 / ~2 min | — |
| **2 pessoas** | | **~1 h a 1 h 30** |
| **4 pessoas** | | **~1 h 40 a 2 h 30** |
| **6 pessoas** | | **~2 h 20 a 3 h 30** |

Mais 30 % quando uma tomada tem de ser refeita. Tempo do dono por pedido: 45 a 75 minutos (recolher autorizações, escolher o quadro, conferir rostos duas vezes, entregar); não medido.

## 8. Ordem de produção e aceite

1. Gerar a "foto" da família inventada (3 seeds; escolher a mais parecida com foto de telemóvel).
2. **Primeiro o risco:** a tomada do regresso (secção 3), em 2 seeds, invertida e colada à foto com o clarão. Se o plano A reprovar, tentar o B; se o B reprovar, fica o C e isso é dito ao maestro.
3. Os 4 clipes de pessoa, as entradas com nome, a trilha, a montagem, a ampliação e o acabamento.
4. Deixar o caminho repetível: um comando por pedido, com a pasta do cliente fora do projeto (entrega S3 do Sprint), prévia em baixa resolução com marca d'água antes da ampliação, e a página de rostos lado a lado para o dono conferir.

**Aceite:**
- exemplo de 20 a 30 s, vertical, 1080×1920, -14 LUFS, aviso de IA, terminando na foto dentro do cartão;
- o último quadro do clipe do regresso e a foto não mostram salto visível depois do clarão (conferido quadro a quadro);
- cada pessoa do exemplo reconhecível como a mesma da "foto" (subagente revisor, por ser gente inventada);
- tempo de placa por etapa medido e gravado;
- o comando recusa pedido sem o registo de autorização de cada pessoa (sistema de consentimento, entrega B1).
