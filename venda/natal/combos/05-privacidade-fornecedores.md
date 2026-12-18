# Privacidade e fornecedores de IA: cláusula nova e o que conferir

*Escrito em 2026-12-18. A produção saiu do PC local (decisão do dono); por isso **todo o texto que prometia "as fotos não saem do nosso computador" ou "não são enviadas a IA de terceiros" foi trocado**. Este arquivo tem: (1) a cláusula nova; (2) o que as políticas públicas de cada fornecedor dizem; (3) a lista do que o dono tem de conferir. **Não é parecer jurídico.** Nenhuma conta foi criada, nenhum termo foi aceite e nada foi enviado a nenhum fornecedor por esta sessão.*

## 1. A regra de operação (vale já)

**Nenhuma foto, recorte ou quadro de um cliente é enviado a um fornecedor que não tenha passado a lista da secção 4.** Até lá, a rota nova só trabalha com personagens inventadas. A decisão é do dono (ficha M2 em `docs/decisoes.md`).

## 2. A cláusula nova

### 2.1 Nas condições e na landing (o cliente lê)

> **Para onde vão as fotos.** Para fazer o vídeo, enviamos as fotos e as imagens de trabalho a fornecedores de serviços de inteligência artificial que trabalham por nossa conta. Alguns ficam fora da União Europeia, incluindo nos Estados Unidos; nesses casos a transferência é feita com as garantias que a lei prevê (cláusulas contratuais-tipo). Só usamos fornecedores obrigados por contrato a tratar as imagens apenas para gerar o vídeo, a não as usar para treinar os seus modelos e a apagá-las. A lista dos fornecedores e dos países é entregue com este texto e avisamos se mudar antes de o vosso vídeo ser feito.
>
> **Autorização.** Cada pessoa que aparece autoriza, por escrito e por áudio, o uso da sua imagem e este envio. Sem a autorização de todas, não começamos.
>
> **Apagamento.** As fotos, os recortes e os vídeos intermédios são apagados dos nossos sistemas até 30 dias depois da entrega; no mesmo prazo pedimos o apagamento a cada fornecedor (o prazo de guarda de cada um está na lista). Guardamos só o registo do pedido e a prova das autorizações, pelo prazo que a lei exige.
>
> **Aviso de IA.** O vídeo é feito com inteligência artificial e leva um aviso visível a dizê-lo. Alguns fornecedores acrescentam ainda uma marca invisível que identifica o vídeo como gerado por IA.

### 2.2 Na autorização de cada pessoa (substitui o ponto "IA externa: não autorizo")

(Nos vídeos com fala, a autorização tem ainda o ponto "imagem e falas criadas por IA": ver `../saida/05-autorizacao-pessoa.md`, parte A2.)

> **Fornecedores de IA:** autorizo que a minha foto seja enviada aos fornecedores de serviços de inteligência artificial indicados na lista que recebi, alguns fora da União Europeia (incluindo os Estados Unidos), **só para gerar este vídeo**. **Não autorizo** que a minha imagem seja usada para treinar modelos de inteligência artificial nem para qualquer outro fim.

### 2.3 O que estas frases obrigam a cumprir

*Corrigido depois da revisão às cegas: a primeira versão prometia "apagado nos sistemas dos fornecedores em 30 dias", o que nenhum fornecedor pesquisado garante por omissão (há registos de abuso guardados 55 dias, históricos de 90 dias, e a conta comum da Runway fala em até 3 anos para rostos). O texto promete agora o que depende de nós: apagar do nosso lado e pedir o apagamento.*

Cada frase é uma promessa. Só são verdadeiras se: houver contrato de tratamento de dados com cada fornecedor; o fornecedor não treinar com as imagens; houver forma de apagar e o dono a usar; a lista de fornecedores existir e for entregue. **Enquanto um destes pontos falhar para um fornecedor, esse fornecedor não recebe fotos de clientes** (ou o texto não pode ser usado).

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

**Leitura nossa:** com a conta comum, enviar rostos de clientes à Runway **não cumpre** a cláusula da secção 2 (pode treinar; sem acordo de tratamento; rosto guardado até 3 anos). Para usar a Runway com fotos de clientes é preciso o contrato Enterprise, ou uma resposta escrita da Runway a dizer o contrário.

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
| Runway, conta comum (o que temos hoje) | não encontrado | **permitido pelos termos** | **não serve para fotos de clientes** |
| Runway Enterprise | sim | proibido | serve; preço e mínimo desconhecidos, pede negociação |
| fal.ai | sim, automático | sem frase clara | falta esclarecer treino e uso comercial por escrito |
| Google Vertex AI + voz contratada à parte | sim | proibido | o enquadramento mais sólido; dá mais trabalho técnico e tem menos modelos |

## 4. O que o dono tem de conferir em cada fornecedor (antes da primeira foto de cliente)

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

**Depois da conferência, o dono:** escreve a lista de fornecedores e países que acompanha a autorização; regista no sistema de consentimento que cada pessoa autorizou o envio a fornecedores (o registo já tem esse campo); leva ao advogado, em janeiro, as perguntas novas (`../saida/12-perguntas-advogado.md`, pontos 16 a 19).

## 5. O que fica para o advogado

- Se a empresa precisa de uma avaliação de impacto sobre a proteção de dados para tratar rostos com IA de terceiros.
- Se o consentimento de cada pessoa basta como fundamento para a transferência para os Estados Unidos e Singapura, ou se são precisas mais garantias.
- O aviso de IA: o que o Regulamento de IA da UE (artigo 50.º) exige a quem publica vídeos sintéticos de pessoas reais. *Não pesquisado nesta sessão.*
- Quem responde se um fornecedor usar uma imagem fora do contratado.
