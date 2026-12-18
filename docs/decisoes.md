# Decisões

## Pendentes

Nenhuma ficha aberta. As fichas abaixo estão respondidas ou encerradas.

### DECISÃO D9 — Como tratar as tomadas com fala, que acertam 2 em cada 3 (encerrada: decisão técnica do maestro em 2026-12-17, opção A)

**O que você está aprovando:** a forma de produzir as cenas em que um personagem fala. Na opção recomendada, o padrão passa a ser: gerar até 3 versões de cada fala, descartar as defeituosas e usar a melhor, em vez de exigir que toda versão saia boa.

**Por que agora:** a entrega A4 pedia uma receita que desse certo em 3 de 3 tentativas. Com fala, isso não foi atingido. A conferência automática (A6), o acabamento (A7) e o vídeo de Natal (A8) dependem dessa resposta.

**Contexto que você precisa saber** (medido em 2026-12-17, salvo quando indicado):
- Cena testada: Dona Lurdes, pessoa inventada, diz "Cadê o Zeca? Vai perder a ceia de novo!".
- Tomada calada: 3 de 3 boas. Tomada com fala: as duas melhores receitas deram 2 de 3 cada uma. Nenhuma foi aprovada sem ressalva. A taxa vem de uma só frase e de um só personagem; com outros pode ser diferente.
- Defeitos das versões ruins: boca ou dentes que se deformam, ou o rosto parece o de outra pessoa por cerca de 1 segundo. Algumas receitas descartadas também escreveram legenda falsa na imagem.
- Cada tomada de 4 s leva cerca de 5 minutos de máquina. Três versões levam cerca de 15.
- Dobrar a resolução deixa o rosto mais fiel, mas a memória livre cai a 5,5–6,5 GB, abaixo do limite de segurança de 8 GB. Na resolução normal, as duas melhores receitas também deixam só 7,1 a 8,5 GB livres: há pouca folga. O PC não travou em nenhum teste.
- Os vereditos são de um revisor automático que olhou quadros parados. Ninguém ouviu o som destes clipes.

**Opções:**
- **A) Gerar até 3 versões e ficar com a melhor (recomendada).**
  - Ganho: usa o que já funciona; a A6 serve justamente para descartar as ruins.
  - Riscos: as 3 saírem ruins (~4% por cena, se cada tentativa for independente da outra; nas 6 falas do vídeo, ~20% de chance de isso acontecer em pelo menos uma; aí a cena vai para a revisão humana); a conferência automática deixar passar um defeito (chance média; você vê o vídeo antes de publicar).
  - Custo: nenhum dinheiro; até 3 vezes mais tempo de máquina nas falas. Dá para voltar atrás facilmente.
- **B) Testar antes o DFR,** outro modo de gerar do mesmo modelo, que pode reduzir a deformação.
  - Ganho: possível melhora na taxa; não há garantia.
  - Riscos: não ajudar (chance média) ou pesar mais na memória (chance média; o teste para se a RAM cair demais).
  - Custo: um download gratuito e cerca de 1 hora de máquina (inferência nossa). Se o acesso for negado, você precisa entrar no Hugging Face e aceitar o termo do LTX-2.5.
- **Reservas, se uma fala falhar nas 3:** pôr a voz fora de quadro ou sobre uma tomada calada, que passou em 3 de 3.
- **C) Baixar o limite de memória para 6 GB e gerar falas de 2 s em resolução dobrada.**
  - Ganho: o rosto mais fiel dos testes, mas só com 1 clipe.
  - Riscos: deixar o PC lento ou travar (chance média, impacto alto).
  - Custo: frases precisam ser partidas em pedaços de 2 s, cerca de 5 minutos cada. Dá para voltar atrás.

**Recomendação:** A. A taxa atual já permite um vídeo bom com seleção, sem download nem risco para o PC. O DFR fica guardado para o caso de a seleção não bastar.

**Segunda opinião:** dois agentes independentes (Fable e Opus), chamados pelo maestro, confirmaram a opção A e pediram as correções já feitas acima.

**Para ver antes de decidir:** o melhor clipe é `cenas/a4/corte_s4101.mp4` (5 s). Exemplos de defeito: `cenas/a4/c6_s4101.mp4` (rosto) e `cenas/a4/c3_s4103.mp4` (boca).

**Decisão (2026-12-17): opção A. Quem decidiu: maestro, verificada por 2 agentes. Não é resposta do usuário.** Regra: cada fala é gerada em até 3 seeds, parando na primeira aprovada; se as 3 falharem, vai à revisão humana. Motivo: a A6 já previa refazer até 2 vezes (rumo D5), dá para voltar atrás e não há gasto. O DFR fica de reserva (D6, item 5). A opção C está descartada: mexe no limite de RAM, e só o usuário poderia liberar. D9 encerrada.

### DECISÃO D6 — Downloads de modelos da fase A (respondida em 2026-12-17: opção A)

**O que você está aprovando:** quais modelos gratuitos baixar para o vídeo de Natal (fase A). Todos vêm de repositórios oficiais no Hugging Face e rodam no ComfyUI que já está instalado. Nada é pago. A voz em português depende de um custom node e fica para uma pergunta à parte (D7).

**Por que agora:** as entregas A1 a A6 (roteiro, quadros-chave, personagens, movimento, revelação da máscara, conferência automática) rodam **sem baixar nada**. O acabamento (A7) precisa destes modelos. Com a resposta agora, a A7 não para quando chegar a vez dela.

**Contexto que você precisa saber:**
- Espaço livre no disco C: 1,3 TB (fato: `df`, 2026-12-17). Mesmo baixando tudo (cerca de 45 GB), sobra muito.
- O que já roda sem download (fato: `local_check` do comfy-mcp). Isso inclui a edição de imagem com o FLUX3 Klein (`image_flux3_klein_distilled_image_edit`), primeiro e último quadro no LTX-2.5 (`video_ltx2_5_flf2v`) e o Qwen3-VL 4B (no modelo `llm_qwen3vl_text_gen`, trocando o 8B pelo 4B já instalado).
- Descoberta: o fluxo de vídeo que usamos desde a 1.2 (`workflows/ltx_i2v.json`) **já trabalha em dois estágios**, com o ampliador x2 entre eles (fato: nós 371 e 348 ativos). A ideia de que "o segundo estágio nunca foi usado" estava errada, e a deriva do laço da caixa (TQ4B) aconteceu com ele ligado. A A4 vai testar primeiro uma resolução final maior (0,6 MP) e movimento mais lento, sem baixar nada. O caminho DFR do LTX-2.5 (item 5 da tabela) fica como plano B.
- O repositório Lightricks/LTX-2.5 tem acesso condicionado (fato: API do HF, `gated: auto`). Para baixar o item 5 é preciso estar logado numa conta do Hugging Face e aceitar o termo. Essa parte é sua. O tamanho desses dois arquivos não pôde ser lido sem login (não verificado; inferência nossa: 0,5 a 2 GB no total, pelo ampliador espacial irmão, que tem 1,0 GB).
- Uso comercial: hoje vale a D2 (uso próprio, sem vender). A tabela anota a licença para a ficha de venda da fase D.

| # | Para quê (entrega) | Arquivos | GB | Licença (uso comercial?) | Modelo do ComfyUI |
|---|---|---|---|---|---|
| 1 | Suavizar movimento, RIFE (A7) | `rife_v4.26.safetensors` | 0,02 | RIFE: MIT, permite (inferência nossa; o repositório Comfy-Org/frame_interpolation não declara licença) | `utility_video_frame_interpolation` |
| 2 | Ampliar e limpar o vídeo, SeedVR2 3B (A7) | `seedvr2_3b_int8_convrot` + `seedvr2_ema_vae_fp16` | 3,96 | Apache-2.0, permite (fato: HF, Comfy-Org e ByteDance-Seed) | `utility_seedvr2_3b_int8_upscale_video` |
| 3 | Música original, ACE-Step 1.5 XL turbo (A7) | `acestep_v1.5_xl_turbo_bf16` + `ace_1.5_vae` + `qwen_0.6b_ace15` + `qwen_4b_ace15` | 19,88 | não verificado (o HF não declara; inferência nossa: MIT ou Apache-2.0, como o ACE-Step 1) | `audio_ace_step1_5_xl_turbo` |
| 4 | Efeitos sonoros, Stable Audio 3 Medium (A7) | `stable_audio_3_medium` + `t5gemma_b_b_ul2` (+ opcional `qwen3.5_2b_bf16`, 4,55, que só melhora o texto do pedido) | 10,41 (+4,55) | Stability AI Community License (fato: HF); permite venda com limite de faturamento anual (não verificado: ler o termo) | `audio_stable_audio_3_medium` |
| 5 | Plano B contra a deriva, LTX-2.5 DFR (A4) | `ltx-2.5-22b-ic-lora-pixel-spatial-upscaler-x2-1.0` + `ltx-2.5-latent-temporal-upscaler-x2-bf16-1.0` | não verificado (~0,5 a 2) | LTX-2.x Community License (fato: HF); a mesma do LTX-2.5 que já usamos; venda com condições (não verificado: ler o termo) | `video_ltx2_5_dfr_i2v` |
| 6 | Alternativa ao SeedVR2, RelayVSR x2 | `relayvsr_x2_lightx2v_int8_convrot` + `relayvsr_flash_vae_x2_fp32` | 5,29 | Apache-2.0, permite (fato: HF) | `utility_relayvsr_video_x2_upscale` |

- Custom node: nenhum dos itens 1 a 6 precisa (fato: `local_check`). A voz pt-BR com Chatterbox (`audio-chatterbox_tts_multilingual`) **precisa do custom node** `FL_ChatterboxMultilingualTTS` (fato). O pacote parece ser o ComfyUI_Fill-ChatterBox (não verificado). O modelo Chatterbox é MIT (fato: HF ResembleAI/chatterbox). Isso vira a ficha D7 quando chegar a vez da voz. Até lá, a A7 testa a fala nativa do LTX-2.5, que não precisa de nada.
- RAM: a máquina tem 32 GB e o ACE-Step XL soma cerca de 20 GB com dois codificadores de texto. Pode não caber junto com o resto (inferência nossa). Ele roda sozinho, com `free_memory` antes, e só se o porteiro deixar.

**Opções:**
- **A) Mínimo (recomendado):** aprovar agora só os itens 1 e 2 (RIFE e SeedVR2, cerca de 4 GB). Os itens 3, 4 e 5 ficam aprovados "se a entrega provar que precisa", e o maestro baixa um de cada vez na entrega que usa. O item 6 não é baixado.
  - Ganho: o mínimo de disco e de risco. Cada download tem motivo medido.
  - Riscos: a A7 pode precisar de um segundo download depois (chance média, impacto baixo: alguns minutos).
  - Custo: zero em dinheiro.
  - Dá para voltar atrás? Sim, é só apagar os arquivos.
- **B) Tudo da fase A agora:** os itens 1 a 5, cerca de 35 GB (40 com o opcional do item 4).
  - Ganho: nada para depois.
  - Riscos: baixar o que talvez não se use (chance média, impacto baixo).
  - Custo: zero em dinheiro, uns 40 GB de disco.
  - Dá para voltar atrás? Sim.
- **C) Nada por enquanto:** as entregas A1 a A6 seguem e a A7 para nesta ficha.
  - Ganho: nenhum download.
  - Riscos: a fase A atrasa (chance alta, impacto médio).
  - Custo: zero.
  - Dá para voltar atrás? Sim.

**Recomendação:** A. As entregas A1 a A6 não dependem desta ficha. Os downloads maiores (música, efeitos, DFR) só se pagam se o teste mostrar necessidade.

**Segunda opinião (fable):** concorda com a opção A, e as contas de tamanho fecham. Três ressalvas:
1. O SeedVR2 pode pesar na RAM, e a D4 já travou o PC. O primeiro teste deve ser um clipe de 3 s, com a guarda de RAM ligada (vale para a A7a).
2. A D4 baixou um arquivo do mesmo repositório condicionado. Vale conferir se o login e o termo já existem.
3. Repositórios da Stability costumam exigir aceite; conferir o item 4 antes de baixar. Conferido pelo maestro: Comfy-Org/stable-audio-3 não é condicionado (fato: API do HF, `gated: false`).

As licenças não verificadas (ACE-Step, RIFE) não impedem o uso próprio. Precisam ser lidas antes de qualquer venda.

**Se você não responder:** as entregas A1 a A6 seguem normalmente. Nada é baixado, e a A7 espera esta resposta.

**Responda:** "D6 A", "D6 B" ou "D6 C". Se escolher A ou B e quiser o item 5, faça login no Hugging Face e aceite o termo do LTX-2.5.

**Resposta (2026-12-17):** opção A. Palavras do usuário: "Vai baixando o necessário para executar." Itens 1 e 2 baixados no mesmo dia, com o SHA-256 igual ao publicado no Hugging Face, e já visíveis no ComfyUI. Itens 3, 4 e 5: cada um só é baixado quando a entrega que o usa mostrar que precisa, sem nova pergunta. O item 5 continua exigindo que o usuário entre no Hugging Face e aceite o termo, se o acesso ainda não existir. O item 6 não é baixado. Custom nodes seguem fora (D7). Itens 3 e 4 baixados em 2026-12-18, na A7c (SHA-256 conferido; licenças em `docs/audio.md`).

### DECISÃO D8 — Teste de fala realista em pt-BR (encerrada: aceita em 2026-12-17)

**O que você está aprovando:** um teste curto que prova se o PC consegue fazer vídeo realista com uma pessoa inventada falando português com a boca sincronizada, no nível do vídeo de novela que você mandou. Etapa 1: gerar 2 retratos e 4 clipes de 4 s com o que já está instalado, sem download, ~30 min de máquina. Etapa 2, só se a fala da etapa 1 falhar: baixar modelos gratuitos de voz e de sincronia labial (~20 GB no total) e gerar mais 1 ou 2 clipes, ~1 h de máquina. Nada é pago.

**Por que agora:** você mudou o foco para vídeo realista. A análise do seu exemplo mostrou que imagem, luz e câmera estão ao nosso alcance. O que decide se o caminho vale é a fala em português sincronizada, e isso só um teste mostra. Pela regra do projeto, gerar vídeo fora das entregas aprovadas precisa do seu ok.

**Contexto que você precisa saber:**
- Seu exemplo: 3 min, 720×1280, 40 tomadas de ~4,5 s, câmera quase parada, diálogo com boca sincronizada, sem legenda. A ferramenta usada não aparece no vídeo.
- Hoje o PC faz ~73 s de máquina por segundo de vídeo, em resolução baixa (0,30 MP). Um episódio de 3 min levaria uma noite inteira de máquina.
- O modelo de vídeo instalado (LTX-2.5) já gera som e fala junto com a imagem, mas ninguém testou português nele. Se ele falar bem, não precisa baixar nada.
- Plano B da fala: voz Chatterbox (licença MIT, precisa de custom node, por isso pede o seu ok, igual à D7) + InfiniteTalk sobre o Wan 2.1 14B (Apache 2.0, uso comercial livre). Na placa AMD ele é bem mais lento: ~5 a 15 min por segundo de vídeo [estimativa].
- Regras mantidas: pessoa inventada e adulta, uma geração por vez, porteiro antes de cada geração.

**Opções:**
- **A) Só a etapa 1 agora (recomendado):** ~30 min de máquina, sem download. Se a fala falhar, volto com o plano B já medido para você aprovar.
- **B) Etapas 1 e 2 já aprovadas:** a etapa 2 roda sozinha se a 1 falhar. Baixa ~20 GB e instala o custom node do Chatterbox.
- **C) Não testar agora:** a fase A segue sem fala sincronizada, só com narração e música.

**Riscos:** A: nenhum além de ~30 min de PC ocupado. B: 20 GB de disco e um custom node novo no ComfyUI (pode pedir atualização de dependências). C: o foco realista fica sem resposta.

**Recomendação:** A. Ela custa pouco e responde a pergunta principal sem instalar nada.

**Segunda opinião:** não foi rodada nesta sessão, por causa do limite semanal do plano Claude em 96%. Rodar antes de apresentar.

**Se você não responder:** nada é gerado nem baixado; as entregas A1 a A3 seguem.

**Responda:** "D8 A", "D8 B" ou "D8 C".

**Resposta (2026-12-17):** opção A, fala em português do Brasil. Palavras do usuário, repassadas pelo maestro: "Sim, português do BR". Autoriza gerar os 2 retratos e os 4 clipes da etapa 1, sem download.

**Aceite do teste (2026-12-17):** o usuário ouviu os 4 clipes de `cenas/rr/` e respondeu "Sim, serve". A fala em pt-BR gerada pelo LTX-2.5 (áudio nativo, a partir de retrato FLUX3 Klein) está aprovada. A opção B (Chatterbox + InfiniteTalk) fica dispensada por ora. D8 encerrada.

## Decididas

| Data | Assunto | Decisão | Quem decidiu |
|---|---|---|---|
| 2026-12-18 | Prioridade no PC (inverte a de 2026-12-16) | **O memesGen tem prioridade total no PC.** Nada que exija memória roda sem permissão deste projeto. O youtubeGen continua somente leitura para nós, mas não bloqueia mais as gerações. Os limites de RAM (porteiro) continuam valendo para não travar o PC. Palavras do usuário: "o youtubeGen acaba de perder prioridade, prioridade do PC é total deste projeto, ninguém executa nada que exija memória sem a permissão deste projeto." e "youtubeGen é longo prazo, isso daqui é retorno imediato." Substitui a linha de 2026-12-16 e a parte "só sobras do youtubeGen" da D1. Pendente no código: porteiro e `src/youtubegen.ts` deixam de bloquear por causa do youtubeGen (entrega I2) | usuário |
| 2026-12-17 | D9 — tomadas com fala | Opção A: até 3 seeds por fala, parando na primeira aprovada; se as 3 falharem, revisão humana. DFR de reserva; opção C (baixar o limite de RAM) descartada | técnica — maestro, verificada por 2 agentes |
| 2026-12-17 | D9 — revisor de rosto e boca | A conferência local (Qwen3-VL 4B, A6) não vê rosto trocado nem boca deformada (0 de 6 nos clipes rotulados da A4). Para rosto e boca, quem peneira é a própria sessão do Claude Code: extrai quadros e recortes grandes do rosto (~8 por segundo nas falas, comparando com o quadro inicial) e chama um subagente revisor Fable, somente leitura, que não sabe qual é a versão boa, como foi feito na A4 e na A5. Não tem custo de API (assinatura do Claude). A conferência local segue para texto falso, mãos e objetos. Limite: a geração noturna sem ninguém (I3) não tem esse revisor; nela, as falas ficam para revisão no dia seguinte | técnica — decidida pelo maestro |
| 2026-12-17 | D6 — downloads da fase A | Opção A ("Vai baixando o necessário para executar."): RIFE v4.26 e SeedVR2 3B baixados (~4 GB); música, efeitos e plano B da deriva só quando a entrega provar que precisa; custom nodes fora | usuário |
| 2026-12-17 | D8 — fala realista em pt-BR | Opção A; teste aceito ("Sim, serve"): a fala sai do LTX-2.5 com a imagem, sem download; opção B dispensada por ora | usuário |
| 2026-12-17 | D5 — novo rumo | **Estúdio de vídeos curtos em 4 fases** (A provar a qualidade com um vídeo de Natal; B pessoas reais com consentimento; C institucional; D produto). Qualidade profissional, personalização, baixo custo. Palavras do usuário: "Aprovo o rumo e vamos executar até queimar o ultimo token." Mantém D1, D2 e D4; suspende D3 | usuário |
| 2026-12-17 | D1 — geração noturna | Opção C: memes sem fotos de pessoas reais rodam sozinhos de 0h às 7h (só sobras do youtubeGen); com pessoas exigem ok do usuário; nada é publicado sozinho | usuário |
| 2026-12-17 | D2 — uso próprio ou venda | Opção A: uso próprio e de conhecidos que autorizaram, sem cobrar; venda só após provar qualidade, conferir licenças e revisar o termo com advogado; preferir modelos que permitem venda | usuário |
| 2026-12-17 | D3 — roteirista | **Suspensa pela D5 (2026-12-17):** o roteiro passa a ser escrito pela própria sessão do Claude Code, sem custo de API, a partir do `/meme`. Antes: opção B, API da OpenAI desde já. Pendente antes de ativar (entrega 4.2): teto mensal em US$ e criação da chave pelo usuário (nunca colada no chat; guardada em arquivo local fora do Git) | usuário |
| 2026-12-17 | D4 — decodificador leve | Opção A: pode baixar `ltx-2.5-video-vae-conv-bf16.safetensors` (1,35 GB) do repositório oficial Lightricks/LTX-2.5 para testar 1 clipe de 5 s; nada mais é baixado | usuário |
| 2026-12-17 | D4 — resultado do teste | Decodificador leve **reprovado**: 2 tentativas, a RAM livre caiu a 0,2–0,4 GB e na 1ª o PC travou; manter `ltx-2.5-video-vae-bf16`. Não repetir. Ver `docs/viabilidade.md` 3.1 | técnica — maestro |
| 2026-12-16 | Prioridade no PC | **Substituída em 2026-12-18** (o memesGen passou a ter prioridade). Antes: youtubeGen sempre tem prioridade; memes só com autorização expressa ou de noite | usuário (pedido original) |
| 2026-12-16 | Fotos de pessoas | Só adultos, ou menores com autorização do responsável, que aceitaram participar | usuário (pedido original) |
| 2026-12-16 | Conteúdo e nodes | Personagens originais, sem copiar marcas; custom nodes só com ok; uma geração por vez | usuário (pedido original) |
| 2026-12-16 | Endereço do ComfyUI | 8188, conferido a cada início, no lugar de 8000 | técnica — decidida pelo maestro |
| 2026-12-16 | Fila automática | Fala direto com a API do ComfyUI; o MCP fica para uso com o Claude presente | técnica — decidida pelo maestro |
| 2026-12-16 | Sinal do youtubeGen | Ler as travas e as filas de render no Postgres, em modo somente leitura; na dúvida, não gerar | técnica — decidida pelo maestro |
| 2026-12-16 | ComfyUI da fila automática | Processo próprio, com a instalação existente, para poder encerrá-lo; o Desktop do usuário nunca é fechado | técnica — decidida pelo maestro |
| 2026-12-16 | Base do serviço | TypeScript e SQLite, só em `127.0.0.1` | técnica — decidida pelo maestro |

## Decisões que podem surgir

- **Comprar RAM:** só com as medições da entrega 1.2.
- **Mudar o produto:** só se a semelhança do rosto reprovar na entrega B2.
- **D7 — custom node de voz (Chatterbox):** quando a A7 chegar à voz pt-BR.
- **Venda (rever a D2):** ficha depois da fase A, com as licenças da D6 lidas.
