# Viabilidade: trocar só o rosto no filme do herói

Parecer independente de 2026-12-22. Nada foi gerado, pago, instalado nem alterado no projeto; só este arquivo foi escrito.

**Veredito: mudar de método.** Não continuar como está e não desistir ainda. O método atual não chega a US$ 5 por cliente (confiança alta). A mudança proposta tem chance razoável, não garantida, e um teste de até US$ 3 decide.

Como ler: **fato** = está nos registros do projeto, no filme ou numa página pública lida hoje. **Inferência** = conclusão minha, sem teste.

## 1. Para onde foi o dinheiro

### Registrado, cobrado e estimado

| Medida | Valor | Origem |
|---|---|---|
| Registrado nos `gastos*.jsonl` de `cenas/` (38 arquivos, só linhas cobradas) | **US$ 162,80** | fato, soma feita hoje |
| Cobrado pela fal no mês até 22/12, antes do filme do dono | US$ 143,92 | fato, anotado em `.claude/retomada/maestro.md` |
| Total real em todos os serviços | **cerca de US$ 175** | estimativa: 143,92 (fal) + 8,78 (fal, filme do dono) + 13,49 (Runway) + 7,30 (juízes por OpenRouter) + 1,44 (ElevenLabs) |

Os registros da fal somam perto de US$ 134 até o mesmo ponto em que a fal cobrou 143,92. Faltam uns US$ 10 nos livros (inferência: chamadas sem registro ou preço estimado abaixo do cobrado). A frase do dono, "mais de 150", está certa.

### Por finalidade (registrado)

| Finalidade | US$ | Parte |
|---|---|---|
| Outros produtos e testes de rota: testes de qualidade 20,63; vídeo-prova de Natal 31,87; filme "frágil" 13,22; primeira venda (dança) 11,55 | 77,27 | 47% |
| Criar o filme-modelo do herói: `heroi-voo` 8,26; `heroi-estudio` 17,75; `heroi-cliente-teste` (versões até a 12) 17,63 | 43,64 | 27% |
| Trocar a pessoa sobre o modelo pronto: `heroi-cliente-2` 17,31; `heroi-cliente-3` 11,02; calibração dos juízes 3,18; `heroi-dono` 10,42 | 41,93 | 26% |

Leitura: quase metade do gasto não tem relação com a troca de rosto. O problema que o dono descreve custou US$ 41,93, em três filmes.

### Dentro dos US$ 41,93 da troca

| Item | US$ |
|---|---|
| Clipes de vídeo que entraram num filme entregue ou aprovado | 9,40 (4,70 do filme nota 10 e 4,70 do filme do sistema) |
| Clipes de vídeo refeitos, reprovados ou de método abandonado | 19,75 |
| Pedras realistas (uma vez só, ficaram no modelo) | 1,50 |
| Imagens-chave e retoques de foto | 3,94 |
| Juízes e auditoria automática | 7,33 |

De cada dólar de vídeo pago na troca, cerca de 70 centavos foram para clipe que não serviu.

### Os três filmes de troca

| Filme | Gasto | Resultado |
|---|---|---|
| `heroi-cliente-2` | 17,31 | nota 10, depois de uma versão reprovada ("não é a pessoa") e consertos à mão |
| `heroi-cliente-3`, só pelo sistema | 11,02 | nota 7, capa errada, uma peça aceita por cima do juiz |
| `heroi-dono` | 10,42 | parou reprovado: enquadramento, capa, cenário e um brilho diferentes do modelo |

A passada "sem erro" de US$ 5,60 a 5,70 nunca aconteceu. Em três tentativas, o custo real ficou entre 10 e 17.

## 2. A causa raiz

### O serviço usado não troca rosto: ele refaz o vídeo

Fato: a troca usa `kling/v4/video-to-video/edit` (`scripts/video-pago.ts`). É um editor que recebe o trecho do modelo e devolve um vídeo novo, com todos os pixels refeitos. A própria anotação do projeto diz que a página "não promete manter a câmera".

Fato: ele cobra US$ 0,094 por segundo de entrada mais saída, ou seja US$ 0,188 por segundo de filme. Gerar um vídeo novo no mesmo fornecedor custa US$ 0,157 por segundo. **A "troca" custa 20% mais caro que gerar do zero.** A impressão do dono é literal.

Consequência (inferência com base nos três filmes): cada clipe é um sorteio em que o rosto, a armadura, a capa, o cenário, a luz e o tempo dos cortes podem sair diferentes. O filme só passa se tudo acertar ao mesmo tempo em três clipes. Os defeitos que reprovaram os filmes quase nunca foram do rosto: xale no lugar da armadura, cenário de costas trocado, capa aberta, clarão que apaga de repente, cortes 2 a 4 quadros atrasados, pedras que brotam no ar.

### Quanto do filme mostra rosto

Medido hoje em quadros extraídos do modelo (`heroi-modelo-v13.mp4`, 809 quadros, 1 a cada 6, olhados em folhas de contato; os limites têm erro de uns 6 quadros):

| Quadros | Duração | O que se vê | Tamanho da cabeça |
|---|---|---|---|
| 0 a 42 | 1,8 s | plano aberto, de joelhos, cabeça baixa, quase perfil | pequena, cerca de 25% da largura |
| 48 a 99 | 2,2 s | close de perfil que vira três quartos, cabeça erguendo | grande, cerca de 60% da largura |
| 100 a 222 | 5,1 s | de costas | só cabelo e nuca |
| 225 a 276 | 2,2 s | câmera gira de trás para o perfil | média a grande |
| 280 a 335 | 2,3 s | frente, olhos abertos, boca aberta | cerca de 40% da largura |
| 336 a 435 | 4,2 s | frente, olhos fechados, câmera recua | de 35% a 15% |
| 436 a 571 | 5,7 s | pernas e pedras | sem rosto |
| 572 a 640 | 2,9 s | rosto volta, olhos fechados, câmera sobe | média a grande |
| 645 a 680 | 1,5 s | close de frente, olhos abertos | 80% a 90% da largura |
| 682 a 808 | 5,3 s | voo e fumaça | sem rosto |

- Rosto visível: cerca de 420 quadros, **17,5 s de 33,7 s (52%)**.
- Rosto de frente, grande e de olhos abertos, que é onde a família reconhece a pessoa: cerca de **3,8 s**.
- Refeito e pago por cliente: 600 quadros, **25 s**. Desses, uns 7,5 s (30%) não mostram rosto (costas, saída e entrada do quadro).
- Nos quadros com rosto, a cabeça ocupa de 2% a 25% da imagem; na média, perto de 8% (estimativa visual). **Mais de 90% dos pixels pagos não são rosto**, e é nesses pixels que os filmes foram reprovados.

### O que já foi testado aqui

| Método | Onde | Resultado |
|---|---|---|
| Refazer o filme inteiro com quadros-chave do cliente | `heroi-cliente-teste`, US$ 5,50 | funciona, mas é gerar do zero com todos os riscos |
| Edição de vídeo só com fotos (`kling4troca`) | `heroi-cliente-2`, 9,21 | reprovado: "não é a pessoa em nenhum frame" |
| Edição de vídeo com imagem-chave (`kling4trocaRef`) | três filmes | rosto bom; roupa, cenário, luz e cortes variam |
| Troca de pessoa PixVerse, modo "person" | 1 clipe de 5 s, 0,20 | rosto firme e machucados fixos; trocou armadura, cenário e pedras |
| Retoque de olho e ferimento à mão | `heroi-cliente-2` | pior que o defeito; proibido desde então |
| Runway Act-Two | testes de qualidade | trocou o rosto por outro; só da cintura para cima |
| Wan Animate local | testes de qualidade | interrompido, sem resultado |

**Nunca testado:** um serviço de troca só do rosto, e **colar apenas a cabeça do clipe gerado sobre o filme aprovado**. O projeto já usa essa colagem em foto parada ("cole só a cabeça editada sobre o quadro original, com máscara suave", `docs/metodo-estudio.md`) e em vídeo sem rosto (parte de baixo da imagem vinda do modelo). Para a cabeça em vídeo, não.

## 3. Alternativas

Preços lidos em 2026-12-22. "Custo por filme" considera os 17,5 s com rosto, salvo indicação.

| # | Alternativa | Preço (fonte) | Custo por filme | Semelhança esperada | Riscos | Uso comercial e rosto real |
|---|---|---|---|---|---|---|
| A | Serviço de troca de rosto em vídeo | Magic Hour: US$ 0,025/s a 480p, mais caro acima, sem valor publicado [1]. Akool: 1 crédito/s, perto de US$ 0,05 a 0,06/s [2][3]. WaveSpeed: US$ 0,01/s [4] | US$ 0,20 a 1,10 | média (inferência) | não muda cabelo, formato da cabeça nem barba: sai "o rosto do cliente no cabelo do herói". Perfil e giro são o ponto fraco desses modelos [5]. Close de 900 px fica mole se o modelo trabalha em 128 px [5]. Machucados e sujeira do modelo tendem a alisar | Magic Hour: comercial só em plano pago ou pacote de créditos [1]. Regra de consentimento não está nas páginas lidas. Termos de treino com as fotos: não verificado |
| B | Gerar a pessoa e colar só a cabeça sobre o modelo | mesmo clipe de hoje (US$ 0,188/s) ou PixVerse (US$ 0,20 por 5 s a 720p, dobra acima de 5 s [6]) | US$ 3,30 com o serviço atual; **cerca de US$ 0,80** com PixVerse | boa: os dois já acertaram o rosto aqui (fato) | emenda em volta da cabeça (gola, capa nos ombros, cabelo ao vento); cabeça do clipe fora de posição em relação ao modelo; luz do sol atrás da cabeça | mesmo fornecedor já em uso (fal). Termos da fal sobre rosto real: não verificado hoje |
| C | Gerar só os trechos com rosto visível | serviço atual | US$ 3,29 de vídeo em vez de 4,70 | igual à de hoje | não reduz a taxa de erro; cabelo de costas fica o do modelo | igual a hoje |
| D | Máscara no vídeo: trocar o personagem e manter o fundo (Wan Animate, modo "replace") | US$ 0,08/s a 720p; conta a 16 quadros por segundo; mínimo de 5 s [7] | US$ 1,40 a 2,00 | incerta, não testada aqui | troca o corpo inteiro: a armadura pode mudar; 16 quadros por segundo exige refazer o ritmo para 24 | pesos abertos; licença exata a confirmar antes de vender |
| E | Poucos quadros-chave e propagação | sem serviço barato achado | não estimado | incerta | é o que o método atual já faz (imagem-chave mais vídeo), com os mesmos sorteios | não se aplica |
| F | Ferramenta local na placa AMD (FaceFusion por DirectML) | US$ 0 por filme | luz e tempo de máquina | média, como A | **o modelo de troca mais usado (inswapper) é só para uso não comercial** [8]; exige instalar programa, o que pede o ok do dono; DirectML rende menos que em placa NVIDIA (relato de blog) [8] | vender com esse modelo exige licença comprada do autor |
| G | Refazer o modelo para mostrar menos rosto | desenvolvimento: US$ 10 a 20 (inferência; o modelo atual custou 43,64) | cerca de US$ 2,40 (dois planos de 5 s) | boa nos planos escolhidos | gastar de novo em desenvolvimento; o filme aprovado muda | igual a hoje |

Fato importante sobre a alternativa B: o PixVerse foi descartado em 21/12 porque "troca armadura, cenário e pedras". Colando só a cabeça, esse defeito fica fora da imagem final. O mesmo vale para a capa, o cenário e o brilho que reprovaram o filme do dono. É inferência que a colagem fique limpa; o teste da seção 5 mede isso.

### Regras que valem para qualquer caminho

- **Fato:** o Artigo 50 do regulamento europeu de IA vale desde 2 de agosto de 2026. Quem publica vídeo que parece uma pessoa real precisa avisar que é feito por IA; em obra claramente de ficção o aviso pode ser discreto. Multa de até 15 milhões de euros ou 3% do faturamento [9].
- **Fato do projeto:** Seedance recusa rosto realista; os termos da Runway permitem treino com o material enviado. Não usar com fotos de cliente.
- **Não verificado hoje:** os termos da fal, do Kling e do PixVerse sobre rosto de pessoa real e sobre uso das fotos para treino. Conferir antes de vender.
- O consentimento por escrito de cada adulto continua obrigatório (`docs/consentimento.md`).

## 4. O negócio

Contas com as premissas do próprio projeto: venda em Portugal, IVA de 23% dentro do preço, taxa de pagamento de 1,5% mais 0,25 €, 1 € = 1,05 US$. Não entram anúncio, tempo do dono, assinaturas nem devoluções.

Com essas premissas, de cada preço P sobram **0,798 × P − 0,25 €**.

### Preço mínimo de venda

"Com falha" soma 30% ao custo (um refazer a cada três filmes; nos três filmes reais a falha foi bem maior).

| Custo por filme | Custo em € | Empate, sem falha | Empate, com falha | Preço para margem de 70%, sem falha | Preço para margem de 70%, com falha |
|---|---|---|---|---|---|
| US$ 2 | 1,90 | 2,70 € | 3,40 € | 8,30 € | 10,70 € |
| US$ 5 | 4,76 | 6,30 € | 8,10 € | 20,20 € | 26,20 € |
| US$ 10 | 9,52 | 12,20 € | 15,80 € | 40,10 € | 52,00 € |
| US$ 16 | 15,24 | 19,40 € | 25,10 € | 64,00 € | 83,10 € |

### Quantas vendas pagam os US$ 175 já gastos (cerca de 167 €)

| Preço | Custo por filme | Sobra por venda | Vendas |
|---|---|---|---|
| 29 € | US$ 2 | 21,00 € | 8 |
| 29 € | US$ 5,70, com 30% de falha | 15,80 € | 11 |
| 29 € | US$ 16 | 7,70 € | 22 |
| 59 € | US$ 16 | 31,60 € | 6 |

O dinheiro gasto está perdido de qualquer forma; a tabela só mostra o tamanho. A decisão olha para a frente.

### Comparáveis públicos

- Cameo, personagens de herói: vídeo personalizado a partir de US$ 27 a 39. O rosto do cliente não aparece [10].
- Fiverr, vídeo personalizado com personagem: cerca de US$ 50, entrega em 1 dia [10].
- Preços que o próprio projeto já estudou: 19,90 €, 29 €, 59 € e 149 €.

### Leitura

- A 29 €, um custo de US$ 2 a 5 deixa margem saudável. Um custo de US$ 10 a 16 deixa 7 a 13 € por venda, e anúncio pago costuma levar mais que isso (inferência): **com o custo real de hoje, o produto não se paga a 29 €.**
- A 59 € a conta fecha até com US$ 16, mas o preço fica acima dos comparáveis.
- **O maior risco não é o custo, é a procura.** Até hoje houve uma venda, a um amigo. Nenhum desconhecido pagou. Antes de qualquer gasto maior em método, vale pôr o filme nota 10 à venda como amostra e ver se alguém compra.

## 5. Veredito

**Mudar de método.**

| Afirmação | Confiança |
|---|---|
| O método atual não chega a US$ 5 por cliente de forma repetível | alta, perto de 85% |
| Colar só a cabeça sobre o modelo resolve a maior parte das reprovações | média, perto de 55% a 60% |
| Com a colagem e um serviço barato, o custo fica abaixo de US$ 3 | média, perto de 50% |

Os três motivos:

1. **A ferramenta refaz o vídeo inteiro e cobra mais caro que gerar do zero.** Só 8% dos pixels pagos são rosto, e os outros 92% é que reprovam os filmes.
2. **O custo real foi de 10 a 17 dólares em três tentativas**, não os 5,60 da conta. Mais regras e mais juízes não mudaram isso; só somaram custo (7,33 de juízes).
3. **O rosto já está resolvido.** Dois serviços acertaram a pessoa em movimento. O que falta é não deixar o serviço mexer no resto, e isso se faz no PC, de graça, com o filme aprovado por baixo.

### O teste proposto: "cabeça colada"

Não foi executado. Custo máximo: **US$ 3,00**, com a primeira parte de graça.

**Parte 1, US$ 0.** Usar clipes já pagos: os três do filme do dono (`cenas/heroi-dono`) e o clipe PixVerse de 5 s (`cenas/heroi-cliente-2`). Por programa, colar só cabeça e pescoço de cada clipe sobre o modelo `v13`, seguindo a cabeça quadro a quadro, com borda suave. Todo o resto da imagem vem do modelo. Sem retoque à mão.

**Parte 2, até US$ 3,00.** Só se a parte 1 passar. Uma pessoa autorizada, do começo ao fim, por um comando: só os 17,5 s com rosto, em 4 clipes do serviço barato (cerca de 0,80), 3 imagens-chave (0,27), auditoria reduzida (até 0,50) e no máximo um refazer por clipe.

**Aprovado se, nas duas partes:**

1. a comparação com o modelo (`receita.ts conferir`) passa nos três trechos sem baixa manual, com o limite de trecho fixo (2) fora da área da cabeça;
2. a conferência de emendas passa;
3. a semelhança dá 7 ou mais em cada trecho;
4. o dono vê no celular, sem saber onde está a colagem, não aponta contorno na cabeça e dá nota 8 ou mais;
5. na parte 2, o filme sai na primeira passada por até US$ 3,00.

**Desistir deste caminho se:**

- na parte 1, depois de duas versões da máscara, ainda houver contorno visível ou cabeça fora do lugar em qualquer trecho; ou
- na parte 2, os US$ 3,00 acabarem sem filme aprovado.

Sem "mais uma tentativa". Se cair aqui, sobram duas saídas, e a escolha é do dono: refazer o modelo com menos rosto (alternativa G) ou encerrar o produto do herói com rosto de cliente e seguir com os outros vídeos.

## Seguimentos fora deste parecer

- Conferir os termos da fal, do Kling e do PixVerse sobre rosto real e treino antes de vender.
- Os livros de gasto têm perto de US$ 10 a menos que a cobrança da fal; vale conciliar.
- Decidir como avisar que o vídeo é feito por IA (Artigo 50).

## Fontes

Projeto: `CLAUDE.md`, `docs/metodo-estudio.md`, `docs/testes-qualidade.md`, `projetos/heroi-modelo/receita.json`, `scripts/cliente.ts`, `scripts/video-pago.ts`, `.claude/retomada/maestro.md`, os `gastos*.jsonl` e `vereditos.jsonl` em `cenas/`, e o filme `cenas/heroi-cliente-teste/para-ver/heroi-modelo-v13.mp4`.

Internet, lidas em 2026-12-22:

1. [Magic Hour, API de troca de rosto](https://magichour.ai/api/face-swap?mode=video) e [troca de cabeça, só em foto](https://magichour.ai/api/head-swap)
2. [Akool, preços da API](https://akool.com/en-us/api-pricing)
3. [Akool no WaveSpeed](https://wavespeed.ai/models/akool/video-face-swap)
4. [WaveSpeed, troca de rosto em vídeo](https://www.wavespeed.ai/models/wavespeed-ai/video-face-swap)
5. [Teste de 10 ferramentas em perfil (relato de blog)](https://dev.to/alyna_sylvan/i-tested-10-face-swap-tools-80-failed-on-side-profiles-heres-why-j84) e [limite de 128 px (relato de blog)](https://civitai.com/articles/31600)
6. [fal, PixVerse Swap](https://fal.ai/models/fal-ai/pixverse/swap/llms.txt)
7. [fal, Wan 2.2 Animate](https://fal.ai/models/fal-ai/wan/v2.2-14b/animate/move/llms.txt) e [WaveSpeed, Wan 2.2 Animate](https://wavespeed.ai/docs/docs-api/wavespeed-ai/wan-2.2-animate)
8. [Ferramentas de troca de rosto abertas e licenças](https://www.wavespeed.ai/blog/posts/open-source-face-swap-software/) e [ferramentas locais em AMD (blog)](https://www.apatero.com/blog/best-amd-faceswap-local-tools)
9. [Artigo 50, guia prático](https://artificialintelligenceact.eu/transparency-rules-article-50/) e [Orrick, agosto de 2026](https://www.orrick.com/en/Insights/2026/08/EU-AI-Act-Transparency-OBLIGATIONS-for-AI-Generated-Content-Article-50)
10. [Cameo, personagem de herói](https://www.cameo.com/calplant) e [Fiverr, vídeo personalizado](https://fiverr.com/funlivery/create-a-custom-bluey-birthday-video-with-personalized-message)
