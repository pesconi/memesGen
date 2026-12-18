# Direção: a linguagem dos filmes do estúdio

Escrito em 2026-12-18. Pedido do dono: "takes minúsculos, bem feitos, bem editados com cortes secos porém respeitando continuidade, video vivo, alegre, papai noel com estilo". Vale para todo roteiro novo. Os dois conceitos que aplicam este guia estão em `projetos/natal/conceitos-piloto.md`.

Ele mandou duas referências: **R1**, um trailer de cinema com um Papai Noel de ação (primeiros 24 s), e **R2**, uma cena de herói de cinema (de 3,5 a 25 s), com outro pedido: "entender o que é um heroi foda que qualquer pessoa pagaria pra ter um frame desse com sua imagem. direção de imagem, cortes rápidos, definição alta, realismo aburdo e muita fluidez".

Delas se aproveita **só a técnica**: nenhum personagem, figurino, objeto, fala, cena, quadro ou som entra em filme ou em pedido de geração.

**Legenda:** *medido* = número tirado do arquivo; *visto* = observado quadro a quadro; *a testar* = ninguém provou ainda aqui.

## 1. Resposta curta

O nosso filme não parece novelinha porque corta pouco. Parece porque, **entre dois cortes, quase nada acontece**: câmera parada, pessoa já pronta na pose, luz igual em tudo e um buraco de silêncio entre as falas. Cortar mais depressa esse mesmo material dá a versão 1, que o dono rejeitou.

A R2 confirma: os planos dela duram em média 2,6 s, **o mesmo que os do nosso v3b**, e ninguém a acharia lenta. O que falta é imagem e acontecimento.

São seis mudanças:

1. **Cada plano começa com a ação já andando** e sai antes de ela terminar.
2. **A câmera anda** em quase todo plano.
3. **A música e o ambiente passam por cima dos cortes**, sem buraco.
4. **O quadro é escuro com um ponto de luz**, não claro por igual.
5. **O tamanho do plano muda a cada corte**: rosto, objeto, geral, mão.
6. **O filme tem pelo menos dois quadros que a pessoa penduraria na parede** (seção 4).

## 2. O que foi medido

| | Referência, 24 s | Nosso v3b, 40 s | Nosso v1 (rejeitado), 34,6 s |
|---|---|---|---|
| Planos | 18 | 15 | 20 |
| Duração média / do meio (mediana) | 1,33 / 1,08 s | 2,67 / 2,59 s | 1,73 s de média |
| Menor e maior | 0,33 e 3,26 s | 0,63 e 5,04 s | 0,6 e 3,4 s |
| Planos com deslocamento visível na imagem¹ | 14 de 18 | 4 de 15 | quase nenhum (visto) |
| Área escura da imagem² | 78 % | 25 % | não medido |
| Área muito clara² | 1 % | 16 % | não medido |
| Som de fundo, nos 10 % mais baixos | -28 dB | **-42 dB** | não medido |
| Variação de volume (LRA) | 6,8 | **13,4** | 8,9 |
| Salto do som em cima do corte (mediana) | 7 dB, igual ao resto do filme | **14 dB** | não medido |

¹ Comparação de imagens a cada 6 quadros, limite de 2 % da tela por segundo. Mistura câmera e pessoa andando; serve para comparar, não como medida de câmera. ² Brilho abaixo de 40 e acima de 180, de 255, sem as faixas pretas.

### Correções à primeira leitura do maestro

- **A conta de planos está certa, mas a média engana.** Cinco planos de 2 s ou mais ocupam metade do tempo (52 %). Os outros 13 cabem na outra metade. O ritmo é **respira, respira, dispara**; não é picado por igual.
- **Os lugares não mudam a cada corte.** Nove dos 18 planos, 53 % do tempo, são na mesma sala e na mesma poltrona. Os outros saem dela e voltam. Essa casa fixa é o que deixa o resto passear.
- **O som cai, sim, mas de propósito:** três descidas curtas, e a maior dura 1 s, logo antes da pancada. O que não existe é silêncio sem motivo.
- **A maioria dos cortes não cai em batida.** Só os da ação (15,9 e 16,2 s) vêm com pancada. Nos outros o som atravessa o corte como se ele não existisse. O nosso faz o contrário: o som muda junto com a imagem e **anuncia cada emenda**.
- **Luz:** azul da noite contra âmbar, como o maestro viu, com três quartos da tela no escuro.

### Referência, plano a plano

| # | Início | Dur. | Tamanho | Câmera e movimento | O que liga ao seguinte | Som (dB) |
|---|---|---|---|---|---|---|
| 1 | 0,00 | 2,04 | geral muito aberto, silhueta | desliza junto | gesto do personagem tem efeito no próximo | -18 |
| 2 | 2,04 | 0,50 | close, mão no rosto | parada, mão entra | causa → efeito | -15 |
| 3 | 2,54 | 3,26 | geral → médio | sobe com o elemento que se transforma | o personagem chegou: o que veio fazer? | -19 |
| 4 | 5,80 | 2,46 | detalhe por trás de grades | quase parada, algo entra no quadro | mesma ternura, outra pessoa | -22 |
| 5 | 8,26 | 0,71 | por cima do ombro | pessoa avança | **o mesmo movimento** continua | -25 |
| 6 | 8,97 | 1,04 | close, contraplano | pessoa entra no quadro | gesto termina; sai do passeio | -18 |
| 7 | 10,01 | 1,63 | pés, câmera no chão | sobe | a câmera continua subindo | -22 |
| 8 | 11,64 | 1,79 | colo e mãos | sobe e aproxima | da mão para o rosto do dono dela | -20 |
| 9 | 13,43 | 2,46 | médio → close | aproxima sem parar | olhar; o som prende e solta | -16 |
| 10 | 15,89 | 0,33 | de baixo para cima | golpe já no meio | ação → quem sofre | -16 |
| 11 | 16,22 | 0,38 | close, de cima | mão segura | → volta à ação | -14 |
| 12 | 16,60 | 0,58 | de baixo para cima | borrão de movimento | volta à sala | -12 |
| 13 | 17,18 | 1,13 | geral, por cima do ombro | quase parada | ele olha um objeto | -13 |
| 14 | 18,31 | 2,25 | objeto, inclinado | aproxima; a luz dele muda | objeto → quem olha | -16 |
| 15 | 20,56 | 0,59 | close com reflexo do objeto | pessoa se move | quem olha → objeto | -15 |
| 16 | 21,15 | 1,37 | objeto | quase parada | objeto → reação | -18 |
| 17 | 22,52 | 0,84 | close, olhos baixos | quase parada | reação → objeto | -22 |
| 18 | 23,36 | 0,64+ | objeto | quase parada | segue depois dos 24 s | -22 |

Repare em 14 a 18: são só **dois enquadramentos** que se alternam cinco vezes. Custa dois clipes e parece cinco planos.

### Nosso v3b, plano a plano

| # | Início | Dur. | Tamanho | Câmera | Ligação com o seguinte | Som (dB) |
|---|---|---|---|---|---|---|
| 1 | 0,00 | 3,92 | geral, altura dos olhos | parada | a luz acende | -37 |
| 2 | 3,92 | 1,16 | o mesmo geral | parada | olhar | -25 |
| 3 | 5,08 | 0,63 | médio, cliente | parada | olhar | -35 |
| 4 | 5,71 | 2,25 | o mesmo geral | parada | fala → reação | -27 |
| 5 | 7,96 | 1,12 | médio, cliente | parada | olhar para a mesa | -24 |
| 6 | 9,08 | 1,34 | médio com prato | leve | gesto | -33 |
| 7 | 10,42 | 2,91 | dois à mesa | parada | começa a sentar | -29 |
| 8 | 13,33 | 2,59 | dois à mesa, aberto | parada | gesto | -30 |
| 9 | 15,92 | 1,20 | médio | parada | garfo | -32 |
| 10 | 17,12 | 5,00 | dois, perto | parada | fala | -21 |
| 11 | 22,12 | 3,50 | close | parada | fala | -25 |
| 12 | 25,62 | 3,13 | dois, perto | parada | olhar para a porta | -23 |
| 13 | 28,75 | 4,17 | quatro pessoas | parada | convite | -19 |
| 14 | 32,92 | 2,04 | quatro pessoas | parada, gente anda | passagem de tempo | -30 |
| 15 | 34,96 | 5,04 | quatro à mesa | parada | fim | **-46** |

Cinco defeitos de direção, não de geração: só um close verdadeiro; nenhum detalhe de mão, pé ou objeto sozinho; a câmera nunca sobe nem desce; a lâmpada ilumina tudo por igual; e os **últimos 5 s, que deviam ser o auge, são os mais parados e quase mudos**.

## 3. O que dá continuidade num corte rápido

A versão 1 do Natal tinha planos de 1,73 s em média, quase o ritmo do trailer, e foi rejeitada por cortes "muito marcados". A diferença não é a velocidade. Continuidade é **o olho chegar ao plano novo já sabendo três coisas: para onde olhar, o que está acontecendo e onde está.** Um corte funciona quando o plano anterior entrega pelo menos duas.

| | Versão 1 | Referência |
|---|---|---|
| **Movimento** | cada plano começa parado e termina parado; a energia volta a zero a cada corte | o movimento de um plano continua no outro (5→6, 7→8) |
| **Pergunta e resposta** | retrato, depois retrato | um gesto tem efeito no plano seguinte; um olhar mostra o que foi visto |
| **Lugar** | cada pessoa num fundo só dela, desfocado; nunca se vê ombro ou objeto do outro | a sala volta sempre; ombro, mão ou reflexo do outro aparecem em primeiro plano |
| **Tamanho** | quase tudo do peito para cima: rostos parecidos, no mesmo lugar, dão um "pulo" | o tamanho muda muito a cada corte |
| **Som** | a música para aos 17 s e ficam 7 s só com fala e relógio (pelo roteiro) | uma faixa só por baixo |

**Regra do corte: todo corte traz escrita uma destas sete ligações.** Sem ligação, o corte sai do roteiro.

1. **Mesmo movimento:** sai para a direita, entra vindo da esquerda; a mão sobe num plano e chega no outro.
2. **Causa e efeito:** aperta o botão → a porta abre.
3. **Olhar e coisa olhada.**
4. **Parte e todo:** bota → corpo; mão → rosto.
5. **Forma ou cor** no mesmo ponto da tela.
6. **Cobertura:** um tecido, uma porta ou um clarão enche a tela e o plano novo nasce de trás dele.
7. **Som que chega antes** ou voz que continua por cima.

E três travas: o ponto de interesse do plano novo nasce **no mesmo terço da tela** em que o anterior terminou; a direção do movimento não inverte sem um plano neutro no meio; dois planos seguidos nunca têm o mesmo tamanho da mesma pessoa.

## 4. "Segura e explode" e o quadro de herói

### O que a segunda referência mostrou

| # | Início | Dur. | Tamanho | O que segura o olho | Movimento³ |
|---|---|---|---|---|---|
| 1 | cerca de 3,6 | 2,6 | médio, rosto | um meio sorriso; a luz pisca no rosto | 9 |
| 2 | 6,2 | 2,4 | geral, de cima | figura pequena, única luz do quadro, caindo | 9 |
| 3 | 8,6 | **5,6** | paisagem enorme | câmera lenta quase parada; a figura ocupa um vigésimo da largura | **1** |
| 4 | 14,2 | 2,0 | inteiro, câmera no chão | impacto; a luz estoura e revela o lugar | **29** |
| 5 | 16,2 | 3,7 | do peito para cima | **o rosto se ergue** e os olhos acendem | 3 |
| 6 | 19,9 | 3,3 | costas | ele pequeno, o perigo imenso à frente | 2 |
| 7 | 23,2 | 0,8 | o rosto do plano 5 | a decisão | 7 |
| 8 | 24,0 | 0,9 | inteiro | arranca na direção da câmera | 6 |
| | 24,9 | | | cortes curtos, perto de 0,5 s cada | |

³ Diferença média entre quadros a 12 por segundo. A conta do maestro está certa: 8 planos, 2,6 a 2,7 s em média, antes da explosão. O som sobe em escada, sem buraco: -24 dB na espera, -22 no rosto, **-16 na explosão**; a variação total é de só 6,5.

### O que as duas têm em comum

| | R1 | R2 |
|---|---|---|
| Curva | respira e dispara, três vezes | segura 21 s e explode uma vez |
| Duração média | 1,33 s | 2,6 s, depois perto de 0,5 |
| Área escura / muito clara | 78 % / 1 % | 41 % / 2 % |
| Luz | dentro da cena, atrás ou ao lado | dentro da cena, **saindo da própria pessoa** |
| Cores | azul e âmbar | azul e ouro velho |
| Escala | aéreo → mão | paisagem → olho |
| Som | contínuo, variação 6,8 | contínuo, variação 6,5 |
| Enquadramento que volta | a mesma sala e o mesmo rosto | o mesmo rosto, antes e depois |

**Conclusão:** a velocidade do corte é escolha de cada filme. Comum às duas é: luz com origem, fundo escuro, duas cores, saltos de escala, som que não cai, e **todo plano longo com uma coisa mudando dentro dele**. Plano longo em que nada muda é o nosso defeito.

### A curva

1. **Promessa** (10 %): uma imagem estranha ou bonita.
2. **Segura** (40 a 50 %): planos de 1,5 a 3 s, cada um maior que o anterior em escala ou em tensão.
3. **Prende** (5 %): rosto, olhos, som no mínimo.
4. **Explode** (25 %): cortes de 0,3 a 0,8 s, câmera solta.
5. **Crava** (10 a 15 %): o quadro de parede, parado, com 2 s ou mais.

Na comédia a curva se repete em ondas menores, como na R1. No filme de herói, uma vez só.

### Receita do quadro de herói

O teste é um só: **parado, sem som e sem história, a pessoa mandaria imprimir?**

| | Regra | Erro que estraga |
|---|---|---|
| **Luz** | a mais forte do quadro sai do herói ou do que ele segura; contorno claro separando-o do fundo | luz de teto por igual |
| **Cor** | duas dominantes opostas; pele sempre natural | filtro de uma cor em tudo |
| **Câmera** | na altura da cintura ou do peito, olhando levemente para cima; lente de retrato (65 a 85 mm) | altura dos olhos, lente de celular |
| **Escala** | atrás dele, algo imenso e pouco nítido | parede ou borrão sem forma |
| **Pose** | peso numa perna, ombros a três quartos, um lado avançado; algo **acabou ou está para acontecer** | de frente, braços caídos |
| **Olhar** | um pensamento só ("eu já sabia"); queixo um pouco baixo, olhos para cima; boca fechada | sorriso de foto, olhar vazio |
| **Rosto** | grande, de um quarto a um terço da altura; metade mais iluminada, os dois olhos com brilho | máscara, capacete, contraluz total |
| **Pele** | poros, barba real, marcas e assimetria dele, um pouco de suor ou fuligem | pele lisa, rosto "melhorado" |
| **Tecido** | peso, costura, desgaste, umidade; uma peça que se mexe | armadura limpa de brinquedo |
| **Ar** | três profundidades de partículas: grande desfocada na frente, média, névoa atrás | fundo limpo |
| **Nitidez** | gerar em 8 a 11 megapixels; nítido nos olhos, o resto cai | tudo nítido |

- **Sem cópia:** nada de raio saindo do corpo, martelo, escudo, capa vermelha com armadura, letra ou símbolo no peito. Também **sem armas**. Luz na mão ou no ambiente, nunca no peito.
- **Ninguém sozinho na beira de um lugar alto:** no escuro, isso pode ser lido como suicídio. Parapeito à vista ou alguém ao lado.
- **Rosto sempre das fotos originais**, com a foto de expressão certa. O quadro gerado não vira referência de rosto.
- **No vídeo:** quadro de parede pede 1080p (0,235 US$/s; 720p custa 0,157) e só um movimento: erguer o rosto, virar, avançar. O tecido e as partículas fazem o resto.

## 5. Regras práticas

### Ritmo
- Comédia e aventura de 20 a 25 s: 15 a 20 planos, média de 1,1 a 1,4 s. Filme de herói: menos planos, até 2,6 s de média, com a explosão no fim.
- Três a cinco planos de **respiro** (1,8 a 3 s): apresentação, virada e final. Os outros, de 0,5 a 1,3 s.
- **Detalhe curto, rosto longo.** Roda, mão e bota se leem em 0,5 s; uma expressão pede 1 s; uma fala, o tempo dela.
- Primeira imagem: algo estranho já acontecendo. Sem cartela, sem geral vazio.
- Antes da virada, **prender**: até 1 s de quase nada. É o único lugar do silêncio.
- O final é o segundo ponto mais alto do filme, nunca o mais calmo.

### Câmera
- Um movimento simples por plano, descrito em relação ao assunto: acompanha, aproxima, sobe, recua à frente dele.
- Pelo menos um plano no chão, um de cima, um por cima do ombro e dois detalhes por filme.
- Três camadas: algo desfocado na frente, assunto, luz ao fundo. Em tela vertical a frente ocupa a borda de baixo ou um lado.
- Plano parado só para prender a respiração ou para o rosto do cliente.

### Luz
- A luz está **dentro da cena e atrás ou ao lado** da pessoa: janela, poste, pisca-pisca, porta aberta.
- Duas cores: noite azul e âmbar. A terceira cor é do personagem.
- Metade da tela ou mais no escuro. O **rosto do cliente** é exceção: luz lateral suave, os dois olhos visíveis. Escuro demais, ninguém o reconhece no celular.
- A luz muda dentro do plano sempre que der: passa, acende, pisca.

### Atuação
- Ninguém posa. Cada plano tem **um verbo e um obstáculo**: "tenta segurar a caixa, que pula".
- Ordem de uma reação viva: olhos, depois sobrancelha, depois cabeça.
- Cortar no pico da reação, não quando ela acaba.
- Fala com no máximo 5 palavras, dita fazendo outra coisa. Graça dita a sério.
- Voz por cima da imagem vale mais que boca falando: liga planos, dá ritmo e não exige sincronia.

### Som
- Uma faixa contínua do primeiro ao último quadro, com ambiente por baixo. Nos 10 % mais baixos, **acima de -30 dB**, fora a pausa planejada.
- O som do plano seguinte entra de 3 a 6 quadros **antes** da imagem quando o corte é de surpresa.
- Pancada só em ação que se vê. Continua valendo: efeito com nota musical soa como instrumento e não entra.
- Volume final de -14 LUFS e variação (LRA) de até 8.
- Conferir **sem som** (entende-se?) e **só o som** (dá vontade de ver?).

### Continuidade
- Uma casa fixa por filme, com planta, e uma direção de viagem.
- Uma peça de cor forte atravessa todos os planos. No Papai Noel, o cachecol.
- Plantar e colher: o que aparece cedo volta no fim com outro sentido.

## 6. Como pedir atuação viva ao Kling 4

**Receita do pedido**, uma frase para cada parte: o que **já está** fazendo + o que interrompe + para onde vão os olhos + a micro-reação + a câmera + o que não muda. Em inglês, curto, sem adjetivo de humor ("happy", "magical"), que vira pose e sorriso parado.

| Queremos | Pedido |
|---|---|
| Começo em movimento | *Already mid-stride at the first frame, he is wrestling a large box that keeps jolting.* |
| Gesto interrompido | *His hand reaches for the cookie and stops halfway.* |
| Olhar antes do corpo | *Only his eyes move first, to the lower left; a beat later his head follows.* |
| Micro-reação | *One eyebrow lifts, he presses his lips, holding back a laugh, and breathes out through the nose.* |
| Câmera | *Handheld camera tracks backward in front of him at chest height; street lights sweep across his face.* |
| Peso | *The box is heavy: his knees bend, his shoulders drop when it lands.* |

- O quadro inicial manda mais que o texto (medido na auditoria). Então ele já nasce **no meio do gesto**, com peso fora do eixo, borda cortada e objeto na frente. Quadro de retrato dá filme de retrato.
- Gerar de 3 a 4 s e usar **o miolo**. O começo costuma arrancar devagar e o fim, assentar.
- **Dois planos de um clipe:** dois momentos separados por pelo menos 1 s, com outro plano no meio. Recorte mais fechado do mesmo instante, até 1,3 vez, só em objeto ou no Papai Noel.
- Não acelerar mais de 1,15 vez. Velocidade se pede na ação.

**Vários planos num clipe só (a testar).** A documentação pública da fal.ai, lida em 2026-12-18, mostra o campo `multi_prompt`: uma lista de planos, cada um com texto de até 512 letras e duração a partir de **1 s**; o clipe inteiro continua com 3 s no mínimo. Três planos de 1 s sairiam por 0,47 US$ em vez de 1,41. Ninguém testou aqui se ele corta limpo e mantém o personagem. Enquanto não houver teste, nenhuma conta nossa depende disso.

**O que ele não faz bem**

| Limite | De onde sabemos | O que fazer |
|---|---|---|
| Corta sozinho quando a câmera muda muito ou alguém troca de lugar | medido, 4 dos 6 clipes da segunda versão do Natal | uma câmera por clipe; o corte é nosso |
| Pula ação quando há mais de uma | medido | um verbo por clipe |
| Redesenha rosto pequeno | medido | rosto de cliente com 250 px ou mais, do peito para cima |
| Faz objeto surgir ou sumir na mão | medido, garfo | cortar para o detalhe antes |
| Gente some atrás de gente | medido | no máximo duas pessoas com ação |
| Não ouve música | anotado no filme de dança | a batida é da montagem |
| Dedo tocando botão, laço ou corda | esperado | detalhe de 0,5 s; plano B com imagem parada e movimento da montagem |
| Escrita na cena | esperado | escrita curta no quadro inicial, câmera lenta; ou na montagem |

## 7. O Papai Noel do estúdio

Todo filme usa **o mesmo**. É ele que a pessoa reconhece como nosso.

- **Quem é:** um entregador muito bom no que faz, orgulhoso e um pouco vaidoso. Fala pouco e sério; a graça é ele não achar graça. Ágil, dança bem, tem coração mole e disfarça.
- **Corpo:** cerca de 65 anos, ombros largos, postura reta. Barba prateada cheia e aparada; **bigode de pontas viradas para cima**.
- **Roupa:** casaco vermelho-escuro de lã até o meio da canela, **gola alta levantada**, sem pele branca; forro de **chita florida**, que só aparece quando ele gira. Gorro vermelho curto, dobrado para o lado, sem pompom. Botas cor de caramelo. Sem cinto de fivela, sem barriga postiça.
- **Marca:** **cachecol mostarda, largo, liso e comprido**, com franja.
- **Silhueta:** gola alta em V, gorro tombado e a ponta do cachecol voando para trás. Lê-se em preto, pequeno, de costas.
- **Gesto:** **joga o cachecol por cima do ombro** antes de agir. Diz "agora vai" sem fala. E serve à montagem: o tecido cobre a lente e o corte passa por trás dele.
- **Voz:** a mesma dos filmes anteriores, criada de fala sintética, mais seca.
- **Para não virar cópia:** nada de casaco de couro, tatuagem, armas, gorro branco, lista de bonzinhos, poltrona de contador de história ou chegada em fumaça. Cachecol sempre de uma cor só, nunca listrado.

O desenho precisa do ok do dono antes de qualquer vídeo. Ele substitui o Papai Noel do v3b.

## 8. Conferência de direção

Soma-se à lista da parte 5 de `docs/fabrica.md`.

**No roteiro**
- [ ] A ideia cabe numa frase, e quem ouve quer saber o fim.
- [ ] Os 2 primeiros segundos já têm movimento e pergunta.
- [ ] Todo corte tem uma das sete ligações.
- [ ] Cada plano tem um verbo; a palavra "olha" não é o verbo de dois seguidos.
- [ ] Tirando um plano, falta alguma coisa. Se não falta, ele sai.

**No filme pronto**
- [ ] Média e curva do tipo escolhido; nenhum plano longo sem algo mudando dentro.
- [ ] Pelo menos 2 quadros de parede, um deles com o cliente, aprovados parados antes do vídeo.
- [ ] Deslocamento visível em três de cada quatro planos.
- [ ] Som de fundo acima de -30 dB, variação até 8, nenhum buraco sem motivo.
- [ ] Metade da tela no escuro, em média, com os olhos do cliente visíveis.
- [ ] Visto uma vez, sem som, no celular, por alguém de fora: sabe contar a história.

## 9. Como foi medido

Cortes pelo detector de cena do ffmpeg, conferidos a 6 quadros por segundo; volume pelo `ebur128`; som por janelas de 25 ms. Tudo no PC, sem envio. As falas das referências não foram transcritas, e ninguém desta sessão ouviu os arquivos: o que se diz do som vem das medidas. Quadros e áudios ficaram só em pasta temporária.
