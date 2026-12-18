# Cliente 1: "O chamado" (dança, 30 s)

Escrito em 2026-12-18. Substitui a versão rejeitada (`.claude/retomada/venda1.md`). **História aprovada pelo dono em 2026-12-18** ("Aprovo a história"). Só os rostos-mestre foram gerados (0,34 US$). O dono liberou depois **até 13 US$** ("Pode, até US$ 13", ao maestro) para teste dos rostos, storyboard e filme; nenhum vídeo antes de ele aprovar o storyboard. Textos dos quadros em `quadros.json`; conferência e custo em `node scripts/cliente1.ts`.

## Pedido (palavras do dono)

> "cada um deles recebe um chamado, saem voando/correndo/teleportando para o local indicado na foto, todos chegando lá começam a dançar funk, cada um no seu proprio estilo"

> "o vídeo nao precisa de 1 min, pode ser apenas 30 segundos bem feitos, sem erro de continuidade"

Seis adultos autorizados, aqui P1 a P6, da esquerda para a direita na foto. Ninguém fala.

## A história

Fim de tarde na cidade. No alto de um prédio há um terraço vazio. De lá sobe uma **coluna de luz dourada**: é o chamado. Ela acende e depois pulsa mais duas vezes. A cada vez, um clarão dourado passa por uma dupla, acende os emblemas, e os dois partem. Uma dupla corre, uma voa, uma some em faíscas. A câmera sobe pela cidade com elas, da rua até o terraço. Cada dupla chega ao terraço e já sai dançando, cada um puxando no seu estilo, da direita para a esquerda da fila, como uma peça de dominó empurrando a outra. No fim a câmera se afasta, os seis fazem o mesmo passo e param na pose da foto.

## O caminho e o terraço

```
 A CIDADE, vista de lado                          O TERRAÇO, visto de cima
                          | coluna de luz              fundo: céu e cidade
                     [ TERRAÇO ]                  - - - - corredor livre - - - - 
            [ VARANDA: P2 P6 ]                      P1   P2   P3   P4   P5   P6
        [ LAJE: P3 P4 ]                                    (coluna)
   [ RUA: P1 P5 ]== rampa sobe até o terraço ==>       chão livre, 3 m
                                                  CÂMERA: sempre deste lado
```

- **Viagem:** tudo anda da esquerda para a direita e para cima. O terraço está sempre no canto superior direito, apagado até 0,9 s, e fica maior a cada parada.
- **Rampa:** uma rampa larga ao ar livre vai da rua até o terraço e passa ao lado da laje. É por ela que P1 e P5 correm. Ela chega ao terraço pela esquerda, fora do quadro.
- **Terraço:** piso de concreto, sem grade visível, cidade ao fundo, como na foto. A coluna sai do chão entre os lugares de P3 e P4. Quando os dois pousam, um de cada lado, ela se apaga de vez e o chão fica limpo até o fim.
- **Câmera no terraço:** começa na ponta direita da fila, desliza para a esquerda durante as danças e recua no fim. Nunca passa para trás da linha.
- **Quem não está na vez** mantém um balanço leve desde que chega. Ninguém vira estátua na borda do quadro.
- **Luz constante:** fim de tarde, céu azul-violeta com faixa quente no horizonte, atrás deles; luz suave da frente e da direita.

## Segundo a segundo

Música a 130 batidas por minuto: uma batida tem 0,46 s e um compasso, 1,85 s.

| Tempo | Quadros | O que acontece | Câmera |
|---|---|---|---|
| **Tomada 1, o chamado** | | | |
| 0 a 0,9 | 1a | **P1 e P5** andam lado a lado na rua. O terraço ao longe está apagado | recua na frente deles |
| 0,9 a 1,85 | → 1b | **1º chamado:** a coluna acende; um clarão dourado vem de trás e acende os emblemas; os dois olham para o peito e sorriem, de frente | quase para |
| 1,85 a 3,7 | → 1c | Viram e **correm** rampa acima | sobe junto e chega à laje |
| 3,7 a 4,6 | 1c | **P3 e P4** estão na laje. Lá atrás, pequenos e de costas, P1 e P5 seguem pela rampa | assenta na dupla nova |
| 4,6 a 5,5 | → 1d | **2º chamado:** clarão, emblemas acesos; os dois se agacham e saem do chão | começa a subir |
| 5,5 a 7,4 | → 1e | Os dois **voam** para o alto, à direita | sobe mais depressa que eles e chega à varanda |
| 7,4 a 8,3 | 1e | **P2 e P6** estão na varanda. Lá embaixo, pequenos, P3 e P4 sobem voando e P1 e P5 estão quase no alto da rampa | assenta na dupla nova |
| 8,3 a 9,2 | → 1f | **3º chamado:** clarão, emblemas acesos; faíscas azuis nas mãos de P2, verdes nas de P6; trocam um olhar só com os olhos | aproxima devagar |
| 9,2 a 11,1 | → 2a | As faíscas crescem, envolvem as duas e enchem o quadro: **teleporte** | entra na nuvem de faíscas |
| **Tomada 2, a chegada e as primeiras danças** | | | |
| 11,1 a 12 | 2a → | A nuvem se abre na ponta direita da fila: **P6** está no lugar dela. O rastro de faíscas azuis foge para a esquerda | sai da nuvem olhando ao longo da fila, para a esquerda |
| 12 a 12,9 | → 2b | **P5** chega num trote, para ao lado de P6 e se vira. Na outra ponta, pequenos e desfocados, P1 já parou e as faíscas azuis se fecham em P2. No alto, P3 e P4 ainda voam, dois pontinhos em volta da coluna | parada |
| 12,9 a 14,8 | → 2d | P5 e P6 entram no balanço; a música prende a respiração | parada, deriva leve |
| 14,8 a 18,5 | 2d → 2e | **Entra o grave.** P6 puxa 4 batidas, P5 puxa 4. Nas 2 últimas, P3 e P4 descem | parada; desliza nas 2 últimas batidas |
| 18,5 a 22,15 | 2e → 2f | **P3 e P4 pousam na batida**, a coluna se apaga e eles já saem dançando: P4 puxa 4, P3 puxa 4 e, na última, joga o braço para a esquerda, passando a vez | parada, deriva leve |
| **Corte limpo na batida (22,15)** | | | |
| **Tomada 3, o grupo** | | | |
| 22,15 a 24 | 3a → 3b | No meio do gesto, P2 recebe a vez e puxa 4 batidas; P1 já balança ao lado | parada, deriva leve |
| 24 a 25,85 | 3b | P1 puxa 4 batidas | parada; começa a recuar na última |
| 25,85 a 27,7 | → 3c | **Os seis no mesmo passo**, um simples para o lado, já em movimento quando entram no quadro | recua em diagonal até ver os seis |
| 27,7 a 29,1 | → 3d | Cada um termina na pose da foto | quase para |
| 29,1 a 30 | 3d | **A formação da foto**, parada. "Feito com IA" pequeno | parada |

Tempo com cada grupo no quadro: uma ou duas pessoas em destaque, 25 s; os seis juntos, 4,2 s; nuvem sem ninguém, cerca de 0,7 s.

### A chegada

P3 e P4 pousam depois de o grave entrar, e P1 e P2 chegam ao longe, desfocados: é a versão mais folgada, adotada em 2026-12-18 depois de o maestro informar o dono. A primeira versão punha quatro pessoas em destaque em 3,7 s. P3 e P4 ficam 11 s no ar; por isso aparecem como pontinhos em volta da coluna no 2b, e a coluna só se apaga quando eles pousam.

## As trocas de tomada

| | 1 → 2, aos 11,08 s | 2 → 3, aos 22,15 s |
|---|---|---|
| Como | o mesmo quadro nas duas: só faíscas, sem ninguém | **corte limpo na batida 13.1** |
| Por que ali | o teleporte cobre a tela inteira | P3 joga o braço para a esquerda e P2 continua o gesto: o movimento atravessa o corte |
| Rosto dos dois lados | nenhum | nenhum em comum: P3 e P4 antes, P2 e P1 depois |

O dono rejeitou no Natal rostos que mudam e voltam numa emenda. Aqui **ninguém em destaque está dos dois lados de uma troca**, e `conferir` recusa o plano se isso mudar. A emenda antiga, com P3 congelado, saiu: era uma estátua no primeiro quadro da tomada 3.

## Revisão com as queixas do dono no Natal

| Queixa | O que mudou aqui |
|---|---|
| Pessoa parada como estátua | Cada tomada e cada lugar novo abre no meio de um movimento: passo (1a), balanço (1c), giro para a câmera com vento (1e), sacudindo faíscas (2b), pouso (2e), onda de braço (3a). Parada só na pose final, com capa e cabelo mexendo |
| Mão ou braço sem corpo possível | Os textos dizem onde está cada mão em destaque e proíbem gente entrando pelas bordas. Nos quadros em dupla, conferir **4 mãos e 4 braços**; nos 3c e 3d, **12** |
| Rosto que muda e volta | Trocas só entre pessoas diferentes ou dentro das faíscas |
| Corte em momento ruim | Um corte só, na batida e no meio do gesto |

**Pontos que exigem mais atenção no storyboard:** mãos cruzadas do P4 (1c), mãos no corrimão (1e), mãos do P1 no cinto (3a, 3b) e os doze braços do 3c. Falta juntar o que vier da auditoria do filme de Natal.

## As seis pessoas

| | Aparência e roupa | Emblema novo, liso | Viaja | Dança | Pose na foto |
|---|---|---|---|---|---|
| **P1** | homem, barba, óculos pretos; armadura escura com cobre, cinto marrom | hexágono vazado de bronze | correndo | ombro e peito marcados, mãos no cinto | mãos na cintura |
| **P2** | mulher, cabelo chanel azul-petróleo, franja, batom vermelho; armadura azul-petróleo e preta, capa | gota azul-petróleo | teleporte, faísca azul | onda com os braços, capa balançando | mãos à frente, brilho azul |
| **P3** | homem, cabelo curto escuro; armadura azul e dourada, cinto dourado | losango dourado | voando | passinho: joelhos cruzando, braços soltos | braços ao lado, sorriso aberto |
| **P4** | homem jovem, cabelo cacheado preto; armadura roxa e preta com dourado | anel dourado | voando | pulo no lugar, braços cruzados que se abrem | braços cruzados |
| **P5** | homem, cabelo curto preto; armadura azul-escura e prata | três barras de prata | correndo | robô: travadas secas de braço | punhos fechados ao lado |
| **P6** | mulher, cabelo castanho longo, óculos pretos; armadura verde e bronze | folha de bronze | teleporte, faísca verde | balanço com a mão na cintura e estalo de dedos | mão na cintura, brilho verde |

- **Muda em relação à foto:** o raio do P1 e o traje vermelho e prata do P4, como na versão anterior, e agora **os seis emblemas**. Os outros lembravam raio, letra ou estrela de personagens conhecidos, inclusive a estrela que tínhamos posto no P1. O coldre do P1 vira bolsa de cinto: sem armas.
- **Fica:** cores das roupas (menos o P4), capa, óculos, cabelos, poses e brilho nas mãos de P2 e P6.
- P1, P2 e P6 aparecem de boca fechada na foto. Ficam assim no filme: não há referência dos dentes deles.

## Rostos: o ponto mais fraco

Só existe uma foto, de 1271x715, com um ângulo e uma expressão por pessoa. Altura medida da testa ao queixo pelo detector do Windows:

| | P1 | P2 | P3 | P4 | P5 | P6 |
|---|---|---|---|---|---|---|
| Altura (pixels) | 97 | 90 | 100 | 89 | 87 | 82 |
| Risco | médio | médio | médio | alto | alto | **o maior** |
| Por quê | barba e óculos ajudam | cabelo azul ajuda | rosto maior, dentes visíveis | cachos e dentes | poucos traços marcantes | menor rosto, óculos finos |

- **Recortes:** `cenas/cliente1/recortes/pN-rosto.png` (de 128x141 a 146x162 px), direto da foto, sem ampliar. Conferidos no PC: um rosto em cada um e ninguém ao lado. Recorte de corpo inteiro não serve: os ombros dos vizinhos aparecem.
- **Roupas:** `cenas/cliente1/roupa/pN-roupa.png`, do pescoço para baixo, da versão feita no PC. O emblema novo entra no storyboard.
- **No filme:** rosto quase de frente (até 30 graus), porque não temos perfil. Quem aparece de passagem está de costas e pequeno. Na dupla, o rosto fica com cerca de 250 px em 1080p; no grupo, de 78 a 95 px.
- **O que mais melhoraria o filme:** uma foto de frente, de perto, de cada pessoa. P6, P5 e P4 primeiro.

## Cadeia de quadros

15 quadros. O 2a é o **mesmo arquivo** no fim da tomada 1 e no começo da 2. Entre o 2f e o 3a há o corte limpo.

| Quadro | Segundo | Quem, em destaque | De passagem |
|---|---|---|---|
| 1a, 1b | 0 e 1,85 | P1, P5 | |
| 1c | 3,69 | P3, P4 | P1 e P5 de costas |
| 1d | 5,54 | P3, P4 | |
| 1e | 7,38 | P2, P6 | P3 e P4 de costas, longe |
| 1f | 9,23 | P2, P6 | |
| **2a** | 11,08 | ninguém: faíscas | |
| 2b | 12,92 | P5, P6 | P1 e P2 de costas, longe |
| 2d | 14,77 | P5, P6 | |
| 2e | 18,46 | P3, P4 | |
| 2f | 22,15 | P3, P4 | |
| 3a | 22,15 | P1, P2 | |
| 3b | 24,00 | P1, P2 | |
| 3c | 26,77 | os seis | |
| 3d | 29,08 | os seis, na pose da foto | |

Texto pronto e referências de cada um: `node scripts/cliente1.ts pedidos`. O rosto vem do recorte original e, se o dono aprovar, também do rosto-mestre (abaixo); nunca de um quadro ou clipe gerado. No 3d, os pixels originais dos rostos podem voltar por cima, alinhados, como se fez no Natal: o tamanho é quase o da foto.

**A preparar no storyboard:** `figurino/` (seis trajes com o emblema novo e a folha `grupo.png` com os seis) e `cenario/` (rua, laje, varanda, terraço e `formacao.png`, montada no PC com a foto em pé e os rostos borrados, só para lugar e altura).

## Música

`cenas/venda1/musica/funk_s9102.flac` **serve**, do segundo 0 ao fim, sem cortar nem gerar outra. Tem 32 s; a batida acaba em 29,54 s e o resto é eco. Medido: 130 BPM; calma até 7,4 s, cresce até 14,8 s e **o grave entra em 14,77 s**.

| Entrada | Segundo | Compasso e batida |
|---|---|---|
| 1º, 2º e 3º chamado | 0,92 · 4,62 · 8,31 | 1.3 · 3.3 · 5.3 |
| Corrida · voo · faíscas | 1,85 · 5,54 · 9,23 | 2.1 · 4.1 · 6.1 |
| P6 surge · P5 chega e se vira | 11,08 · 12,92 | 7.1 · 8.1 |
| **Grave: P6 puxa** · P5 puxa | **14,77** · 16,62 | 9.1 · 10.1 |
| P3 e P4 pousam e P4 puxa · P3 puxa | 18,46 · 20,31 | 11.1 · 12.1 |
| **Corte;** P2 puxa · P1 puxa | 22,15 · 24,00 | 13.1 · 14.1 |
| Os seis no mesmo passo | 25,85 | 15.1 |
| Pose final | 29,08 | 16.4 |

O modelo de vídeo **não ouve a música**. O pedido descreve o ritmo, e a montagem acerta a batida mudando um pouco a velocidade. Efeitos: pulso grave no chamado, vento, freada, pouso e faíscas, feitos no PC.

## Rosto-mestre: um retrato em alta resolução por pessoa

Ideia do dono: "talvez usar alguma IA para montar o rosto baseado na imagem (em alta resolução, mais proximo)". Vem antes do storyboard. É uma exceção controlada: só o retrato que o dono escolher vira referência, sempre **junto** com o recorte original.

| Rota (páginas da fal.ai, 2026-12-18) | Preço | Quanto inventa |
|---|---|---|
| **Restauração, CodeFormer (preferida)** | 0,0021 US$ por megapixel | parte dos pixels reais; tem ajuste de fidelidade (usamos 0,95 e, no primeiro teste, 0,7) |
| Ampliação, SeedVR2 | 0,001 US$ por megapixel | parte dos pixels reais; sem ajuste próprio para rosto |
| Reconstrução, Seedream 4.5 | 0,04 US$ por imagem | redesenha tudo; sem ajuste de fidelidade |

Descartados: Topaz (0,08 por imagem, sai do ar em 2027-01-16) e Clarity (redesenha e custa mais). Com rosto de 82 a 100 px, **toda rota inventa detalhe**; a diferença é quanto.

- **Como:** `node scripts/rostos-mestre.ts P3 codeformer codeformer70 seedvr seedream`, depois três versões de cada uma das outras, e `folha`. Vai só o recorte da pessoa.
- **Feito em 2026-12-18**, com o ok do dono na própria sessão (até 2 US$). **Gasto: 0,34 US$**, pela conta do livro; a fatura da fal.ai não foi consultada. São 19 versões, 4 do P3 e 3 das outras, mais uma descartada: o recorte do P6 era estreito demais para o SeedVR2 (mínimo de 128 px) e foi refeito. O CodeFormer entrega 4,7 megapixels, cerca de 0,01 US$ por imagem.
- **Folha:** `cenas/cliente1/para-ver/rostos-mestre.jpg`, letras A a S; a chave fica em `letras.json`, para a escolha ser às cegas.
- **Medido no PC, sem abrir as imagens:** reduzidas ao tamanho da foto, as 13 restauradas coincidem com ela (0,993 a 0,997 de 1) no mesmo enquadramento. As 6 reconstruídas mudam o enquadramento e coincidem menos: 0,97 no P5, 0,86 no P4, 0,79 no P1, 0,69 no P2, 0,65 no P3 e 0,51 no P6. Isso mede a imagem, **não a semelhança**.
- **Escolha do dono:** A, D, G, K, N, Q. São as seis do CodeFormer, a rota que menos muda a foto. Estão em `cenas/cliente1/rosto-mestre/aprovado/` e entram sempre junto do recorte original.

### Próximo passo: os seis já vestidos

`node scripts/vestidos-cliente1.ts gerar` faz uma imagem por pessoa, com roupa, terraço e luz do filme (6 x 0,04 = **0,24 US$**, até 0,75 com repetições), e `folha` monta o retrato ao lado do resultado. **Ainda não gerado.** O terraço vazio (`cenario/terraco.png`) foi feito no PC a partir da foto, então a foto do grupo não sai daqui. Este teste substitui as 12 imagens da primeira linha da tabela de custo.
- **Escolha:** por letra, pelo dono. Quem ficar sem versão boa usa só o recorte original e planos mais abertos.

## Riscos por tomada

| Tomada | Risco | Onde pode falhar | O que fazer |
|---|---|---|---|
| 1, o chamado (11 s) | alto | três lugares e três efeitos numa geração; o modelo pode cortar em vez de subir a câmera | se falhar, dividir no 1c ou no 1e, onde a câmera assenta |
| 2, a chegada (11 s) | alto | dança fora da batida; pouso de P3 e P4 com a câmera andando | se falhar, separar em dois clipes no 2e, com outro corte limpo na batida |
| 3, o grupo (8 s) | **muito alto** | seis rostos pequenos no mesmo quadro; já houve rosto deformado com três | plano final quase igual à foto; rostos originais de volta no último quadro |

## Revisão da história

Um revisor leu só uma versão anterior deste texto, sem imagens, e apontou 10 pontos. Todos corrigidos. Os graves: a câmera não tinha tempo de trocar de dupla e a ordem da dança ziguezagueava; havia ação demais e corpos sobrepostos na chegada; P5 apareceria de perfil, ângulo que não temos. Os outros: ninguém consegue olhar para a coluna atrás de si e ficar de frente; P6 sumia por 2 s; o anel no chão aparecia e sumia (foi retirado); faltava dizer o que faz quem não está na vez. A chegada mais folgada e o corte limpo vieram depois e **ainda não passaram por revisor**.

## Custo (previsão; limite do dono: 13 US$ além dos 0,34)

`node scripts/cliente1.ts`. Preços de `projetos/natal/prova-quadros.md` e do código: Seedream 0,04 e Nano Banana 2 0,08 por imagem; Kling 4 a 0,157 US$/s em 720p e 0,235 em 1080p.

| Etapa | Uma passagem | Com metade repetida |
|---|---|---|
| Rosto de teste (12 imagens) | 0,48 | 0,72 |
| Storyboard (25 imagens) | 1,16 | 1,74 |
| Primeira tomada: a 3, 8 s | 1,88 | 2,82 |
| Resto do filme: tomadas 1 e 2, 22 s | 5,17 | 7,75 |
| **Total em 1080p (recomendado)** | **8,69 US$** | **13,04 US$** |
| Total em 720p | 6,35 US$ | 9,52 US$ |

- **Por que 1080p:** o cliente reclamou de rosto borrado. No grupo, o rosto fica com 78 a 95 px em 1080p e só 52 a 63 em 720p.
- **Por que a tomada 3 primeiro:** tem dupla, grupo e pose final, ou seja, tudo o que foi rejeitado na versão anterior. Se ela não servir, param-se os outros 5,17.
- **Alternativa:** filme deitado (16:9) deixaria os seis maiores no quadro, mas enche menos a tela do celular.
- **Antes do vídeo:** o `scripts/video-pago.ts` ainda não tem o Kling 4 sem voz com quadros intermediários, mais de 10 s e 1080p. É um ajuste pequeno, a fazer quando a prova-continua soltar o arquivo.
- Livro e teto em `cenas/cliente1/` (`gastos.jsonl`, `teto.json`), fora do Git. Teto 0 = o programa recusa tudo.
