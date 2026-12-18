---
description: Da ideia ao meme em vídeo pronto (cenas escritas, ok do usuário, geração local no ComfyUI, junção com ffmpeg)
argument-hint: <ideia do meme> [--em-seco]
---

# /meme — da ideia ao vídeo pronto

Ideia do usuário: $ARGUMENTS

Regras permanentes (CLAUDE.md): uma geração por vez; só ComfyUI local (127.0.0.1:8188), sem Comfy Cloud, `COMFY_API_KEY` ou nós de parceiros; nenhum custom node sem perguntar; personagens originais, sem marcas de outros; o PC tem prioridade total deste projeto (2026-12-18); youtubeGen (`C:\Projects\youtubeGen`) é somente leitura e não bloqueia mais. Nada de `fotos/`, `musicas/`, `cenas/` ou `prontos/` vai ao Git.

Pastas: `fotos/` (fotos autorizadas), `musicas/`, `cenas/<meme>/` (cenas prontas e estado), `prontos/` (resultado). `<meme>` = nome curto sem acentos, ex. `2026-12-17-gato-ninja`.

## 1. Escrever as cenas (nada vai ao ComfyUI ainda)

1. Crie `cenas/<meme>/meme.json` com `"ok": false` e a lista de cenas. Cada cena tem: `n`, `texto` (o que acontece e o som/fala, em inglês, no estilo do prompt do LTX: uma ação, câmera, som ambiente; sem texto na tela), `duracao` (5 s por padrão), `imagem_inicial` (cena 1: arquivo em `fotos/` ou imagem de personagem original; cenas seguintes: `"ultimo-quadro"`, que usa o último quadro da cena anterior para manter o personagem), `seed`, `estado` (`pendente`).
2. Formato vertical 9:16, 5 s por cena, 24 quadros/s, com som. 3 cenas por padrão (~6 min cada neste PC).
3. **Fotos de pessoas:** para cada foto, pergunte ao usuário, antes de usá-la, se a pessoa é adulta (ou menor com autorização do responsável) e se aceitou participar. Sem "sim" explícito a foto não entra. Até a entrega 2.2 isto é só pergunta no chat; não guarde a foto fora de `fotos/`. Nunca celebridades nem pessoas sem autorização; nada sexual ou humilhante; personagens e marcas de outros são recusados.
4. **Mostre ao usuário** as cenas (texto, duração, tempo estimado = 6 min × cenas) e peça o ok. **Pare e espere o ok explícito.** Sem ok, `ok` continua `false`, nada é enviado ao ComfyUI e o comando termina. Mudou o roteiro depois do ok → peça de novo.
5. `--em-seco`: faça só os passos 1 a 4 e encerre dizendo que nada foi enviado.
6. Com o ok: grave `"ok": true`, `"ok_em"` (data) e `"ok_de"` (as palavras do usuário).

## 2. Gerar, uma cena por vez (só com `ok: true`)

Para cada cena com `estado` ≠ `pronta`, em ordem:

1. **Porteiro:** `powershell -File scripts/porteiro.ps1`. Se bloquear (youtubeGen renderizando, RAM livre abaixo de 12 GB, fila do ComfyUI ocupada, ComfyUI fora), espere e tente de novo; depois de alguns minutos, pare e avise o motivo. Falha isolada de consulta não é servidor morto: o script já tenta 3 vezes.
2. Imagem inicial: cena 1 = a imagem escolhida (envie com `upload_file`, absoluto); cenas seguintes = `powershell -File scripts/ultimo-quadro.ps1 -Video cenas\<meme>\cena-0N.mp4 -Saida cenas\<meme>\q-0N.png` da cena anterior e `upload_file`.
3. Copie `workflows/ltx_i2v.json` para `cenas/<meme>/wf-0N.json` e ajuste com `set_workflow_slot` (`stdout=false` no arquivo copiado): `395.image` = imagem enviada, `398.value` = texto da cena, `398.value_2` = duração (s), `398.noise_seed` = seed, `403.aspect_ratio` = `9:16 (Portrait Widescreen)`, `403.megapixels` = 0.3, `398.value_1` = false (sem prompt_enhance), `75.filename_prefix` = `video/memesGen_<meme>_0N`.
4. `run_workflow(wait=false)`, depois `job(action="wait")` em rodadas curtas (~25 s). Uma falha de consulta isolada não é falha da geração: confirme com `job status`/`/queue` antes de concluir algo.
5. Pronto: `fetch_outputs` com `out_dir` = `cenas/<meme>/`, renomeie para `cena-0N.mp4`, marque `estado: pronta` em `meme.json`. Chame `free_memory` ao fim de CADA cena e espere ~6 s antes do porteiro (sem isso a RAM livre fica em ~5 GB e ele bloqueia).
5b. **ComfyUI caiu no meio** (`server_not_running`, porta 8188 sem resposta; já ocorreu com falha de GPU `unspecified launch failure` na 3ª geração seguida): confira `comfyui.log`, relance o servidor do Desktop (python do `.venv` da instalação, `main.py --port 8188` com os mesmos argumentos do `app.log`; o caminho do yaml tem espaço, então vai entre aspas), suba até responder, rode o porteiro e repita só a cena que caiu (1 nova tentativa). Pare no fim o processo que você relançou.
6. **Falha no meio:** marque a cena como `falhou` com o motivo; as prontas ficam. Rodar `/meme` de novo com a mesma pasta retoma da primeira cena não pronta, sem refazer as outras.
7. O usuário pediu para parar, ou o youtubeGen precisou do PC: `job(action="cancel")` + `free_memory`, e devolva o PC.

## 3. Juntar

`powershell -File scripts/juntar.ps1 -Cenas cenas\<meme> -Saida prontos\<meme>.mp4` — junta `cena-*.mp4` em 1080×1920 (9:16) com o som das cenas. Confira com `ffprobe` (vertical, com faixa de áudio, duração ≈ soma das cenas). Música de `musicas/` ainda não entra (entrega 3.2).

Ao final diga: caminho do vídeo, duração, e o que o usuário precisa conferir ao assistir (imagem e som).
