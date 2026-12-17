# Referência realista: análise do vídeo do usuário (2026-12-17)

Pedido do usuário: "Esquece o laço o bonequinho que abre a caixa o foco é videos realistas." Ele mandou um vídeo de exemplo do nível desejado. O arquivo é de terceiros: ficou em `Downloads`, fora do repositório. Os quadros extraídos ficaram só no scratchpad da sessão.

## 1. Ficha técnica (ffprobe e ffmpeg)

| Item | Valor |
|---|---|
| Arquivo | "Episódio 14 da nossa novela das 19…Vídeo produzido com Inteligência Artificial. Utilizei o….mp4" |
| Duração | 2 min 59 s (178,8 s) |
| Imagem | H.264, 720×1280 (9:16, 0,92 MP), 30 fps, ~1,05 Mb/s |
| Áudio | AAC 44,1 kHz estéreo; média -17,7 dB, pico -0,1 dB; só 8 pausas acima de 0,4 s, ou seja, som quase contínuo |
| Cortes | 39, pela detecção de cena com limiar 0,3: 40 tomadas, média de 4,5 s |
| Tomadas | A maioria tem de 1,5 a 6 s. Quatro passam de 12 s (≈13, 12,5, 17 e 15,6 s); podem ter cortes suaves que a detecção não pegou. |

## 2. Análise visual (15 quadros em tamanho reduzido)

- **Realismo:** nível comercial. Pele com poros, barba e suor, cabelo fio a fio, luz de "hora dourada" e noturna com bokeh e cor de cinema. As mãos aparecem pouco e, quando aparecem, estão certas: um dedo apontando, mão no cabelo, celular na mão. Novela de praia no Havaí, com vários atores.
- **Consistência:** os mesmos personagens voltam em tomadas diferentes, de dia e de noite, com roupa, rosto e adereços iguais (a mulher de vermelho, o homem de peruca loira, o homem de cabelo longo com flor). Há indícios fortes de quadros-chave de referência por personagem.
- **Câmera:** quase sempre fixa ou com movimento leve (plano e contraplano de novela, close e plano médio). Há tomadas de ação noturnas, como uma briga e uma caminhonete partindo.
- **Fala:** diálogo com sincronia labial. A boca muda entre quadros com 0,3 s de intervalo, coerente com a fala. Não é narração. Sem ouvir o vídeo, não dá para separar a música de fundo.
- **Acabamento:** sem legendas na tela; só a marca d'água "MIRANHA STUDIOS" no canto. Edição de novela, com corte a cada ~4,5 s.
- **Defeitos visíveis:** quase nenhum nos quadros vistos. O risco típico (mãos, deriva de objetos) é evitado com tomadas curtas e câmera parada. Alguns personagens parecem sósias de atores conhecidos (paródia); pela nossa regra, usaríamos só pessoas inventadas.
- **Ferramenta usada:** nenhum quadro a revela, e o título vem cortado em "Utilizei o…". Uma busca na web pelo estúdio também não encontrou nada. Pelo nível (rosto, fala sincronizada nativa e 9:16 a 720p), o resultado é típico de serviços pagos de vídeo com áudio nativo [inferência; não verificado].

## 3. Comparação com o que temos

O que temos: FLUX3 Klein (imagem), LTX-2.5 22B destilado int8 (vídeo com áudio nativo, i2v, t2v e primeiro e último quadro), ampliador latente x2, Qwen3-VL. Medido aqui (`docs/testes-qualidade.md`): ~3 min 40 s por clipe de 3 s a 0,30 MP, ou seja, **~73 s de máquina por segundo de vídeo**. Resolução maior ainda não foi medida. Com 0,6 MP, a estimativa é de 2 a 2,5 vezes mais [inferência].

| Aspecto | Confiança | O que é preciso |
|---|---|---|
| Rosto, pele e luz realistas na imagem parada | **alta** | FLUX3 Klein já instalado, com prompt fotográfico (lente, luz, grão). Não foi gerada imagem nesta sessão (limite semanal do plano em 96%). |
| Realismo em movimento | **média** | LTX-2.5 i2v a partir de quadro-chave realista. 0,30 MP fica abaixo da referência (0,92 MP): testar 0,6 MP e depois ampliar (SeedVR2, item 2 da D6). |
| Mesmos personagens em muitas tomadas | **média** | Um quadro-chave por tomada, gerado a partir de uma ficha do personagem. Para manter o rosto: Qwen Image Edit (download) ou o primeiro e último quadro do LTX. É a entrega A3. |
| Câmera fixa ou leve, tomadas de 2 a 6 s | **alta** | Exatamente o que o LTX faz bem. A lição do TQ4B vale: deriva aparece em ação com objeto que muda; tomadas de novela (rosto falando) são o caso fácil. |
| Tomadas longas (12 a 17 s) | **baixa** | Mais de 5 s derruba a RAM (clipe de 5 s deixou 1,9 a 3,5 GB livres). Evitar: dividir em contraplanos. |
| Fala em pt-BR com sincronia labial | **baixa a média (não provada)** | Caminho 1: o áudio nativo do LTX-2.5 com a fala no prompt. Não achei teste em português; a sincronia varia com a seed. Caminho 2: voz pronta (Chatterbox multilíngue, com custom node, D7) + sincronia labial por áudio (InfiniteTalk sobre Wan 2.1 14B, ou áudio para vídeo do LTX, se houver template local). |
| Música e ambiente | **média** | Áudio nativo do LTX para o ambiente; música com ACE-Step ou Stable Audio (D6, itens 3 e 4). |
| Legendas e acabamento | **alta** | ffmpeg (já usado no `/meme`); cor e marca d'água também. |
| Volume: 3 min de novela | **média** | 40 tomadas × ~4,5 s ≈ 3 a 4 h de máquina a 0,30 MP, ou 7 a 9 h a 0,6 MP, sem contar refações (multiplicar por 2 ou 3). Só viável com a fila noturna (I2 e I3). |

**AMD e ROCm (RX 7900 XTX):** os aceleradores de atenção mais usados (SageAttention, FlashAttention 2 e 3) e os nós com kernels CUDA próprios não rodam ou rodam mal. A placa não tem FP8 nativo: modelos FP8 rodam convertidos, mais lentos. Os LoRAs de destilação e o int8 já instalados são o caminho certo. Wan 2.1 e 2.2 14B (base do InfiniteTalk e do S2V) devem ficar em **~5 a 15 min por segundo de vídeo** a 480p nesta placa [estimativa, não medida], muito mais lentos que o LTX.

**Veredito:** imagem e câmera do nível da referência estão ao nosso alcance localmente, em tomadas curtas de 2 a 5 s. O ponto fraco que decide a viabilidade é a fala em pt-BR com sincronia labial, que ainda não foi testada. Os 3 minutos completos custam uma noite de máquina por episódio.

## 4. Teste mínimo proposto (precisa do ok do usuário: D8)

Objetivo: uma tomada de 4 s, 9:16, com uma pessoa inventada (adulta) em close, falando a frase em pt-BR "Eu não acredito que você fez isso comigo de novo."

- **Etapa 1, sem download.** FLUX3 Klein: 2 retratos realistas, ~10 s cada. Depois o LTX-2.5 i2v com a fala no prompt ("speaks in Brazilian Portuguese: …"), em 3 seeds a 0,30 MP e 1 seed a 0,6 MP. Tempo: ~4 × 4 a 8 min ≈ **25 a 30 min** de máquina, uma geração por vez, com o porteiro. Aceite: palavras inteligíveis em português, boca em sincronia, rosto sem deriva, nota do usuário.
- **Etapa 2, só se a 1 falhar na fala.**
  - Voz: Chatterbox multilíngue (licença MIT, ~3 GB [estimativa], precisa de custom node: D7).
  - Sincronia labial: InfiniteTalk (Apache 2.0, ~2,5 GB) sobre o Wan 2.1 i2v 14B quantizado (Apache 2.0, ~15 a 17 GB) e o wav2vec em chinês (~1 GB), ou o template local de áudio para vídeo do LTX, se existir (sem modelo novo).
  - Tempo: ~30 a 60 min para 4 s [estimativa].
  - Tamanhos a confirmar pelo `search_models` antes de baixar.
- Registro em `docs/testes-qualidade.md`, na mesma tabela, com tempo e RAM mínima.

## 5. Resultado do teste, etapa 1 (2026-12-17, D8 opção A)

Feito sem baixar nada e sem custom node novo, um clipe por vez. Antes de cada clipe o porteiro deu LIBERADO, e um guarda de RAM interrompia a geração abaixo de 0,8 GB livres.

- **Retratos (FLUX3 Klein, 688×1216):**
  - `rr_retrato_a`: mulher brasileira inventada, ~38 anos, cozinha à noite, seed 5101, 17,8 s.
  - `rr_retrato_b`: homem brasileiro inventado, ~42 anos, varanda, seed 5202, 8,2 s.
  - Os dois parecem fotografia: pele com textura, luz coerente, nenhum defeito visível.
  - Os 4 clipes usaram o retrato a.
- **Clipes:**
  - Workflow `workflows/ltx_i2v.json`, LTX-2.5 22B distilled int8, i2v, 4 s, 24 fps, 9:16, áudio nativo, `prompt_enhance` desligado.
  - Prompt: close-up, olhando para a câmera, "says clearly in Brazilian Portuguese: «Eu não acredito que você fez isso comigo de novo.»", câmera parada, sem música.

| Clipe | Seed | Resolução | Tempo | RAM livre mín. | Fala (sem silêncio) | Volume médio/pico |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 7101 | 0,30 MP (384×704) | ~4 min 50 s | 7,1 GB | 0,63–3,73 s | -20,1 / -3,6 dB |
| 2 | 7202 | 0,30 MP | ~4 min 50 s | 7,6 GB | 0,37–3,42 s | -20,3 / -5,6 dB |
| 3 | 7303 | 0,30 MP | ~4 min 50 s | 7,7 GB | 0,27–3,69 s | -20,0 / -6,9 dB |
| 4 | 7404 | 0,60 MP (576×1024) | ~10 min | 6,0 GB | 0,98 s até o fim | -23,4 / -7,4 dB |

Avaliação feita por quadros (3 a 4 por segundo) e pelo áudio medido. Não ouvi os clipes: esta sessão não tem como escutar e não há transcritor local instalado.

- **Rosto estável e realista:** sim, nos 4. Rosto, cabelo, brincos, roupa e cozinha continuam iguais ao retrato do começo ao fim. Não aparece deformação nem troca de identidade. Mãos não entram no quadro.
- **Boca acompanha a fala:** provável. A boca se move só no trecho com voz e fecha nos silêncios do começo e do fim. As formas variam (aberta, dentes, lábios em "o" e "u"), como numa fala. A sincronia sílaba por sílaba só dá para confirmar assistindo.
- **Fala inteligível em pt-BR:** não confirmado. A duração bate com a frase (13 sílabas em ~3,1 s, ritmo normal de fala). Se as palavras saíram em português claro ou viraram "quase português", só ouvindo.
- **Expressão:** mágoa e indignação, coerentes com a frase. Nos clipes 1 e 4 a atuação fica um pouco exagerada, com caretas.
- **Clipe 4 (0,6 MP):** mais nítido, mas a fala começa tarde (0,98 s) e vai até o último quadro, então a frase pode ter sido cortada. Custa o dobro do tempo e a RAM chegou mais perto do limite.

**Veredito provisório:**
- A imagem passou: rosto realista e estável, boca mexendo no tempo da voz.
- A 0,30 MP o clipe de 4 s sai em menos de 5 min, o que serve para produzir.
- O 0,6 MP não compensa para cenas de fala de 4 s. Melhor gerar a 0,30 MP e, se for preciso, ampliar depois.
- A opção B (Chatterbox + InfiniteTalk, com download e custom node) **só será necessária se o usuário, ao ouvir, não entender a frase ou achar o sotaque ruim**. Se a fala estiver clara, o LTX sozinho resolve a fala com rosto, e a D6 fica para quando houver voz fixa de personagem.

**Aceite do usuário (2026-12-17):** ele ouviu os 4 clipes em `C:\Projects\memesGen\cenas\rr\` e respondeu "Sim, serve". A fala em pt-BR pelo LTX-2.5 está aprovada para produção: retrato FLUX3 Klein → LTX-2.5 i2v a 0,30 MP, com a fala no prompt ("says clearly in Brazilian Portuguese: «…»"), uma frase curta por tomada. A opção B (Chatterbox + InfiniteTalk) fica dispensada por ora.
