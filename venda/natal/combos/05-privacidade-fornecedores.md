# Privacidade e fornecedores de IA: cláusula nova e o que conferir

*Escrito em 2026-12-18. A produção saiu do PC local (decisão do dono); por isso **todo o texto que prometia "as fotos não saem do nosso computador" ou "não são enviadas a IA de terceiros" foi trocado**. Este arquivo tem: (1) a cláusula nova; (2) o que as políticas públicas de cada fornecedor dizem; (3) a lista do que o dono tem de conferir. **Não é parecer jurídico.** Nenhuma conta foi criada, nenhum termo foi aceite e nada foi enviado a nenhum fornecedor por esta sessão.*

## 0. Decisão do dono (resposta à ficha M2, 2026-12-18)

Palavras dele: "não adianta ficar batendo na questão legal disso, o usuário vai confirmar que temos autorização para passar a imagem que ele mandou pra IA. Use o que temos de melhor".

Como se aplica:
- **O cliente confirma, no pedido, que tem autorização de cada pessoa** para as imagens serem enviadas a serviços externos de IA. A confirmação é simples e obrigatória: sem ela, não se gera.
- **A escolha do serviço é pela qualidade.**
- **Os textos dizem claramente que as fotos vão para serviços externos de IA** e deixam de prometer o que esses serviços não garantem (em especial "sem uso para treinar modelos", "obrigados por contrato" e "apagado nos fornecedores").
- **Mantém-se:** só adultos; apagamento do nosso lado em 30 dias; aviso de IA; o texto de autorização que cada pessoa envia (decisão N4), agora sem promessas sobre os serviços.
- **Escolha técnica do maestro:** entre serviços com o mesmo modelo e a mesma qualidade, as fotos de clientes vão pela fal.ai e não pela conta comum da Runway, porque a fal já inclui o acordo de tratamento de dados nos termos.
- **Risco que fica, dito às claras:** a confirmação do cliente não substitui a autorização de cada pessoa nem as obrigações da empresa perante a lei de proteção de dados; quem faz o vídeo responde mesmo que o cliente tenha confirmado. Fica para o advogado em janeiro (`../saida/12-perguntas-advogado.md`, pontos 16 a 21).

As secções 3 e 4 abaixo (o que as políticas dizem e o que conferir) ficam como informação: ajudam a escolher entre serviços equivalentes e a responder ao advogado; **já não são condição para aceitar pedidos**.

## 2. A cláusula (versão depois da decisão)

### 2.1 Nas condições e na landing (o cliente lê)

> **Para onde vão as fotos.** Para fazer o vídeo, as fotos e as imagens de trabalho são enviadas a serviços externos de inteligência artificial, alguns fora da União Europeia (por exemplo, nos Estados Unidos e na Ásia). Cada serviço trata as imagens segundo as suas próprias regras, que não controlamos: pode guardá-las durante algum tempo e usá-las para melhorar os seus sistemas. A lista dos serviços e dos países acompanha este texto.
>
> **A vossa confirmação.** Ao encomendar, confirmam que todas as pessoas que aparecem são adultas e que têm autorização de cada uma para as imagens serem enviadas a esses serviços. Sem essa confirmação, não fazemos o vídeo.
>
> **Apagamento.** Do nosso lado, as fotos, os recortes e os vídeos intermédios são apagados até 30 dias depois da entrega. O que cada serviço externo guarda segue as regras dele.
>
> **Aviso de IA.** O vídeo é feito com inteligência artificial e leva um aviso visível a dizê-lo.

### 2.2 A confirmação obrigatória do cliente (frase a acrescentar à declaração do pedido)

> "Confirmo que tenho autorização de cada pessoa que aparece para as imagens que envio serem passadas a serviços externos de inteligência artificial para fazer o vídeo."

### 2.3 Na autorização de cada pessoa (ponto 3)

> **Serviços externos de IA:** autorizo que a minha foto seja enviada aos serviços externos de inteligência artificial indicados no aviso que recebi, alguns fora da União Europeia, para gerar este vídeo. Sei que cada serviço trata a imagem segundo as suas próprias regras, que o responsável não controla.

(Nos vídeos com fala há ainda o ponto "imagem e falas criadas por IA": `../saida/05-autorizacao-pessoa.md`, parte A2.)

### 2.4 Porque é que os textos já não prometem mais

A primeira versão prometia fornecedores "obrigados por contrato a não treinar e a apagar". A pesquisa da secção 3 mostra que isso não é verdade para todos os serviços que dão a melhor qualidade. O dono escolheu a qualidade; por isso o texto diz só o que é verdade com qualquer serviço: as fotos vão para fora, cada serviço tem as suas regras, e nós apagamos do nosso lado.

## 3. O que as políticas públicas dizem (pesquisa de 2026-12-18)

Lido nas páginas públicas por um agente de pesquisa, com o endereço de cada fonte. **É leitura nossa, não confirmada por jurista nem pelo fornecedor**; os termos mudam, e o que vale é o texto na data em que o dono aceitar.

### Runway (hoje, a nossa chave de testes é desta empresa, e é por ela que chegam os outros modelos)

| Pergunta | O que encontrámos | Fonte |
|---|---|---|
| Acordo de tratamento de dados | Existe (versão de agosto de 2026), com cláusulas contratuais-tipo da UE, **mas faz parte do contrato "Enterprise"**. Para a conta comum da API não encontrámos acordo aplicável | runway.com/customer-data-processing-addendum.pdf |
| Onde ficam os dados | Estados Unidos; sem opção de região na UE | o mesmo documento, anexo II |
| Treinam com as imagens? | **Os termos gerais (11/05/2026, ponto 4.4) permitem usar entradas e saídas para treinar e melhorar os modelos.** Os termos Enterprise (01/06/2026) proíbem. Não encontrámos forma de desligar fora do Enterprise | runway.com/terms-of-use · runway.com/enterprise-terms |
| Quanto tempo guardam | Política de privacidade (23/10/2026): dados de rosto e de voz até 3 anos depois da última interação. Apagamento por pedido (portal ou e-mail de privacidade). Os envios temporários da API valem 24 horas | runway.com/privacy-policy · docs.dev.runwayml.com/assets/inputs |
| Subcontratantes | Lista pública, cerca de 30, incluindo empresas em Singapura (os modelos de terceiros que a Runway revende) | runway.com/customer-subprocessors |
| Regras de uso | Proíbe usar a imagem ou a voz de outra pessoa sem permissão; mais rígido com crianças | runway.com/safety/usage-policy |
| Uso comercial dos vídeos | Permitido | termos gerais, ponto 4.4 |
| **Não confirmado** | se a API tem termos próprios (as páginas que procurámos não existem); o que os modelos de terceiros revendidos fazem com as imagens; se há endpoint de apagamento; marca de origem nos vídeos | |

**Leitura nossa:** a conta comum da Runway é a que dá menos garantias (pode treinar; sem acordo de tratamento; rosto guardado até 3 anos). Por isso, para o mesmo modelo, prefere-se a fal.ai (secção 0).

### fal.ai

| Pergunta | O que encontrámos | Fonte |
|---|---|---|
| Acordo de tratamento de dados | Sim (31/07/2026), **incluído automaticamente nos termos**, com cláusulas contratuais-tipo | fal.ai/legal/data-processing-addendum |
| Onde ficam os dados | Estados Unidos "e outros países"; sem região na UE | fal.ai/privacy |
| Treinam com as imagens? | Não há frase clara. Os termos (08/09/2026, ponto 6 c) deixam usar dados de uso anonimizados ou agregados, que podem derivar das entradas, para desenvolver modelos | fal.ai/terms |
| Quanto tempo guardam | 90 dias por omissão; dá para desligar o histórico e definir a expiração dos ficheiros em cada chamada; há endpoint de apagamento | fal.ai/docs/model-apis/data-retention |
| Subcontratantes | Lista pública, todos nos Estados Unidos | trust.fal.ai/subprocessors |
| Regras de uso | Proíbe usar imagem ou voz de alguém sem consentimento; só maiores de 18 | fal.ai/legal/acceptable-use-policy |
| Uso comercial dos vídeos | **Ambíguo:** os termos falam em uso "pessoal ou interno do negócio" e não dizem de quem são os vídeos | fal.ai/terms, ponto 4 a |
| **Não confirmado** | o que os modelos de parceiros fazem com as imagens enviadas por esta via; prazo real de guarda dos ficheiros; marca de origem | |

### Google (Veo)

| Pergunta | Gemini API (paga) | Vertex AI (Google Cloud) |
|---|---|---|
| Acordo de tratamento de dados | Sim, aceite ao contratar o serviço pago, com cláusulas contratuais-tipo | Sim, parte do contrato do Google Cloud |
| Onde ficam os dados | Qualquer país onde a Google opere | Há endpoints na UE, mas o endpoint sozinho não garante que os dados fiquem na UE |
| Treinam com as imagens? | Serviço pago: não. Gratuito: sim. Na UE só se pode servir clientes com o serviço pago | Não, sem permissão do cliente |
| Quanto tempo guardam | Registos de abuso 55 dias; vídeos gerados 2 dias | Cache até 24 horas (dá para desligar); apagamento a pedido |
| Regras de uso | Marca invisível (SynthID) em todos os vídeos; na UE só gera adultos; proíbe negar a origem por IA para enganar | As mesmas; os filtros recusam crianças e celebridades |
| Uso comercial | A Google não reclama os vídeos | Os vídeos são dados do cliente |
| Fontes | aistudio.google.com/docs/terms · business.safety.google/processorterms | cloud.google.com/terms/data-processing-addendum · cloud.google.com/terms/service-terms |

**Achado:** a página do Veo na Gemini API marca os modelos Veo 3.1 como desligados ou descontinuados desde 22/10/2026 (bate com o que a sessão das rotas anotou). Na prática, o caminho direto à Google é a Vertex AI. **Não confirmado:** se o Veo está disponível nas regiões europeias da Vertex e se a opção de não guardar nada o cobre.

### Outros (uma linha cada, menos conferido)

- **ElevenLabs (voz):** acordo de tratamento de dados de 08/12/2026 com cláusulas contratuais-tipo; residência dos dados por região para empresas (elevenlabs.io/dpa).
- **Kling (API direta):** dados em Singapura; a política diz que não usa para treino; não fala do RGPD nem de acordo de tratamento (kling.ai, política de privacidade da API, 21/04/2026).

### Resumo para decidir

| Caminho | Contrato de dados | Treino | Leitura nossa |
|---|---|---|---|
| Runway, conta comum (o que temos hoje) | não encontrado | **permitido pelos termos** | a que dá menos garantias; usar só quando o modelo não existir noutro lado |
| Runway Enterprise | sim | proibido | serve; preço e mínimo desconhecidos, pede negociação |
| fal.ai | sim, automático | sem frase clara | **a preferida para fotos de clientes** quando tem o mesmo modelo; falta esclarecer treino e uso comercial por escrito |
| Google Vertex AI + voz contratada à parte | sim | proibido | o enquadramento mais sólido; dá mais trabalho técnico e tem menos modelos |

## 4. O que vale a pena conferir em cada fornecedor (informação; já não trava os pedidos)

Para **cada** fornecedor que vá receber fotos (e para cada modelo de terceiros que ele revenda):

1. **Acordo de tratamento de dados** (em inglês "DPA"): existe para o nosso tipo de conta? É automático ou tem de ser assinado? Guardar o PDF com a data.
2. **Transferência para fora da UE:** cláusulas contratuais-tipo incluídas? O fornecedor está certificado no acordo UE–EUA de proteção de dados (Data Privacy Framework)? *Não verificámos nenhuma certificação.*
3. **Onde ficam os dados:** país; se há opção de região na UE e quanto custa.
4. **Treino:** frase escrita a dizer que as entradas e as saídas **não** são usadas para treinar. Se depende de uma opção, ligá-la e guardar a prova (captura de ecrã com data).
5. **Guarda e apagamento:** quanto tempo guardam entradas e saídas; como se apaga (endpoint ou pedido); testar o apagamento uma vez com uma imagem inventada.
6. **Subcontratantes:** a lista pública e os países; conferir se algum modelo passa os dados a outra empresa (é o caso de quem revende modelos de terceiros).
7. **Regras de uso:** aceitam vídeo com pessoas reais com consentimento? Proíbem menores? Há filtros que recusem rostos reais (a sessão das rotas já apanhou recusas)?
8. **Uso comercial:** os vídeos podem ser vendidos a clientes?
9. **Marca de IA:** o fornecedor põe marca invisível ou metadados de origem? Não a retirar na montagem.
10. **Conta e chave próprias deste projeto**, em nome da empresa, separadas das de outros projetos (a chave de testes é partilhada e será trocada antes de vender, como já ficou decidido).

**Em qualquer caso, o dono:** escreve a lista de serviços e países que acompanha os textos (campo `fornecedores` de `landing/config.js` e `FORNECEDORES` do kit); regista no sistema de consentimento que cada pessoa autorizou o envio a fornecedores (o registo já tem esse campo); leva ao advogado, em janeiro, as perguntas novas (`../saida/12-perguntas-advogado.md`, pontos 16 a 21).

## 5. O que fica para o advogado

- Se a empresa precisa de uma avaliação de impacto sobre a proteção de dados para tratar rostos com IA de terceiros.
- Se o consentimento de cada pessoa basta como fundamento para a transferência para os Estados Unidos e Singapura, ou se são precisas mais garantias.
- O aviso de IA: o que o Regulamento de IA da UE (artigo 50.º) exige a quem publica vídeos sintéticos de pessoas reais. *Não pesquisado nesta sessão.*
- Quem responde se um fornecedor usar uma imagem fora do contratado.
