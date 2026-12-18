# Cliente 1: "O chamado" (dança, cerca de 30 s)

Escrito em 2026-12-18. Terceira versão: a história é a mesma, **aprovada pelo dono** ("Aprovo a história"); a forma de filmar mudou depois da auditoria do Natal (`projetos/natal/auditoria-v2.md`, seção 8). Textos em `quadros.json`; conferência e custo em `node scripts/cliente1.ts`.

**Dinheiro:** 0,34 US$ gastos nos retratos. O dono liberou depois **até 13 US$** ("Pode, até US$ 13", ao maestro) para teste dos rostos, storyboard e filme. Nenhum vídeo antes de ele aprovar o storyboard.

## Pedido (palavras do dono)

> "cada um deles recebe um chamado, saem voando/correndo/teleportando para o local indicado na foto, todos chegando lá começam a dançar funk, cada um no seu proprio estilo"

> "o vídeo nao precisa de 1 min, pode ser apenas 30 segundos bem feitos, sem erro de continuidade"

Seis adultos autorizados, aqui P1 a P6, da esquerda para a direita na foto. Ninguém fala.

## A história

Fim de tarde na cidade. Num terraço vazio acende uma **coluna de luz dourada**: é o chamado. O clarão chega a uma dupla de cada vez, acende os emblemas e elas partem: uma correndo, uma voando, uma sumindo em faíscas. No terraço, cada um chega já dançando, no seu estilo, com o emblema ainda aceso. No fim os seis erguem o punho, baixam juntos e param na pose da foto.

## Plano a plano

Música a 130 batidas por minuto: uma batida tem 0,46 s e um compasso, 1,85 s. Todo corte cai numa batida. Câmera parada em todos, na altura do peito.

| Plano | Tempo | Uma ação | Começa em → termina em | Por que o corte de saída funciona |
|---|---|---|---|---|
| **A** | 0 a 2,8 | O terraço vazio; a coluna acende aos 0,9 s e cresce. **Feito no PC, sem custo** | terraço → clarão | o **clarão** cobre a tela, na batida |
| **B** | 2,8 a 6,5 | 1º chamado: **P1 e P5**, de emblema aceso, correm para a câmera e saem pela direita | B1 → fim livre | **clarão** do 2º chamado, vindo da direita, por onde eles saíram |
| **C** | 6,5 a 10,2 | 2º chamado: **P3 e P4** decolam e saem por cima | C1 → fim livre | **clarão** do 3º chamado, vindo do alto, por onde eles saíram |
| **D** | 10,2 a 13,8 | 3º chamado: as **faíscas** envolvem **P2 e P6** até encher a tela | D1 → só faíscas | **faíscas** postas no PC cobrem o corte dos dois lados |
| **E** | 13,8 a 18,5 | As faíscas se abrem e **P6** já dança sozinha. **Entra o grave** (14,8). **P5** entra correndo, no passo, e dançam juntos | E1 → E2 | os dois erguem a mão e **olham para cima** |
| **F** | 18,5 a 23,1 | **P3 e P4** descem do alto, pousam na batida e já saem dançando | F1 → F2 | P3 **aponta para a esquerda**, para onde o fundo anda |
| **G** | 23,1 a 27,7 | Um estouro de faíscas azuis e **P2** já está no meio de uma onda de braços. **P1** entra correndo, no passo, e dançam juntos | G1 → G2 | os dois **erguem o punho direito** na batida |
| **H** | 27,7 a 30,2 | **Os seis** baixam o punho juntos e param na pose da foto. "Feito com IA" pequeno | H1 → H2 | fim, com a última batida em 29,1 |

- **Não vira corte picado:** são 7 cortes em 30 s, de 2,5 a 4,6 s por plano, todos com motivo. O programa recusa plano abaixo de 2,5 s, corte sem motivo escrito e corte fora da batida.
- **Ninguém atravessa um corte:** quem está em destaque num plano não está no seguinte, menos P1 e P2 de G para H, quando o enquadramento abre muito, e P6 de D para E, escondida nas faíscas.
- **Uma vaga nova da fila em cada plano:** E mostra a ponta direita do terraço, F o centro, G a ponta esquerda. O fundo anda junto, e ninguém parece ocupar o lugar do outro.
- **Quem partiu é quem chega:** as duplas mudam entre a partida e a chegada. A marca da viagem liga uma coisa à outra: P5 e P1 entram correndo, P3 e P4 descem do alto, P6 sai de faíscas verdes e P2 de azuis.
- **A e H têm menos de 3 s** (2,8 e 2,5): são o terraço vazio e a pose, sem ação que precise de mais.
- **A duração fecha depois dos clipes,** entre 28 e 31 s. A montagem acerta a batida; nada passa de 1,15 vez.
- **Direção:** quem corre sai pela direita e entra no terraço pela esquerda; quem voa sai por cima e chega de cima.
- **Luz constante:** fim de tarde, céu azul-violeta com faixa quente no horizonte, luz suave da frente e da direita. O clarão do chamado é posto na montagem.

### Os seis juntos: duas metades

O plano H é gerado em **duas metades do mesmo terraço**, P1 a P3 e P4 a P6, com câmera parada, e juntado no PC no vão entre P3 e P4. Cada rosto é gerado com o dobro do tamanho. Lado a lado, as metades ocupam meia altura da tela; o PC completa com o céu e o piso do mesmo terraço e com a **coluna dourada atrás da fila**. Se os punhos não baixarem no mesmo instante, uma metade é deslocada no tempo. Custa 0,71 US$ a mais do que gerar os seis de uma vez. Nos últimos quadros, os rostos originais voltam por cima. A pose parada dura cerca de 1 s.

**Se as metades não casarem:** a imagem final, parada, com faíscas, luz e uma aproximação leve feitas no PC. Custo zero.

## O que mudou em relação à versão anterior

| Antes | Agora | Por quê |
|---|---|---|
| Uma tomada de 11 s subindo da rua à varanda | Três planos, um por dupla | o modelo cortava sozinho a cada mudança grande de câmera |
| Até 5 quadros intermediários | Só o primeiro e o último | os do meio puxam rosto e objeto para outra imagem, ou são ignorados |
| Chegada e duas duplas na mesma tomada | Um plano por dupla | uma ação por clipe |
| P1, P5, P3 e P4 pequenos ao fundo | Ninguém ao fundo | gente pequena some e reaparece |
| Os seis por 4,2 s, com passo em conjunto | Os seis por 2,5 s; o gesto em conjunto é baixar o punho | rosto pequeno se desfaz |
| Cidade percorrida numa subida só | O terraço aparece antes, vazio | dá o destino logo no começo e não tem rosto |

## As seis pessoas

| | Aparência e roupa | Emblema novo, liso | Viaja | Dança | Pose na foto |
|---|---|---|---|---|---|
| **P1** | homem, barba, óculos pretos; armadura escura com cobre, cinto marrom | hexágono vazado de bronze | correndo | ombro e peito marcados, mãos no cinto | mãos na cintura |
| **P2** | mulher, cabelo chanel azul-petróleo, franja, batom vermelho; armadura azul-petróleo e preta, capa | gota azul-petróleo | teleporte, faísca azul | onda com os braços, capa balançando | mãos à frente, brilho azul |
| **P3** | homem, cabelo curto escuro; armadura azul e dourada, cinto dourado | losango dourado | voando | passinho: joelhos cruzando, braços soltos | braços ao lado, sorriso aberto |
| **P4** | homem jovem, cabelo cacheado preto; armadura roxa e preta com dourado | disco dourado liso | voando | pulo no lugar, braços cruzados que se abrem | braços cruzados |
| **P5** | homem, cabelo curto preto; armadura azul-escura e prata | placa de prata lisa | correndo | robô: travadas secas de braço | punhos fechados ao lado |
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
- **No filme:** rosto quase de frente (até 30 graus), porque não temos perfil. Ninguém aparece pequeno ao fundo. Nas duplas, do peito para cima, o rosto fica perto de 290 px em 1080p, acima dos 250 pedidos pela lista de conferência. No grupo, perto de 170 px em cada metade gerada e 85 no filme pronto.
- **O que mais melhoraria o filme:** uma foto de frente, de perto, de cada pessoa. P6, P5 e P4 primeiro.

## Quadros

13 quadros gerados. A rua, a laje, o terraço e as faíscas vazias são cenário, sem pessoas.

| Plano | Primeiro | Último | Mãos que têm de aparecer |
|---|---|---|---|
| B | B1: P1 e P5 arrancando, punhos no peito | livre | 4 |
| C | C1: P3 e P4 saltando, punhos no peito | livre | 4 |
| D | D1: P2 e P6, faíscas nas mãos | só faíscas | 4 |
| E | E1: P6 sozinha, à direita | E2: P5 e P6, mão direita no alto | 1; 2 |
| F | F1: P3 e P4 logo acima do chão, corpo inteiro | F2: P3 no passinho, aponta; P4 pula | 4; 4 |
| G | G1: P2 na onda, à direita | G2: P1 e P2, punho direito no alto | 2; 2 |
| H, esquerda | H1e: P1, P2, P3, punho direito no alto | H2e: a pose da foto | 6; 6 |
| H, direita | H1d: P4, P5, P6, punho direito no alto | H2d: a pose da foto | 6; 6 |

- **Mãos:** o quadro vertical é estreito para duas pessoas. Por isso os gestos sobem, com o cotovelo dobrado, e não abrem para os lados. Braço abaixado fica junto do corpo e sai pela borda de baixo. O texto de cada quadro diz quantas mãos aparecem.
- `node scripts/cliente1.ts pedidos` mostra tudo.
- **Referências fixas:** por pessoa, retrato aprovado, recorte original e **um figurino**; por lugar, **um cenário**. Sempre os mesmos arquivos. As metades do terraço são recortes do mesmo cenário.
- **Mais atenção:** braço cruzado do P4 (H2d), mãos do P1 na cintura (H2e).
- Antes de mostrar ao dono: lista 5.2 de `docs/fabrica.md` em **todos** os quadros. Como fotos de clientes não vão ao Claude, mãos e bordas são contadas no PC e pelo dono.

### Storyboard: primeira entrega reprovada pelo dono (2026-12-18, 2,50 US$)

> "Nessa imagem o P4 aparece sem cabelo."

> "em todas as imagens eles aparecem com as pernas atrás do fundo, isso vai ser um problema para o vídeo?"

Sim, seria: o vídeo parte desses quadros. **Causa:** não houve colagem; as imagens já saíram assim do Seedream. O fundo do terraço tinha a mureta quase no pé do quadro e nenhum chão nas pontas, e o texto mandava mantê-lo exatamente como estava. Sem onde pisar, as pessoas foram parar atrás ou em cima da mureta. Na primeira rodada, sem essa ordem, os pés estavam certos.

**O que mudou:**
- **Fundos novos, feitos no PC** (`scripts/fundos-cliente1.py`): com chão em metade do quadro para corpo inteiro; sem mureta nem chão para os planos próximos.
- **Regra em todo texto:** pés no chão, na frente da mureta, com sombra; ou corpo cortado só pela borda de baixo.
- **Plano F de corpo inteiro:** o pouso e o passinho aparecem.
- **Cabelo medido** em todo quadro (`scripts/cabelo-cliente1.py`). P4 dá de 0,92 a 1,00 nas outras versões e 0,47 no quadro reprovado.

| Quadro | Situação |
|---|---|
| B1 | fica a versão 2: corpo cortado pela borda |
| C1, D1 | trocados sem custo pela versão 1: em C1, corpo inteiro acima do chão, na frente da mureta; em D1, cortado pela borda |
| E1, E2, F1, F2, G1, G2, H1e, H2e, H1d, H2d | **refazer** com os fundos novos: 10 x 0,04 = 0,40 US$, mais 0,02 para ampliar o terraço |

**Achados do auditor, corrigidos sem custo:** o figurino do P1 tinha coldre com cabo de pistola (refeito no PC, versão 2); P1 e P3 trocaram de cabelo, e P5 e P6 de lado, porque o texto não dizia qual imagem era de quem (agora diz, pelo número); luvas em todos, nas duas mãos; o gesto agora diz de que lado da tela fica o braço. B1, C1 e D1 mostram mãos sem luva: **refazer também**, ou aceitar mãos nuas em todo o filme.

**Em espera:** nenhuma imagem paga até chegar o guia de direção (`docs/direcao.md`). O dono quer ritmo de trailer, e o número e a duração dos planos devem mudar.

E1 e F2 tinham corpo certo, mas precisam do mesmo fundo do seu par. B e C ficam só com o primeiro quadro: o fundo deles não é idêntico ao do cenário vazio, e o corte cai no clarão.

## Música

`cenas/venda1/musica/funk_s9102.flac` **serve**, do segundo 0 ao fim, sem cortar nem gerar outra. Tem 32 s; a batida acaba em 29,54 s e o resto é eco. Medido: 130 BPM; calma até 7,4 s, cresce até 14,8 s e **o grave entra em 14,77 s**.

| Entrada | Segundo | Compasso e batida |
|---|---|---|
| A coluna acende | 0,92 | 1.3 |
| 1º, 2º e 3º chamado (cortes) | 2,77 · 6,46 · 10,15 | 2.3 · 4.3 · 6.3 |
| As faíscas se abrem | 13,85 | 8.3 |
| **Grave, com P6 dançando** · P5 entra | **14,77** · perto de 16 | 9.1 · 9.4 |
| P3 e P4 pousam · P4 puxa · P3 puxa | 18,46 · 19,38 · 21,23 | 11.1 · 11.3 · 12.3 |
| P2 surge · P1 entra | 23,08 · perto de 25 | 13.3 · 14.3 |
| Os seis · pose | 27,69 · 29,08 | 16.1 · 16.4 |

O modelo de vídeo **não ouve a música**. O pedido descreve o ritmo e a montagem acerta a batida. Efeitos feitos no PC: pulso grave no chamado, vento, faíscas e pouso.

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

### Os seis já vestidos

Uma imagem por pessoa com roupa, terraço e luz do filme (0,24 US$). **O dono aprovou os seis:** "Todos parecidos" (2026-12-18). Essas imagens **não** viram referência: os quadros partem sempre do retrato aprovado e do recorte original. Falta corrigir no figurino os emblemas de P2, P3, P4 e P5.

O terraço vazio foi feito no PC a partir da foto; a foto do grupo não sai daqui.

## Revisão

Um revisor leu só estes textos, sem conhecer a conversa, e apontou 12 pontos; os 12 foram atendidos. Os maiores: P2 pareceria virar P5 ao sair das faíscas; mãos no cinto e braços abertos não cabiam no quadro vertical; e os três planos de dança tinham o mesmo fundo. A versão corrigida não passou por outra revisão.

## Riscos

| Plano | Risco | Onde pode falhar | O que fazer |
|---|---|---|---|
| B, C | médio | eles desbotarem em vez de sair; rosto de lado na saída | usar só o trecho bom, até 1,15 vez mais lento, e cortar no clarão |
| D | baixo | as faíscas não cobrirem tudo | completar na montagem |
| E, F, G | **alto** | dança fora da batida ou sem vida; rosto de P5 e P6 | repetir; usar o melhor trecho de 2,5 s ou mais |
| H | **alto** | as metades não casarem; seis rostos pequenos | imagem final parada, com efeitos no PC |

**Primeiro clipe a gerar: E** (5 s, 1,17 US$). Tem os dois rostos menores da foto, uma entrada em cena e a dança, que foi o motivo da primeira rejeição. Se ele não servir, para-se ali.

## Custo (limite do dono: 13 US$, além dos 0,34)

`node scripts/cliente1.ts`. Seedream 0,04 por imagem; Kling 4 a 0,235 US$/s em 1080p e 0,157 em 720p.

| Etapa | Uma passagem |
|---|---|
| Teste dos seis vestidos (6 imagens) | 0,24 |
| Figurino (6) e cenários (3) | 0,36 |
| Storyboard (13 quadros) | 0,52 |
| Primeiro clipe, E | 1,17 |
| Os outros clipes: B, C, D, F, G e as duas metades de H | 6,58 |
| **Total em 1080p** | **8,88 US$** |
| Total em 720p | 6,30 US$ |

- **Dentro dos 13 US$:** sobra para refazer metade das imagens e **3 clipes**. Repetir metade de tudo daria 13,31 e **não cabe**: depois do terceiro clipe repetido, para-se e pergunta-se.
- **Para economizar 0,71:** gerar os seis de uma vez, ou usar a imagem final parada (1,41 a menos).
- **Por que 1080p:** o cliente reclamou de rosto borrado, e é o que leva o rosto das duplas acima de 250 px.
- **Envio do vídeo:** modelo `kling4hd` em `scripts/video-pago.ts` (Kling 4 em 1080p, primeiro e último quadro). Pronto, nunca usado.
- Livro e teto em `cenas/cliente1/` (`gastos.jsonl`, `teto.json`), fora do Git.
