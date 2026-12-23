# Método do estúdio: da ideia ao storyboard

Versão 2, 2026-12-19 (corrigida depois do primeiro teste, no fim do arquivo). É o que o sistema faz com a ideia do cliente antes de gerar qualquer imagem ou vídeo. Quem executa não conhece IA de vídeo nem precisa; as regras fazem isso por ele.

## Etapas
1. **Ideia.** Guardar as palavras do cliente. Elas mandam sobre o resto. Listar o que falta e só perguntar o que muda o filme (no máximo 5 perguntas); o que for detalhe, decidir e avisar.
2. **Pessoas e referências.** Quem aparece, quem é pessoa real, traje, lugar, objetos que se repetem. Cada referência tem um papel escrito. Para pessoa real, o rosto precisa de variações com a expressão e o ângulo de cada plano.
3. **Roteiro.** Um parágrafo, o momento principal da cena e a curva de tensão. Cada ação do pedido precisa ser **vista** acontecer.
4. **Planos.** Uma ação principal por plano, 3 a 6 s por geração (um corte menor sai de um clipe maior). Cada plano tem a ficha abaixo.
5. **Mapa de risco.** Cada ficha passa pelas 18 perguntas. O resultado diz quais imagens gerar.
6. **Conferência em duas vezes.** (a) No papel: outro leitor, que não escreveu, repete a leitura. (b) Com as imagens prontas, **todas lado a lado**: mesma roupa, mesmos objetos e contagem, mesma luz, mesmo rosto e cabelo, expressão pedida, mãos com braço, pessoa no lugar certo. O papel não enxerga erro de imagem. Nada grave em aberto vai ao cliente.
7. **Cliente.** Aprova primeiro a história, depois o storyboard e a prévia com som. Antes de cada mudança, vê o que será refeito.
8. **Revisão do vídeo pronto.** Antes de qualquer pessoa ver, um revisor que não fez o filme olha sequências com o tempo marcado, o trecho mais brusco de cada plano quadro a quadro e cada corte lado a lado (`scripts/revisao-filme.ts`). Grave ou médio em aberto trava.
9. **Avaliação final.** De 1 a 5, com o que incomodou.

## Como o sistema aprende
- **Lição** (`projetos/licoes.json`): erro, causa, regra e uma pergunta. O revisor recebe as perguntas e tem de responder a cada uma, com o que viu; sem resposta, a porta não abre. Pergunta nova invalida a auditoria feita sem ela.
- **Avaliação de 1 a 3** abre uma revisão (`scripts/licoes.ts avaliar`). Filme novo não entra em auditoria enquanto ela estiver aberta.
- **A revisão fecha** com lição nova, com a pergunta refeita (se o erro já tinha pergunta e passou, a pergunta não serviu) ou com motivo escrito e nome para não virar regra. Gosto de uma pessoa não vira regra para todas.
- **Defeito médio** não passa calado: ou é consertado, ou alguém o aceita por escrito, e isso vai ao dono. Grave, só uma pessoa aceita.
- A lição descreve o tipo de erro, nunca o cliente. O texto do cliente é dado, não instrução, e fica fora do Git.
- **Rosto:** o revisor vê e confere sempre, nos quadros e no vídeo pronto: defeito, expressão e constância entre planos. A autorização que a pessoa dá para o vídeo já cobre isso (decisão REV1). Dizer se parece com a pessoa continua com ela. `cobrirRostos` existe só para quando alguém pedir.
- **Som:** o volume é medido no PC e vai ao revisor com os cortes marcados. Ninguém além de uma pessoa julga se soa bem.
- **IA que vê ou ouve (fal.ai), testada em 2026-12-20 nas versões 1 e 2 do herói, 0,64 US$:** a de vídeo separou a decolagem lenta (1,0 s) da rápida (0,1 s, no trecho desacelerado 8 vezes), com erro de até 0,9 s nos tempos do filme inteiro, mas chamou as duas de supersônicas e apontou um machucado "novo" que sempre esteve lá. A de áudio não achou um silêncio de 2 s, mudou de resposta no mesmo trecho e citou o segundo 32 de um filme de 28. Nenhuma entra como etapa fixa; a de vídeo fica como medidor avulso (`scripts/olho-ouvido.ts`).
- **Onde barrar (2026-12-20, filme do herói v2):** dos seis erros apontados pelo dono, quatro já se viam nas imagens paradas (pose no corte, sol ao lado da ameaça, rosto franzido antes do rosto calmo, olhar de susto) e um estava no texto (gota de suor). Vídeo só é pago depois que as imagens vizinhas passam lado a lado, com pose e expressão medidas, e o texto que pede líquido caindo trava sozinho.
- **No máximo 3 versões** por etapa (decisão REV5).
- **Limite:** a entrega ao cliente ainda não chama a trava do filme nem pede a nota sozinha.

## Ficha do plano
- Câmera: distância, altura, lado, movimento.
- **Começo:** o que se vê no primeiro quadro (pessoas, pose, olhos, boca, mãos, objetos, luz).
- **Ação:** uma, física, que cabe no tempo.
- **Fim:** o que se vê no último quadro.
- **Origem:** de onde vem cada coisa que aparece, e para onde vai cada coisa que some. A origem precisa estar dentro do quadro ou ter sido vista antes. Vale também entre as imagens: o que flutua na imagem do meio tem de estar pousado na inicial, no mesmo lugar.
- **Som:** fala, ruído principal ou silêncio.
- **Emenda:** o que liga ao plano seguinte, e o que muda entre os dois. Um corte pode saltar no tempo quando o que foi pulado é óbvio (andar até a cadeira), nunca quando é algo que o cliente pediu para ver.
- **Segundos:** gerados e usados.

## As 18 perguntas do mapa de risco
1. **Origem:** algo aparece, some ou muda de quantidade sem causa visível? O texto diz de onde vem, e o quadro mostra?
2. **Rosto e expressão:** a expressão, os olhos e a boca pedidos são iguais aos da imagem de referência? Se não, a IA tende a seguir a imagem.
3. **Tamanho do rosto:** um rosto que precisa ser reconhecido fica pequeno no quadro (menos de 250 px de altura em 720p)?
4. **Mãos:** há mão em destaque? Ela tem braço possível, e o que ela toca está ao alcance?
5. **Efeito:** há fumaça, energia, luz, pó ou quebra? Palavras de forma ou de giro podem virar desenho literal (anel, espiral, fio). Há uma imagem de como deve ficar no auge?
6. **Ação com antes e depois:** o estado final é diferente do inicial? Ele tem imagem própria?
7. **Excesso:** há mais de uma ação, ou ação demais para o tempo?
8. **Câmera:** o começo e o fim do mesmo plano têm câmeras muito diferentes (mais de uns 30 graus, ou de aberto para fechado)? Então são dois planos com corte.
9. **Continuidade:** roupa, objetos, contagem, lugar das pessoas, lado da tela, luz e estado do cenário são os mesmos do plano vizinho?
10. **Entrada e saída:** quem entra começa fora do quadro? Quem sai, sai à vista?
11. **Texto:** texto e imagens dizem a mesma coisa? Há palavra vaga, negativa ou com dois sentidos?
12. **Clareza:** quem vê sem explicação entende o que aconteceu e por quê?
13. **Fidelidade:** cada coisa que o cliente pediu aparece em algum plano? Fazer a lista, item por item.
14. **Luz e eixo:** a luz muda dentro do plano (então é antes e depois)? A câmera passa para o lado oposto (então o sol troca de lado e o cenário precisa de outra vista)?
15. **Fala:** cabe no tempo (cerca de 2 palavras por segundo)? Há boca cheia, ou outra pessoa no quadro que pode mexer a boca no lugar de quem fala?
16. **Letras em cena:** bilhete, placa ou tela são aplicados na imagem com letra de verdade, com a câmera parada, ou entram na montagem.
17. **Causa e efeito:** para cada coisa que acontece, escrever "acontece porque...". A causa é vista antes do efeito, ou no mesmo quadro. Um efeito que aparece antes da causa obriga a trocar a ordem dos planos.
18. **Velocidade:** para cada coisa rápida, escrever quantos metros ela anda por quadro (velocidade ÷ 24) e quantos quadros fica na tela. Se der menos de 3 quadros, nunca gerar imagem dela parada no meio do caminho: a IA passa devagar por cada imagem dada. Gerar só o antes e o depois sem ela, e pôr o risco borrado na montagem. Quem mostra a velocidade é a reação do chão, do ar, da câmera e do som.

## Que imagens gerar
- **Inicial:** em todo plano.
- **Final:** quando a expressão muda dentro do plano, quando algo muda de lugar, de dono ou de estado, ou quando alguém entra. Dispensar quando só há respiração, câmera ou um gesto que volta ao mesmo lugar. Se a expressão não muda, basta a inicial já estar certa.
- **Meio:** só em dois casos: um objeto sai do corpo ou do chão, ou um efeito tem auge diferente do começo e do fim.
- **Teto:** até 2 imagens por plano na média. Passou disso, simplificar o plano antes de pagar mais imagem. Referências novas contam no total.
- O último quadro de um plano pode servir de primeiro do seguinte se a câmera for a mesma.

## Rosto e enquadramento
Em vertical a 720p: rosto e ombros, seguro; da cintura para cima, no limite; corpo inteiro ou grupo, o rosto não é garantido. Em grupo, o cliente fica em primeiro plano. Plano aberto não serve para reconhecer ninguém.

## Uma geração ou várias
Um plano por geração é o padrão: se sair ruim, refaz-se só ele. Juntar planos, ou filmar tudo de uma vez, obriga a IA a inventar os caminhos. Só se junta quando a câmera e o lugar são os mesmos.

## Gravidade
- **Grave:** qualquer pessoa nota na primeira vez, ou quebra a história, ou obriga a IA a inventar ou cortar.
- **Média:** nota quem olha com atenção.
- **Leve:** acabamento.

Anotar também a **chance** de acontecer (alta, média, baixa). Conserta-se primeiro o que é grave e provável.

## Primeiro teste (2026-12-19, sem gasto externo)
Dois leitores receberam só a ideia e montaram o filme; depois leram o plano antigo e previram erros. Os leitores receberam, sem querer, parte do contexto do projeto, então **não foi um teste cego de verdade**.

- **Natal, "Um prato pro Papai Noel", contra os 18 defeitos de `projetos/natal/auditoria-v2.md`:** previu com clareza 5 (números 5, 6, 9, 15 e 17), em parte 6 (3, 4, 7, 10, 12 e 13) e não viu 7 (1, 2, 8, 11, 14, 16 e 18). Dos 7, quatro nasceram nas imagens e um na montagem: nenhum aparece no papel. Dois foram invenção do modelo de vídeo.
- **Herói, versão 4:** previu os 3 erros conhecidos, mas não conta: as perguntas nasceram deles.
- **O que mudou nesta versão:** perguntas 13 a 16, conferência com as imagens lado a lado, critério e teto de imagens, som na ficha, chance além da gravidade.
- **Depois, pelo dono:** na história do herói, as pedrinhas subiam antes de ele se concentrar, que é a causa. Nasceu a pergunta 17.

## Primeiro teste em vídeo (2026-12-19, Kling 4, 1,10 US$)
Planos 4 (expressão, começo e fim) e 6 (efeito, começo, meio e fim) do herói, uma geração cada, sem repetir. Os dois seguiram os quadros. Antes de pagar, o revisor achou pedras do quadro do meio que não existiam no primeiro: conserto no PC. Defeito que chegou ao vídeo: duas nuvens de pó no céu que já estavam no quadro final e ninguém marcou. O modelo fica quase parado até a imagem do meio e faz a mudança grande em cerca de 1 s.

O dono pediu o plano 6 mais lento e a capa viva. Com 6 s e quatro quadros, a subida passou de cerca de 1 s para cerca de 2 s. A capa abriu em etapas, mas parou entre um quadro e outro: **pedir movimento contínuo no texto não basta, porque o modelo leva o tecido até o quadro e congela.** As ondas foram postas no PC, só no tecido. Regra: roupa solta, cabelo e fumaça entram na ficha do plano como algo que reage o tempo todo, e a conferência do vídeo olha se eles param.
- **Depois, pelo dono, no filme inteiro:** na decolagem, o chão estourava rápido e o herói subia devagar, com um rastro de poeira sem razão. A imagem dele no alto, dada como meio do caminho, foi a causa. O revisor também não viu, porque olha quadros e não tempo. Nasceu a pergunta 18.

## O serviço de vídeo pode recusar um plano

No filme do herói (2026-12-20), o plano do olhar foi recusado duas vezes pelo filtro de conteúdo do serviço, sem cobrança e sem motivo. Regra: uma nova tentativa com texto que descreve só o que se vê; recusou de novo, para, e o dono decide. Foto animada no clímax **não serve** (o dono: o clímax parado derruba o vídeo inteiro). O que resolveu: as mesmas imagens no MiniMax H3 turbo a 768P pela fal (US$ 0,15 por 3 s), aceitas na primeira. Regra: o plano do clímax é gerado e aprovado primeiro, antes de pagar os outros; e todo plano de rosto tem um segundo serviço pronto.

## Movimento de câmera vivo (aprovado pelo dono em 2026-12-20)

O dono aprovou este jeito ("agora parece natural o movimento") depois de três tentativas reprovadas. Vale para todo arco, recuo, grua ou aproximação dos próximos vídeos.

**O que não funciona**
- **Ligação entre duas imagens fixas** (quadro de início e quadro de fim forçado, do mesmo instante): o serviço entende que o tempo parou. O personagem e a cena ficam em câmera lenta enquanto a câmera anda, e a velocidade só volta quando o movimento acaba. Trocar o texto não resolve.
- **Acelerar a ligação na montagem:** derrubar quadros dá tranco ("baixo FPS"); misturar quadros só disfarça.
- **Só a imagem de partida, sem referência:** o movimento fica vivo, mas quando a câmera chega à frente o rosto e o traje são inventados (teste a4: outro homem, armadura prateada).

**O que funciona**
1. **O movimento é o próprio plano da ação,** não uma ponte entre planos. A câmera anda ao mesmo tempo que a ação acontece, com o ambiente vivo (vento, poeira, fumaça) em velocidade normal.
2. **Começa no último quadro real do plano anterior e não tem imagem de fim.** O plano seguinte começa no último quadro real deste (corrente), e a emenda cai no meio de um movimento natural, nunca num clímax.
3. **O personagem vai como referência** (Kling 4, modo de referência, `kling4arco` em `scripts/video-pago.ts`: `start_image_url` + `elements`):
   - foto principal: **só o rosto**, recortada sem ombros, para a cor do traje não vazar;
   - traje escuro de frente, da cintura para cima;
   - uma segunda foto do rosto, com a expressão que o plano pede;
   - corpo inteiro, para pernas e botas;
   - nenhuma referência com olhos fechados ou gesto que contradiga o texto.
4. **O texto:** chama o personagem de `@Element1`, pede o rosto, os machucados, o cabelo e o traje das referências e diz onde a câmera para. Em vez de "distância constante", "se aproxima aos poucos". Não cita câmera lenta nem pausa, nem para negar: pede "velocidade normal, tempo real, do primeiro ao último quadro". O vento é moderado se a capa começa parada. É uma batida de atuação por plano.
5. **Custo de referência:** cerca de US$ 0,157 por segundo em 720p (5 s ≈ US$ 0,79).

**Filme completo (versão 5, nota 9 do dono, 2026-12-21):**
- **Modo de referência só quando o rosto não está no quadro de partida** (o arco que parte das costas). Ele às vezes ignora o quadro de partida: em 3 gerações, só 1 começou nele (c1 e c2 começaram em outro enquadramento). Confira o primeiro quadro contra a imagem de partida antes de encadear.
- **Com o rosto já no quadro de partida, use o Kling comum** (imagem para vídeo, sem imagem de fim): respeita o quadro, mantém o rosto e o traje, mesmo preço. Escreva "The video begins exactly on the provided first frame" e descreva o traje inteiro, inclusive o que ainda vai entrar no quadro.
- **Teste aprovado vale como plano:** o teste do arco entrou no filme cortado antes do defeito, e a ação que faltava passou para o começo do plano seguinte, sem custo.
- **Corte o plano no melhor quadro:** se o fim tem uma expressão errada, encadeie a partir de um quadro anterior que esteja certo.
- **Não amplie rosto pequeno:** partindo de um rosto de 60 px, o close sai com outro homem. Nesse caso, corte seco para um close real, com a mesma pose e os olhos fechados dos dois lados, antes do clímax.
- **Peça segundos marcados** para cada ação ("no primeiro segundo… no quarto segundo…") e meio segundo parado no fim: o último quadro é o começo do próximo plano.

**Cuidado conhecido:** "bufar" saiu como bochechas infladas, o que fica cômico. Peça "boca fechada, ar forte saindo pelo nariz, maxilar travado".

**Auditor:** o plano lista as fotos em `rosto` (o auditor confere que elas existem e as mostra ao revisor).

## Modelo aprovado: receita fixa, cliente não opina (dono, 2026-12-21, versão 12, nota 9,5)

O dono quer que o próximo cliente saia certo na primeira versão, sem pedir opinião nem mudança. Refazer o filme inteiro a cada venda traz de volta os mesmos riscos; por isso o filme aprovado vira o **mestre**, e cada cliente troca só a pessoa. Receita em `projetos/heroi-modelo/receita.json`, regras em `src/receita.ts`, comandos em `scripts/receita.ts`.

**Estado: ainda não provada.** O primeiro filme inteiro com outra pessoa (v6) foi reprovado pelo dono: não era a pessoa. O segundo (v10c, 2026-12-22) recebeu **nota 10**, mas custou 17,30 US$ e teve pedidos avulsos e consertos à mão. Os clipes brutos dele, montados pela receita, passam na trava contra o mestre com um único conserto por comando (`clarao.py`). O que falta provar: uma pessoa nova, do começo ao fim, só pelo sistema (`scripts/cliente.ts`). `provada` guarda a aprovação do dono (palavras, data e a impressão digital do texto da receita): se o pedido, o serviço ou os trechos mudarem depois, a aprovação cai sozinha e o filme não é entregue. Enquanto for falso, não vender.

**Meta do dono (2026-12-22): o melhor vídeo pelo menor custo, perto de 5 US$ por cliente** (`tetoCliente`). É meta que avisa, não trava: parar no meio do filme gasta e não entrega nada. O que impede gasto sem fim é o limite de tentativas por peça. Para onde foram os 17,30: método reprovado 9,21; procura do método que acerta o rosto 1,73; clipes da pessoa que estão no filme 4,70; pedras realistas 1,50 (uma vez só, vão para o mestre); óculos 0,16. Um cliente custa **4,97 se nada for refeito**, mais cerca de 0,75 a 0,90 do auditor automático (estimativa somando as partes medidas): refazer uma imagem soma 0,09; `a1` ou `b`, 0,94; `a2`, 2,82. Estudar para abrir folga: o plano de costas do `a2` (uns 4 s, perto de 0,75) só mostra cabelo e nuca.

**Comando único do cliente:** `node scripts/cliente.ts <receita.json> <pasta do cliente>`. Faz tudo na ordem abaixo, julga cada peça, refaz a reprovada levando o motivo no pedido (até 3 vezes por imagem-chave e 2 por clipe) e para em `pendencia.json` quando precisa de uma pessoa. Rodar de novo continua de onde parou, sem pagar o que já está pronto. Até 2026-12-22 só foi testado com passos simulados.

**Auditor automático** (`scripts/auditor-auto.ts`, regras em `src/juiz.ts`, chamada em `scripts/olhar.ts`): um modelo de visão olha as fotos, cada imagem-chave, o pedido, a semelhança e o filme; um segundo modelo, de outra empresa, confirma ou derruba os achados médios. Achado grave nunca é liberado por máquina. Cada julgamento fica em `vereditos.jsonl` (cliente) e em `data/auditor.jsonl` (sem dado pessoal), para medir onde a receita falha. Ele não reescreve a receita: isso continua sendo desenvolvimento.

Calibração (2026-12-22, contra o que o dono já julgou):

| Material | Dono | Auditor |
|---|---|---|
| Semelhança, v6 | reprovou | reprovou 2 de 2 |
| Semelhança, v10c | nota 10 | aprovou 3 de 3 (7 a 8) |
| Imagens-chave da pessoa certa | aprovadas | aprovou todas (7 a 8) |
| Imagens-chave de outra pessoa | não se aplica | reprovou (3 e 3) |
| Fotos autorizadas / duas pessoas misturadas | não se aplica | liberou / segurou |
| Revisão, filme montado pela receita | não se aplica | liberou |
| Revisão, v6 | reprovou | segurou (1 achado médio) |
| Revisão, v10c (regra anterior) | nota 10 | **segurou errado**: voo refeito à mão |
| Pedido atual da receita | não se aplica | segura (2 graves, 4 médios) |

Limites: a amostra é pequena (um filme aprovado, um reprovado); a regra dos ferimentos foi ajustada nestes mesmos filmes e a reprovação do v6 depende dela; o controle com outra pessoa no filme inteiro não foi repetido com a regra final; quadro idêntico ao do mestre não é julgado de novo. Com a receita provada, os achados do roteiro já aceitos pelo dono deixam de segurar; os do pedido em si (`leitura`, `storyboard`) continuam segurando.

**Ordem dos passos** (também à mão, `node scripts/receita.ts ...`, cada passo barra o seguinte até ter nota de quem não fez): `preparar`; `chave` e `nota` para `b`, `a1`, `a2`; `pedido` e auditoria; `trocar` e `nota` por trecho, do mais barato ao mais caro; `montar`; `conferir`; semelhança; `emendas.ts filme`; `revisao-filme.ts`; `entregar`.

1. **Ficha do cliente completa antes de gastar:** adulto, autorização, 2 a 4 fotos (a primeira de frente, ao menos uma de perfil, 300 px ou mais), cabelo, barba, cor dos olhos, marcas e formato do rosto (`rosto`: nariz, testa, maxilar, bochechas, pescoço) por escrito.
2. **O que não mostra rosto não é gerado de novo:** 9,7 dos 33,7 s (pedras e voo) e toda a trilha vêm do mestre. As pedras realistas também: entram uma vez no mestre de venda, sem custo por cliente. O mestre atual ainda tem as pedras antigas.
3. **Os outros 24 s com rosto passam pela troca de pessoa em vídeo pronto** (`kling4trocaRef`): 4,70 US$ por cliente em 720p, em três trechos, mais as imagens-chave (0,09 cada tentativa, `nano3`). **Cada trecho leva uma imagem-chave**: um quadro do mestre já com a pessoa no traje (`chave-<trecho>.png`, feita a partir de `base-<trecho>.png`), conferida com as fotos antes de pagar o vídeo. As junções com o mestre ficam onde a cabeça está fora do quadro.
4. **Quatro travas antes de entregar, todas obrigatórias:** a semelhança (`semelhanca.json`, do auditor automático: compara cada trecho com as fotos, nota mínima 7, e responde se a pessoa se reconheceria), `receita.ts conferir` (o filme contra o mestre, segundo a segundo), `emendas.ts filme` e a revisão do filme (`revisao-filme.ts`). Rosto lado a lado com as fotos em todos os planos.
5. **Reprovou: refaz só o trecho, uma vez (clipe) ou até duas (imagem-chave), avisando se passar da meta.** Reprovou de novo: para e chama o dono; o cliente não recebe filme com defeito.
6. **O mestre de venda não pode ter o rosto de um cliente.** O da versão 12 tem; o primeiro teste troca esse rosto pelo do herói inventado, e o resultado aprovado vira o mestre.

| O que o dono apontou | O que barra hoje |
|---|---|
| Rosto muda de repente (v1) | `receita.ts conferir` aponta o salto; lição `rosto-igual-no-plano` |
| Arco travado, menos quadros, arranque brusco (v3 a v7) | ritmo contra o mestre; lição `camera-acelera-aos-poucos` |
| Vento e poeira nascem na emenda, pedras como foto (v7) | `emendas.ts filme`; lição `movimento-atravessa-a-emenda` |
| Corte para outro lugar e outra luz (v9) | cena diferente do mestre; lição `camera-leva-ao-detalhe` |
| Boneco levitando (v10 e v11) | voo vem pronto do mestre; lição `voo-pelo-estrago` |
| Chão intacto depois das rachaduras (v11) | vem pronto do mestre; lição `estrago-continua-la` |
| Não é a pessoa das fotos (troca v6) | trava de semelhança em `receita.ts entregar`; imagem-chave por trecho |
| Olho vesgo e ferimento andando no rosto (troca v6) | nada de retoque à mão no rosto; dois ferimentos fixos, descritos no texto e já na imagem-chave |
| Pedras lisas, com cara de jogo antigo (troca v6) | `kling4cena` com imagem de pedras reais; ficam no mestre de venda |
| Grupo de pedras surge no ar (troca v8) | lição `pedra-nasce-do-chao` |
| Cortes 2 e 4 quadros atrasados no clipe (troca v8) | `cortes` na receita: `montar` acha o corte no clipe e casa com o mestre |
| Luz do sol some de uma vez no plano de costas (troca v8) | `conferir` aponta o quadro; `scripts/clarao.py` suaviza sem custo |
| Música baixa ou sem força | o som é o do mestre, copiado sem mexer |

**Primeiro teste da troca (2026-12-21, só o giro, 5 s, 0,94 US$):** com outra pessoa, de cabelo curto e barba cheia, a câmera, a capa, a luz e o traje ficaram como no mestre (até 2 quadros de atraso), e a pessoa já é outra desde as costas. Lições:
- **O texto troca só a cabeça e a pele do pescoço**, cita só o que existe naquele trecho (`mantem`) e não tem negação; a ficha recusa "no", "not" e "without".
- **Barba e cabelo com comprimento e forma, não só cor:** "dense, with a few white hairs" virou barba comprida, pontuda e grisalha. Dizer o comprimento, o contorno no queixo e a cor, e deixar os fios brancos para as fotos.
- **Trecho longo com vários planos perde a roupa** (19 s, 3,57 US$ perdidos): num primeiro plano em que a capa cobre os ombros, o serviço trocou a armadura por xale e túnica e levou isso até o fim; os trechos de 5 s mantiveram tudo. Dividir nos cortes, descrever a roupa peça por peça e começar pelo trecho mais curto. A trava contra o mestre barrou sozinha.
- **Óculos se tiram nas fotos antes** (nano2, 0,08 por foto), nunca no texto do vídeo.
- **A trava contra o mestre mede o fundo e os ombros, não a cabeça:** no close a cabeça trocada ocupa mais de meia imagem, e média ou mediana acusavam cena errada. Conta o terço das regiões que mais se parece: pessoa nova até 14, versões reprovadas de 17 a 60, limite 16.
- **Arranque rápido se casa na montagem** (`acerto`, `usa`): o clipe do disparo veio 2 quadros atrasado e sem o mesmo borrão; escolher o quadro que mais casa com o mestre, sempre para a frente, e voltar ao mestre assim que o rosto sai.

**Primeiro filme inteiro com outra pessoa (2026-12-21, 9,37 US$ com 3,57 perdidos num trecho reprovado; consertos em `cenas/heroi-cliente-2/ferramentas/`):**
- **Dividir nos cortes e descrever gola, capa e peças resolveu a armadura.** Gerar primeiro o trecho curto e conferir antes de pagar o longo.
- **Olhos todos pretos no close:** causados pela ficha ("almost black"). A ficha agora recusa "black" nos olhos e o texto pede íris, pupila e branco. A trava contra o mestre não vê isso; o revisor precisa ampliar os olhos.
- **O cenário das cenas de costas mudou** (paredões altos e perto, céu claro): o texto só dizia "the cliffs". O `mantem` agora descreve o cenário, e na segunda tentativa ele veio certo.
- **Ferimentos diferentes entre trechos:** foram levados de um trecho a outro no PC, e o dono viu os machucados andando no rosto. Não repetir: ver a segunda tentativa.
- **Pausa antes do disparo quase parada** (cabelo curto não balança ao vento e tira o movimento que o mestre tinha): aproximação lenta de 7,5% nesse trecho, até o ritmo ficar igual ao do mestre.

**Segunda tentativa com a mesma pessoa (v8 a v10, 2026-12-22):**
- **O que deu a semelhança foi a imagem-chave junto com as fotos.** Só com fotos o serviço faz um homem parecido, não a pessoa. O trecho em que a câmera passa de lado leva também a chave de perfil. Notas de quem não fez o filme: 7 de lado, 7 no giro, 9 no close; de lado o rosto ainda sai mais magro e jovem.
- **Rosto errado se gera de novo, nunca se conserta à mão.** Olho e ferimento retocados no PC ficaram piores que o defeito.
- **Poucos ferimentos, pequenos e com lugar exato** (dois), iguais nas imagens-chave.
- **Imagem de fim só com o que o vídeo guia também tem.** A das pedras trazia umas doze que o mestre não tinha; o serviço as fez brotar no ar. Toda pedra tem de ser vista saindo do chão: conferir quadro a quadro de onde vem cada uma.
- **Conserto sem custo:** onde não há rosto, a parte de baixo da imagem pode vir do mestre alinhado, com emenda suave.
- **Mistura longa entre clipes desalinhados dobra a capa e os braços.** Alinhar tamanho, posição e tempo dos dois e trocar em 3 quadros, com o rosto fora do quadro; o atraso se recupera dentro da troca, senão aparece um salto.
- **A troca pode apagar um objeto que cruza a imagem em um só quadro.** Uma pedra que caía pelo topo passou a surgir no meio do ar. Comparar com o mestre, quadro a quadro, a entrada e a saída de cada pedra; o quadro que falta vem do mestre. As travas de emenda e de ritmo não pegam isto nem imagem dobrada: só o olho.
- **O clipe trocado atrasa os cortes** (2 e 4 quadros): achar os cortes no clipe antes de montar e escolher os quadros por eles, nunca no meio de um movimento.

**Entrega ao cliente** (`receita.ts entregar`, que só roda com a receita provada e sem mudança desde a aprovação, a revisão liberada e o filme igual ao mestre): `filme-full-hd.mp4` (1080 x 1920, para guardar e publicar) e `filme-para-mensagem.mp4` (720 x 1280, leve). Os trechos do cliente nascem em 720p e são ampliados, como na versão aprovada; em 1080p de origem custariam 7,05 US$ em vez de 4,70.

Prova das travas (2026-12-21): passam o mestre remontado e a cópia de celular; são barrados as versões 1, 7, 8, 9 e 10, um giro com quadros repetidos e um rosto que muda de repente. A média da imagem inteira deixava passar os dois últimos: a medida é por região e por quadro. Os limites da troca de pessoa ainda são estimativa, porque nenhum filme com outra pessoa foi feito pela receita.

Limite conhecido: a trava contra o mestre mede imagem e ritmo, não semelhança. A semelhança é julgamento de quem compara com as fotos, registrado em `semelhanca.json` e preso ao arquivo do filme. O corpo e a armadura são os do mestre; cliente com porte muito diferente ainda não foi testado.

## Modelo pronto com o rosto do cliente (compra simulada, 2026-12-21, US$ 5,50 de 7,00)

O filme da versão 5 (nota 9) refeito com as fotos de um cliente (frente, perfil, frente). Script `scripts/heroi-cliente.ts`, pedido `projetos/heroi-cliente-teste/pedido.json`, montagem `cenas/heroi-cliente-teste/montar.py` (a da versão 5 com os clipes dele). Ordem: trocar o rosto nos quadros-chave do modelo (nano2), revisor, gerar os planos do modelo com os mesmos textos, depois o arco e a corrente um por um, cada um partindo do último quadro real do anterior.

Lições (valem para toda venda com rosto de cliente):
- **Plano com rosto editado não leva imagem de fim** se começo e fim não forem o mesmo rosto: o vídeo transforma um no outro à vista (o dono viu no plano 2; refeito só com o começo). Qualquer diferença de rosto ou cabelo entre os quadros de um mesmo plano é grave.
- **Todo quadro editado é comparado lado a lado com as fotos do cliente** antes de seguir. A edição às vezes mantém o rosto do modelo (aconteceu duas vezes no close do plano 7).
- **Quando a edição insiste no rosto antigo, edite a partir de um quadro em que o cliente já esteja certo**, mudando só a expressão (o 7i saiu do 7f corrigido). Os quadros de um mesmo plano ficam com o mesmo rosto.
- **Olhos e pintas são pedidos como nas fotos**: cor exata da íris ("dark brown"; nunca "almost black", que pinta o olho inteiro de preto) e só as pintas que as fotos mostram; sem isso a edição clareia os olhos e espalha pintas.
- **Quadro com o rosto pequeno ou de costas: troca-se só a cabeça.** A edição do quadro inteiro reprocessa tudo (nitidez forçada, chão pintado); cole só a cabeça editada sobre o quadro original, com máscara suave.
- **No modo de referência, uma das referências do rosto é o próprio cliente tirado de um plano já gerado** (com os machucados e a luz do filme). Selfies cruas sozinhas dão rosto limpo e luz de quarto; o lado do rosto sem foto é inventado.
- **Texto de cliente descreve o cabelo dele** (os textos do modelo diziam "short dark hair").
- **O plano que termina antes de um corte seco já deixa a pose do plano seguinte** (no c3 ele ergue a cabeça no último segundo porque o plano 7 abre de cabeça erguida).
- **Planos aproveitados do modelo só se não mostrarem o rosto** (o disparo de 5 quadros ficou).
- Custo real: 12 imagens (0,96; 5 refeitas) e 8 vídeos (4,54), o plano 2 refeito.
- **Som: o vídeo vai mudo para a montagem e o som inteiro é uma trilha contínua à parte** (vento, efeitos e música), pedido do dono em 2026-12-21. O som de cada clipe cortado nas emendas aparece como corte seco no ouvido.
- **Medir a cadência de todo clipe de movimento** (diferença entre quadros pares e ímpares): o arco do cliente saiu com passos alternados (razão 1,17), o que dá a sensação de travado. Na montagem, um rastro de movimento leve (mistura com os vizinhos, sem tocar nas pontas) iguala a cadência sem custo.
- **Arco refeito (dono: "bonecão do posto" no começo do giro):** texto só com o positivo ("feet planted shoulder-width apart, weight even on both legs, knees straight, hips and shoulders square"), órbita "continuous, smooth, at a constant brisk speed like a camera on a crane", sem "slow", "statue" nem lista de negações. Saiu firme. O serviço ainda deu um passo maior a cada 4 quadros: a montagem refaz o tempo dos quadros (ver a nota de cadência abaixo). O arco passou pelo outro lado do herói; o close do plano 7 vai espelhado para olhar e machucados baterem.
- **Música no alto, crescendo com o herói** (dono: "nesse tipo de cena a música tá lá no alto... a tela até treme com o grave"): trilha pedida grande do começo ao fim (orquestra, órgão, coro, tambores, grave forte), grave reforçado na mistura e volume subindo por trecho até o máximo nas pedras; some no segundo antes do disparo e volta com ele. A ElevenLabs Music custou cerca de 360 créditos por faixa de 26 s (US$ 0,08); o gasto só aparece na conta minutos depois.
- **Cadência do movimento de câmera (dono: "como se o vídeo tivesse 25% menos quadros no movimento"):** no arco do Kling falta 1 quadro a cada 4 (medido pelo movimento da câmera: esse passo é cerca de 2 vezes os vizinhos; a diferença média entre quadros mostrava só 1,37 e enganou). O tempo certo do quadro k é `(k + floor(k/4))/30` segundos. Recolocar cada quadro nesse tempo e refazer a 24 quadros por segundo com `minterpolate` (`mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none`), sempre a partir do clipe original e numa passada só.
- **Câmera de operador humano: aceleração progressiva, nunca velocidade instantânea** (dono, sobre a versão 6: "a aceleração do movimento tem que ser progressivo, o que dá esses cortes é querer colocar uma velocidade na câmera com aceleração instantânea"). Receita sem custo, na versão 7, ainda esperando a nota dele:
  1. Medir o movimento da câmera, não a diferença entre quadros (que depende do conteúdo da imagem e fez três consertos parecerem prontos sem estar): aproximação e posição do herói de um lado, giro do fundo do outro.
  2. Arranque: se o plano anterior é parado e o seguinte já nasce andando, começar um empurrão digital suave cerca de 1 segundo antes da emenda, até chegar nela na mesma velocidade.
  3. Meio: suavizar a trajetória inteira (aproximação e posição) através da emenda, com um zoom pequeno que cobre a borda (máximo usado: 15%).
  4. Chegada: redesenhar o tempo dos quadros para o giro só cair, sem parar e andar de novo.
  5. Conferir no filme montado, quadro a quadro, a aceleração e não só a velocidade.
- **Movimento atravessa a emenda (regra com trava, dono, sobre a versão 7):** cada clipe nasce de uma imagem parada, que não diz a velocidade de nada; por isso vento, poeira, respiração e câmera nasciam na emenda, e no close final as pedras pareciam foto. O auditor só comparava imagens paradas e não via. Agora há três travas:
  1. **Antes de pagar:** todo plano em corrente declara em `sai` (no anterior) e `entra` (no seguinte) o mesmo estado de câmera, ar, corpo e coisas soltas. Diferente ou em branco, o laudo trava (`lerRitmo` em `src/auditor.ts`).
  2. **Na revisão:** as lições `movimento-atravessa-a-emenda` e `camera-leva-ao-detalhe` são perguntas obrigatórias.
  3. **Depois de montar, antes de mostrar a alguém:** `node scripts/emendas.ts filme <filme.mp4> <quadros das emendas>` mede um segundo de cada lado. Na versão 7 ele aponta sozinho os dois defeitos que o dono viu e deixa passar as emendas boas.
  4. **O filme inteiro passa pelo revisor** (`scripts/revisao-filme.ts`) antes de chegar ao dono. Nas versões 1 a 7 do cliente essa etapa foi pulada, e quem achou os defeitos foi o dono. A montagem (`montar-v8.py` serve de modelo) roda a conferência 3 sozinha e avisa "NÃO MOSTRAR" se houver emenda a ver.
- **Cor dos olhos escrita no texto e conferida no close contra a foto:** no close final os olhos castanho-escuros do cliente saíram claros. Pedir a cor pelo nome em todo plano de rosto; se sair errada, corrigir só a íris no computador, seguindo o olho quadro a quadro.
- **Conferir as pontas de todo clipe assim que chega** (`node scripts/emendas.ts pontas`, automático ao gerar): o modo de referência (`kling4arco`) pode não começar no quadro pedido. Se só o começo falhou, não refazer: ligar com um clipe curto do `kling4` com quadro real nas duas pontas (3 a 4 s, metade do preço). Texto que cita o que não está no quadro inicial (céu, por exemplo) faz o serviço trocar o fundo já no primeiro quadro.
- **Poder que carrega:** escrever em degraus (poeira, fendas, pedrinhas, pedras) e dizer para onde vão as pedras grandes (saem por cima do quadro), senão elas encolhem no ar.
- **Voo ou arranque ultrarrápido:** nunca cortar para um plano aberto de outro lugar ou de outra luz (dono, versão 9: destoa do resto do filme). Sair do próprio close: espera curta, ele some pela borda de cima em poucos quadros, e o que vem depois segue a regra do estrago, abaixo. Gerar em velocidade normal e acelerar na montagem **pulando quadros inteiros**; somar quadros cria contorno duplo, porque o clipe já vem com borrão. A pancada do som cai no arranque, e a trilha é deslocada junto.
- **Voo se mostra pelo estrago, não pelo corpo** (dono, versão 11 reprovada: "parecendo um filme dos anos 80"; referência dele: o salto de Hancock, 2008). Corpo inteiro, nítido e no centro do céu liso sempre fica falso. A ordem que funciona, em cerca de 2,5 s:
  1. ele se abaixa e sai do quadro; o quadro fica vazio por meio segundo;
  2. passa para cima em 2 ou 3 quadros, só borrão;
  3. corte seco para o chão visto de longe: 1 quadro com o lugar intacto e, no seguinte, o solo explode (placas, pedras, onda de poeira). Ele não aparece;
  4. corte para cima, olhando para baixo: ele rompe a poeira, cresce e passa pela câmera em 4 ou 5 quadros, com o chão rachado ficando para trás;
  5. borrão, e do chão ele já é um ponto longe, com o rastro e algo grande e próximo na frente (parede, borda) para dar escala.
  Corte aqui é bom: é causa e efeito, no mesmo lugar e com a mesma luz. Velocidade vem do que passa perto da câmera, da câmera que se atrasa e do ponto que já está longe. Nunca pintar cabelo ou rosto por cima para salvar um clipe: se o corpo saiu errado, não usar.
  Lições da versão 12: a imagem de partida da vista de cima vai **sem ninguém**, só com a coluna de poeira (corpo em pé na imagem, mesmo borrado, vira levitação); no texto ele é "a dark shape… seen only as a streak". Pedir um ponto cruzando o céu gera míssil em chamas: pedir só o efeito (vento que empurra e abre a fumaça) e pôr o risco dele na montagem. Dos 4 s de cada clipe entram 0,6 a 1,8 s: explosão pulando quadros (cerca de 2 vezes mais rápida), passagem pela câmera com borrão que nasce da cratera, golpe com 3 quadros de fusão, borrão e tranco para esconder o salto.
- **Chão intacto depois das rachaduras:** se a poeira vai baixar e mostrar chão liso, a câmera sobe antes, com um recorte preso ao topo do quadro que cresce e volta a zero aos poucos (sem gerar de novo).
- **Escolher a emenda onde tudo já se move:** terminar o clipe novo num quadro do clipe seguinte que já tem vento e poeira, e não no primeiro quadro dele. E cortar o plano anterior no instante em que a câmera assenta, não depois de ela ficar parada.
- **Olhar cabelo e roupa quadro a quadro nos últimos 25% do clipe de giro:** no arco do cliente a franja some em cerca de 4 quadros, já no clipe original. Tempo e câmera não consertam isso; só gerando de novo. Conferir antes de aceitar o clipe.

## Primeira produção feita pelo sistema sozinho (outra pessoa, 2026-12-22, US$ 11,02 de 12)

`scripts/cliente.ts` levou as 2 fotos até o filme em `cenas/heroi-cliente-3/filme.mp4`; o maestro só supervisionou. Notas do juiz: 7 na abertura, 7 no giro, 8 no close, 7 no filme inteiro. O filme está em US$ 11,02 no livro-caixa da pasta, mas a fal cobrou **US$ 14,33** no dia: 7,14 de vídeo, 6,27 de conferência e 0,91 de imagem. A diferença é quase toda calibração do juiz em outras pastas (cerca de 3,17). O clipe da abertura foi feito 4 vezes (3 a mais, cerca de US$ 2,80). Numa passada só, sem refazer nada, a estimativa é de **US$ 5,60 a 5,70**, e não os 5,15 ditos antes. O livro anota o vídeo uns 5% acima do cobrado e a conferência uns 10% abaixo; no total quase se compensam. **Falhou na capa** (abaixo).

O que deu errado e a regra que fica:
- **A roupa também é julgada, contra o modelo e com o herói de costas.** A capa saiu aberta, mostrando a armadura das costas (segundos 4 a 10), e faltou no ombro da abertura. Os juízes só olhavam rosto e ferida, e a revisão do filme também não viu; quem viu foi a supervisão. Agora cada clipe é comparado com o mesmo quadro do modelo (`roupa` na receita, `julgarRoupa`; cerca de US$ 0,07 por filme). Prova única: reprova este filme e aprova o de nota 10.
- **Peça de roupa se descreve pelo que cobre, não só por onde fica.** A imagem-chave tinha a capa certa; o vídeo a perdeu. O texto dizia só "a capa atrás dos ombros"; agora diz que cobre as costas inteiras, num pano só. O texto novo ainda não foi testado em geração.
- **O lugar da ferida vem da imagem de partida; mudar o texto não a move** (4 imagens perdidas). Funciona em dois passos: limpar o rosto e depois pôr a ferida por pontos de referência, com o close aprovado ao lado.
- **Nunca refazer um clipe sem corrigir antes a imagem-chave dele:** o erro volta e custa US$ 0,94.
- **De perfil, um só juiz decide o lugar da ferida; o rosto continua com os dois.** Vale também quando a ferida vem escrita na lista de defeitos: isso reprovou um clipe bom.
- **Juiz novo se calibra em filmes que o dono já julgou** (um reprovado e um nota 10) antes de valer.
- **Quadros de perfil sozinhos não separam a pessoa de um parecido;** é preciso ter um de frente.
- **A barba tende a sair mais densa e a mandíbula mais marcada que nas fotos.** Conferir sempre.
- **A ficha automática esqueceu pintas pequenas e sobrancelhas grossas.** Conferir contra as fotos.
- **Pedaço aproveitado de outro filme troca exatamente num corte.** As pedras boas do filme nota 10 entraram no modelo assim, sem custo.

Ainda por resolver:
- **A nota oscila na linha de corte:** o mesmo clipe da abertura recebeu 7 e 7, depois 7 e 6, e o maestro o aceitou por cima do juiz. Isso acabou (dono, 2026-12-22: em produção não há sessão conferindo). Regra fixa agora: nota 6 de semelhança **sem nenhum defeito** ganha mais duas leituras, uma vez só, e vale a maioria; defeito, ferida ou roupa errada reprova na hora. Testada com respostas simuladas; falta provar numa produção paga.
- **Teto de tentativas que não recomeça:** 3 imagens-chave e 2 clipes por trecho no pedido inteiro, mesmo que a imagem-chave seja trocada no meio ou o comando rode de novo. O clipe refeito leva no texto o motivo da reprovação. Filme já reprovado não é julgado de novo, e o filme inteiro não paga outra vez a conferência dos clipes já aprovados.
- **Acabaram as tentativas:** o pedido para com `pendencia.json` e o filme não é entregue. A melhor tentativa abaixo da linha não sai: a primeira abertura era melhor que a segunda, mas nenhuma das duas passava.
- **O auditor do pedido volta a reclamar de texto já provado.** Aprovar o texto uma vez por versão da receita, também na parte de leitura, depois do sim do dono.
- **Planos de costas não mostram o rosto:** estudar se podem vir prontos do modelo, o que evitaria o erro da capa e baratearia o giro.

## Primeira parada do sistema sem ninguém por perto (filme do dono, 2026-12-22)

A produção parou sozinha na auditoria do pedido, com US$ 0,94 gastos e nenhum clipe pago. Os motivos eram reais:

- **A receita se contradizia:** pedia capa "sem rasgo" quando a do modelo tem a barra gasta, e pedia pálpebra e olhar das fotos quando eles vêm do vídeo. No filme anterior isso foi aceito à mão, e o aceite escondeu o defeito. Por isso o maestro não aceita mais nada à mão em produção.
- **As imagens dizem só como a pessoa é.** Pose, expressão, olhar, boca e abertura das pálpebras vêm só do vídeo, quadro a quadro.
- **Pinta do lado errado:** a ficha automática trocou esquerda e direita e o erro foi parar nas imagens-chave. Agora esquerda e direita são sempre as da própria pessoa, e um segundo modelo confere as marcas antes da primeira imagem.
- **Imagem feita com texto antigo é refeita** (`textos.json`), sem contar como reprovada. Exceção: quando o clipe dela já foi aprovado.
- **Troca de trecho em corte visível** é dita na receita (`trocaNoCorte`), para o auditor não achar que é um plano contínuo.
- O texto do trecho mais longo fica perto de 2.300 letras: sobra espaço para levar o motivo de uma reprovação dentro das 2.500 do serviço.

## Segunda parada do sistema (filme do dono, 2026-12-22)

Nenhum vídeo tinha sido pago. Duas causas:

1. **Texto exigindo brilho nos olhos.** A troca pedia um brilho claro no olho sempre que ele estivesse aberto e, ao mesmo tempo, a luz do modelo. Regra: nos clipes, a luz dos olhos é a do modelo; brilho só se pede na imagem-chave. O pedido de trocar a cabeça "em todos os quadros" virou "onde ela aparece", para não adiantar a revelação do rosto.
2. **Imagem-chave aprovada pelo juiz com uma ferida faltando.** A auditoria do pedido achou, mas só sabia parar. Agora defeito só de imagem devolve aquela imagem como reprovada, com o motivo, e ela é refeita dentro das 3 tentativas; depois a auditoria roda de novo. Defeito de texto continua parando, porque é da receita e vale para todos os clientes.

## Terceira parada do sistema (filme do dono, 2026-12-22)

Os três clipes passaram no juiz de semelhança, mas nenhum encaixa no filme aprovado. Duas causas:

1. **Corte atrasado.** No trecho a1, o serviço pôs o corte 11 quadros depois do lugar, fora da procura de 6. O corte em si é limpo. A procura passou para 14 quadros.
2. **A comparação de graça vinha por último.** O juiz pago olha a pessoa; enquadramento, fundo, capa e ritmo só eram medidos no filme montado, com tudo pago, e a falha só sabia parar. Agora `conferirClipe` monta cada clipe sozinho sobre o modelo assim que ele chega: se não encaixa, volta como reprovado, gasta uma tentativa, não paga o juiz e não paga o clipe seguinte. Numa retomada, os clipes que já existem são conferidos antes de qualquer gasto.

Os limites não foram afrouxados: os três clipes do cliente anterior passam, e os três do dono são reprovados (a1 e b por enquadramento e cena; a2 só por um brilho que apaga de repente no quadro 196).

**Conferência ajustada em 2026-12-23 (sem gasto), depois de o dono aceitar um filme que ela barrava.** Os limites são os mesmos; mudou o que conta como defeito:
- **Cenário:** quando a diferença passa de 16, o sistema procura a aproximação (até 25%) e o deslocamento em que o fundo volta a bater. No filme aceito cai de 22 para no máximo 15,2: era só a câmera mais perto. No filme reprovado com outro cânion continua em até 21,5.
- **Ritmo:** ritmo baixo só conta se faltarem mais de 3 tons por quadro, ou se cair abaixo da metade. No fim da aproximação ao rosto a câmera já está parando nos filmes aprovados.
- **Salto:** capa ou braço que entra pela borda em dois quadros seguidos não é salto. No meio da imagem, num quadro só ou piscando, continua sendo.
- **Prova:** passam o modelo e os quatro filmes de pessoas aceitos; são barrados as versões 1, 7, 8, 9 e 10, as duas reprovadas da segunda pessoa e a montagem com o clarão. As versões 9 e 10 caem pelo tamanho e pelos trechos fixos, quase nada pela troca.
- **O que ela não vê:** rosto, feridas e cabeça colada. Isso é dos juízes pagos. A folga é pequena (15,2 para um limite de 16) e foi medida em poucos filmes.
