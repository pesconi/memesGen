# Auditoria do vídeo-prova de Natal, versão 2

Feita em 2026-12-18 sobre `cenas/prova/para-ver/video-prova-v2-1080x1920.mp4` (45 s, commit 23ad17b). Sem gasto e sem geração. O filme entregue não foi alterado. Quadros, medidas e provas ficam em `cenas/prova/auditoria/`, fora do Git.

## Como foi feita

- O filme inteiro a 2 quadros por segundo (90 quadros) e, em cada emenda e trecho suspeito, de 8 a 24 quadros por segundo.
- Os 14 quadros-chave enviados ao modelo (`cenas/prova/v4/envio/`), os clipes originais e a linha do tempo de `scripts/montagem-filme.ts`.
- Medida de salto de imagem entre quadros vizinhos (o `scene` do ffmpeg, de 0 a 1). Movimento normal fica abaixo de 0,03; um corte fica acima de 0,15.
- As listas de defeitos anteriores não foram usadas como ponto de partida.

## Resposta curta

Os quatro problemas que o dono viu existem, e nenhum é acidente do modelo de vídeo.

1. **A mão solta já estava nos quadros-chave** 1b, 1c e 1d, aprovados antes do vídeo.
2. **O Papai Noel está no mesmo lugar nos cinco quadros-chave da tomada 1.** O modelo obedeceu aos quadros, e não ao texto que pedia para ele entrar.
3. **Os rostos mudam porque o filme passa por três "mundos" de quadros diferentes** e a montagem cobriu os cortes do modelo com deformação entre imagens. O rosto do cliente fica pequeno na tomada 2, o modelo o redesenha, e ele só volta ao rosto das fotos aos 25,7 s.
4. **A continuidade falhou por método.** O plano-sequência obrigatório fez pedir ao modelo o que ele não faz (mudar muito a câmera ou trocar alguém de lugar sem cortar) e depois esconder o corte dele com truque. Um corte limpo, no olhar ou no gesto, resolve melhor. Isso está provado com o material que já existe.

## 1. Defeitos, com o segundo exato

Gravidade: **A** = qualquer pessoa vê na primeira vez; **B** = vê quem olha duas vezes; **C** = detalhe.

| # | Segundo | O que se vê | Grav. | Causa | Prova |
|---|---|---|---|---|---|
| 1 | 0 a 3,3 | O Papai Noel já está no balcão no primeiro quadro e não sai do lugar; só levanta um joelho | A | quadros-chave | 0a, 1a, 1b, 1c e 1d o mostram no mesmo ponto da cozinha |
| 2 | 1,5 a 3,3 | O cliente aparece no escuro, olhando e meio sorrindo, antes de acender a luz. Não há flagrante | B | quadro-chave e montagem | o 1b pedia susto e saiu um meio sorriso; a montagem só escurece a cabeça |
| 3 | 3,4 a 8,5 | Mão no interruptor, na borda esquerda, atrás da nuca dele, sem braço possível | A | quadro-chave | a mão está no 1b, 1c e 1d (ver seção 2) |
| 4 | 7,3 a 9,9 | Ele ri com os dentes à mostra, e o rosto engorda | B | quadro-chave | o 1d já tem os dentes à mostra |
| 5 | 10,3 a 11,9 | O Papai Noel tira o saco, que some, e mergulha o rosto nas travessas do balcão, longe do bilhete | A | pedido impossível | 5 ações em 2,5 s entre dois quadros de mundos diferentes |
| 6 | 11,9 a 12,5 | A cozinha se deforma: o bilhete aparece duplicado ("Paraoo"), a tigela e as cadeiras somem, as travessas trocam de lugar, e a roupa do Papai Noel muda de terno com cinto para casaco de tricô | A | quadros-chave e montagem | salto de 0,17 no clipe (2,42 s); a montagem pôs 10 quadros de deformação por cima |
| 7 | 13,6 a 15,4 | Prato, garfo e bilhete deslizam pela mesa; o cliente, que saiu andando 4 s antes, surge sentado | B | quadros-chave e montagem | ponte 2a a 1,7 vez a velocidade, entre o 2a e o 2b, que têm mesas diferentes |
| 8 | 17,8 a 18,7 | **Os dois mudam de rosto:** o cliente fecha os olhos e vira outro homem, o gorro ganha pompom, a cozinha entorta, e a câmera pula de cima do ombro para a frente | A | modelo e montagem | corte do modelo em 7,58 s da tomada 2 (0,40), coberto por 14 quadros da ponte 2b e 8 de deformação |
| 9 | 18,0 a 18,6 | O Papai Noel põe os dedos na comida; o garfo some do guardanapo e aparece na mão dele | B | modelo | está no clipe original |
| 10 | 18,7 a 25,7 | O cliente tem um rosto mais redondo, de traços miúdos, diferente do das fotos | A | rosto pequeno no quadro | estimado nos recortes: cerca de 110 a 170 px de altura em 720p na tomada 2 e cerca de 300 na tomada 3 |
| 11 | 25,3 a 25,8 | **O rosto "retorna":** em meio segundo vira o rosto das fotos, e a comida do prato muda junto | A | quadro intermediário | a tomada 3 passa pelo 3b em 5,25 s: salto de 0,025, cinco vezes o resto do clipe |
| 12 | 23,8 | O garfo some da mão dele; o prato não diminui | C | modelo | |
| 13 | 32,4 a 34,5 | Giro rápido até a porta: o filtro, o balcão e o bilhete trocam de lugar, e o prato pula na emenda | B | quadros-chave | 3c e 4b têm câmeras a cerca de 90 graus uma da outra |
| 14 | 39,0 a 39,9 | Márcia some de trás de Dona Lurdes e reaparece | B | modelo | ponte 4b |
| 15 | 39,0 a 41,0 | Uma travessa grande e mais três pratos servidos aparecem na mesa sem ninguém servir | B | quadro-chave | o 4d tem 4 pratos servidos; o 4b e o 4c, um |
| 16 | 40,5 a 40,9 | O Papai Noel fica borrado e duplicado, a mesa escorrega, e aparece uma borda reta no meio do quadro | A | montagem | deformação `uniao4` sobre o corte da ponte 4b (0,32) |
| 17 | 43,0 | As duas passam de pé a sentadas num salto, no mesmo enquadramento | A | montagem | emenda da ponte 4b com o fim da tomada 4 |
| 18 | filme inteiro | Dois Papais Noéis: terno liso, cinto e saco até 10 s; casaco de tricô com botões depois; gorro com e sem pompom | B | quadros-chave | 0a a 1d contra 2a em diante |

O dono citou os defeitos 1, 3, 8 a 11 e a falta de continuidade. A lista da décima rodada não tinha os defeitos 2, 5, 9, 10, 11, 14 e 17, e dizia que a tomada 3 tinha "rosto estável". A conferência foi feita por amostra de quadros, e a mão foi tratada só de 7,2 s em diante.

## 2. As quatro queixas, uma a uma

### A mão que liga o interruptor

- **Desde quando:** desde o quadro-chave 1b. Ela está na borda esquerda, na altura da orelha, no 1b, no 1c e no 1d.
- **Algum braço explica?** No 1b, com boa vontade: o corpo está de frente e o braço direito poderia subir dobrado por trás do ombro. No 1c ele está de perfil, com o braço direito visível e caído, então a mão atrás da nuca só poderia ser do esquerdo, passando por trás da cabeça. No 1d ele já andou para a mesa e a mão continua no interruptor. **É uma terceira mão.**
- **Por que nasceu:** o texto pedia "uma mão no interruptor, na parede da borda esquerda" com ele virado para a direita. O interruptor ficou atrás dele, e o braço, fora do quadro. A encenação estava errada antes de qualquer imagem.
- **O que a montagem fez:** a aproximação que tira a mão só começa em 7,2 s. De 3,4 a 7,2 s ela fica à vista.

### O Papai Noel parado

- **O que foi pedido:** o texto da tomada 1 diz que ele "entra pela borda direita na ponta dos pés" e "segue para a esquerda". O 0a deveria mostrá-lo entrando, com metade do corpo fora do quadro.
- **O que foi enviado:** os quadros tinham a câmera parada, e o deslize foi imitado com um recorte que abre de 1,75 até 1. No recorte do 0a ele já está inteiro no quadro, no balcão. No 1a está no mesmo ponto, e também no 1b, no 1c e no 1d.
- **O que saiu:** o modelo ignorou o 0a, abriu no 1a e o manteve onde os quadros mandavam. Quando texto e quadros discordam, vale o quadro.
- **Conclusão:** a entrada nunca foi desenhada. Existe uma cozinha vazia com a mesma câmera (`cenas/prova/v4/cozinha.png`), que nunca foi usada como primeiro quadro.

### Os rostos que mudam e voltam

São três causas, em três momentos:

| Momento | Causa | Como se sabe |
|---|---|---|
| 17,8 a 18,7 s | a fusão: a montagem liga dois lados de um corte do modelo com um pedaço da ponte 2b e uma deformação | na tomada 2 original o corte é seco em 7,58 s; a deformação mistura dois rostos e duas câmeras |
| 18,7 a 25,7 s | o próprio clipe: rosto pequeno, que o modelo redesenha do jeito dele | os quadros-chave 2b, 2c, 3a e 3b, lado a lado, são a mesma pessoa; no filme, não |
| 25,3 a 25,8 s | a troca de referência: a tomada 3 passa pelo quadro 3b, feito das fotos, e o rosto é puxado de volta | salto medido em 5,25 s do clipe, junto com a mudança da comida |

A ponte 2b também foi gerada a partir de quadros tirados do vídeo, com o rosto pequeno e em 720p. Isso quebra a regra "rosto sempre das fotos".

### A continuidade

O modelo cortou sozinho todas as vezes em que os quadros vizinhos pediam câmera muito diferente ou alguém trocando de lugar:

| Clipe | Maior salto | Onde |
|---|---|---|
| Tomada 1 | 0,03 | nenhum corte |
| Tomada 2 | **0,54, 0,40 e 0,17** | 4,5 s, 7,58 s e 2,42 s |
| Tomada 3 | 0,025 | só a passagem pelo 3b |
| Tomada 4 | **0,32** | 7,17 s |
| Ponte 2b | **0,32** | 0,58 s |
| Ponte 4b | **0,32** | 2,42 s |

As tomadas 1 e 3, com a mesma câmera do começo ao fim, não cortam. As outras cortam sempre. Pagar uma ponte para cobrir o corte não adiantou: duas das três pontes cortaram de novo.

## 3. Onde o método está errado

1. **Plano-sequência obrigatório.** Foi a resposta ao "muitos cortes" da primeira versão, mas o problema ali era corte sem motivo, e não corte. A regra nova proibiu o corte bom e levou a esconder o corte do modelo com deformação, que é o que o dono descreve como "mudam de rosto de forma estranha".
2. **Quadros-chave de mundos diferentes.** Há três conjuntos: 0a a 1d (cozinha aberta, um Papai Noel, mesa com travessas), 2a a 3c (outro Papai Noel, mesa quase vazia, câmeras a 60 ou 90 graus umas das outras) e 4b a 4d (outra câmera, 4 pratos). Nenhum modelo liga isso sem cortar.
3. **Câmera imitada por recorte.** Recortar um quadro de câmera parada não cria movimento no mundo. Foi isso que prendeu o Papai Noel no lugar.
4. **Quadros intermediários.** O modelo decide quando passa por eles e pode ignorar um (o 0a). Cada um é um ponto em que rosto e objetos são puxados para outra imagem (o 3b). Servem quando são quase iguais aos vizinhos, e aí são desnecessários.
5. **Ações demais por tomada.** Tomada 1: entrar, pousar o presente, andar, ser flagrado, pular, falar, rir e olhar a mesa, em 11 s. Tomada 2: sair, tirar o saco, ler, falar, sentar, pegar o garfo e levar à boca, em 11 s. O modelo faz bem **uma** ação por clipe.
6. **Emendas no meio do movimento** de câmera (10,0 s, 13,6 s, 32,4 s) e pontes aceleradas até 1,7 vez para caber no tempo.
7. **Duração fixada antes do material.** Os 45 s foram decididos no roteiro. Cinco trechos foram acelerados e um esticado para fechar a conta.
8. **Rosto pequeno em plano de dois.** A regra "rosto grande no quadro" valeu para a tomada 3 e foi abandonada na 2.
9. **Ponte gerada de quadro de vídeo.** Tira o rosto das fotos originais da cadeia.
10. **Conferência por amostra, feita por quem montou.** A mão estava em três quadros aprovados, e dois defeitos graves passaram pelo maestro. Faltava uma lista objetiva antes de mostrar (seção 7).
11. **Decisões do maestro que eu teria barrado:** liberar as tomadas 2 e 4 depois de ver que o 0a foi ignorado na tomada 1; aceitar "defeitos que ficam" numa lista em vez de parar; pagar 2,67 US$ de pontes quando o corte limpo era grátis.

## 4. Plano de cortes para o filme inteiro

A história do dono não muda. Regra: **cortar sempre que a câmera precisa mudar muito ou alguém precisa mudar de lugar**, e pôr o corte onde o olho já está ocupado.

| # | Tempo | Uma ação | Quem | Começa em → termina em | Como o corte de saída se justifica | O modelo consegue? |
|---|---|---|---|---|---|---|
| 1 | 0 a 5 | O Papai Noel entra na ponta dos pés e pousa o presente | só ele | cozinha vazia no escuro → 1a | **escuro antes da luz:** o clique corta | sim: uma pessoa andando, câmera parada. **Clipe novo** |
| 2 | 5 a 9 | Luz acesa: flagrante, pulo, "Ho… ho… ho…?", risadinha de boca fechada | os dois | tomada 1, de 3,9 a 7,3 s | **corte no olhar:** ele olha para a mesa | já existe |
| 3 | 9 a 10,5 | O prato e o bilhete; o Papai Noel se inclina e lê | prato e ele | tomada 2, de 2,6 a 4,1 s | **objeto em primeiro plano** → volta aos dois | já existe |
| 4 | 10,5 a 13 | "Pra mim?", mão no peito; o cliente faz que sim | os dois | tomada 2, de 4,7 a 7,2 s | **corte no gesto:** ele começa a se abaixar | já existe |
| 5 | 13 a 15,5 | Já sentado, leva a garfada à boca | os dois | tomada 2, de 8,3 a 11 s | o gesto continua na tomada seguinte | já existe |
| 6 | 15,5 a 27 | Come, "Hmm… que delícia!", a confissão | os dois, perto | tomada 3 inteira | **som que puxa a cena:** a porta range | já existe |
| 7 | 27 a 31 | A família na porta; "Senta aí…" | os quatro | tomada 4, de 0 a 4,2 s | corte no braço que baixa | já existe |
| 8 | 31 a 33 | As duas entram | os quatro | ponte 4b, de 0 a 2,3 s | corte para a ponta da mesa | já existe |
| 9 | 33 a 38 | Todos à mesa; cartão | os quatro | ponte 4b e fim da tomada 4 | fim | já existe, com uma fusão curta |

Sem aceleração e sem deformação. O filme fica com cerca de 38 a 40 s; se o dono fizer questão dos 45 s, o tempo volta no plano 1 e no cartão.

## 5. Prova sem custo (já feita)

Arquivos em `cenas/prova/auditoria/`, sem som e sem legenda. Programas: `provas.sh` e `filme-cortes.sh`, na mesma pasta.

| Arquivo | O que prova | Resultado |
|---|---|---|
| `prova-filme-so-cortes.mp4` (36,7 s) | o filme inteiro remontado com os cortes da seção 4, menos o plano 1, que ainda abre como hoje | nenhuma deformação; os saltos que restam são os 8 cortes escolhidos |
| `prova-mao-fora.mp4` | janela de 1,09 encostada à direita na tomada 1 inteira | a mão não aparece em nenhum quadro conferido (um a cada meio segundo) |
| `prova-corte-prato.mp4` | corte no olhar, dos dois para o prato | some o mergulho no balcão e a cozinha que se deforma |
| `prova-corte-garfo.mp4` | corte no gesto, de pé para sentado com o garfo | some a troca de rosto de 17,8 a 18,7 s |
| `prova-corte-familia.mp4` | corte seco e fusão curta no fim | some o Papai Noel borrado |

**O que a prova não resolve:** o Papai Noel parado no começo (o plano 1 precisa de um clipe novo); os dois figurinos do Papai Noel, que agora mudam num corte, e não mais numa deformação; o rosto mais redondo do cliente dos 13 aos 19 s da prova. A troca de rosto dentro da tomada 3 foi coberta com um plano fechado do Papai Noel de 1,7 s, que precisa de ajuste fino de enquadramento.

**Estas provas são para o dono ver antes de decidir.** Eu olhei os quadros, mas ritmo de corte se julga com o filme rodando.

## 6. Duas propostas

Preços registrados: Kling 4 a 0,157 US$/s; imagem de 0,04 (Seedream 4.5) a 0,08 (Nano Banana 2). O livro está em 26,58 de 28,09 US$ liberados: **restam 1,51**. Os valores são estimativas pelo preço publicado.

### Proposta A: a mais barata que resolve as quatro queixas

| Item | Como | US$ | Risco | Critério de aprovação |
|---|---|---|---|---|
| Mão | janela de 1,09 na tomada 1 (montagem) | 0 | baixo | nenhum quadro de 3,4 a 9 s mostra mão na borda esquerda |
| Papai Noel entra | **um clipe novo de 5 s:** cozinha vazia → 1a, câmera parada, só ele | 0,79 | médio: passo na ponta dos pés | ele começa fora do quadro, dá pelo menos dois passos visíveis e pousa o presente; nenhum salto acima de 0,05 |
| Rostos que mudam | cortes limpos no lugar das três deformações e plano fechado na troca da tomada 3 (montagem) | 0 | baixo | nenhuma deformação no filme; nenhum rosto muda dentro de um plano |
| Continuidade | os 9 planos da seção 4, com som e legendas refeitos em `scripts/montagem-filme.ts` | 0 | baixo | todo salto acima de 0,10 coincide com um corte planejado |
| **Total** | | **0,79** | | cabe no que resta; uma repetição do clipe passaria 0,07 do liberado |

Ficam: dois figurinos do Papai Noel, o rosto mais redondo do cliente nos planos 4 e 5, os pratos que aparecem no fim e Márcia sumindo por um segundo.

### Proposta B: a melhor possível

Tudo da A, e mais:

| Item | Como | US$ | Risco | Critério de aprovação |
|---|---|---|---|---|
| Um só Papai Noel | refazer 0a e 1a com o Papai Noel do 2a em diante (2 imagens) | 0,16 | baixo | figurino igual nas folhas lado a lado |
| Flagrante sem mão e sem dentes | refazer 1b, 1c e 1d: braço inteiro no quadro ou sem interruptor à vista, susto de verdade, boca fechada (3 imagens); clipe de 7 s | 0,12 + 1,10 | médio | duas mãos e dois braços por pessoa em todos os quadros; nenhum dente do cliente |
| Sentar e pegar o garfo | 2 quadros com a câmera do 2c e o rosto das fotos, maior no quadro; clipe de 5 s | 0,08 + 0,79 | médio | o garfo sai do guardanapo e vai à mão sem sumir; rosto com 250 px ou mais em 720p |
| Rosto estável na confissão | refazer o 3a com a mesma semente do 3b; clipe de 5 s para o começo da tomada 3 | 0,04 + 0,79 | baixo | nenhum salto acima de 0,015 no rosto; mesma comida no prato |
| Final à mesa | clipe de 5 s que começa e termina no 4d | 0,79 | alto: quatro rostos | ninguém olha para a câmera; mesma contagem de pratos do começo ao fim |
| **Total com a A** | 27 s de vídeo e 7 imagens | **4,66** | | |
| Com metade repetida | | **cerca de 7,00** | | |

A B precisa de liberação nova: faltam de 3,15 a 5,50 US$ além do que resta.

### Recomendação

**A primeiro.** Custa 0,79, usa o que já foi pago e responde às quatro queixas. O dono vê o resultado e decide, plano a plano, o que da B vale a pena. Se a A for aprovada, a B deixa de ser conserto e vira acabamento.

## 7. O que o dono precisa decidir

1. **Corte limpo é aceito?** O filme deixa de ser plano-sequência e passa a ter 8 cortes escolhidos. A prova `prova-filme-so-cortes.mp4` mostra como fica.
2. **Proposta A (0,79 US$) ou B (4,66 a 7,00 US$)?**
3. **O filme pode ter de 38 a 40 s,** ou os 45 s são obrigatórios?

## 8. Para o filme de dança do cliente 1

Li só `projetos/cliente1-danca/roteiro.md`. O que eu mudaria:

1. **A tomada 1 é o erro do Natal repetido:** três lugares, três efeitos e a câmera subindo, numa geração de 11 s com 5 quadros intermediários. Aqui o modelo cortou em toda mudança grande de câmera. Fazer três clipes de cerca de 3,7 s, um por dupla, com corte no clarão de cada chamado, que cobre a tela e cai na batida.
2. **Tirar os quadros intermediários.** Cada clipe só com primeiro e último quadro, e uma ação.
3. **A tomada 2 tem chegada, virada, balanço, duas danças, pouso e mais duas danças.** Dividir no 2e, como o próprio roteiro prevê para o caso de falha, e já planejar assim.
4. **Nada de pessoas "de passagem" ao fundo** (P1 e P5 pequenos na rampa, pontinhos voando). São rostos e corpos pequenos que o modelo redesenha, e somem ou reaparecem, como Márcia aqui.
5. **Rosto de 78 a 95 px no grupo é menos do que o tamanho em que o rosto do cliente se desfez no Natal** (110 a 170 px). Os seis juntos só no último segundo, quase parados, com os rostos originais de volta por cima.
6. **Câmera de verdade em cada quadro.** Não imitar movimento com recorte de um quadro parado.
7. **Um figurino e um cenário por pessoa e por lugar,** gerados uma vez e usados como referência em todos os quadros.
8. **Contar mãos e braços em todo quadro-chave,** e não só nos quatro pontos marcados. A mão do Natal passou por três quadros aprovados.
9. **Duração fechada depois dos clipes.** A batida ajusta a montagem; não acelerar acima de 1,15 vez.
10. **Antes de mostrar ao dono, rodar a lista de conferência** de `docs/fabrica.md`, parte 5.
