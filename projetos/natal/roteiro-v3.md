# Vídeo-prova de Natal, versão 3: "Ninguém sai sem comer" / "Nobody Leaves Hungry"

Escrito em 2026-12-18. É o roteiro de produção do vídeo que comprova o sistema de ponta a ponta. Substitui o `roteiro-v2.md` ("Já jantou?"), que ficou fora das regras novas do dono do mesmo dia: vender no Brasil (pt-BR) com inglês americano em segundo, e **rosto de pessoa real não fala**.

Nada foi gerado nem gasto para escrever este arquivo. Os preços vêm de `scripts/video-pago.ts` e de `docs/testes-qualidade.md` (seção "Comparação de rotas"); o que é suposição está marcado.

**História em uma linha:** o anfitrião da casa flagra o Papai Noel na cozinha no meio da noite e, sem dizer uma palavra, faz com ele o que faz com todo mundo: senta à mesa e não deixa sair sem comer. Quem dá presente a todos, pela primeira vez, recebe.

**Quem aparece:** três rostos de cliente, todos mudos. O **cliente 1** é uma pessoa real (um homem adulto, com foto e autorização próprias) e é o protagonista. As clientes 2 e 3 são pessoas inventadas. O Papai Noel é personagem inventado e é o único que fala.

## 1. O que mudou do v2 e por que a história ficou de pé

No v2 a avó e a filha falavam. Agora os três rostos de cliente são mudos e só o Papai Noel tem voz. Testei a história contra essa regra antes de mantê-la:

- **O anfitrião mudo fica mais forte, não mais fraco.** Ele manda com a sobrancelha, o queixo e o prato. O Papai Noel, nervoso, fala sozinho e perde todas as discussões para alguém que não abre a boca. É dupla clássica de comédia: o que fala demais e o que só olha.
- **Funciona sem som**, que é como muita gente vê vídeo no celular: o que ele decide aparece em gesto e em objeto (a cadeira puxada, o prato cheio, os pratos empilhados, o pano de prato no ombro).
- **A virada continua:** a comédia para no silêncio, o Papai Noel confessa que nunca ninguém fez um prato para ele, e o primeiro sorriso do anfitrião é a resposta.
- **O final mudou para melhor:** no v2 a avó dizia "pega mais dois pratos". Agora quem fala é o Papai Noel, já convertido à regra da casa, para a família parada na porta: "Senta aí, que daqui ninguém sai sem comer." A regra do dono da casa vira dele; é a risada do fim e dá o título.
- **O que saiu:** o plano geral dos quatro à mesa visto pela janela (rostos pequenos mudam, como no teste de grupo) e a marmita na porta (para caber em 35 s).

Por isso não troquei de história. Duas alternativas pensadas e descartadas: um narrador inventado contando tudo (tira a cena do presente e vira locução de anúncio) e uma história nova sem diálogo nenhum (perde a confissão, que é o que aperta a garganta).

**O papel do protagonista serve a qualquer adulto:** é "a pessoa da casa que dá de comer a todo mundo" (pai, mãe, avó, avô, tia). Num pedido, o cliente escolhe quem é; muda a roupa e a palavra com que o Papai Noel chama a pessoa no plano 8.

## 2. Formato e regras

- **Vertical 9:16**, 1080×1920 na entrega. **34,6 s** em 19 clipes e 1 imagem parada; corte de 30 s na seção 7.
- **Só adultos.** Papai Noel genérico, sem marcas, sem letras em objetos.
- **Quem fala:** só o Papai Noel. **Os três rostos de cliente não falam e não mexem a boca como se falassem**: lábios fechados em todos os planos deles.
- **Rosto de cliente sempre grande e sozinho no quadro.** Nenhum plano com dois rostos de cliente nítidos.
- **Planos de cliente:** 3 s gerados, no máximo 1,4 s de movimento usado, expressão contida e **já pronta no quadro inicial**. Motivo: no teste do Kling 4 com uma avó inventada falando, um revisor deu 6/10 ao rosto em pt-BR (ao sorrir pareceu mais nova e foi mudando até o fim do clipe) e 7,5/10 em inglês. O dono ouviu o clipe e não apontou problema no rosto; a nota fica como alerta.
- **Cada close do protagonista é diferente dos outros** em escala, ângulo e fundo, para a mudança de humor se ler mesmo com o rosto quase parado.
- **Falas:** uma frase de até 8 palavras por clipe, entre aspas no prompt, com o idioma por extenso.
- **Pronúncia em pt-BR:** o dono ouviu o Kling 4 ler "hora" como "ROra" (o H mudo virou R). Por isso **nenhuma fala em pt-BR tem palavra começada por H**; se um dia for indispensável, escreve-se sem o H no prompt e com a grafia certa na legenda. As falas também evitam palavras que o modelo possa ler à inglesa (nomes próprios, siglas, palavras iguais nas duas línguas). O "Ho… ho…?" é a exceção, comentada na seção 5.
- **Comida não é manipulada.** Ninguém serve, corta nem segura talher; os objetos mudam entre cortes. Com gente em cena, os pratos ficam parados na mesa.
- **Mãos não pegam em nada.** Nos planos de cliente ficam fora do quadro ou de braços cruzados.
- **Câmera:** parada ou aproximação lenta. Um movimento por plano.
- **Texto na tela** (legendas e cartão) só na montagem, nunca gerado pela IA. Aviso "Feito com IA" no cartão final.

## 3. Fichas fixas (repetir palavra por palavra)

**[ESTILO]**
> cinematic still from a high-end Christmas TV commercial, shot on a 35mm cinema camera with a 40mm lens, shallow depth of field, natural skin texture with pores, soft warm practical lighting, gentle film grain, rich but natural colors, vertical 9:16 frame, no text, no letters, no logos, no watermark

**[NOEL]** (personagem inventado; nunca tem rosto de cliente)
> a real-looking 68-year-old man as Santa Claus, heavyset with a round belly, weathered ruddy cheeks, kind tired grey-blue eyes with crow's feet, a natural full white beard and moustache with slightly wiry uneven hairs, bushy white eyebrows, forehead damp with sweat, wearing a deep burgundy-red wool coat unbuttoned at the collar with worn cream sheepskin trim, a brown leather belt with a plain brass buckle, a soft red wool cap with cream trim, the coat looks hand-made and well used, not a costume

**[VOZ]** (igual em todos os clipes com fala, para a voz não mudar de um para outro)
> His voice is a deep, warm, slightly gravelly baritone of a man in his late sixties, soft-spoken and gentle. Voice only: no music, no background sound.

**[SACO]** `a large worn dark-red burlap sack with a rope tie`

**[COZINHA]**
> a Brazilian middle-class family kitchen on a hot Christmas Eve night, plain white wall tiles, white cabinets, a table with a light floral tablecloth and four chairs, the table top clear, on the counter behind: a plain unbranded clay water filter with no label, a platter of sliced roast turkey, a bowl of farofa, a bowl of rice with raisins, a plate of rabanadas and a caramel flan, an open window with warm night air and a string of warm fairy lights, one warm ceiling lamp above the table

**Os três rostos de cliente:**

| Ficha | Papel | Frase fixa |
|---|---|---|
| **[CLIENTE 1]** (pessoa real) | protagonista, o anfitrião | `the man from the reference photos, with exactly his face, age, hair and build, wearing a plain navy-blue cotton t-shirt` (a partir do plano 9: `, a red-and-white checked dish towel over his left shoulder`) |
| **[CLIENTE 2]** Dona Lurdes (inventada) | chega à porta | `Dona Lurdes, a 72-year-old Brazilian woman, short curly white hair, light-brown skin, round face with soft smile lines, small gold hoop earrings, wearing a light lilac cotton robe over a short-sleeve floral cotton nightgown` |
| **[CLIENTE 3]** Márcia (inventada) | chega à porta | `Márcia, a 46-year-old Brazilian woman, shoulder-length wavy dark-brown hair slightly messy from sleep, tan skin, oval face, wearing a plain coral short-sleeve cotton pyjama top` |

A aparência do cliente 1 vem só das fotos dele, nunca de descrição em texto. As fotos ficam fora do Git.

**[MUDO]** (entra em todo prompt de vídeo com rosto de cliente; trocar `He/His` por `She/Her` nas clientes 2 e 3)
> He does not speak. His lips stay closed the whole time. No dialogue, no voice. His identity, age and facial features stay the same; only the described small movement happens.

### Continuidade

1. **Folhas de personagem** (frente e três quartos, fundo neutro): Papai Noel, cliente 1, cliente 2 e cliente 3. As dos clientes saem das fotos de cada um.
2. **Um quadro-mestre da cozinha**, sem ninguém, com a lâmpada acesa. As travessas ficam na bancada; a mesa fica livre.
3. **Todo quadro inicial** é feito por edição de imagem com referências (quadro-mestre mais as folhas de quem aparece). Nunca só de texto.
4. **Posições fixas:** a porta do corredor fica à esquerda, a mesa e a janela à direita. Os clientes olham da esquerda para a direita; o Papai Noel, da direita para a esquerda. É o que cola plano e contraplano.
5. **Conferir rosto e boca no quadro parado antes de pagar o vídeo.** Quadro com rosto diferente da foto não vai para o Kling.
6. **O pano de prato xadrez** é a marca do anfitrião: aparece na beira da mesa no plano 6 e no ombro dele do plano 9 em diante. É o que mostra, sem som, quem serviu.

## 4. Lista de planos

Todos no **Kling 4** (fal.ai, 720p, 0,157 US$ por segundo; o som vem sempre incluído). "Gerado" é o que se paga; o tempo da primeira coluna é o que entra na montagem. Custo da coluna: uma tentativa. Em negrito, os planos com rosto de cliente. 🗣 = plano com fala, o único tipo que se refaz no inglês.

| # | Tempo (usado) | Plano | Ação | Fala pt-BR | Fala en-US | Som | Gerado / custo | Ligação com o seguinte |
|---|---|---|---|---|---|---|---|---|
| 1 | 0,0–2,4 | Geral da cozinha, câmera parada na altura da mesa. Um clipe só, com a luz acesa; a montagem escurece e azula o primeiro 1,5 s e acende no clique | O Papai Noel vai na ponta dos pés até a mesa, saco nas costas; no clique, congela no meio do passo e só os olhos vão para a esquerda | — | — | grilos, um sininho abafado; **clique** do interruptor em 1,5 s; silêncio | 4 s / 0,63 | o olhar dele leva a quem acendeu |
| **2** | 2,4–3,8 | **Cliente 1**, do peito para cima, na porta à esquerda, corredor escuro atrás | Surpresa: olhos bem abertos, sobrancelhas levantadas, parado | — | — | silêncio; um pizzicato baixinho começa | 3 s / 0,47 | ele encara a direita: corta para quem ele vê |
| 3 🗣 | 3,8–5,6 | Close do Papai Noel | Vira a cabeça para ele e tenta um sorriso | "Ho… ho…?" | "Ho… ho…?" (o mesmo clipe) | voz fraca, perguntando | 3 s / 0,47 | pergunta sem resposta: corta para ele |
| **4** | 5,6–7,0 | Close do **cliente 1**, dos ombros para cima, já dentro da cozinha, azulejos ao fundo | Recomposto e sério; aponta a cadeira com o queixo | — | — | relógio de parede | 3 s / 0,47 | a ordem muda provoca a desculpa do outro |
| 5 🗣 | 7,0–9,2 | Plano médio do Papai Noel em pé, saco no ombro | Encolhe os ombros, olhar de quem pede licença | "Eu só vim deixar um presentinho…" | "I was just dropping off a little something…" | voz baixa; **cadeira arrastando** por cima do fim da fala | 4 s / 0,63 | o arrastar da cadeira corta a desculpa e lança a música |
| 6 | 9,2–10,4 | Inserção de cima: a mesa, a cadeira puxada, um prato fundo com peru, farofa e arroz, vapor; na beira da mesa, o pano de prato xadrez | Só o vapor se mexe; aproximação lenta | — | — | música cheia; prato pousando na batida | 3 s / 0,47 | corte na batida |
| 7a | 10,4–11,6 | Plano médio do Papai Noel sentado, guardanapo de pano no colarinho | Bochechas cheias, olhos fechados de prazer, mastiga | — | — | "hmmm" | 3 s / 0,47 | corte na batida |
| 7b | 11,6–12,2 | A mesma inserção do plano 6: dois pratos vazios empilhados e a travessa de rabanada. **Imagem parada**, com aproximação feita na montagem | Nada se mexe | — | — | louça na batida | imagem / 0 de vídeo | de barriga cheia, ele tenta ir embora |
| 8 🗣 | 12,2–14,6 | Plano médio do Papai Noel se levantando da cadeira, a mão pousada no saco | Começa a explicar, sem graça. O clipe traz a frase inteira; a montagem corta depois de "inteiro" / "world" | "Filho, eu tenho o mundo inteiro pra visitar." | "Son, I've got the whole world to visit." | música por baixo | 4 s / 0,63 | a frase é cortada no meio pelo olhar do anfitrião |
| **9** | 14,6–15,8 | **Cliente 1**, do peito para cima, de braços cruzados, pano de prato no ombro, geladeira ao fundo | Só levanta uma sobrancelha | — | — | a música segura uma nota | 3 s / 0,47 | o olhar resolve: corta para o Papai Noel já sentado |
| 10 | 15,8–17,0 | Close do Papai Noel sentado de novo, bochechas cheias | Olhos arregalados; atrás dele, quatro pratos empilhados | — | — | última batida; **a música corta seco** | 3 s / 0,47 | o silêncio abre a confissão |
| 11 🗣 | 17,0–19,8 | Close do Papai Noel, olhando o prato | Engole, fala baixo, sem olhar para ele | "Nas outras casas, tá todo mundo dormindo." | "Every year, it's milk and cookies." | só o relógio | 4 s / 0,63 | o anfitrião escuta |
| **12** | 19,8–21,0 | Close fechado do **cliente 1**, só o rosto, três quartos, luzinhas desfocadas ao fundo | A testa relaxada, os olhos atentos e mais brandos | — | — | relógio | 3 s / 0,47 | volta para o Papai Noel, mais perto |
| 13 🗣 | 21,0–24,4 | Close mais fechado do Papai Noel, aproximação muito lenta | Olhos marejados; no fim, levanta os olhos para ele | "Ninguém nunca fez um prato pra mim." | "Nobody's ever fixed me a plate." | uma nota de violão de nylon no fim | 5 s / 0,79 | o olhar dele pede a resposta |
| **14** | 24,4–25,8 | Close do **cliente 1**, dos ombros para cima, quase de frente, janela com luzinhas ao fundo | O primeiro sorriso dele no filme, pequeno, de lábios fechados | — | — | o violão continua; fora de quadro, **uma porta abre** | 3 s / 0,47 | ele não se vira: corta para a porta |
| **15a** | 25,8–27,0 | Close da **cliente 2** na porta à esquerda | Olhos arregalados, boca fechada, despenteada | — | — | a música prende a respiração | 3 s / 0,47 | corta para quem está ao lado dela |
| **15b** | 27,0–28,0 | Close da **cliente 3** na porta, um passo atrás | Olhos arregalados; o olhar vai do Papai Noel para o anfitrião | — | — | a mesma suspensão | 3 s / 0,47 | corta para o que as duas veem |
| 16 🗣 | 28,0–30,8 | Plano médio do Papai Noel sentado, guardanapo no colarinho, virado para a porta | Aponta as cadeiras com o queixo, igual ao anfitrião, enquanto avisa | "Senta aí, que daqui ninguém sai sem comer." | "Trust me, nobody leaves this house hungry." | a música abre, sinos | 4 s / 0,63 | a reação de quem ouviu |
| **17** | 30,8–31,8 | Close da **cliente 3**, ainda na porta | Um sorriso pequeno, de lábios fechados, olhando o anfitrião | — | — | risos ao fundo | 3 s / 0,47 | corta para quem ela olha |
| **18** | 31,8–34,6 | **Cliente 1** grande em primeiro plano à esquerda, três quartos, nítido, pano de prato no ombro; ao fundo, bem desfocados, o Papai Noel à mesa e as duas sentadas de costas para a câmera | Ele olha a mesa cheia com o mesmo sorriso pequeno. Usa 1,4 s de movimento; depois o quadro congela, com aproximação feita na montagem | — | — | música cheia, acorde final | 3 s / 0,47 | cartão por cima do quadro congelado |

**Total:** 19 clipes e 1 imagem parada, 64 s gerados, **10,05 US$** numa passagem. Nove clipes têm rosto de cliente: seis do cliente 1 (planos 2, 4, 9, 12, 14 e 18), um da cliente 2 (15a) e dois da cliente 3 (15b e 17). Seis têm fala (3, 5, 8, 11, 13 e 16), todos só com o Papai Noel.

**Expressões do cliente 1, para ele se reconhecer:** surpresa (2), seriedade (4), sobrancelha levantada (9), escuta (12), sorriso pequeno (14) e sorriso de quem vê a mesa cheia (18).

**Cartão final (montagem, por cima do plano 18):**
- pt-BR: "Sempre cabe mais um prato." / "Feliz Natal da família Silva" / pequeno, embaixo: "Feito com IA"
- en-US: "There's always room for one more plate." / "Merry Christmas from the Silva family" / "Made with AI"

("Silva" é nome inventado para o exemplo; no pedido entra o nome da família do cliente.)

### O fio (por que os planos se ligam)

Cada plano responde ao anterior: o clique acende a luz, o olhar do Papai Noel mostra quem acendeu, o susto do anfitrião vira seriedade, o "ho, ho" bate no silêncio dele, o queixo dá a ordem, a desculpa é cortada pela cadeira, a cadeira lança a comida, de barriga cheia o Papai Noel tenta fugir, a sobrancelha o senta de novo, o exagero acaba em silêncio, o silêncio dá a confissão, a confissão dá o sorriso, a porta traz a família, e ele repete para as duas, com o mesmo gesto de queixo, a regra que acabou de aprender. O prato é o objeto que atravessa o filme: cheio, empilhado, confessado ("um prato pra mim") e prometido no cartão ("sempre cabe mais um prato").

## 5. Quadro inicial e prompt de vídeo de cada plano

Todos os quadros são feitos por edição com as referências da seção 3. Nos planos com fala, o prompt de vídeo termina com `[VOZ]`; nos de cliente, com `[MUDO]`.

| # | Quadro inicial (prompt de imagem) | Prompt de vídeo |
|---|---|---|
| 1 | `Wide shot at table height of [COZINHA], the warm ceiling lamp on. [NOEL] on the right side of the frame near the open window, body facing left toward the table, on tiptoe at the start of a step, [SACO] over his shoulder, one arm out for balance. Door to a dark hallway on the far left. [ESTILO]` | `Static camera. The man sneaks two slow exaggerated tiptoe steps to the left toward the table, balancing the sack, then suddenly freezes mid-step; only his eyes move to the left. No speech.` |
| 2 | `Chest-up shot of [CLIENTE 1] standing in the hallway doorway on the left, his face large in the frame, eyes wide open and eyebrows raised in surprise, lips closed, looking to the right, arms down and out of frame, dark hallway behind him, warm light on his face. [ESTILO]` | `Static camera. He stands still, staring to the right in surprise, and blinks once. [MUDO]` |
| 3 | `Close-up of [NOEL], head still turned toward the table on the left of frame, mouth closed, only his eyes looking far left, caught, [COZINHA] softly blurred behind, warm lamp light. [ESTILO]` | `Static camera. He slowly turns his head to the left, forces a weak smile and lets out a hesitant, breathy Santa laugh, almost a question: "Ho… ho…?" No music. [VOZ]` |
| 4 | `Close-up of [CLIENTE 1], shoulders up, now inside the kitchen with plain white wall tiles softly blurred behind, looking to the right, serious and composed, lips closed, chin slightly lifted. Warm lamp light. [ESTILO]` | `Static camera. Without blinking, he gives one small firm nod of his chin toward the right, as if pointing at a chair. [MUDO]` |
| 5 | `Medium shot of [NOEL] standing in [COZINHA], facing left, [SACO] over one shoulder, shoulders slightly hunched, apologetic eyes, his free arm hanging at his side. [ESTILO]` | pt-BR: `Static camera. He says softly in Brazilian Portuguese, apologetic: "Eu só vim deixar um presentinho…" Natural lip sync, his arms do not move. [VOZ]` · en-US: `…says softly in American English, apologetic: "I was just dropping off a little something…"` |
| 6 | `Top-down close shot of the table with a light floral tablecloth: a chair pulled out at the bottom edge of the frame, one deep white plate of sliced roast turkey with farofa and rice with raisins, steam rising, a folded cloth napkin beside it, a red-and-white checked dish towel lying at the left edge of the table, no hands, no cutlery in use. [ESTILO]` | `Very slow push-in. Only the steam moves. No people, no hands.` |
| 7a | `Medium shot of [NOEL] seated at the table facing left, a white cloth napkin tucked into his collar, cheeks full, eyes closed in bliss, hands resting flat on the table, a plate in front of him, no cutlery in his hands. [COZINHA] behind. [ESTILO]` | `Static camera. He chews slowly with full cheeks and eyes closed, a small happy nod. Hands stay flat on the table; the plate does not move. No speech.` |
| 7b | `Same top-down framing as the plate shot: now two empty white plates stacked, and beside them a platter of rabanadas dusted with cinnamon, a few crumbs on the tablecloth, the checked dish towel at the left edge, no steam, no hands. [ESTILO]` | Sem vídeo: a imagem entra parada, com aproximação de 3% feita na montagem. |
| 8 | `Medium shot of [NOEL] half-risen from the chair, facing left, napkin still tucked into his collar, one hand resting on [SACO] on the floor beside him, an awkward polite smile. [COZINHA] behind. [ESTILO]` | pt-BR: `Static camera. He straightens up a little and says politely in Brazilian Portuguese, a bit embarrassed: "Filho, eu tenho o mundo inteiro pra visitar." Natural lip sync, his hand stays on the sack. [VOZ]` · en-US: `…says politely in American English, a bit embarrassed: "Son, I've got the whole world to visit."` |
| 9 | `Chest-up shot of [CLIENTE 1] standing by the table, his face large in the frame, arms crossed, lips closed, one eyebrow slightly raised, looking to the right; a plain white refrigerator softly blurred behind him. [ESTILO]` (ficha com o pano de prato) | `Static camera. He raises one eyebrow a little higher and holds the stare. Arms stay crossed. [MUDO]` |
| 10 | `Close-up of [NOEL] seated, cheeks full, eyes wide looking to the left, napkin at his collar; behind him on the table, softly blurred, a stack of four empty white plates. [ESTILO]` | `Static camera. His eyes stay wide, cheeks full; he stops chewing. Nothing else moves. No speech.` |
| 11 | `Close-up of [NOEL] seated, napkin at his collar, looking down at the table, mouth closed, the stack of plates and the fairy lights softly blurred behind. Warm lamp light, slightly darker corners. [ESTILO]` | pt-BR: `Static camera. He swallows, keeps looking down and says quietly in Brazilian Portuguese: "Nas outras casas, tá todo mundo dormindo." Natural lip sync, no hand movement. [VOZ]` · en-US: `…says quietly in American English: "Every year, it's milk and cookies."` |
| 12 | `Tight close-up of the face of [CLIENTE 1], three-quarter view, looking to the right and slightly down, lips closed, brow relaxed, eyes soft and attentive, the warm fairy lights of the window softly blurred behind him. [ESTILO]` (ficha com o pano de prato, se o ombro aparecer) | `Very slow push-in. He listens, completely still, and blinks once slowly. [MUDO]` |
| 13 | `Tighter close-up of [NOEL] seated, same angle as before, napkin at his collar, looking down, eyes glistening, mouth closed. Warm lamp light, darker corners. [ESTILO]` | pt-BR: `Very slow push-in. He says very quietly in Brazilian Portuguese: "Ninguém nunca fez um prato pra mim." Then he slowly raises his eyes to the left. Natural lip sync. [VOZ]` · en-US: `…says very quietly in American English: "Nobody's ever fixed me a plate." Then he slowly raises his eyes to the left.` |
| 14 | `Close-up of [CLIENTE 1], shoulders up, almost frontal, head turned slightly to the right, a small warm closed-lip smile already on his face, eyes bright, the open window with fairy lights softly blurred behind him. [ESTILO]` (ficha com o pano de prato) | `Very slow push-in. He holds the small closed-lip smile and gives one tiny nod. [MUDO]` |
| 15a | `Close-up of [CLIENTE 2] standing in the hallway doorway on the left, her face large in the frame, hair a little messy from sleep, eyes wide, lips closed, staring to the right in disbelief, dark hallway behind her. Warm lamp light. [ESTILO]` | `Static camera. She stands frozen with wide eyes and blinks once. [MUDO]` |
| 15b | `Close-up of [CLIENTE 3] in the same doorway, her face large in the frame, the lilac shoulder of another person out of focus at the right edge, eyes wide, lips closed, looking to the far right. Warm lamp light. [ESTILO]` | `Static camera. Her eyes move slowly from the far right to slightly nearer right, then back. Nothing else moves. [MUDO]` |
| 16 | `Medium shot of [NOEL] seated at the table facing left toward the door, napkin tucked into his collar, relaxed and content, hands flat on the table, the stack of empty plates beside him. [COZINHA] behind. [ESTILO]` | pt-BR: `Static camera. While nodding his chin toward the empty chairs, he says warmly in Brazilian Portuguese, like friendly advice: "Senta aí, que daqui ninguém sai sem comer." Natural lip sync, hands stay on the table. [VOZ]` · en-US: `…he says warmly in American English, like friendly advice: "Trust me, nobody leaves this house hungry."` |
| 17 | `Close-up of [CLIENTE 3] in the hallway doorway, her face large in the frame, a small amused closed-lip smile already on her face, looking to the right. Warm lamp light. [ESTILO]` | `Static camera. She holds the small closed-lip smile and shakes her head very slightly. [MUDO]` |
| 18 | `[CLIENTE 1] large in the left foreground, three-quarter view, in sharp focus, small closed-lip smile, looking to the right toward the table. Far in the background, heavily out of focus: [NOEL] seated at the table facing the camera, and two women seated with their backs to the camera, one with short curly white hair in a lilac robe, one with wavy dark-brown hair in a coral top, plates on the table. [COZINHA]. Upper third of the frame calm for a title. [ESTILO]` (ficha com o pano de prato) | `Very slow push-in on him. He keeps the small smile and blinks slowly. In the blurred background, soft small movements. [MUDO]` |

**Idioma dentro do prompt:** a fala vai entre aspas, com `in Brazilian Portuguese` ou `in American English` por extenso. Ouvir cada clipe até o fim, porque um modelo já trocou de idioma no meio da frase.

**"Ho… ho…?"** é a única fala com H. Aqui o H aspirado é o que se quer, e por isso o prompt pede uma risada, sem nomear idioma. Se o modelo disser "rô, rô", serve para o pt-BR (é como se diz no Brasil) e o inglês refaz esse clipe (0,47 US$ a mais por tentativa).

**As falas em inglês não são tradução ao pé da letra**, e duas são diferentes de propósito. No plano 11, o americano ouve "milk and cookies", que é o costume de lá; o brasileiro ouve "tá todo mundo dormindo", porque aqui ninguém deixa leite e biscoito. "Fixed me a plate" é como se diz nos Estados Unidos fazer o prato de alguém; "a little something" faz o papel de "presentinho"; "Son" faz o de "Filho". O dono confirma o tom das de pt-BR; as de inglês precisam ser lidas por um americano antes de virar anúncio nesse idioma.

**Contagem de palavras (limite 8):** pt-BR 2, 6, 8, 7, 7 e 8; inglês 2, 8, 8, 6, 6 e 7.

## 6. Versão em inglês: o que se refaz

- **Clipes refeitos: 5** (planos 5, 8, 11, 13 e 16), a partir dos **mesmos quadros iniciais**. Só muda o prompt de vídeo. O "Ho… ho…?" serve aos dois idiomas, salvo o caso da seção 5.
- **Nenhum plano com rosto de cliente é refeito.** Como os clientes são mudos, o que eles fizeram vale para qualquer idioma.
- **Montagem:** a mesma linha do tempo, trocando os 5 clipes, o arquivo de legendas e o cartão. Música e efeitos são os mesmos.
- **Para isso funcionar,** cada plano com fala ocupa o mesmo tempo nas duas versões (a fala em inglês é mais curta em dois planos; a sobra fica como respiro, com o ponto de corte ajustado dentro do plano), e a montagem guarda voz, música e efeitos em faixas separadas.
- A ceia continua brasileira na versão em inglês. É uma versão falada e legendada para mostrar o produto fora do Brasil, não um vídeo com casa americana.

## 7. Som, música e ritmo de corte

- **Música original instrumental, sem letra**, a 100 batidas por minuto (uma batida = 0,6 s). Do plano 6 ao 10, todos os cortes caem na batida: 9,2 · 10,4 · 11,6 · 12,2 · 14,6 · 15,8 · 17,0.
- **Quatro andamentos:**
  1. *0 a 9 s, "flagrado":* quase silêncio. Sons da casa (grilos, clique, relógio) e um pizzicato baixinho a partir do plano 2. Cortes no olhar.
  2. *9 a 17 s, "a mesa":* a música entra inteira no arrastar da cadeira. Cortes secos na batida. É a parte que faz rir.
  3. *17 a 26 s, "um prato pra mim":* a música corta seco no plano 10. Silêncio com relógio; uma nota de violão no fim da confissão. Planos mais longos, com aproximação de câmera. É a parte que aperta.
  4. *26 a 35 s, "senta aí":* a música prende em quem chega à porta, abre na fala do Papai Noel e fecha num acorde sob o cartão.
- **Do som dos clipes só se aproveita a voz.** O Kling 4 gera som em todos e entrega uma faixa única. Nos 13 clipes sem fala o som é descartado. Nos 6 com fala, o prompt pede só voz; se vier ruído ou música junto, a voz é isolada antes da mistura (passo ainda por construir, seção 9). Ambiente e efeitos vêm de banco de sons ou de gravação própria, com a licença anotada.
- **Legendas:** queimadas na montagem em todas as falas, um arquivo por idioma. São elas que seguram a história com o som desligado.
- **Mistura:** falas à frente, -14 LUFS, como em `scripts/acabamento.ts`.
- **Tamanho final:** os clipes saem a 720p e a montagem amplia para 1080×1920 com o ffmpeg. O teste inicial (seção 9) gera um close a 1080p no Kling 4 (0,235 US$ por segundo, 50% mais caro) para comparar; só se a diferença for visível no celular vale gerar tudo a 1080p.
- **Corte de 30 s:** saem os planos 7b, 12 e 17, o plano 1 cai para 2,0 s e o plano 18 para 2,0 s (30,6 s).
- **De onde vem a música:** serviço ainda não escolhido nem medido.

## 8. Custo

Preço medido: Kling 4 a 0,157 US$ por segundo, mínimo de 3 s por clipe; um clipe de 4 s custou 0,63 US$ nos testes. Tentativa que sai ruim também se paga. Suposições, não medições: 0,06 US$ por imagem final (a edição simples medida custou 0,04), 0,01 US$ por esboço, 0,50 US$ por faixa de música, 0,50 US$ por idioma para tratar a voz, e 10% do vídeo em chamadas que falham depois do envio (nos testes foram 17%, com parte talvez estornada). Câmbio do projeto: 1 € = 1,05 US$.

| Item | Uma passagem (tudo certo na 1.ª) | Realista | Tentativas no realista | Limite de tentativas |
|---|---|---|---|---|
| Clipes do Papai Noel e inserções, sem fala (1, 6, 7a, 10; 13 s) | 2,04 | 4,08 | 2 por plano | 2 |
| Clipes com fala (3, 5, 8, 11, 13, 16; 24 s) | 3,77 | 9,42 | 2,5 por plano | 3 |
| Clipes com rosto de cliente (9 clipes; 27 s) | 4,24 | 14,84 | 3,5 por plano | 4 |
| **Vídeo** | **10,05** | **28,34** | | pior caso 32,34 |
| Folhas (4), quadro-mestre (1) e quadros iniciais (20): 25 imagens | 1,50 | 4,50 | 3 por imagem | 3 |
| Fotos das duas clientes inventadas (4 imagens) | 0,24 | 0,36 | 1,5 | 2 |
| Storyboard em esboço (20 esboços) | 0,20 | 0,40 | 2 | 2 |
| Música | 0,50 | 1,00 | 2 | 2 |
| Tratar a voz do Papai Noel (isolar e igualar) | 0 | 0,50 | | |
| Um close a 1080p, para comparar | 0 | 0,71 | 1 | 1 |
| Chamadas que falham depois do envio | 0 | 2,83 | 10% do vídeo | |
| **Versão pt-BR** | **12,49 US$** (cerca de 12 €) | **cerca de 39 US$** (37 €) | | pior caso 43,16 |
| **Extra do inglês** (5 clipes com fala, 21 s) | **3,30 US$** | **cerca de 9,60 US$** (9 €) | 2,5 por plano, mais voz e falhas | pior caso 11,38 |
| **As duas versões** | 15,79 US$ | **cerca de 48 US$** (46 €) | | pior caso 54,54 |

**Menor teto que dá para cumprir** (cobre o pior caso com os limites de tentativas da última coluna):
- **só pt-BR: 45 US$** (cerca de 43 €);
- **pt-BR e inglês: 56 US$** (cerca de 53 €).

Plano ou imagem que estourar o limite de tentativas não recebe mais dinheiro: troca-se o quadro inicial ou simplifica-se o plano (menos movimento, enquadramento mais fechado, quadro parado com movimento feito na montagem). Com duas tentativas em tudo a versão pt-BR custaria cerca de 28 US$; abaixo disso só se entrega aceitando planos com defeito.

**O que este custo diz sobre um pedido de cliente (cálculo, não medição):** num pedido do nível Simples só os planos com rosto de cliente são refeitos; os do Papai Noel, as falas, a música e a montagem-base vêm do vídeo-modelo. Com os 9 planos deste roteiro, cerca de 17 US$ por pedido no realista (14,84 de vídeo, mais folhas e quadros). A versão em inglês de um pedido não custa clipe nenhum a mais.

**Tempo de máquina (estimativa):** cada geração do Kling 4 levou de 3 min 22 s a 4 min 44 s nos testes. Cerca de 55 gerações de vídeo no realista dão de 3,5 a 4,5 horas de espera, uma por vez, mais os quadros, a escolha e a montagem. Um dia de trabalho para a versão pt-BR; mais 1 a 2 horas para o inglês.

## 9. De ponta a ponta: as etapas da prova

O pedido da prova é do nível Simples, da "família Silva": o cliente 1 é real e dá as fotos e a confirmação dele; as clientes 2 e 3 são inventadas. O dono faz o papel do cliente nas aprovações. **Antes da etapa 3, o dono define o teto de gasto** (seção 8); sem ele nada pago começa.

| # | Etapa | O que acontece na prova | Já existe | Falta construir |
|---|---|---|---|---|
| 1 | Pedido e fotos | Nome da família, idioma, fotos das 3 pessoas e a confirmação de que cada uma autorizou o envio a serviços externos de IA | `src/consentimento.ts` (registro de autorização); textos em `venda/natal/` | o registro do pedido (um arquivo por pedido, em pasta fora do Git, com as fotos e a confirmação); as fotos das duas clientes inventadas |
| 2 | Roteiro | Este arquivo, com o nome da família e os papéis preenchidos | `roteiro-v3.md`; `scripts/quadros-natal.ts` (monta prompts a partir de frases fixas, para o roteiro antigo) | os planos e as fichas deste roteiro num arquivo de dados, para o sistema ler em vez de alguém copiar prompts |
| 3 | Storyboard em esboço | Um esboço barato por plano, numa folha única com as falas, para aprovar a história antes de gastar com quadros finais | nada | geração de imagem em serviço pago (o `scripts/video-pago.ts` só faz vídeo e voz) e a folha do storyboard |
| 4 | Aprovação do esboço | O dono, como cliente, aprova ou pede uma mudança | nada | registro da aprovação no pedido (quem, quando, o que pediu) |
| 5 | Quadros | Folhas de personagem, quadro-mestre e os 20 quadros iniciais; rosto e boca conferidos em cada quadro, com a nota anotada | cadeia recomendada nos testes (FLUX Pro Ultra e FLUX Kontext); `scripts/ultimo-quadro.ps1` | o mesmo comando de imagem da etapa 3, com várias referências (modelo ainda por escolher e testar); registro do quadro aprovado e da nota de parecença |
| 6 | Clipes | 19 clipes no Kling 4, um por vez, com limite de tentativas e livro de gastos | `scripts/video-pago.ts` (Kling 4 na fal.ai, estimativa antes de cada chamada, livro de gastos, recusa acima do teto) | **hoje o script recusa qualquer chamada:** o teto é fixo em 20 € e o livro já tem 20,63 US$. Falta teto e livro por projeto, e um comando que percorre a lista de planos, respeita o limite de tentativas e guarda a escolha de cada plano |
| 7 | Montagem | Linha do tempo de 34,6 s; ampliar para 1080×1920; isolar a voz dos 6 clipes com fala; legendas e cartão nos dois idiomas; música e efeitos | `scripts/acabamento.ts` e `src/acabamento.ts` (junta tomadas, legendas, cor, -14 LUFS, aviso de IA; `docs/acabamento.md`) | o projeto de acabamento deste roteiro (pt-BR e inglês); isolamento de voz; música e efeitos com licença anotada; conferir se o acabamento aceita imagem parada, quadro congelado, escurecer um trecho e cartão por cima do último plano |
| 8 | Aprovação do vídeo e entrega | O dono, como cliente, aprova o vídeo final; arquivo em 1080×1920; resumo com custo, tentativas e tempo de cada etapa; fotos apagadas em até 30 dias, na pasta local e no serviço | relatório do acabamento (`.relatorio.json`); regra dos 30 dias | o resumo do pedido, que é a prova em si; o pedido de apagamento no serviço; a entrega pode ser manual nesta prova |

**Conferência de qualidade:** `scripts/conferir.ts` confere texto na imagem e mãos, mas usa a placa do PC e não confere rosto. Na prova, rosto e boca são conferidos pelo dono e por um revisor em quadros parados, como nos testes. O cliente 1 é quem diz se se reconhece.

**Ordem que gasta menos:**
1. Etapas 1 a 4 (menos de 1 US$).
2. Folhas e quadros dos planos 12, 13 e 14 (menos de 1 US$). Os quadros do 12 e do 14 são postos lado a lado: se não se vê a diferença entre "escuta" e "sorriso", a virada não existe e os quadros são refeitos antes de qualquer vídeo.
3. **Teste de três clipes** (cerca de 2,50 US$ numa passagem): o plano 14 (o sorriso do cliente 1), o mesmo plano a 1080p e o plano 13 (a confissão). O dono vê e ouve: se o rosto e a voz não passarem, o resto não se gera.
4. Só então os outros quadros e clipes.

## 10. O que ainda não está provado

- **Rosto real:** esta prova é o primeiro teste. Até aqui todos os resultados são de pessoas inventadas.
- **Rosto de cliente no Kling 4, calado:** os testes foram com um rosto falando. Calado, com expressão contida e pouco movimento, a expectativa é melhor, mas não foi medido. Por isso 3,5 tentativas no custo.
- **O sorriso (planos 14 e 18) é o maior risco:** foi ao sorrir que o rosto mudou no teste. O quadro inicial já traz o sorriso pronto e a montagem usa no máximo 1,4 s de movimento; se ainda assim mudar, entra o quadro parado com aproximação feita na montagem.
- **Boca de cliente mexendo sozinha:** como o Kling 4 sempre gera som, pode mexer a boca para acompanhar um som inventado. Conferir a boca em quadros parados nos 9 clipes de cliente.
- **Quadros com várias referências** (quadro-mestre mais folhas): é a base de tudo e não foi testado; o único dado é uma edição simples com rosto 6/10. O teste inicial mede isso antes de qualquer vídeo.
- **A mesma voz do Papai Noel em seis clipes:** cada clipe gera a própria voz, e ela pode mudar de um para outro. Primeira defesa: a ficha `[VOZ]` em todos. Segunda: passar as seis falas por uma voz fixa num serviço de voz (não testado).
- **Sotaque de pt-BR e de inglês no Kling 4:** há um clipe de cada. O dono ouviu o de pt-BR e só apontou o "ROra"; o de inglês não foi avaliado.
- **Frase cortada no plano 8:** o clipe gera a frase inteira e a montagem corta no meio. Se o corte soar brusco, a música cobre.
- **Mastigar de barba (plano 7a)** e a risada do plano 3 podem pedir mais tentativas do que as duas previstas.
- **Texto e marca aparecendo sozinhos:** filtro de barro e geladeira costumam sair com rótulo. As fichas pedem tudo liso; conferir em cada quadro.
- **Plano 18:** as duas clientes aparecem de costas e desfocadas de propósito. Se o fundo criar rostos estranhos, fica só o Papai Noel ao fundo.
- **Preço de imagem, esboço, música e tratamento de voz:** suposições.

## 11. Revisão às cegas

Um revisor Fable independente leu a primeira redação deste roteiro só com o pedido e as restrições, sem a nossa opinião. Veredito: **"pronto com correções"; a história não precisa ser refeita.** Notas de 1 a 10: originalidade 6, emoção 6,5, clareza com o som desligado 6 (7 com boas legendas), viável com IA 6.

**Correções dele já aplicadas:**
- o casal da porta quase não aparecia e dividia um quadro: cada rosto ganhou close próprio, e a cliente 3 ganhou um plano de reação (17);
- os closes do protagonista eram parecidos e o prompt proibia a microexpressão que a cena pedia: cada close tem escala, ângulo e fundo próprios, e a ficha `[MUDO]` foi reescrita;
- o protagonista decidia tudo, mas não era visto fazendo nada: entrou o pano de prato, na mesa e no ombro dele;
- a abertura em dois clipes (escuro e claro) não ia casar no corte: virou um clipe só, escurecido na montagem;
- o plano final e o do sorriso usavam tempo demais de um rosto sorrindo: no máximo 1,4 s de movimento, depois quadro congelado;
- a voz não sai limpa do Kling: todos os prompts de fala pedem só voz, e entrou o passo de isolar a voz;
- falas: "leite e biscoito" é costume americano e saiu do pt-BR; a confissão ficou em ordem direta; "sem jantar" virou "sem comer"; a frase interrompida passou a ser gerada inteira e cortada na montagem; o cartão em inglês ganhou o prato;
- contradições entre prompts, tabela e direção de olhar corrigidas; ímãs, ventilador e relógio saíram do cenário; travessas fixas na bancada;
- um plano sem movimento virou imagem parada; os cortes da parte cômica caem todos na batida;
- contas refeitas, com limite de tentativas também para imagens e música, reserva para chamadas que falham e tetos mais altos;
- seção de ponta a ponta: teto do dono antes de gastar, ampliação, isolamento de voz, legendas, licença de música, aprovação do vídeo final, apagamento no serviço e registro da nota de parecença.

**Mudanças feitas depois da revisão, que ele não leu:** o protagonista passou de uma avó inventada para o cliente 1, pessoa real (pedido do dono), com as duas inventadas chegando à porta; a regra da pronúncia do H; a fala do plano 8 passou a "Filho" / "Son". As notas acima são da redação anterior.
