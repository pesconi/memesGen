# O herói que ainda se levanta

Uma cena vertical. **Vale a versão 4 (seção 10).** As seções 1 a 9 contam o caminho até ela. Textos completos em `cena.json`; rodar com `scripts/heroi-voo.ts`.

## 1. Direção

**Três planos numa geração só, com corte seco.** Um plano contínuo obrigaria a câmera a ir do rosto ao corpo inteiro e ao céu: nos nossos testes o Kling, nesse caso, corta sozinho, pula ação e redesenha o rosto pequeno. Com três planos, o rosto fica grande quando atua, o corpo aparece inteiro quando pesa, e um plano ruim pode ser refeito sozinho. Gerar junto deve ajudar luz, traje e som a serem os mesmos; é o que o primeiro teste confere.

**Luz:** uma só, o sol baixo e frio da manhã, sempre da esquerda da tela. A ameaça é o que **tapa** esse sol. **Ameaça:** fora do quadro, no alto à esquerda; é para lá que ele olha e voa. Nunca aparece.

| Tempo | Corpo e capa | Câmera | Som |
|---|---|---|---|
| 0 a 1,7 | de joelhos, cabeça caída, olhos na pedra, fio de saliva, ar puxado com o corpo todo; a mão cravada na pedra treme | médio, três quartos, virado para a esquerda da tela, câmera baixa, 50 mm, rosto fora do centro | respiração áspera |
| 1,7 a 3,5 | a sombra cobre tudo; congela no meio da respiração; sobem os olhos, depois a cabeça | a mesma | gemido grave, longe; a respiração some |
| 3,5 a 5 | o sol volta; maxilar trava; bufa com narinas, peito e ombros, só um sopro fino de vapor | a mesma | o sopro, perto |
| 5 a 6,5 | a palma já soltando, o joelho sai do chão, as botas plantam; a capa arrasta no pó | corpo inteiro, altura do joelho, 40 mm, sem avançar | capa arrastando, bota na pedra |
| 6,5 a 9 | cai pesado no agachamento, coxas tremendo; a laje racha e cede alguns centímetros | a mesma | pedra rachando |
| 9 a 9,5 | parado, comprimido, capa caída na pedra | geral, no chão, 24 mm, três quartos, ele com 1/3 da altura | **silêncio** |
| 9,5 a 10 | o corpo cruza o quadro em 1/3 s; a capa é arrancada do chão por último | não acompanha a tempo, leva o tranco | estouro seco, estalo da capa |
| 10 a 12 | ninguém; rastro de pó, borda da pedreira, pedrinhas caindo | sobe atrasada, à esquerda | sopro de ar, pedras batendo |

Textos corrigidos em 2026-12-19 com quatro leituras de um revisor independente: de 4 defeitos graves a nenhum. Os últimos ajustes são trocas de palavras ditadas por ele; não houve leitura depois delas.

**Traje** (trocado pelo maestro depois das imagens): tecido denso cor de carvão com painéis esculpidos, bordas de bronze fosco, manoplas, corte fundo nas costelas e uma capa longa ocre, pesada, rasgada e queimada na barra. Sem símbolo, capacete nem arma.

**A capa conta o peso:** puxa os ombros enquanto ele arfa; arrasta no pó quando ele sai do chão; no arranque é arrancada da pedra por último, e a barra é a última a sumir. Nunca voa sem causa. (A ideia de a barra levantar quando a laje cede saiu: uma laje que afunda poucos centímetros não ergue pano pesado, e o movimento a mais apressava o plano.)

**Rosto e roupa separados no texto:** rosto e cabelo só das fotos do rosto; roupa e capa só da imagem do manequim, que não tem cabeça.

## 2. Referências, uma função para cada

| Referência | Função | Situação |
|---|---|---|
| 3 fotos do dono: frente, três quartos, sério | só o rosto | **prontas**, recortadas no PC; originais já usadas no Frágil |
| Traje em manequim sem cabeça, fundo cinza | só a roupa | **pronto** |
| Pedreira vazia de manhã | só o lugar e a direção do sol | **pronto** |

Atenção: o arquivo "rosto" da pasta do Frágil é o do **Papai Noel**; o do dono está em `cenas/prova/cliente/sem-corrente`.

## 3. O modo do Kling 4

Página oficial lida em 2026-12-19: pessoa = 1 foto de frente + 1 a 3 ângulos; até 10 imagens soltas; planos com texto e duração próprios, e o vídeo dura a soma deles; 3 a 30 s; 9:16; 720p a 0,157 e 1080p a 0,235 US$/s. Som: a página não traz preço à parte nem opção de desligar. Não informa limite de letras (usamos 512 por plano, por segurança) e **não tem semente: repetir o mesmo pedido dá outro vídeo, também em 1080p**.

## 4. Testes, mudando uma coisa por vez

| Passo | O que responde | Máximo US$ |
|---|---|---|
| Imagens: 3 trajes e 3 lugares, até 2 refeitas | o dono gosta do traje e do lugar? | 0,64 |
| 1. A cena inteira, 720p, 12 s | é ele? atua? os planos combinam? o voo pesa? | 1,884 |
| 2. **Só o pior plano**, com uma mudança no texto (3 a 5 s; corpo agora tem 4 s e arranque, 3) | o texto conserta? | 0,785 |
| 3. O segundo pior, ou o mesmo com outra mudança | idem | 0,785 |
| 4. A versão escolhida em 1080p | a qualidade final | 2,82 |
| **Total** | | **6,92** |

- **Parar depois do 1** se o rosto não for o dele, ou se dois dos três planos falharem: o caminho está errado, e repetir é jogar dinheiro fora.
- Como não há semente, o 1080p pode sair pior que o 720p. Se sair, entrega-se o 720p ampliado no PC, sem nova tentativa.
- **Sem ensaio em modelo barato:** ele parte de imagem, não destas referências, e não prevê o que o Kling fará.

## 5. Conferência do movimento

`node scripts/movimento.ts <video> <pasta>` mede cada meio segundo **descontando a câmera** e grava folhas com 8 quadros por segundo. Calibrado: foto com zoom ou deslize falso, 0,5 a 1,3; clipes vivos nossos, quase sempre 2 ou mais; abaixo de 1,5 é travado. No filme reprovado acusou 27% do tempo e 2,5 s seguidos, logo na abertura. É o mínimo: cortes rápidos escondem parte, por isso se mede clipe a clipe. Gesto pequeno, como mão tremendo ou respiração contida, também pode dar abaixo de 1,5: ali o número só manda olhar a folha.

Antes de mostrar ao dono: (a) todo trecho acusado é olhado na folha e tem de mostrar corpo, tecido ou pó se mexendo; mais de 0,5 s sem nada reprova, fora o meio segundo de silêncio; (b) folhas lidas em ordem: peso antes do salto, salto em cerca de 1/3 s, nada de câmera lenta; (c) o vídeo inteiro visto em velocidade normal, com e sem som. O número acusa travamento; **não** julga atuação.

## 6. Está perfeito quando o dono responde sim a tudo, no celular

1. Sou eu, do começo ao fim?
2. Dá para sentir que ele está acabado, sem ninguém explicar?
3. Dá para ver o instante em que ele percebe que não acabou?
4. O bufar parece de verdade?
5. O corpo pesa antes de subir, e o chão sente?
6. O salto me dá um susto bom?
7. Parece filmado, sem nada travado, borrado ou de brinquedo?
8. Eu veria de novo e mandaria para alguém?

## 7. Travas

Nada sai sem a frase do dono em `cenas/heroi-voo/teto.json`, dentro do máximo; cada tentativa é liberada pelo nome; 1080p tem liberação própria; rosto, traje, lugar e cada texto ficam presos ao laudo do auditor, que ainda falta (só leitura do roteiro, sem custo na fal.ai).

## 8. Teste 1 (2026-12-19, 1,884 US$)

O Kling aceitou o rosto. Corpo e arranque ficam. O plano do rosto é refeito por 0,785, mudando uma intenção só, de retrato para atuação: ele ficou de frente, centrado e olhando para a lente, com respiração tímida e vapor em bola. O corpo já filmado começa com **os dois joelhos** no chão e a mão apoiada à esquerda da tela; o rosto novo termina assim.

**Rachadura que some no arranque:** fazer no PC. O chão ali fica parado até o salto e, com a espera cortada, aparece por pouco tempo; refazer por 0,471 arrisca perder um salto bom, sem garantia de rachadura igual.

## 9. Versão 3: a decisão (2026-12-19)

O dono viu a v2: "bem melhor, mas ainda não chegamos lá". Quer suor e machucado no rosto, o rosto igual ao do teste 2 em tudo, e um momento de concentração antes do voo, com o chão trepidando: "agora ou ele bate e mata o bixo ou ele morre no processo".

| Plano | Corpo | Câmera |
|---|---|---|
| A, 4 s | de joelhos, cabeça caída, suor pingando; a sombra, ele congela; olhos, depois cabeça; boca fechada, ar pelo nariz | médio, baixa, rosto fora do centro |
| B, 3 s | levanta com esforço, um joelho de cada vez, cambaleia e se segura | de lado, da cintura para cima, 85 mm, sobe com ele, rosto grande |
| C, 5 s | **curvado, punhos fecham, olhos fecham; o chão trepida, a laje racha, pedrinhas sobem, as pontas da capa começam a levantar; os olhos reabrem decididos** | baixa, a pedra na frente, aproxima da coxa ao peito e sobe até o rosto |
| D, 3 s | pés na largura dos ombros, um à frente; joelhos dobram curto, punho nas costelas, arranca; pó e pedras | geral, no chão, sobe atrasada |

**Rosto:** o quadro que o dono aprovou, com o ferimento retocado uma vez, vira a foto principal; as de frente e três quartos ficam como ângulos. O modelo aceita 1 principal e até 3 ângulos, então caberiam todas. **Sai a séria**: menos fotos de rosto limpo, menos chance de o ferimento sumir. Assim o machucado e a semelhança vêm do mesmo lugar em todos os planos. O ferimento fica do lado esquerdo dele, o mais perto da câmera: corte na ponta de fora da sobrancelha e arranhão na maçã do rosto. Sem pó claro no rosto.

**No texto, só o que se quer ver.** O que deu errado não é citado, nem para proibir.

**Conta:** retoque do rosto, 0,24; cena em 720p, 2,355. Já gasto: 3,309. Com a v3: **5,904**. O limite total no código continua em 6,92: os 0,24 a mais das imagens saíram do limite do vídeo. A versão em 1080p desta cena custaria 3,525 e **não cabe** nesse total; pede novo ok do dono.

**Leitura do revisor:** nenhum grave. As trocas de palavras dos 9 médios foram aplicadas e não relidas; no A a respiração ofegante foi mantida, com menos letras.

## 10. Versão 4: o ponto sem volta (2026-12-19)

Do teste 3 ficam A e B. A concentração e o voo são refeitos. O dono: "o heroi decide que ali é um ponto sem volta... ele tira as amarras do poder dele e não mede consequências". A força vem do contraste: 12 s de preparo quase imóvel, menos de 1 s de voo.

**Montagem final, cerca de 22 s** (cortes em 4,17 e 7,17 s do `t3`):

| Ordem | Plano | Tempo | O que se vê | Som |
|---|---|---|---|---|
| 1 | A do t3 | 4,2 | caído; a sombra; ergue o rosto | respiração, gemido longe |
| 2 | B do t3 | 3 | levanta, quase cai, fica de pé | esforço, capa pesada |
| 3 | 1 do t4 | 2 | a bota firma, a pedra estala, o pó foge em anel | baque, zumbido baixo começa |
| 4 | 2 do t4 | 2 | rosto muito perto, olhos fechados, o ar sai devagar | só a respiração |
| 5 | 3 do t4 | 2 | o punho fecha; pedrinhas passam subindo, uma a uma | couro, zumbido cresce |
| 6 | 4 do t4 | 4 | pó e pedras giram lentos, o ar ondula, fios de brasa na poeira, a capa flutua; aperta a cada segundo | zumbido grave, cheio |
| 7 | 5 do t4 | 2 | tudo para no ar; os olhos abrem | **silêncio** |
| 8 | 6 do t4 | 3 | figura pequena some num estalo; o chão afunda em cratera; fica o estrago | um estalo, o tranco, pedras |

- O silêncio do plano 5 é feito na montagem: o zumbido é cortado seco exatamente no corte do 4 para o 5. É o que faz a parada ser sentida.
- O plano 6 é visto de três metros de altura: do chão, a cratera mal apareceria.
- Semelhança a vigiar: capa, pedras subindo e disparo com cratera lembram de longe o primeiro voo de um filme de herói de 2013. É do gênero, não cópia; por isso, pose ereta, nenhum punho no chão, nenhum emblema.
- A força aparece no ambiente, não no corpo: sem chama, raio ou cabelo mudando.
- A capa está presa aos dois ombros desde o primeiro quadro de todo plano.
- **Limites do Kling, no esquema oficial:** 512 letras e de 1 a 30 s por plano, 3 a 30 s no total. Nenhum máximo de planos é publicado; seis juntos ainda não foram testados. Refazer um plano de 2 s sozinho não dá: o mínimo é 3 s.
- **No medidor, o plano 5 vai acusar travado: é de propósito.** No 2, 3 e 4, conferir nas folhas se algo se mexe sempre.

**Conta:** 2,355. Já gasto 5,904; total **8,26**, acima dos 6,92 mostrados ao dono. O código recusa até ele aprovar e o limite ser mudado.

**Leitura do revisor:** 1 grave e 12 médios na primeira; nenhum dos dois na segunda. Se a cratera limpa durar pouco, segurar o fim na montagem.
