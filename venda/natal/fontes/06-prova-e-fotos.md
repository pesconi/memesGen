# Guardar a prova e cuidar das fotos

## A. Guardar a prova de cada pedido (antes de gerar qualquer coisa)

Para cada pedido, uma pasta **fora do repositório e fora das pastas de trabalho das sessões** (a pasta de clientes da entrega S3), com:

1. **A conversa exportada** (WhatsApp: abrir a conversa → ⋮ → Mais → Exportar conversa → **sem multimédia**). Nela estão a aceitação das condições, a frase da secção 5 das condições e o texto de autorização de cada pessoa.
2. **O áudio de confirmação de cada pessoa**, guardado como ficheiro (WhatsApp: segurar no áudio → Partilhar/Guardar). Nomeie por pessoa e data: `pedido-N/autorizacoes/apelido-AAAA-MM-DD.opus`.
3. **A foto original recebida** e a **data e hora** em que chegou.
4. O **registo de consentimento do sistema** (entrada de cada pessoa em `docs/consentimento.md`: adulto, imagem, uso privado, **envio a fornecedores de IA autorizado**, validade de {{VALIDADE_AUTORIZACAO}}, prova, versão do texto assinado). **Sem esse registo, o pedido não gera.**
5. A **lista de fornecedores** que foi enviada a cada pessoa (versão e data) e **o que foi enviado a cada fornecedor** (que fotos, em que dia), para poder apagar depois.
6. A **data de exclusão** do pedido: entrega + {{APAGAR_DIAS}} dias. Ponha-a no calendário no dia da entrega. Nesse dia apaga-se no PC **e** em cada fornecedor (pelo painel, pelo endpoint ou por pedido escrito), e guarda-se a prova do apagamento.

Nunca cole nada disto numa sessão do Claude. As sessões só leem o texto que os comandos devolvem. As fotos seguem para os fornecedores de vídeo pelo sistema, não por conversas com assistentes.

**Antes do primeiro pedido:** os fornecedores têm de estar conferidos (lista em `combos/05-privacidade-fornecedores.md`, secção 4). Sem isso, nenhuma foto de cliente é enviada.

## B. Cuidado com as fotos no telemóvel

**Peça ao cliente (e a cada pessoa), antes de enviar:**
- enviar a foto **como documento** (WhatsApp: clipe → Documento), não como imagem comprimida;
- só **uma** foto de grupo, nítida, de frente, com todos visíveis.

**No seu telemóvel, antes de o primeiro pedido chegar:**
- desligar o **download automático de multimédia** (WhatsApp → Definições → Armazenamento e dados → Download automático de multimédia: tudo desligado);
- desligar a **sincronização da galeria** com a cloud do telemóvel (Google Fotos/iCloud) para a pasta do WhatsApp;
- **copiar a foto para o PC dentro de 24 horas** e **apagá-la do telemóvel** (também da pasta "Apagados recentemente" e do arquivo do WhatsApp);
- confirmar no PC que o ficheiro abre antes de apagar do telemóvel.

**Lembre ao cliente** (sem exigir): o WhatsApp deixa cópias no telemóvel dele e nas cópias de segurança; só ele as consegue apagar.
