# Plano do estúdio de vídeos curtos

Base: [viabilidade.md](viabilidade.md). Decisões: [decisoes.md](decisoes.md). Lições de qualidade: [testes-qualidade.md](testes-qualidade.md).

Rumo (D5, 2026-12-17): estúdio local de vídeos curtos com qualidade profissional, personalização e baixo custo. Exemplos do usuário: Papai Noel visita a ceia, todos ficam pasmos, ele tira a máscara e é o tio Carlos desejando feliz Natal; amigos da faculdade dançando a partir de uma foto; vídeo institucional de empresa. Quatro fases: **A** provar a qualidade; **B** pessoas reais com consentimento; **C** institucional; **D** produto.

## 1. Painel

**Atualização de 2026-12-18 (Sala do Filme, primeira versão).** O cliente abre um link privado no celular e vai da história à entrega: conta, autoriza, manda fotos, escolhe por letra, toca no que incomoda, vê a prévia e o filme. O estúdio libera tudo por um painel, e nada passa sem laudo. Roda só neste PC, com um pedido fictício; nada foi gerado, pago nem publicado. Como abrir, regras e o que falta: `docs/fabrica.md`, parte 8. **Próxima entrega do site:** ligar a geração paga e a montagem ao pedido. **Esperam o dono:** quando o cliente paga (3.7) e onde hospedar.

**Atualização de 2026-12-18 (fábrica, fase 1 pronta).** O filme agora tem duas camadas: o modelo do estúdio, feito uma vez, e o pedido do cliente, que só gera os planos em que ele aparece. O filme de Natal v3b foi montado de novo a partir de dados e saiu idêntico ao entregue; com outro nome no cartão, só o cartão mudou. A trava do auditor está ligada. Nada foi pago. Regras, prova, conta e o que falta: `docs/fabrica.md`, parte 7. **Próxima entrega do site:** fase 2, a Sala do Filme com link privado.

**Atualização de 2026-12-18 (auditor integral pronto).** Três portas antes do vídeo (roteiro, storyboard, leitura da IA), com rostos cobertos: `docs/fabrica.md`, parte 6. Na prova às cegas, pegou 9 de 9 erros conhecidos da dança e 9 de 10 do Natal. **Falta:** ligar a trava em `scripts/video-pago.ts` (lugar exato na 6.2), auditar a versão nova do storyboard da dança antes de mostrá-la, e o dono dizer se o custo do auditor (cerca de 2,60 US$ por filme de 45 s) entra no preço.

**Atualização de 2026-12-18 (vídeo-prova, versão 3: conserto pronto, esperando o dono).** Filme de 40 s com 14 cortes limpos: `cenas/prova/para-ver/video-prova-v3b-celular.mp4` e `video-prova-v3b-1080x1920.mp4` (fora do Git; a 3b é a 3 sem os efeitos que soavam como corneta). Custou 5,30 US$ dos 7,00 liberados. O que foi resolvido e o que ficou, com o segundo exato, está em `projetos/natal/resultado-v3.md`. Próximo passo: o dono ver o filme, com som.

**Substituída.** **Atualização de 2026-12-18 (vídeo-prova: filme completo de 45 s, esperando o dono).** O plano-sequência inteiro está montado, com voz, música, efeitos, legendas e cartão: `cenas/prova/para-ver/video-prova-v2-celular.mp4` e `video-prova-v2-1080x1920.mp4` (fora do Git). Gasto: 26,58 de 28,09 US$. Refazer para outro cliente: cerca de 10 US$ se nada repetir, até 14 com repetições. **Falta:** o dono ver o filme, julgar a semelhança do cliente 1 e dizer se aprova. Nada mais está liberado para gerar. Detalhes em `projetos/natal/prova-quadros.md`, décima rodada.

**Substituída (2026-12-18, primeira versão do vídeo-prova).** Os 20 planos estão prontos, com voz, música original, efeitos, legendas e cartão. Falta dele: ver `cenas/prova/para-ver/video-prova-v1-celular.mp4` (fora do Git) e dizer o que mudar. Gasto da produção: 13,92 de 21 US$. **Depois do ok:** versão em inglês (refazer os planos 5, 8, 11, 13 e 16) e o que ele pedir. Método, custos e origem do som em `projetos/natal/prova-quadros.md`; montagem em `scripts/montagem-prova.ts`.

**Atualização de 2026-12-18 (venda adaptada ao Brasil e aos Estados Unidos).** A página principal passou a ser a pt-BR (`venda/natal/landing/index.html`) e há uma en-US (`en.html`); a versão de Portugal está guardada em `venda/natal/guardado-pt-PT/`, fora do que se publica. Oferta, funil, anúncios, condições, aviso, autorização e mensagens foram refeitos nas duas línguas, com a regra da voz (pessoa real não fala); o gerador recusa promessa contrária. A pesquisa de recebimento, impostos, leis e preços está em `venda/natal/combos/06-vender-brasil-eua.md`. **Uma ficha espera o dono: BR1, preços em reais e em dólares e a data-alvo** (recomendação: não vender neste Natal; opção D, 5 pedidos de conhecidos no Brasil para medir o custo e preço público confirmado em abril, para o Dia das Mães, 9/5/2027). Nada foi publicado, enviado nem gasto. **Próximos passos da venda:** resposta à BR1; mensagem ao contabilista (`venda/natal/saida/11-contabilista.md`); vídeo de prova de ponta a ponta, com valor definido pelo dono.

**Atualização de 2026-12-18 (noite): marketing refeito para a rota de mercado.** O posicionamento é "customização total e simplificada" (`venda/natal/combos/00-posicionamento.md`). Oferta, funil, landing (pt-PT e pt-BR) e kit foram reescritos; os 3 níveis e os preços não mudaram. **Ficha M2 respondida pelo dono (2026-12-18):** o cliente confirma no pedido que tem autorização de cada pessoa para as imagens irem a serviços externos de IA; o serviço escolhe-se pela qualidade; os textos dizem claramente que as fotos vão para fora e não prometem o que os serviços não garantem; com o mesmo modelo, usa-se a fal.ai (escolha técnica). **Uma ficha espera o dono em `docs/decisoes.md`:** M1, quantas vagas e que prazo agora que o limite é o tempo dele (ficam 5 vagas e 72 horas se não responder). Custo do Simples estimado em 12 a 27 dólares, ainda não medido (`projetos/natal/roteiro-v2.md`, seção 10).

**Atualização de 2026-12-18 (tarde): Sprint de Natal, versão 2, "vídeo-modelo × nível".** O dono corrigiu o rumo e respondeu às fichas C1 a C6 (`docs/decisoes.md`): o produto de Natal é o vídeo do Pai Natal (Portugal, pt-PT) e do Papai Noel (Brasil, pt-BR), vendido ao público em 3 níveis (Simples, Moderado, Avançado "Freedom"), sempre com a supervisão dele, pagamento pela Stripe depois da prévia, pedidos até 23 ou 24 e entrega em até 72 horas depois da aprovação total. **A ordem é: primeiro provar que os vídeos-modelo ficam bons para vender; só depois landing page, Instagram e anúncio.** O plano está na seção 5, "Sprint de Natal, versão 2"; onde ele e o texto abaixo divergirem, vale a versão 2. **Preços aprovados em 2026-12-18 (ficha C2b, opção A): Simples 69 €, Moderado 99 €, Freedom 149 €, rosto a mais +15 €, 5 vagas.** **Pendente do dono:** ver e aprovar cada vídeo-modelo, e a lista "o que só o dono faz" da versão 2.

**Foco desde 2026-12-18: Sprint de Natal.** O dono decidiu que os vídeos personalizados vendidos são o produto principal e que a meta é faturar ainda neste Natal. O PC e o trabalho dele ficam nesse foco; a A8 (vídeo de Natal de demonstração) e o resto das fases A a E ficam em pausa, salvo o que o Sprint puxa. O plano dia a dia está na seção 5, "Sprint de Natal".

**Onde estamos:**
- A primeira encomenda (6 pessoas dançando, de um amigo do dono) está sendo terminada noutra sessão. É a única prova de qualidade do Dança e a primeira medida de tempo de um vídeo inteiro.
- **As 5 decisões do dono foram respondidas em 2026-12-18, todas na opção recomendada** (fichas N1 a N5, em `docs/decisoes.md`): cobrar já, com os dois portões; faturar pela empresa que ele já tem (sócio único, IVA de 23 %); só o Dança a 69 €, com 2 vagas firmes e 2 condicionais até 23/12; regras para fotos de pessoas reais; sem marca nova, por mensagem direta. **Três perguntas continuam abertas:** se a primeira encomenda é cobrada; se ele pede às 6 pessoas dela a autorização para mostrar o vídeo em privado; se a empresa tem livro de reclamações eletrônico.
- **Portão de sábado, 19, às 20h:** a oferta só sai com a primeira encomenda pronta, cronometrada e aprovada como prova de qualidade, as licenças lidas (S1) e a pasta de clientes protegida (S3). Se falhar, o Natal vira vídeos grátis para conhecidos.
- **Próximas entregas:** S1 (licenças) pode ser aberta já (a S2, kit de venda em `venda/natal/`, está pronta para o dono ler); a S3 (produção repetível do Dança) abre quando a primeira encomenda liberar a placa.

**O que só o dono faz hoje:** assistir à primeira encomenda; responder às três perguntas abertas; mandar a mensagem ao contabilista da empresa (ele espera resposta no mesmo dia, mas é perto do Natal: se demorar, a cobrança espera); entrar no Hugging Face para a S1 ler as licenças.

**Fica para janeiro:** advogado, objeto social da empresa, nome e site, meios de pagamento automáticos, agenda e página do pedido, anúncio, menores, vídeos com fala, produção na nuvem (lista na seção do Sprint).

**Estado anterior, da fase A (em pausa):** A6 e A7a já foram abertas em outras sessões. A4 fechada em 2026-12-17 com regra nova (D9): **o 3 de 3 com fala não foi atingido** (melhor: 2 de 3, com ressalvas); cada fala usa até 3 seeds, parando na primeira aprovada, e vai à revisão humana se as 3 falharem. A tomada calada passou em 3 de 3. A5, revelação da máscara, feita em 2026-12-17 com corte seco (resultado na seção da entrega). A1, A2 e A3 feitas em 2026-12-17: roteiro em `projetos/natal/roteiro.md` (8 tomadas, 28 s), quadros t2i em `projetos/natal/quadros/` e os quadros finais com personagens iguais em `projetos/natal/quadros/a3/` (tabela na seção 8 do roteiro). As entregas A4 a A6 não precisam baixar nada. **D6 respondida** (2026-12-17, opção A): RIFE e SeedVR2 já baixados para a A7. Nenhuma ficha aberta. Infraestrutura pronta: `/meme` (1.3), fila SQLite (2.1, `npm test` com 50 testes) e os testes de qualidade TQ1 a TQ4B.

**Novo foco (usuário, 2026-12-17):** vídeo realista. A linha do personagem bonequinho (Pipo) e da deriva do laço foi abandonada a pedido do usuário. Análise do vídeo de referência e teste mínimo proposto em `docs/referencia-realista.md`. D8 encerrada: no teste de 2026-12-17 o LTX-2.5 gerou 4 clipes de 4 s com fala em pt-BR, rosto estável e boca no tempo da voz, e o usuário ouviu e aprovou ("Sim, serve"). A fala sai do próprio LTX-2.5, sem download; a opção B (Chatterbox + InfiniteTalk) fica dispensada por ora (seção 5 de `docs/referencia-realista.md`).

**Descoberta do replano:** o fluxo `workflows/ltx_i2v.json` já usa dois estágios (meia resolução, ampliador latente x2, segundo amostrador). A deriva do TQ4B aconteceu com isso ligado; na A4 vale para tomadas realistas (resolução maior, movimento lento, tomadas curtas). O DFR com IC-LoRA fica como plano B.

**Venda e operação (2026-12-18; substituído no mesmo dia pelo Sprint de Natal):** a fase E (E1 a E13, depois da A8) transforma a estratégia de `docs/comercial.md` e `docs/operacao.md` em entregas. Ela não usa a placa antes da A8. Há 19 fichas do dono sem resposta em `docs/decisoes.md` (F1 a F19); a primeira, quando começar a cobrar, destrava as outras.

**Aceites antigos ainda pendentes (usuário):**
- aprovar o servidor comfy-mcp no Claude Code (1.1);
- assistir aos clipes da 1.2;
- assistir a `prontos/2026-12-17-zinco-delivery.mp4` (1.3).

| Entrega | O que o usuário ganha | Depende de | Decisão | Modelo da sessão | Estado |
|---|---|---|---|---|---|
| **S1** | Saber se o que entra no vídeo pode ser vendido (licenças) | — | dono: login no Hugging Face | Sonnet | **feita, sex 18**: veredito "pode com condições" em [operacao.md 7.4](operacao.md); falta o dono aceitar os termos do LTX-2.5 e do FLUX no Hugging Face e decidir o uso do Claude |
| **S2** | Textos prontos: oferta, condições, autorização, mensagem ao contabilista | — | N1 a N5 (escreve com as recomendações) | Sonnet | **feita (2026-12-18), à espera do ok do dono**; kit em `venda/natal/`; não usa a placa |
| **S3** | O Dança sai por um comando, com prévia, pasta de clientes protegida e um exemplo para mostrar | primeira encomenda terminada | N4; dono aprova a regra de permissões | Opus | **a fazer, sex 18 e sáb 19 até 20h** |
| **S4** | Pedidos pagos produzidos e entregues até 23/12 | portão de sábado; N1 a N4 | dono em cada pedido | Opus | a fazer, dom 20 a qua 23 |
| **S5** | Balanço: tempos reais, o que quebrou, fichas de janeiro, lista de exclusão das fotos | S4 | — | Sonnet | a fazer, 26 a 30 |
| A1 | Roteiro e cenas do vídeo de Natal | — | — | Opus | feita (2026-12-17); usuário lê o roteiro, sem bloquear |
| A2 | Quadros-chave de cada cena | A1 | — | Sonnet | feita (2026-12-17); usuário olha as imagens, sem bloquear |
| A3 | Personagens iguais em todas as cenas | A2 | — | Opus | feita (2026-12-17); usuário olha `quadros/a3/folha-a3.jpg`, sem bloquear |
| A4 | Tomada realista estável, com fala | A3 | D9 (encerrada) | Opus | fechada com regra nova (2026-12-17); **3 de 3 com fala não atingido** (2 de 3); calada 3 de 3 |
| A5 | Revelação da máscara (primeiro e último quadro) | A3 | — | Opus | feita (2026-12-17), pela alternativa do corte seco; trecho antes do corte refeito no mesmo dia; usuário assiste a `cenas/a5/corte_7201_6401b.mp4`, sem bloquear |
| A6 | Conferência automática dos quadros | A4 | — | Sonnet | **parcial** (2026-12-17): pega legenda e parte das mudanças de objeto; **rosto e boca não**, precisam de outro revisor |
| I1 | Porteiro automático (antiga 2.3) | 2.1 | aceite: ver os dois sinais em renders reais do youtubeGen | Opus | feita, aceite pendente (2026-12-17) |
| A7 | Acabamento: ampliar, suavizar, voz, música, efeitos, legenda, cor | A4 | D6; D7 para a voz Chatterbox | Sonnet (A7a, A7c, A7d), Opus (A7b) | a fazer (A7a, A7c e A7d feitas; falta A7b, a voz) |
| A8 | Vídeo de Natal completo, 20–30 s | A5, A6, A7, I1 | **aceite da fase: o usuário diria que pagaria** | Opus | **em pausa** (2026-12-18: foco no Sprint de Natal) |
| B1 | Registro de consentimento (antiga 2.2) | 2.1 | revisar o rascunho do termo (não bloqueia) | Sonnet | feita (2026-12-17) |
| B2 | Rosto real nos quadros-chave (antiga 3.1) | A8, B1 | aprovar a semelhança | Opus | a fazer |
| B3 | Voz clonada com autorização | B1, A7b | D7 | Opus | a fazer |
| B4 | Dança a partir de foto | B1 | ficha de download (Wan Animate 2 ou SCAIL-2) | Opus | a fazer |
| I2 | Geração que cede o PC (antiga 2.4) | I1 | — | Opus | a fazer |
| I3 | Noite automática (antiga 2.5) | I2 | D1 | Sonnet | a fazer |
| C1 | Vídeo institucional piloto | A8 | — | Opus | a fazer |
| D.1 | Modelos de pedido (templates) | A8, C1 | — | Sonnet | a fazer |
| D.2 | Fluxo do pedido à entrega, painel local | D.1, B1 | — | Opus | a fazer |
| D.3 | Preço e venda | D.2 | rever a D2 numa ficha; licenças lidas | Opus | a fazer |
| E1 | Capacidade real do PC, medida | A8 (a contagem de horas livres começa já) | — | Sonnet | a fazer |
| E2 | Tabela de licenças: o que pode ser vendido | — | usuário: registro na Stability e acesso ao FLUX | Sonnet | a fazer; não usa a placa |
| E2b | Papéis de privacidade: política, aviso a cada pessoa, contrato com o armazenamento | — | F9, F17, F19 | Sonnet | a fazer; não usa a placa |
| E3 | Prévia barata com marca d'água, antes da ampliação | A7d | — | Sonnet | a fazer; não usa a placa |
| E4 | Pedido com etapas e aprovações no sistema | 2.1, B1 | — | Opus | a fazer; não usa a placa |
| E5 | Agenda: vagas por semana e data prometida | E4 (ajusta com a E1) | F13 | Opus | a fazer; não usa a placa |
| E6 | Fotos e autorizações de cada pessoa, exclusão em 30 dias, entrega por link | E4, B1, E2b | F16, F17, F19 | Opus | a fazer; não usa a placa |
| E7 | Página do pedido para o cliente acompanhar e aprovar | E4, E5, E6 | F15, F17 | Opus | a fazer; não usa a placa |
| E8 | Nome, identidade e kit de provas | A8 (a lista de nomes não espera) | F18; usuário pede as autorizações de divulgação | Sonnet | a fazer |
| E9 | Piloto: 3 pedidos de conhecidos, do pedido à exclusão das fotos | E3 a E7, B2 e B4 | F1 (cobrar ou não) | Opus | a fazer |
| E10 | Landing page com vagas e compra | E5, E8 | F1, F2, F9, F11, F14, F17; usuário cria as contas | Sonnet | a fazer; não usa a placa |
| E11 | Conteúdo do Instagram para 4 semanas | E8 | usuário publica | Sonnet | a fazer |
| E12 | Teste de anúncios pagos, 7 dias | E9, E10, E11 | F1, F5, F9; usuário paga | Sonnet | a fazer |
| E13 | Rotina de demanda alta e revisão de preços | E12 ou 10 pedidos | F4 | Sonnet | a fazer |

## 2. Como o sistema vai funcionar

```text
fotos + descrição
   -> autorização das pessoas conferida
   -> roteirista escreve as cenas
   -> fila (pedido > cenas)
   -> PORTEIRO: antes de cada cena
   -> ComfyUI gera 1 cena  <- VIGIA: youtubeGen pediu o PC? cancela e devolve à fila
   -> ffmpeg junta cenas, música e legendas
   -> prontos/
```

- **Serviço local** em TypeScript, como o youtubeGen, com banco SQLite próprio. Ouve só em `127.0.0.1`.
- **MCP e serviço têm papéis diferentes.** O comfy-mcp serve ao uso com o Claude presente. A fila automática fala direto com a API do ComfyUI, porque precisa funcionar sem nenhuma sessão do Claude aberta.
- A partir da 2.4, o `/meme` só coloca pedidos na fila. As ferramentas de geração do MCP ficam bloqueadas no projeto, para ninguém contornar o porteiro.
- **A cena é a unidade de pausa.** Ao ceder o PC perde-se no máximo a cena em andamento.

## 3. Regra de ouro como mecanismo

Uma cena só começa se **todas** as respostas forem "sim":

1. **Pessoas:** toda foto do pedido tem autorização válida? A noite nunca dispensa isto.
2. **Permissão para gerar:** o usuário autorizou este pedido **ou** estamos na janela noturna? A autorização guarda data, pedido e o código da versão do roteiro; mudou o roteiro, precisa autorizar de novo.
3. **youtubeGen livre:** nenhuma das duas travas está em uso, **nada está esperando para renderizar**, e isso vale há pelo menos 10 minutos?
4. **Memória:** há RAM e memória de vídeo livres acima do mínimo medido na 1.2?
5. **ComfyUI:** está respondendo e com a fila vazia, sem geração manual do usuário?
6. **Tempo:** se a permissão vem da noite, a cena termina antes do fim da janela, pelo pior tempo medido?

As perguntas 3 e 4 são refeitas logo depois de enviar a cena, porque um render pode começar nesse intervalo.

**Na dúvida, não gera.** Se o banco do youtubeGen não responder, o porteiro espera e avisa. Banco desligado não é prova de PC livre.

**Dois sinais do youtubeGen**, lidos a cada 2 segundos durante a geração, sem escrever nada:

- **Trabalhando:** as travas, pela consulta abaixo.
- **Querendo trabalhar:** linhas `queued` ou `rendering` em `project_video_exports` e `scene_assembly_renders`, `rendering` ou `checking` em `short_renders`, e Shorts escolhidos ainda sem render, respeitando a janela dele. Este sinal é indispensável: a cena 1 e os Shorts esperam memória sem pegar trava, e um Short à espera pode nem ter linha em `short_renders` (regra em `short-render-store.ts`, função `next`).

**Linhas esquecidas não contam.** Em 2026-12-16 havia uma cena 1 marcada como `rendering` sem atualização desde 2026-12-03 e sem trava. Uma linha só vale como sinal se foi atualizada há pouco; o limite é definido na 2.3 a partir do sinal de vida que o youtubeGen grava. Linha velha é ignorada e aparece no registro.

Essas tabelas pertencem ao youtubeGen e podem mudar. Um teste confere o formato a cada início; se mudou, o porteiro não gera e avisa.

```sql
SELECT count(*) FROM pg_locks
WHERE locktype = 'advisory' AND granted
  AND database = (SELECT oid FROM pg_database WHERE datname = current_database())
  AND ((classid::bigint << 32) | objid::bigint) IN
      (hashtext('render:one-at-a-time')::bigint, hashtext('export:one-at-a-time')::bigint);
```

O endereço do banco é lido na hora do arquivo do youtubeGen, nunca copiado para este repositório, e a conexão é aberta em modo somente leitura.

**Quando o youtubeGen pede o PC:** cancelar a cena, pedir ao ComfyUI que solte os modelos, conferir que a RAM livre passou do mínimo em vigor no youtubeGen (padrão 7 GB, lido do banco dele) e devolver a cena à fila. Se o ComfyUI não obedecer no prazo, encerrar o processo.

**Memória também é solta sem pedido:** quando a fila esvazia, pausa ou a janela termina.

**Sem o usuário presente, só vale o ComfyUI aberto pelo próprio memesGen**, usando a mesma instalação, porque esse pode ser encerrado. Se o ComfyUI Desktop estiver aberto, a fila automática espera: o programa do usuário nunca é fechado.

## 4. Autorização das pessoas e conteúdo

Cada registro guarda: apelido da pessoa, adulto ou menor, responsável (se menor), impressão digital do arquivo da foto, usos permitidos (privado, publicar, comercial), se a foto pode ir a uma IA externa, data, validade e a prova (arquivo assinado ou mensagem).

- Sem registro válido, a foto não entra em pedido nenhum.
- Revogou: pedidos parados, foto e cenas apagadas, vídeos prontos listados para remoção.
- Menor: só com autorização do responsável, concordância do próprio menor e nada que o exponha ou ridicularize.
- Sempre recusado: conteúdo sexual ou humilhante com pessoa real, celebridades e terceiros sem autorização, personagens e marcas de outros.
- Vídeo realista sai com aviso de IA. Fotos, vídeos e autorizações ficam só no PC, fora do Git.

## 5. Entregas

Regras de todas as entregas: uma geração por vez; `scripts/porteiro.ps1` antes de cada geração até a I1 existir; `free_memory` entre gerações; só personagens inventados na fase A; nada pago; custom node ou download só com ficha aprovada. Pasta de trabalho: `projetos/<nome>/`, ignorada pelo Git, exceto o roteiro e as notas em texto.

### Sprint de Natal, versão 2: vídeo-modelo × nível (18 a 27 de dezembro de 2026)

**Substitui o calendário e a oferta do Sprint abaixo** (que vendia só o Dança, a conhecidos, com portão no sábado, 19). O texto antigo fica como histórico; as entregas S1, S2 e S3 já feitas continuam a valer. Decisões do dono de 2026-12-18 (C1 a C6 e "Duas versões", na tabela "Decididas").

**Mudança de 2026-12-18 (decisão do dono, "Produção de vídeo sai do PC local"):** a produção passa a usar serviços de IA de mercado, combinados pelo nosso sistema; o que se vende é **customização total e simplificada** (`venda/natal/combos/00-posicionamento.md`). Por isso, nesta seção: onde se lê "placa" como limite, o limite passou a ser o tempo de supervisão do dono (ficha M1); as fotos de clientes passam a ser enviadas a serviços externos de IA, com a confirmação do cliente de que tem autorização de cada pessoa (ficha M2, respondida). A Etapa 1 abaixo descreve a rota local e fica como histórico; os vídeos-modelo são refeitos na rota nova pela sessão que compara as rotas.

**Objetivo:** provar que um vídeo de Natal personalizado fica bom o bastante para ser vendido e, se ficar, vender os pedidos que o dono consegue acompanhar, dentro da lei.

**A conta que manda (rota nova, estimativa não medida num vídeo inteiro):** um vídeo Simples custa 5 a 20 € de serviços de IA e 1 h 30 a 2 h do dono; continuam publicadas as 5 vagas e as 72 horas aprovadas na ficha C2b, agora por causa do tempo do dono (ficha M1 propõe subir para 8 depois do primeiro pedido cronometrado). *Conta antiga, da rota local: 4 a 5 horas de placa por Simples, cerca de 4 vídeos até dia 24 e 6 até dia 27.* O anúncio aprovado (60 €) só liga com vídeo-modelo aprovado e página publicada. Um segundo PC é hipótese do dono, sem números ainda.

**Etapa 1, viabilidade e vídeos-modelo (usa a placa, uma sessão por vez; é o portão de tudo):**

| Entrega | O que o dono ganha | Depende de | Modelo | Estado |
|---|---|---|---|---|
| **A8** | O vídeo "O Papai Noel da família" (pt-BR) completo, para ver e dizer se pagaria | — | Opus | em curso noutra sessão |
| **V1** | Saber se o gerador fala com sotaque de Portugal (teste de uma fala, 3 tentativas) | placa livre | Opus | em curso com a A8 (`projetos/natal/roteiro-pt.md`, seção 2) |
| **V2** | Saber se um rosto real fica parecido no vídeo, inclusive a falar (é o que o nível Simples vende; antecipa a B2) | placa livre; uma pessoa adulta que autorize o teste | Opus | em curso com a A8 |
| **P1** | O vídeo "O Pai Natal da família" (pt-PT) completo | V1; placa livre | Opus | a fazer; prompt em `projetos/natal/roteiro-pt-venda.md`, seção 5 |
| **P2** | Um exemplo de "trend": "Foto de família ganha vida", com família inventada | P1 ou placa livre | Opus | a fazer se sobrar placa; roteiro em `projetos/natal-foto-viva/roteiro.md` |

**Portão:** o dono vê cada vídeo-modelo e responde "pagaria por isto?". Sem um sim, nada é publicado nem anunciado. Se a V2 falhar, vende-se só o Dança (sem fala) e o Freedom sem falas de pessoas reais. Se a V1 falhar, o dono decide entre voz separada (pede custom node) e versão sem falas.

**Etapa 2, loja (não usa a placa; os textos já existem como rascunho):**

| Entrega | O que o dono ganha | Depende de | Estado |
|---|---|---|---|
| **L1** | Oferta, funil, landing page e passo a passo da Stripe | — | **rascunho refeito em 2026-12-18 para o posicionamento novo**: `venda/natal/combos/` (posicionamento, oferta, funil, privacidade e fornecedores), `venda/natal/landing/` (`index.html` em pt-PT e `br.html` em pt-BR) e o kit `venda/natal/saida/` com a privacidade nova; preços aprovados (C2b) sem mudança |
| **L1b** | Textos de privacidade conforme a resposta do dono à ficha M2: confirmação obrigatória do cliente, fotos em serviços externos de IA ditas às claras, sem promessas sobre os serviços | — | **feito em 2026-12-18**; falta o dono preencher a lista de serviços e países (`fornecedores` em `venda/natal/landing/config.js`) |
| **L2** | Landing page publicada, sem a faixa de rascunho | um vídeo-modelo aprovado; dados da empresa; L1b; o dono publica | a fazer |
| **L3** | Perfil de Instagram com os primeiros Reels | um vídeo-modelo aprovado; o dono cria e publica | a fazer |
| **L4** | Teste de anúncio: 60 € em 3 dias; "converteu" = 6 pedidos pagos | L2 e L3; o dono paga | a fazer |

**Etapa 3, pedidos:** cada pedido segue a S4 (conversa, declaração do cliente, autorização de cada pessoa, prévia, pagamento, entrega em até 72 horas depois da aprovação total). O balanço continua a ser a S5, de 26 a 30.

**Calendário (alvo, não promessa; cada dia de atraso nos modelos tira cerca de 1 vaga antes do Natal):**

| Dia | Placa | Loja | Dono |
|---|---|---|---|
| Sex 18 | A8, V1, V2 | L1 (feito) | respondeu à C2b (opção A); fala com o contabilista; abre a conta Stripe |
| Sáb 19 | fim da A8; P1 se a V1 passar | ajustes da landing com os preços | vê e aprova o Papai Noel; cria Instagram; preenche e publica a landing |
| Dom 20 | P1; primeiros pedidos | L3, L4 ligado se houver modelo aprovado | publica Reels; submete o anúncio |
| Seg 21 e ter 22 | pedidos | medir o anúncio | conversa, autorizações, prévias |
| **Qua 23 (ou qui 24)** | pedidos | **fecho de pedidos**; página passa a "lista de janeiro" | decide o dia do fecho |
| Qui 24 a dom 27 | entrega do que foi aprovado (até 72 h; dia 25 sem entregas) | anúncio desligado | entregas e faturas |
| 26 a 30 | — | S5, balanço | rever o plano do Claude (C6) |

**O que só o dono faz:** ver e aprovar cada vídeo-modelo; confirmar a faturação com o contabilista; abrir a conta Stripe em nome da empresa e criar os 3 links de pagamento (passo a passo no fim da ficha C3 e em `venda/natal/combos/03-funil.md`, seção 3); responder à ficha M1 e preencher a lista dos serviços externos de IA e países que acompanha os textos; livro de reclamações eletrónico; criar o Instagram e a conta de anúncios (limite de 60 €); publicar a landing; em cada pedido, a conversa, a conferência dos rostos e a fatura. Nenhuma sessão cria conta, publica ou gasta.

### Sprint de Natal (18 a 24 de dezembro de 2026)

> **Substituído em 2026-12-18 pela versão 2, acima** (oferta, calendário e portão). Fica como histórico; as entregas S1 a S5 abaixo continuam a ser as referências de como produzir e fechar.

**Objetivo:** receber as primeiras encomendas pagas e entregá-las até quarta, 23 de dezembro, sem quebrar a lei e sem prometer o que um PC não entrega. Decisão do dono de 2026-12-18 (em `docs/decisoes.md`, "Decididas"). O Sprint passa à frente de tudo: a A8 e o resto das fases A a E ficam em pausa, salvo o que o Sprint puxa.

**O Sprint depende de 5 respostas do dono** (fichas N1 a N5, no topo de `docs/decisoes.md`): cobrar já; faturar pela empresa que o dono já tem; o que vender, vagas e prazo; regras para fotos de pessoas; nome e canal. As entregas S1 a S3 preparam tudo sem esperar as respostas; nada é oferecido com preço antes da N1, e nada é cobrado antes da N2.

**O mínimo que se vende** (se o dono aprovar as recomendações):
- um produto só, o **Dança**: 20 a 30 s, vertical, até 6 adultos de uma foto, sem fala, trilha original, roupas de Natal ou fantasias originais; 69 €;
- **2 vagas firmes** com entrega até 23/12 às 22h, e **mais 2 condicionais**, que só abrem no portão de sábado se a primeira encomenda, cronometrada inteira, tiver custado até 5 horas de placa;
- o pedido entra na fila com a foto e a autorização de cada pessoa; a entrada fecha na segunda, 21, às 12h;
- o cliente paga tudo depois de aprovar a prévia, e tem 12 horas para responder a ela;
- **lista de reserva para janeiro**, sem pagamento (no máximo 4 nomes), para quem chegar depois;
- só por mensagem direta do dono a conhecidos e indicações, em Portugal; sem publicação aberta, sem anúncio, sem site, sem marca nova;
- quem fatura é a Lda. do dono; o cliente paga por transferência para a conta da empresa.

**Por que 2 vagas firmes:** nenhum vídeo inteiro foi entregue ainda, e a ampliação de um vídeo de dança nunca foi cronometrada. A estimativa é de 4 h de placa por Dança (6 h se o erro for o máximo de 50 %) e 1h30 a 2h30 de pessoa. O cenário prudente de `docs/operacao.md` (seção 2.3) é cerca de 4 h vendáveis de placa por dia, com alguém presente: um Dança por dia. O que mais atrasa são as 6 autorizações por pedido e as respostas do cliente. Um revisor independente derrubou a primeira versão (4 vagas firmes).

**Regras do Sprint:**
- **Portão de sábado, 19, às 20h.** A oferta só é enviada se, até essa hora: (1) a primeira encomenda estiver pronta com a ampliação final, cronometrada por etapa e aprovada pelo dono como prova de qualidade; (2) a S1 tiver lido as licenças e nada do caminho do Dança estiver como "não pode", "não lida" ou "espera o dono"; (3) a proteção da pasta de clientes (S3) existir. Se falhar, o Natal vira vídeos grátis para conhecidos, e o Sprint mede e corrige. O portão foi das 12h para as 20h depois da revisão: S3 só começa quando a primeira encomenda liberar a placa.
- **Vagas pelo tempo medido:** primeira encomenda até 5 h de placa: 2 firmes e 2 condicionais. De 5 a 8 h: só as 2 firmes. Mais de 8 h: 1 vaga.
- **Faturação:** a fatura de cada venda sai pela empresa em até 5 dias úteis depois da entrega (prazo legal, a confirmar com o contabilista); para uma entrega em 23/12, até cerca de 2 de janeiro. A atividade nova é comunicada às Finanças em até 15 dias (cerca de 5 de janeiro). O aval do contabilista é pedido hoje. Se ele não responder até 30/12, o dono decide com outro contabilista ou emite a fatura com a descrição verdadeira; não se deixa passar o prazo.
- **Pessoas reais:** só adultos; cada pessoa da foto manda a própria autorização por escrito e em áudio; registro no sistema de consentimento antes de gerar; o dono confere os rostos, na prévia e depois da ampliação; a pasta de clientes fica fora do alcance das sessões (ficha N4). **Rosto reprovado na segunda conferência não é entregue**, nem na noite do dia 23: quem decide é o dono, e o cliente é avisado.
- **Nenhuma sessão cria conta, publica, envia mensagem, cobra ou gasta.** O que exige isso para no dono, com o passo exato.
- **Uma geração por vez.** Só uma sessão usa a placa.
- **Sessões em paralelo:** S1 e S2 podem correr juntas. Cada sessão escreve só nos seus arquivos (S1: seção 7.4 de `docs/operacao.md`; S2: `venda/natal/`; S3: código e a seção 2 de `docs/operacao.md`), atualiza só a sua linha do painel e faz `git pull --ff-only` logo antes do commit; se outra sessão publicou no meio, refaz o pull e repete.
- **Prazo que não se cumpre não se cobra:** se um vídeo não sair até 23/12 às 22h, o cliente não pagou nada e escolhe entre desistir ou receber depois com 20 % de desconto (regra de atraso de `docs/operacao.md`).

#### Dia a dia

| Dia | Sessões (sem o dono) | Dono |
|---|---|---|
| **Sex 18** | S1 licenças; S2 kit de venda em texto; S3 começa quando a primeira encomenda liberar a placa | Assistir à primeira encomenda; responder N1 a N5; mandar a mensagem ao contabilista; login no Hugging Face para a S1; mensagem às 6 pessoas da primeira encomenda |
| **Sáb 19** | S3 termina com o pedido de teste, que também é o exemplo para mostrar; **20h: portão** | Decidir no portão; se passar, enviar a oferta por mensagem direta a 10 a 15 conhecidos, à noite ou no domingo de manhã |
| **Dom 20** | S4: pedidos que já estiverem completos | Recolher autorizações; conferir rostos; mostrar a prévia |
| **Seg 21** | S4 produção; **12h: fecha a entrada** | O mais provável é os pedidos ficarem completos só hoje: é o dia mais cheio |
| **Ter 22** | S4 produção; **12h: regra de parada** | Conferir, aprovar prévias, cobrar |
| **Qua 23** | S4 últimas ampliações; último vídeo entregue até 22h | Segunda conferência dos rostos; entregar |
| **Qui 24** | nada agendado: folga para imprevisto | Pedir um depoimento a cada cliente |
| **26 a 30** | S5 balanço do Sprint | Ler o balanço; emitir as faturas que faltarem (limite cerca de 2/01); marcar advogado para janeiro |
| **Até 22 de janeiro** | — | Apagar fotos e derivados de cada pedido na data marcada (lista e comando saem da S5) |

#### Entregas do Sprint

S1 e S2 não precisam do dono para começar e podem ser abertas já. A S3 abre quando a primeira encomenda liberar a placa.

### Entrega S1 — Licenças do que entra num vídeo vendido
**Dia:** sex 18; tem de fechar antes do portão de sábado às 20h. **Modelo:** Sonnet. **Usa a placa:** não. **Exige o usuário:** 5 minutos (entrar no Hugging Face e aceitar os termos do FLUX.3 Klein e do LTX-2.5, para os textos abrirem). É a E2 reduzida ao caminho do Dança.
**Fazer:** ler o texto de cada licença do que a primeira encomenda usou: LTX-2.5 (vídeo), FLUX.3 Klein (edição da imagem), ACE-Step 1.5 XL (música), SeedVR2 e RIFE (ampliar e suavizar), os codificadores de texto (Gemma no LTX, Qwen3 no ACE-Step) e a fonte das legendas. Anotar em `docs/operacao.md`, seção 7.4: pode vender, pode com condição, ou não pode; o link e a data da leitura.
**Aceite:**
- uma linha por peça, nenhuma "não lida"; o que não pôde ser lido por falta de login fica marcado "espera o dono", com o link exato, **e reprova o portão** até ser lido;
- para cada "não pode", a troca proposta entre o que já está instalado ou tem licença Apache 2.0 ou MIT (ex.: Qwen-Image-Edit no lugar do Klein), com o tamanho do download e o que custa em tempo: baixar, refazer o fluxo e testar se os rostos continuam parecidos;
- uma frase de veredito no topo: "o caminho do Dança pode ser vendido", "pode com estas condições" ou "não pode até trocar X";
- as regras de uso da assinatura do Claude num serviço a clientes, em duas linhas;
- é leitura do texto, não parecer jurídico; isso está escrito na tabela.

> **Prompt da sessão S1:** Execute a entrega S1 de docs/plano.md (licenças do que entra num vídeo vendido), modelo Sonnet. Leia antes `.claude/sessao.md`, a seção "Sprint de Natal" do plano e a seção 7.4 de `docs/operacao.md`. Não use a placa nem o ComfyUI; não aceite termos nem crie contas: o que pedir login vira passo exato para o dono. Não mexa em `scripts/` nem em `cenas/`. Sem gastos. Ao terminar: `npm test`, atualize a linha S1 do painel, commit em main e push fast-forward, só de documentação.

### Entrega S2 — Kit de venda em texto
**Dia:** sex 18. **Modelo:** Sonnet. **Usa a placa:** não. **Exige o usuário:** não para escrever; sim para aprovar e enviar. **Decisões:** N1 a N5 (escrever com as recomendações e marcar o que muda se a resposta for outra).
**Fazer**, em `venda/natal/` (texto e HTML de arquivo único, sem dependências):
- a mensagem de oferta para mensagem direta, em pt-PT e em pt-BR (para brasileiros em Portugal), com preço, vagas, data-limite e o que o vídeo não tem (fala, música famosa, marcas, menores);
- a página única "Como funciona e condições": quem vende (nome da empresa, número fiscal, morada e contato, **em branco, a preencher pelo dono fora do repositório**), o que é entregue, preço total com IVA, prazo, pagamento depois da prévia, uma rodada de ajustes, 12 horas para responder à prévia; a frase em que o cliente pede o início imediato e reconhece que perde o direito de desistir em 14 dias quando o vídeo for entregue; o que acontece se o estúdio falhar o prazo; aviso de vídeo feito com IA; o que acontece às fotos; como reclamar (contato, livro de reclamações eletrônico, entidade de resolução de conflitos de consumo);
- uma política de privacidade curta e o aviso que cada pessoa retratada recebe (quem é o responsável, para quê, por quanto tempo, sem IA externa, como retirar, direito de reclamar à CNPD);
- o texto fixo de autorização que cada pessoa da foto envia do próprio celular (imagem; finalidade: vídeo de dança, com ou sem fantasia; uso privado; sem IA externa; validade; como retirar; **que quem encomendou recebe o arquivo e pode compartilhá-lo, e que retirar depois não recolhe o vídeo entregue**), o roteiro do áudio de confirmação (nome, "sou maior de idade e autorizo"), e a versão à parte para "publicar"; tudo a partir do rascunho de `docs/consentimento.md`;
- como guardar a prova (exportar a conversa e o áudio para o registro) e o cuidado com as fotos no celular (envio como documento, download automático e sincronização da galeria desligados, cópia para o PC e exclusão do celular em 24 horas);
- respostas prontas: "quero a música X", "tem criança na foto", "preciso para amanhã", "quanto tempo demora", "posso publicar";
- a mensagem da lista de reserva de janeiro (sem pagamento, sem promessa de data);
- a mensagem para as 6 pessoas da primeira encomenda: que a autorização veio por intermédio do amigo e que agora se pede a de cada uma; que recortes dos rostos foram vistos por um serviço de IA externo, fora do PC, para conferir a qualidade; que as nossas cópias são apagadas, mas o que foi enviado ao serviço segue a retenção dele; e, à parte, o pedido para mostrar o vídeo em privado;
- a lista de conferência de um pedido, da primeira mensagem à exclusão das fotos, com a hora-limite de cada passo;
- a mensagem ao contabilista da empresa (pode faturar já "produção de vídeo personalizado"? regime de IVA; por agora basta acrescentar a atividade secundária de produção de vídeo por declaração de alterações, ficando a alteração do objeto social para janeiro? custo e prazo dela; o seguro da empresa cobre a atividade nova? a fatura da primeira encomenda, se foi paga) e o texto da descrição da fatura.
**Aceite:**
- nenhuma frase promete "as fotos nunca saem do nosso computador", prazo menor que o da ficha N3, ou resultado garantido; nenhum arquivo do repositório traz o nome, o número fiscal ou a morada da empresa ou de pessoas;
- os números (preço, vagas, datas) aparecem iguais em todos os textos;
- uma lista "perguntas para o advogado em janeiro" com o que foi simplificado;
- o dono lê e aprova; nada é enviado por sessão.

> **Prompt da sessão S2:** Execute a entrega S2 de docs/plano.md (kit de venda em texto do Sprint de Natal), modelo Sonnet. Leia antes `.claude/sessao.md`, a seção "Sprint de Natal" do plano, as fichas N1 a N5 no topo de `docs/decisoes.md` (use as respostas do dono se já estiverem registradas; senão as recomendações), `docs/consentimento.md` e as seções 1, 3, 4 e 10.3 de `docs/comercial.md`. Escreva só dentro de `venda/natal/`. Não use a placa; não crie contas, não publique, não envie nada. Não mexa em `scripts/` nem em `cenas/`. Sem gastos. Ao terminar: `npm test`, atualize a linha S2 do painel, commit em main e push fast-forward.

### Entrega S3 — Produção repetível do Dança, com prévia, pasta de clientes protegida e exemplo
**Dia:** sex 18 e sáb 19, até as 20h. **Modelo:** Opus. **Usa a placa:** sim; só começa quando a sessão da primeira encomenda terminar e tiver feito commit dos scripts dela. **Decisão:** N4. **Exige o usuário:** assistir ao pedido de teste; aprovar a regra de permissões.
**Objetivo:** o segundo vídeo Dança sair por um comando, não por uma madrugada de improviso, sem que nenhuma sessão veja fotos de clientes.
**Fazer:**
- a partir dos scripts da primeira encomenda (`scripts/venda1.ts`, `scripts/montagem-venda1.ts`), um fluxo por pasta de pedido: recortes por pessoa, edição da roupa, clipe de dança por pessoa, trilha, montagem, **prévia em resolução baixa com marca d'água antes da ampliação**, ampliação, acabamento com o aviso de IA;
- antes de gerar, o fluxo confere no registro de consentimento que cada foto pode ser usada (`podeUsar`);
- **proteção da pasta de clientes:** os pedidos de clientes ficam fora do repositório; o fluxo devolve à sessão só texto (tempos, códigos de erro, caminhos); as pastas de entrada, saída e temporários do ComfyUI são limpas ao fim de cada pedido de cliente; a sessão não usa as ferramentas de pré-visualização do ComfyUI nesses pedidos; e uma regra de negação nas permissões do Claude Code para a pasta de clientes é **proposta ao dono**, que a aplica (uma sessão não altera as próprias permissões);
- para a conferência pelo dono: uma página local simples com o rosto original ao lado de quadros de cada clipe;
- medidas de tempo por etapa gravadas por pedido; comando para apagar um pedido inteiro (fotos, derivados, prévias, pastas do ComfyUI), que registra a data da exclusão;
- o pedido de teste, com **personagens inventados**, serve também de exemplo para mandar com a oferta: a foto ao lado do resultado, com o aviso de IA.
**Aceite:**
- um pedido de teste com personagens inventados, do início ao fim, pelo comando; o dono assiste ao resultado e responde "serve de exemplo" ou "não serve";
- tempo de placa por etapa, do teste e da primeira encomenda, anotado em `docs/operacao.md`, seção 2; **a regra das vagas pelo tempo medido é aplicada e escrita no painel** (até 5 h: 2 + 2; de 5 a 8 h: 2; mais de 8 h: 1);
- um pedido sem autorização registrada é recusado (com teste);
- num pedido marcado como de cliente, o comando não imprime nem copia imagem para dentro do repositório (com teste); depois do comando de apagar, não sobra arquivo do pedido nas pastas do ComfyUI (com teste); a regra está escrita em `.claude/sessao.md` e a regra de permissões está entregue ao dono;
- os recortes de rosto da primeira encomenda guardados no PC ficam listados para o dono apagar;
- nenhuma pessoa real, marca, música conhecida ou menor no exemplo;
- `npm test` passa; uma geração por vez, porteiro antes de cada uma.
**Fora do Sprint:** refazer a ampliação só dos trechos alterados; fica para janeiro.

> **Prompt da sessão S3:** Execute a entrega S3 de docs/plano.md (produção repetível do Dança, com pasta de clientes protegida e exemplo), modelo Opus. Leia antes `.claude/sessao.md`, a seção "Sprint de Natal" do plano, a ficha N4 em `docs/decisoes.md`, `docs/consentimento.md` e a retomada `.claude/retomada/venda1.md`. Só comece a usar a placa depois de confirmar que a sessão da primeira encomenda terminou (commit dos scripts dela em main). Porteiro e trava antes de cada geração, uma coisa por vez, limites de RAM da primeira encomenda. O pedido de teste usa só personagens inventados. Não altere permissões nem configurações do Claude Code: proponha a regra ao dono. Não instale custom nodes; sem gastos; sem COMFY_API_KEY nem Comfy Cloud. Tem de fechar até sábado, 19, às 20h: se o tempo apertar, entregue primeiro o fluxo, a proteção da pasta e as medidas. Ao terminar: `npm test`, atualize a linha S3 do painel e a seção 2 de `docs/operacao.md`, `git pull --ff-only`, commit em main e push fast-forward.

### Entrega S4 — Produção dos pedidos pagos
**Dias:** dom 20 a qua 23. **Modelo:** Opus. **Usa a placa:** sim, é a única sessão que a usa nesses dias. **Depende de:** portão de sábado passado (S1, S3), N1 a N4 respondidas. **Exige o usuário:** sim, em cada pedido (autorizações, conferência de rostos, prévia, cobrança, entrega).
**Fazer:** para cada pedido, na ordem em que ficou completo: registrar as autorizações (mensagem e áudio de cada pessoa); gerar; página de conferência para o dono; prévia; ajustes; ampliação; segunda conferência; entrega; fatura emitida pela empresa; data de exclusão marcada (30 dias). Uma sessão nova por dia, com retomada. A sessão roda os comandos e lê só texto.
**Aceite, por pedido** (tudo anotado na lista de conferência do pedido, que a S2 prepara):
- autorização de cada pessoa registrada antes da primeira geração;
- rostos conferidos pelo dono duas vezes, com a hora de cada conferência;
- prévia aprovada por escrito pelo cliente;
- entregue até a data prometida, ou o cliente avisado pela regra de parada;
- pagamento recebido na conta da empresa e fatura emitida em até 5 dias úteis depois da entrega, com o número anotado;
- tempo de placa tirado das medidas do comando; tempo de pessoa pelo que o dono anotou (hora de início e de fim de cada passo);
- data de exclusão marcada.
**Regra de parada:** às 12h de terça, 22, o pedido que não cabe até quarta às 22h é avisado: o cliente escolhe entre desistir sem custo ou receber depois com desconto. Não se entrega vídeo sem as duas conferências para cumprir prazo.

### Entrega S5 — Balanço do Sprint e exclusão das fotos
**Dias:** 26 a 30 de dezembro. **Modelo:** Sonnet. **Usa a placa:** não. **Exige o usuário:** ler; apagar na data.
**Fazer:** tabela dos pedidos (tempo de placa e de pessoa por etapa, rodadas de ajuste, atrasos, o que cada cliente disse, quanto entrou); corrigir os pontos por tipo de vídeo em `docs/operacao.md`; lista do que quebrou; fichas de janeiro reordenadas com esses números; **lista de exclusão**: para cada pedido, a data-limite (30 dias depois da entrega, por volta de 22 de janeiro), o comando a rodar e o que o dono apaga à mão (celular, exportações do WhatsApp, e-mail).
**Aceite:**
- os números reais substituem as estimativas da seção 2 de `docs/operacao.md`;
- a lista de janeiro ajustada;
- a lista de exclusão entregue ao dono, com data por pedido, e as faturas ainda por emitir listadas com o prazo de cada uma;
- depois de cada exclusão, o registro guarda só o evento (id e data).

#### O que só o dono faz (lista única, por ordem)

1. **Hoje:** assistir à primeira encomenda quando ficar pronta e dizer se serve de exemplo.
2. **Hoje:** responder às fichas N1 a N5.
3. **Hoje:** mandar ao contabilista da empresa a mensagem que a S2 deixa pronta.
4. **Hoje:** entrar no Hugging Face e aceitar os termos dos dois modelos, para a S1 ler as licenças.
5. **Hoje:** decidir como a primeira encomenda é conferida antes da entrega (no seu olho, ou pelo caminho antigo, sabendo o que isso significa); mandar às 6 pessoas a mensagem que a S2 prepara e pedir a autorização de cada uma.
6. **Sábado, 20h:** decidir no portão; conferir se a empresa já tem livro de reclamações eletrônico (se for preciso registrar e houver custo, é gasto e pede o seu ok).
7. **Sábado à noite ou domingo de manhã:** enviar a oferta, por mensagem direta.
8. **A cada pedido:** recolher as autorizações, conferir os rostos duas vezes, entregar, emitir a fatura.
9. **Até 2 de janeiro:** faturas emitidas. **Até 5 de janeiro:** atividade nova comunicada às Finanças pelo contabilista. **Até 22 de janeiro:** fotos apagadas. **Em janeiro:** advogado; objeto social da empresa.

#### O que fica para janeiro

| Assunto | Por que espera | Ficha ou entrega |
|---|---|---|
| Advogado revê termos, autorização e privacidade | Não há tempo antes do dia 24; condição para anúncio pago e venda a desconhecidos em volume | F9, E2b |
| Alteração do objeto social da empresa para incluir vídeo (cerca de 200 €, não confirmado; só com o ok do dono e se o negócio continuar); faturar ao Brasil | A pergunta ao contabilista sai hoje; o registo dificilmente fecha antes do dia 24 | N2, seção 9 de `comercial.md` |
| Nome do estúdio, perfil, domínio, site | O Sprint vende sem marca nova, por mensagem direta | F18, F17, E8, E10 |
| Meios de pagamento automáticos (IfthenPay ou Eupago, Stripe) e venda ao Brasil | Pedem contrato e conta; no Sprint é transferência para a conta da empresa | F2, F11 |
| Agenda automática, pedido com etapas, página do pedido | Com 2 a 4 vagas, uma lista de conferência basta | E4, E5, E7 |
| Envio de fotos por canal próprio e exclusão automática | No Sprint é WhatsApp ou e-mail e exclusão manual com data marcada | F17, E6 |
| Anúncio pago | Só com mais vagas do que pedidos e termos revistos | F5, E12 |
| Seguro, comissões dos sócios, outros países | Não mudam a primeira venda; a dúvida "pessoa ou empresa" (F7) fica resolvida pela N2 | F8, F6, F10 |
| Menores e conferência de rostos por IA externa | Risco alto sem advogado | F16, F19 |
| Vídeos com fala (Surpresa, Postal), voz, vídeo de Natal de demonstração | A fala acerta 2 em 3 e a voz não está pronta | A7b, A8, B2, B3 |
| Capacidade medida em 14 dias e preços revistos | O Sprint dá os primeiros números reais | E1, E13, F4, F13 |
| Produção na nuvem | Ver nota abaixo | ficha própria |

#### Nota: produção na nuvem (ideia do dono, para depois do Sprint)

O dono disse em 2026-12-18: "se der certo depois subimos isso pra nuvem e deixamos gerando em algum servidor". Fica anotado, sem detalhar agora. O que já se sabe:
- **O que pesa:** o vídeo (LTX-2.5) e o editor de imagem somam 37 GB de modelos e não cabem juntos nos 32 GB de RAM do PC; a geração começa só com 12 GB de RAM e 20 GB de memória de vídeo livres (`docs/viabilidade.md`). A placa do PC tem 24 GB. Um servidor para o mesmo fluxo pede uma placa de 24 GB ou mais e, sobretudo, 64 GB ou mais de RAM: o que nos atrasa hoje é a RAM, não a placa.
- **Onde está o tempo:** mais da metade de um vídeo é a ampliação final (5 a 7 minutos por segundo de vídeo). É a primeira etapa a mandar para fora, porque não depende de conferência humana.
- **O que muda de verdade:** a privacidade. Hoje a promessa é "processado no nosso computador". Na nuvem, as fotos das pessoas vão para um servidor de terceiros: muda o texto da autorização, pede contrato de tratamento de dados e região na União Europeia, e passa pelo advogado.
- **O que não se sabe:** custo por vídeo, se o fluxo roda igual numa placa de outra marca (o PC usa AMD), e quanto o gargalo passa a ser a pessoa que confere os rostos.
- **Pesquisa do maestro (2026-12-18, preços a reconferir antes de usar):** RunPod Secure Cloud, região na União Europeia, com placa RTX PRO 6000 a cerca de 2,69 dólares por hora: um Dança sairia por cerca de 4 a 6 € e levaria 1 h a 1 h 30, em vez de 4 h. Plano B: Verda (Finlândia). O Comfy Cloud fica fora: fica nos Estados Unidos, sem contrato de tratamento de dados, e limita cada execução a 30 minutos.
- **Quando:** gatilho proposto: mais de 6 a 7 pedidos pagos por entregar. É ficha própria, de dinheiro e de privacidade. Um ensaio de cerca de 10 € espera o ok do dono; nada foi gasto.

### Fase A — Provar a qualidade (vídeo de Natal, 20–30 s, personagens inventados)

### Entrega A1 — Roteiro e lista de cenas
**Modelo:** Opus.
**Fazer:** a própria sessão escreve, sem API (D3 suspensa), seguindo o `/meme`. Tema: Papai Noel inventado chega à ceia de uma família inventada, todos ficam pasmos, ele tira a máscara e é o "tio" (personagem original) desejando feliz Natal. Gravar `projetos/natal/roteiro.md` com 6 a 10 cenas. Cada cena tem:
- duração;
- tipo de plano (geral, médio, close);
- ação única e lenta (lição TQ4B);
- quadro inicial e, se houver, quadro final;
- fala, som e música.

Gravar também a ficha visual de cada personagem, a frase fixa que vai repetida em todo prompt (lição TQ1).
**Aceite:**
- soma de 20 a 30 s;
- cada cena tem uma ação só e cabe num clipe de até 5 s;
- nenhuma marca, logo ou texto na imagem;
- o roteiro vai commitado e o usuário o lê (sem bloquear a A2).

**Resultado da A1 (2026-12-17):** `projetos/natal/roteiro.md`, no estilo realista da referência. Família brasileira inventada (Dona Lurdes, Márcia, Roberto) e o tio Zeca, que chega de Papai Noel com máscara de borracha. 8 tomadas de 3 a 4 s, 28 s, câmera parada ou aproximação lenta. Falas curtas em pt-BR (1,2 a 2,8 s) ditas por quem está em quadro e geradas pelo LTX-2.5 com a imagem. Cada cena tem prompt de quadro-chave, prompt de movimento e fala; frases fixas de estilo, cenário e de cada personagem. A revelação (cena 6) vai pelo primeiro e último quadro da A5, com corte seco de plano B. Música e efeitos ficam para a A7.

### Entrega A2 — Quadros-chave no FLUX3 Klein
**Modelo:** Sonnet.
**Fazer:** uma imagem inicial por cena com `image_flux3_klein_distilled_t2i`, a 688×1216 (9:16), usando os prompts da seção 4 de `projetos/natal/roteiro.md` com as frases fixas da seção 2 coladas por inteiro (lista de quadros na seção 5, incluindo o par q6a/q6b). Aplicar as lições do TQ1:
- `18.switch`=false;
- mesma frase do personagem em todas as imagens;
- objetos descritos pela forma;
- "no text, no letters, no logos";
- sem close extremo;
- uma imagem por estado do objeto.

Três seeds por cena; escolher a melhor.
**Aceite:**
- uma imagem por cena em `projetos/natal/quadros/`;
- tabela no roteiro com a seed escolhida;
- nenhuma imagem com texto;
- cerca de 8 s por imagem, conferido.

**Resultado (2026-12-17):** 27 imagens (9 quadros × 3 seeds) em `projetos/natal/quadros/`, 9 a 10 s cada, sem texto visível; seeds escolhidas na seção 7 do roteiro. Script `scripts/quadros-natal.ts`. Limites para a A3: fundo e mesa da q6a e da q6b diferem; rostos variam entre seeds.

### Entrega A3 — Personagens consistentes
**Modelo:** Opus.
**Fazer:** com `image_flux3_klein_distilled_image_edit`, que já roda sem download:
- gerar uma imagem de referência de cada personagem;
- refazer os quadros-chave da A2 editando a partir dela (roupa, rosto, cores);
- comparar com o t2i puro da A2;
- gerar o par da máscara: Noel mascarado e o tio sem máscara, mesma roupa e mesmo cenário.

**Aceite:** cada personagem fica reconhecível em todas as cenas, com rosto, roupa e cor iguais. A sessão confere e anota quadro por quadro. Ao menos 80% dos quadros passam e os outros são refeitos. Registrar o melhor caminho em `docs/testes-qualidade.md`.

**Resultado da A3 (2026-12-17):** edição com referências no FLUX 3 Klein destilado (`scripts/quadros-a3.ts`, sem download). Quatro retratos de referência (Lurdes, Márcia, Roberto, Zeca de Noel) e os 9 quadros refeitos a partir da composição da A2: 9 de 9 passam na conferência quadro a quadro (q1 e q8 com ressalva: no plano de grupo o rosto pequeno da Márcia fica parecido, não idêntico). Par da máscara no mesmo cenário (q6a editada da q6b) e q7 como recorte real da q6b. Arquivos finais em `projetos/natal/quadros/a3/q1.png` … `q8.png` (seção 8 do roteiro); melhor caminho em `docs/testes-qualidade.md`, etapa A3.

### Entrega A4 — Movimento sem deriva
**Modelo:** Opus.
**Fazer:** tomada realista de pessoa inventada (close ou plano médio, 2 a 5 s, câmera fixa ou leve), sem deriva de rosto nem de objetos com fala em pt-BR sincronizada gerada pelo próprio LTX-2.5 (D8 aceita; `docs/referencia-realista.md`, seção 5). A linha do laço do Pipo foi abandonada. O fluxo atual já tem dois estágios com o ampliador x2. Testar uma variável por vez, sobre a mesma cena (cena 2 do roteiro, Dona Lurdes falando, a partir do quadro da A3):
- (a) resolução final de 0,30 MP para 0,6 MP no mesmo fluxo;
- (b) prompt de movimento lento;
- (c) cortar entre dois quadros-chave prontos em vez de animar a mudança;
- (d) só se a D6 liberar o item 5: o caminho DFR (`video_ltx2_5_dfr_i2v`, com os codificadores de texto int8 já instalados).

Medir tempo e RAM livre mínima de cada variação.
**Aceite:**
- uma regra escrita: qual combinação mantém rosto e objetos iguais em 3 de 3 seeds;
- tempo por clipe e RAM mínima registrados em `docs/testes-qualidade.md`;
- nenhum travamento do PC. Se 0,6 MP baixar a RAM livre de 8 GB, a variação é reprovada.

**Resultado (2026-12-17): 3 de 3 com fala não atingido; entrega fechada com a regra da D9.** Cada fala usa até 3 seeds, parando na primeira aprovada; se as 3 falharem, vai à revisão humana. Foram 18 clipes em 10 variações. A tomada calada de 2 s passou em 3 de 3 seeds. Com fala, as duas melhores receitas passaram em 2 de 3: atuação contida em plano médio (`c3`) e em quadro fechado (`c6`). As falhas são boca e dentes que se deformam e rosto que parece outra pessoa. (a) 0,6 MP deu a imagem mais nítida, mas a RAM livre caiu a 5,5 GB, e a 6,5 GB em tomada de 2 s: reprovada. (b) movimento lento trouxe legenda falsa. (c) cortar entre quadros-chave funciona. (d) DFR não foi testado. Tempo: ~285 s por tomada de 4 s, ~154 s por tomada de 2 s; nenhum travamento. Melhor clipe: `cenas/a4/corte_s4101.mp4` (5,04 s, fora do Git), aprovado com ressalva. Regra, tabela e defeitos típicos na etapa A4 de `docs/testes-qualidade.md`; como refazer: `scripts/clipes-a4.ts`. **Teste extra, depois da D9:** uma frase só por tomada de 2 s (`c8`, 3 clipes) passou em 1 de 3; partir a fala não ajuda, e a receita continua a de 4 s.

### Entrega A5 — Revelação da máscara
**Modelo:** Opus.
**Fazer:** `video_ltx2_5_flf2v` (primeiro e último quadro, já roda), cena 6 do roteiro, com o par da A3 (q6a e q6b): Noel mascarado no primeiro quadro e o tio sem máscara no último. Duas seeds; prompt descrevendo o gesto de tirar a máscara devagar.
**Aceite:** o gesto é contínuo, sem o rosto se derreter de um para o outro, na avaliação da sessão quadro a quadro. Se falhar, testar a alternativa: corte seco no meio do gesto com dois clipes I2V.

**Resultado (2026-12-17):** aceite cumprido pela alternativa. Clipe escolhido: `cenas/a5/corte_6301_6401.mp4` (4,67 s, 384x704, fora do Git): a máscara sobe inteira até acima da cabeça e o rosto do tio aparece; corte seco em 2,17 s para o tio já com a máscara na mão. Em tomada única nenhuma das 4 tentativas passou: só com primeiro e último quadro a máscara se desfaz ou volta ao rosto; com um quadro do meio (`a3/q6m.png`) ela fica inteira, mas o rosto do tio muda na descida. Revisão independente (Fable): gesto contínuo até o corte, nenhum rosto derrete, publicável como meme. Ressalvas: a cabeça do tio surge baixa demais em relação à máscara (1,0 a 1,5 s), a máscara parece rígida e muda um pouco no corte, um olho fica meio fechado por ~1,5 s. Como refazer: `scripts/revelacao-a5.ts` e a etapa A5 de `docs/testes-qualidade.md`.

**Refeita (2026-12-17, pedido do usuário "Refazer agora"):** clipe escolhido agora: `cenas/a5/corte_7201_6401b.mp4` (3,96 s, 384x704, corte em 2,5 s; o anterior continua na pasta). Causa do defeito: não havia espaço acima da cabeça para a máscara erguida, e o modelo encolhia e baixava o tio. O quadro desceu 230 px (mais parede em cima) e a imagem do meio foi refeita com a cabeça do tio no tamanho e na altura da q6b. Trecho depois do corte: o mesmo clipe 6401, a partir do ponto em que os dois olhos estão abertos. Revisão às cegas (Fable) entre o antigo e o novo: o novo é "melhor, com clareza", cabeça de tamanho plausível e a mesma pessoa dos dois lados do corte, publicável com ressalva; o antigo, não publicável. Ressalvas do novo: a máscara sai rápido (0,25 a 0,7 s), com o rosto borrado por 3 a 4 quadros; pescoço curto com os braços erguidos; pose parada até o corte; a máscara na mão é menor e tem outra cara depois do corte; olhos apertados na reação.

### Entrega A6 — Conferência automática com Qwen3-VL 4B
**Modelo:** Sonnet.
**Fazer:** um script que extrai 6 quadros por clipe com o ffmpeg e pergunta ao Qwen3-VL 4B local (`llm_qwen3vl_text_gen`, trocando o slot para `qwen3vl_4b_int8_convrot`, já instalado) uma lista de sim ou não por cena: personagem certo? objeto igual ao do quadro inicial? texto na imagem? mãos ou rosto deformados? A saída é JSON. A cena que falha é refeita até 2 vezes e depois vai para a revisão humana. Testes com `node:test` simulando o ComfyUI.
**Aceite:**
- nos clipes do TQ4B, aponta o laço que muda;
- em 5 clipes bons, no máximo 1 alarme falso;
- acerta os clipes rotulados da A4 (lista de bons e ruins na etapa A4 de `docs/testes-qualidade.md`);
- `npm test` passa.

**Resultado (2026-12-17): aceite atingido só em parte.** `node scripts/conferir.ts [--objeto "..."] <clipe.mp4>` confere texto na imagem, mãos e um objeto (não separa personagem certo), grava JSON em `cenas/conferencia/` e leva ~1 min por clipe (~1 min 45 s com objeto). **Rosto e boca ficaram fora do veredito:** o Qwen3-VL 4B não viu a troca de rosto nem separou boca boa de ruim. Todo veredito traz `precisaOutroRevisor: ["rosto","boca"]`, então "aprovado" não quer dizer que a fala saiu boa; na D9, esses dois critérios ficam para uma sessão do Claude olhando recortes (como na A4) e para o olhar do usuário. A regra das 3 seeds é a função `peneirar` (`src/conferencia.ts`), testada mas ainda não ligada à geração: fica para a A8.

| Aceite | Resultado |
|---|---|
| nos clipes do TQ4B, aponta o laço que muda | em parte: 1 dos 3 (mais o 3003 original) |
| em 5 clipes bons, no máximo 1 alarme falso | atingido no que é conferido: 0 em 5 |
| acerta os clipes rotulados da A4 | **não**: 2 de 2 legendas; 0 de 6 de rosto e boca |
| `npm test` passa | sim |

### Entrega I1 — Porteiro automático (antiga 2.3)
**Modelo:** Opus.
**Fazer e aceite:** os da antiga 2.3 (seção 6, Histórico e planos antigos). Vem antes da A8, porque a A8 é a primeira geração longa em lote.
**Resultado (2026-12-17):** `src/porteiro.ts` (as seis perguntas, motivo de cada espera no histórico, vigia durante a geração que faz a cena ceder o PC), `src/youtubegen.ts` (os dois sinais, horário e mínimo de RAM do youtubeGen) e `src/pg.ts` (cliente Postgres próprio, só local, só SCRAM, sessão e SQL só de leitura); ligado em `npm start`; descrição em `docs/porteiro.md`. 14 testes em `test/porteiro.test.ts` com um Postgres simulado. **Aceite pendente:** o banco do youtubeGen estava desligado; falta ver os dois sinais com `npm run porteiro:vigiar` durante renders reais de cena 1, exportação e Short (um deles à espera de memória). A pergunta 1 liga no registro de consentimento na fase B.

### Entrega A7 — Acabamento
Dividida em quatro, cada uma provada sozinha sobre clipes da A4 e da A5.
- **A7a (Sonnet):** ampliação com SeedVR2 3B e suavização com RIFE (itens 1 e 2 da D6).
  - **Feita em 2026-12-17** (`node scripts/acabamento-a7a.ts <clipe> --cortes <quadros>`): 1080x1920 a 48 qps (e 24 qps), sem tremor novo visto. Custa 5 a 7 minutos de placa por segundo de vídeo (cerca de 3 h para os 28 s da A8). Ressalva: no close depois do corte da A5 a pele fica exagerada. Detalhes em [testes-qualidade.md](testes-qualidade.md), etapa A7a.
  - Aceite: vertical em 1080x1920, sem tremor novo, tempo medido.
  - O RelayVSR só entra se o SeedVR2 reprovar.
- **A7b (Opus):** voz em pt-BR. Primeiro a fala nativa do LTX-2.5, que não precisa de download. O Chatterbox multilíngue só com a D7 (custom node).
  - Aceite: a frase "Feliz Natal, família!" inteligível e com sotaque brasileiro, na avaliação do usuário.
- **A7c (Sonnet):** trilha original no ACE-Step 1.5 e efeitos (sinos, passos, "ohh" da família) no Stable Audio 3 (itens 3 e 4 da D6).
  - Aceite: trilha de 30 s e 3 efeitos;
  - licença de cada um anotada.
  - **Feita em 2026-12-18:** `scripts/audio-a7c.ts` (ACE-Step 1.5 XL turbo e Stable Audio 3 Medium locais, sem custom node), trilha de 30 s e efeitos de sinos, passos e "ohh", licenças e uso comercial em [audio.md](audio.md), exemplo `cenas/a7/exemplo_a7c.mp4`. Falta o usuário ouvir.
- **A7d (Sonnet):** legendas, cor, mixagem e volume uniforme no ffmpeg, e o aviso de IA.
  - Aceite: legenda legível no celular;
  - volume de -14 LUFS ±1.
  - **Resultado (2026-12-17):** `scripts/acabamento.ts` (guia em `docs/acabamento.md`); exemplo `cenas/a7/exemplo_a7d.mp4` a -14,1 LUFS, pico -2 dBFS; legibilidade conferida em quadros, falta o usuário ver no celular. Etapa em `docs/testes-qualidade.md`.

### Entrega A8 — Vídeo de Natal completo
**Modelo:** Opus.
**Fazer:** gerar todas as cenas do roteiro pela fila (2.1), com o porteiro (I1), a conferência (A6) e o acabamento (A7). Juntar em `prontos/natal.mp4`.
**Aceite da fase A:**
- 20 a 30 s, vertical, com voz, música e legendas;
- **o usuário assiste e diz que pagaria por ele.**

Se ele não disser, a sessão registra o motivo e o maestro abre uma ficha: corrigir a cena fraca ou mudar o caminho. Depois da fase A vêm a ficha de venda (rever a D2) e a I2.

### Fase B — Pessoas reais com consentimento

### Entrega B1 — Registro de consentimento (antiga 2.2)
**Modelo:** Sonnet.
**Fazer e aceite:** os da antiga 2.2 (seção 6), mais a autorização separada de uso de voz.
**Resultado (2026-12-17):** `src/consentimento.ts` (banco próprio, sem mexer no esquema da fila), 8 testes em `test/consentimento.test.ts`, descrição e rascunho do termo em `docs/consentimento.md`. Imagem e voz são consentimentos separados; registra finalidade, usos, IA externa, data, validade (teto 2 anos), prova e revogação; `revogar` apaga arquivos e cenas e lista pedidos e vídeos; `apagarPessoa` cumpre o art. 17 do RGPD; `exportar` e `aVencer`. **Pendente do usuário (não bloqueia):** revisar o texto do termo, de preferência com um jurista, e decidir o prazo para retirar vídeos já publicados. A fila e o porteiro das B2/B3 devem chamar `podeUsar` antes de usar qualquer foto ou voz.

### Entrega B2 — Rosto real nos quadros-chave (antiga 3.1)
**Modelo:** Opus.
**Fazer:** com fotos de um adulto que autorizou (B1), pôr o rosto dele nos quadros-chave com a edição do FLUX3 Klein (o caminho da A3) e comparar com a foto direta como primeiro quadro. Ler a licença do FLUX3 com o acesso do usuário.
**Aceite:** 12 cenas; o usuário marca "parece" ou "não parece"; aprovado com 9 ou mais em 12.

### Entrega B3 — Voz clonada com autorização
**Modelo:** Opus.
**Fazer:** só com a D7 aprovada e a autorização de voz registrada na B1: clonar a voz do participante (Chatterbox VC) para uma fala curta.
**Aceite:**
- a pessoa ouve e aprova;
- sem autorização, o sistema recusa (teste automático).

### Entrega B4 — Dança a partir de foto
**Modelo:** Opus.
**Fazer:** primeiro uma ficha de download (Wan Animate 2 ou SCAIL-2: tamanho, licença, custom node e RAM). Depois, um clipe de 5 s de um adulto que autorizou, dançando.
**Aceite:** o rosto se mantém e o corpo não se deforma; a pessoa aprova.

### Fase C — Institucional

### Entrega C1 — Vídeo institucional piloto
**Modelo:** Opus.
**Fazer:** empresa fictícia com marca inventada; 30 a 60 s; locução, trilha, cenas de produto e equipe com personagens inventados; reaproveitar a fase A.
**Aceite:** o usuário diria que pagaria; o tempo total de produção é medido.

### Fase D — Produto

### Entrega D.1 — Modelos de pedido
**Modelo:** Sonnet.
**Fazer:** transformar o Natal e o institucional em modelos com parâmetros: nomes, fotos autorizadas, falas, música.
**Aceite:** um segundo vídeo de Natal com outros nomes sai só trocando os parâmetros.

### Entrega D.2 — Do pedido à entrega
**Modelo:** Opus.
**Fazer:** o painel local da antiga 4.1 mais o fluxo da antiga 4.3: coleta de fotos e autorização, aprovação do cliente, prazos de exclusão e entrega.
**Aceite:** um pedido completo sem terminal; revisão de segurança dos envios.

### Entrega D.3 — Preço e venda
**Modelo:** Opus.
**Fazer:** uma ficha para rever a D2, com:
- o custo por vídeo (tempo de PC e energia);
- a licença de cada modelo usado (tabela da D6);
- o termo de autorização revisado por advogado.

**Aceite:** a decisão do usuário registrada; nenhuma venda antes dela.

### Fase E — Venda e operação (acrescentada em 2026-12-18)

Estratégia em [comercial.md](comercial.md) (oferta, divulgação, funil) e [operacao.md](operacao.md) (capacidade, agenda, pagamento, acompanhamento, privacidade). Fichas do dono em [decisoes.md](decisoes.md), F1 a F19.

**Em pausa desde 2026-12-18:** o Sprint de Natal (acima) passa à frente. Ele puxa versões reduzidas da E2 (licenças, na S1), da E2b (papéis de privacidade, na S2), da E3 (prévia com marca d'água, na S3) e da E9 (piloto, na S4). O resto da fase E volta em janeiro, reordenado pelo balanço (S5). As regras abaixo foram escritas antes dessa decisão: onde dizem "depois da A8" ou "nenhuma venda antes da F1", vale agora o Sprint e as fichas N1 a N5.

**Regras da fase:**
- **Não atrasa a fase A.** Nenhuma entrega E começa antes da A8, salvo as marcadas "não usa a placa", que são só código, texto e ffmpeg e podem correr em paralelo. A placa é da fase A até a A8 fechar.
- **Nenhuma venda antes da ficha F1** (rever a D2). As entregas preparam; quem autoriza é o dono.
- **Nenhuma sessão cria conta, publica, anuncia ou paga.** O que exige isso para no dono, com o passo exato.
- **Uma sessão E de cada vez enquanto a A8 não fechar,** para não gastar o limite semanal do Claude nem ter duas sessões escrevendo no repositório.
- **A entrega B4 (dança) precisa ser reescrita** com o resultado da primeira encomenda: o plano cita outros modelos e a encomenda usou o LTX-2.5.
- **Relação com a fase D:** a D.1 (modelos de pedido) continua. A D.2 (painel local) é a tela do operador; a E4 a E7 são o lado do cliente e a base de dados que a D.2 mostra. A D.3 é a ficha F1, que usa a E1 (custo por vídeo) e a E2 (licenças).
- Segue o código do projeto: Node 24, TypeScript, sem dependências, tudo com teste; `/security-review` nas entregas que recebem arquivo ou falam com a internet.

Em ordem de execução:

### Entrega E1 — Capacidade real do PC
**Modelo:** Sonnet. **Depende de:** A8 para os tempos por vídeo; a contagem de horas livres começa já e não usa a placa. **Exige o usuário:** não.
**Objetivo:** trocar as estimativas da seção 2 de `docs/operacao.md` por números medidos.
**Fazer:** um amostrador que anota a cada poucos minutos se a placa e a RAM estão livres (o porteiro só registra quando há cena na fila); tabela do tempo real de placa por etapa da A8 e da venda 1 (gerar, conferir, ampliar, tentativas por tomada; `cenas/venda1/medidas.jsonl` já tem a geração); tabela de ponto de equilíbrio com os custos fixos orçados (advogado, seguro, contabilista).
**Aceite:**
- 14 dias seguidos de horas livres por dia, com mínimo, mediana e máximo;
- tempo real de um vídeo de 30 s inteiro, por etapa;
- "pontos por semana" recalculado e a seção 2 de `docs/operacao.md` atualizada, com o cenário de partida confirmado ou corrigido;
- `npm test` passa.

### Entrega E2 — O que pode ser vendido
**Modelo:** Sonnet. **Depende de:** nada; não usa a placa. **Exige o usuário:** sim (aceitar o termo do FLUX.3 no Hugging Face para a leitura; registrar o uso comercial na Stability).
**Objetivo:** fechar a tabela de licenças da seção 7.4 de `docs/operacao.md`, condição da D2 para vender.
**Fazer:** ler o texto de cada licença (LTX-2.5, FLUX.3 Klein, Qwen3-VL, RIFE, o `LICENSE.md` do Stable Audio 3, termos do Gemma, fonte das legendas) e anotar: permite venda, condições, o que falta. Incluir os codificadores de texto (Gemma no LTX, Qwen3 no ACE-Step) e as regras de uso do Claude num serviço a clientes (a assinatura é para uso individual).
**Aceite:** uma linha por peça com "pode", "pode com condição" ou "não pode", o link e a data da leitura; para cada "não pode", a troca proposta; nenhuma linha "não lida". É leitura do texto, não parecer jurídico.

### Entrega E2b — Papéis de privacidade
**Modelo:** Sonnet. **Depende de:** nada; não usa a placa. **Decisões:** F17 (onde ficam os arquivos), F19 (quem confere os rostos). **Exige o usuário:** sim (levar ao advogado da F9).
**Objetivo:** ter os textos que a lei pede antes de receber a primeira foto de cliente.
**Fazer:** rascunho da política de privacidade; aviso curto que cada pessoa retratada recebe ao autorizar (quem trata, para quê, por quanto tempo, se há IA externa, como retirar); lista do que pedir ao fornecedor do armazenamento (contrato de tratamento de dados, região na UE); uma frase única de privacidade para o site, os anúncios e os termos; acerto do termo de autorização (`docs/consentimento.md`) com essa frase.
**Aceite:** os quatro textos escritos e coerentes entre si e com a seção 7 de `docs/operacao.md`; nenhuma frase "não vai para a nuvem" sobra nos documentos; lista de perguntas para o advogado.

### Entrega E3 — Prévia barata com marca d'água
**Modelo:** Sonnet. **Depende de:** A7d; não usa a placa. **Exige o usuário:** olhar uma prévia no celular.
**Objetivo:** o cliente aprovar o vídeo antes da ampliação, que é mais da metade do tempo de placa.
**Fazer:** modo de prévia no acabamento (`scripts/acabamento.ts`): junta as tomadas na resolução de geração, com marca d'água grande atravessando o quadro, aviso de IA, legenda e som.
**Aceite:**
- prévia de 30 s pronta em menos de 2 minutos, sem usar a placa;
- a marca d'água cobre o centro em todos os quadros (conferido em quadros extraídos);
- a prévia inclui 2 a 3 s já ampliados, para o cliente ver a cara final;
- a ampliação aceita uma lista de tomadas, para refazer só as que mudaram (estes dois pontos usam a placa por alguns minutos e são testados depois da A8).

### Entrega E4 — Pedido com etapas e aprovações
**Modelo:** Opus. **Depende de:** 2.1 e B1; não usa a placa. **Exige o usuário:** não.
**Objetivo:** o sistema saber em que etapa cada pedido de cliente está e quem espera quem.
**Fazer:** módulo `src/pedidos.ts` sobre a fila: as 7 etapas da seção 5.2 de `docs/operacao.md`; relógio que para nas esperas do cliente; registro de cada aprovação e de cada rodada de ajustes (com o limite por etapa); aceite dos termos (versão, impressão digital do texto, data); impressão digital de cada prévia e do arquivo final.
**Aceite (testes automáticos):**
- um pedido percorre as 7 etapas;
- a geração de uma etapa não começa sem a aprovação da anterior nem sem `podeUsar` de cada foto;
- o relógio não conta o tempo de espera do cliente;
- a rodada além do incluído fica marcada como paga;
- o pedido sem resposta por 14 dias encerra.

### Entrega E5 — Agenda e data prometida
**Modelo:** Opus. **Depende de:** E4; começa com 25 pontos por semana e ajusta quando a E1 medir; não usa a placa. **Decisão:** F13 (capacidade e prazos). **Exige o usuário:** não.
**Objetivo:** vender só o que cabe e prometer uma data que se cumpre.
**Fazer:** `src/agenda.ts`: pontos por tipo de vídeo e por semana como ajuste; reserva de vaga com vencimento em 72 h; cálculo da data prometida (fórmula da seção 3.2 de `docs/operacao.md`); aviso de data em risco; lista de espera; botão de pausar vendas; arquivo público de vagas por semana, sem dado pessoal.
**Aceite (testes com relógio simulado):**
- a semana cheia recusa reserva e oferece a seguinte;
- a data prometida muda quando a fila muda e nunca fica antes do calculado com a folga;
- uma espera do cliente empurra só o pedido dele;
- a reserva vencida devolve os pontos;
- o Expresso é recusado se já houver um na semana ou não houver pontos.

### Entrega E6 — Fotos, autorizações, exclusão e entrega
**Modelo:** Opus. **Depende de:** E4, B1 e E2b; não usa a placa. **Decisões:** F16 (menores e divulgação), F17 (contas e hospedagem), F19 (IA externa). **Exige o usuário:** criar a conta de armazenamento, se a F17 aprovar.
**Objetivo:** as fotos entrarem por um canal seguro, cada pessoa autorizar por conta própria, tudo ser apagado no prazo e o vídeo sair por link privado.
**Fazer:** envio de fotos pela página do pedido; autorização de cada pessoa confirmada a partir do próprio número (imagem e voz separadas, adulto ou menor com responsável), gravada no registro B1; cópia cifrada desse registro; exclusão do canal de entrada em 24 h; exclusão automática de fotos, quadros, tomadas e prévias 30 dias depois da entrega, com registro; link de entrega com validade e contagem de acessos.
**Aceite:**
- sem a autorização de todas as pessoas a etapa 2 não fecha (teste);
- arquivo enviado é validado (tipo, tamanho, nome) e nunca executado;
- depois do prazo não sobra arquivo do pedido no PC nem no canal de entrada, e sobra o registro da exclusão (teste);
- revogação no meio para o pedido;
- `/security-review` sem achado real em aberto.

### Entrega E7 — Página do pedido
**Modelo:** Opus. **Depende de:** E4, E5 e E6; não usa a placa. **Decisões:** F15 (revisões), F17. **Exige o usuário:** abrir uma página de teste no celular.
**Objetivo:** o cliente acompanhar e aprovar sem perguntar no WhatsApp.
**Fazer:** página estática por pedido, com endereço impossível de adivinhar, gerada no PC e publicada para fora; mostra etapa, data prometida, o que falta do cliente, o material da etapa (roteiro, quadros, prévia) e um campo único de ajustes; o PC busca as respostas. O PC não fica exposto à internet.
**Aceite:**
- as 7 etapas aparecem certas num pedido de teste, no celular;
- aprovar e pedir ajustes chegam ao pedido e contam a rodada;
- a página não mostra dado de outra pessoa nem as fotos originais, e não é indexada;
- sem o endereço certo, nada é devolvido;
- `/security-review` sem achado real em aberto.

### Entrega E8 — Nome, identidade e kit de provas
**Modelo:** Sonnet. **Depende de:** A8 para a demonstração; a lista de nomes não espera. **Decisão:** F18 (nome do estúdio). **Exige o usuário:** sim (escolher o nome; pedir a autorização de divulgação às 6 pessoas da venda 1 e a 2 ou 3 conhecidos).
**Objetivo:** ter o que mostrar antes de anunciar.
**Fazer:** 5 nomes candidatos com a conferência de marca registrada, domínio e perfil livres (só consulta); selo "Feito com IA" e marca d'água do estúdio; demonstração de 30 s a partir da A8; peças "foto ao lado do vídeo" só com quem autorizou "publicar".
**Aceite:** nome escolhido pelo dono; demonstração em versão para Portugal e para o Brasil; peças de prova só com autorização registrada (`podeUsar(arquivo, "publicar")` conferido); os depoimentos entram depois do piloto (E9); nenhum menor, marca ou personagem conhecido nas peças.

### Entrega E9 — Piloto de ponta a ponta
**Modelo:** Opus. **Depende de:** E3 a E7, B2 (rosto real) e B4 (dança). **Decisão:** F1 diz se o piloto é cobrado. **Exige o usuário:** sim (escolher 3 conhecidos; assistir).
**Objetivo:** provar o processo inteiro com gente de verdade e medir o que falta medir.
**Fazer:** 3 pedidos de conhecidos (ao menos um Dança e um com fala), do formulário à exclusão das fotos, pelo sistema; as fotos entram pelo canal que a F17 aprovar.
**Aceite:**
- os 3 entregues na data que a agenda prometeu;
- tempo de placa e tempo de pessoa medidos por etapa, e quantas rodadas cada cliente usou;
- os pontos por tipo de vídeo corrigidos com esses números;
- cada cliente responde se pagaria o preço de tabela;
- a exclusão conferida num pedido de teste com prazo encurtado; a de 30 dias dos pedidos reais é conferida depois, sem travar a E12.

### Entrega E10 — Landing page com vagas e compra
**Modelo:** Sonnet. **Depende de:** E5 e E8; não usa a placa. **Decisões:** F1, F2, F9, F11, F14, F17. **Exige o usuário:** sim (criar as contas de pagamento e de hospedagem, comprar o domínio, publicar).
**Objetivo:** a pessoa que vem do Instagram conseguir comprar sozinha.
**Fazer:** página estática com a ordem da seção 2A.4 de `docs/comercial.md`; vagas por semana lidas do arquivo da agenda; botão de reserva que leva ao pagamento do sinal com a caixa de termos; o PC consulta o meio de pagamento e marca sinal e restante como pagos, sem ficar exposto; páginas de termos, privacidade e reembolso; link do livro de reclamações; aviso de cookies que segura qualquer medição.
**Aceite:**
- compra de teste (modo de teste do meio de pagamento) reserva a vaga e cria o pedido;
- a página abre em menos de 3 s no celular e mostra o mesmo vídeo e o mesmo preço do anúncio;
- termos revistos por advogado (F9) antes de publicar;
- nada vai ao ar sem o ok do dono.

### Entrega E11 — Conteúdo do Instagram
**Modelo:** Sonnet. **Depende de:** E8. **Exige o usuário:** sim (criar o perfil e publicar).
**Objetivo:** 4 semanas de publicações prontas, na linha editorial da seção 2A.2 de `docs/comercial.md`.
**Fazer:** 12 peças (3 por semana) com roteiro, legenda e chamada; versões para TikTok e Shorts; textos dos destaques "Portugal" e "Brasil".
**Aceite:** as 12 peças com o rótulo de IA, trilha original e só pessoas autorizadas; o dono aprova cada uma; nada publicado por sessão.

### Entrega E12 — Teste de anúncios pagos
**Modelo:** Sonnet. **Depende de:** E9, E10 e E11. **Decisões:** F1, F5, F9. **Exige o usuário:** sim (pagar e ligar os anúncios).
**Objetivo:** saber se o anúncio pago traz pedidos a menos de 15 € cada.
**Fazer:** roteiro de configuração para o dono (Portugal, 10 € por dia, 7 dias, 2 vídeos, objetivo mensagens); planilha das métricas da seção 2A.5; relatório ao fim.
**Aceite:** relatório com as 6 métricas, a decisão "continuar, mudar ou parar" e o gasto total, que não passa do aprovado na F5; anúncios desligados se a agenda encher.

### Entrega E13 — Demanda alta e preços
**Modelo:** Sonnet. **Depende de:** E12 ou 10 pedidos entregues. **Decisão:** F4. **Exige o usuário:** sim (decidir os preços).
**Objetivo:** ligar as medidas da seção 2.5 de `docs/operacao.md` e rever os preços com dados.
**Fazer:** desconto por prazo longo, preço por data e encerramento da agenda por data como ajustes da agenda; ficha de revisão de preços com o valor por hora de placa de cada pacote.
**Aceite:** os três ajustes com teste; ficha entregue ao dono com os números dos pedidos reais.

## 6. Histórico e planos antigos

O plano anterior era uma fábrica de memes. As entregas abaixo foram feitas e continuam valendo. Os testes de qualidade TQ1 a TQ4B estão em [testes-qualidade.md](testes-qualidade.md): Pipo, texto composto, seed 3003 e a deriva do laço da caixa.

- **2026-12-18, comparação de rotas de vídeo (QUALIDADE):** 20 clipes com pessoas inventadas em serviços pagos e no PC, 20,63 US$ anotados de um teto de 20 €. Kling 4 é a referência do dono; custo esperado do Simples ~12 € com Kling 4 nas falas e ~30 € com Seedance 2.5 (cálculo, não medição). Conta feita antes da mudança para o Brasil e da regra "rosto de cliente não fala". Por provar: rosto real e grupo. Tabela e cadeia de produção em `docs/testes-qualidade.md`; ferramenta `scripts/video-pago.ts`.
- **2026-12-18, marketing para a rota de mercado:** posicionamento "customização total e simplificada" (`venda/natal/combos/00-posicionamento.md`), oferta e funil com custo por chamada, landing em pt-PT e pt-BR, kit com a privacidade nova (as fotos seguem para fornecedores de IA, com autorização de cada pessoa), pesquisa das políticas de Runway, fal.ai e Google e fichas M1 (vagas e prazo) e M2 (fornecedores e texto de autorização) à espera do dono.
- **2026-12-18, venda 1 (Dança, 6 pessoas adultas com consentimento):** foto de grupo, vídeo 9:16 de 27 s (Klein isola cada pessoa e troca emblemas parecidos com marcas, LTX 4 s por pessoa com 3 passos alternados, SeedVR2+RIFE, `scripts/montagem-venda1.ts`) e funk instrumental original do ACE-Step (MIT). `scripts/venda1.ts` separa a codificação do texto (SaveConditioning/ConditioningLoader + /free) porque o carregamento dinâmico de VRAM do ComfyUI 0.49 levava a RAM livre a 1,5 GB; piso só do vídeo 2,0 GB/10 s e 1,0 GB na hora (maestro); mínimo real 2,8 a 3,9 GB. Conferência de rostos pelo dono (sem subagente); aceite pendente: autorização de divulgação.
- **2026-12-18, Sprint de Natal versão 2 (vídeo-modelo × nível):** respostas do dono às fichas C1 a C6, ficha C2b (preços dos 3 níveis), C3 com passo a passo da Stripe, oferta, funil e landing reescritos (`venda/natal/combos/`, `venda/natal/landing/`), complemento de venda do roteiro pt-PT (`projetos/natal/roteiro-pt-venda.md`). Só documentação e página estática; nada publicado nem cobrado.
- **2026-12-18, estratégia comercial e operacional:** `docs/operacao.md` novo (capacidade de um PC, agenda, pagamento por etapas, página do pedido, fotos e marcas), `docs/comercial.md` na versão 3 (canal próprio, funil, pacote Dança), fase E no plano (E1 a E13) e fichas F12 a F19 em `docs/decisoes.md`. Só documentação; nenhuma venda autorizada.
- **2026-12-17, A6:** conferência com Qwen3-VL 4B (`scripts/conferir.ts`) para texto na imagem, mãos e objeto; rosto e boca precisam de outro revisor.
- **2026-12-17, A4 fechada com regra nova (D9):** fala em até 3 seeds por cena; o 3 de 3 com fala não foi atingido.
- **2026-12-17, A5 refeita:** trecho antes do corte da revelação da máscara regerado com a cabeça do tio na altura certa; clipe `cenas/a5/corte_7201_6401b.mp4`.
- **2026-12-17, A7a:** ampliação com SeedVR2 3B e RIFE 2x para 1080x1920 (`scripts/acabamento-a7a.ts`); o usuário aprovou o clipe da A4; A7 segue a fazer pelas outras partes.
- **2026-12-17, A7d:** legendas, cor, mixagem a -14 LUFS e aviso de IA no ffmpeg (`scripts/acabamento.ts`); A7 segue a fazer pelas outras partes.
- **2026-12-18, A7c:** trilha e efeitos originais gerados no PC (`scripts/audio-a7c.ts`, `docs/audio.md`); uso comercial do áudio permitido, com registro na Stability antes de vender efeitos; A7 segue a fazer pela A7b (voz).

#### Entrega 1.1 — Conectar o Claude ao ComfyUI
**Fazer:** ler https://docs.comfy.org/agent-tools/mcp; instalar `comfy-cli` e `comfy-mcp` com versões fixas num ambiente Python isolado; apontar para a instalação existente, sem criar outra; registrar no Claude Code com `COMFY_BIN` e `COMFY_LOCAL_URL`. **Usar `http://127.0.0.1:8188`**, conferindo antes: o pedido original dizia 8000, que hoje recusa conexão. Não configurar `COMFY_API_KEY`, Comfy Cloud nem `COMFY_MCP_ASSUME_CONSENT`. Bloquear no projeto `partner_generate`, `generate_image` e `auth_login`; exigir ok para `install_node`, `update_comfyui`, `switch_comfyui_version`, `stop_comfyui` e `restart_comfyui`. Criar o CLAUDE.md com as quatro regras do usuário: custom nodes só com ok; uma geração por vez; fotos só de adultos, ou menores com autorização do responsável, que aceitaram participar; personagens originais, sem copiar marcas.
**Aceite:** `server_info` mostra o ComfyUI 0.49.x no endereço certo; nenhuma segunda instalação; ferramentas pagas recusadas; telemetria do agente do Comfy conferida e relatada.
**Usuário:** abrir uma nova sessão do Claude Code quando avisado.

**Resultado da 1.1 (2026-12-16):** porta real 8188 (8000 recusa conexão). `comfy-cli` 1.32.0 e `comfy-mcp` 0.13.0 fixados no venv `.venv/` (ignorado pelo git); `comfy-cli` detectou sozinho a instalação do ComfyUI Desktop (`inst-1797377380582`), sem segunda instalação. `.mcp.json` define `COMFY_BIN`, `COMFY_LOCAL_URL=http://127.0.0.1:8188`, `DO_NOT_TRACK` e `COMFY_NO_TELEMETRY`; sem `COMFY_API_KEY`, Comfy Cloud ou `COMFY_MCP_ASSUME_CONSENT`. `server_info` (conferido pelo maestro via cliente stdio): `server.running=true`, url 8188, ComfyUI 0.49.1. Telemetria: o `comfy-mcp` não tem telemetria própria (log de falhas só local e opcional); o `comfy-cli` só envia analytics com opt-in e foi desligado (`comfy tracking disable`); uploads ao Comfy Cloud não ocorrem aqui. A telemetria do agente embutido no ComfyUI Desktop não foi examinada.
**Pendente (não feito):** o usuário não autorizou `.claude/settings.json`, então as ferramentas `partner_generate`, `generate_image` e `auth_login` NÃO estão bloqueadas, e `install_node`, `update_comfyui`, `switch_comfyui_version`, `stop_comfyui` e `restart_comfyui` dependem só dos pedidos de confirmação do próprio comfy-mcp (que falha fechado). Sem `COMFY_API_KEY` as ferramentas pagas não têm como cobrar. Decidir o bloqueio formal antes da 1.2. Aceite do usuário: aprovar o servidor comfy-mcp no próximo Claude Code aberto neste projeto.

#### Entrega 1.2 — Clipe de teste e tempos confiáveis
**Fazer:** com o usuário ciente e o youtubeGen parado, gerar pelo MCP o modelo "LTX-2.5 Image to Video": 0,30 megapixel, 5 s, `prompt_enhance` desligado, com imagem que não seja de pessoa real. Depois, uma de cada vez: repetir com programas pesados fechados, testar o decodificador leve (pedir ok antes de baixar) e um clipe vertical. Registrar RAM, memória de vídeo, disco e tempo por etapa. Medir quanto o ComfyUI demora a cancelar e a soltar memória em cada etapa, e a RAM livre do PC com ele vazio e fechado.
**Aceite:** um clipe com som toca corretamente; tabela com ao menos 5 medições em docs/viabilidade.md; mínimos de memória e tempo de cancelamento definidos. Mediana acima de 20 minutos depois dos ajustes gera ficha sobre RAM.

#### Entrega 1.3 — Comando /meme
**Fazer:** instalar o `ffmpeg`; criar `fotos/`, `musicas/`, `cenas/` e `prontos/`, ignoradas pelo Git; criar `/meme`, que recebe a ideia, escreve as cenas, **mostra antes de gerar e espera o ok**, gera uma por vez e junta tudo em `prontos/`. Até a 2.2, o comando pergunta pela autorização de cada foto de pessoa. Até a 2.5, nada roda sem o usuário presente.
**Aceite:** um meme de 3 cenas em `prontos/`, vertical, com som; sem o ok, nada é enviado ao ComfyUI; uma falha no meio não perde as cenas prontas.

**Resultado da 1.3 (2026-12-17):** `/meme` em `.claude/commands/meme.md`; peças em `scripts/` (`porteiro.ps1`, `ultimo-quadro.ps1`, `juntar.ps1`) e `workflows/ltx_i2v.json`; pastas `fotos/ musicas/ cenas/ prontos/` ignoradas pelo Git. Teste: meme de 3 cenas (personagem original "Zinco, ciborgue de neon"), 15,1 s, 1080x1920, com áudio, cada cena parte do último quadro da anterior. Sem o ok nada vai ao ComfyUI (simulação: histórico igual antes e depois). Falha no meio provada na prática: o ComfyUI morreu na cena 3 (erro de GPU AMD `unspecified launch failure` na decodificação final, 3ª geração seguida); as cenas 1 e 2 ficaram; relancei o servidor e refiz só a cena 3. Entre cenas é preciso `free_memory` e ~6 s para a RAM voltar acima de 12 GB. Cada cena ~6 min. Instalado: ffmpeg (Gyan.FFmpeg, winget). Nenhum custom node, modelo ou gasto.

#### Entrega 2.1 — Fila durável
**Fazer:** serviço e banco SQLite com pedidos, cenas, tentativas e histórico; estados rascunho, aguardando, gerando, pausada, pronta, falhou e cancelada; limite de 2 tentativas por cena; testes automáticos com um ComfyUI simulado.
**Aceite:** matar o serviço no meio e reabrir não perde nem duplica cena; nunca há duas em geração; comandos de teste no perfil de sessão.
**Resultado (2026-12-17):** feito em Node 24 + TypeScript sem dependências; ver `docs/fila.md`. `npm test`: 28 testes, incluindo matar o processo com SIGKILL no meio da geração. Pendências para a 2.4: confirmar `prompt_id` do cliente no ComfyUI real e reinício a cada 2 cenas.


### Planos antigos ainda referenciados (2.2 a 4.3)

#### Antiga 2.2 — Autorização por pessoa e foto
**Fazer:** registro da seção 4, com cadastro, consulta, validade e revogação; modelo simples de termo em português, marcado como pendente de revisão jurídica.
**Aceite:** testes provam o bloqueio de foto sem registro, vencida, revogada, trocada por outro arquivo, de menor sem responsável ou com uso não permitido; a revogação apaga os arquivos.

**Resultado (B1, 2026-12-17):** feita como Entrega B1; ver a seção da B1 e `docs/consentimento.md`.

#### Antiga 2.3 — Porteiro
**Resultado (I1, 2026-12-17):** feita como Entrega I1, com o aceite em renders reais pendente; ver a seção da I1 e `docs/porteiro.md`.
**Fazer:** as seis perguntas da seção 3, com o motivo de cada espera registrado em linguagem simples; leitura dos dois sinais do youtubeGen, do horário e do mínimo de RAM em vigor nele.
**Aceite:** testes de cada "não", de linha esquecida, da virada da meia-noite e do banco indisponível; **os dois sinais são vistos em renders reais do youtubeGen (cena 1, exportação e Short)**, inclusive com um deles parado à espera de memória; nada foi escrito no banco nem no código dele.

#### Antiga 2.4 — Geração que cede o PC
**Fazer:** executor que fala com a API do ComfyUI, vigia de 2 em 2 segundos e liberação de memória. O serviço abre e encerra o próprio processo do ComfyUI, usando a instalação existente. Passar o `/meme` para a fila e bloquear a geração direta pelo MCP.
**Aceite:** com uma cena em cada etapa (preparo, cálculo, finalização), cada tipo de render do youtubeGen (cena 1, exportação e Short) começa em até 2 minutos e termina sem erro de memória; o mesmo vale para um render iniciado no instante em que a cena é enviada; a cena volta à fila e termina depois. Se não passar, a geração noturna não é liberada.

#### Antiga 2.5 — Primeira noite automática
**Fazer:** ligar a janela noturna conforme a decisão D1, das 0h às 7h por padrão e configurável à parte da janela do youtubeGen; início junto com o Windows; resumo da manhã com feitos, pausas e falhas.
**Aceite:** 3 noites seguidas, com ao menos um render de cada tipo do youtubeGen no período, sem nenhum cancelado ou atrasado mais de 2 minutos pelos memes. O atraso é medido no registro: hora em que o youtubeGen pediu, hora em que a memória foi solta e hora em que o render começou; nada gerado fora das regras.

#### Antiga 3.1 — Mesmo rosto em todas as cenas
**Fazer:** com fotos de um adulto que autorizou, comparar três caminhos, com preferência a modelos que permitem venda (baixar modelo novo só com ok): foto direta como primeiro quadro; imagem inicial por cena com modelo de licença Apache 2.0; imagem inicial com o FLUX.3 Klein já baixado. Ler a licença do FLUX.3 com o acesso do usuário.
**Quando:** pode vir logo depois da 1.3, com o usuário presente; responde cedo à maior dúvida do projeto. Começar com 4 cenas por caminho e descartar os piores: as 36 cenas completas levariam mais de 8 horas.
**Aceite:** 12 cenas no caminho escolhido; o usuário marca "parece" ou "não parece". Aprovado com 9 ou mais em 12. Se não passar, ficha sobre mudar o produto (por exemplo, personagens originais).

#### Antiga 3.2 — Música, voz e legendas
**Fazer:** testar fala em português no LTX-2.5 e música no ACE-Step 1.5; legendas, volume uniforme e ampliação vertical no ffmpeg; aviso de IA.
**Aceite:** um meme final com música original, legenda legível no celular e volume constante; licença de cada música anotada.

#### Antiga 4.1 — Painel local
**Fazer:** página em `127.0.0.1` para enviar fotos, descrever, ver e editar o roteiro, autorizar, acompanhar a fila, rever cenas e refazer uma só.
**Aceite:** um pedido completo sem usar o terminal; a tela mostra por que uma cena espera; revisão de segurança dos envios de arquivo.

#### Antiga 4.2 — Roteiro automático
**Fazer:** roteirista por API com fornecedor trocável, resposta em formato validado, teto de gasto mensal e só texto por padrão.
**Aceite:** 10 ideias viram roteiros válidos; o teto interrompe chamadas; custo por roteiro informado.

#### Antiga 4.3 — Atendimento a clientes
**Fazer:** só se a D2 permitir: coleta de fotos e autorização, aprovação do cliente, prazos de exclusão e entrega.
**Aceite:** termo revisado por advogado; licenças de todos os modelos lidas e aceitas; um cliente piloto do pedido à exclusão das fotos.


## 7. Prompt da próxima sessão

**Site, depois da Sala do Filme (2026-12-18):** "Leia `docs/fabrica.md`, parte 8, e `src/sala.ts`. Ligue a geração ao pedido, sem gastar: `scripts/video-pago.ts` passa a usar `Pedidos.iniciar` e o `Livro` do pedido no lugar do livro próprio, o resultado entra por `Salas.anexar`, e o painel chama a montagem (`src/montador.ts`) com os textos do cliente. Prove com cartelas e com o modo sem custo. Nada publicado na internet. Rode /security-review antes do commit."

**Atualização de 2026-12-18 (venda no Brasil), substitui o prompt de marketing logo abaixo:** depois da resposta do dono à BR1, a próxima sessão de loja (Sonnet, sem gasto) é: "Leia a resposta à BR1 em `docs/decisoes.md` e `venda/natal/README.md`. Ponha os preços aprovados em `venda/natal/parametros.json` e `venda/natal/landing/config.js`, rode `node venda/natal/gerar.ts` e confira as duas páginas num servidor local. Se o dono cortar os 7 dias nos Estados Unidos, ajuste os textos em inglês. Não publicar nem enviar nada."

**Atualização de 2026-12-18 (noite, marketing):** depois da resposta do dono à ficha M1 (a M2 já foi respondida), a próxima sessão de loja (Sonnet, sem gasto) é: "Leia `venda/natal/combos/00-posicionamento.md` (secção 6) e `venda/natal/README.md` (secção 'Dois regimes de venda'). Faça: (1) gerar as condições completas para os 3 níveis a partir de `venda/natal/fontes/03-condicoes.md`, alinhadas com a landing; (2) corrigir os brasileirismos do kit pt-PT ('rodada', 'checar', 'exclusão'); (3) preencher em `01-oferta-combos.md` o custo por vídeo inteiro quando estiver em `docs/testes-qualidade.md` e, se a margem ficar ruim ou com folga, escrever uma ficha sem mexer nos preços; (4) pôr na landing a lista de fornecedores que o dono conferir. Não publicar nem enviar nada."

**Atualização de 2026-12-18 (Sprint de Natal, versão 2):** a placa está com a A8 e os testes V1 (sotaque) e V2 (troca de rosto). A próxima sessão com placa é a **P1, "O Pai Natal da família" em pt-PT** (Opus): o prompt completo está em `projetos/natal/roteiro-pt-venda.md`, seção 5. Sem placa, a próxima é a **L2**: pôr na landing page os vídeos-modelo aprovados (os preços da ficha C2b já estão lá). O texto abaixo é do Sprint antigo.

Sprint de Natal em curso (seção 5). Três entregas podem ser abertas já, cada uma numa sessão; os prompts completos estão em cada entrega:

- **S1, licenças** (Sonnet, sem placa): "Execute a entrega S1 de docs/plano.md..."
- **S2, kit de venda em texto** (Sonnet, sem placa): "Execute a entrega S2 de docs/plano.md..."
- **S3, produção repetível do Dança** (Opus, usa a placa; só depois de a sessão da primeira encomenda terminar): "Execute a entrega S3 de docs/plano.md..."

S1 e S2 não tocam nos mesmos arquivos e podem correr ao mesmo tempo. Só uma sessão usa a placa. Antes de qualquer oferta com preço, o dono responde às fichas N1 a N5 de `docs/decisoes.md` e passa o portão de sábado, 19, às 20h.

Em pausa: A7b (voz), A8 (vídeo de Natal de demonstração) e a fase E fora do Sprint. Voltam em janeiro, depois do balanço (S5).
