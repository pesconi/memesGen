# Oferta de Natal: vídeo-modelo × nível

*Reescrito em 2026-12-18 para o posicionamento "customização total e simplificada" (`00-posicionamento.md`), depois de o dono tirar a produção de vídeo do PC local. **Os 3 níveis e os preços aprovados não mudaram** (ficha C2b, opção A). Mudaram: de onde vem o custo (chamadas pagas a serviços, em vez de horas de placa), o que limita as vagas (o tempo de supervisão do dono) e a privacidade (as fotos passam a ser enviadas a fornecedores de IA). Nada foi publicado, cobrado nem gasto por esta sessão.*

## 1. A ideia em duas escolhas

**Promessa:** o vídeo de Natal da vossa família, feito à medida por um estúdio: vocês escolhem e aprovam, nós tratamos de tudo.

O cliente escolhe **um vídeo-modelo** e **um nível** de personalização. Não há vídeo "igual para todos com o nome da família": tudo é personalizado, com qualidade profissional, "de um jeito que não seja possível ir ao Gemini e pedir um igual" (dono, ficha C1).

### Os vídeos-modelo

| Modelo | O que é | Estado |
|---|---|---|
| **O Pai Natal da família** (Portugal, pt-PT) | Comédia de 28 s na consoada: batem à porta, é o Pai Natal, a família fica pasmada, ele tira a máscara e é o tio. Mesa, casa e família portuguesas | por produzir na rota nova (serviços de mercado) |
| **O Papai Noel da família** (Brasil, pt-BR) | A mesma história na ceia brasileira | por produzir na rota nova; a versão feita no PC local serve de roteiro e de referência |
| **A dança da família** | O grupo da foto dança a mesma coreografia, sem falas | o exemplo público usa uma família inventada |
| **"Trend" à escolha** | O cliente mostra um formato das redes; o estúdio diz se consegue e em que nível cabe | caso a caso |

"Recado do Pai Natal" continua guardado: sem pessoas do cliente, não cabe na regra "tudo personalizado".

### Os níveis (preços aprovados na ficha C2b, com IVA de 23 %)

| Nível | O que muda | Preço | Serviços de IA por vídeo (estimativa) | Tempo do dono (estimativa) | Sobra sem IVA e sem a taxa de pagamento, antes dos serviços |
|---|---|---|---|---|---|
| **Simples** | 2 ou 3 rostos da família entram no modelo; história, cenário e música iguais. Rosto a mais: +15 €, até 6 | 69 € | 5 a 20 € | 1 h 30 a 2 h | 54,81 € |
| **Moderado** | O Simples mais 2 cenas alteradas: número de pessoas, comida da mesa, pormenores da casa, outra dança | 99 € | 8 a 28 € | 2 h a 2 h 30 | 78,75 € |
| **Avançado "Freedom"** | Até 30 s livres; o cliente manda vídeos, imagens e estilos e aprova roteiro, quadros e cenas. Inclui 2 pedidos de mudança no roteiro, 1 nos quadros, 1 nas cenas | 149 € | 15 a 40 € | 2 h 30 a 3 h 30 | 118,65 € |

**De onde vêm os números dos serviços (preliminares, não medidos num vídeo inteiro):**
- Preço por clipe nos primeiros testes pagos de 18/12 (registo da sessão que compara as rotas): cerca de 0,15, 0,60 e 0,90 dólares por clipe, conforme a ferramenta. Tentativa falhada também se paga (2 falhas custaram 0,60 dólares).
- Inferência nossa: o Simples refaz 4 a 8 cenas, com até 3 tentativas por cena (12 a 24 clipes); o Moderado soma 2 cenas novas; o Freedom é um vídeo novo de 8 cenas mais os pedidos de mudança. Voz e música somam pouco.
- **Estimativa mais recente do Simples: 12 a 27 dólares por vídeo** (`projetos/natal/roteiro-v2.md`, secção 10: 8 planos refeitos; 12 com a versão rápida do modelo de fala, 27 com a completa). **Ainda não medido.** Fica acima dos 5 a 20 € da tabela; com 27 dólares, a sobra do Simples desce para cerca de 30 € antes do anúncio. Não se muda preço nem se abre ficha por agora (indicação do maestro).
- **A preencher** quando a sessão das rotas registar o custo de um vídeo inteiro em `docs/testes-qualidade.md`. Até lá não se muda preço: se a medição mostrar margem ruim ou folga, isso vai ao dono numa ficha.
- O tempo do dono por pedido (conversa, conferir autorizações e rostos, ver a prévia, entregar e faturar) nunca foi medido.
- Se o anúncio trouxer os pedidos ao custo previsto (10 € cada), desconta-se mais 10 € por vídeo.

## 2. O que vale em todos os níveis

- **Supervisão direta do dono:** nenhum vídeo sai sem ele o ver e aprovar.
- **Declaração do cliente:** quem encomenda declara por escrito que pede expressamente o vídeo, que tem direito ao material que envia e que assume a responsabilidade pelo pedido e pelo uso (texto na landing page, secção "Condições").
- **Autorização de cada pessoa retratada (N4):** a declaração do cliente não a substitui. Só adultos; cada pessoa envia do seu telemóvel a autorização escrita e um áudio; o dono confere os rostos.
- **Privacidade (mudou; resposta do dono à ficha M2):** as fotos **são enviadas a serviços externos de IA** para gerar o vídeo, e os textos dizem-no claramente, sem prometer o que esses serviços fazem com elas. **O cliente confirma no pedido que tem autorização de cada pessoa para esse envio** (obrigatório). Do nosso lado, as fotos e os ficheiros intermédios são apagados até 30 dias depois da entrega. O serviço escolhe-se pela qualidade; com o mesmo modelo, usa-se a fal.ai, que já inclui acordo de dados (`05-privacidade-fornecedores.md`).
- **Prévia antes de pagar:** o cliente vê a prévia com marca de água e só paga se aprovar. O link de pagamento (Stripe) é enviado pelo dono nesse momento.
- **Prazo:** até 72 horas depois da aprovação total (fotos, autorizações de todos e, conforme o nível, cenas, roteiro e quadros). O tempo de resposta do cliente não conta.
- **Aviso de Natal:** pedidos até 23 ou 24 de dezembro; quem pede perto do Natal pode receber depois do dia 25. Diz-se a data prevista antes de começar.
- **Aviso de IA** em cada vídeo, na página e no anúncio.
- **Não se faz:** crianças ou adolescentes a aparecer; voz imitada de uma pessoa; música conhecida; marcas e personagens de terceiros; figuras públicas; vídeos para expor ou enganar alguém.

## 3. Vagas e prazo: o limite agora é o tempo do dono

- **Já não há limite de placa.** Os serviços geram um clipe em minutos e fazem vários pedidos ao mesmo tempo. O que limita é a supervisão do dono, que vê todos os vídeos: 1 h 30 a 3 h 30 por pedido (estimativa).
- **O que continua publicado, porque foi aprovado e não mudou:** **5 vagas** e **72 horas** depois da aprovação total. Cinco vídeos Simples pedem 7 h 30 a 10 h do dono.
- **O motivo dito ao cliente muda:** deixa de ser "fazemos um vídeo de cada vez"; passa a ser "cada vídeo é acompanhado por uma pessoa do princípio ao fim, por isso aceitamos poucos pedidos".
- **Proposta para aumentar (ficha M1 em `docs/decisoes.md`, à espera do dono):** depois de o primeiro pedido pela rota nova ser entregue com o tempo do dono medido, subir para 8 vagas, no máximo 2 pedidos novos por dia. É provável que esse degrau só chegue depois de 23 de dezembro: na prática, este Natal são 5. As 72 horas ficam: a folga serve para refazer uma cena e para a conferência, não para esperar pela máquina.
- A página passa a "Esgotado para este Natal" quando as vagas acabam (`vagas.total` em `landing/config.js`); os botões abrem a lista de janeiro.

## 4. Dinheiro: três cenários (contas simples, não previsão)

| Cenário | Vendas | Receita com IVA | Sobra sem IVA e sem taxas | Serviços de IA (estimativa) | Anúncio | Horas do dono |
|---|---|---|---|---|---|---|
| Fraco | 2 Simples | 138 € | ~110 € | 10 a 40 € | 60 € | 3 a 4 h |
| Médio (as 5 vagas) | 3 Simples, 1 Moderado, 1 Freedom | 455 € | ~362 € | 38 a 128 € | 60 € | 9 a 12 h |
| Se a ficha M1 abrir 8 vagas | 5 Simples, 2 Moderados, 1 Freedom | 692 € | ~550 € | 56 a 196 € | 60 € | 14 a 18 h 30 |

**Risco novo de "só paga se gostar":** uma prévia recusada custava só eletricidade; agora custa os serviços já pagos (5 a 40 €, conforme o nível) e o tempo do dono. Não há sinal no pedido (decisão do dono na ficha C2b). A produção dos vídeos-modelo também se paga (inferência nossa: 15 a 25 dólares cada, uma vez). Este Natal prova se o produto vende e a que custo; é a prioridade que o dono deu ("provar que isso é viável").

## 5. O que tem de estar provado antes de vender

1. **Um vídeo-modelo completo feito pela rota nova e aprovado pelo dono** (até agora há clipes soltos aprovados).
2. **Rosto real com fala:** um rosto real, com autorização, parecido e com a boca certa, na rota nova. Sem isso, o Simples e o Moderado dos vídeos de Natal não se vendem; ficam o Dança e o Freedom sem falas de pessoas reais.
3. **Sotaque de Portugal** na voz. Se falhar, o Pai Natal pt-PT sai sem falas (decisão do dono). Não se imita a voz de nenhuma pessoa real.
4. **A confirmação do cliente e a lista de serviços** nos textos (ficha M2, respondida), e a chave de produção própria deste projeto.
5. **Termos comerciais** de cada serviço lidos (uso comercial dos vídeos) e resposta do contabilista (condições que já vinham de antes).

## 6. O vídeo enviado é o anúncio

As famílias mandam o vídeo aos familiares, e cada envio mostra o produto a outra família. O cartão final leva, pequeno, o nome do perfil durante 3 s; a mensagem de entrega traz uma frase pronta para colar ("Feliz Natal da nossa família! 🎄 (feito em @[perfil])"). Publicar o vídeo de um cliente como exemplo pede uma autorização à parte de cada pessoa.
