# Oferta de Natal: vídeo-modelo × nível

*Reescrito em 2026-12-18 depois das respostas do dono às fichas C1 a C6 (`docs/decisoes.md`). Substitui a tabela de combos com base a 19,90 €, que foi reprovada. **Preços aprovados pelo dono em 2026-12-18 (ficha C2b, opção A).** Nada foi publicado, cobrado nem gasto.*

## 1. A ideia em duas escolhas

O cliente escolhe **um vídeo-modelo** e **um nível** de personalização. Não há vídeo "igual para todos com o nome da família": o dono decidiu que tudo é personalizado, com qualidade de estúdio, "de um jeito que não seja possível ir ao Gemini e pedir um igual".

### Os vídeos-modelo

| Modelo | O que é | Estado |
|---|---|---|
| **O Pai Natal da família** (Portugal, pt-PT) | Comédia de 28 s na consoada: batem à porta, é o Pai Natal, a família fica pasmada, ele tira a máscara e é o tio. Mesa, casa e família portuguesas | por produzir; depende do teste de sotaque (`projetos/natal/roteiro-pt.md` e `roteiro-pt-venda.md`) |
| **O Papai Noel da família** (Brasil, pt-BR) | A mesma história na ceia brasileira | em montagem (entrega A8, `projetos/natal/roteiro.md`) |
| **A dança da família** | O grupo da foto dança a mesma coreografia, sem falas | a primeira encomenda é a prova; o exemplo público usa uma família inventada |
| **"Trend" à escolha** | O cliente mostra um formato das redes; o estúdio diz se consegue e em que nível cabe | caso a caso; "Foto de família ganha vida" (`projetos/natal-foto-viva/`) é a primeira trend pronta a produzir |

"Recado do Pai Natal" (`projetos/natal-recado/`) fica guardado: sem pessoas do cliente, não cabe na regra "tudo personalizado".

### Os níveis (preços aprovados na ficha C2b, com IVA de 23 %)

| Nível | O que muda | Preço | Placa de vídeo | Tempo do dono | Sobra (sem IVA, menos a taxa de pagamento) |
|---|---|---|---|---|---|
| **Simples** | 2 ou 3 rostos da família entram no modelo; história, cenário e música iguais. Rosto a mais: +15 €, até 6 | 69 € | 4 a 5 h | 1 h 30 a 2 h | 54,81 € |
| **Moderado** | O Simples mais 2 cenas alteradas: número de pessoas, comida da mesa, pormenores da casa, outra dança | 99 € | 5 a 6 h | 2 h a 2 h 30 | 78,75 € |
| **Avançado "Freedom"** | Até 30 s livres; o cliente manda vídeos, imagens e estilos e aprova roteiro, quadros e cenas. Inclui 2 pedidos de mudança no roteiro, 1 nos quadros, 1 nas cenas | 149 € | 6 a 8 h | 2 h 30 a 3 h 30 | 118,65 € |

Tudo estimativa a partir de `docs/operacao.md` 2.1 (cena de 4 a 5 s: 5 a 7 min; fala acerta 2 em 3; acabamento: 5 a 7 min por segundo). Nenhum vídeo destes foi cronometrado inteiro. Se o anúncio trouxer os pedidos ao custo previsto (10 € cada), desconta-se mais 10 € por vídeo.

## 2. O que vale em todos os níveis

- **Supervisão direta do dono:** nenhum vídeo sai sem ele o ver e aprovar.
- **Declaração do cliente:** quem encomenda declara por escrito que pede expressamente o vídeo, que tem direito ao material que envia e que assume a responsabilidade pelo pedido e pelo uso (texto na landing page, secção "Condições").
- **Autorização de cada pessoa retratada (N4):** a declaração do cliente não a substitui. Só adultos; cada pessoa envia do seu telemóvel a autorização escrita e um áudio; o dono confere os rostos; nada vai a IA externa nem à nuvem; fotos apagadas em 30 dias. Textos em `venda/natal/saida/04` a `06`.
- **Prévia antes de pagar:** o cliente vê a prévia com marca de água e só paga se aprovar. O link de pagamento (Stripe) é enviado pelo dono nesse momento.
- **Prazo:** até 72 horas depois da aprovação total (fotos, autorizações de todos e, conforme o nível, cenas, roteiro e quadros). O tempo de resposta do cliente não conta.
- **Aviso de Natal:** pedidos até 23 ou 24 de dezembro; quem pede perto do Natal pode receber depois do dia 25. Diz-se a data prevista antes de começar.
- **Aviso de IA** em cada vídeo, na página e no anúncio.
- **Não se faz:** crianças ou adolescentes a aparecer; voz imitada de uma pessoa; música conhecida; marcas e personagens de terceiros; figuras públicas; vídeos para expor ou enganar alguém.

## 3. Vagas (o que o PC aguenta)

- Cenário prudente: cerca de 25 horas vendáveis de placa por semana (`docs/operacao.md` 2.3).
- De domingo, 20, a quinta, 24: cerca de 18 horas, **4 vídeos Simples**. Até domingo, 27: **5 a 6 Simples, ou 4 a 5 Moderados, ou 3 a 4 Freedom**.
- As mesmas horas pagam as vagas do Dança já prometidas e a produção dos vídeos-modelo.
- A página publica **5 vagas** e passa a "Esgotado para este Natal" quando acabarem (`CONFIG.vagas.total`); depois disso os botões abrem a lista de janeiro.
- **Expansão, se a procura passar das vagas** (números do maestro, 18/12; detalhe na ficha C2b):
  - **nuvem à hora:** cerca de 2,69 dólares por hora, 4 a 6 dólares por vídeo Simples. Hoje a decisão do dono é "sem nuvem" e os textos prometem que as fotos não saem do PC: com fotos de clientes, pede decisão dele e autorização nova. Sem isso serve só para os vídeos-modelo com personagens inventadas;
  - **servidor próprio** (RTX 5090, 128 GB): 13 900 a 16 300 € com IVA mais 85 a 110 € de luz por mês; equivale a cerca de 290 vídeos Simples de sobra. Só depois de vendas provadas e de os preços normalizarem;
  - nos dois casos o limite passa a ser o tempo do dono (12 vídeos: 18 a 30 horas numa semana).

## 4. Dinheiro: três cenários (contas simples, não previsão)

| Cenário | Vendas | Receita com IVA | Sobra sem IVA e sem taxas | Anúncio | Horas do dono |
|---|---|---|---|---|---|
| Fraco | 2 Simples | 138 € | ~110 € | 60 € | 3 a 4 h |
| Médio | 3 Simples, 1 Moderado, 1 Freedom | 455 € | ~362 € | 60 € | 9 a 12 h |
| Cheio (PC atual) | 6 Simples | 414 € | ~329 € | 60 € | 9 a 12 h |

Este Natal não paga o trabalho: prova se o produto vende e a que custo. É a prioridade que o dono deu ("provar que isso é viável").

## 5. O que tem de estar provado antes de vender

1. **Vídeos-modelo aprovados pelo dono** (Papai Noel e Pai Natal).
2. **Troca de rosto com fala:** um rosto real no modelo, parecido e com a boca certa. Sem isso, o Simples e o Moderado dos vídeos de Natal não se vendem; ficam o Dança e o Freedom sem falas de pessoas reais.
3. **Sotaque de Portugal** no gerador de fala. Se falhar, o Pai Natal pt-PT sai com outra solução de voz ou sem falas (decisão do dono).
4. Licenças aceites no Hugging Face e resposta do contabilista (condições que já vinham de antes).

## 6. O vídeo enviado é o anúncio

As famílias mandam o vídeo aos familiares, e cada envio mostra o produto a outra família. O cartão final leva, pequeno, o nome do perfil durante 3 s; a mensagem de entrega traz uma frase pronta para colar ("Feliz Natal da nossa família! 🎄 (feito em @[perfil])"). Publicar o vídeo de um cliente como exemplo pede uma autorização à parte de cada pessoa.
