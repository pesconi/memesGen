# Funil: Instagram, página e teste de anúncio (Brasil primeiro, Estados Unidos depois)

*Adaptado em 2026-12-18. **Nenhuma sessão cria conta, publica, anuncia ou gasta: tudo aqui é texto para o dono usar.** Ordem dele: primeiro os vídeos-modelo com qualidade; só depois a página, o Instagram e o anúncio.*

## 1. O caminho do cliente

```
Reel ou anúncio (um vídeo-modelo, ou os bastidores)
   → página em pt-BR ou en-US (modelo, nível, prazo, condições; avisa que a família não fala)
      → conversa no WhatsApp ou e-mail: para que data é, aceite das condições
         → paga pelo link e envia as fotos
            → prévia com marca d'água
               → aprova
                  → vídeo final e pedido de nota de 1 a 5, até 72 h depois da aprovação total
                     → 7 dias para desistir → a família compartilha → outras famílias veem o perfil
```

No Brasil a conversa é quase sempre no WhatsApp: ter um número da empresa com WhatsApp Business (o dono cria) pesa mais do que qualquer ajuste na página. Nos Estados Unidos, e-mail e mensagem do Instagram servem.

## 2. Perfil de Instagram

- **Nome provisório:** Postal Vivo (fichas C4 e V1). "Postal" soa português e é pouco usado no Brasil, onde se diz "cartão"; em inglês não diz nada. Vale rever na V1, agora que o mercado mudou.
- **Um perfil por língua** é mais trabalho; começar só com o pt-BR e abrir o en-US quando o Brasil tiver a primeira venda.
- **Bio (pt-BR):**

  > ❤️ O vídeo em que a família é a sua
  > Feito sob medida: você escolhe e aprova, a gente cuida de tudo
  > Feito com IA, conferido por uma pessoa · 7 dias para pedir o dinheiro de volta
  > 👇 Poucos pedidos por vez

- **Bio (en-US):**

  > ❤️ The video starring your own family
  > Custom-made: you choose and approve, we handle everything
  > Made with AI, checked by a person · 7-day money-back
  > 👇 Just a few orders at a time

- **Em toda publicação:** ligar a etiqueta de conteúdo de IA e escrever "Feito com IA" ou "Made with AI".

### As primeiras publicações (cada uma só sai com o vídeo aprovado pelo dono)

**1. O vídeo-modelo da época.**

> *Dia das Mães (pt-BR):* Ela guarda todas as fotos. Este ano, as fotos se mexem. ❤️
> Um vídeo curto com os filhos e os netos dela dentro da história. Você manda as fotos, a gente cuida de tudo, e você aprova a prévia antes do vídeo final.
> Poucos pedidos por vez · link na bio
> Feito com inteligência artificial. As pessoas deste exemplo não existem.
> #diadasmaes #presentecriativo #familia

> *Mother's Day (en-US):* She keeps every photo. This year, the photos come to life. ❤️
> A short video starring her kids and grandkids. Send us the photos, we handle the rest, and you approve a preview before the final video.
> Just a few orders at a time · link in bio
> Made with AI. The people in this sample aren't real.
> #mothersday #mothersdaygift #family

> *Natal (pt-BR):* Barulho na cozinha, no meio da noite de Natal. 🎅 Quem fala é ele. Quem aparece é a sua família.
> Feito com inteligência artificial. As pessoas deste exemplo não existem.
> #natal #papainoel #natalemfamilia

> *Christmas (en-US):* There's a noise in the kitchen on Christmas Eve. 🎅 Santa does the talking. Your family is in the scene.
> Made with AI. The people in this sample aren't real.
> #christmas #santa #familychristmas

**2. Bastidores: "Isso não sai de um botão."** Só com personagens inventados: o roteiro, os quadros parados, as tentativas que foram para o lixo, a música, a montagem, a conferência.

> *pt-BR:* Um vídeo desses não sai de um botão. 🎬 Tem roteiro, [N] cenas, música original e acabamento, e uma pessoa confere tudo antes de sair. Você só escolhe, manda as fotos e aprova. Feito com inteligência artificial.

> *en-US:* This isn't a one-click job. 🎬 A script, [N] scenes, original music and finishing, and a person checks everything before it goes out. You choose, send the photos and approve. Made with AI.

**[N] só entra com a contagem real.** Sem contagem, a frase sai sem número.

**3. Como fica com a sua família.** Só com rosto real testado e autorização de publicação de cada pessoa.

**Stories:** "como funciona" em 4 telas; os 3 níveis; uma tela "por que a sua família não fala no vídeo"; uma tela "as suas fotos".

**O que não publicar:** a primeira encomenda; vídeo de cliente sem autorização de publicação; promessa de entrega antes de uma data sem conferir; nomes de ferramentas; alguém da família falando.

## 3. A página

- **Arquivos:** `../landing/index.html` (pt-BR, principal) e `../landing/en.html` (en-US), com `estilo.css`, `pagina.js` e `config.js`. Sem cookies nem pedidos a terceiros. A versão de Portugal está em `../guardado-pt-PT/landing/`, fora da pasta que se publica.
- **Duas aberturas:** `epoca: 'natal'` ou `'geral'` em `config.js`. Está em `'geral'`, que serve o ano todo; o dono decide na BR1.
- **A faixa "RASCUNHO"** e o bloqueio aos buscadores ficam enquanto faltar: preço, dados da empresa, lista dos serviços de IA, formas de pagamento, vídeo de exemplo ou vídeo-modelo completo aprovado.
- **Dados da empresa não entram no repositório:** o dono preenche uma cópia fora do projeto e publica essa cópia.

### Pagamento (fontes em `06-vender-brasil-eua.md`)

1. A conta Stripe da empresa portuguesa, já aprovada na C3, **aceita Pix e cartão em reais e cartão em dólares**, segundo a documentação. Se o Pix vai ser liberado **nesta** conta, só o painel diz.
2. **Pix:** taxa de 5,5 %. O IOF de 3,5 % é somado ao cliente se nada for configurado; **recomendamos absorver**, para o preço da página ser o preço pago. Falta confirmar se os links de pagamento têm essa opção. No extrato aparece "EBANX": avisar.
3. **Cartão:** 3,15 % + 0,25 € e mais 2 % de conversão. O banco do cliente soma o IOF por conta dele.
4. **Parcelado: não há.** É uma perda real: 43 % dos brasileiros dizem que pretendem dividir as compras de Natal, e o parcelado pesa mais acima de uns R$ 180. Alternativa futura: EBANX direto, se o volume justificar.
5. **Preços fixos em cada moeda** nos links (não deixar a Stripe converter sozinha: ela soma 2 a 4 % ao cliente).

## 4. Teste de anúncio

A C4 aprovou 60 € em 3 dias **para Portugal, no Natal**. **Para o Brasil não há gasto aprovado:** valor e data voltam ao dono quando o vídeo-modelo estiver pronto. Proposta de desenho, para essa altura:

| Item | Valor |
|---|---|
| Onde | Instagram e Facebook (Reels, Stories e feed), Brasil |
| Quando | 3 a 4 semanas antes do Dia das Mães (9/5/2027), com o vídeo-modelo já publicado |
| Público | 28 a 55 anos; interesses: família, presentes, Dia das Mães |
| Destino | `index.html?utm_source=meta&utm_content=A` |

**Texto A (pt-BR):**
> Ela já ganhou perfume, flor e panela. ❤️
> Este ano, dê um vídeo feito com os filhos e os netos, só para ela. Você manda as fotos, a gente cuida de tudo. Você aprova a prévia e tem 7 dias para pedir o dinheiro de volta.
> Feito com IA.

**Texto B (pt-BR, bastidores):**
> Isso não sai de um botão. Um vídeo com a sua família, feito cena a cena por um estúdio. Você aprova a prévia e tem 7 dias para pedir o dinheiro de volta. Feito com IA.

**Text C (en-US):**
> She has enough mugs. ❤️
> This Mother's Day, give her a video starring her kids and grandkids. Send us the photos, we handle the rest. You approve a preview, with 7 days to get your money back.
> Made with AI.

**A mãe não aparece no modelo de Dia das Mães:** quem aparece tem de autorizar antes, e acabaria a surpresa. Filhos e netos, só adultos. Nenhum texto fala com crianças. Nenhum promete entrega numa data. Nenhum mostra nem sugere que a família fala.

**Como se mede:** a mensagem que a página prepara leva a origem ("vim de: meta A"); o dono anota gasto, cliques, conversas, prévias feitas, prévias recusadas e pedidos pagos. **A prévia recusada passa a ser o número mais importante:** custa dinheiro e horas.

## 5. O que só o dono faz, por ordem

1. Responder à ficha BR1 (preços e data-alvo).
2. Enviar a mensagem ao contabilista (`../saida/11-contabilista.md`). **Sem a resposta, não se cobra.**
3. Definir o valor do vídeo de prova e aprovar o resultado.
4. Abrir a conta Stripe, ver no painel se o Pix está liberado e fazer um pagamento de teste.
5. Falar com um advogado (`../saida/12-perguntas-advogado.md`) e com um contador no Brasil sobre CBS e IBS.
6. Criar o número de WhatsApp da empresa, o perfil e a página do Facebook.
7. Preencher uma cópia de `config.js` fora do projeto e publicar a pasta da página.
8. Em cada pedido: `../saida/10-lista-de-conferencia.md`.
