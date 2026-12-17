// Entrega A3: personagens iguais em todas as cenas do vídeo de Natal.
// Edita quadros com o FLUX 3 Klein destilado (edição com várias imagens de referência), uma geração por vez,
// com o porteiro antes de cada uma e a memória liberada depois.
//
//   node scripts/quadros-a3.ts <tarefa> [seed]      (tarefas: ver TAREFAS abaixo; sem argumento lista)
//
// Imagens lidas e gravadas em projetos/natal/quadros/ (fora do Git). Saída: a3/<tarefa>_s<seed>.png.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { basename, join } from 'node:path';

const COMFY = process.env.COMFY_URL ?? 'http://127.0.0.1:8188';
const PASTA = 'projetos/natal/quadros';
const MP = 0.7979; // 688×1216 para 9:16

const ESTILO = 'photorealistic candid photograph, 35mm lens, shallow depth of field, natural skin texture with pores, warm tungsten light mixed with soft fairy-light glow, subtle film grain, vertical 9:16 frame, no text, no letters, no logos, no watermark';
const LURDES = 'Dona Lurdes, a 74-year-old Brazilian grandmother, short curly white hair, light-brown skin, round face with smile lines, small gold hoop earrings, sleeveless navy-blue dress with small white flowers';
const MARCIA = 'Márcia, a 46-year-old Brazilian woman, shoulder-length wavy dark-brown hair, tan skin, oval face, sleeveless plain red blouse, thin gold necklace';
const ROBERTO = 'Roberto, a 49-year-old Brazilian man, short black hair greying at the temples, neatly trimmed short beard, brown skin, plain light-green short-sleeve button-up shirt';
const TERNO = 'plain red velvet Santa suit with white fur trim, a wide black belt with a plain square silver buckle and white gloves';
const MASCARA = 'a full-head latex Santa Claus mask with rosy rubber cheeks, a fixed painted smile, an attached fluffy white beard and an attached red hat with a white pompom; the mask looks slightly fake and rubbery';
const MANTER = 'Keep the framing, pose, background, furniture, lighting and colors of the first image unchanged.';
const REF = (quem: string) => `Create a reference portrait photograph of the same person as in the first image: ${quem}. Chest-up, facing the camera, neutral relaxed expression, plain light grey studio background, soft even light. Keep the exact same face, facial features, skin tone, hair and clothes. ${ESTILO}`;

type Tarefa = { refs: string[]; prompt: string };
const TAREFAS: Record<string, Tarefa> = {
  // Referências de personagem (rosto canônico vindo do melhor quadro da A2).
  ref_lurdes: { refs: ['q2_s1203.png'], prompt: REF(LURDES) },
  ref_marcia: { refs: ['q4_s1402.png'], prompt: REF(MARCIA) },
  ref_roberto: { refs: ['q1_s1101.png'], prompt: `Create a reference portrait photograph of the man in the light-green shirt sitting on the right side of the table in the first image: ${ROBERTO}. Chest-up, facing the camera, neutral relaxed expression, plain light grey studio background, soft even light. Keep his face, skin tone, hair, beard and shirt. ${ESTILO}` },
  ref_zeca: { refs: ['q7_s1702.png'], prompt: `Create a reference portrait photograph of the same man as in the first image: Tio Zeca, a 52-year-old Brazilian man, stocky with a round belly, light-brown skin, short messy salt-and-pepper hair, thick black eyebrows, clean-shaven, flushed cheeks, wearing a ${TERNO}. Chest-up, facing the camera, calm closed-mouth smile, plain light grey studio background, soft even light. Keep the exact same face, facial features, skin tone and hair. ${ESTILO}` },
  // Quadros refeitos: base = composição escolhida na A2; demais imagens = referências de identidade.
  q1: { refs: ['q1_s1101.png', 'a3/ref_lurdes.png', 'a3/ref_marcia.png', 'a3/ref_roberto.png'], prompt: `Edit the first image. Replace the elderly woman at the head of the table with the woman from the second image, the woman in the red blouse with the woman from the third image, and the man in the green shirt with the man from the fourth image. Each keeps the exact face, hair, skin tone and clothes of their reference, with the same seated pose and hands resting on the table as in the first image. ${MANTER} ${ESTILO}` },
  q2: { refs: ['q2_s1203.png', 'a3/ref_lurdes.png'], prompt: `Edit the first image. Make the woman exactly the woman from the second image: same face, facial features, white curly hair, gold hoop earrings and navy-blue dress with small white flowers, keeping her suspicious raised eyebrow and head pose. ${MANTER} ${ESTILO}` },
  // Cena 2 em dois quadros-chave (entrega A4): o olhar para a cadeira, antes do corte para a fala.
  q2olhar: { refs: ['a3/q2.png'], prompt: `Edit the first image. The same woman now looks sideways toward an empty chair at the left edge of the table, outside the frame: her eyes and head turned slightly to the left, mouth closed, suspicious raised eyebrow. Same face, white curly hair, gold hoop earrings and navy-blue dress with small white flowers. Keep the framing, background, furniture, food, lighting and colors of the first image unchanged. ${ESTILO}` },
  q4: { refs: ['q4_s1402.png', 'a3/ref_marcia.png'], prompt: `Edit the first image. Make the woman exactly the woman from the second image: same face, facial features, wavy dark-brown hair, thin gold necklace and sleeveless plain red blouse, keeping her shocked half-open mouth, wide eyes and head pose. ${MANTER} ${ESTILO}` },
  q5: { refs: ['q5_s1502.png', 'a3/ref_lurdes.png'], prompt: `Edit the first image. Replace the elderly woman with the woman from the second image: same face, facial features, white curly hair, gold hoop earrings and navy-blue dress with small white flowers, keeping the astonished expression, gaze direction and head pose of the first image. ${MANTER} ${ESTILO}` },
  q8: { refs: ['q8_s1802.png', 'a3/ref_lurdes.png', 'a3/ref_marcia.png', 'a3/ref_roberto.png'], prompt: `Edit the first image. Replace the elderly woman on the left with the woman from the second image, the woman in the red blouse on the right with the woman from the third image, and the smiling man in the background with the man from the fourth image. Each keeps the exact face, hair, skin tone and clothes of their reference, laughing with the same poses and hands on the table as in the first image. ${MANTER} ${ESTILO}` },
  // Segundo passe só na Márcia dos planos de grupo (no passe com três referências ela herda o rosto da base).
  q8m: { refs: ['a3/q8.png', 'a3/ref_marcia.png'], prompt: `Edit the first image. Change only the woman in the red blouse on the right: give her exactly the face, facial features, wavy dark-brown hair and thin gold necklace of the woman from the second image, no earrings, still laughing with the same pose. Everyone else stays exactly the same. ${MANTER} ${ESTILO}` },
  q1m: { refs: ['a3/q1.png', 'a3/ref_marcia.png'], prompt: `Edit the first image. Change only the woman in the red blouse in the middle: give her exactly the face, facial features, wavy dark-brown hair and thin gold necklace of the woman from the second image, with the same calm expression and pose. Everyone else stays exactly the same. ${MANTER} ${ESTILO}` },
  q3: { refs: ['q3_s1302.png'], prompt: `Edit the first image. Make the man stocky with a round belly, wearing the same ${TERNO}, and make his head ${MASCARA}. ${MANTER} ${ESTILO}` },
  // Par da revelação: o q6b sai primeiro; o q6a é editado a partir dele (mesmo cenário, mesma luz).
  q6b: { refs: ['q6b_s1662.png', 'a3/ref_zeca.png', 'q3_s1302.png'], prompt: `Edit the first image. Replace the man's face and hair with the face and hair of the man from the second image: same facial features, salt-and-pepper hair, thick black eyebrows, clean-shaven, now sweaty with flushed red cheeks, panting with a relieved grin. The rubber mask he holds low in his right gloved hand must look exactly like the Santa mask worn in the third image (same rubber face, rosy cheeks, white beard, red hat with pompom), now empty. Keep his ${TERNO}. ${MANTER} ${ESTILO}` },
  q6a: { refs: ['a3/q6b.png', 'q3_s1302.png'], prompt: `Edit the first image. The same man is now wearing the rubber Santa mask over his whole head, exactly like the mask in the second image: ${MASCARA}. Both of his white-gloved hands hold the bottom edge of the mask under the white beard, about to pull it up; nothing in his hands. Same body, same ${TERNO}. ${MANTER} ${ESTILO}` },
  // Quadro do meio da revelação (entrega A5): máscara inteira erguida acima da cabeça, rosto já à mostra.
  q6m: { refs: ['a3/q6b.png', 'a3/q6a.png'], prompt: `Edit the first image. The same man now holds the empty rubber Santa mask up in the air just above his own head with both white-gloved hands, arms raised, elbows out, one hand on each side of the mask. The mask is one complete object, exactly like the one in the first image: rubber face with rosy cheeks, fluffy white beard hanging down, red hat with white fur trim and white pompom on top, facing the camera. His own face and messy salt-and-pepper hair are fully visible below the mask, same face as in the first image, calm, mouth closed. There is only one mask; nothing hangs at his side. Same body, same ${TERNO}. ${MANTER} ${ESTILO}` },
  q7: { refs: ['a3/q7_recorte.png', 'a3/ref_zeca.png'], prompt: `Edit the first image. Keep the same man, pose and expression, a big warm grin, sweat on his forehead, and make it a sharp, detailed medium close-up photograph; his face must match the man in the second image. Keep the framing, background, lighting and colors of the first image unchanged. ${ESTILO}` },
};

function porteiro(): void {
  // 1) youtubeGen (src/porteiro.ts, só leitura). Banco desligado = youtubeGen não renderiza (ver docs/porteiro.md);
  //    nesse caso o porteiro.ps1 confirma que não há ffmpeg/postgres dele rodando.
  const yt = execFileSync('node', ['--disable-warning=ExperimentalWarning', 'scripts/porteiro-vigia.ts', '--uma-vez'], { encoding: 'utf8', timeout: 30_000 });
  const ok = /youtubeGen livre/.test(yt) || /ECONNREFUSED/.test(yt);
  if (!ok) throw new Error(`porteiro (youtubeGen): ${yt.trim()}`);
  // 2) RAM >= 12 GB, ComfyUI vivo, fila vazia, nenhum ffmpeg/postgres de fora.
  try { console.log(execFileSync('powershell', ['-NoProfile', '-File', 'scripts/porteiro.ps1'], { encoding: 'utf8' }).trim()); }
  catch (e) { throw new Error(`porteiro: ${(e as { stdout?: string }).stdout ?? e}`); }
}

async function enviarImagem(caminho: string): Promise<string> {
  const nome = `a3_${basename(caminho)}`;
  const fd = new FormData();
  fd.append('image', new Blob([readFileSync(caminho)], { type: 'image/png' }), nome);
  fd.append('overwrite', 'true');
  const r = await fetch(`${COMFY}/upload/image`, { method: 'POST', body: fd });
  if (!r.ok) throw new Error(`upload ${caminho}: ${r.status}`);
  return ((await r.json()) as { name: string }).name;
}

function grafo(imagens: string[], prompt: string, seed: number, prefixo: string) {
  const g: Record<string, { class_type: string; inputs: Record<string, unknown>; _meta: { title: string } }> = {
    '1': { class_type: 'UNETLoader', inputs: { unet_name: 'flux3-image-klein-int8-convrot.safetensors', weight_dtype: 'default' }, _meta: { title: 'Modelo FLUX 3 Klein' } },
    '2': { class_type: 'CLIPLoader', inputs: { clip_name: 'qwen3vl_4b_int8_convrot.safetensors', type: 'flux3', device: 'default' }, _meta: { title: 'Codificador de texto' } },
    '3': { class_type: 'VAELoader', inputs: { vae_name: 'flux2-vae.safetensors' }, _meta: { title: 'VAE' } },
    '4': { class_type: 'CLIPTextEncode', inputs: { text: prompt, clip: ['2', 0] }, _meta: { title: 'Pedido de edição' } },
    '5': { class_type: 'ConditioningZeroOut', inputs: { conditioning: ['4', 0] }, _meta: { title: 'Negativo vazio' } },
    '6': { class_type: 'ReferenceMultiLatent', inputs: { positive: ['4', 0], negative: ['5', 0], vae: ['3', 0], resolution: 'resize', 'resolution.megapixels': MP }, _meta: { title: 'Imagens de referência' } },
    '7': { class_type: 'KSampler', inputs: { model: ['1', 0], positive: ['6', 0], negative: ['6', 1], latent_image: ['6', 2], seed, control_after_generate: 'fixed', steps: 16, cfg: 1, sampler_name: 'euler', scheduler: 'simple', denoise: 1 }, _meta: { title: 'Amostrador' } },
    '8': { class_type: 'VAEDecode', inputs: { samples: ['7', 0], vae: ['3', 0] }, _meta: { title: 'Decodificar' } },
    '9': { class_type: 'SaveImage', inputs: { images: ['8', 0], filename_prefix: prefixo }, _meta: { title: 'Salvar' } },
  };
  imagens.forEach((nome, i) => {
    g[String(10 + i)] = { class_type: 'LoadImage', inputs: { image: nome }, _meta: { title: `Referência ${i + 1}` } };
    g['6'].inputs[`images.image${i}`] = [String(10 + i), 0];
  });
  return g;
}

async function main(): Promise<void> {
  const [tarefa, seedTxt] = process.argv.slice(2);
  const t = TAREFAS[tarefa];
  if (!t) { console.log(`tarefas: ${Object.keys(TAREFAS).join(' ')}`); process.exit(tarefa ? 1 : 0); }
  const seed = Number(seedTxt ?? 3000);
  const saida = join(PASTA, 'a3', `${tarefa}_s${seed}.png`);
  for (const r of t.refs) if (!existsSync(join(PASTA, r))) throw new Error(`falta a referência ${r}`);
  porteiro();
  const imagens = [];
  for (const r of t.refs) imagens.push(await enviarImagem(join(PASTA, r)));
  const inicio = Date.now();
  const r = await fetch(`${COMFY}/prompt`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: grafo(imagens, t.prompt, seed, `natal_a3_${tarefa}`) }) });
  const env = (await r.json()) as { prompt_id?: string; error?: unknown; node_errors?: unknown };
  if (!env.prompt_id) throw new Error(`ComfyUI recusou: ${JSON.stringify(env).slice(0, 800)}`);
  let saidaImg: { filename: string; subfolder: string; type: string } | undefined;
  while (!saidaImg) {
    await new Promise((res) => setTimeout(res, 2000));
    const h = (await (await fetch(`${COMFY}/history/${env.prompt_id}`)).json()) as Record<string, { status?: { status_str?: string; messages?: unknown }; outputs?: Record<string, { images?: { filename: string; subfolder: string; type: string }[] }> }>;
    const item = h[env.prompt_id];
    if (item?.status?.status_str === 'error') throw new Error(`erro na geração: ${JSON.stringify(item.status.messages).slice(-800)}`);
    saidaImg = item?.outputs?.['9']?.images?.[0];
    if (Date.now() - inicio > 10 * 60_000) throw new Error('mais de 10 min sem resultado');
  }
  const q = new URLSearchParams(saidaImg);
  writeFileSync(saida, Buffer.from(await (await fetch(`${COMFY}/view?${q}`)).arrayBuffer()));
  await fetch(`${COMFY}/free`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ unload_models: false, free_memory: false }) });
  console.log(`${saida}  (${((Date.now() - inicio) / 1000).toFixed(0)} s)`);
}

main().catch((e) => { console.error(String(e instanceof Error ? e.message : e)); process.exit(1); });
