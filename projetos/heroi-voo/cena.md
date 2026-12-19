# O herói que ainda se levanta

Uma cena, 12 s, vertical. Preparada em 2026-12-19 **sem gastar nada e sem enviar rosto**. Textos completos em `cena.json`; rodar com `scripts/heroi-voo.ts`.

## 1. Direção

**Três planos numa geração só, com corte seco.** Um plano contínuo obrigaria a câmera a ir do rosto ao corpo inteiro e ao céu: nos nossos testes o Kling, nesse caso, corta sozinho, pula ação e redesenha o rosto pequeno. Com três planos, o rosto fica grande quando atua, o corpo aparece inteiro quando pesa, e um plano ruim pode ser refeito sozinho. Gerar junto deve ajudar luz, traje e som a serem os mesmos; é o que o primeiro teste confere.

**Luz:** uma só, o sol baixo e frio da manhã, sempre da esquerda da tela. A ameaça é o que **tapa** esse sol. **Ameaça:** fora do quadro, no alto à esquerda; é para lá que ele olha e voa. Nunca aparece.

| Tempo | Corpo | Câmera | Som |
|---|---|---|---|
| 0 a 2,5 | já ofegante, um joelho no chão, ombros sobem e descem, o braço de apoio treme; pó e sangue seco | close, 75 mm, na mão | respiração áspera, vento fraco |
| 2,5 a 5 | a sombra cobre o rosto; a respiração para; sobem só os olhos, depois a cabeça; o maxilar trava | a mesma, quase prendendo a respiração | gemido grave, longe |
| 5 a 6 | bufa pelo nariz; o ar sai branco contra o sol | médio, da altura do joelho, 40 mm, avança devagar | o sopro, perto |
| 6 a 8 | puxa o pé de trás, o peso desce para as pernas; a laje racha e afunda um palmo; agachado fundo | a mesma | couro, pedra rachando |
| 8 a 9 | parado, comprimido; só o pó anda | geral, no chão, 24 mm | **silêncio** |
| 9 a 9,3 | as pernas estouram; some pelo alto à esquerda | não acompanha a tempo | estouro seco |
| 9,3 a 12 | ninguém; o sopro joga pó, pedras caem no buraco vazio | leva o tranco, sobe atrasada, só acha o rastro | sopro de ar, pedras batendo |

Traje original: jaqueta pesada de lona azul-petróleo, couro gasto num ombro só, faixa de lã mostarda, remendos e pó de pedra. Sem capa, símbolo, armadura ou arma.

## 2. Referências, uma função para cada

| Referência | Função | Situação |
|---|---|---|
| 3 fotos do dono: frente, três quartos, sério | só o rosto | **prontas**, recortadas no PC; originais já usadas no Frágil |
| Traje em manequim sem cabeça, fundo cinza | só a roupa | falta criar, sem rosto |
| Pedreira vazia de manhã | só o lugar e a direção do sol | falta criar, sem rosto |

Atenção: o arquivo "rosto" da pasta do Frágil é o do **Papai Noel**; o do dono está em `cenas/prova/cliente/sem-corrente`.

## 3. O modo do Kling 4

Página oficial lida em 2026-12-19: pessoa = 1 foto de frente + 1 a 3 ângulos; até 10 imagens soltas; planos com texto e duração próprios, e o vídeo dura a soma deles; 3 a 30 s; 9:16; 720p a 0,157 e 1080p a 0,235 US$/s. Som: a página não traz preço à parte nem opção de desligar. Não informa limite de letras (usamos 512 por plano, por segurança) e **não tem semente: repetir o mesmo pedido dá outro vídeo, também em 1080p**.

## 4. Testes, mudando uma coisa por vez

| Passo | O que responde | Máximo US$ |
|---|---|---|
| Imagens: 3 trajes e 3 lugares, até 2 refeitas | o dono gosta do traje e do lugar? | 0,64 |
| 1. A cena inteira, 720p, 12 s | é ele? atua? os planos combinam? o voo pesa? | 1,884 |
| 2. **Só o pior plano**, com uma mudança no texto (3 a 5 s) | o texto conserta? | 0,785 |
| 3. O segundo pior, ou o mesmo com outra mudança | idem | 0,785 |
| 4. A versão escolhida em 1080p | a qualidade final | 2,82 |
| **Total** | | **6,92** |

- **Parar depois do 1** se o rosto não for o dele, ou se dois dos três planos falharem: o caminho está errado, e repetir é jogar dinheiro fora.
- Como não há semente, o 1080p pode sair pior que o 720p. Se sair, entrega-se o 720p ampliado no PC, sem nova tentativa.
- **Sem ensaio em modelo barato:** ele parte de imagem, não destas referências, e não prevê o que o Kling fará.

## 5. Conferência do movimento

`node scripts/movimento.ts <video> <pasta>` mede cada meio segundo **descontando a câmera** e grava folhas com 8 quadros por segundo. Calibrado: foto com zoom ou deslize falso, 0,5 a 1,3; clipes vivos nossos, quase sempre 2 ou mais; abaixo de 1,5 é travado. No filme reprovado acusou 27% do tempo e 2,5 s seguidos, logo na abertura. É o mínimo: cortes rápidos escondem parte, por isso se mede clipe a clipe. Gesto pequeno, como mão tremendo ou respiração contida, também pode dar abaixo de 1,5: ali o número só manda olhar a folha.

Antes de mostrar ao dono: (a) todo trecho acusado é olhado na folha e tem de mostrar corpo, tecido ou pó se mexendo; mais de 0,5 s sem nada reprova, fora o segundo de silêncio; (b) folhas lidas em ordem: peso antes do salto, salto em até 0,3 s, nada de câmera lenta; (c) o vídeo inteiro visto em velocidade normal, com e sem som. O número acusa travamento; **não** julga atuação.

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
