# Modelo 3 de Natal: "Recado do Pai Natal" (roteiro de produção)

> **Estado (2026-12-18): guardado, fora da venda deste Natal.** O dono decidiu que tudo o que se vende é personalizado com a família do cliente; um vídeo sem pessoas do cliente deixou de ser produto. Pode voltar como base de um pedido Freedom.

Escrito em 2026-12-18 para o Sprint de Natal em combos. É o modelo "pronto a enviar" pensado para Portugal: o Pai Natal olha para a câmara e deixa um recado à família. Vende sem foto de ninguém, por isso não passa pelas regras de fotos de pessoas (decisão N4). Personagem original, inventado e adulto; nenhuma marca, logo ou texto na imagem.

**História em uma linha:** na oficina, o Pai Natal levanta os olhos da lista, reconhece quem está a ver, diz que tem um recado especial para aquela família, elogia o ano e despede-se até à noite de Natal.

**Por que este modelo:** o "vídeo do Pai Natal para a sua família" é o pedido mais conhecido do Natal (existem serviços grandes só disto; não copiamos nome, personagem, cenário nem frases de nenhum). É diferente do modelo 1 (comédia com a família à mesa) e do modelo 2 (a foto da família ganha vida): aqui só há um personagem, a falar para quem recebe.

## 1. Formato e regras de produção

- **Quadro:** vertical 9:16. Quadros-chave no FLUX.3 Klein a 688×1216; clipes no LTX-2.5 imagem para vídeo a 0,30 MP (384×704); ampliação com `scripts/acabamento-a7a.ts`; montagem com `scripts/acabamento.ts`.
- **Duração:** 25 s em 7 blocos (5 tomadas geradas, 19 s; 2 cartões montados no ffmpeg, 6 s).
- **Câmara:** parada ou aproximação lenta. Uma ação por tomada (lição TQ4B).
- **Fala:** gerada pelo LTX-2.5 com a imagem (D8). Frases de 1,8 a 2,8 s, uma por tomada, de frente ou três quartos, em plano médio ou close. Regra D9: até 3 seeds por fala, parando na primeira aprovada; falhou 3 vezes, encurta-se a frase.
- **Sotaque:** o LTX-2.5 só foi provado em português do Brasil. **A primeira coisa a fazer é o teste de sotaque** (secção 6). Sem sotaque de Portugal aceitável, o modelo sai em pt-BR ("Papai Noel") para o público brasileiro em Portugal, e a versão pt-PT fica marcada como não feita.
- **Mãos:** fora do quadro ou paradas sobre a mesa.
- **Áudio do clipe:** só voz e ambiente; todo prompt de movimento termina com `No music.` A trilha entra no acabamento.
- **Sem texto gerado:** nomes e frases entram só no ffmpeg (cartões), nunca no prompt de imagem.

## 2. Frases fixas (repetir palavra por palavra)

**[ESTILO]**

> photorealistic candid photograph, 35mm lens, shallow depth of field, natural skin texture with pores, warm firelight mixed with soft lantern glow, subtle film grain, vertical 9:16 frame, no text, no letters, no logos, no watermark

**[CENÁRIO]**

> a cozy old wooden workshop at night, a heavy oak desk with a brass oil lantern, stacks of plain parchment paper tied with red string, plain wrapped gifts in brown paper with red ribbon on wooden shelves, a small frosted window with snow falling outside, a stone fireplace glowing softly in the background

**[PAI NATAL]**

> an 70-year-old man with a real long wavy white beard and white moustache, rosy cheeks, kind blue-grey eyes with deep smile lines, round wire-free face, wearing a deep red wool coat with cream wool trim and a matching soft red cap with a cream pompom, a plain brown leather belt with a plain brass buckle, no glasses

Regras: barba verdadeira (não é máscara, ao contrário do modelo 1); casaco de lã vermelho-escuro com guarnição cor de creme e cinto castanho, para não repetir o fato do modelo 1 nem lembrar nenhuma campanha conhecida; sem óculos (reflexos estragam o close).

## 3. Lista de blocos

Total: 3 + 4 + 4 + 3 + 4 + 4 + 3 = **25 s**.

| # | Duração | Tipo | O que se vê | Fala em pt-PT (duração) | Som e música |
|---|---|---|---|---|---|
| 1 | 3 s | tomada, plano geral | o Pai Natal à secretária, de olhos na lista; a câmara aproxima-se devagar | — | lareira, vento lá fora; entra a trilha (sinos suaves, cordas) |
| 2 | 4 s | tomada, plano médio | levanta os olhos para a câmara e sorri, surpreendido | "Olá! Ainda bem que apareceram." (~2,2 s) | lareira; trilha baixa |
| 3 | 4 s | tomada, close | inclina-se um pouco, em tom de segredo | "Tenho aqui um recado muito especial." (~2,5 s) | trilha baixa |
| 4 | 3 s | **cartão (ffmpeg)** ou tomada extra | **base:** pergaminho com "Para a Família [NOME]". **Extra "diz o nome":** tomada em que ele o diz | base: sem fala. Extra: "É para a família [NOME]!" (~2 s) | um sino |
| 5 | 4 s | tomada, plano médio | acena com a cabeça, orgulhoso | "Este ano portaram-se muito bem." (~2,3 s) | trilha |
| 6 | 4 s | tomada, close | pisca o olho e sorri | "Vemo-nos na noite de Natal. Feliz Natal!" (~2,8 s) | trilha sobe |
| 7 | 3 s | **cartão final (ffmpeg)** | fundo do bloco 1 desfocado, neve por cima: "Feliz Natal, Família [NOME]" e a frase extra, se houver; aviso de IA | — | trilha fecha com sinos |

**Versão pt-BR** (só se o teste de sotaque ou o tempo pedirem): 2 "Oi! Que bom que vocês apareceram."; 3 "Tenho aqui um recado muito especial."; 4 extra "É para a família [NOME]!"; 5 "Este ano vocês se comportaram muito bem."; 6 "A gente se vê na noite de Natal. Feliz Natal!"; cartões com "Papai Noel".

**O que é personalizável sem placa (base):** o texto dos blocos 4 e 7. **Com placa (extra):** só o bloco 4, uma tomada de 3 s. O resto do vídeo é igual para todos.

## 4. Prompts por tomada

Onde aparece `[ESTILO]`, `[CENÁRIO]` ou `[PAI NATAL]`, cole a frase fixa inteira.

### Bloco 1, plano geral, 3 s
- **Quadro inicial:** `Wide shot of [CENÁRIO]. [PAI NATAL] sits behind the oak desk, seen from the waist up, looking down at a long sheet of plain parchment lying on the desk, hands resting still on the desk. [ESTILO]`
- **Movimento:** `Very slow push-in. The old man reads the parchment, his eyes moving along the page, breathing calmly. Firelight flickers softly. Snow falls outside the window. Quiet crackling fire. No speech. No music.`

### Bloco 2, plano médio, 4 s
- **Quadro inicial:** `Medium shot of [PAI NATAL] seated behind the oak desk, chest up, facing the camera, eyebrows raised in pleasant surprise, warm smile, hands out of frame. Background softly blurred: part of [CENÁRIO]. [ESTILO]`
- **Movimento:** `Static camera. He looks up at the camera, smiles and says clearly in European Portuguese from Portugal, in a warm deep voice: «Olá! Ainda bem que apareceram.» Natural lip sync, small head movements, no hand movement. Quiet crackling fire. No music.`

### Bloco 3, close, 4 s
- **Quadro inicial:** `Close-up of [PAI NATAL], face and beard filling the frame, three-quarter view facing the camera, leaning slightly forward, a knowing half-smile. Background softly blurred lantern glow. [ESTILO]`
- **Movimento:** `Static camera. He leans in slightly and says clearly in European Portuguese from Portugal, in a low confidential voice: «Tenho aqui um recado muito especial.» Natural lip sync, no hand movement. Quiet crackling fire. No music.`

### Bloco 4 (só no extra "diz o nome"), plano médio, 3 s
- **Quadro inicial:** o mesmo quadro do bloco 2 (não gerar outro).
- **Movimento:** `Static camera. He smiles broadly and says clearly in European Portuguese from Portugal, in a warm deep voice: «É para a família [NOME]!» Natural lip sync, a small nod, no hand movement. Quiet crackling fire. No music.`
- **Nome de criança no lugar da família:** `«[NOME], este recado é para ti!»`. Um nome só, de até 4 sílabas; nomes compridos ou estrangeiros vão para o cartão, não para a fala.

### Bloco 5, plano médio, 4 s
- **Quadro inicial:** o quadro do bloco 2 com a expressão trocada no Klein: `proud gentle smile, eyes slightly closed with warmth`.
- **Movimento:** `Static camera. He nods slowly and says clearly in European Portuguese from Portugal, in a warm deep voice: «Este ano portaram-se muito bem.» Natural lip sync, no hand movement. Quiet crackling fire. No music.`

### Bloco 6, close, 4 s
- **Quadro inicial:** o quadro do bloco 3 com a expressão trocada: `wide joyful smile, eyes bright`.
- **Movimento:** `Static camera. He says clearly in European Portuguese from Portugal, cheerful: «Vemo-nos na noite de Natal. Feliz Natal!» then winks one eye and smiles. Natural lip sync, no hand movement. Quiet crackling fire. No music.`

### Cartões (ffmpeg, sem placa)
- **Bloco 4 (base):** fundo de pergaminho gerado uma vez no Klein, sem texto: `A sheet of old plain blank parchment paper lying on a dark oak desk, warm lantern light from the left, a red wax seal with no symbol in the bottom corner, top-down view, [ESTILO]`. Texto por cima em duas linhas: "Para a" / "Família [NOME]". Aproximação lenta (zoompan).
- **Bloco 7:** último quadro do bloco 1 desfocado e escurecido, neve em partículas (filtro do ffmpeg), "Feliz Natal," / "Família [NOME]" e, na linha de baixo, a frase extra (até 60 caracteres). O aviso "Feito com IA" fica o vídeo todo, como no acabamento.
- **Fonte:** a mesma do acabamento, queimada na imagem (nunca embutida).

## 5. Custo de placa previsto (estimativa, a medir na produção)

| Parte | Conta | Tempo no PC |
|---|---|---|
| Quadros-chave (4 novos + 2 trocas de expressão + pergaminho) | 7 × ~15 s | ~2 min |
| Tomada calada (bloco 1) | 1 × 6 min | ~6 min |
| Tomadas com fala (blocos 2, 3, 5, 6) | 4 × 1,4 tentativa × 6 min; pior caso 4 × 3 | 35 min a 1 h 15 |
| Trilha de 30 s (ACE-Step) | 1 | ~2 min |
| Ampliação dos 19 s gerados | 19 × 5 a 7 min | 1 h 35 a 2 h 15 |
| **Total do modelo** | | **cerca de 2 h 30 a 3 h 45** |
| **Extra "diz o nome", por cliente** | 1 a 3 tentativas de 3 s + ampliar 3 s | **25 a 40 min** |

## 6. Ordem de produção e aceite

1. **Teste de sotaque (15 minutos de placa):** gerar só o bloco 2, em 2 seeds. Uma pessoa de Portugal (o dono) ouve. Aprovado: segue em pt-PT. Reprovado: tentar uma vez `in the Portuguese accent of Lisbon, Portugal`; se continuar brasileiro, o modelo sai em pt-BR e isso é dito ao maestro.
2. Quadros-chave, tomadas 1, 2, 3, 5 e 6, trilha, ampliação, montagem com o nome de exemplo "Família Fonseca".
3. Gerar **duas** tomadas do bloco 4 com nomes de exemplo ("família Fonseca" e "Matilde") para provar o extra e medir o tempo.
4. Montar o vídeo "mestre" sem os blocos 4 e 7, e deixar pronto o comando que recebe nome e frase e devolve o vídeo final em menos de 2 minutos, sem placa.

**Aceite:**
- 20 a 30 s, vertical, 1080×1920, -14 LUFS, legendas legíveis no telemóvel, aviso de IA visível;
- as 4 falas inteligíveis (o dono ouve; falas não vão a revisor externo com rosto de cliente, mas aqui o rosto é inventado e pode ser conferido por subagente);
- nenhum texto, marca ou logo na imagem gerada;
- o comando de personalização troca nome e frase sem tocar na placa e recusa texto com mais de 60 caracteres;
- tempos de placa medidos por etapa e gravados no relatório.
