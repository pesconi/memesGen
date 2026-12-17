// Entrega A5: revelação da máscara (cena 6 do vídeo de Natal) com o LTX-2.5 local.
// Monta o grafo do modelo `video_ltx2_5_flf2v` (um estágio, quadros-guia com LTXVAddGuide) em formato de API e gera UM
// clipe: pega a trava da placa, passa pelo porteiro, gera vigiando a RAM e o youtubeGen, baixa, libera a memória e
// solta a trava.
//
//   node scripts/revelacao-a5.ts <tarefa> <seed> [largura] [altura]      (sem argumento lista as tarefas)
//   node scripts/revelacao-a5.ts <quadro> <seed>                         (edição de imagem com o FLUX3 Klein)
//
// Lê de projetos/natal/quadros/a3/ e cenas/a5/, grava em cenas/a5/ (tudo fora do Git).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { setTimeout as esperar } from 'node:timers/promises';

const COMFY = 'http://127.0.0.1:8188';
const TRAVA = '.claude/retomada/gpu.lock';
const SAIDA = 'cenas/a5';
const A3 = 'projetos/natal/quadros/a3';
const FPS = 24;
const RAM_MIN_GB = 0.8;

const CENA = 'Photorealistic live-action footage, warm tungsten light and fairy lights, natural skin texture. Static camera, fixed framing, one continuous shot, no cuts, no zoom. A stocky man in a red velvet Santa suit with white fur trim and white gloves stands in the open veranda doorway.';
const SOM = 'The suit, the belt, the doorway and the background stay exactly the same throughout. Sound of stretching rubber, then a relieved breath. No speech. No music.';

/** Quadro-guia: imagem presa a um instante do clipe (segundos; 'fim' = último quadro). */
type Guia = { imagem: string; em: number | 'fim'; forca: number };
type Tarefa = { segundos: number; guias: Guia[]; prompt: string };
const TAREFAS: Record<string, Tarefa> = {
  flf: {
    segundos: 4,
    guias: [{ imagem: `${A3}/q6a.png`, em: 0, forca: 0.7 }, { imagem: `${A3}/q6b.png`, em: 'fim', forca: 0.7 }],
    prompt: `${CENA} He is wearing a full-head rubber Santa Claus mask with an attached white beard and red hat, and both gloved hands grip the bottom edge of the mask under the beard. He slowly pulls the whole mask straight up over his chin, his mouth, his nose and his forehead in one smooth continuous motion; the rigid rubber mask, beard and hat move together as a single solid object and come off over the top of his head, uncovering the real face of a sweaty 52-year-old man with short messy salt-and-pepper hair and thick black eyebrows. Then he lowers the empty mask to his side in one hand, still in one piece, breathes out with relief and grins. ${SOM}`,
  },
  // Com o quadro do meio (q6m: máscara inteira erguida), para a máscara não virar um tufo enquanto passa pela cabeça.
  meio: {
    segundos: 5,
    guias: [{ imagem: `${A3}/q6a.png`, em: 0, forca: 0.7 }, { imagem: `${A3}/q6m.png`, em: 2, forca: 0.7 }, { imagem: `${A3}/q6b.png`, em: 'fim', forca: 0.7 }],
    prompt: `${CENA} He is wearing a full-head rubber Santa Claus mask with an attached white beard and red hat, and both gloved hands grip the mask under the beard. He slowly lifts the whole mask straight up; the rubber face, the beard and the red hat rise together as one rigid object, uncovering first the chin, then the mouth, then the eyes and the short messy salt-and-pepper hair of a sweaty 52-year-old man with thick black eyebrows. He holds the complete empty mask up in the air above his head with both hands for a moment, its painted face still facing the camera. Then he lets go with one hand and slowly lowers the complete mask to his side in the other hand, breathes out with relief and grins. ${SOM}`,
  },
  // Primeira metade, refeita: termina com a máscara erguida e a cabeça do tio na altura real (quadros com mais topo).
  subida: {
    segundos: 3,
    guias: [{ imagem: `${SAIDA}/q6a_alto.png`, em: 0, forca: 0.7 }, { imagem: `${SAIDA}/q6m_alto.png`, em: 2, forca: 0.9 }, { imagem: `${SAIDA}/q6m_alto.png`, em: 'fim', forca: 0.9 }],
    prompt: `${CENA} He is wearing a full-head rubber Santa Claus mask with an attached white beard and red hat, and both gloved hands grip the mask under the beard. He lifts the whole mask straight up off his head; the rubber face, the beard and the red hat rise together as one rigid object, uncovering first his neck and chin, then the mouth, the nose, the eyes and the short messy salt-and-pepper hair of a sweaty 52-year-old man with thick black eyebrows. His head and shoulders stay at the same height the whole time; only his arms and the mask move. He ends holding the complete empty mask up in the air above his head with both hands, its painted face still facing the camera, and smiles with relief. ${SOM}`,
  },
  // Segunda metade do plano B (corte seco): o tio já sem máscara, só reação, a partir do quadro final.
  depois: {
    segundos: 3,
    guias: [{ imagem: `${A3}/q6b.png`, em: 0, forca: 1 }],
    prompt: `${CENA} He is a sweaty 52-year-old man with short messy salt-and-pepper hair and thick black eyebrows, holding an empty rubber Santa mask with a white beard and red hat low at his side in one gloved hand. He keeps standing in place, catches his breath, his chest rises and falls, and his relieved grin slowly widens as he looks at the camera. His arms stay down and the mask hangs still in his hand. ${SOM.replace('Sound of stretching rubber, then a relieved breath.', 'Sound of one relieved breath.')}`,
  },
};

/** Quadros refeitos com mais espaço acima da cabeça (a máscara erguida precisa caber sem encolher o tio). */
const FOTO = 'photorealistic candid photograph, 35mm lens, natural skin texture with pores, warm tungsten light mixed with soft fairy-light glow, subtle film grain, no text, no letters, no logos, no watermark';
type Quadro = { refs: string[]; prompt: string };
const QUADROS: Record<string, Quadro> = {
  // Base: q6a descida 230 px, com uma faixa cinza no topo para preencher.
  topo: { refs: [`${SAIDA}/q6a_faixa.png`], prompt: `Edit the first image. Fill the flat grey band at the top with the natural continuation of the scene: the same plain warm beige wall above the aluminium door frame, with nothing on it, same light and grain. Everything below the grey band stays exactly the same, same position, same size. ${FOTO}` },
  // Quadro do meio com a cabeça do tio na altura e no tamanho da q6b.
  q6m_alto: { refs: [`${SAIDA}/q6b_alto.png`, `${SAIDA}/q6a_alto.png`], prompt: `Edit the first image. Only the arms and the mask change: the same man now holds the empty rubber Santa mask high up above his head with both white-gloved hands, arms raised, elbows out, one hand on each side of the mask. The bottom of the white beard is just above his hair. The mask is one complete object exactly like the mask in the second image: rubber face with rosy cheeks, fluffy white beard, red hat with white fur trim and white pompom, facing the camera, in the empty wall space at the top of the picture. The man's head, face, hair, neck, open collar and chest stay exactly where they are in the first image, same size, same height, neck fully visible, chin well above the fur collar. He has a calm relieved closed-mouth smile. There is only one mask; nothing hangs at his side. Same body, same suit, belt, framing, background and lighting as the first image. ${FOTO}` },
};

type No = { class_type: string; inputs: Record<string, unknown>; _meta: { title: string } };
function grafo(t: Tarefa, nomes: string[], seed: number, largura: number, altura: number, prefixo: string): Record<string, No> {
  const quadros = t.segundos * FPS + 1;
  const g: Record<string, No> = {};
  const no = (id: string, class_type: string, title: string, inputs: Record<string, unknown>) => { g[id] = { class_type, inputs, _meta: { title } }; };
  no('unet', 'UNETLoader', 'Modelo LTX-2.5', { unet_name: 'ltx-2.5-22b-distilled-transformer-comfy-int8-convrot.safetensors', weight_dtype: 'default' });
  no('clip', 'CLIPLoader', 'Codificador de texto', { clip_name: 'gemma4-12b-with-proj-ltx-2.5-comfy-int8-convrot.safetensors', type: 'ltxv', device: 'default' });
  no('vae', 'VAELoader', 'VAE de vídeo', { vae_name: 'ltx-2.5-video-vae-bf16.safetensors' });
  no('vae_som', 'VAELoader', 'VAE de áudio', { vae_name: 'ltx-2.5-audio-vae-bf16.safetensors' });
  no('pos', 'CLIPTextEncode', 'Pedido', { text: t.prompt, clip: ['clip', 0] });
  no('neg', 'CLIPTextEncode', 'Negativo', { text: 'cartoon, melting face, morphing, extra hands, extra fingers, blurry, text, logo', clip: ['clip', 0] });
  no('cond', 'LTXVConditioning', 'Quadros por segundo', { positive: ['pos', 0], negative: ['neg', 0], frame_rate: FPS });
  no('lat', 'EmptyLTXVLatentVideo', 'Vídeo vazio', { width: largura, height: altura, length: quadros, batch_size: 1 });
  no('lat_som', 'LTXVEmptyLatentAudio', 'Áudio vazio', { audio_vae: ['vae_som', 0], frames_number: quadros, frame_rate: FPS, batch_size: 1 });
  let pos: unknown = ['cond', 0], neg: unknown = ['cond', 1], lat: unknown = ['lat', 0];
  t.guias.forEach((guia, i) => {
    no(`img${i}`, 'LoadImage', `Quadro-guia ${i + 1}`, { image: nomes[i] });
    no(`tam${i}`, 'ResizeImageMaskNode', `Redimensionar ${i + 1}`, { input: [`img${i}`, 0], resize_type: 'scale dimensions', 'resize_type.width': largura, 'resize_type.height': altura, 'resize_type.crop': 'center', scale_method: 'lanczos' });
    no(`prep${i}`, 'LTXVPreprocess', `Preparar ${i + 1}`, { image: [`tam${i}`, 0], img_compression: 18 });
    no(`guia${i}`, 'LTXVAddGuide', `Prender ${i + 1}`, { positive: pos, negative: neg, vae: ['vae', 0], latent: lat, image: [`prep${i}`, 0], frame_idx: guia.em === 'fim' ? -1 : Math.round(guia.em * FPS / 8) * 8, strength: guia.forca });
    pos = [`guia${i}`, 0]; neg = [`guia${i}`, 1]; lat = [`guia${i}`, 2];
  });
  no('junta', 'LTXVConcatAVLatent', 'Vídeo + áudio', { video_latent: lat, audio_latent: ['lat_som', 0] });
  no('ruido', 'RandomNoise', 'Seed', { noise_seed: seed });
  no('guider', 'LTXVDualCFGGuider', 'Guia', { model: ['unet', 0], positive: pos, negative: neg, video_cfg: 1, audio_cfg: 1 });
  no('amostra', 'SamplerEulerAncestral', 'Amostrador', { eta: 0, s_noise: 1 });
  no('sigmas', 'ManualSigmas', 'Passos', { sigmas: '1.0, 0.99375, 0.9875, 0.98125, 0.975, 0.909375, 0.725, 0.421875, 0.0' });
  no('gera', 'SamplerCustomAdvanced', 'Gerar', { noise: ['ruido', 0], guider: ['guider', 0], sampler: ['amostra', 0], sigmas: ['sigmas', 0], latent_image: ['junta', 0] });
  no('separa', 'LTXVSeparateAVLatent', 'Separar', { av_latent: ['gera', 1] });
  no('corta', 'LTXVCropGuides', 'Tirar os guias', { positive: pos, negative: neg, latent: ['separa', 0] });
  no('imagens', 'VAEDecodeTiled', 'Decodificar vídeo', { samples: ['corta', 2], vae: ['vae', 0], tile_size: 512, overlap: 64, temporal_size: 64, temporal_overlap: 16 });
  no('som', 'LTXVAudioVAEDecode', 'Decodificar áudio', { samples: ['separa', 1], audio_vae: ['vae_som', 0] });
  no('video', 'CreateVideo', 'Montar vídeo', { images: ['imagens', 0], audio: ['som', 0], fps: FPS });
  no('salva', 'SaveVideo', 'Salvar', { video: ['video', 0], filename_prefix: prefixo, format: 'auto', codec: 'auto' });
  return g;
}

/** Edição de imagem com referências, a mesma receita de scripts/quadros-a3.ts; o tamanho sai da 1ª imagem. */
function grafoQuadro(q: Quadro, nomes: string[], seed: number, prefixo: string): Record<string, No> {
  const g: Record<string, No> = {};
  const no = (id: string, class_type: string, title: string, inputs: Record<string, unknown>) => { g[id] = { class_type, inputs, _meta: { title } }; };
  no('unet', 'UNETLoader', 'Modelo FLUX 3 Klein', { unet_name: 'flux3-image-klein-int8-convrot.safetensors', weight_dtype: 'default' });
  no('clip', 'CLIPLoader', 'Codificador de texto', { clip_name: 'qwen3vl_4b_int8_convrot.safetensors', type: 'flux3', device: 'default' });
  no('vae', 'VAELoader', 'VAE', { vae_name: 'flux2-vae.safetensors' });
  no('pos', 'CLIPTextEncode', 'Pedido de edição', { text: q.prompt, clip: ['clip', 0] });
  no('neg', 'ConditioningZeroOut', 'Negativo vazio', { conditioning: ['pos', 0] });
  const refs: Record<string, unknown> = { positive: ['pos', 0], negative: ['neg', 0], vae: ['vae', 0], resolution: 'resize', 'resolution.megapixels': 0.7979 };
  nomes.forEach((image, i) => { no(`img${i}`, 'LoadImage', `Referência ${i + 1}`, { image }); refs[`images.image${i}`] = [`img${i}`, 0]; });
  no('refs', 'ReferenceMultiLatent', 'Imagens de referência', refs);
  no('gera', 'KSampler', 'Amostrador', { model: ['unet', 0], positive: ['refs', 0], negative: ['refs', 1], latent_image: ['refs', 2], seed, steps: 16, cfg: 1, sampler_name: 'euler', scheduler: 'simple', denoise: 1 });
  no('imagem', 'VAEDecode', 'Decodificar', { samples: ['gera', 0], vae: ['vae', 0] });
  no('salva', 'SaveImage', 'Salvar', { images: ['imagem', 0], filename_prefix: prefixo });
  return g;
}

/** null = o youtubeGen não precisa do PC; texto = motivo. Banco desligado conta como livre (docs/porteiro.md). */
function youtubeGenOcupado(): string | null {
  const s = execFileSync('node', ['--disable-warning=ExperimentalWarning', 'scripts/porteiro-vigia.ts', '--uma-vez'], { encoding: 'utf8', timeout: 30_000 });
  return /youtubeGen livre|ECONNREFUSED/.test(s) ? null : s.trim();
}
function porteiro(): string | null {
  const yt = youtubeGenOcupado();
  if (yt) return yt;
  try { console.log(execFileSync('powershell', ['-NoProfile', '-File', 'scripts/porteiro.ps1'], { encoding: 'utf8' }).trim()); return null; }
  catch (e) { return (e as { stdout?: string }).stdout?.trim() || String(e); }
}

let comTrava = false;
function soltarTrava(): void { if (comTrava) { rmSync(TRAVA, { recursive: true, force: true }); comTrava = false; } }
function pegarTrava(): boolean {
  try { mkdirSync(TRAVA); } catch (e) { if ((e as NodeJS.ErrnoException).code === 'EEXIST') return false; throw e; }
  comTrava = true;
  writeFileSync(join(TRAVA, 'A5.txt'), `A5 ${new Date().toISOString()} pid ${process.pid}\n`);
  return true;
}
/** Espera trava e porteiro juntos: se o porteiro nega, devolve a trava para a outra sessão poder tentar. */
async function esperarVez(limiteMin = 120): Promise<void> {
  const fim = Date.now() + limiteMin * 60_000;
  let ultimo = '';
  while (Date.now() < fim) {
    let motivo: string | null = 'outra sessão está gerando';
    if (pegarTrava()) { motivo = porteiro(); if (!motivo) return; soltarTrava(); }
    if (motivo !== ultimo) console.log(`espera: ${motivo}`);
    ultimo = motivo;
    await esperar(motivo.startsWith('outra sessão') ? 500 : 15_000); // a trava fica livre por pouco tempo entre lotes
  }
  throw new Error(`sem vez em ${limiteMin} min: ${ultimo}`);
}

const json = async (caminho: string, corpo?: unknown): Promise<any> => {
  const r = await fetch(`${COMFY}${caminho}`, corpo === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
  const t = await r.text();
  return t ? JSON.parse(t) : {};
};
async function enviarImagem(caminho: string): Promise<string> {
  const fd = new FormData();
  fd.append('image', new Blob([readFileSync(caminho)], { type: 'image/png' }), `a5_${basename(caminho)}`);
  fd.append('overwrite', 'true');
  const r = await fetch(`${COMFY}/upload/image`, { method: 'POST', body: fd });
  if (!r.ok) throw new Error(`upload ${caminho}: ${r.status}`);
  return ((await r.json()) as { name: string }).name;
}

async function gerar(imagens: string[], montar: (nomes: string[]) => Record<string, No>, destino: string): Promise<void> {
  const nomes: string[] = [];
  for (const i of imagens) nomes.push(await enviarImagem(i));
  const inicio = Date.now();
  const { prompt_id: id, ...resto } = await json('/prompt', { prompt: montar(nomes) });
  if (!id) throw new Error(`ComfyUI recusou: ${JSON.stringify(resto).slice(0, 1500)}`);
  let ramMin = Infinity, volta = 0;
  try {
    for (;;) {
      await esperar(2000);
      const item = (await json(`/history/${id}`))[id];
      if (item?.status?.status_str === 'error') throw new Error(`erro na geração: ${JSON.stringify(item.status.messages).slice(-800)}`);
      if (item?.status?.completed) {
        const arq = Object.values(item.outputs as Record<string, Record<string, { filename: string; subfolder: string; type: string }[]>>)
          .flatMap((o) => Object.values(o).flat()).find((a) => /\.(mp4|png)$/.test(a?.filename ?? ''));
        if (!arq) throw new Error('terminou sem arquivo');
        writeFileSync(destino, Buffer.from(await (await fetch(`${COMFY}/view?${new URLSearchParams({ filename: arq.filename, subfolder: arq.subfolder, type: arq.type })}`)).arrayBuffer()));
        break;
      }
      const ram = (await json('/system_stats')).system.ram_free / 1024 ** 3;
      ramMin = Math.min(ramMin, ram);
      if (ram < RAM_MIN_GB) throw new Error(`RAM livre ${ram.toFixed(1)} GB`);
      if (++volta % 8 === 0) { const yt = youtubeGenOcupado(); if (yt) throw new Error(`cedeu o PC: ${yt}`); }
      if (Date.now() - inicio > 25 * 60_000) throw new Error('mais de 25 min sem resultado');
    }
  } catch (e) { await json('/interrupt', {}).catch(() => {}); throw e; }
  console.log(`${destino}  (${((Date.now() - inicio) / 1000).toFixed(0)} s, RAM mínima ${ramMin.toFixed(1)} GB)`);
}

async function main(): Promise<void> {
  const [tarefa, seedTxt, l = '384', a = '704'] = process.argv.slice(2);
  const t = TAREFAS[tarefa], q = QUADROS[tarefa], seed = Number(seedTxt);
  if (!(t || q) || !seedTxt) { console.log(`uso: revelacao-a5.ts <tarefa> <seed> [largura] [altura]; tarefas: ${Object.keys(TAREFAS).join(' ')}; quadros: ${Object.keys(QUADROS).join(' ')}`); process.exit(tarefa ? 1 : 0); }
  const imagens = t ? t.guias.map((g) => g.imagem) : q.refs;
  for (const i of imagens) if (!existsSync(i)) throw new Error(`falta ${i}`);
  const prefixo = `natal/a5_${tarefa}_s${seed}`;
  mkdirSync(SAIDA, { recursive: true });
  for (const s of ['SIGINT', 'SIGTERM'] as const) process.on(s, () => { soltarTrava(); process.exit(130); });
  await esperarVez();
  try {
    if (t) await gerar(imagens, (n) => grafo(t, n, seed, Number(l), Number(a), prefixo), join(SAIDA, `${tarefa}_s${seed}_${l}x${a}.mp4`));
    else await gerar(imagens, (n) => grafoQuadro(q, n, seed, prefixo), join(SAIDA, `${tarefa}_s${seed}.png`));
  } finally {
    await json('/free', { unload_models: true, free_memory: true }).catch(() => {});
    await esperar(6000);
    soltarTrava();
  }
}
main().catch((e) => { console.error(String(e instanceof Error ? e.message : e)); process.exit(1); });
