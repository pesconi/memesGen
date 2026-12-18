# Vender no Brasil e nos Estados Unidos a partir de uma empresa portuguesa

*Pesquisa em fontes públicas de 2026-12-18, por três agentes de leitura. Nenhuma conta criada, ninguém contatado. **Não é parecer fiscal nem jurídico.** Parte das fontes foi lida por resumo ou trecho de busca, sobretudo as dos Estados Unidos e os preços marcados com [T]: conferir antes de citar num contrato. Cada ponto separa o que tem fonte, o que é inferência nossa e o que precisa de confirmação.*

Câmbio usado (Banco Central Europeu, 17/12/2026): 1 € = R$ 6,1274 = US$ 1,0711 ([tabela](https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml)).

## 1. Receber pela Stripe portuguesa

**Fato com fonte**
- Contas de Portugal podem aceitar **Pix**, com ativação sujeita a revisão. Cobra em reais, deposita em euros em até 2 dias úteis. Limite de US$ 3.000 por pagamento. Devolução em até 90 dias; contestação de Pix não se discute. No extrato aparece EBANX ([documentação](https://docs.stripe.com/payments/pix)).
- **IOF no Pix: 3,5 %**, somado ao cliente por padrão; a empresa pode absorver (mesma página).
- **Taxas em Portugal:** Pix 2 % + 1,5 % (internacional) + 2 % (conversão) = 5,5 %. Cartão de fora da Europa 3,15 % + 0,25 €, mais 2 % se houver conversão ([tabela](https://stripe.com/pt-pt/pricing/local-payment-methods)).
- **Parcelamento:** o que a Stripe documenta é só para contas e cartões do México ([página](https://docs.stripe.com/payments/mx-installments)).
- **IOF no cartão:** 3,5 % em compra do exterior (Decreto 6.306/2007, art. 15-B, na redação de 2025: [texto](https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2007/decreto/d6306.htm)), mantido pelo Supremo em julho de 2025 ([notícia do STF](https://noticias.stf.jus.br/postsnoticias/stf-restabelece-parcialmente-decreto-que-eleva-aliquotas-do-iof/)).
- Se o preço já tiver valor fixo na moeda do cliente, a conversão automática da Stripe, que soma 2 a 4 % ao cliente, não entra ([página](https://docs.stripe.com/payments/currencies/localize-prices/adaptive-pricing)).

**Inferência nossa**
- Mostrar o preço em reais não livra o cliente do IOF no cartão: o que conta é a empresa estar fora.
- Sem parcelado, perde-se parte das vendas acima de cerca de R$ 180.

**Alternativas vistas:** EBANX direto (tem cartão parcelado; taxa e volume mínimo não publicados): só com volume. dLocal Go: Portugal fora da [lista](https://helpcenter.dlocalgo.com/en/articles/7240022-where-does-my-company-have-to-be-registered-if-i-want-to-open-a-dlocal-go-account). Paddle: não indicada para serviço humano, e rostos realistas são categoria restrita ([regras](https://paddle.com/support/aup/)). Lemon Squeezy: proíbe serviços e encerra em 2027 ([regras](https://docs.lemonsqueezy.com/help/getting-started/prohibited-products)). Hotmart: 9,9 % + R$ 2,49 ([taxas](https://www.hotmart.com/legal/pt-BR/payments-policy)); serviço sob medida e Pix para vendedor português não confirmados.

**A confirmar no painel da Stripe:** se o Pix é liberado nesta conta; se os links de pagamento deixam absorver o IOF.

## 2. IVA português

**Fato com fonte**
- Regra geral para particulares: paga-se o IVA do país de quem presta o serviço (Código do IVA, [art. 6.º](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/civa_rep/Pages/iva6.aspx), n.º 6, alínea b). Há exceções para clientes fora da União Europeia.
- [Informação vinculativa 29063](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/informacoes_vinculativas/despesa/civa/Documents/PIV_29063.pdf) (17/12/2025): vídeos de catálogo, descarregados de forma **automática**, vendidos a particular de fora da União: **não tributados** em Portugal.
- [Informação vinculativa 26014](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/informacoes_vinculativas/despesa/civa/Documents/PIV_26014.pdf) (19/07/2024): se o serviço exige intervenção do fornecedor, **não é serviço eletrónico**; usar a internet para comunicar não muda isso.
- A fatura é obrigatória mesmo sem IVA, com o motivo.

**Inferência nossa:** o nosso vídeo é dirigido e conferido por uma pessoa, logo o mais provável é **23 %, mesmo para cliente no Brasil ou nos Estados Unidos**. Toda conta de sobra usa 23 %. Se o contabilista confirmar 0 %, a sobra sobe 18,7 % do preço. O caminho dos "direitos de autor" (0 %) parece fraco quando o cliente só recebe um vídeo para uso pessoal.

**O contabilista confirma:** a taxa; se vale pedir uma informação vinculativa própria; a prova de residência do cliente; o código na fatura.

## 3. Imposto brasileiro novo a partir de 1/1/2027 (CBS e IBS)

**Fato com fonte** ([LC 214/2025](https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp214.htm))
- Serviço de fornecedor no exterior consumido no Brasil é importação e paga CBS e IBS (art. 64). O fornecedor estrangeiro responde junto com o comprador (§ 5º) e tem de se cadastrar (art. 21, § 2º); sem cadastro, o imposto é retido na remessa do dinheiro (art. 23).
- Em 2026 a alíquota é de teste; a partir de 2027 a CBS é cobrada de verdade. Segundo [um escritório de advocacia](https://www.mattosfilho.com.br/unico/aliquota-cbs-2027-aprovada-senado/), o Senado fixou 10,5 % para 2027 em 9/12/2026.

**Inferência nossa:** somado ao IVA português, é **imposto em dobro**. Nas contas aparece como 10,5 % do preço (estimativa prudente).

**Não encontramos:** valor mínimo de isenção, como um estrangeiro se cadastra, se a Stripe ou a EBANX vão reter. **Um contador no Brasil confirma, antes da primeira venda de 2027.** Uma empresa no Brasil (da família ou de um sócio) pode sair mais barata; é pergunta para ele.

## 4. Arrependimento de 7 dias

**Fato com fonte**
- O art. 49 do [Código de Defesa do Consumidor](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm) dá 7 dias, com devolução, sem exceção escrita para digital ou sob medida.
- Os tribunais divergem: o [TJDFT](https://www.tjdft.jus.br/consultas/jurisprudencia/informativos/2019/informativo-de-jurisprudencia-n-401/contrato-de-servicos-e-produtos-fotograficos-2013-mercadoria-personalissima-2013-inaplicabilidade-do-direito-de-arrependimento) negou o arrependimento em fotografia já entregue, por ser personalíssima; o [TJMG](https://www.tjmg.jus.br/portal-tjmg/noticias/consumidora-tem-seu-direito-de-arrependimento-reconhecido.htm) reconheceu-o num álbum de formatura. Não achamos decisão do STJ sobre vídeo digital sob medida.
- Site dirigido a brasileiros (língua, moeda) fica sujeito à Justiça brasileira (STJ, REsp 2.210.341, lido em [resumo de terceiro](https://informativos.trilhante.com.br/julgados/stj-resp-2210341-ce)).
- O [Decreto 7.962/2013](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d7962.htm) pede na página: quem vende e onde, preço com extras, prazo, resumo do contrato, confirmação, resposta em 5 dias, e como desistir pelo mesmo canal.

**Inferência nossa:** prometer os 7 dias com devolução total e não impor foro português. É o que os textos fazem.

**O advogado confirma:** se vale invocar a exceção do sob medida; se os 14 dias europeus também valem para quem mora fora da União.

## 5. LGPD, imagem e IA

**Fato com fonte**
- A [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) vale para empresa estrangeira que oferece serviço a pessoas no Brasil (art. 3). Consentimento específico; para dado sensível, específico e destacado (arts. 8 e 11); informar para quê, por quanto tempo, quem (art. 9).
- Brasil e União Europeia reconheceram-se mutuamente como adequados em janeiro de 2026 ([resumo](https://www.whitecase.com/insight-alert/mutual-adequacy-between-eu-and-brazil-new-era-transatlantic-data-transfers)). Isso cobre Brasil → Portugal, não Portugal → serviços de IA nos Estados Unidos ou na Ásia.
- O RGPD continua a valer para a empresa, mesmo só com clientes de fora (art. 3.º, n.º 1; [diretrizes](https://gdpr-text.com/guidelines/territorialscope/)).
- Uso de imagem sem autorização pode ser proibido e indenizado ([Código Civil](https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm), art. 20).
- A lei brasileira de IA (PL 2338) **ainda não é lei**; urgência aprovada em 16/12/2026 ([notícia](https://antihype.com.br/c/ia/marco-legal-ia-camara-aprova-urgencia-pl-2338/)).
- O aviso de conteúdo feito com IA é obrigatório na União Europeia desde 02/08/2026 ([resumo](https://www.cuatrecasas.com/pt/portugal/propriedade-intelectual/art/orientacoes-obrigacoes-transparencia-regulamento-ia)).

**Inferência nossa:** tratar a foto de rosto como dado sensível. Por isso a autorização de cada pessoa passou a ter uma resposta em separado para o envio a serviços de IA.

**O advogado confirma:** encarregado, representante no Brasil, garantia para o envio aos serviços de IA.

## 6. Estados Unidos, o essencial

**Fato com fonte**
- Uso comercial da imagem pede consentimento ([Califórnia, § 3344](https://california.public.law/codes/civil_code_section_3344)).
- Illinois pune a coleta de geometria do rosto sem consentimento escrito, até US$ 5.000 por pessoa ([análise](https://datamatters.sidley.com/2026/04/08/seventh-circuit-limits-potential-damages-under-bipa-holds-2024-amendment-applies-retroactively/)); Texas, até US$ 25.000 por violação ([lei](https://statutes.capitol.texas.gov/Docs/BC/htm/BC.503.htm)).
- O imposto estadual sobre vendas só costuma ser exigido acima de US$ 100 mil por estado; alguns ainda contam 200 vendas ([resumo](https://www.avalara.com/us/en/blog/states-eliminating-economic-nexus-transaction-thresholds.html)).
- Nova York exige mostrar a política de devolução antes do pagamento ([lei](https://www.nysenate.gov/legislation/laws/GBS/218-A)).

**Inferência nossa:** com poucas vendas, o imposto estadual não é problema; a biometria é. Não fazer reconhecimento facial; autorização escrita que fala da geometria do rosto; ponderar não vender a quem mora em Illinois e no Texas até o advogado responder.

## 7. Preços reais de mercado

[A] = página aberta; [T] = só trecho de busca. Não vimos o checkout de nenhum. Shopee, Mercado Livre, Workana e GetNinjas não puderam ser lidos; o Elo7 encerrou em 2026.

### Brasil

| Produto | Preço | Fonte |
|---|---|---|
| Animação de foto com IA, por conta própria | R$ 12 por 8 s | [Videocomia](https://videocomia.com/) [A] |
| Música feita com IA | R$ 38,70 | [AmorCantado](https://amorcantado.com.br/) [A] |
| Vídeo do Papai Noel com o nome, cerca de 1 min | R$ 49,90 a 59,90 | [Papai Noel Chegou](https://papainoelchegou.com/quanto-custa-video-do-papai-noel/) [A] |
| Vídeo do Papai Noel com foto no livro | R$ 67,99 | [Photo AI Studio](https://www.photoaistudio.com/pt/video-from-santa) [A] |
| Ensaio de fotos com IA | R$ 49 a 197 | [FotoclickIA](https://fotoclickia.com.br/) [A] |
| Música sob medida com ajustes | R$ 99 | [Singift](https://singift.com.br/) [A] |
| Convite animado em vídeo | R$ 80 a 330 | [Anny Santiago](https://www.casamentos.com.br/convites-de-casamento/videos-animados-anny-santiago--e170100) [A] |
| Caricatura digital de casal | R$ 150 a 200 | [Cronoshare](https://www.cronoshare.com.br/quanto-custa/caricatura) [A] |
| Ensaio de Natal em estúdio | R$ 497 a 857 · R$ 790 a 2.200 | [T. Rainieri](https://www.tatianarainieri.com.br/ensaio-de-natal-2026) · [G. Aine](https://www.gabrielleaine.com.br/copia-de-especial-de-natal-2026) [A] |
| Retrospectiva animada de casal, 5 a 10 min | R$ 1.600 a 3.000 | [RetroYou](https://www.casamentos.com.br/animacao-festa/retroyou--e166825) [A] |
| Canção de compositor | R$ 750 a 2.500 | [Canção de Presente](https://www.casamentos.com.br/musica-de-casamento/cancao-de-presente--e360310) [A] |

**Não achamos no Brasil** um vídeo de até 30 s com os rostos da família, sob medida, com preço público. Isso não prova que não exista.

### Estados Unidos

| Produto | Preço | Fonte |
|---|---|---|
| **Filme de Natal com IA e fotos da família**, 20 a 60 s, pronto em cerca de 10 min | **US$ 14 / 29 / 39** | [Winterlicht](https://winterlichtfilm.com/en-us) [A] |
| **Filme animado da família**, 1:30 a 3:00 | **US$ 50 / 65 / 70** | [Our Christmas Film](https://ourchristmasfilm.com/) [A] |
| Vídeo do Papai Noel | US$ 28,99 | [Photo AI Studio](https://www.photoaistudio.com/video-from-santa) [A] |
| Vídeo de família a partir de fotos, Etsy | US$ 22 a 59 | [Etsy](https://www.etsy.com/market/personalized_ai_video) [T] |
| Retrato de família em tela | US$ 90 a 120 | [PortraitGift](https://portraitgift.com/pages/customized-portrait-gift) [A] |
| Música sob medida, artista humano | a partir de US$ 179 | [Songfinch](https://get.songfinch.com/custom-songs) [A] |

### Quanto se gasta em presente

| Data | Valor | Fonte |
|---|---|---|
| Natal 2026, Brasil | R$ 172 por presente | [CNDL/SPC](https://fastcompanybrasil.com/money/natal-76-consumidores-pretendem-comprar-presentes-2026/) [A] |
| Dia das Mães 2026, Brasil | **R$ 294 por pessoa** | [Correio Braziliense](https://www.correiobraziliense.com.br/economia/2026/05/7415488-dia-das-maes-deve-levar-127-milhoes-de-brasileiros-as-compras.html) [A] |
| Mother's Day 2026, Estados Unidos | **US$ 284 por pessoa** | [NRF](https://nrf.com/media-center/press-releases/mother-s-day-spending-expected-to-hit-record-38-billion) [A] |

**Leitura do agente que pesquisou:** no Brasil o produto cai entre R$ 79 e 199; de R$ 250 a 500 só se sustenta "com qualidade visível ou ocasião maior". Nos Estados Unidos, entre US$ 29 e 79; a partir de US$ 99 é preciso vender trabalho humano.

## 8. Datas

Dia das Mães e Mother's Day caem **no mesmo dia em 2027: domingo, 9 de maio**. Antes: Valentine's Day, 14/2 (só Estados Unidos). Depois: Dia dos Namorados no Brasil, 12/6; Father's Day, 20/6; Dia dos Pais no Brasil, 8/8.
