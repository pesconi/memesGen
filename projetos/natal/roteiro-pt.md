# Vídeo de Natal, versão Portugal: "O Pai Natal da família" (plano, entrega A8)

Escrito em 2026-12-18. É a segunda versão do vídeo de Natal (a primeira, pt-BR com o Papai Noel, está em `roteiro.md`). Pedido do dono, pelo maestro: duas versões, **Pai Natal (Portugal, falado em pt-PT)** e **Papai Noel (Brasil, pt-BR)**, diferentes na mesa posta, na decoração e no tipo de pessoa. A história, o ritmo e a lista de cenas são os mesmos; mudam a casa, a família, as falas e a voz.

## 1. O que muda e o que se reaproveita

| Parte | Brasil (feita) | Portugal | Reaproveita? |
|---|---|---|---|
| História e 8 cenas (28 s), planos, durações, ações | `roteiro.md` seções 3 e 4 | igual | **sim, tudo** |
| Regras de produção (9:16, 0,30 MP, câmera fixa, uma frase por tomada, mãos paradas) | seção 1 | igual | **sim** |
| Cenário | sala brasileira de classe média, calor, ventilador, porta aberta para a varanda | sala portuguesa de inverno: janela fechada, lareira ou aquecedor a óleo, presépio, pinheiro com luzes, toalha de linho bordada | não: quadros novos |
| Mesa | peru, farofa, arroz, rabanada | consoada: bacalhau cozido com batatas, couves e grão, azeite e alho; bolo-rei, rabanadas, filhós, azevias, vinho tinto | não: quadros novos |
| Família | pele morena, roupas sem manga | tipo português: pele mais clara, cabelo escuro ou grisalho, camisolas de malha e casacos de inverno | não: referências novas (A3) |
| Noel e máscara | terno vermelho, máscara de borracha | igual (Pai Natal), terno e máscara idênticos | **sim**: a ficha do mascarado; os quadros q3 e q6a só com o fundo trocado |
| Revelação (cena 6) | corte seco da A5 (`scripts/revelacao-a5.ts`) | mesmo método, quadros novos (fundo e rosto do tio português) | **o método e o script**; não o clipe |
| Trilha e efeitos | A7c: trilha instrumental, sinos, passos, "ohh" | sem letra nem idioma: servem às duas versões | **sim, inteiros** |
| Acabamento (legenda, cor, -14 LUFS, aviso "Feito com IA") | `scripts/acabamento.ts` | igual, legendas em pt-PT | **sim** |
| Geração das cenas | `scripts/cenas-a8.ts` | o mesmo script com um segundo conjunto de prompts (`--versao pt`) | **sim**, com um parâmetro a mais |
| Ampliação | `scripts/acabamento-a7a.ts` | igual | **sim** |

**Custo de placa estimado:** 9 quadros novos no FLUX 3 Klein (~10 s cada, mais as referências da A3: ~10 min), 8 clipes LTX com até 3 sementes nas falas (~5 min cada: 40 min a 1 h 30) e a ampliação (~2 h 30 a 3 h para 28 s). Cerca de 4 a 5 horas de placa, uma geração por vez.

## 2. O risco principal: sotaque europeu na fala do LTX

O teste da D8 foi só em pt-BR. Não sabemos se o LTX-2.5 fala com sotaque de Portugal quando o prompt pede `European Portuguese from Portugal`. **Antes de gerar a versão inteira, um teste de uma fala** (cena 2, a avó, 3 sementes), ouvido pelo dono ou por quem conheça o sotaque. Se o sotaque sair brasileiro, os caminhos são: (a) escrever a fala com marcas fonéticas do pt-PT; (b) voz separada (Chatterbox multilíngue, D7, precisa de custom node: só com ok do dono); (c) versão pt-PT sem fala, só com legendas e efeitos. A decisão entre (b) e (c) é do dono e vira ficha.

## 3. Personagens (fichas em inglês para os prompts)

| Personagem | Papel | Frase fixa |
|---|---|---|
| **Avó Graça** | avó, a que cobra o tio | `Avó Graça, a 74-year-old Portuguese grandmother, short wavy grey hair, fair olive skin, round face, small gold earrings, dark-green knitted cardigan over a white blouse` |
| **Helena** | mãe, dona da casa | `Helena, a 46-year-old Portuguese woman, shoulder-length straight dark-brown hair, fair skin, oval face, burgundy wool sweater, thin gold necklace` |
| **Rui** | pai | `Rui, a 49-year-old Portuguese man, short dark hair greying at the temples, short grey-black beard, fair skin, navy-blue V-neck sweater over a light-blue collared shirt` |
| **Pai Natal mascarado** | o tio disfarçado | igual ao `Noel mascarado` de `roteiro.md` |
| **Tio Zé** | o tio sem máscara | `Tio Zé, a 52-year-old Portuguese man, stocky with a round belly, fair olive skin, short messy dark hair with grey, thick black eyebrows, clean-shaven, flushed red sweaty cheeks`, com o mesmo terno do Pai Natal |

Pedido do maestro: rostos com menos rugas nas cenas novas (a pele ampliada exagera as rugas nos closes). As fichas pedem `smooth natural skin` nos closes da avó.

**Cenário (frase fixa):** `a cosy Portuguese family living room at night on Christmas Eve (consoada), a dining table with an embroidered white linen tablecloth, a platter of boiled salt cod with potatoes, cabbage and chickpeas, a bottle of olive oil, a round bolo-rei cake with candied fruit, a plate of rabanadas, a decorated Christmas tree with warm white lights, a small nativity scene on a sideboard, a closed window with curtains, a fireplace with a soft glow`.

## 4. Falas em pt-PT

| Cena | Quem | Brasil | Portugal |
|---|---|---|---|
| 2 | avó | "Cadê o Zeca? Vai perder a ceia de novo!" | "Então e o Zé? Vai perder a consoada outra vez!" |
| 3 | Pai Natal | "Ho, ho, ho!" | "Ho, ho, ho!" |
| 4 | mãe | "Gente, quem contratou um Papai Noel?" | "Mas quem é que chamou o Pai Natal?" |
| 5 | avó | "Meu Deus do céu…" | "Ai, valha-me Deus…" |
| 7 | tio | "Feliz Natal, família! Sobrou rabanada?" | "Feliz Natal, família! Ainda há bolo-rei?" |
| 8 | avó | "Zeca, seu doido!" | "Ó Zé, és mesmo maluco!" |

No prompt: `says clearly in European Portuguese, with a Lisbon accent: «…»`.

## 5. Ordem de trabalho

1. Terminar a versão pt-BR até a prévia com som (entregue ao maestro antes de começar esta).
2. Teste do sotaque (seção 2): 3 clipes da avó a partir de um quadro rápido. Para aqui se o sotaque falhar (ficha).
3. Referências dos 4 personagens novos e 9 quadros (`scripts/quadros-natal.ts` e `scripts/quadros-a3.ts` com as frases desta página).
4. Cenas com `scripts/cenas-a8.ts --versao pt`, regra D9 (até 3 sementes por fala).
5. Revelação pelo método da A5.
6. Prévia baixa com som, ok do dono, ampliação e acabamento em `prontos/natal-pt.mp4`.
