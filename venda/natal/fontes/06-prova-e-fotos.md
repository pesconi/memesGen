# Guardar a prova e cuidar das fotos (uso interno)

## A. Guardar a prova de cada pedido (antes de gerar qualquer coisa)

Para cada pedido, uma pasta **fora do repositório e fora das pastas de trabalho das sessões**, com:

1. **A conversa exportada** (WhatsApp: abrir a conversa → ⋮ → Mais → Exportar conversa → **sem mídia**). Nela estão a aceitação das condições, a confirmação sobre os serviços externos de IA e o texto de autorização de cada pessoa.
2. **O áudio de confirmação de cada pessoa**, guardado como arquivo: `pedido-N/autorizacoes/apelido-AAAA-MM-DD.opus`. **É só prova: nunca vai para um serviço de IA nem entra no vídeo.**
3. **As fotos originais recebidas** e a **data e hora** em que chegaram.
4. O **registro de consentimento do sistema** de cada pessoa (`docs/consentimento.md`: adulto, imagem, uso privado, envio a serviços externos de IA autorizado, validade de {{VALIDADE_MESES}} meses, versão do texto assinado). **Sem esse registro, o pedido não gera.**
5. A **lista de serviços** enviada a cada pessoa (versão e data) e **o que foi enviado a cada serviço** (que fotos, em que dia).
6. **De onde o cliente comprou:** país e, nos Estados Unidos, o estado, com duas provas (endereço de cobrança e país do cartão ou do Pix). O contabilista precisa disso para o imposto da fatura.
7. A **data de exclusão** do pedido: entrega + {{APAGAR_DIAS}} dias, posta no calendário no dia da entrega. Nesse dia apaga-se no PC; nos serviços externos apaga-se o que cada um deixar apagar (não é promessa feita ao cliente).

Nunca cole nada disto numa sessão do Claude. As fotos seguem para os serviços de vídeo pelo sistema, não por conversas com assistentes.

**Antes de gerar:** o cliente tem de ter confirmado por escrito que tem autorização de cada pessoa para o envio das imagens a serviços externos de IA. Entre serviços com o mesmo modelo, usa-se o que tem acordo de dados incluído (`combos/05-privacidade-fornecedores.md`).

## B. Cuidado com as fotos no celular

**Peça ao cliente (e a cada pessoa), antes de enviar:**
- mandar a foto **como documento** (WhatsApp: clipe → Documento), não como imagem comprimida;
- fotos nítidas, de frente, com boa luz, uma ou duas por pessoa.

**No seu celular, antes do primeiro pedido:**
- desligar o download automático de mídia do WhatsApp;
- desligar a sincronização da galeria com a nuvem para a pasta do WhatsApp;
- copiar a foto para o PC em até 24 horas, conferir que abre e **apagá-la do celular** (também dos "Apagados recentemente").

**Lembre ao cliente** (sem exigir): o WhatsApp deixa cópias no celular dele e nos backups; só ele consegue apagar.
