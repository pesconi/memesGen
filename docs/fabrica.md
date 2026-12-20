# A fábrica: do pedido ao filme, e como isso vira um aplicativo

Escrito em 2026-12-18, com o vídeo-prova de Natal ainda em produção (tomada 1 pronta, tomadas 2 a 4 por gerar). Pedido do dono: registrar tudo o que foi feito para chegar ao vídeo e pensar como um cliente real fará o mesmo num aplicativo web. Nas palavras dele: "imagens foram mostradas como storyboard, eu fiz as escolhas, elas foram aprimoradas, mexi novamente no roteiro, fiz alterações para continuidade das cenas, esse tipo de edição que quero para essa nossa fábrica".

Detalhes técnicos e medidas de cada rodada: `projetos/natal/prova-quadros.md`. Roteiro atual: `projetos/natal/roteiro-v4.md`. Visão de produto: `docs/visao-produto.md`.

**Quem é "a pessoa" na tabela:** quem está no papel do cliente. O dono aprovou história e gastos; o cliente 1 julgou o próprio rosto.

**Legenda:** *medido* = aconteceu nesta produção; *cálculo* = conta com preço publicado; *proposta* = ainda não existe.

---

## Parte 1. O que fizemos, na ordem em que aconteceu

| # | Passo | O que a pessoa fez | O que mudou por causa dela | Gasto acumulado (US$, medido) |
|---|---|---|---|---|
| 1 | Roteiro escrito pelo estúdio (v3, 20 cenas) | leu o resumo | pediu mais custo/benefício: acertar a imagem antes de pagar vídeo | 0 |
| 2 | Fotos de referência | mandou fotos e um vídeo curto | base do rosto | 0 |
| 3 | **Teste do rosto:** as mesmas 3 expressões em 2 modelos de imagem | escolheu um: "parece realmente eu"; o outro "ficou parecendo outra pessoa" | define o modelo de imagem do pedido inteiro | 1,16 |
| 4 | **Storyboard com qualidade final:** 23 quadros numerados e uma prévia animada com legendas | apontou 2 quadros que causavam "estranheza", sem saber explicar por quê | só esses voltaram | 3,92 |
| 5 | **Variantes lado a lado** dos quadros apontados | mandou mais 6 fotos, com as expressões que faltavam, e escolheu por letra | 2 das 3 escolhas vieram das fotos novas | 5,75 (com o passo 6) |
| 6 | **Dois clipes de teste**, os mais arriscados: o rosto em movimento e a fala | aprovou os dois: "sou eu, certeza" | libera o resto | incluído acima |
| 7 | **Primeira versão completa** (35 s) | **rejeitou a montagem:** cortes marcados, sem continuidade | o problema era o roteiro, não as imagens | 13,92 |
| 8 | **A pessoa reescreveu a história** com as palavras dela | contou o filme em um parágrafo | roteiro v4 | 13,92 |
| 9 | Ensaio em modelo barato | não chegou a ver | o modelo ignorou o quadro inicial em 10 de 12 trechos; descartado | 15,88 |
| 10 | **Continuidade:** a pessoa propôs primeiro e último quadro por cena, cenas de conexão e plano-sequência | deu o método | cadeia de 14 quadros, 4 tomadas longas, prévia de 45 s | 16,36 |
| 11 | **Primeira tomada longa** (11 s), usada como teste | liberou o resto | saiu sem corte, em uma geração | 18,09 |
| 12 | Tomadas 2 a 4, uma por vez, e montagem | em andamento | | máximo liberado: 28,09 |

Fora desta conta: os testes de serviços feitos antes, cerca de 20,60 US$.

### O que aprendemos

1. **Errar em imagem é barato; errar em vídeo, não.** Uma imagem custa 0,04 a 0,08; uma tomada de 11 s custa 1,73.
2. **As pessoas sabem apontar, não explicar.** "Não sei explicar o que falta neles." A resposta certa é mostrar opções com letras, nunca perguntar o motivo.
3. **Só a própria pessoa julga o próprio rosto.** O estúdio errou o palpite sobre o quadro 2.
4. **As fotos certas valem mais que ajustes de texto.** Pedir já no começo: frente, três quartos, sorriso, susto e sério.
5. **Aprovar quadros não aprova a história.** Os 23 quadros agradaram e o filme foi rejeitado. A história precisa de aprovação própria, e a prévia em movimento precisa mostrar as passagens entre cenas, não só as cenas.
6. **A pessoa conta a história melhor do que nós.** O parágrafo dela (passo 8) devia ter sido o passo 1.
7. **Continuidade se desenha antes de gerar:** poucas tomadas longas, pessoas juntas no quadro, o último quadro de um trecho igual ao primeiro do seguinte, planta do cenário fixa.
8. **Conferir a cadeia antes de pagar.** Mão a mais, bilhete que some, prato que esvazia e pessoa que muda de lugar já estavam nas imagens.
9. **O rosto vem sempre das fotos originais,** nunca de uma imagem já gerada.
10. **Consertar na montagem antes de gerar de novo.** A mão a mais saiu com uma aproximação de câmera, sem custo.
11. **Alguém esperando sem saber é o maior atraso.** Aviso e lembrete fazem parte do produto. Saldo do fornecedor também: a produção parou por falta dele.

---

## Parte 2. O processo padrão (a ordem que devíamos ter seguido)

Cada etapa tem um resultado que a pessoa vê, uma ação simples e uma trava: a seguinte não começa sem a anterior aprovada.

| Etapa | A pessoa vê | A pessoa faz | Custo por pedido |
|---|---|---|---|
| **1. A história** | perguntas curtas e, no fim, a história em um parágrafo | conta com as palavras dela; corrige até dizer "é isso" | centavos (texto) |
| **2. As pessoas** | lista das fotos que faltam, com exemplos | envia fotos e confirma a autorização de cada pessoa | zero |
| **3. Você na cena** | o rosto de cada pessoa em 3 expressões, em 2 versões | escolhe "sou eu" | 0,24 por pessoa, com 6 imagens (cálculo) |
| **4. O storyboard** | os quadros na ordem, numerados, com as falas embaixo | toca no quadro: aprovar, trocar ou comentar | 1 a 2 (cálculo) |
| **5. A prévia animada** | o filme em imagens, com música, legendas e as passagens | aprova a história e o ritmo; pode mudar cena, fala ou ordem | zero |
| **6. A primeira tomada** | alguns segundos do filme de verdade | confirma que se reconhece em movimento e aprova a voz | 1,73 (medido) |
| **7. O filme** | o filme completo | aprova ou marca um momento para corrigir | 5,34 para as outras 3 tomadas (cálculo) |
| **8. A entrega** | o arquivo e a data em que as fotos serão apagadas | baixa e compartilha | zero |

**Custo de um pedido no método do plano-sequência (cálculo):** cerca de 9 US$ se tudo sair de primeira e perto de 12 a 13 com metade das tomadas repetida. Isso é **mais do que a conta feita para o nível Simples**, que supunha só 4 cenas curtas refeitas por cliente (cerca de 5 US$). Na história contínua, o cliente está em todas as tomadas, então todas são refeitas.

**Como baixar sem perder a continuidade (proposta, não testada):** escrever cada modelo de filme com tomadas inteiras sem cliente, feitas uma vez e usadas em todos os pedidos, e emendar com as do cliente num quadro em que ele ainda não aparece.

---

## Parte 3. O aplicativo

### 3.1 A ideia central: a Sala do Filme

Cada pedido é uma página com link privado, feita para o celular. No topo, uma linha mostra as 8 etapas e **de quem é a vez: sua ou do estúdio**. Não há editor de vídeo nem caixa para escrever comandos de IA. A pessoa só faz quatro coisas:

1. **Contar**, por texto ou áudio.
2. **Escolher** entre opções com letras.
3. **Apontar** um quadro, uma fala ou um segundo do filme e dizer "isto me incomoda", com explicação opcional.
4. **Aprovar.**

### 3.2 Como cada pedido de mudança é tratado

| A pessoa diz | O sistema faz | Volta para |
|---|---|---|
| "Não sou eu" num quadro | 3 variantes a partir das fotos; se faltar expressão ou ângulo, pede a foto | etapa 4, só esse quadro |
| "Algo está estranho" | variantes lado a lado, sem pedir motivo | etapa 4, só esse quadro |
| "Quero outra fala" | troca o texto; avisa se a tomada já foi gerada | etapa 5, ou tomada refeita |
| "Quero mudar a história" | nova versão do roteiro e lista do que muda e do que se aproveita | etapa 1 |
| "Está cortado", "não flui" | revisa as passagens entre cenas, não as imagens | etapa 5 |
| Comentário num segundo do filme | o estúdio tenta primeiro resolver na montagem | etapa 7 |

**Regra de ouro:** antes de confirmar, a tela mostra o efeito da mudança: "isto refaz 2 quadros; o resto fica igual" ou "isto refaz uma tomada já pronta e usa 1 das suas mudanças". Mudar na imagem é leve; mudar depois do vídeo conta no limite do nível.

### 3.3 O que existe por trás

Um pedido é uma **árvore de peças com versões**:

```
pedido
 ├─ história (v1, v2…)          texto aprovado pelo cliente
 ├─ pessoas                     fotos, papel, autorização, rosto aprovado
 ├─ cenário e planta            onde cada um fica, lado da câmera, objetos
 ├─ cadeia de quadros           0a → 1a → 1b …  (cada quadro com versões)
 ├─ tomadas                     quadros que usa, fala, voz, tentativas
 └─ montagem                    som, legendas, cartão, versões do filme
```

- **Estado de cada peça:** na fila, gerando, em conferência do estúdio, esperando o cliente, aprovada, vencida.
- **Dependência:** quando uma peça muda, só as que dependem dela ficam "vencidas". É isso que permite mexer no roteiro sem recomeçar.
- **Nada aprovado é sobrescrito.** Toda versão fica guardada, com quem aprovou e quando.
- **Livro de gastos por pedido,** com teto. O programa recusa a chamada que passaria dele. Antes de abrir uma tomada, confere também o saldo do fornecedor.
- **Conferência antes do cliente:** lista fixa (mãos, dentes, objetos que somem, lugar das pessoas, luz, texto, emendas, fala transcrita). O que a máquina não garante vai para o dono.
- **Painel do dono:** fila do que espera por ele, com aprovar, refazer e comentar. Continua valendo a regra de que ele vê todo vídeo antes do cliente.
- **Avisos:** mensagem quando é a vez da pessoa, com até 3 lembretes.

### 3.4 O que já temos e o que falta

| Parte | Já existe | Falta |
|---|---|---|
| Gerar imagem e vídeo, com livro e teto | `scripts/video-pago.ts`, `quadros-prova.ts`, `tomadas-prova.ts` | tirar do código o que é só deste filme e ler de um arquivo de pedido |
| Cadeia de quadros e emendas | `ensaio-prova.ts`, `emendas.ts` | o mesmo |
| Prévia, som, legendas, cartão | `montagem-sequencia.ts`, `som-prova.ts`, `acabamento.ts` | o mesmo |
| Fila e banco | `src/fila.ts`, `src/db.ts`, `src/servico.ts` | estados e versões de pedido; hoje a fila serve a geração no PC |
| Autorização das pessoas | `src/consentimento.ts` | versão por página, uma confirmação por pessoa |
| História a partir da conversa | feito à mão nesta conversa | uma API de IA contratada para uso comercial (a assinatura pessoal não serve: ficha C6) |
| Sala do Filme e painel do dono | primeira versão, só no PC (parte 8) | hospedagem, aviso ao cliente e ligação com a geração paga |
| Pagamento | página de venda em rascunho; Stripe escolhida | conta, cobrança e retorno automático |
| Hospedagem | nada | servidor pequeno para página, banco e montagem; o PC de casa não deve receber clientes |

### 3.5 Cuidados que entram desde o primeiro dia

- Fotos e filmes em área privada, com link que expira; nunca no Git nem em endereço público adivinhável.
- Só adultos, com a confirmação de autorização de cada pessoa **antes** do envio da primeira foto a um fornecedor. A tela diz que as fotos vão para serviços externos de IA.
- Apagar do nosso lado em 30 dias (regra N4) e pedir o apagamento no fornecedor. Não prometer o que o fornecedor não garante.
- Rosto de pessoa real não ganha voz inventada (regra do dono). Só personagens falam.
- Recusa de nudez, humilhação, famosos, marcas e uso da imagem de alguém contra a vontade dela, com conferência humana.
- O texto do cliente é conteúdo, nunca ordem para o sistema: não muda preço, teto nem regra.
- Aviso "Feito com IA" no filme.

### 3.6 Em que ordem construir

| Fase | O que fica pronto | O que prova |
|---|---|---|
| **1. Pedido em arquivo** (feita em 2026-12-18, parte 7) | o filme de Natal roda a partir de um arquivo de pedido, sem nome nem cena fixos no código | que outra família pode ter o mesmo filme trocando só os dados |
| **2. Sala do Filme, com link privado** (primeira versão, só no PC, em 2026-12-18, parte 8) | etapas 3 a 7 no celular: escolher por letra, apontar quadro, aprovar; o estúdio opera por trás | que um conhecido chega ao filme sem conversar com o dono |
| **3. História e fotos pela página** | entrevista, fotos e autorizações sem ajuda | que o pedido nasce completo |
| **4. Pagamento e abertura ao público** | cobrança, limites por nível, avisos e apagamento automáticos | que o dono só confere |

Os **5 primeiros pedidos, de conhecidos**, passam pela fase 2. É neles que se medem o custo, o tempo do dono e as mudanças por pessoa. Antes da fase 4: contabilista, advogado, conta de pagamento e chaves próprias do projeto.

### 3.7 Decisão que é do dono: quando o cliente paga

**Decidida em 2026-12-20 (REV3): o cliente paga tudo ao confirmar o pedido, antes de enviar as fotos.** As opções abaixo ficam como histórico.

A regra era "paga depois da prévia, sem sinal". A palavra "prévia" agora pode ser duas coisas com custos bem diferentes:

| Opção | O que o estúdio arrisca por desistência | Para o cliente |
|---|---|---|
| **A. Paga depois de aprovar o storyboard e a prévia animada (recomendada)** | cerca de 1,50 a 2,50 US$ (cálculo) | já se viu na cena e já viu a história inteira |
| B. Paga depois do filme pronto | cerca de 9 a 13 US$ (cálculo) | risco zero, mas cada desistência leva o lucro de outra venda |
| C. Paga um sinal antes de começar | quase nada | mais difícil de convencer, porque a marca é nova |


---

## Parte 4. A base construída (2026-12-18)

O dono aprovou começar ("Sim, pode começar"). Esta parte registra o que já existe em código, sem página web, sem geração e sem ligação com as ferramentas do vídeo-prova. As decisões técnicas são do maestro.

### 4.1 Onde está

| Arquivo | O que faz |
|---|---|
| `src/pedido.ts` | o pedido como árvore de peças com versões, estados, dependências, efeito da mudança e autorização das fotos |
| `src/gastos.ts` | livro de gastos e teto por pedido |
| `src/orcamento.ts`, `dados/orcamento.json` | custo, preço e sobra por duração; cada número com a origem (medido, publicado, suposto ou do dono) |
| `scripts/orcamento.ts` | mostra as tabelas: `node scripts/orcamento.ts [pessoas] [idiomas] [BR\|US] [cartao\|pix]` |
| `dados/exemplos/pedido-silva.json` | pedido fictício da família Silva, com a troca de quadro e a mudança de história |
| `test/pedido.test.ts`, `gastos.test.ts`, `orcamento.test.ts` | as provas |

### 4.2 Regras do pedido

1. **Mudança nasce como candidata.** A versão aprovada continua valendo até a pessoa aprovar a nova. Desistir no meio não estraga nada.
2. **Dependência pode ser de uma parte.** Uma tomada depende da fala da cena dela, não da história inteira. Por isso, mudar uma fala não refaz quadro nenhum, e mandar mais fotos sem mudar o visual não refaz nada.
3. **O efeito é mostrado antes e conferido depois.** `prever` diz o que se refaz, o que se aproveita e quanto custa; `propor` só aceita a previsão que a pessoa viu. Se o pedido mudou nesse intervalo, a tela mostra de novo.
4. **Versão gravada não muda.** O próprio banco recusa alterar conteúdo, resultado, quem aprovou e quando. Uma versão substituída passa a "vencida", mas guarda a aprovação.
5. **Uma porta só para produzir:** `iniciar`. Recusa se falta aprovar a peça anterior, se há uma mudança em aberto que tornaria o trabalho inútil, se falta a autorização de alguém ou se passa do teto.
6. **Fotos:** a porta percorre todas as pessoas de quem a peça depende, mesmo de longe (a tomada leva o rosto pelos quadros), e devolve a lista das fotos liberadas. Quem envia ao fornecedor só pode usar essa lista. Uma autorização retirada no meio do pedido para as etapas seguintes.
7. **Dinheiro:** reserva antes da chamada, em milionésimos de dólar. Sem teto definido, nada se gasta. Falha sem certeza da cobrança conta como cobrada.

No exemplo da família Silva, trocar um quadro antes do vídeo custa 0,24 US$ (3 opções) e não perde nada pronto. Mudar o final da história com o filme pronto refaz 1 quadro, 1 tomada e a montagem: 1,34 US$, contra cerca de 5 US$ para refazer tudo.

### 4.3 Orçamento por duração

3 pessoas, 1 idioma, cliente no Brasil, cartão, **hipótese prudente de impostos** (IVA de 23 % mais 10,5 % do imposto brasileiro de 2027). Valores em US$.

| Filme | Tomadas | Geração | Custo | **Preço (custo × 2)** | Em R$ | Taxas | Impostos | **Sobra** | Preço de empate | Preço para a sobra ser igual ao custo |
|---|---|---|---|---|---|---|---|---|---|---|
| 15 s | 2 | 25 min | 6,18 | **12,37** | 70,76 | 1,17 | 3,61 | **1,40** | 10,24 | 19,66 |
| 30 s | 3 | 35 min | 10,33 | **20,66** | 118,19 | 1,60 | 6,03 | **2,70** | 16,56 | 32,29 |
| 45 s | 5 | 50 min | 14,36 | **28,71** | 164,24 | 2,01 | 8,38 | **3,96** | 22,69 | 44,55 |
| 60 s | 6 | 59 min | 18,50 | **37,00** | 211,66 | 2,44 | 10,80 | **5,26** | 29,00 | 57,18 |
| 90 s | 9 | 1,4 h | 26,67 | **53,34** | 305,14 | 3,28 | 15,57 | **7,81** | 41,44 | 82,07 |
| 5 min | 28 | 4,1 h | 84,22 | **168,44** | 963,59 | 9,21 | 49,18 | **25,83** | 129,11 | 257,39 |
| 2 h | 655 | 93,7 h | 1.972,44 | **3.944,88** | 22.567,32 | 203,70 | 1.151,87 | **616,87** | 3.005,26 | 6.009,70 |

- **O dobro do custo não deixa 100 % livres.** Taxas e impostos levam de 36 a 39 % do preço nos filmes de até 45 s. Num filme de 45 s sobram 3,96 US$, ou 6,97 US$ para cliente nos Estados Unidos. Ainda faltam o imposto sobre o lucro e o tempo do dono.
- **O cliente no Brasil paga mais 3,5 % de IOF** por cima do preço.
- **Geração** é só a máquina trabalhando, uma tomada por vez, com a metade repetida. Não inclui conferência, espera pelo cliente nem montagem.
- **Nada acima de 45 s foi feito.** As linhas longas são só a mesma conta esticada. O filme de 2 h são 655 tomadas para conferir, e o rosto e a história teriam de se manter por todas elas.

**Falta confirmar ou medir:** IVA de 23 % ou 0 % (contabilista); imposto brasileiro de 2027, com base, isenção e quem recolhe (contador no Brasil); Pix liberado na conta (Stripe); repetição de quadros e tomadas, parte refeita por idioma, tempo por imagem, custo do roteiro e custo fixo (5 primeiros pedidos); 4 min por tomada, que foi medido uma vez só.

### 4.4 Reserva no cartão e cobrança pequena (Stripe)

Documentação lida em 2026-12-18; as páginas não mostram data de atualização. Nenhuma conta ou chave foi criada.

| Pergunta | Resposta | Página |
|---|---|---|
| Dá para reservar agora e cobrar depois? | Sim, no cartão. Na compra feita pelo cliente na página, a reserva dura **7 dias**; depois é cancelada e o dinheiro volta | [reserva](https://docs.stripe.com/payments/place-a-hold-on-a-payment-method) |
| Dá para cobrar só uma parte? | Sim, uma vez; em geral o resto da reserva é solto | a mesma |
| E mais de 7 dias? | Até 30, conforme a bandeira, mas o recurso é dos planos de taxa detalhada (IC+); no plano comum é preciso pedir ao suporte | [reserva estendida](https://docs.stripe.com/payments/extended-authorization) |
| Funciona com Pix? | **Não.** O Pix não aceita reserva | [Pix](https://docs.stripe.com/payments/pix) |
| Vale para conta de Portugal? | O Pix lista Portugal entre os países aceitos. Para a reserva estendida, a página diz não haver restrição de região. Para a reserva comum, não achamos restrição na página lida | as duas acima |
| Soltar a reserva custa? | Cancelar antes de concluir não tem custo. **Devolver depois de cobrar não devolve a taxa** | [devoluções](https://docs.stripe.com/refunds) |
| Menor valor aceito | 0,50 em dólar, real ou euro | [moedas](https://docs.stripe.com/currencies) |
| Taxas em Portugal | Cartão de fora da Europa: 3,15 % + 0,25 €. Pix: 2 % + 1,5 %. Conversão: mais 2 % | [cartão](https://stripe.com/pt-pt/pricing), [Pix](https://stripe.com/pt-pt/pricing/local-payment-methods) |

Quanto fica de uma cobrança pequena, com os impostos da hipótese prudente e antes do custo do roteiro:

| Cobrança | Cartão, Brasil | Pix, Brasil | Cartão, Estados Unidos |
|---|---|---|---|
| 2 US$ (R$ 11,44) | taxa 0,37 (19 %), ficam **1,05** | taxa 0,11 (6 %), ficam **1,31** | taxa 0,37 (19 %), ficam **1,26** |
| R$ 19,90 (3,48 US$) | taxa 0,45 (13 %), ficam **2,02** | taxa 0,19 (6 %), ficam **2,27** | — |

**Conclusão técnica:** duas cobranças separadas, e não reserva. A reserva não existe no Pix, vence em 7 dias e exigiria saber o preço antes de existir roteiro. Com duas cobranças, a segunda sai com o preço calculado sobre a história aprovada.

### 4.5 O que os 2 US$ pagam

O que fica deles (1,05 a 1,31 US$) cobre o texto do roteiro, estimado em 0,10 a 0,20 US$. **Não cobre os rostos e o storyboard,** que em 45 s custam perto de 3,10 US$ nesta conta. Então o segundo pagamento vem antes do storyboard, e a pessoa paga o filme **sem ainda ter se visto nele**. Isso muda a opção A da seção 3.7 (pagar depois da prévia). Saídas possíveis para o dono escolher: incluir na primeira cobrança um teste de rosto de uma pessoa (cerca de 0,48 US$), ou cobrar R$ 19,90. O cálculo está pronto para qualquer uma.

### 4.6 Pontos de ligação para a próxima entrega

Nada abaixo foi tocado, porque o vídeo-prova ainda usa estes arquivos:

- `scripts/video-pago.ts`: `exigirVerba` e o livro em `.jsonl` passam a chamar `Livro.reservar` antes do envio e `cobrar` ou `cancelar` depois. `gerar` e o lote de imagens recebem só as fotos devolvidas por `Pedidos.iniciar`.
- `scripts/ensaio-prova.ts`: `QUADROS`, `CADEIA` e `TOMADAS` viram peças num arquivo de pedido, no formato do exemplo.
- `scripts/tomadas-prova.ts`: `tomada(n)` e as pontes viram conteúdo das peças "tomada".
- ~~A montagem lê os dados do pedido~~: feito em 2026-12-18, na parte 7 (`src/montagem.ts`, `src/montador.ts`).
- Falta no modelo: acrescentar, tirar ou reordenar cenas depois de o pedido existir (hoje é recusado com aviso); apagar o pedido em 30 dias; limite de mudanças por nível.
- O teto acompanha os dois pagamentos: pequeno até o segundo, depois o custo previsto do filme.

## Parte 5. Lista de conferência antes de mostrar ao cliente (2026-12-18)

Nasceu da auditoria do vídeo-prova de Natal (`projetos/natal/auditoria-v2.md`). Lá, uma mão sem braço passou por três quadros aprovados, e dois defeitos graves só foram vistos pelo dono. Quem confere não é quem montou, e confere **todos** os quadros da lista, não uma amostra. Um item reprovado para o trabalho: não vira "defeito que fica".

### 5.1 No roteiro, antes de qualquer imagem

- Cada plano tem **uma ação principal** e cabe em 3 a 6 s. Fala longa é a exceção, com as pessoas paradas.
- Onde a câmera muda muito (mais de uns 30 graus, ou de aberto para fechado) ou alguém muda de lugar na tela, **há um corte planejado**, com o motivo escrito: no olhar, no gesto, no escuro, num objeto em primeiro plano ou num som.
- Quem entra em cena **começa fora do quadro**: o primeiro quadro do plano não tem a pessoa.
- Toda mão em destaque tem o braço inteiro dentro do quadro. Se o objeto que ela toca fica atrás da pessoa, muda-se a encenação.
- A duração do filme é fechada depois dos clipes, não antes.

### 5.2 Em cada quadro-chave, antes de pagar vídeo

- **Contar mãos e braços:** duas e dois por pessoa, cada mão ligada a um braço que se vê ou que cabe atrás do corpo. Olhar as quatro bordas do quadro.
- **Onde os pés tocam:** os dois pés no chão do lugar, na frente de muretas, móveis e grades, com sombra de contato; ou o corpo cortado só pela borda do quadro. Nunca cortado por um objeto do fundo, nem em cima ou atrás dele. Conferir **olhando** recortes do pescoço para baixo, sem rosto: a contagem automática de pessoas e mãos não vê isso. Corpo certo vale mais que fundo igual.
- **O fundo tem chão?** Antes de gerar, ver se a imagem de fundo tem piso livre onde a pessoa vai pisar. Sem piso, o modelo põe a pessoa atrás do que houver.
- **Cabelo igual ao do retrato:** em todo quadro, comparar cabelo, óculos e barba com o retrato aprovado. `scripts/cabelo-cliente1.py` mede o cabelo no topo da cabeça sem mostrar a imagem: queda de mais de 0,25 no valor "escuro" em relação aos outros quadros da pessoa reprova (só para cabelo mais escuro que a pele).
- **Pôr os quadros vizinhos lado a lado** e conferir: mesma roupa e mesmo gorro em cada personagem; mesmos objetos na mesa, na mesma contagem; mesma luz; a pessoa no mesmo lugar ou num lugar que o plano explica.
- **Câmera:** dois quadros do mesmo clipe têm a mesma câmera ou quase. Movimento de câmera não se imita recortando um quadro parado.
- **Rosto de cliente:** feito das fotos originais, com 250 px ou mais de altura em 720p. Abaixo disso o modelo de vídeo redesenha o rosto.
- **Expressão:** o quadro mostra o que o roteiro pede (susto é susto; boca fechada é sem dentes). O vídeo copia o quadro, e não o texto.
- Texto e quadro não podem discordar: quando discordam, o modelo segue o quadro.

### 5.3 Em cada clipe, antes de montar

- **Medir os saltos:** `ffmpeg -i clipe.mp4 -vf "select='gte(scene,0)',metadata=print:file=saltos.txt" -f null -`. Salto acima de 0,15 é corte do modelo; entre 0,02 e 0,15, olhar quadro a quadro.
- **Se o modelo cortou,** o plano estava pedindo demais: divide-se o plano num corte limpo. Não se paga ponte e não se deforma uma imagem na outra.
- Olhar o clipe inteiro a 8 quadros por segundo: mãos, objetos que somem ou aparecem, pessoas que somem atrás de outras, dentes, roupa.
- O primeiro quadro pedido apareceu? Se o modelo o ignorou, a ação daquele trecho não aconteceu.
- Rosto de cliente: comparar o primeiro, o do meio e o último quadro do clipe, recortados lado a lado, com o quadro-chave.
- Nenhum clipe nasce de um quadro tirado de outro vídeo quando há rosto de cliente nele.

### 5.4 No filme montado

- Medir os saltos do filme inteiro: **todo salto acima de 0,10 coincide com um corte planejado** ou com uma mudança de luz do roteiro.
- Ver o filme a 2 quadros por segundo do começo ao fim e, um segundo antes e depois de cada corte, quadro a quadro.
- Nenhum trecho acelerado acima de 1,15 vez; nenhuma deformação entre imagens; fusão só entre enquadramentos quase iguais.
- Recortar o rosto do cliente em um quadro de cada plano e pôr todos lado a lado, junto com uma foto original.
- Conferir a história frase por frase contra o pedido: cada ação do pedido é **vista** acontecer.
- Escrever o que ficou com defeito, com o segundo exato, e mostrar isso ao dono junto com o filme.

## Parte 6. O auditor integral: três portas antes do vídeo (2026-12-18)

Pedido do dono: erro visível não pode chegar à produção do vídeo, porque refazer vídeo tira o lucro. **Regra: nenhum vídeo é gerado com defeito grave em aberto; o dono ou o cliente só recebe o storyboard depois do auditor.**

### 6.1 As três portas e quem aprova o quê

| Porta | O que o auditor olha | Abre quando | Depois dela |
|---|---|---|---|
| **1. Roteiro** | história, causa e efeito, quem está onde no começo e no fim, uma ação por plano, motivo de cada corte, tempo | os planos todos foram lidos e não há grave | geram-se as imagens |
| **2. Storyboard** | cada quadro sozinho; cada par começo-fim; cada emenda entre planos | todos os quadros, pares e emendas foram descritos e não há grave | o estúdio confere os rostos e **só então** o dono ou o cliente recebe o storyboard |
| **3. Leitura da IA de vídeo** | o que o modelo tende a errar com estes quadros e este texto; tamanho dos rostos, medido pelo programa | não há grave e todos os rostos foram medidos | com o storyboard aprovado, libera-se o vídeo |

- **O auditor** decide se há defeito. Ele não é quem criou, e não recebe histórico nem conferência anterior.
- **O estúdio** conserta. Defeito grave só sai de dois jeitos: quadro ou texto novo, com nova auditoria, ou uma pessoa com nome e motivo dizendo que é engano.
- **O dono ou o cliente** aprova o que só uma pessoa julga: semelhança, expressão, dentes e se a história agrada. O auditor não vê rostos e diz isso no laudo.
- **Grave** = qualquer pessoa nota na primeira vez, ou quebra a lógica, ou obriga o modelo a cortar ou inventar.

### 6.2 Como funciona

1. `scripts/cobrir-rostos.ps1` cobre os rostos no PC e mantém cabelo, corpo e cenário. Achou menos rostos do que o pedido tem: o quadro não segue. Depois de cobrir, procura de novo. **Uma pessoa ainda olha a folha de cópias antes do envio:** de perfil, a primeira versão deixou ponta de nariz e boca à mostra, e o programa não percebeu.
2. O revisor recebe só a pasta `revisor/`. Primeiro descreve cada imagem sem saber o que foi pedido; depois lê o pedido e compara.
3. Cada achado traz quadro, o que se vê, por que estraga o vídeo, gravidade e o conserto mais barato (computador, roteiro ou imagem nova).
   Com `cortes: true` no pedido, a porta 1 também descreve cada corte (fim de um plano contra o começo do seguinte), e `ultimo` aponta o quadro real em que um clipe já pago termina.
4. O programa recusa resposta que pulou um quadro, soma as rodadas e grava `laudo.json` (para a trava) e `laudo.md` (para uma pessoa).

| Comando | O que faz |
|---|---|
| `node scripts/auditor.ts cliente1 <quadros.json> <origem.json> <pedido.json>` | converte o formato do cliente 1 |
| `... preparar <pedido.json> <pasta>` | cobre rostos, monta pares e emendas, escreve as perguntas |
| `... laudo <pedido.json> <pasta> [baixas.json]` | confere as respostas e dá o laudo |
| `... porta <pedido.json> <pasta>` | sai com 0 se liberado, 2 se travado |

Regras e trava em `src/auditor.ts`, perguntas em `src/auditor-perguntas.ts`, provas em `test/auditor.test.ts`.

**A trava está ligada (2026-12-18).** `gerar`, em `scripts/video-pago.ts`, chama `exigirAuditoria` logo depois de `exigirVideoLiberado`, com todas as imagens e o texto do clipe. Recusa se falta laudo, se o texto ou uma imagem mudou, se há grave em aberto ou se o clipe leva quadro, vídeo-guia ou texto que o auditor não viu. **Cada produção diz onde está a sua auditoria:** `auditoria: { pedido, laudo }` em `Producao`. Sem esse campo, nenhum vídeo dela é pago. Imagens não passam pela trava.

### 6.3 A prova

Agentes sem acesso ao gabarito, com rostos cobertos, duas rodadas de imagem e uma de roteiro em cada filme. O autor das perguntas conhecia as duas listas de erros; os agentes, não. O Natal foi guardado para o fim, com as perguntas já congeladas.

| | Dança, storyboard v1 | Natal v2 (prova final) |
|---|---|---|
| Erros conhecidos que dava para ver nos quadros ou no texto | 9 | 10 |
| Pegou | **9 nas duas rodadas**, todos como graves | **9**: 6 graves e 3 médios |
| Perdeu | nenhum | 1: o quadro do meio que puxa o rosto (defeito 11) |
| Fora do alcance | — | 2 dependem do rosto (2 e 4); 6 nasceram no vídeo ou na montagem (8, 9, 12, 14, 16 e 17) |
| Alarmes falsos confirmados | 3, no roteiro: 2 por falha nossa no texto do pedido (já corrigida), 1 capa | nenhum confirmado |
| Resultado | travado | travado |

- **Natal, por defeito:** graves: mão solta (3), ações demais (5), cozinhas diferentes (6), cliente que surge sentado (7), câmera que gira 90 graus (13), pratos que aparecem (15). Médios: Papai Noel que já está em cena (1), rosto pequeno na tomada 2 (10), dois figurinos (18).
- **Achou de novo na dança:** cabelos de P1 e P3 trocados em H2e, coldre com cabo de pistola em P1, dedo que aponta para o lado errado em F2, prédio transparente sobre as pernas em G2, luvas que vão e vêm, braço esquerdo no lugar do direito.
- **Achou de novo no Natal:** perna do Papai Noel sem pé no primeiro quadro, filtro de barro que some e volta, comida do prato que muda, presente que some.
- **É estável?** Na dança, as causas graves se repetiram, menos duas, que passaram de grave a média. No Natal variou mais: o defeito 1 só apareceu em uma das rodadas, e o 6 foi grave numa e médio na outra; o roteiro, de onde vieram o 5 e o 7, rodou uma vez só. **Por isso, duas rodadas por storyboard,** valendo a gravidade maior.
- **Alarme falso é mais difícil de medir do que acerto:** conferi na imagem os graves da dança, a maior parte dos do Natal e uma amostra dos médios, e não os quase 290 achados, um a um. O auditor também pesa a mão em objeto de fundo: o filtro que some saiu como grave.
- **Depois da prova** reforcei uma pergunta, por causa do defeito 1: ação que a história promete e os quadros não mostram é grave. Numa rodada extra, já não às cegas para mim, ela **não bastou**: o defeito 1 continuou sem sair como grave. Até haver solução melhor, a pessoa do estúdio confere à mão o item da Parte 5.1 "quem entra em cena começa fora do quadro".

### 6.4 Custo e tempo por pedido (estimativa)

Nesta entrega, zero em serviços externos. No produto, com a API paga, para um filme de 45 s com 14 quadros:

| | Claude Opus 5.5 | Claude Sonnet 5.5 |
|---|---|---|
| Uma auditoria inteira (três partes) | cerca de **1,30 US$** | cerca de 0,65 US$ |
| Auditoria e nova auditoria depois dos consertos | cerca de **2,60 US$** | cerca de 1,30 US$ |
| O mesmo em lote, sem pressa | metade | metade |

- **Conta:** 46 mil tokens de resposta (medidos nos agentes) e cerca de 75 mil de leitura (estimados), aos [preços](https://platform.claude.com/docs/en/about-claude/pricing) lidos em 2026-12-18: 4 e 20 US$ por milhão no Opus, 2 e 10 no Sonnet. **Só o Opus foi provado;** o Sonnet precisa passar pela mesma prova antes de ser usado.
- **Tempo:** de 1,5 a 3 minutos por parte, medido; com as três ao mesmo tempo, cerca de 3 minutos, mais a conferência da folha de rostos.
- **Compensa:** uma tomada de 11 s refeita custa 1,73 US$, e a auditoria inteira, 1,30.
- **Calculadora:** `node scripts/orcamento.ts` mostra o auditor numa linha à parte (2,52 US$ em 45 s). **Ele ainda não entra no custo nem no preço.** Se o preço ficar como está, a sobra de 3,96 US$ do filme de 45 s cai para 1,44; se entrar na regra do dobro, o preço sobe 5,04 US$. É decisão do dono.

## Parte 7. O filme em duas camadas e a montagem por dados (2026-12-18)

Fecha a fase 1 da tabela 3.6. Nada foi gerado nem pago nesta entrega.

### 7.1 As duas camadas

| Camada | O que traz | Quem muda | Onde está |
|---|---|---|---|
| **Modelo do estúdio** | história, planos, som, música, legendas, cartão e os clipes comuns já prontos | só o estúdio, publicando uma versão nova | `dados/modelos/<id>.json`, sem nome de ninguém |
| **Pedido do cliente** | pessoas, fotos, idioma, textos e os clipes em que ele aparece | o cliente, com o efeito mostrado antes | banco de pedidos, fora do Git |

Código: `src/modelo.ts` (modelo, versões e nascimento do pedido), `src/pedido.ts` (peças), `src/montagem.ts` (contas do tempo, sem ffmpeg), `src/montador.ts` (ffmpeg), `src/som.ts` (sons do estúdio, antes espalhados nos roteiros de prova).

### 7.2 Regras

1. **O pedido nasce com os planos comuns prontos,** aprovados pelo estúdio e sem custo. Só os clipes do cliente ficam por fazer, e só eles contam no teto.
2. **Trocar uma foto refaz só o que leva aquela pessoa:** os quadros dela, os clipes desses quadros e a montagem. Trocar o nome refaz só a montagem.
3. **Trocar um plano comum cria uma versão nova do modelo.** Pedidos novos a usam. Os que já existem, entregues ou não, ficam na versão em que nasceram; o banco recusa mudar isso.
4. **Cada arquivo do estúdio tem impressão digital no modelo.** Se alguém gravar outro vídeo por cima, a montagem para com aviso, em vez de mudar um filme antigo sem ninguém ver. O vídeo novo entra com outro nome de arquivo.
5. **Quadro de herói, opcional.** Vem desligado: basta o modelo não trazer `heroi`. Ligado, é a primeira aprovação, e nenhum quadro do cliente começa antes dela. Refazer só o herói não refaz os quadros. Trocar a foto refaz o herói e os quadros daquela pessoa.
6. **Corte seco é aceito.** Um clipe com `corte` começa onde quiser. A conferência antiga, de um clipe começar no quadro em que o outro acabou, continua para os filmes em plano-sequência.
7. **Do cliente para o ffmpeg só vão textos conferidos** (tamanho, uma linha, só letras, números e pontuação de nome), sempre por arquivo. Filtros e caminhos do estúdio existem só no modelo. O aviso "Feito com IA" é obrigatório em todo modelo.
8. **Os tempos são presos ao plano, não ao relógio.** Se um clipe ficar mais curto, legenda, sons, música e cartão andam junto.

### 7.3 A prova: o filme de Natal v3b montado a partir dos dados

`node scripts/montar.ts dados/modelos/natal-prato.json <pedido.json> <saida>`

| | Entregue (v3b) | Montado pelos dados | Com outro nome |
|---|---|---|---|
| Duração | 40,00 s | 40,00 s | 40,00 s |
| Quadros | 960 | 960 | 960 |
| Cortes | 14 | 14, nos mesmos quadros | 14 |
| Volume (celular) | -14,3 LUFS | -14,3 LUFS | -14,3 LUFS |
| Arquivo | | **idêntico, byte a byte, nas duas versões** (celular e 1080p) | imagem igual até 35 s; som idêntico do começo ao fim |

Com outro nome, o texto muda a partir dos 36,56 s, quando entra o cartão. De 35 s até aí a diferença é só de compressão, invisível. Nome comprido diminui de letra para caber na linha; foi conferido na imagem com um nome fictício de 19 letras.

**O que a prova não cobre:** nenhum clipe foi gerado para outro cliente, e este modelo só existe em português.

### 7.4 A conta, por camada

Custo esperado em US$, com metade dos clipes repetida. `node scripts/orcamento.ts` mostra a tabela. **Nem o preço nem a regra do preço mudaram.**

| Filme | Modelo, uma vez | Por cliente | Médio em 10 vendas | Auditor: modelo, à parte | Auditor: por cliente, à parte |
|---|---|---|---|---|---|
| Piloto A | 15,37 | 6,59 | 8,13 | 2,88 | 0,72 |
| Piloto B | 13,64 | 5,06 | 6,43 | 2,52 | 0,72 |
| Natal v3b, se fosse refeito | 3,23 | 15,93 | 16,25 | 0,36 | 2,70 |

- A e B batem com `projetos/natal/conceitos-piloto.md`, com 1 centavo de arredondamento.
- **O filme de Natal atual não aproveita as duas camadas:** só 2 dos 11 clipes (7,3 dos 40 s) não levam o cliente. Serve de prova do sistema, não de modelo barato. Os conceitos A e B foram desenhados ao contrário.
- O 15,93 é conta, não medição: refaz 60 s de vídeo e metade outra vez. As 11 imagens do estúdio nesse filme são estimativa.

### 7.5 O que faltava para a fase 2, a Sala do Filme com link privado

Os itens 1, 2 e 5 e parte do 6 foram feitos na parte 8. A lista atual do que falta está em 8.6.

1. Servidor web com página para celular: ver, escolher por letra, apontar quadro e aprovar. Hoje só há regras, sem tela.
2. Link privado por pedido: código longo, com validade e cancelável, e limite de tentativas.
3. Guarda de vídeos e imagens fora do PC, com acesso só pelo link e apagamento em 30 dias.
4. Ligar a geração ao pedido: `scripts/video-pago.ts` ainda usa o livro próprio, e não `Pedidos.iniciar` nem `Livro`.
5. Ligar o laudo do auditor e a conferência do rosto às peças do pedido.
6. Painel do estúdio: fila do que conferir, refazer e montar, com a montagem chamada pelo pedido.
7. Marca de prévia nos vídeos antes do pagamento, e aviso ao cliente quando algo o espera.
8. Um modelo feito para as duas camadas (A ou B), que depende do ok do dono e de verba.

## Parte 8. A Sala do Filme, primeira versão (2026-12-18)

O cliente abre um link no celular e vai da história à entrega sem conversar com ninguém. O estúdio trabalha num painel à parte. **Roda só neste PC, não gera nem cobra nada, e nada foi publicado.** O nome "Sala do Filme" é provisório.

### 8.1 Como abrir

| Comando | O que faz |
|---|---|
| `node scripts/sala-cartelas.ts` | desenha as cartelas de teste (uma vez; usa o Edge e o ffmpeg do PC) |
| `npm run sala -- --demo` | abre o pedido fictício e mostra o link do cliente e o do painel |
| `npm run sala` | o mesmo para pedidos de verdade, em `data/sala`, fora do Git |
| `npm run sala -- publicar <modelo.json>` | publica um filme para os pedidos novos |

Na demonstração, o botão "Encenar a parte do estúdio" faz o trabalho do estúdio com cartelas e passa pelas mesmas portas de um pedido real.

### 8.2 As etapas

| Etapa | O que o cliente faz | O que o estúdio precisa antes |
|---|---|---|
| História | nome no cartão e mania | nada |
| Pessoas | autorização de cada adulto e só depois as fotos | nada |
| Imagem principal (opcional, vem do modelo) | escolhe A, B ou C | laudo aprovado e liberação |
| História em imagens | escolhe por letra em cada cena | laudo aprovado e liberação, cena a cena |
| Prévia | vê as imagens aprovadas no tempo do filme | liberação |
| Pagamento | nada: aparece desligado | a decisão 3.7 |
| Filme | aprova ou diz o segundo que incomoda | conferência dos clipes e do filme, assinada por uma pessoa |
| Entrega | baixa o filme | liberação |

### 8.3 Regras

1. **Toda mudança mostra antes o que será refeito e se dá custo ao estúdio.** O cliente nunca vê valores. O cálculo é o mesmo das dependências do pedido (parte 4).
2. **O estúdio recebe o motivo, a opção em que a pessoa tocou e o ponto marcado sobre a imagem.**
3. **Nada aprovado se perde:** a versão antiga vale até o cliente aprovar a nova.
4. **Não chega ao cliente** nada sem laudo aprovado e sem liberação. Trocar o arquivo depois do laudo fecha a porta de novo.
5. **Acima do teto, ou numa cena que é igual para todos,** o pedido vira pergunta ao estúdio, não tarefa.
6. **"Registrar tarefa" só reserva o valor.** A geração continua fora daqui. O resultado e o laudo entram pela pasta de trabalho do pedido, `data/sala/pedidos/<nº>/trabalho`, que o painel mostra.
7. **Entregue, o filme fecha.** Reabrir é conversa com o estúdio.

### 8.4 Link e fotos

- Código de 256 bits por pedido. O banco guarda só a impressão dele. Validade de 1 a 90 dias, cancelável. Código errado, vencido ou cancelado dá a mesma resposta, e insistir em códigos errados é freado.
- Cliente e painel são dois servidores separados, os dois em 127.0.0.1. O painel recusa pedidos vindos de outra página.
- Foto: só JPEG de até 12 MB, com local e aparelho retirados do arquivo. A página converte as outras no próprio celular. Até 6 por pessoa.
- **Apagar:** 30 dias depois da entrega ou, sem entrega, 30 dias depois do último movimento (escolha técnica, ajustável). O cliente também pode apagar na hora. Vai junto a pasta de trabalho, com os originais do estúdio: **o que for produzido fora dela não é apagado.** Ficam só datas e valores gastos. A rotina roda enquanto o servidor está aberto e quando ele abre.

### 8.5 Onde está

`src/sala.ts` (regras), `src/sala-links.ts`, `src/sala-arquivos.ts` (fotos), `src/sala-apresentacao.ts` (textos do filme em pt e en), `src/sala-web.ts` (servidores), `src/sala-demo.ts`, `web/sala/` (páginas). O filme fictício é `dados/modelos/farol.json`, com desenhos próprios em `dados/sala/farol/`.

### 8.6 O que falta

1. **Hospedagem:** hoje o link só abre neste PC. Antes de sair daqui: HTTPS, cópia de segurança e guarda de arquivos com apagamento também na cópia.
2. **Aviso ao cliente** quando algo o espera. Hoje ele precisa voltar ao link.
3. **Ligar a geração paga ao pedido** (`scripts/video-pago.ts` usa livro próprio) e chamar a montagem pelo painel.
4. **Trocar fotos depois de fechar o pedido.** As regras já preveem; falta a tela. Hoje a página avisa antes.
5. **Marca de prévia** nos vídeos, se o pagamento vier antes do filme (3.7).
6. **Login no painel,** se um dia ele sair deste PC.
7. **Um filme de verdade** feito para as duas camadas. O de demonstração é desenho, e o cartão dele não leva o nome do cliente.
