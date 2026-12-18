# Visão de produto: análise e adaptação ao projeto

Escrito em 2026-12-18. Origem: uma conversa do dono com o Gemini, resumida pelo maestro em 7 itens. Este documento analisa cada item, diz o que já está decidido, o que conflita e o que é risco, e propõe um roteiro em fases. Nada aqui foi gerado nem gasto.

O nome real da empresa não aparece neste arquivo (regra registrada: nome, NIPC e morada ficam fora do Git). Onde ele entraria, está escrito **[MARCA]** ou "o estúdio".

Três decisões saem daqui para o dono, em fichas completas em `docs/decisoes.md`: a marca pública (V1), o personagem anfitrião (V2) e o anúncio-conceito (V3). Nenhuma delas trava o Natal; podem ser respondidas depois de 26/12.

Um revisor independente (modelo Fable, às cegas, lendo só este documento e `docs/decisoes.md`) reviu tudo; as correções dele já estão no texto, e a opinião dele sobre cada decisão está nas fichas.

## 1. Resumo em 10 linhas

1. **O fluxo "entrevista → esboço → aprovação → vídeo" é a melhor ideia do conjunto.** Ele encaixa no que já foi decidido (as três aprovações do nível Freedom) e resolve um problema novo: desde que a produção passou para serviços pagos, uma prévia recusada custa dinheiro.
2. **O esboço em traço custa centavos.** Um storyboard inteiro de 8 cenas sai por cerca de 1 dólar, pouco mais do que uma única tomada de vídeo de 5 segundos (0,85 dólar).
3. **O esboço não precisa do rosto de ninguém.** O cliente aprova a história antes de qualquer foto sair para um fornecedor de IA. As fotos só seguem depois, com a confirmação de autorização que o dono decidiu (resposta à ficha M2).
4. **O "Galahad" como está não pode ser usado.** Nome, alfaiataria de Savile Row, terno e, sobretudo, uma luta numa igreja: é o desenho dos filmes Kingsman. Conflita com a regra do projeto "personagens originais, sem copiar marcas". Há três alternativas originais abaixo.
5. **O anúncio com criminosos armados deve ser trocado.** Não é proibição automática nas regras de anúncios, mas junta quatro riscos: semelhança com Kingsman, revisão de anúncios, recusa dos geradores e o tipo de cena que a IA faz pior. Há uma variante sem armas com a mesma virada.
6. **Usar o nome da empresa como marca não muda nada na fatura, no código de atividade nem no objeto social.** Muda a reputação: uma queixa de consumidor passa a aparecer com o mesmo nome que os clientes de software conhecem. A economia é de cerca de 15 a 20 € por ano de domínio.
7. **MB WAY já está na Stripe aprovada; o Pix, segundo a documentação, também, mas falta confirmar no painel da conta e saber a taxa.** Não parece ser preciso outro serviço de pagamento. O Pix a partir de uma conta portuguesa tem condições próprias (imposto de 3,5 % pago pelo comprador, valor em reais) e as vendas ao Brasil pedem a palavra do contabilista.
8. **A "entrada barata" não cabe hoje.** O dono chegou a propor um combo de 20 €, reprovou no mesmo dia a base sem personalização e trocou tudo pelos três níveis (decisões C1, C2 e C2b). Só volta a fazer sentido quando um vídeo não gastar horas dele.
9. **O limite do negócio é o tempo do dono**, que vê todos os vídeos. Qualquer ideia nova tem de ser medida em minutos dele por pedido.
10. **Roteiro proposto:** Natal sem mudar nada; janeiro para a entrevista, o esboço, a marca e o anfitrião; os módulos só depois de medir pedidos reais.

## 2. Análise item por item

### 2.1 O fluxo: entrevista, esboço, aprovação, vídeo

**O que é forte**
- Alinha a expectativa cedo e barato. A ficha das revisões (F15) já dizia: mudar o roteiro custa minutos; mudar depois de gerado custa caro.
- Vira o diferencial que o dono pediu na decisão C1: "de um jeito que não seja possível o cara ir ao gemini e pedir um igual". Um storyboard com os nomes da família, apresentado e ajustado cena a cena, é trabalho de estúdio visível.
- O esboço é, ele mesmo, material de venda: "veja a sua história desenhada antes de pagar o filme".

**O que já temos ou decidimos**
- **Três aprovações** (roteiro em texto, quadros parados com os rostos, prévia em movimento): proposta da ficha F15 e já dentro do preço aprovado do Freedom (decisão C2b: 2 pedidos de mudança no roteiro, 1 nos quadros e 1 nas cenas).
- **Três níveis e preços** aprovados (C2b): Simples 69 €, Moderado 99 €, Freedom 149 €.
- **Supervisão do dono em todos os vídeos** (C1).
- **Cenas curtas**: os serviços testados geram tomadas de 3 a 10 segundos; o roteiro novo de Natal já trabalha com planos curtos ligados entre si.

**O que é novo**
- A **entrevista guiada por IA**. Hoje a conversa é do dono com o cliente, por mensagem.
- O **esboço em traço preto e branco** como etapa própria, antes dos quadros com rostos.

**O que conflita**
- "Entrevista por IA" contra "todo vídeo tem supervisão do dono": não conflita se a IA só recolher as respostas e o dono aprovar o roteiro. Conflita se a IA prometer coisas ao cliente sozinha (prazo, o que é possível, preço).
- Uma IA a conversar com clientes é uso comercial: não pode ser a assinatura pessoal do Claude (ficha C6, "sem uso comercial", a rever entre 26 e 30/12). Teria de ser uma API paga, com as respostas do cliente tratadas como dados pessoais.

**Riscos**
- **A fidelidade "esboço → vídeo" nunca foi testada** (chance média de decepcionar; impacto alto, porque é a promessa central). O que existe: os testes de quadros mostraram que editar uma imagem pronta mantém enquadramento e pose (fato: `docs/testes-qualidade.md`, lições da A3). Com um esboço como base, é provável, mas não provado.
- **O cliente lê o esboço como promessa exata.** O vídeo nunca sai igual ao desenho. A página e a conversa têm de dizer "o esboço mostra quem está em cena, onde e o que acontece; não mostra rostos nem detalhes".
- **Mais uma etapa é mais uma espera** e mais mensagens do dono (estimativa nossa: 15 a 20 minutos por storyboard enviado e discutido).
- **O esboço entrega o miolo criativo.** Quem recebe a história desenhada sem ter pago pode levá-la a um aplicativo de IA qualquer, o contrário do que a decisão C1 quer. Por isso a pergunta "quando o cliente paga" tem de ser respondida antes de se oferecer o esboço a alguém (seção 2.6).
- **Entrevista longa afasta quem só quer um presente rápido.** Por isso ela varia por nível (seção 2.8).

### 2.2 A marca: usar o nome da empresa

**O que é forte:** a empresa existe, tem domínio e fatura; o lema "Onde ideias selvagens ganham direção de cinema." é bom e explica o produto (liberdade do cliente com método de estúdio).

**O que já temos ou decidimos**
- Neste Natal vende-se **sem marca nova** (decisão N5); o nome do estúdio ficou para janeiro (ficha F18, ainda sem resposta).
- O teste de anúncio usa o nome provisório "Postal Vivo" (decisão C4).
- Quem vende e fatura já é a empresa (decisão N2), e a página de condições tem de mostrar nome, número fiscal e morada dela, seja qual for a marca.

**Análise completa:** seção 3.3. **Decisão do dono:** ficha V1.

### 2.3 O anfitrião "Galahad Hawthorne"

**O que é forte:** a ideia de um anfitrião. Dá rosto ao estúdio, conduz a entrevista, apresenta o storyboard e assina a entrega. "Alfaiate da imaginação" é uma boa metáfora: sob medida, prova, ajuste, entrega.

**O que conflita:** a execução. Regra permanente do projeto: "personagens originais, sem copiar marcas". **Análise e alternativas:** seção 3.1. **Decisão do dono:** ficha V2.

**Riscos além da semelhança**
- Um anfitrião humano realista, que fala, tem de sair igual em dezenas de vídeos. A fidelidade do rosto foi o ponto fraco de todos os serviços testados, e nenhuma fala em pt-PT foi aprovada pelo dono ainda.
- Um britânico a apresentar em português, para Portugal e Brasil, pede um sotaque estrangeiro falso ou duas dublagens.
- O aviso de "feito com IA" vale para qualquer anfitrião e qualquer vídeo: a regra europeia obriga desde 2 de agosto de 2026 (artigo 50 do Regulamento de IA, fato registrado na decisão C1), e os nossos vídeos já o levam. Com uma pessoa realista a falar para a câmera, o aviso pesa mais na percepção de quem vê.

### 2.4 Mercado

**O que é forte:** o espaço apontado é real e é o que o dono já escolheu: presentes emocionais e histórias pessoais, pagos por vídeo, em português dos dois países.

**O que falta na lista do Gemini** (ela não foi conferida por nós): os concorrentes diretos não são as ferramentas de avatar para empresas nem os motores de vídeo. São:
- os vídeos de Pai Natal de modelo fixo, com foto e nome (5 a 15 €, memória não verificada, citada na ficha C2b);
- os vídeos de felicitações gravados por pessoas conhecidas;
- quem vende "vídeo com IA" em sites de trabalho avulso;
- e o próprio cliente, com um aplicativo de IA no celular.

A defesa contra os quatro é a mesma: história própria, acompanhamento por uma pessoa e acabamento.

**O que conflita ou pede cuidado**
- **Casamentos, aniversários e homenagens são rostos reais.** Valem as regras de fotos: o cliente confirma que tem a autorização de cada pessoa para as imagens irem a serviços externos de IA (resposta do dono à ficha M2), só adultos, e a parte legal vai ao advogado em janeiro. Aniversários trazem crianças (hoje só adultos, decisão N4; menores na ficha F16). Homenagens trazem pessoas falecidas, que não podem autorizar: é um ponto novo para o advogado. E um casamento tem dezenas de pessoas: hoje o produto vai até 6 rostos, com uma autorização por pessoa.
- **Comerciais sob medida são outro negócio**: cliente empresa, fatura com número fiscal, licença de uso do vídeo, música licenciada para publicidade, e o MB WAY da Stripe só serve vendas a consumidores. Fica para a fase 2.
- **Voz nativa pt-PT e pt-BR é promessa ainda não provada**: o dono aprovou fala em pt-BR num teste local; em pt-PT ainda não ouviu um clipe aprovado.

### 2.5 Funil: entrada barata, produto principal, módulos

**O que já foi decidido, e pesa contra a entrada barata**
- O combo com uma base a cerca de 20 € foi ideia do próprio dono em 18/12. No mesmo dia ele reprovou a tabela que saiu dela (C2), disse que a base sem personalização não vende (C1: "uma imagem com o nome da familia não vai vender, tem que ser algo personalizavel") e aprovou os três níveis a partir de 69 € (C2b). A ideia não está morta; foi trocada por outra.
- Todo vídeo tem a supervisão dele, e o tempo dele por pedido é estimado em 1 h 30 a 3 h 30 (ficha M1). Um produto de 10 ou 20 € com esse tempo dá prejuízo de horas.

**Como adaptar:** a entrada do funil passa a ser **grátis e sem trabalho por cliente**: os vídeos-modelo publicados nas redes. O esboço **não** serve de isca grátis: custa 15 a 20 minutos do dono por pessoa e entrega a ideia antes do pagamento. O "meme interativo" e os modelos prontos a preço baixo só voltam quando houver um caminho em que o dono confere por amostra, o que muda a regra da supervisão e é decisão dele (fase 2).

**Produto principal:** é o Freedom de hoje, com a entrevista e o esboço. **Módulos futuros:** seção 4, fase 2.

### 2.6 Cuidados: sinal, limite de revisões, consentimento

- **Limite de revisões:** já existe (C2b e F15: 2 + 1 + 1, defeito da IA não conta).
- **Consentimento:** as regras do projeto já são mais apertadas do que o Gemini sugere: só adultos, autorização escrita e áudio de cada pessoa, o dono confere os rostos, tudo apagado do nosso lado em 30 dias (N4), e o cliente confirma no pedido que tem a autorização de cada pessoa para as fotos irem a serviços externos de IA (resposta do dono à ficha M2, de 18/12).
- **Sinal antes do storyboard: conflita com o que o dono decidiu.** Em C2b ele escolheu "paga depois da prévia, sem sinal", e isso é argumento de venda para uma marca desconhecida. O que mudou desde então: a prévia agora custa dinheiro em serviços (5 a 40 € por vídeo, estimativa da ficha M1). O esboço cria dois meios-termos que antes não existiam: (1) entrevista e esboço sem pagar, e **pagamento, ou sinal, quando o cliente aprova o esboço**, antes da primeira geração cara com rostos; ou (2) um sinal pequeno antes do esboço, descontado do preço. O primeiro protege o dinheiro dos serviços; o segundo protege também o tempo do dono e a ideia. É uma decisão de dinheiro do dono, a primeira da fase 1, numa ficha própria; não está nas três fichas de agora. **Enquanto ela não sair, o esboço não é oferecido a clientes.**

### 2.7 O anúncio-conceito em 9 cenas

**O que é forte:** a virada. O anfitrião olha para a câmera e diz que quem decide é a cliente; a seguir a história muda de gênero. Mostra o produto ("você decide a história") em vez de o explicar.

**O que conflita e os riscos:** seção 3.2. **Decisão do dono:** ficha V3.

### 2.8 O fluxo comparado com os níveis Simples, Moderado e Freedom

| Nível | Entrevista | Esboço | Aprovações (já decididas) |
|---|---|---|---|
| **Simples, 69 €** (2 ou 3 rostos no vídeo-modelo) | Não. Um formulário curto: quem é quem, nomes, a frase do cartão. | Não é gerado nada. Opcional e sem custo: o storyboard do próprio vídeo-modelo com os nomes da família escritos por cima, só para confirmar quem faz que papel. | Prévia. |
| **Moderado, 99 €** (mais 2 cenas alteradas) | Curta: 4 a 6 perguntas sobre as 2 cenas (o prato da casa, a frase da avó, o detalhe da sala). | **Proposta nova, a decidir:** esboço só das 2 cenas alteradas, com 1 rodada de ajuste. | Hoje: prévia. A decisão C2b só deu aprovações contadas ao Freedom; dar esboço e uma rodada ao Moderado é mais serviço pelo mesmo preço e mais tempo do dono. |
| **Freedom, 149 €** (até 30 s livres) | Completa: quem, onde, o que acontece, a virada, as falas, o tom. | De todas as cenas (6 a 8), com rótulos e nomes. | As mesmas 2 + 1 + 1 de hoje: o esboço acompanha o roteiro (2 rodadas), depois quadros com rostos (1) e prévia (1). |

**Custo do esboço por cena** (preços publicados que já estão no nosso sistema, `scripts/video-pago.ts`; nenhum esboço foi gerado):
- Serviço de imagem pago: 0,04 a 0,06 dólar por imagem. Com 2 tentativas por cena: **0,08 a 0,12 dólar por cena**.
- Storyboard Freedom de 8 cenas: 0,64 a 0,96 dólar; com uma rodada que refaz 3 cenas, até cerca de 1,30 dólar. Um roteiro com muitos planos curtos pede mais desenhos (o vídeo-modelo de Natal tem 18 planos em 38 segundos): com 14 desenhos, cerca de 1,10 a 1,70 dólar.
- Moderado (2 cenas): cerca de 0,20 dólar.
- Para comparar: uma tomada de vídeo de 5 segundos custa cerca de 0,85 dólar. O custo de serviços de um Freedom tem duas estimativas, nenhuma medida num vídeo inteiro: cerca de 22 € (cálculo de `docs/testes-qualidade.md`, com o roteiro novo) e 15 a 40 € (ficha M1).
- **Pode ser feito com IA de imagem barata? Sim.** Traço preto e branco é das coisas mais fáceis para um modelo de imagem. Há ainda duas rotas a testar: modelos pagos mais baratos (preço não conferido por nós) e o modelo de imagem que já está no PC (8 a 18 segundos por imagem, medido; custo zero). A rota do PC tem duas travas: a decisão de 18/12 deixou o PC "só com tarefas leves (montagem, legenda, fila)", e a licença desse modelo de imagem está registrada como não lida, com a nota "não usar em trabalho vendido" (ficha N1). Só entra com a licença lida e o ok do dono.
- **Os nomes e rótulos são escritos pelo nosso sistema por cima do desenho**, não pedidos à IA: os modelos erram letras, e assim os nomes da família não vão para o fornecedor.

**O custo que conta é o tempo do dono**, não os centavos: cada storyboard é mais uma ida e volta com o cliente.

## 3. Os cinco pontos pedidos com cuidado

### 3.1 (a) "Galahad" e a semelhança com Kingsman

**Os fatos**
- Nos filmes Kingsman, "Galahad" é o codinome do agente Harry Hart e, depois, do protagonista. A organização esconde-se atrás de uma alfaiataria em Savile Row, em Londres, e a imagem do personagem é o terno sob medida impecável (conhecimento geral dos filmes; não pesquisado hoje).
- A cena mais conhecida do primeiro filme é uma **luta dentro de uma igreja**, com o Galahad de terno. O anúncio proposto põe um Galahad de terno numa igreja onde começa uma luta estilizada.
- A marca "KINGSMAN" está registrada pela produtora dos filmes, a Marv Studios, incluindo a classe de vestuário (fato: registros públicos de marca e uma decisão do instituto europeu de marcas de janeiro de 2025). Não verificamos se "Galahad" sozinho está registrado.

**Avaliação**
- "Galahad" é um nome da lenda do rei Artur: sozinho, é de uso livre. "Savile Row" é uma rua. Um alfaiate de terno é uma figura genérica. **O problema é a soma**: nome + alfaiate + Savile Row + cavalheiro britânico + cena de ação numa igreja. Quem viu os filmes reconhece na hora.
- **Risco legal** (leitura nossa, não é parecer): processo contra um estúdio pequeno é pouco provável; uma queixa de propriedade intelectual que derrube o anúncio ou o perfil é mais provável, e basta uma para perder a conta de anúncios.
- **Risco de rosto:** ao pedir a um gerador "alfaiate britânico de terno, óculos, diretor", a IA tende a devolver um rosto parecido com o do ator. Aí o problema passa a ser o direito à imagem de uma pessoa real.
- **Risco de marca própria:** um anfitrião que lembra um filme faz o estúdio parecer derivado, o oposto de "ideias selvagens". E a regra do projeto proíbe.
- **Conclusão:** não usar como está. Trocar o nome não basta se ficarem a alfaiataria londrina, o terno de agente e a cena de ação.

**Ecos a evitar nas alternativas** (apontados pelo revisor, de memória; nenhum é cópia): pássaros costureiros existem num conto de Kipling, já em domínio público, e num desenho animado clássico; um mascote verde de pássaro lembra um aplicativo de línguas; uma costureira mandona de óculos lembra uma personagem de animação; "Aurora" é nome de princesa de desenho animado. Em Portugal, "alfaiate" é também o nome de outra ave. Tudo isto entra na conferência antes de fechar o desenho e o nome.

**Três alternativas originais** (nomes ainda por conferir nas bases de marcas e numa busca simples; nenhuma imagem foi gerada):

**1. O pássaro-alfaiate (mascote desenhado).** Existe um pássaro com este nome, que costura folhas com fios para fazer o ninho. Liga o lado "selvagem" do lema ao ofício de alfaiate sem lembrar filme nenhum.
- Nome sugerido: **Tomé, o pássaro-alfaiate**.
- Visual: pequeno, desenhado no mesmo traço preto e branco dos esboços, com um único toque de cor (a fita métrica amarela ao pescoço) e uma claquete debaixo da asa. É ele quem "costura" o esboço: a linha do desenho sai do bico.
- Voz: narrador fora de cena, caloroso e rápido, com uma versão em pt-PT e outra em pt-BR. Não precisa de boca sincronizada.
- A favor: sem rosto humano, não há semelhança com ninguém, nem o risco da fala realista, nem a dificuldade de manter o mesmo rosto. É barato, e o traço dele é o traço do produto.
- Contra: menos "cinema" e menos elegância do que um cavalheiro de terno; pode parecer infantil se o desenho não for sóbrio. Pôr um desenho dentro de uma cena filmada realista (como no anúncio) pede composição, que nunca testámos; fora disso (página, storyboard, assinatura, narração) é simples. Convém evitar o verde, para não lembrar mascotes conhecidos.

**2. A costureira-realizadora (humana, de língua portuguesa).**
- Nome sugerido: **Aurora Bainha** (o apelido é um trocadilho de costura, que deixa claro que é personagem).
- Visual: cerca de 55 anos, cabelo grisalho preso com um lápis, óculos de meia-lua numa corrente, bata de atelier azul-petróleo, dedal dourado, megafone de realizadora pendurado ao ombro. Atelier cheio de moldes de papel que são storyboards.
- Voz: mulher, grave e bem-humorada, mandona com carinho; duas versões (pt-PT e pt-BR).
- A favor: longe do universo Kingsman em tudo (mulher, lusófona, atelier em vez de agência secreta); próxima de quem compra presentes de família.
- Contra: é humana realista, logo tem os riscos de rosto igual em todos os vídeos e de fala. É a que tem mais ecos de personagens conhecidas (nome e figura): das três, a mais arriscada.

**3. O mestre alfaiate (humano, o mais próximo da ideia original).**
- Nome sugerido: **Mestre Anselmo**.
- Visual: cerca de 65 anos, colete e mangas arregaçadas, sem paletó, fita métrica ao pescoço, giz de alfaiate atrás da orelha, alfineteiro no pulso. Alfaiataria antiga de bairro, de Lisboa ou do Porto, com uma cadeira de realizador ao lado do manequim.
- Voz: barítono calmo, de quem já viu tudo; duas versões.
- A favor: guarda o "cavalheiro alfaiate" de que o dono gostou, com o trocadilho que só funciona em português de Portugal: o realizador "realiza" o sonho.
- Contra: os mesmos riscos de um humano realista; é a mais próxima do original, por isso pede cuidado no visual (sem terno de agente, sem óculos de aro grosso, sem guarda-chuva).
- **Variante que junta as duas ideias:** o Mestre Anselmo **desenhado** no traço do esboço, em vez de realista. Guarda o cavalheiro alfaiate e tira os riscos de rosto e de fala.

**O slogan sobrevive à troca:** "Peça ao Tomé (à Aurora, ao Mestre Anselmo). Ele realiza o seu sonho." Cuidado com "realiza o seu sonho" como promessa literal em anúncio: o produto tem limites (duração, número de mudanças, só adultos). "A costura certa transforma ideias em cinema" pode ficar como está.

### 3.2 (b) Armas e violência no anúncio, e a variante sem armas

**O que as regras dizem** (páginas oficiais lidas em 18/12; as versões por país não coincidem em tudo)
- **Meta (Instagram e Facebook):** os anúncios não podem conter conteúdo "chocante, sensacionalista ou excessivamente violento", nem armas apontadas para quem vê. A proibição de armas é sobre promover a venda ou o uso; uma cena de ficção não é proibida por si.
- **TikTok:** não permite anúncios que mostrem armas perigosas "na vida real"; abre exceção para armas em cenas de filmes, séries e desenhos. Imagens sangrentas são proibidas.
- **Leitura nossa:** o anúncio original não é claramente proibido, mas cai na zona em que a revisão automática rejeita ou limita a entrega. Para uma conta de anúncios nova, rejeições repetidas levam a restrições.

**Os outros riscos, que pesam mais do que as regras**
- **Os geradores recusam.** Um dos serviços já recusou um simples rosto realista nos nossos testes. Armas, dez agressores e uma igreja juntos pedem recusas e tentativas pagas.
- **É a cena que a IA faz pior:** luta com muitas pessoas em contato, as mesmas caras de plano para plano. O risco é sair com "cara e cheiro de video de IA barato", as palavras com que o dono reprovou o roteiro anterior.
- **Igreja, padre e homens armados** são uma mistura sensível para o público de Portugal e do Brasil.
- **Semelhança com Kingsman** (seção 3.1): a luta na igreja é a cena-assinatura do filme.
- **"A cliente decide tudo"** promete mais do que os níveis entregam. Melhor: "a história é sua".

**Variante sem armas: "Quem manda é a noiva"** (mesma virada, 9 cenas, cerca de 35 a 40 segundos; personagens inventados, só adultos; o anfitrião é o que o dono escolher na ficha V2, aqui chamado "o anfitrião")

1. Cerimônia de casamento ao ar livre, numa quinta, ao fim da tarde. Tudo certinho e um pouco aborrecido. O celebrante fala; um convidado boceja.
2. Entre os padrinhos, o anfitrião, com um caderno de esboços fechado na mão. (Se for o mascote: pousado no ombro de um padrinho.)
3. Ele vira-se para a câmera: "Neste filme, quem manda é ela. Até no que vem a seguir." Abre o caderno: lá dentro, o esboço em traço desta mesma cena.
4. A noiva olha para o caderno, sorri e vira a página. No esboço seguinte lê-se o rótulo "ENTRA A FANFARRA". O desenho ganha cor e movimento.
5. Dez músicos de fanfarra irrompem pelo corredor, de bombo e trompetes. Os convidados viram-se, espantados.
6. Os noivos largam as mãos do celebrante e viram estrelas de musical: ele rodopia-a, o véu voa, os padrinhos entram na coreografia.
7. Plano largo, cômico: a avó a dançar com o trombonista, o celebrante a marcar o ritmo com o livro.
8. A noiva vira a página de volta. Silêncio de repente; todos no lugar, despenteados e sem fôlego. O celebrante: "Pode beijar a noiva." O beijo.
9. O anfitrião fecha o caderno, satisfeito. Cartão final: o slogan e **[MARCA]**.

**Por que esta variante é melhor para nós**
- Mantém a quebra da quarta parede e a mudança de gênero; os "dez criminosos" viram dez músicos, e a invasão continua a ser a surpresa.
- **Mostra o produto dentro do anúncio:** o esboço que vira filme é exatamente o que o cliente vai receber.
- Fica mais perto do que já testámos (dança) e evita o que os geradores recusam. **Não está provado:** os testes foram de dança de uma pessoa ou de um grupo pequeno; dez músicos com instrumentos e pessoas a dançar em par nunca foram gerados.
- Não tem igreja nem armas: não vemos nela nada que as regras de anúncios lidas proíbam (leitura nossa).

**Limites desta variante**
- **Versão curta recomendada pelo revisor:** cerca de 20 segundos, 3 ou 4 músicos em vez de dez, menos planos de grupo. É mais barata e mais fácil de sair bem.
- **Ordem:** só produzir depois do teste "esboço → vídeo" da fase 1 (o anúncio promete exatamente isso) e, de preferência, depois da primeira entrega real.
- **O anúncio mostra um casamento, que o produto ainda não entrega** (até 6 rostos, uma autorização por pessoa). Ou o cartão final diz o que se vende ("a sua história, com até 6 pessoas"), ou a cena troca-se por uma festa pequena.
- **Ecos conhecidos** (do revisor, de memória): desenho que vira filme lembra um clipe musical famoso dos anos 80; músicos-surpresa num casamento lembram uma comédia romântica. São lugares-comuns, não cópias, mas o desenho deve ter traço próprio.

**Custo de produzir** (estimativa nossa, nada medido): 9 cenas de cerca de 4 a 5 segundos, a 0,17 dólar por segundo, com 3 tentativas por cena: cerca de 18 a 23 dólares em vídeo; com quadros, voz e música, e mais tentativas nas cenas de grupo, **40 a 120 dólares**. A versão curta ficaria perto da metade. Só se produz com um valor aprovado pelo dono e depois de a marca e o anfitrião estarem escolhidos.

### 3.3 (c) Usar o nome da empresa como marca pública

**O que NÃO muda, seja qual for a marca**
- **Fatura:** sai sempre da empresa, com o nome e o número fiscal dela. Marca e nome da empresa podem ser diferentes; é o caso normal.
- **Código de atividade (CAE) e objeto social:** a atividade de produção de vídeo tem de ser comunicada às Finanças de qualquer forma; a mudança do objeto social ficou para janeiro, só se o negócio continuar e com o ok do dono (decisão N2). A marca não mexe em nada disso.
- **Identificação legal:** a página de condições mostra sempre nome, número fiscal e morada da empresa.
- **Proteção de dados:** a responsável pelas fotos é sempre a empresa.

**O que muda**

| | Nome da empresa como marca | Marca nova, "um estúdio da [MARCA]" |
|---|---|---|
| Custo e tempo | Zero: o domínio existe. | Escolher e conferir um nome; domínio novo (um .pt custava 15,49 € mais IVA no primeiro ano, fato da ficha F17). |
| Confiança na compra | O nome do anúncio, do pagamento e da fatura é o mesmo. | O cliente vê um nome no anúncio e outro na fatura (resolve-se com uma linha no rodapé). |
| Reputação | Uma queixa pública de consumidor, ou um vídeo polêmico, aparece com o mesmo nome que os clientes de software procuram. Este risco já estava escrito na decisão N2. | As queixas tendem a ficar no nome do estúdio. Legalmente a empresa responde igual. |
| Site e buscas | O domínio passa a servir dois públicos (empresas que querem software, famílias que querem um vídeo). Um endereço separado dentro do domínio arruma o site, mas **não separa a reputação**: queixas e buscas vão pelo nome. | Cada negócio com o seu site. |
| Futuro | Vender, fechar ou mudar o estúdio mexe no nome da empresa. | O estúdio pode ser vendido, fechado ou mudado sem tocar na empresa. |
| História da marca | O paralelo entre as duas palavras do nome (criatividade e método) já existe e o dono gosta dele. | O paralelo do nome perde-se; o lema serve a qualquer marca e pode ficar. |

**O peso de cada lado:** o que a empresa poupa com o próprio nome é pouco (um domínio e alguns dias). O que arrisca é o nome com que ganha a vida no software, numa atividade nova que mexe com rostos de pessoas reais e IA, o tipo de coisa que gera queixas públicas. Por isso a recomendação da ficha V1 é a marca nova ligada à empresa, a não ser que o dono faça questão do nome e aceite esse risco.

**O que ninguém conferiu ainda**
- **Nome de empresa registrado não é marca registrada.** O registro da empresa não impede outra pessoa de ter a mesma palavra como marca para vídeo ou entretenimento. É preciso procurar nas bases públicas de marcas de Portugal, da União Europeia e do Brasil (a busca é grátis; o registro custa uma taxa por país, valor não conferido).
- Se o nome se lê e se escreve com facilidade nos dois países, e se o perfil nas redes está livre.
- Esta sessão não recebeu o nome real, de propósito; por isso não o avaliou.

**Em qualquer caso:** nada muda no Natal. A decisão N5 (vender sem marca nova) e o nome provisório do teste de anúncio continuam.

### 3.4 (d) MB WAY e Pix comparados com a Stripe já aprovada

**Resposta curta: os dois estão dentro da Stripe.** Não é preciso contratar outro serviço.

| | MB WAY na Stripe | Pix na Stripe |
|---|---|---|
| Conta portuguesa pode usar? | Sim. | Sim, segundo a página principal da documentação: Portugal está na lista de países do vendedor. Uma página mais antiga lista só Brasil e Estados Unidos; **confirma-se no painel da conta**, quando ela existir. |
| Quem pode pagar | Clientes em Portugal. | Clientes no Brasil. |
| Moeda | Euro. | O cliente paga em reais; a conta portuguesa recebe em euros. |
| Links de pagamento (o que foi aprovado na C3) | Sim. | Sim. |
| Taxa da Stripe | 1,5 % + 0,25 € (conferido na ficha C3). | Não está na página da documentação: **não confirmado**. |
| Já estava previsto? | Sim: decisão C3. | Sim, como proposta: a ficha antiga F11 ("como receber do Brasil", para janeiro) já recomendava "Stripe de Portugal com Pix e cartão". |
| Imposto | – | IOF, um imposto brasileiro de 3,5 % sobre compras ao exterior, cobrado ao comprador por cima do preço (ou absorvido por nós, se assim se configurar). |
| Limites | Até 5 000 € por pagamento. | Cerca de 3 000 dólares por dia e 10 000 por mês, por cliente. |
| Devolução | Até 365 dias. | Até 90 dias. |
| Contestação | **Existe**: o cliente pode contestar por fraude, duplicado ou valor errado, e há 7 dias para responder. | Só em casos de fraude, pelo mecanismo dos bancos brasileiros; a Stripe diz que o vendedor não pode contestar. |
| Outros | Só vendas a consumidores (não a empresas); não serve para cobrança recorrente. | – |

Fonte: documentação oficial da Stripe (páginas "Pix" e "MB WAY"), lida em 2026-12-18.

**Duas notas**
- **Correção à ficha C3:** ela dizia que MB WAY "não tem esse risco" de contestação. A documentação diz que tem, em casos limitados. O risco continua pequeno e a decisão não muda; a correção ficou anotada na própria ficha C3.
- **O Pix é a parte fácil de vender ao Brasil.** A difícil é fiscal e legal: IVA de uma venda de uma empresa portuguesa a um consumidor brasileiro, preço em reais, lei brasileira de defesa do consumidor (prazo de arrependimento) e de proteção de dados. São perguntas para o contabilista e para o advogado, antes da primeira venda ao Brasil. O gancho brasileiro já existe (o Papai Noel em pt-BR), mas os sócios no Brasil ficaram fora do Sprint (N5).

### 3.5 (e) Fluxo e níveis

Tabela e custos na seção 2.8. Em uma frase: **Simples não tem entrevista nem esboço gerado; Freedom tem o fluxo inteiro, dentro das aprovações e do preço já decididos; no Moderado, a mini-entrevista e o esboço de 2 cenas são proposta nova, que o dono decide na fase 1.** O custo de serviços do esboço fica em 1 a 2 dólares por storyboard.

## 4. Como adaptar: roteiro em fases

### Fase 0 — Natal (até 24/12; balanço de 26 a 30/12)

**Regra: esta visão não muda nada no que está em curso.** As outras sessões seguem: a página de venda e a privacidade, o roteiro novo do vídeo-modelo e os testes dos serviços.

- **Entregas que já estão em curso** (não são desta visão): escolher a história do vídeo-modelo (ficha R1), vagas e prazo (M1), produzir o vídeo-modelo, conta Stripe, resposta do contabilista.
- **O que esta visão acrescenta, sem custo:** este documento e as três fichas (V1, V2, V3). No balanço de 26 a 30/12, aproveitar o primeiro pedido cronometrado para saber quantos minutos do dono cabem numa etapa a mais.
- **O que o dono decide:** nada novo que trave o Natal. Primeiro as fichas que travam a venda (história do vídeo-modelo, vagas e prazo). As fichas V1 a V3 ficam para depois de 26/12.
- **Custo estimado:** 0 €.

### Fase 1 — Janeiro e fevereiro: entrevista guiada e storyboard em esboço

**O que se vende entretanto:** os vídeos-modelo nos três níveis continuam, com temas fora do Natal (aniversário, e as datas seguintes: Dia dos Namorados em Portugal, 14 de fevereiro; Dia do Pai em Portugal, 19 de março; Dia da Mãe em maio nos dois países; Dia dos Namorados no Brasil, 12 de junho). O Freedom com entrevista e esboço entra quando os passos 1 a 5 estiverem prontos.

**Carga do dono:** janeiro já tinha advogado, contabilista, a revisão do plano do Claude e as fichas antigas. Esta fase soma, por estimativa nossa, 6 a 10 horas dele (ler e responder fichas, escolher o traço, ver os testes), fora os pedidos. Se não couber, estica-se para fevereiro; a ordem abaixo é a prioridade.

Entregas, na ordem:

0. **Antes de tudo: quando o cliente paga** (ficha própria, seção 2.6) e a **busca nas bases de marcas** para o nome escolhido na V1 (grátis). **Advogado e contabilista** (já previstos para janeiro) entram aqui, não no fim: os textos do passo 4 dependem deles.
1. **Guia de entrevista** (sem custo). Um roteiro de perguntas por nível (formulário ou mensagens prontas) que termina numa "ficha da história": quem, onde, o que acontece, a virada, as falas, o tom, o que não pode faltar. Primeira versão sem robô: o dono conduz com o guia, e o roteiro é escrito a partir da ficha. A IA a conversar sozinha com o cliente fica para depois do advogado e da decisão sobre o plano comercial do Claude (C6).
2. **Teste do esboço** (até 10 €, com o ok do dono). Duas ou três rotas (serviço barato, serviço que já usamos e, se a licença deixar, o PC), as mesmas 6 cenas: cerca de 1 a 2 €. O dono escolhe o traço. Depois, a prova que importa: 3 cenas levadas de esboço a quadro e a vídeo, para ver se o filme respeita o desenho (cerca de 3 a 5 dólares de vídeo).
3. **Gerador de storyboard** (sem custo de serviço além dos centavos por pedido). Do roteiro sai uma folha por cena, com rótulos e nomes postos pelo sistema, numa página que se manda pelo WhatsApp.
4. **Regras do ciclo de aprovação**, com o advogado. Texto para a página e para as condições: o que o esboço mostra e o que não mostra; onde entra em cada nível (seção 2.8).
5. **Marca e anfitrião**, conforme as respostas às fichas V1 e V2: ficha do personagem, 3 a 5 desenhos de teste do anfitrião (centavos), conferência de semelhanças, endereço do site.
6. **Anúncio-conceito**, conforme a ficha V3, depois da marca, do anfitrião, do teste do passo 2 e, de preferência, da primeira entrega real.

Perguntas novas desta visão para o advogado e o contabilista: homenagens a pessoas falecidas, vendas ao Brasil (imposto, lei do consumidor, proteção de dados) e guardar personagens de clientes por mais de 30 dias.

**O que o dono decide na fase 1**
- **quando o cliente paga**, agora que existe o esboço: manter "depois da prévia", pagamento ou sinal na aprovação do esboço, ou sinal antes do esboço (seção 2.6). É a primeira;
- se o Moderado ganha a mini-entrevista e o esboço das 2 cenas pelo mesmo preço (seção 2.8);
- o valor para o teste do esboço (até 10 €) e para o anúncio (40 a 120 dólares; perto da metade na versão curta);
- se e quando abrir a venda ao Brasil com Pix;
- menores (ficha F16, já escrita) e as fichas antigas que continuarem de pé.

**Custo estimado da fase 1**
- Testes e desenhos: até 10 €.
- Anúncio-conceito: 40 a 120 dólares, se aprovado.
- Custos que já existiam e não vêm desta visão: mudança do objeto social (cerca de 200 €, valor não confirmado), advogado (valor não orçado), registro da marca (taxa não conferida).

**Critério para passar à fase 2:** pelo menos 5 pedidos Freedom ou Moderado entregues com entrevista e esboço; tempo do dono por pedido medido; a pergunta "o filme respeitou o esboço?" respondida com sim pelos clientes na maioria dos casos.

### Fase 2 — Módulos (fevereiro em diante, só com a fase 1 medida)

| Módulo | O que é | O que o dono decide antes | Custo estimado |
|---|---|---|---|
| **Personagem reutilizável** | O cliente (ou uma empresa) fica com um personagem ou um "elenco" guardado, para novos vídeos saírem mais rápido e mais baratos. | Para rostos de pessoas reais, guardar o elenco **contraria a promessa de apagar em 30 dias**: pede autorização própria e texto novo. Para personagens inventados e mascotes de empresa, não há esse problema. | Centavos por ficha de personagem; o trabalho é de sistema. |
| **Roteiro de vídeo explicativo** | A mesma entrevista e o mesmo esboço, com outro guia de perguntas, para explicar um produto ou serviço. | Preço e se o roteiro é vendido sozinho. | Quase zero em serviços. |
| **Roteiro e vídeo de comercial** | Vídeo sob medida para empresas. | Venda a empresas: licença de uso, música para publicidade, fatura com número fiscal, meios de pagamento (o MB WAY da Stripe não serve). | A orçar por projeto. |
| **Entrada barata sem acompanhamento** | Modelos prontos e "meme interativo" a preço baixo. | Mudar a regra "todo vídeo tem a minha supervisão" para conferência por amostra. | Depende do volume; só vale com automação. |
| **Brasil com Pix** | Venda aberta ao Brasil. | Depois do contabilista e do advogado. | Taxas por venda; IOF de 3,5 % no preço. |

Cada módulo entra com uma ficha própria quando chegar a vez. Nenhum é prometido em público antes disso.

## 5. O que o dono decide agora

Três fichas, em `docs/decisoes.md`, seção "Pendentes":
- **V1 — Com que nome o estúdio aparece em público:** uma marca nova ligada à empresa (recomendada), o nome da empresa, ou decidir depois do balanço do Natal.
- **V2 — Quem é o anfitrião do estúdio:** o mascote pássaro-alfaiate (recomendado), um alfaiate ou costureira original de língua portuguesa, realista ou desenhado, ou nenhum por agora; o "Galahad" como está não é recomendado.
- **V3 — O anúncio-conceito:** a variante sem armas "Quem manda é a noiva", em versão curta e só depois do teste do esboço (recomendada), o original, ou adiar.

## 6. Fontes

- Stripe, documentação do Pix: https://docs.stripe.com/payments/pix
- Stripe, documentação do MB WAY: https://docs.stripe.com/payments/mb-way
- Meta, normas de publicidade, conteúdo violento: https://transparency.meta.com/policies/ad-standards/objectionable-content/violent-graphic-content/
- Meta, normas de publicidade, armas: https://transparency.meta.com/policies/ad-standards/restricted-goods-services/weapons-ammunitions-explosives
- TikTok, política de anúncios, produtos perigosos: https://ads.tiktok.com/help/article/tiktok-ads-policy-dangerous-products-or-services
- TikTok, política de anúncios, violência: https://ads.tiktok.com/help/article/tiktok-ads-policy-violence-and-dangerous-activities
- Marca KINGSMAN da Marv Studios: registro nos Estados Unidos que inclui vestuário (classe 25), https://trademarks.justia.com/792/03/kingsman-79203810.html ; decisão europeia de 2025 sobre a mesma marca em bebidas, https://www.marks-clerk.com/insights/latest-insights/102kzc8-euipo-considers-similarity-between-alcoholic-and-non-alcoholic-beverages-and-consumer-habits-kingsman-appeal/
- Preços por segundo e por imagem dos serviços: `scripts/video-pago.ts` e `docs/testes-qualidade.md`.
- Decisões citadas (C1, C2, C2b, C3, C4, C6, N1, N2, N4, N5, F11, F15, F16, F17, F18, M1, M2, R1): `docs/decisoes.md`.
