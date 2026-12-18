# Roteiro de testes de qualidade (do mais barato ao mais caro)

Regra: uma geração por vez, só com o porteiro LIBERADO (`powershell -File scripts/porteiro.ps1`), `/free` ao fim de cada rodada. Tempos de vídeo abaixo são estimativas [inferência]; só o clipe de 5 s foi medido (mediana 6 min 42 s, `docs/viabilidade.md` 3.1). Decodificador de vídeo: o padrão (o leve foi reprovado).

## Etapa 1 — imagem inicial (minutos, pouca RAM)
Objetivo: aprovar o personagem antes de animar. Gere só a imagem (modelo de imagem local, sem vídeo), 4 a 6 variações do mesmo personagem original, em 9:16.
- Aprova se: rosto/traços iguais entre as variações, sem mãos ou texto estranhos, fundo limpo.
- Reprova: refazer o texto da imagem; não gaste vídeo.

## Etapa 2 — rascunho de movimento (clipe curto)
Uma imagem aprovada, 3 s, 0,30 MP, `prompt_enhance` desligado, 1 ação por clipe.
- Compare 2 textos: ação simples ("vira a cabeça") contra ação composta. Mesma seed, só o texto muda.
- Aprova se: o rosto não deforma e o movimento é o pedido.

## Etapa 3 — seeds
Texto aprovado, 3 a 4 seeds diferentes, 3 s. Anote qual seed dá melhor rosto. Seed boa vira padrão da cena.

## Etapa 4 — som
No clipe aprovado, mude só a parte de som do texto (ambiente, fala curta). Conferir: o som toca, bate com a cena, sem ruído estranho.

## Etapa 5 — continuidade entre cenas
2 cenas de 5 s: a cena 2 parte do último quadro da 1 (`scripts/ultimo-quadro.ps1`). Conferir se o personagem se mantém e se há "salto" no corte.

## Etapa 6 — resolução final
Só com tudo aprovado: refazer a melhor cena em resolução maior (acima de 0,30 MP) para ver se vale o tempo extra. Medir tempo e RAM mínima antes de adotar.

## Como registrar
Uma linha por teste: data, etapa, texto, seed, duração, tempo, nota (0 a 5 no rosto, movimento, som). Guardar em `docs/testes-qualidade.md` abaixo, não commitar mídia.

| Data | Etapa | Texto/seed | Tempo | Rosto | Movimento | Som | Observação |
|---|---|---|---|---|---|---|---|
| 2026-12-17 | 1 | FLUX 3 Klein distilled, 16 passos, 0,8 MP 9:16, seed 101: Pipo segurando caixa de presente | 18 s (1ª, com carga de modelo) | 5 | – | – | `cenas/tq1/tq1-a-segura-caixa.png`. Caixa vermelha com fita e laço dourados, bem reconhecível; mãos ok; sem texto; fundo limpo. Candidata. |
| 2026-12-17 | 1 | idem, seed 202: caixa no chão, Pipo levantando a tampa | 8 s | 4 | – | – | `cenas/tq1/tq1-b-caixa-no-chao.png`. Caixa ótima; mesmo personagem; boca quase invisível; a tampa não abre. |
| 2026-12-17 | 1 | idem, seed 303: tampa levantada, caixa vazia, boca aberta | 8 s | 4 | – | – | `cenas/tq1/tq1-c-surpresa-tampa.png`. Expressão de surpresa boa; o pedido da tampa fora/caixa vazia NÃO saiu (tampa fechada, forma estranha atrás). Candidata só pela expressão. |
| 2026-12-17 | 1 | idem, seed 404: close-up sorrindo com caixa pequena | 8 s | 3 | – | – | `cenas/tq1/tq1-d-closeup-sorrindo.png`. Bonita, mas textura mais felpuda que as outras e o corpo termina num corte reto na borda de baixo; traços um pouco diferentes. Não recomendada. |
| 2026-12-17 | 1 | idem, seed 505: andando de lado carregando caixa | 8 s | 5 | – | – | `cenas/tq1/tq1-e-andando-lado.png`. Melhor das seis: traços iguais, corpo inteiro, pose natural, caixa reconhecível. Candidata. |
| 2026-12-17 | 1 | idem, seed 606: sentado atrás de caixa aberta e vazia, tampa encostada | 8 s | 5 | – | – | `cenas/tq1/tq1-f-caixa-aberta-vazia.png`. Caixa aberta com interior branco vazio visível, rosto triste. Resolve a ideia do problema (a) como imagem final da cena, mas a caixa virou hexagonal e sem fita (não bate com a fechada). Candidata com ressalva. |

## Resultado da etapa 1 (TQ1, 2026-12-17)
Aprovação objetiva (minha): 6 imagens em 9:16, mesmo personagem original (Pipo: criatura redonda verde-água, boné amarelo, mochila laranja), sem texto, mãos normais, fundo limpo (exceto d, corte na base). Caixa reconhecível em todas. Ordem sugerida para o usuário olhar: **e, a, f, c, b** (d por último). ACEITE PENDENTE: só o olhar do usuário confirma o personagem e a caixa.

### Lições (texto da imagem)
- Modelo: FLUX 3 Klein destilado (template `image_flux3_klein_distilled_t2i`), ~8 s por imagem depois de carregado, sem pressão de RAM.
- Desligar o aumentador de prompt do template (slot `18.switch` = false) e escrever o texto direto em `18.value`: dá controle e poupa o modelo extra. O texto vai em `18.value`, não em `18/4.text`.
- Repetir a MESMA frase de descrição do personagem em todas as variações manteve os traços (cor, olhos, nariz, boné, mochila); só mudar a pose/cena.
- Descrever o objeto como forma geométrica ("a perfect red cube with a flat lid, thick gold ribbon crossing on all sides, gold bow on top") produziu caixa reconhecível; pedir "no text, no letters, no logos" evitou texto.
- Abrir tampa em plano fechado não funcionou (b, c); caixa aberta e vazia saiu quando o texto disse "open at the top, lid leaning against the side, inside visible, empty, plain white interior" em plano de cima (f). Para a continuidade (problema a), uma imagem inicial por estado da caixa (fechada, aberta vazia) com o mesmo personagem é o caminho; falta fazer a caixa aberta repetir a fita da fechada.
- Close-up (d) altera textura/traços e pode cortar o corpo; preferir corpo inteiro ou médio.

## Etapa 2 — rascunho de movimento (TQ2, 2026-12-17)
Imagem inicial: `tq1-a-segura-caixa.png`. Mesma seed 777, 3 s, 9:16 (384×704), 0,30 MP, `prompt_enhance` desligado, decodificador padrão, 24 quadros/s. Clipes em `cenas/tq2/` (fora do Git). Três gerações seguidas, uma por vez, porteiro LIBERADO antes de cada uma, `free_memory` + ~6 s depois. Sem queda do ComfyUI. RAM livre mínima medida a cada 3 s (guarda automática em 0,8 GB nunca acionou).

| Data | Etapa | Texto/seed | Tempo | RAM mín. | Rosto | Movimento | Som | Observação |
|---|---|---|---|---|---|---|---|---|
| 2026-12-17 | 2 | `tq2-1-simples.mp4`, seed 777: "Pipo lifts the lid of the red gift box with both hands. Static camera." | 3 min 39 s | 8,8 GB | 5 | 3 | pendente do usuário | Rosto igual ao longo do clipe, caixa continua caixa. A tampa sai voando pelo lado e o laço dourado some; no fim ele olha a caixa, sem mostrar o interior. Áudio 3,01 s contínuo (nível -20 a -29 dB), vídeo 3,04 s. |
| 2026-12-17 | 2 | `tq2-2-composta.mp4`, seed 777: "…lifts the lid…, leans forward to look inside, and his eyes widen in surprise as his mouth opens." | 3 min 41 s | 10,0 GB | 5 | 5 | pendente do usuário | Melhor: a tampa abre como em dobradiça e fica aberta, a caixa continua inteira, expressão de surpresa com boca aberta já no meio do clipe e mantida até o fim; sem corte nem piscada. Áudio: ~1,3 s de silêncio no começo, depois som até o fim (3,01 s vs vídeo 3,04 s). |
| 2026-12-17 | 2 | `tq2-3-som-simples.mp4`, seed 777: texto do nº 1 + "The only sound is the soft rustle of the gold ribbon and the lid sliding off." | 3 min 39 s | 9,0 GB | 5 | 3 | pendente do usuário | Imagem quase igual à do nº 1 (mesma seed). Áudio muito diferente: quase silêncio (-103 dB) com um som curto (~1 s, a ~1,3 s) e depois silêncio; picos fracos de -50 dB. Descrever um som só deixou o som esparso, não "aleatório". |

### Lições da etapa 2
- **Ação composta (abrir + olhar dentro + surpresa) venceu a simples**, ao contrário do que o roteiro supunha: a simples fez a tampa voar e o laço sumir, a composta fez a tampa abrir presa à caixa e deu a reação. Dar o resultado final da ação no texto ("olha dentro, olhos arregalam") guia o modelo melhor que só o verbo. Ainda não saiu "interior vazio" visível: o plano é de frente, a tampa levanta mas não se vê dentro.
- **Sem corte seco/piscada** nos três clipes (queixa 1): o movimento é contínuo a partir do primeiro quadro.
- **Caixa continua caixa** nos três (queixa 2), com a imagem inicial boa (a caixa de FLUX tinha formas simples). A fita/laço pode se perder quando a tampa sai.
- **Som (queixa 3), medido sem ouvir [só nível]:** o áudio tem 3,01 s para 3,04 s de vídeo (sem acabar antes). O tamanho certo é automático; o conteúdo varia com o texto: sem descrição de som, o clipe nº 1 tem som contínuo, o nº 2 começa mudo; com som específico (nº 3), quase silêncio. Se o som "faz sentido" com a imagem só o usuário confere ao ouvir.
- **Tempo e RAM:** ~3 min 40 s por clipe de 3 s (a de 5 s era ~6 min 40 s). RAM livre mínima de 8,8 a 10 GB, bem acima do clipe de 5 s (1,9 a 3,5 GB): clipes curtos pressionam muito menos a máquina. Três gerações seguidas sem queda (a queda da 1.3 foi na 3ª de 5 s). RAM livre inicial caiu para ~12,2 GB depois da 3ª (com `free_memory` e 6 s).
- **Pendente:** quarto clipe (estado "aberta e vazia", `tq1-f`) não gerado por economia e para não fazer uma 4ª geração seguida; fica para a etapa 3/5.

## Etapa 3 — seeds (TQ3, 2026-12-17)
Mesmo texto composto da etapa 2 (nº 2), mesma imagem `tq1-a-segura-caixa.png`, 3 s, 9:16 (0,30 MP), `prompt_enhance` desligado, decodificador padrão, 24 quadros/s; muda só a seed (antes 777). Três gerações seguidas, uma por vez, porteiro LIBERADO antes de cada (RAM livre 18 GB), `free_memory` + ~6 s depois. Sem queda de GPU nem do ComfyUI; guarda de RAM (interrompe abaixo de 0,8 GB) nunca acionou. Clipes em `cenas/tq3/` (fora do Git). Áudio: 3,01 s a 3,04 s de vídeo em todos; "silêncio inicial" = abaixo de -45 dB.

| Data | Etapa | Texto/seed | Tempo | RAM mín. | Rosto | Movimento | Som | Observação |
|---|---|---|---|---|---|---|---|---|
| 2026-12-17 | 3 | `tq3-1-seed1001.mp4`, seed 1001 | 3 min 40 s | 10,0 GB | 4 | 4 | pendente do usuário | Rosto estável; no meio inclina com o boné cobrindo os olhos; no fim, surpresa clara (boca aberta, braços abertos). Caixa inteira, mas o laço dourado some. Áudio: som de ~0,0 a 0,45 s, pausas em 0,45–1,36 s e 1,42–2,71 s, volta no fim; média -27 dB, pico -8 dB. |
| 2026-12-17 | 3 | `tq3-2-seed2002.mp4`, seed 2002 | 3 min 39 s | 10,2 GB | 4 | 4 | pendente do usuário | Rosto estável, surpresa clara no fim. Aparece um objeto vermelho estranho (tampa ou segunda caixa) no chão à esquerda; o laço some. Áudio contínuo, sem silêncio inicial; média -22 dB, pico -3,6 dB (o mais alto). |
| 2026-12-17 | 3 | `tq3-3-seed3003.mp4`, seed 3003 | 3 min 34 s | 10,4 GB | 5 | 4 | pendente do usuário | Melhor visual: rosto estável, caixa inteira e o laço dourado se mantém (vira tampa levantada ao lado), expressão de surpresa suave (boca pequena aberta, olhos grandes); sem objetos estranhos. Áudio contínuo, sem silêncio inicial; média -24 dB, pico -7,8 dB. |

**Recomendada: seed 3003** (objetiva: rosto igual, caixa inteira com laço, sem artefatos). Alternativa se o usuário quiser surpresa mais forte: 1001. Ordem para assistir: **3, 1, 2**. ACEITE PENDENTE: o usuário assistir e ouvir (som e se a surpresa convence).

### Lições da etapa 3
- A seed muda pouco o rosto (nota 4–5 nas três) e bastante o detalhe da caixa: o laço dourado some em 2 de 3 e aparece um objeto extra em 1 de 3. Vale testar 3 seeds por cena e escolher; seed boa vira padrão da cena (3003 para esta).
- A mesma frase de som (nenhuma descrita) gera áudio bem diferente por seed: dois contínuos e um com pausas; ainda decidir ouvindo. Não houve áudio mais curto que o vídeo.
- Tempo estável (~3 min 35 s a 3 min 40 s por clipe de 3 s) e RAM mínima livre 10,0 a 10,4 GB, sem sinal de pressão. Três seguidas de 3 s passaram sem queda de GPU; a 4ª seguida não foi feita. Duas falhas isoladas de consulta do monitor durante a carga (não afetaram a geração).
- Fluxo repetível: copiar `wf-N.json` e trocar só `398.noise_seed` e `75.filename_prefix`.

## Etapa 4B — laço da caixa (TQ4B, 2026-12-17)
Queixa do usuário sobre o 3003 aceito: o laço muda e "entrega o uso de IA". Critério: laço dourado igual (forma, tamanho, posição, cor) do primeiro ao último quadro, preso à tampa, sem objeto estranho; mais rosto estável, caixa inteira, sem corte seco e ação completa. Avaliação feita olhando mosaicos de quadros (8 a 12 por segundo) e trechos densos quadro a quadro. Seed 3003, 9:16, 0,30 MP, `prompt_enhance` desligado, decodificador padrão. Porteiro LIBERADO (16,7 a 18,7 GB) antes de cada uma, `free_memory` + ~6 s depois, guarda de RAM nunca acionou, sem queda de GPU. Clipes em `cenas/tq4b/` (fora do Git).

**Diagnóstico do 3003** (antes de gerar): de ~0,6 s a 1,0 s o laço se descola, vira uma "folha" dourada que voa para a esquerda; em ~1,0 s o rosto borra e o enquadramento salta para mais perto (quase corte); reaparece um laço novo, maior e achatado. A tampa nunca abre. Na etapa 3 eu tinha anotado "o laço se mantém": errado; mosaico de 3 quadros não basta, é preciso olhar 8+ quadros/s.

| Data | Etapa | Variação / arquivo | Tempo | RAM mín. | Laço (0–5) | Observação |
|---|---|---|---|---|---|---|
| 2026-12-17 | 4B | (a) `tq4b-a-texto-laco.mp4`: texto composto + "the gold bow stays firmly attached to the center of the lid the whole time: same shape, same size, same gold color; it never comes off… Static camera, fixed framing, no zoom, one continuous shot", imagem `tq1-a`, 3 s | 3 min 48 s | 9,3 GB | 2 | Laço não voa mais, fica na caixa, mas as alças crescem e sobem (0,6–1,4 s) e depois voltam achatadas. Tampa não abre; rosto borra um instante em ~2 s; sem salto de enquadramento. Reprovada. |
| 2026-12-17 | 4B | imagem (c) `tq4b-c-laco-na-tampa.png`: FLUX 3 Klein, seed 101, mesma frase do Pipo; caixa com tampa separada, fita só na borda da tampa, laço simples de duas alças, corpo liso | 18 s | – | – | Mesmo personagem (boné, rosto, mochila); de frente, corpo inteiro. Aprovada como imagem inicial. |
| 2026-12-17 | 4B | (c) `tq4b-c-laco-na-tampa.mp4`: imagem (c) + texto de (a), 3 s | 3 min 47 s | 10,1 GB | 2 | Pela 1ª vez a tampa sobe de verdade com o laço preso (0,4–0,8 s). Depois o laço deforma, a tampa some, a caixa volta fechada e ganha fita atravessando o corpo; o plano aproxima. Reprovada. |
| 2026-12-17 | 4B | (b+c) `tq4b-bc-2s-entreabre.mp4`: imagem (c), 2 s, ação enxuta ("tilts the red lid up a little, keeping the lid in his hand… peeks into the gap… mouth opens in surprise") | 2 min 42 s | 10,7 GB | 3 | Tampa sai com o laço e, depois de ~0,75 s, fica igual até o fim (laço de duas alças, mesma cor), erguida ao lado da cabeça; corpo da caixa liso e estável; boca de surpresa. Mas em 0,6–0,7 s o laço se desmancha num borrão (4 quadros), a tampa engrossa até parecer outra caixa e ele não olha dentro (pisca em ~1,5 s). Reprovada (melhor das três). |

Nenhuma passou. Ordem para o usuário assistir: **bc, c, a** (e o 3003 original para comparar).

### Lições da etapa 4B
- **A deriva tem hora marcada:** nas quatro, o laço muda entre ~0,6 e 1,2 s, no instante de movimento mais rápido da tampa. O laço tem ~40 px a 0,30 MP; objeto pequeno e detalhado em movimento rápido vira borrão e é "redesenhado". Suspeita principal: resolução baixa + movimento rápido [inferência].
- **Texto reforçado** ("stays attached, same shape, never comes off") impede o laço de voar e evita o salto de enquadramento, mas não impede a mudança de forma.
- **Imagem fisicamente coerente ajuda:** com a fita cruzando a caixa toda, a tampa não pode abrir sem desfazer o laço, e o modelo mexe no laço. Com a fita só na tampa (c), a tampa subiu de verdade pela 1ª vez. Mas o modelo tende a voltar à "caixa de presente típica" (fita no corpo, caixa fechada).
- **Clipe mais curto** não foge da janela de 0,6 a 1,2 s; ajudou porque a ação enxuta terminou com a tampa parada (laço estável depois disso).
- **Próximos testes sugeridos (1 por geração, nova sessão):** (1) imagem (c), 3 s, texto pedindo a tampa subir *muito devagar* e só alguns centímetros ao longo do clipe inteiro (tira o movimento rápido); (2) o melhor texto em 0,6 MP (etapa 6 antecipada), para o laço ter o dobro de pixels; (3) alternativa de roteiro: não animar a abertura e cortar para uma imagem inicial já aberta, com a tampa e o mesmo laço encostados (como a `tq1-f`, mas repetindo o laço de (c)).

## Etapa A3 — personagens iguais (2026-12-17)

Comparação: t2i puro da A2 (mesmas frases fixas, seed por quadro) contra edição com referências (`image_flux3_klein_distilled_image_edit`, montado à mão em `scripts/quadros-a3.ts`, sem o ampliador de prompt nem o layout). Resultado e arquivo por quadro na seção 8 de `projetos/natal/roteiro.md`.

| Data | Etapa | Texto/seed | Tempo | Rosto | Movimento | Som | Observação |
|---|---|---|---|---|---|---|---|
| 2026-12-17 | A3 ref | 4 retratos (`ref_*`), 1 imagem de entrada, seed 3001 | 16–18 s | igual ao quadro de origem | – | – | Rosto, cabelo e roupa mantidos; fundo cinza liso. Márcia manteve a cara de susto da q4 (não atrapalha). |
| 2026-12-17 | A3 cena | q2, q4, q5 (base + 1 ref), seed 3101 | 26 s | igual à ref | – | – | Expressão e pose da base mantidas; rosto e roupa da ref. |
| 2026-12-17 | A3 grupo | q1, q8 (base + 3 refs), seeds 3101 e 3102 | 54–96 s | Lurdes e Roberto iguais; Márcia parecida | – | – | As duas seeds dão quase o mesmo: a base manda. Roberto da q8 corrigido (antes outro tom de pele). |
| 2026-12-17 | A3 par | q6b (base + Zeca + máscara da q3), depois q6a editada da q6b | 40 s + 28 s | igual | – | – | Mesmo cenário e luz nas duas, o que a A2 não tinha. Pronto para o primeiro e último quadro da A5. |
| 2026-12-17 | A3 recorte | q7 = recorte de q6b ampliado (lanczos) + passe de edição com ref | 26 s | igual | – | – | O passe tira a moleza do recorte sem mudar o rosto. |

Porteiro: todas as gerações passaram por `scripts/porteiro.ps1` (RAM livre ~15,6 GB) e pelo vigia do youtubeGen. O banco do youtubeGen estava desligado (ECONNREFUSED); decisão técnica: sem banco o youtubeGen não renderiza (`docs/porteiro.md`) e o `porteiro.ps1` confirma que não há ffmpeg/postgres dele, então liberado. Qualquer outra resposta do vigia que não seja "livre" bloqueia.

### Melhor caminho (A3)
1. **Uma referência por personagem**, editada a partir do melhor quadro t2i: "same person… chest-up, plain light grey background… keep the exact same face, hair and clothes". Rápido (16 s) e estável.
2. **Editar a composição pronta** em vez de gerar do zero: 1ª imagem = quadro da cena (define enquadramento, pose, luz e cenário), demais = referências; o texto diz "replace the woman… with the woman from the second image" e "keep framing, pose, background… unchanged". A resolução sai da 1ª imagem (`megapixels` 0,7979 → 688×1216).
3. **Pares que precisam do mesmo cenário saem um do outro:** gere o quadro "depois" (q6b) e edite-o para o "antes" (q6a). Recorte de câmera (q7) é crop real do quadro maior + um passe de edição com a referência.
4. **Limite:** em plano de grupo com 3 referências, rosto pequeno herda a base; um segundo passe só para aquela pessoa quase não muda. Para rosto grande, use o quadro de close.

## Etapa A5 — revelação da máscara (2026-12-17)

LTX-2.5 22B distilled int8, um estágio, 384x704, 24 qps, quadros-guia por `LTXVAddGuide`, `node scripts/revelacao-a5.ts <tarefa> <seed>`. Porteiro LIBERADO antes de cada clipe. Som gerado, mas não avaliado de ouvido.

| Data | Etapa | Texto/seed | Tempo | Rosto | Movimento | Som | Observação |
|---|---|---|---|---|---|---|---|
| 2026-12-17 | A5 `flf` | q6a → q6b, 4 s, 6101 | 229 s | muda de idade e cabelo (~2,8–3,3 s) | contínuo | não avaliado | A máscara vira um tufo de algodão sem gorro (1,2–2,4 s) e reaparece inteira. Reprovada. |
| 2026-12-17 | A5 `flf` | idem, 6202 | 225 s | – | volta atrás | não avaliado | A máscara sobe, volta ao rosto e atravessa a cabeça. Reprovada. |
| 2026-12-17 | A5 `meio` | q6a → q6m (2 s) → q6b, 5 s, 6301 | 286 s | troca suave de identidade (~3,4–3,6 s) | contínuo | não avaliado | Máscara inteira na subida; borrão na descida. **Os primeiros 2,17 s entram na montagem.** |
| 2026-12-17 | A5 `meio` | idem, 6302 | 287 s | duas pessoas diferentes | dupla revelação | não avaliado | Na descida a máscara volta à cabeça (3,2–3,8 s). Reprovada. |
| 2026-12-17 | A5 `depois` | i2v da q6b, 3 s, 6401 | 191 s | estável, igual à q6b | só reação | não avaliado | Um olho meio fechado por ~1,5 s. **Os primeiros 2,5 s entram na montagem.** |
| 2026-12-17 | A5 montagem | 6301 (52 quadros) + 6401 (60 quadros) | – | não derrete | contínuo até o corte | não avaliado | **Escolhida:** `corte_6301_6401.mp4`, 4,67 s. Ressalvas: cabeça do tio baixa demais ao surgir, máscara rígida e um pouco diferente depois do corte. |
| 2026-12-17 | A5 `subida` (refeita) | q6a_alto → q6m_alto (2 s e fim), 3 s, 7201 | 194 s | estável, cabeça na altura certa; borrado por 3–4 quadros (0,42–0,54 s) | contínuo, rápido (0,25–0,7 s) | não avaliado | Máscara inteira o tempo todo. **Os primeiros 2,5 s entram na montagem.** RAM mínima 6,9 GB. |
| 2026-12-17 | A5 `subida` | idem, 7202 | 196 s | cabeça abaixa e levanta, natural | o mais vivo | não avaliado | O vermelho do gorro some no borrão (~0,5–0,75 s). Reserva. |
| 2026-12-17 | A5 `subida` | idem, 7203 | 195 s | fantasma por ~3 quadros (~0,6–0,7 s) | contínuo | não avaliado | Pior que a 7201. |
| 2026-12-17 | A5 `depois` | i2v da q6b, 3 s, 6402 | 195 s | olha para baixo, olhos fechados | só reação | não avaliado | Pior que a 6401. |
| 2026-12-17 | A5 montagem 2 | 7201 (60 quadros) + 6401 (quadros 38 a 72) | – | mesma pessoa | contínuo até o corte | não avaliado | **Escolhida:** `corte_7201_6401b.mp4`, 3,96 s. Começar o 6401 no quadro 38 pula o olho meio fechado. |

Quadro do meio `q6m` (FLUX3 Klein, `scripts/quadros-a3.ts`, seeds 5101 e 5102; ficou a 5102): q6b editada com a máscara erguida acima da cabeça.

### Melhor caminho (A5)
1. **Objeto que sai do corpo precisa de um quadro do meio.** Só com início e fim, o modelo inventa o caminho e desfaz o objeto. Com a q6m em 2 s, a máscara ficou inteira nas duas seeds.
2. **Cortar logo depois da revelação.** Nas duas tomadas com quadro do meio, o problema grave vem na descida da máscara, quando o modelo leva o rosto até o quadro final. Subida + corte + reação resolve.
3. **Aproximar o segundo plano** (recorte `320:586:0:60` ampliado para 384x704), para o corte parecer troca de câmera e não pulo.
4. **Deixar espaço no quadro para o gesto.** Na q6m a cabeça encolheu porque a máscara erguida não cabia acima dela. Com 230 px a mais de parede em cima, a edição acertou cabeça, altura e pescoço nas duas seeds (7101 e 7102; ficou a 7102).
5. **Terminar o clipe no quadro do meio.** Com a mesma imagem em 2 s e no fim, não há descida da máscara para dar errado, e o clipe fica em 3 s (194 s de geração em vez de 286 s).
6. **A melhorar:** gesto mais lento (por exemplo, um quadro-guia com a máscara a meio caminho em 1 s) e a máscara na mão igual à erguida (refazer a q6b e o `depois`).

Montagem (ffmpeg, caminhos absolutos): vídeo `trim=end_frame=52` do 6301; `trim=end_frame=60,crop=320:586:0:60,scale=384:704` do 6401; `concat`, com fade de áudio de 0,06 s no corte.

Refeita, em ordem (tudo em `cenas/a5/`; os quadros `*_alto` são 688x1216):
1. `q6a_faixa.png`: q6a com `crop=688:986:0:0,pad=688:1216:0:230:color=gray`; depois `node scripts/revelacao-a5.ts topo 7001` preenche a faixa.
2. `q6a_alto.png` e `q6b_alto.png`: q6a e q6b deslocadas do mesmo jeito, com o topo de `topo_s7001.png` por cima (emenda suave entre y 236 e 256). Assim as duas têm o mesmo fundo.
3. `node scripts/revelacao-a5.ts q6m_alto 7102`, copiada para `q6m_alto.png`; depois `node scripts/revelacao-a5.ts subida 7201`.
4. Montagem: `trim=end_frame=60` do 7201; `trim=start_frame=38:end_frame=73,crop=320:586:0:60,scale=384:704` do 6401; `concat`, com o mesmo fade.

## Etapa A4 — tomada realista com fala (2026-12-17)

**Aceite de 3 em 3 seeds não atingido nas tomadas com fala.** Cena 2 (Dona Lurdes: "Cadê o Zeca? Vai perder a ceia de novo!"), LTX-2.5 22B distilled int8, dois estágios, 24 qps, 9:16, `node scripts/clipes-a4.ts <variação>:<seed>`. Vereditos de três revisões independentes (Fable), às cegas, com recortes grandes do rosto; "sessão" = só esta sessão olhou. O som foi medido (volume e silêncio), não ouvido. RAM = livre no início / mínima durante a geração.

| Data | Etapa | Texto/seed | Tempo | RAM (GB) | Rosto | Movimento | Som | Observação |
|---|---|---|---|---|---|---|---|---|
| 2026-12-17 | A4 base | 0,30 MP, 4 s, 4101 | 320 s | 14,9 / 7,0 | estável em folha pequena (sessão) | o olhar para a cadeira não saiu | fala em duas frases | Ponto de partida. |
| 2026-12-17 | A4 a | 0,60 MP, 4 s, 4101 | 629 s | 18,5 / **5,5** | o mais nítido (sessão) | bom | fala em duas frases | **Reprovada pela RAM** (menos de 8 GB). |
| 2026-12-17 | A4 b | movimento lento, 4101 | 281 s | 17,6 / 7,7 | estável (sessão) | calmo | fala em duas frases | **Reprovada:** legenda falsa queimada na imagem. |
| 2026-12-17 | A4 c1 | olhar de lado, calada, 2 s, 4101 / 4102 / 4103 | 154 / 153 / 154 s | 17,8 / 8,0, 7,9, 8,4 | igual nas três (5/5) | só pisca e respira | silêncio | **3 de 3 aprovadas.** Quadro inicial `q2olhar.png`. |
| 2026-12-17 | A4 c2 | só a fala, 4101 | 284 s | 17,8 / 8,8 | um pouco mais jovem (4) | bom | até o último quadro | Aprovada com ressalva; a frase pode estar cortada no fim. |
| 2026-12-17 | A4 c2 | idem, 4102 | 282 s | 18,1 / 7,2 | parece outra senhora (2,5) | forte | fala em duas frases | Reprovada; brinco e peru também mudam. |
| 2026-12-17 | A4 c2 | idem, 4103 | 284 s | 17,7 / 7,4 | ok (3) | câmera aproxima | fala em duas frases | Reprovada: boca derretida no início. |
| 2026-12-17 | A4 c3 | c2 + atuação contida, 4101 | 289 s | 17,7 / 8,5 | igual (4) | leve | 0,32–1,33 e 2,12–3,70 s | **Aprovada com ressalva. Melhor clipe.** |
| 2026-12-17 | A4 c3 | idem, 4102 | 284 s | 18,1 / 7,7 | deriva leve (3) | leve | 0,25–1,18 e 1,92–3,23 s | Aprovada com ressalva. |
| 2026-12-17 | A4 c3 | idem, 4103 | 283 s | 18,0 / 7,6 | mesma pessoa (2) | câmera avança | 0–1,05 e 1,76–3,47 s | Reprovada: dentes mudam de cor, boca sem dentes. |
| 2026-12-17 | A4 c4 | c2 com quadro fechado no rosto, 4102 | 282 s | 18,0 / 7,5 | muda na segunda frase (sessão) | forte | fala em duas frases | Reprovada: fechar o quadro sozinho não resolve. |
| 2026-12-17 | A4 c5 | quadro fechado + contida, 4102 | 284 s | 17,9 / 7,6 | fiel (sessão) | leve | fala em duas frases | Reprovada: legenda queimada. |
| 2026-12-17 | A4 c6 | c5 sem citar texto + dentes descritos, 4101 | 296 s | 17,6 / 8,2 | parece outra pessoa (2) | leve | 0,31–1,33 e 2,14–3,75 s | Reprovada. |
| 2026-12-17 | A4 c6 | idem, 4102 | 287 s | 17,7 / 7,1 | igual (4) | leve | 0–1,20 e 1,89–3,26 s | Aprovada com ressalva. |
| 2026-12-17 | A4 c6 | idem, 4103 | 281 s | 18,0 / 7,2 | igual (3) | leve | 0–1,04 e 1,81–3,47 s | Aprovada com ressalva: dentes somem e voltam. |
| 2026-12-17 | A4 c7 | 0,60 MP, 2 s, só "Cadê o Zeca?", 4103 | 289 s | 17,9 / **6,5** | o mais fiel (4) | leve | 0,34–1,30 s | Imagem aprovada, mas **reprovada pela RAM**. Uma seed só. |
| 2026-12-17 | A4 c8 | c3 com uma frase só ("Cadê o Zeca?"), 2 s, 4101 | 154 s | 17,4 / 7,1 | pele alisa e volta (2) | fixo | 0,41–1,39 s | Reprovada: boca vira um buraco sem dentes. |
| 2026-12-17 | A4 c8 | idem, 4102 | 157 s | 17,7 / 8,1 | parece outra senhora (2) | câmera aproxima e inclina | 1,04–1,75 s | Reprovada; brinco também muda. |
| 2026-12-17 | A4 c8 | idem, 4103 | 159 s | 17,1 / 7,5 | pele alisa no fim (3) | câmera aproxima de leve | 1,07 s até o fim | Aprovada com ressalva; 1 s parada antes da fala, e o fim da frase pode estar cortado. |

### Taxa de acerto

| Combinação | 4101 | 4102 | 4103 | Total |
|---|---|---|---|---|
| c1, calada, 2 s | sim | sim | sim | **3 de 3** |
| c2, só fala | sim | não | não | 1 de 3 |
| c3, fala contida, plano médio | sim | sim | não | 2 de 3 |
| c6, fala contida, quadro fechado, sem citar texto | não | sim | sim | 2 de 3 |
| c8, c3 com uma frase só, 2 s | não | não | sim | 1 de 3 |

A amostra é pequena: 2 de 3 não distingue a c3 da c6, nem prova que a c8 seja pior que elas. Nenhuma seed passa em todas, então não há "seed boa" para reaproveitar.

### Melhor caminho (A4)
**Regra:** a combinação que mantém rosto e objetos iguais em 3 de 3 seeds é a **tomada calada de 2 s, 0,30 MP, câmera fixa, com o quadro inicial já na pose**. **Com fala, nenhuma combinação garante isso.** A melhor receita acerta 2 de 3, então cada fala usa até 3 seeds, parando na primeira aprovada; se as 3 falharem, vai à revisão humana (D9).

1. **Receita da fala:** 0,30 MP, 4 s, câmera fixa, quadro inicial já olhando para a câmera, "deadpan and restrained", voz baixa, boca pequena, cabeça parada (`c3`). A atuação contida foi o que mais ajudou; a expressão forte troca o rosto.
2. **Mudança de olhar vira corte seco** (c1 + fala), não animação. O modelo ignora "olha para a cadeira e volta". Os cortes foram considerados aceitáveis nas três seeds.
3. **Legenda falsa:** apareceu em 2 de 14 clipes com fala que traziam "No text, no subtitles" no prompt. Sem a menção, em 0 de 4. É indício, não prova.
4. **0,60 MP é o que melhora mais a imagem,** mas não cabe na regra dos 8 GB nem em 2 s (6,5 GB). O 0,30 MP também chega a 7,0–8,8 GB. Não houve travamento do PC.
5. **Conferir o rosto em recorte grande** (300 px ou mais, 8 quadros por segundo). Em folhas pequenas esta sessão aprovou dois clipes que a revisão reprovou com razão.
6. **Partir a fala em tomadas de 2 s não ajudou** (c8, 1 de 3). A hipótese era que o defeito piorasse na segunda frase; ele apareceu já na única frase, junto com a fala. A fala também começou até 1 s depois do início, o que aperta a frase em 2 s. Manter 4 s.
7. **Próxima opção técnica, não testada:** o caminho DFR (item 5 da D6), que exige o acesso ao repositório Lightricks/LTX-2.5.

### Defeitos típicos, para a conferência automática (A6)
- **Boca e dentes:** boca aberta sem dentes, massa rosada ou escura, dentes que somem, voltam ou mudam de cor. Pior nos primeiros 0,3 s e nas vogais abertas.
- **Rosto que vira outra pessoa:** pele alisa, rugas da testa mudam de desenho, sobrancelhas engrossam, olhos ficam maiores. Aparece enquanto ela fala, em qualquer frase, muitas vezes ao levantar a sobrancelha, e dura 0,5 s ou mais.
- **Legenda queimada** na parte de baixo da imagem, com o texto da fala.
- **Objetos pequenos:** brinco que vira bolota, peru que muda de forma (só na c2 4102).
- **Câmera que avança sozinha,** mesmo com "static camera".
- **Alarme falso a evitar:** piscada e borrão de um único quadro são normais.

Clipes rotulados para calibrar a A6, em `cenas/a4/` (fora do Git). Bons: `c1_s4101`, `c1_s4102`, `c1_s4103`, `c3_s4101`, `c6_s4102`. Ruins: `c2_s4102`, `c6_s4101` e `c8_s4102` (rosto), `c2_s4103`, `c3_s4103` e `c8_s4101` (boca), `b_s4101` e `c5_s4102` (legenda).

Montagem (ffmpeg): `c1` com `trim=end_frame=24,crop=336:616:24:60,scale=384:704` + `c3` inteiro, `concat`, com 0,05 s de entrada no áudio da fala. Resultado: `cenas/a4/corte_s4101.mp4`, 5,04 s.

## Etapa A7d — acabamento no ffmpeg (2026-12-17)

Só CPU. `node scripts/acabamento.ts projetos/natal/acabamento-exemplo.json cenas/a7/exemplo_a7d.mp4` (guia em `docs/acabamento.md`). Exemplo: cena 2 (48 fps) + cena 6 (384x704, 24 fps), 9 s, 1080x1920, H.264 High e AAC; render em cerca de 15 s.

| Medida | Resultado |
|---|---|
| Volume | -14,1 LUFS, pico -2 dBFS (aceite: -14 ±1) |
| Fala da cena 2 | -17 LUFS na origem, ganho de 1 dB |
| Som da cena 6 | -38,3 LUFS, quase mudo: deixado de fora. O exemplo fica em silêncio de ~4,8 s em diante até a A7c entregar trilha e efeitos |
| Música sob a fala | cerca de 7 dB mais baixa (teste com tons; ainda não há trilha real) |
| Luz no corte | 104,0 para 103,2: sem correção |
| Cor | U e V médios iguais aos da origem |
| Legenda | revisão visual (Fable) em quadros: legível, fora dos botões e textos dos aplicativos, sem cobrir rosto |

Lições: juntar no ffmpeg uma tomada sem marcação de cor com uma bt709 converte as cores sem avisar (pele mais saturada); fixar a matriz em cada tomada. A luz média da tomada inteira não serve para comparar tomadas: medir perto do corte.

Falta: o usuário ver a legenda no celular e ouvir o som.

## Etapa A7a — ampliar e suavizar (2026-12-17)

`node scripts/acabamento-a7a.ts <clipe> --cortes <primeiro quadro de cada tomada nova>`: SeedVR2 3B int8 (um passo, cor `lab`) de 384x704 para 1080x1980, corte de 30 px em cima e embaixo (1080x1920, sem deformar) e RIFE 4.26 2x. Cada lado do corte seco é processado sozinho. O áudio é copiado sem recodificar e a duração não muda. Saídas em `cenas/a7/` (fora do Git), 48 qps (padrão) e 24 qps.

| Clipe | Quadros | Ampliar | Suavizar | Total | RAM livre mínima |
|---|---|---|---|---|---|
| A4 `corte_s4101` (`--cortes 24`) | 121 | 1495 s | 50 s | 1630 s (27 min) | 7,4 GB |
| A5 `corte_7201_6401b` (`--cortes 60`) | 95 | 1590 s | 40 s | 1705 s (28 min) | 7,7 GB |

Os totais incluem carregar os modelos a cada bloco e eventual espera. Na prática, 5 a 7 minutos por segundo de vídeo.

### Limites de memória (RX 7900 XTX, ComfyUI 0.49.1)
- Codificar no VAE em blocos de 512 falha sempre: pede 28,7 GB de VRAM de uma vez. Com 256 passa.
- Decodificar em blocos de 512 derrubou a RAM livre para 4,6 GB (a guarda de 5 GB cancelou). Com 256, a mínima foi 7,4 GB.
- A decodificação é quase todo o tempo (cerca de 200 dos 258 s num trecho de 24 quadros).
- Para a RAM não crescer com a tomada, a ampliação vai em blocos de 29 quadros, com 4 misturados na emenda. No A4 não há pico de diferença entre quadros nas emendas.
- Tempo de geração se mede pelo `/history` (`execution_start` a `execution_success`): o envio pode ficar na fila atrás de outra sessão.

### Qualidade
- **A4: aprovado pelo usuário** (48 qps, ao lado do original): "A voz tá otima, o vídeo não ta perfeito, mas acho que ta bom o suficiente, talvez em um rosto menos enrugado seja mais fácil, mas considere aprovado." Lição: rostos com menos rugas devem ser mais fáceis (hipótese do usuário, ainda não testada).
- **A5: revisão às cegas (Fable)** contra o original ampliado por lanczos: publicaria a versão ampliada, com ressalva. É a mesma pessoa em todos os pares; olhos, dentes e cabelo ficam definidos.
- **O que piora:** no close depois do corte a pele ganha textura escamosa e brilho de plástico e o homem parece um pouco mais velho; num quadro a íris fica âmbar; a máscara vira um rosto mais fotográfico, com olhos que mudam de cor e dentes que não existiam; cabelo nítido demais.
- **Herdado do clipe de origem** (conferido no original): barba fundida na testa, cabelo que surge de repente, mancha no nariz, fundo que muda e luvas em bloco durante a subida da máscara. Não foi visto fantasma novo do RIFE.
- **Cor:** a primeira saída saiu em BT.601 sem etiqueta. O script agora grava BT.709 etiquetado; os quatro MP4 já gerados foram convertidos sem gerar de novo (diferença em U e V contra a origem menor que 0,3; a luz fica cerca de 2 níveis abaixo).

A fazer, se a A8 pedir: dosar o realce (misturar o resultado com o lanczos antes do RIFE) nos closes, e medir se ampliar 2x e completar com lanczos vale pelo tempo poupado.

## Etapa A6 — conferência automática com Qwen3-VL 4B (2026-12-17)

`llm_qwen3vl_text_gen` com `qwen3vl_4b_int8_convrot`, um nó `TextGenerateV2` por pergunta, resposta gulosa de sim ou não. Script: `scripts/conferir.ts`; respostas brutas em `cenas/conferencia/*.json` (fora do Git); `--rejulgar` refaz o veredito sem placa.

### Rosto e boca: o 4B não serve

| Tentativa | Clipe (rótulo) | Perguntas | Tempo | Rosto | Boca |
|---|---|---|---|---|---|
| 1: cada quadro a 8 q/s, rosto contra o quadro inicial | `c3_s4101` (bom) | ~76 | 554 s | 0 defeitos | 0 defeitos |
| 2: mosaicos 4x2 (1 s por pergunta) | `c3_s4101` (bom) | ~17 | 201 s | 0 de 4 | **1 de 4: alarme falso** |
| 2 | `c3_s4103` (ruim: boca) | ~17 | 202 s | 0 de 4 | 1 de 4, no mosaico com os dentes deformados |
| 2 | `c6_s4101` (ruim: rosto) | ~17 | 208 s | **0 de 4: não viu** (sobrancelhas e testa mudam, visível no próprio mosaico) | 1 de 4 |

- Bom e ruins recebem o mesmo "um mosaico com defeito" na boca: não há limiar que separe. O critério não foi ajustado para passar.
- A tentativa 1 nunca rodou num clipe ruim (interrompida por ser lenta demais): não há prova de que quadro a quadro também falhe, só de que custa ~9 min por clipe.
- `c3_s4103` era do grupo de avaliação e passou para o de ajuste. Os demais clipes de rosto e boca não foram rodados, para não gastar a placa.
- Ficam como registro atrás de `--rosto-boca`, fora do veredito.

### Texto na imagem, mãos e objeto

4 instantes por clipe. Legenda e mãos: uma resposta ruim reprova. Objeto, comparado ao quadro inicial: duas seguidas.

| Clipe | Grupo | Legenda (respostas com texto) | Objeto (respostas "mudou") | Tempo |
|---|---|---|---|---|
| `b_s4101` (legenda) | ajuste | 3 de 4: **reprovou** | – | 57 s |
| `c5_s4102` (legenda) | avaliação | 4 de 4: **reprovou** | – | 57 s |
| `c1_s4101`, `c3_s4101` (bons) | ajuste | 0 | peru: 0 | 103 s |
| `c1_s4102`, `c1_s4103`, `c6_s4102` (bons) | avaliação | 0 | peru: 0 | 103 s |
| `tq3-3-seed3003` (laço muda) | avaliação | 0 | laço: 3 de 4, **reprovou** | 103 s |
| `tq4b-bc-2s-entreabre` (laço muda, nota 3) | avaliação | 0 | laço: 3 de 4, **reprovou** | 103 s |
| `tq4b-a-texto-laco` (laço muda, nota 2) | avaliação | 0 | laço: 1 de 4, **passou** | 103 s |
| `tq4b-c-laco-na-tampa` (laço muda, nota 2) | avaliação | 0 | laço: 0 de 4, **passou** | 104 s |

- **Legenda:** 2 de 2 defeitos, 0 alarmes falsos nos 9 clipes sem legenda.
- **Objeto:** pegou 2 de 4 laços que mudam e deixou passar os outros 2, um deles com a tampa sumindo. O peru parado não deu alarme (5 de 5), mas não há clipe bom com objeto **em movimento**: nos dois reprovados a tampa se mexe, e não dá para dizer se ele viu a forma mudar ou só a posição.
- **Mãos:** nenhum alarme nos 11 clipes; sem exemplo rotulado de mão deformada, **não está provado** que ele pegue.
- **Amostra pequena** e 4 instantes: defeito de menos de 1 s pode cair entre eles.

### Melhor caminho (A6)
1. Usar a conferência como primeira peneira, barata (~1 min): legenda sempre; `--objeto` para objeto que deve ficar parado.
2. Rosto e boca: recortes a 8 q/s olhados por uma sessão do Claude, como na A4, e o olhar do usuário no fim.
3. Um modelo de visão maior ou um detector de rosto exigiriam download ou custom node: não testado, precisa de ok.


## Comparação de rotas para qualidade comercial (2026-12-18)

Motivo: o dono reprovou a primeira encomenda (rostos borrados, dança sem vida). Pergunta: que rota chega ao nível de `docs/referencia-realista.md` e mantém o produto viável. Pessoas inventadas, 9:16. Duas cenas: T1 dança (4 a 8 s) e T2 fala em pt-PT à mesa de Natal (5 a 6 s). Clipes em `cenas/qualidade/` (fora do Git); custo por chamada em `cenas/qualidade/gastos.jsonl`.

**Veredito do dono:** "Pronto a qualidade online é infinitamente melhor." e, sobre o Kling 3.0 Pro na dança, "o segundo clipe é ótimo". Depois: "Gostei do Kling 4, foi o que me pareceu mais natural até agora." **O Kling 4 passa a ser a referência, à frente do Kling 3.0 Pro.** A produção de vídeo sai do PC. O Wan Animate 2 local ficou sem resultado: foi interrompido por essa decisão no meio da primeira geração.

### Clipes

Nota às cegas: revisor Fable, 8 quadros por clipe e recortes do rosto, sem saber a ferramenta. Ele não ouve o som nem vê o movimento contínuo. "Posição" é a ordem dele dentro de cada cena.

| Cena | Modelo (serviço) | Seg. | Tamanho | Custo US$ | Espera | Posição às cegas | Observação |
|---|---|---|---|---|---|---|---|
| T1 | LTX-2.5 local 0,3 MP (controle, rota antiga) | 5 | 384×704 | 0 | 2 min 32 s | 8.º de 9 | imagem mole, passo tímido, cabelo muda |
| T1 | Runway Gen-4.5 | 5 | 720×1280, mudo | 0,60 | 1 min 26 s | 4.º | movimento bonito, mas vira outra pessoa |
| T1 | Runway Act-Two + guia do Gen-4.5 | 3 | 720×1280, mudo | 0,15 | 1 min 20 s | 7.º | só da cintura para cima; careta |
| T1 | Runway Act-Two + guia do Pexels | 8 | 720×1280, mudo | 0,40 | 2 min 23 s | 9.º | copia os passos, troca o rosto |
| T1 | **Kling 3.0 Pro** (Runway) | 5 | 1080×1912, som | 0,85 | 3 min 1 s | 5.º | **aprovado pelo dono**; o mais vivo; num quadro o rosto vira careta |
| T1 | **Kling 4 + guia do Pexels** (Runway) | 8 | 732×1296, som | 1,52 | 2 min 9 s | 6.º | corpo inteiro e os mesmos passos do guia; rosto mais sério |
| T1 | Kling 4 sem guia (Runway) | 5 | 720p, som | 0,79 | 4 min 44 s | 3.º | giro completo; braço defeituoso num quadro |
| T1 | Hailuo 3 (Runway) | 5 | 768p | 0,53 | 2 min 17 s | 1.º | o mais equilibrado para o revisor |
| T1 | Veo 3.1 Fast (Runway) | 6 | 720×1280, som | 0,90 | 53 s | 2.º | limpo; acaba de costas |
| T2 | LTX-2.5 local 0,6 MP (controle) | 5 | 576×1024 | 0 | 2 min 42 s | 6.º de 6 | **reprovado**: legenda errada queimada na imagem |
| T2 | Kling 3.0 Pro (Runway) | 5 | 1080p, som | 0,85 | 2 min 34 s | 3.º | rosto fiel; acaba de perfil |
| T2 | Veo 3.1 Fast (fal.ai) | 6 | 720×1280, som | 0,90 | 57 s | 2.º | rosto, mão e taça bons |
| T2 | Veo 3.1 Fast (Runway) | 6 | 720×1280, som | 0,90 | 1 min 7 s | 5.º | pessoas novas aparecem no fundo |
| T2 | Veo 3.1 completo (Runway) | 6 | 720×1280, som | 2,40 | 2 min 17 s | 4.º | limpo, mas não melhor que o Fast |
| T2 | Seedance 2.5 (fal.ai) | 5 | 722×1276, som | 2,37 | 2 min 1 s | 1.º | olha para a câmera do princípio ao fim; caro |
| T2 pt-PT | **Kling 3.0 Pro** (fal.ai), avó "Então e o Zé?…" | 5 | 1072×1928, som | 0,84 | **10 min 55 s** | – | rosto 7/10 (dentes inventados, rejuvenesce); **no fim da frase muda de português para italiano** ("otra vece", ouvido pelo dono) |
| T2 pt-PT | **Kling 4** (fal.ai), a mesma avó e fala | 5 | 716×1280, som | 0,79 | 4 min 21 s | – | expressão contida; nos quadros, rosto muito próximo do original (olhado só por esta sessão); **sotaque reprovado pelo dono** |
| T2 pt-BR | **Kling 4** (fal.ai), a mesma avó, "A essa hora? E já jantou?" | 4 | 716×1280, som | 0,63 | 3 min 38 s | – | rosto 6/10: ao sorrir parece 5 a 10 anos mais nova e deriva até o fim; **um cliente exigente não aceitaria** |
| T2 en-US | **Kling 4** (fal.ai), a mesma avó, "At this hour? Have you eaten yet?" | 4 | 716×1280, som | 0,63 | 3 min 22 s | – | rosto 7,5/10: estável nos 4 s; olhos mais arregalados que no original; aceitável com ressalvas |
| Grupo | Kling 3.0 Pro (fal.ai), 3 pessoas | 5 | 1072×1928, som | 0,84 | 3 min 49 s | – | homem 8/10, avó 6/10, mulher do meio 5/10 (num instante parece outra pessoa); **não aceitável sem refazer** |

Falharam: Act-Two com corpo inteiro (2 vezes, "No face found": exige rosto grande no quadro); Seedance 2.5 na Runway (2 vezes, moderação recusou o rosto; na fal.ai aceitou); Wan 3 na Runway (2 vezes, erro de parâmetro); Kling 4 na Runway (2 vezes HTTP 400: campo a mais no vídeo-guia e JPEG com nome `.png`, ambos corrigidos no script).

Gasto anotado: 20,63 US$ (cerca de 19,6 €, teto de 20 €; encerrado), contando 3,60 US$ de falhas que talvez tenham sido estornadas (não confirmado). Os tempos são de uma amostra por clipe. As notas de rosto são de um revisor Fable em quadros parados.

### Resposta às perguntas
- **Dança com vídeo-guia:** Kling 4 com vídeo de referência. Manteve corpo inteiro, os passos do guia e a pessoa reconhecível; o revisor deu 5/10 ao rosto (mais velho e sério). O Act-Two é 4 vezes mais barato, mas trocou o rosto e só serve da cintura para cima.
- **Dança só com texto:** Kling 4 (preferência do dono e 3.º às cegas). O revisor preferiu o Hailuo 3, mais barato (0,105 US$/s); vale como segunda opção.
- **Fala pt-PT:** saiu do produto (decisão do dono de 2026-12-18: vender em pt-BR e inglês americano). Fica registrado: o Kling 3.0 Pro trocou de idioma no fim da frase e o Kling 4 foi reprovado no sotaque.
- **Fala pt-BR e en-US:** um clipe de cada no Kling 4, com o idioma pedido no prompt. O sotaque não foi avaliado por nós, que não ouvimos o som; o dono decidiu não gastar mais com teste de sotaque.
- **Veo completo ou Fast:** o completo custou 2,7 vezes mais e ficou só uma posição acima do Fast da Runway e abaixo do Fast da fal.ai. Não compensa.
- **Troca de roupa e cenário na foto:** FLUX Kontext (fal.ai, 0,04 US$) manteve a pose; rosto 6/10 (parece mais velha), no limite do aceitável.
- **Fidelidade do rosto:** é o ponto fraco de todos, na dança e no grupo. **Nenhum rosto real foi testado**: estes resultados são de pessoas inventadas. Prever 2 a 3 tentativas por tomada e a conferência do dono.
- **fal.ai ou Runway:** preço praticamente igual no Kling 4 (0,157 US$/s a 720p), no Kling 3.0 Pro (0,168 e 0,17) e no Veo Fast. A espera varia muito: o Kling 3.0 Pro na fal levou de 3 min 49 s a 10 min 55 s; o Kling 4, 4 min 21 s na fal e 4 min 44 s na Runway. A fal aceitou no Seedance um rosto que a Runway recusou.
- **GPU alugada (rota C):** não estimada; os serviços pagos já resolvem a qualidade.

### Custo e margem com os preços aprovados

**Atenção: feito antes de duas decisões de 2026-12-18.** (1) O mercado passa a ser o Brasil, e estes preços são em euros, com IVA português. (2) Rosto de cliente não fala, e aqui 6 dos 8 planos refeitos do Simples têm fala; o roteiro precisa ser refeito. Se os mesmos 8 planos ficarem sem fala (3 s cada, 2 tentativas), o Simples cai de ~12 € para ~9 € no Kling 4. Refazer a conta com a medição do vídeo-prova.

**É cálculo, não medição de um vídeo inteiro.** Base: roteiro v2 (`projetos/natal/roteiro-v2.md`), que refaz 8 planos por cliente no Simples: 2 sem fala (3 s) e 6 com fala (4 s), 30 s gerados. Suposições: 2 tentativas por plano sem fala e 2,5 com fala; 3 quadros a 0,06 US$ por plano; 1 € = 1,05 US$. Receita líquida: preço sem IVA de 23% e sem a taxa de pagamento (1,5% + 0,25 €).

**Simples (69 €, líquido 54,81 €), conforme o modelo usado nas falas** (os planos sem fala ficam sempre no Kling 4):

| Modelo das falas | Tudo à primeira | Esperado | Pior caso (3 e 4 tentativas) | Sobra no esperado |
|---|---|---|---|---|
| Kling 4 (0,157 US$/s) | 5,9 € | **12,1 €** | 18,4 € | 42,7 € |
| Veo 3.1 Fast (0,15) | 5,7 € | **11,7 €** | 17,8 € | 43,1 € |
| Veo 3.1 completo (0,40) | 11,4 € | 26,0 € | 40,6 € | 28,8 € |
| Seedance 2.5 (0,473) | 13,1 € | 30,2 € | 47,3 € | 24,6 € |

**Os três níveis, com Kling 4 em tudo:**

| Nível | Receita líquida | Suposição | Custo esperado | Sobra |
|---|---|---|---|---|
| Simples 69 € | 54,81 € | 8 planos | ~12 € | ~43 € |
| Moderado 99 € | 78,75 € | os 8 mais 3 planos sem fala (2 cenas alteradas) | ~15 € | ~63 € |
| Freedom 149 € | 118,65 € | 12 planos novos (8 com fala), 44 s gerados, 3 tentativas, música 0,50 US$ [estimativa] | ~22 € | ~96 € |

A sobra não desconta o tempo do dono, os anúncios, os impostos sobre o lucro nem o custo de produzir o vídeo-modelo. O que mais pesa é o modelo das falas: com o Seedance em tudo, o Simples continua positivo, mas no pior caso sobram só 7,5 €.

### Cadeia de produção recomendada (só serviços de mercado)
1. **Quadro de cada plano:** FLUX Pro Ultra para cena nova; FLUX Kontext para trocar roupa e cenário na foto, conferindo o rosto antes de gerar o vídeo.
2. **Planos sem fala e dança:** Kling 4. Para passos exatos, Kling 4 com vídeo-guia de licença livre ou gravado por nós (na Runway, 0,19 US$/s).
3. **Regra da voz (dono, 2026-12-18):** personagem feito a partir do rosto de uma pessoa real **não fala**: aparece, reage, dança e posa. Só personagem inventado tem voz. No pedido ao modelo, dizer quem fala e que os outros ficam calados, de boca fechada.
4. **Fala de personagem inventado, pt-BR e en-US:** Kling 4, com frase curta entre aspas e o idioma nomeado no prompt ("Brazilian Portuguese", "American English"). Reserva: Veo 3.1 Fast, de custo parecido [não testado nestes dois idiomas]. Ouvir cada clipe até o fim, porque um modelo já trocou de idioma no meio da frase.
5. **Grupo:** sem rota aprovada. O Kling 3.0 Pro não manteve os 3 rostos e o Kling 4 não foi testado em grupo. Até haver prova, planos de 1 ou 2 pessoas e grupo só de longe ou por pouco tempo.
6. **Voz e música:** voz nativa do modelo de vídeo; ElevenLabs para voz à parte e música [não testado]. Montagem, legenda e som final no PC com ffmpeg (`scripts/acabamento.ts`).
7. **Fotos de clientes:** vale a resposta do dono à ficha M2 (2026-12-18): o cliente confirma no pedido que tem autorização de cada pessoa, e o serviço é escolhido pela qualidade. Com o mesmo modelo, usar a fal.ai: o preço é praticamente igual ao da Runway, cuja conta comum permite treinar com as imagens.

**Consentimento, dado novo (lido em 2026-12-18):** os termos da API da fal.ai (https://fal.ai/legal/api-services, "Use of Client Content") dizem que ela não usa o conteúdo do cliente para criar ou treinar produtos. Ficam de fora os modelos marcados "Pending Enterprise Ready", aos quais o acordo de dados também não se aplica, e nos modelos de terceiros o conteúdo é transferido a esse terceiro. Não verificámos se o Kling tem essa marca; por isso os textos de venda continuam sem prometer "sem treino".

**Rosto real em imagem (2026-12-18):** com as mesmas fotos de um adulto que autorizou o uso, o **Seedream 4.5** (0,04 US$ por imagem) foi reconhecido pela própria pessoa, e o **Nano Banana 2** (0,08 US$) não. É uma pessoa só: um indício, não uma regra. Nos próximos clientes, mostrar os dois e deixar a pessoa escolher. Para personagem inventado e cenário, o Nano Banana 2 manteve rosto, roupa e cozinha iguais em todos os quadros. Regras do rosto em `projetos/natal/prova-quadros.md`.

**Rosto real em vídeo (2026-12-18):** 1 clipe, 1 tentativa, 0,47 US$ (Kling 4, 720p, 3 s). A própria pessoa confirmou a semelhança em movimento. A boca ficou fechada em todos os quadros conferidos e o rosto voltou à pose inicial; os olhos ficaram fechados por cerca de 1 s, trecho que a montagem corta. **Receita padrão para plano de cliente parado:** quadro do Seedream 4.5 feito das fotos originais, a mesma imagem no início e no fim, um só movimento pequeno, boca fechada. É uma pessoa e um clipe: falta confirmar com outros rostos e com movimento maior.

**Vídeo completo (2026-12-18):** 34,6 s, 16 clipes em 17 gerações, 6 planos do cliente sem boca mexendo nos quadros conferidos. A voz do personagem ficou igual entre clipes com a voz fixa do Kling 4. Detalhes em `projetos/natal/prova-quadros.md`.

**Falta provar:** a receita do rosto com outras pessoas e um plano de grupo com os rostos de frente. A próxima prova é o vídeo completo de ponta a ponta, com valor novo que o dono ainda vai definir; o teto deste teste está encerrado.

Ferramenta: `scripts/video-pago.ts` (Runway, fal.ai, Gemini e ElevenLabs; teto de gasto; chaves só em `.env.local`).
