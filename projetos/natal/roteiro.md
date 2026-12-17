# Vídeo de Natal: "O Noel da família" (roteiro realista, entrega A1)

Escrito em 2026-12-17 para o estilo do vídeo de referência (`docs/referencia-realista.md`): pessoas inventadas com aparência de foto, tomadas curtas, câmera quase parada e diálogo com a boca sincronizada. Todos os personagens são inventados e adultos. Nenhuma marca, logo ou texto na imagem.

**História em uma linha:** na ceia de 24 de dezembro, a família estranha a falta do tio Zeca. Um Papai Noel bate à porta, todos ficam pasmos, ele tira a máscara e é o tio Zeca, suado, desejando feliz Natal.

## 1. Formato e regras de produção

- **Quadro:** vertical 9:16. Quadros-chave no FLUX3 Klein a 688×1216, como os retratos do teste de fala. Clipes no LTX-2.5 i2v a 0,30 MP (384×704), com ampliação na A7.
- **Duração total:** 28 s em 8 tomadas de 3 a 4 s, todas até 5 s.
- **Câmera:** parada ou com aproximação lenta. Um movimento por tomada, no máximo (lição TQ4B).
- **Fala:** gerada pelo próprio LTX-2.5 junto com a imagem (D8, aceita em 2026-12-17). No prompt de movimento vai `says clearly in Brazilian Portuguese: «…»`. Uma frase curta por tomada, de até ~3 s, dita por quem está em quadro, de frente ou de três quartos, em close ou plano médio.
- **Áudio do clipe:** só voz e ambiente. Música e efeitos entram na A7, por cima. Todo prompt de movimento termina com `no music`.
- **Mãos:** fora do quadro ou paradas. A única exceção é a revelação (cena 6), que segue o caminho de primeiro e último quadro da A5.

## 2. Frases fixas (repetir palavra por palavra em todo prompt)

**Estilo (todas as cenas, no fim do prompt do quadro-chave):**

> photorealistic candid photograph, 35mm lens, shallow depth of field, natural skin texture with pores, warm tungsten light mixed with soft fairy-light glow, subtle film grain, vertical 9:16 frame, no text, no letters, no logos, no watermark

**Cenário (cenas 1 a 8):**

> a modest Brazilian middle-class living room at night on Christmas Eve, a dining table with a white tablecloth, a roast turkey on an oval white platter, bowls of farofa and white rice, a plate of rabanada, a string of warm white fairy lights along the wall, a small decorated artificial Christmas tree in the corner, a white standing fan, an open glass door to a small veranda

### Fichas visuais dos personagens

| Personagem | Papel | Frase fixa (inglês, entra em todo prompt em que ele aparece) |
|---|---|---|
| **Dona Lurdes** | avó, a que cobra o tio | `Dona Lurdes, a 74-year-old Brazilian grandmother, short curly white hair, light-brown skin, round face with smile lines, small gold hoop earrings, sleeveless navy-blue dress with small white flowers` |
| **Márcia** | mãe, dona da casa | `Márcia, a 46-year-old Brazilian woman, shoulder-length wavy dark-brown hair, tan skin, oval face, sleeveless plain red blouse, thin gold necklace` |
| **Roberto** | pai, marido da Márcia | `Roberto, a 49-year-old Brazilian man, short black hair greying at the temples, neatly trimmed short beard, brown skin, plain light-green short-sleeve button-up shirt` |
| **Noel mascarado** | o tio disfarçado | `a stocky man with a round belly in a plain red velvet Santa suit with white fur trim, a wide black belt with a plain square silver buckle, white gloves, wearing a full-head latex Santa Claus mask with rosy rubber cheeks, a fixed painted smile, an attached fluffy white beard and an attached red hat with a white pompom; the mask looks slightly fake and rubbery` |
| **Tio Zeca** | o mesmo homem sem a máscara | `Tio Zeca, a 52-year-old Brazilian man, stocky with a round belly, light-brown skin, short messy salt-and-pepper hair flattened by sweat, thick black eyebrows, clean-shaven, flushed red sweaty cheeks, wearing the same plain red velvet Santa suit with white fur trim, a wide black belt with a plain square silver buckle and white gloves` |

Regras das fichas:
- O Noel mascarado e o tio Zeca usam a mesma roupa, escrita igual. A troca é só da cabeça: a máscara de borracha sai, o rosto do tio aparece. A A3 gera o par a partir da mesma imagem de referência.
- A máscara precisa parecer máscara (borracha, sorriso fixo). Assim a revelação faz sentido e o "Ho, ho, ho" com a boca da máscara parada vira parte da piada.
- Sem óculos, chapéus extras ou acessórios com letras. Roupas lisas.

## 3. Lista de cenas

Total: 4 + 4 + 3 + 4 + 3 + 4 + 4 + 3 = **28 s**.

| # | Duração | Plano | Quem está em quadro | Ação única e lenta | Fala (personagem, ~duração) | Som do clipe | Música (A7) |
|---|---|---|---|---|---|---|---|
| 1 | 4 s | geral | Lurdes, Márcia, Roberto; cadeira vazia | todos sentados conversando baixo; a câmera se aproxima devagar | — | conversa abafada, talheres, ventilador | entra instrumental natalino leve, violão e sinos |
| 2 | 4 s | médio-close | Dona Lurdes | olha para a cadeira vazia e depois para a câmera, desconfiada | Lurdes: "Cadê o Zeca? Vai perder a ceia de novo!" (~2,8 s) | ambiente da sala | segue baixa |
| 3 | 3 s | médio, de frente para a porta | Noel mascarado | parado na porta da varanda; ombros e barriga balançam com a risada | Noel: "Ho, ho, ho!" (~1,5 s), voz grave e abafada | duas batidas na porta no começo, grilos da varanda | corta a música |
| 4 | 4 s | close | Márcia | congela de boca aberta, os olhos vão da porta para a mesa | Márcia: "Gente… quem contratou um Papai Noel?" (~2,5 s) | silêncio da sala, ventilador | silêncio (suspense) |
| 5 | 3 s | close | Dona Lurdes | arregala os olhos devagar, sem mexer as mãos | Lurdes: "Meu Deus do céu…" (~1,3 s) | ventilador | silêncio |
| 6 | 4 s | médio | Noel → tio Zeca | **revelação:** puxa a máscara para cima e a tira; o rosto do tio aparece | — | borracha esticando, respiração aliviada | uma nota de suspense que se resolve |
| 7 | 4 s | médio-close | Tio Zeca | sorri suado para a família, ofegante | Zeca: "Feliz Natal, família! Sobrou rabanada?" (~2,8 s) | respiração, risos começando fora de quadro | volta a música, mais alta |
| 8 | 3 s | médio de grupo | Lurdes e Márcia (Roberto ao fundo) | caem na risada, sem mexer as mãos | Lurdes: "Zeca, seu doido!" (~1,2 s) | risada da família | música fecha |

## 4. Prompts por cena

Em cada cena: o prompt do quadro-chave (FLUX3 Klein, entrega A2/A3), o prompt de movimento (LTX-2.5, entregas A4/A5) e a fala. Onde aparece `[ESTILO]`, `[CENÁRIO]` ou o nome de um personagem entre colchetes, cole a frase fixa da seção 2, inteira.

### Cena 1, geral, 4 s
- **Quadro inicial:** `Wide shot at eye level of [CENÁRIO]. Seated at the table: [Dona Lurdes] at the head of the table, [Márcia] on the left side, [Roberto] on the right side, all with hands resting on the table, talking calmly. One empty chair with a clean plate in the foreground. [ESTILO]`
- **Movimento:** `Very slow camera push-in toward the table. The family talks quietly and smiles, small natural head movements only, the empty chair stays empty. Static lighting, fairy lights glow steadily. Ambient sound of soft conversation, cutlery and a standing fan. No music.`
- **Fala:** nenhuma.

### Cena 2, médio-close, 4 s
- **Quadro inicial:** `Medium close-up of [Dona Lurdes], seated at the Christmas table, chest up, three-quarter view facing the camera, suspicious raised eyebrow, hands out of frame. Background softly blurred: fairy lights and part of [CENÁRIO]. [ESTILO]`
- **Movimento:** `Static camera. She glances sideways at an empty chair, then looks back at the camera and says clearly in Brazilian Portuguese: «Cadê o Zeca? Vai perder a ceia de novo!» Natural lip sync, small head movements, no hand movement. Ambient room sound. No music.`
- **Fala:** Dona Lurdes, "Cadê o Zeca? Vai perder a ceia de novo!"

### Cena 3, médio, 3 s
- **Quadro inicial:** `Medium shot from inside the living room toward the open glass door of the veranda at night: [Noel mascarado] stands still in the doorway, full body from the knees up, arms relaxed at his sides, dark veranda behind him with a few potted plants. Warm room light on the suit. [ESTILO]`
- **Movimento:** `Static camera. Two knocks on the door frame are heard, then the man in the Santa mask laughs in a deep, muffled voice, saying clearly in Brazilian Portuguese: «Ho, ho, ho!» His shoulders and belly bounce with the laugh; the rubber mask face stays rigid. Crickets outside. No music.`
- **Fala:** Noel, "Ho, ho, ho!" (a boca da máscara não mexe; a voz vem abafada).

### Cena 4, close, 4 s
- **Quadro inicial:** `Close-up of [Márcia] at the Christmas table, shoulders up, facing slightly off-camera toward a doorway, mouth half open in shock, eyes wide, hands out of frame. Blurred fairy lights behind her. [ESTILO]`
- **Movimento:** `Static camera. She stays frozen in shock, her eyes move from the doorway to the table, then she says clearly in Brazilian Portuguese: «Gente… quem contratou um Papai Noel?» Natural lip sync, no hand movement. Only the hum of a standing fan. No music.`
- **Fala:** Márcia, "Gente… quem contratou um Papai Noel?"

### Cena 5, close, 3 s
- **Quadro inicial:** `Close-up of [Dona Lurdes], shoulders up, staring toward a doorway off-camera, astonished expression, hands out of frame. Blurred Christmas tree lights behind her. [ESTILO]`
- **Movimento:** `Static camera. Her eyes slowly widen and she whispers clearly in Brazilian Portuguese: «Meu Deus do céu…» Natural lip sync, no hand movement. Only the hum of a standing fan. No music.`
- **Fala:** Dona Lurdes, "Meu Deus do céu…"

### Cena 6, médio, 4 s: revelação da máscara (caminho FLF2V da A5)
- **Quadro inicial:** `Medium shot of [Noel mascarado] standing just inside the living room by the open veranda door, waist up, both gloved hands holding the bottom edge of the rubber mask under the white beard, about to pull it up. [CENÁRIO] softly blurred behind. [ESTILO]`
- **Quadro final:** `Medium shot of [Tio Zeca] standing just inside the living room by the open veranda door, waist up, same framing, same light and same background as the masked shot, holding the empty rubber Santa mask with attached white beard and red hat low in his right gloved hand, panting, relieved grin. [ESTILO]`
- **Movimento (LTX-2.5 primeiro e último quadro):** `Static camera. The man slowly pulls the rubber Santa mask up over his head in one continuous motion and lowers it, revealing his sweaty face. Same suit, same background throughout. Sound of stretching rubber and a relieved breath. No music.`
- **Fala:** nenhuma.
- **Escolhido (A5, 2026-12-17):** `cenas/a5/corte_7201_6401b.mp4`, 3,96 s, pelo plano B (corte seco em 2,5 s), refeito no commit e8782d5.
- **Plano B (A5):** se o gesto derreter o rosto, corte seco: clipe i2v do Noel começando a puxar a máscara (2 s) e clipe i2v do quadro final com o tio já sem máscara (2 s).

### Cena 7, médio-close, 4 s
- **Quadro inicial:** use o quadro final da cena 6, recortado em médio-close (peito para cima, máscara fora do quadro), ou gere: `Medium close-up of [Tio Zeca], chest up, facing the camera, panting with a big warm grin, sweat on his forehead, hands out of frame. Blurred fairy lights and Christmas tree behind. [ESTILO]`
- **Movimento:** `Static camera. He catches his breath, grins and says cheerfully and clearly in Brazilian Portuguese: «Feliz Natal, família! Sobrou rabanada?» Natural lip sync, small head movements, no hand movement. Family laughter starting off-camera. No music.`
- **Fala:** tio Zeca, "Feliz Natal, família! Sobrou rabanada?"

### Cena 8, médio de grupo, 3 s
- **Quadro inicial:** `Medium shot across the Christmas table: [Dona Lurdes] and [Márcia] seated side by side, facing the camera, starting to laugh, hands resting on the table; [Roberto] slightly out of focus behind them, also smiling. [CENÁRIO] around them. [ESTILO]`
- **Movimento:** `Static camera. Both women burst into warm laughter; the grandmother says clearly in Brazilian Portuguese: «Zeca, seu doido!» Natural lip sync, hands stay still on the table. Sound of family laughter. No music.`
- **Fala:** Dona Lurdes, "Zeca, seu doido!"

## 5. Quadros a gerar (resumo para a A2 e a A3)

| Quadro | Cena | Personagens | Observação |
|---|---|---|---|
| q1 | 1 | Lurdes, Márcia, Roberto | plano geral com cadeira vazia |
| q2 | 2 | Lurdes | |
| q3 | 3 | Noel mascarado | corpo dos joelhos para cima |
| q4 | 4 | Márcia | |
| q5 | 5 | Lurdes | pode sair da mesma referência da q2, outro ângulo |
| q6a | 6 | Noel mascarado | primeiro quadro da revelação (par da A3) |
| q6b | 6 | Tio Zeca | último quadro, mesma roupa, mesmo fundo (par da A3) |
| q7 | 7 | Tio Zeca | recorte da q6b ou imagem nova |
| q8 | 8 | Lurdes, Márcia, Roberto | |

Referências de personagem para a A3: Dona Lurdes, Márcia, Roberto, e um só homem para o Noel e o tio (mesmo corpo e roupa, com e sem máscara).

## 6. Conferência do aceite da A1

- Soma: 28 s (entre 20 e 30). ✔
- Cada cena tem uma ação e cabe num clipe de até 5 s (3 a 4 s). A cena 6 é a única com gesto de mão e vai pelo caminho de primeiro e último quadro da A5, com plano B de corte seco. ✔
- Falas de 1,2 a 2,8 s, ditas por quem está em quadro. ✔
- Nenhuma marca, logo ou texto: roupas lisas, comida sem embalagem, `no text, no letters, no logos, no watermark` em todo quadro. ✔
- Personagens inventados e adultos, família brasileira. ✔
- Falta o usuário ler (não bloqueia a A2).

## 7. Quadros da A2 (seeds escolhidas)

Gerados em 2026-12-17 com `image_flux3_klein_distilled_t2i`, 688×1216, `18.switch`=false, via `scripts/quadros-natal.ts` (monta os 9 prompts a partir das frases fixas). Três seeds por quadro (27 imagens, todas em `projetos/natal/quadros/`, fora do Git, nome `qN_sSEED.png`). Tempo medido: 9 a 10 s por imagem (a primeira, com o modelo carregando, 19 s). Nenhuma imagem com texto, letra ou logo visível.

| Quadro | Seed escolhida | Arquivo | Por quê |
|---|---|---|---|
| q1 | 1101 | `q1_s1101.png` | plano geral, cadeira vazia com prato à vista, rabanada na mesa |
| q2 | 1203 | `q2_s1203.png` | Lurdes com a sobrancelha desconfiada pedida |
| q3 | 1302 | `q3_s1302.png` | Noel mascarado de frente na porta, dos joelhos para cima |
| q4 | 1402 | `q4_s1402.png` | Márcia com o susto mais claro |
| q5 | 1502 | `q5_s1502.png` | Lurdes olhando o Noel, outro ângulo da q2 |
| q6a | 1652 | `q6a_s1652.png` | Noel mascarado, mãos na barba, corpo inteiro |
| q6b | 1662 | `q6b_s1662.png` | tio Zeca sorrindo, máscara na mão, mesma roupa (par da A3) |
| q7 | 1702 | `q7_s1702.png` | tio Zeca rindo, rosto grande |
| q8 | 1802 | `q8_s1802.png` | os três rindo à mesa, comida inteira à vista |

Limites que a A3 deve corrigir: o fundo e a mesa da q6a e da q6b não são o mesmo cenário, e as roupas e rostos variam um pouco entre as seeds (o Zeca da q6b/q7 tem cabelo grisalho e o Noel da q6a não mostra o rosto). A q7 é imagem nova, não recorte. Truque do tamanho: `19.megapixels`=0.7979 dá 688×1216 (a unidade é 1024×1024 pixels; 0.8366 dava 704×1248).

## 8. Quadros da A3 (personagens iguais)

Feitos em 2026-12-17 por edição com o FLUX 3 Klein destilado (`ReferenceMultiLatent`, 688×1216, 16 passos), via `scripts/quadros-a3.ts`. Arquivos em `projetos/natal/quadros/a3/` (fora do Git). Primeiro, uma referência por personagem (retrato de frente, fundo cinza), tirada do melhor quadro da A2: `ref_lurdes.png` (de q2), `ref_marcia.png` (de q4), `ref_roberto.png` (de q1), `ref_zeca.png` (de q7, já com o terno). Depois, cada quadro da A2 foi editado com a própria composição como 1ª imagem e as referências como as seguintes. Folhas de comparação: `a3/folha-a2.jpg` e `a3/folha-a3.jpg`.

| Quadro | Arquivo final | Base | Conferência |
|---|---|---|---|
| q1 | `a3/q1.png` (seed 3101) | q1_s1101 + Lurdes, Márcia, Roberto | passa; Márcia com cabelo, blusa e colar iguais, rosto parecido mas herdado da base |
| q2 | `a3/q2.png` (3101) | q2_s1203 + Lurdes | passa |
| q3 | `a3/q3.png` (3101) | q3_s1302 | passa: mesmo terno e máscara de borracha da q6a |
| q4 | `a3/q4.png` (3101) | q4_s1402 + Márcia | passa |
| q5 | `a3/q5.png` (3101) | q5_s1502 + Lurdes | passa |
| q6a | `a3/q6a.png` (3101) | **editada da q6b** + máscara da q3 | passa: mesmo cenário, luz, terno e corpo da q6b; mãos na borda da máscara |
| q6b | `a3/q6b.png` (3101) | q6b_s1662 + Zeca + máscara da q3 | passa: rosto do Zeca, máscara vazia na mão |
| q6m | `a3/q6m.png` (5102) | editada da q6b + q6a (entrega A5) | passa com ressalva: quadro do meio da revelação, máscara erguida; cabeça do tio um pouco baixa |
| q7 | `a3/q7.png` (3101) | **recorte da q6b** (`a3/q7_recorte.png`, 440×782 ampliado) + passe de edição com o Zeca | passa: mesmo fundo e rosto da q6b, mais nítido |
| q8 | `a3/q8.png` (3101) | q8_s1802 + Lurdes, Márcia, Roberto | passa com ressalva: Márcia ganhou brincos e o rosto é o da base; Roberto agora é o mesmo (antes tinha outra pele) |

9 de 9 passam (q1 e q8 com ressalva na Márcia). O segundo passe só na Márcia (`q1m`, `q8m`) quase não muda o rosto pequeno no plano de grupo; para a A4, a cena da Márcia falando é a q4 (rosto grande, igual à referência).
