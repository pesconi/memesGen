# Operação do estúdio — capacidade, agenda, pagamento, acompanhamento e privacidade

Versão 1, 2026-12-18. Complementa o [plano comercial](comercial.md) (oferta, mercados, anúncios, meios de pagamento, termos) e vira tarefas na fase E do [plano](plano.md). As decisões do dono estão em [decisoes.md](decisoes.md), fichas F12 a F19.

> **Aviso.** Os tempos de máquina vêm das medições do projeto (fonte ao lado de cada um). O que ainda não foi medido está marcado como **estimativa**. Preços e regras de terceiros foram pesquisados em 2026-12-18 e podem mudar. Nada aqui é parecer jurídico ou fiscal.

> **Atualização de 2026-12-18:** o dono decidiu vender ainda neste Natal. A trava abaixo é revista pela ficha N1 de `docs/decisoes.md`; enquanto ele não responder, ela vale. O plano do Sprint de Natal está em `docs/plano.md`, seção 5.

> **Trava anterior.** A decisão D2 continua valendo: sem cobrar até a fase A provar a qualidade, as licenças serem lidas e o termo ser revisto por advogado. Este documento prepara a operação; não autoriza venda (ficha F1).

---

## 0. Resumo em 14 linhas

1. **Um vídeo de 30 s custa cerca de 5 horas de placa de vídeo.** Mais da metade (cerca de 3 h) é a ampliação final para 1080x1920.
2. **Por isso a prévia sai antes da ampliação.** O cliente aprova o vídeo em resolução baixa, com marca d'água; só o aprovado é ampliado. Refazer 3 tomadas custa cerca de meia hora em vez de quase 2 horas.
3. **Três aprovações do cliente, da mais barata para a mais cara:** roteiro (texto, zero placa), quadros parados com os rostos (10 minutos de placa), prévia em movimento (cerca de 1h30). Quem aprova cedo quase não pede para refazer tarde.
4. **Capacidade para começar: 5 vídeos de 30 s por semana**, ou o equivalente em pontos (1 ponto é cerca de 1 hora de placa; seção 2). A placa, dedicada 24 horas ao projeto, aguentaria cerca de 10. Começa-se com metade de propósito: nenhum vídeo inteiro foi cronometrado, e o limite real é o tempo da pessoa que confere os rostos e fala com o cliente, não só a placa.
5. **Com os preços atuais, um PC rende pouco:** cerca de 11 € por hora de placa no pacote Surpresa em Portugal e cerca de 6 € no Brasil. O anúncio pago só se paga em Portugal e nos pacotes de maior valor.
6. **A primeira venda sugere um produto novo, "Dança":** grupo de até 6 pessoas dançando a partir de uma foto, sem fala. É mais rápido de fazer (sem fala, sem autorização de voz) e mais fácil de compartilhar. Só entra em venda depois de o dono aprovar um vídeo de dança pronto.
7. **Agenda:** o cliente escolhe a semana de entrega; cada semana tem um limite de pontos. A data prometida é calculada pela fila e pelo tipo de vídeo, com folga. O relógio para enquanto se espera o cliente.
8. **Pagamento:** sinal de 50 % para reservar a vaga, restante depois da prévia aprovada. Se o estúdio perder a data, o cliente escolhe entre esperar com 20 % de desconto ou receber tudo de volta.
9. **Página do pedido:** um link privado mostra a etapa, a data prometida e o que está à espera do cliente, com botão de aprovar e um campo único de ajustes.
10. **Fotos:** cada pessoa que aparece autoriza por conta própria. As fotos são processadas só no PC. Passam por um armazenamento de envio por até 24 h, e as prévias e o vídeo final ficam num link privado por até 7 dias. Tudo é apagado 30 dias depois da entrega.
11. **Surpresa é para quem assiste, nunca para quem aparece.** Ninguém entra num vídeo sem ter autorizado antes.
12. **Marcas:** fantasias, emblemas, camisas de time e músicas conhecidas são trocados por desenhos e trilhas originais do estúdio, e isso é dito ao cliente antes da compra.
13. **Quem confere os rostos:** hoje é uma sessão do Claude, que é um serviço externo. Nos pedidos de clientes, o padrão passa a ser o olho do dono, salvo se cada pessoa autorizar IA externa (ficha F19).
14. **Conta honesta:** com um PC e estes preços, 5 vídeos por semana dão 1 300 a 1 800 € brutos por mês, com 15 a 18 horas semanais do dono; o teto da máquina é o dobro. Os custos fixos (advogado, seguro, contabilista) ainda não foram orçados. A recomendação é lançar só em Portugal e medir (seção 2.4).

---

## 1. O que a primeira venda ensina

A primeira encomenda (2026-12-18, um amigo do dono) foi um vídeo de 6 adultos de uma foto de grupo dançando funk instrumental, fantasiados de super-heróis. Três lições:

- **O pedido espontâneo foi humor e dança, não emoção.** O plano comercial aposta em "o vídeo que a família vai ver vinte vezes" (emoção, Natal). A venda real foi "a gente fazendo algo que nunca faria". São dois apelos diferentes e os dois valem; o de humor serve o ano todo.
- **Dança sem fala deve ser o vídeo mais barato de produzir (inferência).** As tomadas com fala acertam 2 em cada 3 (decisão D9) e pedem até 3 tentativas. As caladas passaram em 3 de 3, mas o teste foi uma tomada de 2 s em que a pessoa só pisca e respira, não uma dança. Na primeira encomenda, cada clipe de dança de 4 s levou cerca de 2 min 20 s a gerar, em resolução baixa (fato: `cenas/venda1/medidas.jsonl`); quantas tentativas cada pessoa precisou ainda não está contado. Sem fala também não há autorização de voz nem sotaque para acertar.
- **Fantasia de herói conhecido é risco de marca.** Na venda 1 trocamos o raio no peito e o traje vermelho e prata por desenhos originais antes de animar. Isso tem de ser regra escrita e avisada antes da compra, não improviso.

**Produto sugerido — pacote "Dança"** (decisão do dono: ficha F12):

| | |
|---|---|
| O que é | 20 a 30 s, vertical. Até 6 pessoas de uma foto, cada uma dançando 3 a 4 s, mais a abertura com a foto e o fim com o grupo |
| Trilha | Original, feita no estúdio (ACE-Step, licença MIT, permite venda). **Nunca** a música famosa da moda |
| Roupa | A da foto, ou fantasias originais do estúdio (heróis inventados, anos 80, Carnaval, festa junina) |
| O que não tem | Fala, voz clonada, marcas, personagens conhecidos |
| Preço sugerido | **69 €** em Portugal; **R$ 199** no Brasil |
| Prazo | 7 dias depois de fotos e autorizações completas |

**Ressalvas honestas:**
- O caminho de dança ainda não foi aceito como entrega (B4 do plano). A venda 1 usa o LTX-2.5 por pessoa; os tempos de geração estão medidos; os de ampliação e o resultado, ainda não. O preço de 69 € é provisório até a venda 1 ser cronometrada inteira. **Não anunciar "Dança" antes de a B4 ou a venda 1 serem aprovadas pelo dono.**
- 6 pessoas são 6 autorizações. O trabalho humano de recolhê-las é maior do que num vídeo de 1 ou 2 pessoas.
- O cliente vai querer o funk ou o hit do momento. A resposta é: "a trilha é original; no Instagram você pode pôr o áudio que quiser por cima". A escolha e a responsabilidade ficam com ele.

---

## 2. Capacidade de um PC só

### 2.1 Quanto tempo de placa custa cada peça (medido)

| Peça | Tempo | Fonte |
|---|---|---|
| Quadro parado (FLUX Klein) | 8 a 18 s | `testes-qualidade.md`, TQ1 e A3 |
| Tomada de 4 a 5 s (LTX-2.5) | 5 a 7 min com RAM livre; 14 a 21 min com pouca RAM | `viabilidade.md` 3.1; decisão D9 |
| Tentativas por tomada com fala | até 3; acerta 2 em cada 3 | decisão D9 |
| Conferência automática de um clipe | 1 min a 1 min 45 s | `plano.md`, A6 |
| Ampliar e suavizar (SeedVR2 + RIFE) | **5 a 7 min por segundo de vídeo** | `testes-qualidade.md`, A7a |
| Trilha de 30 s | cerca de 2 min | `audio.md` |
| Legenda, cor, mixagem, aviso de IA (ffmpeg) | poucos minutos, sem placa | `acabamento.md` |

Outros fatos medidos que limitam o ritmo:
- Uma geração por vez. Depois de cada cena, limpar a memória; a cada 2 cenas, reiniciar o ComfyUI (o Desktop caiu na 3.ª geração seguida; `viabilidade.md`).
- **Prioridade do PC:** desde 2026-12-18 este projeto tem prioridade total; o youtubeGen não bloqueia mais as gerações (decisão do dono, em `decisoes.md`). O que limita agora é a RAM (32 GB; nas tomadas da primeira encomenda a RAM livre chegou a 2,9 GB), o uso normal do PC e o tempo de pessoa.
- A conferência automática não vê rosto trocado nem boca deformada. Esse olhar exige uma sessão do Claude aberta ou uma pessoa (D9). **Sem isso, não há produção com fala.** A sessão do Claude é um serviço externo: recortes de rosto saem do PC, e a assinatura é para uso individual, não para serviço a clientes (`viabilidade.md`, parte sobre pessoas, leis e plataformas). Desde 2026-12-20 o revisor de IA confere os rostos também nos pedidos de clientes (decisão REV1, em `decisoes.md`). O limite semanal da assinatura já chegou a 96 % uma vez e também é um teto.
- A geração noturna com pessoas reais exige o ok do dono a cada vez (decisão D1). À noite, sem ninguém conferindo, cada fala gasta as 3 tentativas, não a média de 1,4.
- A ampliação pode mudar o rosto (na A7a a pele ficou exagerada num close). Por isso a prévia inclui 2 a 3 segundos já ampliados, para o cliente ver a cara final antes de pagar.

### 2.2 Quanto custa cada tipo de vídeo (conta nossa, a partir da tabela acima)

Tempo de placa na primeira passada, sem revisão do cliente. É **estimativa** até a A8 e a venda 1 darem o tempo real de um vídeo inteiro.

| Tipo | Duração | Gerar e conferir | Ampliar | **Total** | Pontos |
|---|---|---|---|---|---|
| Postal (1 personagem, com fala) | 12 s | ~40 min | ~1 h 10 | **~2 h** | 2 |
| Dança (6 pessoas, sem fala) | 26 s | ~1 h | ~2 h 40 | **~4 h** | 4 |
| Surpresa (8 tomadas, metade com fala) | 28 s | ~1 h 30 | ~2 h 50 | **~5 h** | 5 |
| Empresa | 45 s | ~2 h 30 | ~4 h 30 | **~7 h** | 8 |
| Grupo (16 tomadas) | 60 s | ~3 h | ~6 h | **~10 h** | 10 |

- **1 ponto = cerca de 1 hora de placa.** A agenda vende pontos, não vídeos.
- **Uma rodada de revisão** que refaz 3 tomadas custa cerca de 30 min para gerar e mais 1 h 15 para ampliar esses trechos. Feita **antes** da ampliação, custa só os 30 min.
- **Trabalho de pessoa por pedido** (conversa, roteiro, conferir autorizações, olhar rostos, montar, entregar): 1 h 30 a 2 h 30. **Não medido**; o piloto da fase E mede.
- **Energia:** cerca de 0,5 kW por 5 h, perto de 0,60 € por Surpresa (estimativa com 0,22 €/kWh). Não muda a conta.

### 2.3 Quantas horas o PC tem por semana

O PC está dedicado ao projeto 24 horas por dia (decisão do dono, 2026-12-18). Mesmo assim a placa não rende 24 horas úteis: é uma geração por vez, com limpeza de memória depois de cada cena, reinício do ComfyUI a cada 2 cenas, tentativas que falham, e espera pela conferência de rostos e pelas aprovações do cliente. Supomos 50 % de aproveitamento com a fila rodando sozinha (não medido). Ninguém mediu ainda esse aproveitamento, nem quantas horas o dono tem para conferir. Três cenários, do mais prudente ao melhor:

| Cenário | Horas de placa por dia | Por semana | Vendável (60 %) | Em vídeos de 30 s |
|---|---|---|---|---|
| **Para começar: só com alguém presente** | 7 h, 6 dias | 42 h | **25 pontos** | **5 por semana** |
| PC dedicado, fila rodando sozinha dia e noite | 12 h úteis em 24, 7 dias | 84 h | 50 pontos | 10 por semana |
| Teto teórico, sem nenhuma parada | 24 h, 7 dias | 168 h | não se vende | — |

**Por que só 60 % é vendável.** Os outros 40 % cobrem o que sempre acontece: tomadas refeitas, revisões do cliente, quedas do ComfyUI e dias em que o PC ou o dono não estão disponíveis. A reserva é menor do que o erro possível das estimativas (30 a 50 %): por isso o ponto de partida é metade do que a máquina aguentaria.

**Recomendação: começar com 25 pontos por semana (5 vídeos) e subir para 50 quando a fila rodar sozinha de noite e o piloto confirmar os tempos.** O que segura o começo não é a placa: é a geração ainda depender de alguém presente e de o dono conferir cada rosto. A tarefa E1 mede 14 dias e troca a estimativa pelo número real. A noite automática não conta para vídeos com fala enquanto o olhar de rosto e boca depender de uma sessão aberta: de noite geram-se as tomadas, de manhã confere-se.

### 2.4 O que isso rende (e o que muda no preço)

| Pacote | Preço | Horas de placa | € por hora de placa |
|---|---|---|---|
| Dança, Portugal | 69 € | 4 | **17 €** |
| Grupo, Portugal | 149 € | 10 | 15 € |
| Postal, Portugal | 25 € | 2 | 12,50 € |
| Surpresa, Portugal | 59 € | 5 | 12 € |
| Dança, Brasil | R$ 199 (~32 €) | 4 | 8 € |
| Surpresa, Brasil | R$ 179 (~29 €) | 5 | **6 €** |
| Postal, Brasil | R$ 59 (~9,50 €) | 2 | 5 € |

Contas simples no cenário prudente, vendendo tudo: 25 pontos por semana a 12 a 17 € são **300 a 425 € por semana**, cerca de **1 300 a 1 800 € por mês**, antes de taxas, anúncios e impostos. Com 50 pontos, o dobro.

**O que essa conta ainda não paga (nada disto foi orçado):** revisão dos termos por advogado em cada país, seguro, contabilista, Segurança Social depois do primeiro ano, comissão de 20 % quando a venda vem de um sócio, e anúncio.

**O gargalo de verdade é a pessoa.** 5 pedidos (até 2 h 30 cada), 3 publicações e o WhatsApp somam 15 a 18 horas por semana do dono; com 10 pedidos, perto de 30. Com um PC e estes preços, o estúdio é renda complementar.

**Recomendação:** lançar só em Portugal, onde a hora rende o dobro e basta um advogado. O Brasil entra pela ponte com brasileiros em Portugal e espera os números. Isto contraria o "mesmo peso" do plano comercial e muda a recomendação da ficha F9 para a opção B. A entrega E1 traz a tabela de ponto de equilíbrio com os custos fixos orçados.

**O que isso muda no plano comercial:**
- **O gargalo é a hora de placa, não o cliente.** Vale mais subir o valor por hora do que vender mais unidades baratas.
- **Anúncio pago no Brasil não fecha a conta** no Surpresa a R$ 179: sobram ~29 € para pagar o anúncio, 5 h de placa e 2 h de pessoa. O Brasil fica com divulgação gratuita (rede dos sócios, ponte com brasileiros em Portugal) e com os pacotes Dança e Grupo, até os preços serem revistos (ficha F4).
- **Prazo de 3 a 5 dias e urgência em 24 h são otimistas** quando há fila. Passa-se a prometer a data que a agenda calcula, com um mínimo por pacote; o Expresso fica desligado no lançamento (seção 3.4).
- **Rever os preços depois de 10 pedidos** continua valendo (F4), agora com uma régua: nenhum pacote abaixo de 12 € por hora de placa em Portugal.

### 2.5 Quando a demanda passar da capacidade

Em ordem, da primeira medida à última:

1. **A agenda fecha a semana sozinha.** Quando os pontos acabam, a landing page mostra a próxima semana com vaga. Ninguém promete o que não cabe.
2. **Lista de espera** para a semana cheia: nome e contato; se uma vaga abre (desistência, reserva vencida), o primeiro da lista tem 24 h para confirmar.
3. **Prazo maior custa menos:** quem aceita entrega em 3 semanas ou mais tem 10 % de desconto. Enche as semanas vazias. Descontos não se somam: vale só o maior.
4. **Expresso custa mais** (+50 %, 48 h, no máximo 1 por semana, só com pontos livres). **Desligado no lançamento:** só entra depois de o piloto mostrar que 48 h se cumprem.
5. **Preço por data:** nas duas semanas antes de Natal, Dia da Mãe e Dia das Mães, +20 % ou só pacotes de 12 € por hora ou mais. Anunciado com antecedência ("peça até dia X pelo preço normal").
6. **Encerrar pedidos para a data:** aviso público "Agenda de Natal encerrada em [data]". É também o melhor argumento de venda antecipada do ano seguinte.
7. **Subir o preço de tudo** quando a agenda encher 3 semanas seguidas.
8. **Mais máquina** (segunda placa, mais RAM, ou aluguel de placa na nuvem) é decisão de dinheiro do dono, e a nuvem muda a promessa "as fotos não saem do nosso computador". Só com ficha própria, quando houver fila de mais de 3 semanas por um mês.

---

## 3. Agenda virtual

### 3.1 Como o cliente vê

- Na landing page: "Próxima entrega disponível: **sexta, 15 de janeiro**" e as semanas seguintes com "vagas: 2 de 3".
- Ele escolhe o pacote e a **semana de entrega**, paga o sinal e a vaga fica reservada.
- A **data exata** é confirmada quando fotos e autorizações estiverem completas, porque o relógio só começa aí.

Vende-se a **semana de entrega**, não dia e hora. O trabalho de um pedido espalha-se por vários dias e depende das respostas do cliente; uma promessa por hora seria quebrada. A agenda reserva os pontos na semana da entrega e guarda folga para os pedidos que deslizam de uma semana para a outra.

### 3.2 Como o sistema calcula

```text
data prometida = dia em que fotos e autorizações ficaram completas
               + tempo das etapas do cliente (aprovações), fora do relógio
               + (pontos na fila à frente + pontos deste pedido) / pontos por dia útil
               + folga de 50 %, com mínimo de 1 dia
               arredondada para o fim do dia útil seguinte
```

- **Pontos por dia de trabalho:** 25 por semana para começar, cerca de 4 por dia (segunda a sábado). O valor é um ajuste, não código: sobe com a medição (E1).
- **Fila à frente:** soma dos pontos dos pedidos já reservados com data anterior. A fila do projeto (`src/fila.ts`, `docs/fila.md`) já guarda pedidos e cenas e garante uma geração por vez; a agenda é uma camada acima dela.
- **O relógio para** em toda etapa que espera o cliente (seção 5.2) e volta quando ele responde. A página do pedido mostra isso ("à sua espera desde terça").
- **Reserva vence:** sem fotos e autorizações em 72 h depois do sinal, a vaga volta para a agenda; o pedido continua válido e pega a próxima semana livre.

Exemplo: Surpresa (5 pontos) com 6 pontos na fila. (6 + 5) / 4 = 2,8 dias de trabalho; com folga de 50 %, 4,1; promete-se o fim do 5.º dia de trabalho. Com a semana cheia (25 pontos à frente), são 11 a 12 dias. **A data que vale é sempre a que a agenda mostra na hora da compra**, não um prazo fixo de tabela.

### 3.3 O que é automático e o que precisa de pessoa

| Automático (sistema) | Precisa de pessoa |
|---|---|
| Contar pontos por semana e fechar a semana cheia | Conferir se cada pessoa da foto autorizou e se é adulta (ou menor com responsável) |
| Calcular e recalcular a data prometida | Recusar pedido suspeito ou fora das regras (marca, celebridade, humilhação) |
| Parar e retomar o relógio nas esperas do cliente | Escrever e ajustar o roteiro com o cliente |
| Vencer reserva sem fotos em 72 h | Olhar rosto e boca de cada tomada (hoje: sessão do Claude; D9) |
| Avisar o operador de data em risco (fila atrasou 1 dia) | Decidir o que fazer com um atraso e falar com o cliente |
| Atualizar a página do pedido a cada etapa | Aprovar o vídeo final antes de mandar |
| Apagar fotos 30 dias depois da entrega e registrar | Reembolsos e exceções |
| Expirar o link de entrega | Responder dúvidas |

### 3.4 Prazo mínimo por pacote, com a fila vazia (ficha F13)

| Pacote | Hoje no plano comercial | Proposto |
|---|---|---|
| Postal | 48 h | **3 dias úteis** |
| Dança | — | **7 dias** |
| Surpresa | 3 a 5 dias | **7 dias** |
| Grupo | 5 a 7 dias | **10 a 14 dias** |
| Empresa | 7 a 10 dias | **14 dias** |
| Urgência | 24 h, +50 % | **Desligada no lançamento**; depois, Expresso 48 h, +50 %, 1 por semana |

Os prazos contam a partir de fotos e autorizações completas e não incluem o tempo em que o pedido espera o cliente. São dias de trabalho (segunda a sábado). Com fila, a data é maior: promete-se ao cliente a data calculada pela agenda, e a devolução por atraso vale sobre essa data.

### 3.5 Como construir (decisão técnica)

- **Agenda própria, dentro do projeto** (`src/agenda.ts`, SQLite, sem dependências), porque nenhuma ferramenta de marcação pesquisada vende "capacidade por semana em pontos"; todas vendem reunião com hora (Cal.com, Calendly, TidyCal, Google Agenda).
- **Antes de haver agenda própria** (pilotos): o limite de vagas do próprio link de pagamento do Stripe (`restrictions.completed_sessions.limit`, um link por semana) ou um formulário Tally que fecha ao atingir N respostas (grátis, dados na UE). Fonte: documentação do Stripe e do Tally, 2026-12-18.
- **O PC não fica exposto à internet.** A fila ouve só em `127.0.0.1` e assim continua. A página pública recebe do PC um arquivo de estado (vagas por semana, estado de cada pedido) publicado para fora; o que vem do cliente (aprovações, pagamento) o PC vai buscar. Um túnel para dentro do PC foi descartado: deixaria exposta a máquina de produção.

---

## 4. Pagamento e confiança enquanto o cliente espera

O plano comercial já define: sinal de 50 %, prévia com marca d'água, restante na aprovação, meios sem estorno primeiro (seções 2 e 3 de lá). Esta seção fecha o que faltava.

### 4.1 O dinheiro em cada etapa (recomendação; ficha F14)

| Momento | O que o cliente paga | Se desistir aqui |
|---|---|---|
| Reserva da vaga | **Sinal de 50 %** (Postal: 100 %) | — |
| Até aprovar o roteiro | — | **Devolve tudo** |
| Roteiro aprovado, antes da prévia | — | Sinal fica com o estúdio (o trabalho começou). Regra a confirmar com o advogado; a alternativa mais segura é reter só a parte do trabalho já feito |
| Rostos não ficaram parecidos nos quadros parados, depois de 1 ajuste | — | **Devolve tudo** (falha do estúdio, descoberta cedo e barata) |
| Prévia aprovada | **Restante 50 %** | — |
| Pagamento final feito | — | Recebe o arquivo final na data prometida (a ampliação leva 2 a 6 h de placa e entra na fila) |
| Sem resposta do cliente por 14 dias | — | Pedido encerra, sinal fica, fotos apagadas |

### 4.2 Se o estúdio atrasar

- **Aviso antes, não depois:** o sistema acusa data em risco com 1 dia de antecedência e o cliente é avisado com a nova data.
- **O cliente escolhe:** esperar, com **20 % de desconto no restante**, ou **receber tudo de volta**.
- **Expresso** (quando existir): dinheiro de volta se passar de 48 h, sem discussão. Quem faz o reembolso é o dono; o sistema só avisa.
- **Presente com data** (aniversário, Natal): se o vídeo não chegar até a data do evento informada no pedido, devolução total, desde que a agenda tenha aceitado essa data na compra e o cliente tenha respondido a cada aprovação em 48 h.

A devolução total em caso de atraso já estava no plano comercial; fica mantida porque é a âncora de confiança. O que protege o estúdio é prometer datas folgadas (seção 3.2), não uma garantia fraca.

### 4.3 Por que 50 % + 50 % e não tudo adiantado

| | Sinal + restante | Tudo adiantado, com garantia |
|---|---|---|
| Confiança de quem nunca ouviu falar do estúdio | **Alta** | Média |
| Risco de o cliente sumir depois da prévia | Existe (fica com a prévia com marca d'água; o estúdio fica com o sinal) | Não existe |
| Taxas | Duas cobranças (a parte fixa da taxa conta duas vezes) | Uma |
| Reembolso | Menor valor a devolver | Devolve mais, e **a taxa do pagamento não volta** (Stripe, 2026-12-18) |

**Recomendação:** sinal + restante no lançamento, quando ninguém conhece a marca. Tudo adiantado só no Postal e no Expresso. Rever com 20 pedidos: se quase ninguém sumir e houver depoimentos, oferecer "pague tudo agora e ganhe 5 %".

### 4.4 Como cobrar na prática

- **Dois links de pagamento por pedido** (sinal e restante). É o que funciona em todos os meios.
- **Não usar "reservar no cartão e capturar depois":** a reserva vale cerca de 7 dias e só existe para cartão; MB WAY, Multibanco e Pix não permitem (documentação do Stripe, 2026-12-18).
- **Aceitação dos termos por clique** no checkout, como no plano comercial (seção 10.4 de lá). O checkout do Stripe tem a caixa de termos e até 3 campos personalizados.
- **Confirmação de pagamento:** o PC consulta o Stripe de tempos em tempos e marca o pedido como pago. Uma página estática sozinha não confirma pagamento com segurança.
- **Reembolso:** MB WAY, Multibanco e Pix aceitam reembolso pelo Stripe (Pix até 90 dias). A taxa da cobrança original não é devolvida ao estúdio: cada reembolso custa a taxa.
- **A prévia:** resolução baixa (a nativa da geração, 384x704), marca d'água grande atravessando o quadro e aviso de IA. Vista só pela página do pedido.

### 4.5 O que mostrar para dar confiança antes de pagar

- A promessa em uma linha, na landing page e no checkout: **"Você vê o vídeo antes de pagar a segunda metade. Se não entregarmos na data, devolvemos tudo."**
- As regras de reembolso da tabela 4.1, inteiras, a um toque de distância.
- Quem faz: nome, cidade, contato, livro de reclamações (obrigatório em site de venda em Portugal).
- A página do pedido (seção 5): quem espera vendo o andamento reclama menos do que quem espera no escuro.

---

## 5. Acompanhamento e participação do cliente

### 5.1 A página do pedido

Um link privado por pedido (endereço longo e impossível de adivinhar, fora de buscadores). Mostra, em uma tela de celular:

- **A etapa atual** numa linha do tempo de 7 passos.
- **A data prometida** e se o relógio está correndo ou parado à espera do cliente.
- **O que falta do cliente agora**, com um botão: mandar fotos, pedir a autorização de alguém, aprovar o roteiro, aprovar os quadros, aprovar a prévia, pagar o restante.
- **O material da etapa:** o texto do roteiro, as imagens paradas, a prévia com marca d'água.
- **Um campo único de ajustes** por etapa (seção 5.3).
- **Depois da entrega:** o link de download com validade e a data em que as fotos serão apagadas.

Não mostra: dados de outras pessoas além do primeiro nome, fotos originais, nem nada do PC.

### 5.2 As etapas e quem espera quem

| # | Etapa | Quem age | Custo de placa | Relógio |
|---|---|---|---|---|
| 1 | Reserva e sinal | Cliente | 0 | parado |
| 2 | Fotos e autorização de cada pessoa | Cliente e cada pessoa | 0 | parado |
| 3 | **Roteiro** (texto: cenas, falas, roupa, trilha) | Estúdio escreve em 1 dia; cliente aprova | 0 | corre; para na aprovação |
| 4 | **Quadros parados** (uma imagem por cena, já com os rostos) | Estúdio gera; cliente aprova | ~10 min | corre; para na aprovação |
| 5 | **Prévia em movimento** (baixa resolução, marca d'água, com 2 a 3 s já ampliados para mostrar a cara final) | Estúdio gera e confere; cliente aprova | 1 a 3 h | corre; para na aprovação |
| 6 | Pagamento do restante | Cliente | 0 | parado |
| 7 | Ampliação, acabamento e entrega | Estúdio | 2 a 6 h | corre |

**Cada aprovação tem prazo de 48 h.** Sem resposta, o sistema lembra uma vez; a data prometida desliza o mesmo número de dias, e a página avisa. Cliente apressado pode aprovar na hora.

### 5.3 Revisões: o que está incluído e o que é pago (ficha F15)

| Etapa | Incluído | Pago |
|---|---|---|
| Roteiro | **2 rodadas** de ajustes de texto | 3.ª rodada em diante: +15 € / R$ 39 |
| Quadros parados | **1 rodada** (roupa, cenário, "não parece comigo") | Mudar algo que o roteiro aprovado já definia |
| Prévia | **1 rodada**, com até 3 tomadas refeitas | Cada tomada a mais: +15 € / R$ 39 |
| Depois da entrega | Nada | Vídeo novo, com 20 % de desconto |

Três regras que evitam discussão:

1. **Defeito da IA não é revisão.** Boca deformada, rosto que muda, mão errada, texto falso na imagem: o estúdio refaz sem contar e sem cobrar, mesmo que o cliente não tenha visto.
2. **O aprovado fica aprovado.** Mudar na prévia o que foi aprovado no roteiro ou nos quadros (outra piada, outra roupa, outra pessoa) é retrabalho pago. Mudar a ideia inteira é pedido novo.
3. **Um pedido de ajustes por rodada**, num campo só, com tudo junto. Mensagens soltas não contam como rodada nem são executadas uma a uma.
4. **Quem aprova é o comprador.** Num grupo, as outras pessoas veem os quadros se o comprador mostrar; quem não gostar de como ficou pode retirar a própria autorização (seção 7.1).
5. **Depois da entrega, 48 h para apontar defeito** que a ampliação criou e que não existia na prévia; o estúdio corrige sem cobrar.

O plano comercial dizia "2 revisões", sem dizer de quê. Passa a ser: 2 de roteiro, 1 de quadros, 1 de prévia. O cliente tem mais chances de opinar, e elas caem onde opinar é barato.

### 5.4 Por que isso reduz o retrabalho

- Uma mudança no **roteiro** custa minutos de pessoa e zero de placa.
- Nos **quadros parados**, cerca de 10 minutos de placa. É aqui que se descobre "não parece comigo", antes de gastar horas.
- Na **prévia**, cerca de 30 minutos por 3 tomadas.
- No **vídeo final ampliado**, as mesmas 3 tomadas custam perto de 2 horas.

A ordem das aprovações segue o custo: do mais barato ao mais caro. O briefing também ajuda: um formulário curto com perguntas fechadas (ocasião, quem aparece, tom engraçado ou emocionante, o que **não** pode aparecer, data do evento) evita o roteiro errado na primeira tentativa.

---

## 6. Divulgação e regras das plataformas (resumo operacional)

A estratégia de divulgação (canal, linha editorial, apelos, funil, métricas) está no plano comercial, seção 2A. Aqui ficam só as regras que a operação tem de cumprir. Pesquisa de 2026-12-18; várias fontes são de imprensa ou de agências, confirmar nas páginas oficiais da Meta antes do primeiro anúncio.

| Regra | O que fazer |
|---|---|
| Desde 2 de dezembro de 2026 o Instagram tira das recomendações o conteúdo realista de IA **sem rótulo**; quem repete perde alcance no perfil inteiro (TechCrunch, 2026-12-02) | **Marcar "feito com IA" em toda publicação**, além do selo dentro do vídeo |
| AI Act, art. 50, n.º 4: quem publica um vídeo realista de pessoa feito por IA tem de avisar; vale desde 2 de agosto de 2026 | O selo "Feito com IA" já previsto cobre; não remover em nenhum corte para anúncio |
| Anúncios na UE têm de indicar quem se beneficia e quem paga (Lei dos Serviços Digitais) | Preencher na conta de anúncios; sem isso o anúncio não roda |
| A Meta proíbe insinuar atributos pessoais de quem vê o anúncio | Evitar "a sua família é…", "você que mora longe…"; preferir "e se o Papai Noel fosse o tio?" |
| A biblioteca de músicas do Instagram é para uso pessoal; contas de empresa têm acesso limitado | **Só trilha original do estúdio** nos Reels e anúncios |
| A landing page entra na revisão do anúncio e tem de mostrar o que o anúncio promete | Mesmo vídeo, mesmo preço, mesma promessa no anúncio e na página |
| O pixel de medição precisa de consentimento de cookies antes de carregar (RGPD e ePrivacy) | Aviso de cookies que segura o pixel até o "aceito"; ou começar sem pixel, medindo cliques no link |
| Denúncia do dono de uma marca derruba o anúncio | Nenhum herói, personagem, time ou logotipo conhecido em demonstrações |

---

## 7. Consentimento, privacidade das fotos e marcas

### 7.1 Quem precisa autorizar e como

A base já existe: o registro de consentimento (`src/consentimento.ts`, `docs/consentimento.md`) e a regra do projeto (só adultos, ou menores com autorização do responsável, e que aceitaram participar). O que a operação acrescenta:

- **Cada pessoa autoriza por conta própria.** A declaração do comprador ("todos concordam") não basta: cada adulto confirma **a partir do próprio número de telefone**, com imagem e voz em separado; um link que o comprador pode reencaminhar não prova quem clicou. Num grupo de 6, são 6 confirmações. Na dúvida sobre a idade ou sobre quem respondeu, o dono liga ou pede um áudio.
- **Surpresa é para quem assiste, nunca para quem aparece.** O tio que tira a máscara autorizou. A avó que só assiste não precisa. **A mãe que apareceria no vídeo do Dia das Mães precisa autorizar antes**, e aí deixa de ser surpresa para ela. Solução: o vídeo mostra os filhos, e ela é a plateia. Isso corrige um anúncio do plano comercial (B2).
- **Menores:** autorização do responsável legal, concordância do próprio menor, nada que exponha ou ridicularize. Proposta (ficha F16): **só adultos até os termos serem revistos por advogado**; depois, caso a caso, sempre conferido pelo dono, e nunca em demonstrações ou anúncios.
- **Pessoa que não autorizou sai do vídeo.** Recorta-se da foto antes de qualquer geração; não se "troca o rosto".
- **Divulgação é uma autorização à parte.** Usar o vídeo de um cliente no Instagram do estúdio exige o uso "publicar" marcado por **todas** as pessoas que aparecem. Pede-se depois da entrega, a cada pessoa, sem desconto: um desconto dado ao comprador pressionaria os outros (F16).
- **Sem autorização completa não há produção.** A etapa 2 só fecha quando o sistema confirma `podeUsar` para cada foto.

### 7.2 O caminho das fotos

| Momento | Onde a foto está | Regra |
|---|---|---|
| Recebimento | Canal de entrada (envio pela página do pedido; WhatsApp só nos pilotos) | Baixar para o PC e **apagar do canal em 24 h** |
| Produção | Só no PC do estúdio, pasta do pedido, fora do Git | Sem IA externa, salvo autorização de cada pessoa (ficha F19): a conferência de rostos por uma sessão do Claude **é** IA externa |
| Quadros e prévias com os rostos | No PC e, enquanto o cliente aprova, no link privado da página do pedido | Saem do link quando a etapa fecha; apagados do PC junto com as fotos |
| Vídeo final | Link privado por 7 dias, renovável a pedido | Depois sai do servidor; fica só a impressão digital do arquivo |
| 30 dias depois da entrega | Apagadas | Automático, com registro da data; antes, se alguém pedir |
| Quem autorizou divulgação | O vídeo final fica guardado pelo prazo da autorização | Revogou: sai do ar e é apagado |

- **Por que não o WhatsApp como canal definitivo:** comprime as fotos (pior semelhança), deixa cópias nas conversas e nos backups dos dois lados, e não dá para provar o apagamento. Serve para conversar; as fotos entram pela página do pedido.
- **Hospedagem do link e do recebimento:** candidato técnico é um armazenamento com região na UE e links assinados de validade curta (Cloudflare R2: jurisdição UE, 10 GB grátis, link válido por no máximo 7 dias; fonte: documentação, 2026-12-18). O arquivo fica lá só o tempo de baixar. Isso muda a frase de venda para "**as fotos são processadas só no nosso computador**"; não prometer "nunca tocam a nuvem" se o envio passar por um serviço de armazenamento. Criar a conta é ação do dono (ficha F17).
- **Revogação:** qualquer pessoa pode retirar a autorização a qualquer momento. O sistema já apaga fotos e cenas derivadas e lista os vídeos a remover (`revogar`). Antes da entrega, o pedido para e o comprador é avisado; o sinal é devolvido se o vídeo ficar inviável.
- **Papéis que faltam antes de receber fotos de clientes:** política de privacidade, o aviso que cada pessoa retratada recebe, e o contrato de tratamento de dados com o fornecedor do armazenamento (entrega E2b). A frase única de venda passa a ser: "As fotos são processadas no nosso computador. Passam por um envio protegido e são apagadas de lá em 24 horas."
- **Cópia de segurança:** as fotos não têm. O registro das autorizações precisa de uma cópia cifrada, senão um disco avariado apaga a prova.

### 7.3 Regras de marca

Regra do projeto: personagens originais, sem copiar marcas. Na prática:

| Chega na foto ou no pedido | O que o estúdio faz |
|---|---|
| Fantasia de herói ou personagem conhecido | Veste a pessoa com um **herói do catálogo do estúdio, desenhado do zero**. Só trocar o emblema e as cores, como na venda 1, ainda pode ser visto como cópia da fantasia original |
| Camisa de time, logotipo de marca, estampa de personagem | Troca por roupa lisa ou estampa original |
| "Quero a música tal" | Trilha original no mesmo clima. Sem letra e sem melodia de música existente |
| "Quero que pareça o [famoso]" ou a voz de um famoso | Recusa |
| Empresa quer a própria marca | Pode: com a declaração de que a marca é dela (pacote Empresa) |
| Papai Noel, Rei Mago, Cupido, bruxa, pirata | Pode: figuras tradicionais, desenhadas pelo estúdio |

- **Avisar antes da compra**, na landing page e no formulário: "Usamos fantasias, personagens e músicas originais. Marcas, personagens conhecidos e times são trocados por versões nossas."
- **Nos anúncios e legendas, nunca o nome do herói ou da marca.** "Super-heróis" pode; o nome de um herói conhecido, não.
- **Conferência por pessoa** na etapa dos quadros parados: é o último ponto barato para trocar um emblema.

### 7.4 Licenças dos modelos (bloqueia a venda)

> **Veredito (S1, lido em 2026-12-18): o caminho do Dança pode ser vendido com condições.** Nenhuma peça saiu "não pode" e nenhuma ficou "não lida". Condições: (1) manter o aviso de IA e a marca d'água/metadados do LTX; (2) só vender enquanto a empresa e as afiliadas faturarem menos de US$ 5 milhões por ano (o FLUX é o limite mais baixo); (3) nada de pessoa imitada sem consentimento (já cobrido pelas regras N4); (4) efeitos do Stable Audio só depois de o dono registrar o uso comercial na Stability; (5) **o uso comercial pela assinatura pessoal do Claude é incerto** (última linha da tabela). Três pontos esperam o dono (coluna "Estado").
>
> É leitura do texto das licenças feita por sessão de IA, **não parecer jurídico**. Os textos que abrem só com login no Hugging Face não foram lidos: estão marcados "espera o dono".

| Peça | Licença (link, lida em 2026-12-18) | Venda dos vídeos | Condições | Estado |
|---|---|---|---|---|
| Vídeo, LTX-2.5 | LTX-2.x Community License, de 11/08/2026, emendada em 11/11/2026 ([texto](https://github.com/Lightricks/LTX-2/blob/main/LICENSE-2_x)). O `LICENSE` da raiz do GitHub é Apache 2.0, mas vale só para o código | **Pode com condição** | Grátis abaixo de US$ 10 mi de faturamento anual (empresa + afiliadas somadas). A Lightricks não reivindica o vídeo gerado (seção 5). Obriga a avisar que é gerado por IA e a **não remover marca d'água, metadados nem divulgação de procedência** (seção 6, Anexo A item 19). Proíbe imitar pessoa sem consentimento (item 7), difamar, treinar modelo concorrente. Sem registro, sem crédito obrigatório no vídeo. Lei de Nova York, arbitragem ICC | O texto de aceite no Hugging Face ([Lightricks/LTX-2.5](https://huggingface.co/Lightricks/LTX-2.5)) fica atrás de login: **espera o dono** (passo 1 abaixo). O texto vinculante, no GitHub, foi lido |
| Codificador de texto do LTX (Gemma 4, `gemma4-12b-with-proj-ltx-2.5-comfy-int8-convrot`) | Gemma 4 sob Apache 2.0 ([texto](https://gemma.ai/resources/apache-2/)); os "Gemma Terms of Use" antigos, de 01/04/2026, remetem o Gemma 4 a essa licença ([termos](https://gemma.ai/resources/terms/)) | **Pode** (leitura nossa) | Apache 2.0 não limita o vídeo gerado. A página não diz expressamente o que vale para o derivado da Lightricks; o arquivo do codificador respondeu 401 sem login. Na dúvida valem os usos proibidos do próprio LTX | Arquivo do codificador: **espera o dono** (mesmo login do passo 1) |
| Imagem, FLUX.3 Klein (`flux3-image-klein-int8-convrot`) | FLUX Kommunity License v1.0 ([cartão](https://huggingface.co/black-forest-labs/flux-3-image-klein), [LICENSE.md](https://huggingface.co/black-forest-labs/flux-3-image-klein/blob/main/LICENSE.md), [licenciamento](https://bfl.ai/licensing)). Não é Apache; a divisão "4B livre, 9B não" não existe no Klein 3 (a leitura diz ~5,6 B; o 4B do cartão é o codificador Qwen3-VL) | **Pode com condição** | Só "Qualifying User": receita bruta anualizada abaixo de **US$ 5 mi** (seção 1.e). A BFL não reivindica o resultado (2.d). Manter filtros ou revisar a saída e avisar que é IA (2.e). Proíbe biometria, conteúdo íntimo não consentido, usar o resultado para treinar modelo parecido (4.b). **Não oferecer o FLUX como serviço de API a terceiros** (FAQ de bfl.ai/licensing). O plano pago "Builder" da BFL diz "não é para uso com clientes"; só se vale para o Professional, que não foi lido | Cartão e LICENSE.md abriram sem login; a página dos pesos pede login. Ainda assim, passo 1 abaixo para o dono confirmar o aceite |
| Música, ACE-Step 1.5 XL turbo | **MIT** ([LICENSE](https://github.com/ACE-Step/ACE-Step-1.5/blob/main/LICENSE), [cartão](https://huggingface.co/ACE-Step/acestep-v15-xl-turbo)) | **Pode** | O cartão diz "música gerada pode ser usada comercialmente" (afirmação dos autores, não cláusula). Os autores pedem conferir semelhança com músicas existentes e avisar que houve IA | Lida |
| Codificadores do ACE-Step (Qwen3 0.6B e 4B) | Apache 2.0 pelo cartão ([0.6B](https://huggingface.co/Qwen/Qwen3-0.6B), [4B](https://huggingface.co/Qwen/Qwen3-4B)) | **Pode** | Sem limite de uso nem de saída. Não se conferiu se os arquivos `qwen_*_ace15` vêm exatamente desses repositórios | Lida; ressalva anotada |
| Ampliação, SeedVR2 3B | **Apache 2.0** ([cartão](https://huggingface.co/ByteDance-Seed/SeedVR2-3B), [LICENSE](https://github.com/ByteDance-Seed/SeedVR/blob/main/LICENSE)) | **Pode** | Sem restrição sobre a saída; o cartão chama os modelos de protótipo (risco de nitidez excessiva, não de licença) | Lida |
| Suavização, RIFE 4.26 | **MIT** ([código](https://raw.githubusercontent.com/hzwer/Practical-RIFE/main/LICENSE), [README dos pesos](https://github.com/hzwer/Practical-RIFE)); a cópia da Comfy-Org marca "mit-and-apache-2.0" ([HF](https://huggingface.co/Comfy-Org/Frame-Interpolation)) | **Pode** | O README diz que os pesos 4.14 a 4.26 estão sob a mesma MIT. A licença dos dados de treino não é declarada (não verificada) | Lida; confirmação anterior ("inferência") agora é fato |
| Conferência, Qwen3-VL 4B | **Apache 2.0** ([cartão](https://huggingface.co/Qwen/Qwen3-VL-4B-Instruct), [LICENSE](https://github.com/QwenLM/Qwen3-VL/blob/main/LICENSE)) | **Pode** | Só confere imagens internamente; nada dele entra no vídeo | Lida |
| Efeitos, Stable Audio 3 Medium (só se algum efeito entrar no Dança) | Stability AI Community License, de 05/07/2024 ([LICENSE.md](https://huggingface.co/stabilityai/stable-audio-3-medium/blob/main/LICENSE.md), [acordo](https://stability.ai/community-license-agreement)); [política de uso](https://stability.ai/use-policy) de 30/09/2026 | **Pode com condição** | Grátis abaixo de US$ 1 mi de receita anual; vender vídeos é "uso comercial" e **exige registro** (passo 2 abaixo). O dono é você ("to the extent permitted"). Não usar para treinar outro modelo. A atribuição "Powered by Stability AI" é para quem distribui o modelo, não para o vídeo (leitura nossa). Traz o T5Gemma sob os termos do Gemma (sem limite comercial; política de uso proíbe imitar pessoa para enganar) | **Espera o dono:** registro. Enquanto não houver, o Dança sai **sem** efeitos do Stable Audio. A página [stability.ai/license](https://stability.ai/license), que o cartão cita para uso comercial, não foi lida |
| Fonte das legendas, Segoe UI Black (`seguibl.ttf`) | Licença de fontes do Windows ([FAQ de redistribuição](https://learn.microsoft.com/en-us/typography/fonts/font-faq)) | **Pode** | Legenda queimada no quadro conta como imagem, **desde que o arquivo da fonte não vá dentro do vídeo** (nada de legenda ASS/MP4 com fonte embutida) e o `.ttf` não seja copiado para o repositório nem para o cliente. O EULA do Windows em si não foi lido | Lida; a FAQ, não o EULA |
| Claude (assinatura Pro/Max pessoal) no serviço | [Termos de consumo](https://www.anthropic.com/legal/consumer-terms) (efetivos 08/10/2025), [Termos comerciais](https://www.anthropic.com/legal/commercial-terms) (17/06/2025), [Política de Uso](https://www.anthropic.com/legal/aup) (08/12/2026), [Claude Code: legal](https://code.claude.com/docs/en/legal-and-compliance) | **Incerto** | Ver as duas linhas abaixo | Decisão do dono |

**Claude num serviço a clientes, em duas linhas.** (1) Os termos de consumo (Free, Pro, Max) dizem "uso não comercial" (seção 11), proíbem repassar a conta e acesso automatizado fora da API; produzir e vender vídeos com a assinatura pessoal fica numa zona cinzenta e **não** tem a defesa de propriedade intelectual dos termos comerciais. (2) O que os textos preveem para uso de negócio é chave de API (Console) ou plano Team/Enterprise, sob os termos comerciais, onde o cliente é dono da saída; o Claude nunca deve rodar sozinho "em nome" do cliente nem receber os dados dele (a barreira da S3 já cobre isso). O texto da página de ajuda do Pro/Max não foi achado.

**Passos do dono (espera o dono):**
1. Entrar com a sua conta em huggingface.co, abrir <https://huggingface.co/Lightricks/LTX-2.5> e <https://huggingface.co/black-forest-labs/flux-3-image-klein-comfy>, ler e aceitar os termos de cada um (5 minutos). Se já aceitou ao baixar os arquivos, basta confirmar que o aceite aparece como concedido; a sessão então lê o texto de aceite e fecha as duas linhas.
2. Só se algum efeito do Stable Audio entrar no vídeo: registrar o uso comercial em <https://stability.ai/community-license>.
3. Decidir o item do Claude: usar o plano atual (risco de zona cinzenta, sem custo) ou uma chave de API/plano Team (custa). Isto é decisão de dinheiro e vira ficha se for adotada.

**Troca, caso algo vire "não pode".** Hoje nada é "não pode". Se os dois limites de faturamento (FLUX US$ 5 mi, LTX US$ 10 mi) fossem ultrapassados, ou se o aceite no Hugging Face revelar condição pior, a troca do FLUX seria Qwen-Image-Edit (Apache 2.0): download de ~20 GB em bf16 (estimativa, **não verificada**), mais um dia para baixar, refazer o fluxo e conferir se os rostos continuam parecidos; o LTX não tem substituto Apache já instalado (o Wan 2.1 14B, Apache 2.0, é a alternativa citada em `decisoes.md`, bem mais lenta na placa AMD). Registro: [decisoes.md](decisoes.md).

A trilha, a ampliação, a suavização, a conferência e a fonte não bloqueiam. A tarefa E2 passa a cobrir só o que fugir do Dança.

---

## 8. Ferramentas candidatas e custos (nada foi contratado)

| Para quê | Recomendação | Custo | Observação |
|---|---|---|---|
| Landing page | Página estática própria, publicada no Cloudflare Pages | grátis; domínio ~15 a 20 € por ano | GitHub Pages e Vercel grátis **proíbem uso comercial**; no Cloudflare Pages falta confirmar nos termos antes de criar a conta. Sem código: Carrd Pro Standard, 19 USD por ano |
| Pagamento | Stripe (links de pagamento com limite de vagas e caixa de termos); em Portugal, somar IfthenPay ou Eupago (ficha F2) | taxas por venda, sem mensalidade | Reembolso não devolve a taxa |
| Agenda | Própria (`src/agenda.ts`); nos pilotos, limite do link do Stripe ou Tally | grátis | Ferramentas de marcação vendem hora de reunião, não capacidade |
| Fotos e entrega | Armazenamento com região UE e link assinado (Cloudflare R2) | grátis até 10 GB | Link vale no máximo 7 dias: a validade de 14 dias do plano comercial passa a **7 dias, renovável a pedido** |
| Conversa | WhatsApp Business (aplicativo) | grátis | A versão com API cobra por mensagem; só com volume |
| Página do pedido | Estática, gerada no PC e publicada para fora | grátis | Sem túnel para dentro do PC |

Todas exigem conta criada pelo dono. Nenhuma sessão cria conta, assina ou paga.

---

## 9. Riscos e o que ainda não sabemos

| Risco ou lacuna | Efeito | Como reduzir |
|---|---|---|
| Não sabemos o aproveitamento real da placa nem as horas do dono | A capacidade pode ser menor que 25 pontos por semana | Medir 14 dias (E1) antes de abrir a agenda ao público |
| Tempos por vídeo são soma de peças, não um vídeo inteiro | Erro de 30 a 50 % para mais é possível | A8 e venda 1 dão o primeiro número real; o piloto (E9) dá mais 3 |
| Fala acerta 2 em 3, medido numa frase só | Mais tentativas, mais horas | Vender primeiro o que não tem fala (Dança) ou tem pouca |
| Olhar de rosto e boca depende de sessão aberta | Sem pessoa ou sessão, não sai vídeo com fala | Noite gera, manhã confere; não prometer prazo contando com a noite |
| Semelhança do rosto de pessoa real ainda não foi aprovada (entrega B2) | O produto central pode não convencer | Etapa dos quadros com devolução total; não anunciar antes da B2 |
| Dono doente, em viagem ou PC quebrado | Todos os prazos caem | Agenda com botão "pausar vendas"; devolução total; não aceitar mais de 2 semanas de fila |
| Semana de pico (Natal, Dia das Mães) | Pedidos de sobra e atraso em cadeia | Encerrar a agenda da data com antecedência (2.5) |
| Uma pessoa retira a autorização no meio | Vídeo refeito ou cancelado | Autorização individual antes de gerar; sinal devolvido |
| Cliente publica sem o aviso de IA | Perda de alcance, queixa | Selo dentro do vídeo; termo de serviço |
| Conta de anúncios bloqueada por conteúdo de IA com pessoas | Sem tráfego pago | Demonstrações só com personagens inventados ou clientes com autorização de divulgação; rótulo de IA sempre |
| A conferência de rostos por sessão do Claude manda recortes de rosto para fora do PC e depende do limite da assinatura | Contradiz a promessa de privacidade; pode parar a produção | Olho do dono como padrão; ficha F19 |
| Venda 1 foi feita com a D2 em vigor | Se foi cobrada, contraria a decisão registrada | O dono confirma se cobrou e a ficha F1 é respondida |

---

## 10. Fontes (consultadas em 2026-12-18)

Medições do projeto: `docs/viabilidade.md`, `docs/testes-qualidade.md`, `docs/plano.md` (A4, A6, A7a), `docs/audio.md`, `docs/fila.md`, `docs/porteiro.md`, `docs/decisoes.md` (D2, D6, D9).

1. Instagram tira das recomendações o conteúdo realista de IA sem rótulo: https://techcrunch.com/2026/12/02/instagram-cracks-down-on-undisclosed-realistic-ai-generated-content/ (imprensa; o comunicado da Meta não foi lido).
2. Meta, transparência de IA em anúncios: https://about.fb.com/news/2025/02/gen-ai-transparency-metas-ads-products/
3. Meta, políticas de anúncios (atributos pessoais, propriedade intelectual, landing page que não funciona): https://transparency.meta.com/policies/ad-standards/objectionable-content/personal-attributes ; https://transparency.meta.com/policies/ad-standards/intellectual-property-infringement/copyright-and-trademarks ; https://transparency.meta.com/policies/ad-standards/product-format-specific-policies/non-functional-landing-page/
4. Instagram, biblioteca de músicas e uso comercial: https://help.instagram.com/ipad-app/402084904469945
5. Meta Pixel e consentimento: https://developers.facebook.com/docs/meta-pixel/implementation/gdpr
6. Beneficiário e pagador em anúncios na UE: https://developers.facebook.com/blog/post/2023/05/16/new-marketing-mpa-api-requirements-for-facebook-and-instagram-ads-targeting-eu/
7. AI Act, art. 50, código de práticas e adiamento parcial: https://www.freshfields.com/en/our-thinking/blogs/technology-quotient/eu-ai-act-unpacked-33-the-final-code-of-practice-on-transparency-of-ai-generate-102n4yx ; https://lewissilkin.com/insights/2026/07/09/council-of-the-eu-gives-ai-omnibus-final-green-light-102nbb1
8. Custos de anúncios no Brasil (blog de agência, sem metodologia): https://trafius.com.br/blog/cpm-medio-facebook-ads-brasil-2026 ; https://trafius.com.br/blog/orcamento-minimo-diario-meta-ads-brasil-2026
9. Stripe: links de pagamento (limite de sessões, termos, campos): https://docs.stripe.com/api/payment-link/create ; reserva e captura: https://docs.stripe.com/payments/place-a-hold-on-a-payment-method ; reembolsos: https://docs.stripe.com/refunds ; preços em Portugal: https://stripe.com/pt/pricing ; https://stripe.com/pt-pt/pricing/local-payment-methods ; MB WAY, Multibanco e Pix: https://docs.stripe.com/payments/mb-way ; https://docs.stripe.com/payments/multibanco ; https://docs.stripe.com/payments/pix
10. Agendas: https://cal.com/pricing ; https://calendly.com/pricing ; https://tidycal.com/pricing ; https://tally.so/pricing
11. Hospedagem: https://developers.cloudflare.com/pages/platform/limits ; https://vercel.com/legal/terms ; https://carrd.com/pro ; domínio .pt: https://www.ovhcloud.com/pt/domains/tld/pt
12. Cloudflare R2 (preço, região UE, links assinados): https://developers.cloudflare.com/r2/pricing ; https://developers.cloudflare.com/r2/reference/data-location ; https://developers.cloudflare.com/r2/api/s3/presigned-urls
13. Prazos e dinheiro em serviços parecidos: https://www.cameo.com/refunds ; https://help.fiverr.com/hc/en-us/articles/360010639617
14. WhatsApp, preços da plataforma: https://developers.facebook.com/docs/whatsapp/pricing
15. Brasil, informações obrigatórias em site de venda (Decreto 7.962/2013; aplicação a vendedor estrangeiro não confirmada): https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d7962.htm
