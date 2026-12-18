# Funil de Natal: Instagram, landing page e teste de anúncio

*Reescrito em 2026-12-18 depois das respostas do dono (fichas C1 a C6 de `docs/decisoes.md`). **Nenhuma sessão cria conta, publica, anuncia ou gasta: tudo o que está aqui é texto para o dono usar.** Ordem decidida por ele: primeiro os vídeos-modelo com qualidade; só depois a página, o Instagram e o anúncio.*

## 1. O caminho do cliente

```
Reel ou anúncio (um vídeo-modelo)
   → landing page (escolhe o modelo e o nível; lê o prazo e as condições)
      → mensagem ao estúdio (WhatsApp ou e-mail): declaração do cliente, fotos
         → autorização de cada pessoa que aparece (escrita + áudio)
            → prévia com marca de água
               → aprova e paga pelo link (MB WAY, Multibanco ou cartão)
                  → vídeo final e fatura por e-mail, até 72 h depois da aprovação total
                     → a família partilha → outras famílias veem o perfil no cartão final
```

Não há compra direta na página: todos os vídeos têm pessoas reais, e por isso todos passam pela conversa com o dono, pelas autorizações e pela prévia.

## 2. Perfil de Instagram

- **Nome provisório:** Postal Vivo, `@postalvivo` (ou `@postalvivo.pt`). Não foi conferido se está livre nem se há marca registada: provisório até janeiro (ficha C4).
- **Tipo de conta:** profissional, categoria "Serviço de produção de vídeo", ligada a uma página de Facebook da empresa (a Meta pede-a para anunciar).
- **Foto de perfil:** um quadro do Pai Natal sem máscara a sorrir, ou o cartão final. Não o mascarado: em pequeno parece assustador.
- **Bio:**

  > 🎄 O vídeo de Natal em que a família é a vossa
  > Feito um a um, com IA e acompanhamento · veem a prévia antes de pagar
  > 👇 Vagas limitadas

- **Link da bio:** a landing page, com `?utm_source=instagram`.
- **Em toda a publicação:** ligar a etiqueta de conteúdo de IA do Instagram e escrever "Feito com IA" na legenda.

### As 3 primeiras publicações (Reels verticais; cada uma só sai com o vídeo aprovado pelo dono)

**Publicação 1 — "O Pai Natal da família" (pt-PT)**

- Texto no primeiro segundo: "Mas quem é que chamou o Pai Natal?!"
- Legenda:

  > Noite de consoada. Batem à porta. É o Pai Natal… ou será o tio? 🎅
  >
  > Este vídeo pode ter a VOSSA família à mesa: os vossos rostos, o vosso bacalhau, a vossa sala. Feito um a um; veem a prévia e só pagam se gostarem.
  >
  > Vagas limitadas até ao Natal · link na bio
  >
  > Feito com inteligência artificial. As pessoas deste exemplo não existem.
  > #natal #painatal #consoada #natalemfamilia #boasfestas

**Publicação 2 — "O Papai Noel da família" (pt-BR, para brasileiros em Portugal)**

- Texto no primeiro segundo: "Gente, quem contratou um Papai Noel?"
- Legenda:

  > Natal longe de casa? 🇧🇷🇵🇹 A ceia, a rabanada e o tio que some todo ano… agora com a cara da sua família.
  >
  > Você escolhe o vídeo, manda as fotos e vê a prévia antes de pagar.
  >
  > Vagas limitadas · link na bio
  >
  > Feito com inteligência artificial. As pessoas deste exemplo não existem.
  > #natal #papainoel #brasileirosemportugal #natalemfamilia

**Publicação 3 — "Como fica com a vossa família"** (só se o teste de troca de rosto passar e houver autorização de publicação de quem aparece; senão, a dança com a família inventada)

- Lado a lado: o modelo e a versão com os rostos trocados.
- Legenda: "À esquerda, o nosso vídeo. À direita, o mesmo vídeo com a família de quem o pediu. Três níveis: só os rostos, rostos e cenas, ou um vídeo vosso de raiz. Feito com IA, com autorização de cada pessoa."

**Stories:** "como funciona" em 4 ecrãs (escolhem, autorizam, veem a prévia, pagam e recebem); um ecrã com os 3 níveis; um ecrã com o prazo e o aviso de Natal.

**O que não publicar:** o vídeo da primeira encomenda (as fantasias vieram de heróis conhecidos e as 6 pessoas não autorizaram a publicação); vídeos de clientes sem a autorização de publicação de cada pessoa; promessas de entrega antes do Natal sem data conferida.

## 3. Landing page

- **Ficheiro:** `venda/natal/landing/index.html`. Um ficheiro só, sem dependências, sem cookies, sem pedidos a terceiros.
- **Estrutura:** vídeos-modelo → os 3 níveis com preço → como funciona → prazo (72 h e aviso de Natal) → IA → condições (com a declaração do cliente e a autorização de cada pessoa) → perguntas.
- **O que o dono preenche**, no bloco `CONFIG` no fim do ficheiro: dados da empresa, entidade de resolução de litígios, link do livro de reclamações, WhatsApp (opcional), Instagram, data de fecho dos pedidos (23 ou 24), vagas, preços e os ficheiros dos vídeos de exemplo. Os preços já são os aprovados (ficha C2b, opção A). Enquanto faltar alguma coisa, a página mostra a faixa amarela "RASCUNHO, NÃO PUBLICAR" e pede aos motores de busca que não a indexem.
- **Todos os botões abrem uma conversa** (WhatsApp, se houver número; senão e-mail), já com o nível escolhido no texto. Com as vagas a 0, passam a "Entrar na lista de janeiro".
- **Dados da empresa não entram no repositório:** o dono preenche uma cópia fora do projeto e publica essa cópia, com os MP4 ao lado.
- **Onde publicar** (o dono cria a conta): alojamento de ficheiros estáticos que permita uso comercial. `docs/operacao.md` (secção 8) sugere o Cloudflare Pages, com a ressalva de confirmar os termos; o GitHub Pages e o plano grátis da Vercel não permitem uso comercial. Se a empresa já tem site, o mais rápido é uma pasta lá.

### Pagamento (ficha C3, opção A: Stripe)

O passo a passo completo está no fim da ficha C3. Resumo:

1. **O que é:** a Stripe recebe o pagamento do cliente (cartão, MB WAY ou Multibanco), fica com uma taxa e deposita o resto na conta bancária da empresa.
2. **Abrir a conta** em stripe.com/pt em nome da empresa: NIPC, morada, atividade, os dados e o documento do sócio, e o IBAN da conta da empresa. Grátis; a verificação pode demorar.
3. **Taxas em Portugal** (conferidas em 2026-12-18): sem mensalidade; MB WAY e cartão europeu comum 1,5 % + 0,25 €; Multibanco 2,95 % + 0,25 €. Num vídeo de 69 €: 1,29 € ou 2,29 €.
4. **Criar 3 links de pagamento** (um por nível), com recolha de e-mail, caixa "aceito as condições" e um campo "número do pedido". O dono envia o link ao cliente depois da prévia aprovada.
5. **Quando ligar:** a conta pode ser aberta já; os links só se enviam depois de o contabilista confirmar a faturação. Até lá, transferência para a conta da empresa.

Junto ao pagamento, o cliente confirma: "Peço que o meu vídeo seja entregue já, e reconheço que, com a entrega, perco o direito de livre resolução de 14 dias." O e-mail de entrega repete a declaração.

## 4. Teste de anúncio em Portugal (ficha C4, aprovada: "Sim, vamos a isso")

**Só liga depois de os vídeos-modelo estarem aprovados pelo dono** e de a landing page estar publicada sem a faixa de rascunho.

| Item | Valor |
|---|---|
| Onde | Instagram e Facebook (Reels, Stories e feed), só Portugal |
| Quando | 3 dias seguidos, a partir do dia em que o primeiro vídeo-modelo for aprovado. Submeter na véspera: a revisão costuma levar até 24 horas |
| Orçamento | 20 € por dia; 60 € no total; limite de gasto da conta em 60 € |
| Objetivo | cliques na ligação (não se instala pixel: a página não tem cookies) |
| Conjunto 1 (14 € por dia) | Portugal, 28 a 55 anos, interesses: Natal, família, presentes |
| Conjunto 2 (6 € por dia) | brasileiros a viver em Portugal, 25 a 55 anos, texto em português do Brasil |
| Vídeos | A: Pai Natal (pt-PT). B: Papai Noel (pt-BR), só no conjunto 2 |
| Destino | landing page com `?utm_source=meta&utm_content=A` (ou `B`) |

**Texto A (pt-PT):**
> 🎅 E se o Pai Natal deste ano tirasse a máscara… e fosse o vosso tio?
> Pomos a vossa família neste vídeo. Veem a prévia e só pagam se gostarem. Vagas limitadas.
> Feito com IA.

**Texto B (pt-BR):**
> Natal longe de casa? 🇧🇷🇵🇹
> A sua família dentro do vídeo do Papai Noel. Você vê a prévia e só paga se gostar. Vagas limitadas.
> Feito com IA.

Botão: "Enviar mensagem" ou "Saber mais". Nenhum texto fala com crianças nem lhes pede que peçam aos pais (Código da Publicidade, artigo 14.º). Nenhum texto promete entrega antes do Natal.

### Como se mede

- **Pedidos pagos vindos do anúncio:** a mensagem que a landing page prepara leva a origem ("vim de: meta A"); o dono anota-a ao lado do pedido.
- **Gasto e cliques:** no gestor de anúncios da Meta.
- Uma folha simples, uma linha por dia: gasto, cliques, conversas abertas, pedidos pagos do anúncio, pedidos pagos de outras origens.

### O número que decide (aprovado na C4)

| Momento | Resultado | O que se faz |
|---|---|---|
| 30 € gastos | nenhuma conversa aberta | **parar**: trocar o vídeo ou o primeiro segundo |
| **60 € gastos** | **6 ou mais pedidos pagos** | **converteu**: mais do que as vagas do PC; é o sinal para a conversa do segundo PC |
| 60 € gastos | 3 a 5 pedidos | as vagas enchem; não se gasta mais em anúncio neste Natal |
| 60 € gastos | 0 a 2 pedidos | não converteu: desligar; rever preço, vídeo e página em janeiro |

Como o pedido só é pago depois da prévia, "pedido pago" pode chegar dias depois do clique: conta-se até 27/12. Com 5 vagas, **o anúncio desliga-se quando as vagas acabarem**, mesmo que não tenha gasto os 60 €. Qualquer atraso numa entrega também o desliga.

## 5. O que só o dono faz, por ordem

1. Ver e aprovar cada vídeo-modelo (é o portão de tudo o resto).
2. ~~Responder à ficha C2b (os 3 preços).~~ Feito em 2026-12-18: 69 € / 99 € / 149 €.
3. Confirmar com o contabilista que a empresa pode faturar "produção de vídeo personalizado" e como emitir as faturas.
4. Abrir a conta Stripe em nome da empresa (20 a 30 minutos; os 5 passos estão na secção 3) e criar os 3 links de pagamento.
5. Aceitar os termos dos modelos no Hugging Face; registar a empresa no livro de reclamações eletrónico (se ainda não tiver) e guardar o link.
6. Criar o perfil de Instagram e a página de Facebook da empresa; ligar a conta de anúncios, com limite de gasto de 60 €.
7. Preencher os dados da empresa numa cópia da landing page, fora do projeto, e publicá-la.
8. Publicar os Reels e submeter os anúncios.
9. Em cada pedido: conversa, declaração do cliente, autorizações, conferir rostos, prévia, link de pagamento, entrega, fatura.
