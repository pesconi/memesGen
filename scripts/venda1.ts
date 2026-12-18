// Venda 1: cada pessoa de uma foto de grupo dançando um passo de funk/TikTok (LTX-2.5 imagem para vídeo).
// Quadro por pessoa com o FLUX 3 Klein (isola a pessoa, 9:16) e clipe com o LTX. Uma geração por vez,
// trava de placa entre sessões, porteiro antes, RAM vigiada e memória liberada depois.
//
//   node scripts/venda1.ts quadro <saida.png> <seed> "<prompt>" [ref1.png ref2.png ...]   (sem refs = texto para imagem)
//   node scripts/venda1.ts clipe <entrada.png> <saida.mp4> <seed> <segundos> <danca|"prompt livre">
//   node scripts/venda1.ts musica <saida.flac> <seed> <segundos>      (funk instrumental, ACE-Step)
//
// Arquivos em cenas/venda1/ (fora do Git). Medidas em cenas/venda1/medidas.jsonl.
import { execFileSync } from 'node:child_process';
import { appendFileSync, copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { HttpComfy } from '../src/comfy.ts';
import { comTrava } from './trava-gpu.ts';

const comfy = new HttpComfy();
// Limite aprovado pelo maestro (2026-12-18): o LTX baixa a RAM livre a ~4 GB no pico de carga; o risco real é abaixo de ~0,5 GB (D4).
const RAM_MINIMA_GB = 3; // cancela se ficar abaixo disto por 10 s
const RAM_CRITICA_GB = 1.5; // cancela na hora
// Só na etapa de vídeo do LTX (aprovado pelo maestro, 2026-12-18): o modelo fica estacionado na RAM
// (carregamento dinâmico de VRAM do ComfyUI 0.49) e a RAM livre estabiliza em ~2,6 GB durante a amostragem.
const RAM_VIDEO = { minima: 2.0, critica: 1.0 };
const RAM_INICIAL_GB = 12; // só começa com isto livre
const PRAZO_MS = 25 * 60_000;

const CENA = 'Use the provided start image as the first frame. Full-body shot of the person in the superhero costume on a city rooftop at sunset. Static camera, the whole body stays in frame from head to feet.';
const MANTER = 'The face stays exactly the same as in the first frame, smiling and looking at the camera; same costume, same colors. Natural human anatomy, five fingers on each hand, no extra limbs.';
const FIM = 'Upbeat Brazilian funk instrumental music. No text, no subtitles, no other people.';
// Três passos genéricos de dança (descritos, sem cópia de coreografia de terceiros).
export const DANCAS: Record<string, string> = {
  passinho: 'The person dances Brazilian funk "passinho": fast rhythmic footwork, feet quickly shuffling and crossing in and out, knees bouncing to the beat, arms loose and swinging at the sides, small energetic hops.',
  floss: 'The person dances a viral TikTok move: hips swinging side to side while both straight arms swing back and forth in front of and behind the body in the opposite direction, rhythmic and repeated, feet planted.',
  ombro: 'The person dances a viral TikTok funk groove: bouncing on the knees to the beat, shoulders popping up and down alternately, fists pumping in front of the chest, a small step to the left and to the right, playful and confident.',
};

const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));

function porteiro(): void {
  if (process.env.MEMESGEN_PRIORIDADE === '1') return porteiroBasico();
  const yt = execFileSync('node', ['--disable-warning=ExperimentalWarning', 'scripts/porteiro-vigia.ts', '--uma-vez'], { encoding: 'utf8', timeout: 30_000 });
  if (!/youtubeGen livre/.test(yt) && !/ECONNREFUSED/.test(yt)) throw new Error(`porteiro (youtubeGen): ${yt.trim()}`);
  if (/ECONNREFUSED/.test(yt)) {
    const ps = execFileSync('powershell', ['-NoProfile', '-Command', "(Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match 'youtubeGen' -and $_.Name -ne 'powershell.exe' } | Measure-Object).Count"], { encoding: 'utf8' }).trim();
    if (ps !== '0') throw new Error(`porteiro (youtubeGen): ${ps} processo(s) com youtubeGen na linha de comando`);
  }
  porteiroBasico();
}

/** RAM, ComfyUI vivo e fila vazia (scripts/porteiro.ps1). */
function porteiroBasico(): void {
  try { console.log(execFileSync('powershell', ['-NoProfile', '-File', 'scripts/porteiro.ps1'], { encoding: 'utf8' }).trim()); }
  catch (e) { throw new Error(`porteiro: ${(e as { stdout?: string }).stdout ?? e}`); }
}

async function enviarImagem(caminho: string): Promise<string> {
  const fd = new FormData();
  fd.append('image', new Blob([readFileSync(caminho)], { type: 'image/png' }), `venda1_${basename(caminho)}`);
  fd.append('overwrite', 'true');
  const r = await fetch(new URL('/upload/image', comfy.base), { method: 'POST', body: fd });
  if (!r.ok) throw new Error(`upload ${caminho}: ${r.status}`);
  return ((await r.json()) as { name: string }).name;
}

type No = { class_type: string; inputs: Record<string, unknown>; _meta: { title: string } };
function grafoQuadro(imagens: string[], prompt: string, seed: number, prefixo: string): Record<string, No> {
  const g: Record<string, No> = {
    '1': { class_type: 'UNETLoader', inputs: { unet_name: 'flux3-image-klein-int8-convrot.safetensors', weight_dtype: 'default' }, _meta: { title: 'Modelo FLUX 3 Klein' } },
    '2': { class_type: 'CLIPLoader', inputs: { clip_name: 'qwen3vl_4b_int8_convrot.safetensors', type: 'flux3', device: 'default' }, _meta: { title: 'Codificador de texto' } },
    '3': { class_type: 'VAELoader', inputs: { vae_name: 'flux2-vae.safetensors' }, _meta: { title: 'VAE' } },
    '4': { class_type: 'CLIPTextEncode', inputs: { text: prompt, clip: ['2', 0] }, _meta: { title: 'Pedido' } },
    '5': { class_type: 'ConditioningZeroOut', inputs: { conditioning: ['4', 0] }, _meta: { title: 'Negativo vazio' } },
    '8': { class_type: 'VAEDecode', inputs: { samples: ['7', 0], vae: ['3', 0] }, _meta: { title: 'Decodificar' } },
    '9': { class_type: 'SaveImage', inputs: { images: ['8', 0], filename_prefix: prefixo }, _meta: { title: 'Salvar' } },
  };
  const amostrador = { model: ['1', 0], seed, control_after_generate: 'fixed', steps: 16, cfg: 1, sampler_name: 'euler', scheduler: 'simple', denoise: 1 };
  if (imagens.length) {
    g['6'] = { class_type: 'ReferenceMultiLatent', inputs: { positive: ['4', 0], negative: ['5', 0], vae: ['3', 0], resolution: 'resize', 'resolution.megapixels': 0.7979 }, _meta: { title: 'Imagens de referência' } };
    g['7'] = { class_type: 'KSampler', inputs: { ...amostrador, positive: ['6', 0], negative: ['6', 1], latent_image: ['6', 2] }, _meta: { title: 'Amostrador' } };
    imagens.forEach((nome, i) => {
      g[String(10 + i)] = { class_type: 'LoadImage', inputs: { image: nome }, _meta: { title: `Referência ${i + 1}` } };
      g['6'].inputs[`images.image${i}`] = [String(10 + i), 0];
    });
  } else {
    g['6'] = { class_type: 'EmptyFlux2LatentImage', inputs: { width: 688, height: 1216, batch_size: 1 }, _meta: { title: 'Tela 9:16' } };
    g['7'] = { class_type: 'KSampler', inputs: { ...amostrador, positive: ['4', 0], negative: ['5', 0], latent_image: ['6', 0] }, _meta: { title: 'Amostrador' } };
  }
  return g;
}

// Trilha (ACE-Step 1.5 XL turbo, licença MIT): mesmo grafo da A7c (scripts/audio-a7c.ts), com pedido de funk.
export const FUNK = 'Original instrumental Brazilian funk carioca beat, energetic danceable baile funk groove, heavy 808 kick and deep sub bass, '
  + 'tamborzão percussion pattern, claps and snaps, crisp hi-hats, short punchy synth stabs and a catchy synth lead hook, '
  + 'party mood, TikTok dance challenge, loud and modern, no vocals, no singing, no voice, no lyrics';
function grafoMusica(segundos: number, seed: number, prefixo: string): Record<string, No> {
  const n = (class_type: string, title: string, inputs: Record<string, unknown>): No => ({ class_type, inputs, _meta: { title } });
  return {
    unet: n('UNETLoader', 'Modelo ACE-Step 1.5 XL turbo', { unet_name: 'acestep_v1.5_xl_turbo_bf16.safetensors', weight_dtype: 'default' }),
    clip: n('DualCLIPLoader', 'Codificadores de texto', { clip_name1: 'qwen_0.6b_ace15.safetensors', clip_name2: 'qwen_4b_ace15.safetensors', type: 'ace', device: 'default' }),
    vae: n('VAELoader', 'VAE de áudio', { vae_name: 'ace_1.5_vae.safetensors' }),
    pos: n('TextEncodeAceStepAudio1.5', 'Pedido', {
      clip: ['clip', 0], tags: FUNK, lyrics: '[Instrumental]', seed, bpm: 130, duration: segundos, timesignature: '4',
      language: 'pt', keyscale: 'A minor', generate_audio_codes: true, cfg_scale: 2, temperature: 0.85, top_p: 0.9, top_k: 0, min_p: 0,
    }),
    neg: n('ConditioningZeroOut', 'Negativo vazio', { conditioning: ['pos', 0] }),
    lat: n('EmptyAceStep1.5LatentAudio', 'Áudio vazio', { seconds: segundos, batch_size: 1 }),
    shift: n('ModelSamplingAuraFlow', 'Ajuste de passos', { model: ['unet', 0], shift: 3 }),
    gera: n('KSampler', 'Gerar', { model: ['shift', 0], positive: ['pos', 0], negative: ['neg', 0], latent_image: ['lat', 0], seed, steps: 8, cfg: 1, sampler_name: 'euler', scheduler: 'simple', denoise: 1 }),
    som: n('VAEDecodeAudio', 'Decodificar', { samples: ['gera', 0], vae: ['vae', 0] }),
    salva: n('SaveAudioAdvanced', 'Salvar', { audio: ['som', 0], filename_prefix: prefixo, format: 'flac' }),
  };
}

// O ComfyUI 0.49 mantém o codificador de texto do LTX (14,6 GB) na RAM enquanto carrega o modelo de vídeo (20,5 GB),
// e a RAM livre chega a 1,5 GB. Por isso o texto é codificado numa geração à parte (SaveConditioning), a memória é
// liberada e o vídeo usa a codificação salva (ConditioningLoader), sem carregar o codificador de texto.
const MODELOS = 'C:/Users/pesco/AppData/Local/Comfy-Desktop/ComfyUI-Shared';
function grafoTexto(prompt: string, negativo: string, tag: string): Record<string, No> {
  const n = (class_type: string, title: string, inputs: Record<string, unknown>): No => ({ class_type, inputs, _meta: { title } });
  return {
    clip: n('CLIPLoader', 'Codificador de texto do LTX', { clip_name: 'gemma4-12b-with-proj-ltx-2.5-comfy-int8-convrot.safetensors', type: 'ltxv', device: 'default' }),
    pos: n('CLIPTextEncode', 'Pedido', { text: prompt, clip: ['clip', 0] }),
    neg: n('CLIPTextEncode', 'Negativo', { text: negativo, clip: ['clip', 0] }),
    spos: n('SaveConditioning', 'Salvar pedido', { conditioning: ['pos', 0], filename_prefix: `venda1_cond/${tag}_pos` }),
    sneg: n('SaveConditioning', 'Salvar negativo', { conditioning: ['neg', 0], filename_prefix: `venda1_cond/${tag}_neg` }),
  };
}
/** Copia as codificações salvas para models/embeddings e devolve os nomes para o ConditioningLoader. */
function moverCodificacoes(tag: string): { pos: string; neg: string } {
  const origem = join(MODELOS, 'output', 'venda1_cond');
  const destino = join(MODELOS, 'models', 'embeddings');
  mkdirSync(destino, { recursive: true });
  const achar = (lado: string) => {
    const f = readdirSync(origem).filter((x) => x.startsWith(`${tag}_${lado}`) && x.endsWith('.safetensors')).sort().pop();
    if (!f) throw new Error(`codificação ${tag}_${lado} não encontrada em ${origem}`);
    copyFileSync(join(origem, f), join(destino, f));
    return f;
  };
  return { pos: achar('pos'), neg: achar('neg') };
}

function grafoClipe(imagem: string, cond: { pos: string; neg: string }, seed: number, segundos: number, prefixo: string) {
  const g = JSON.parse(readFileSync('workflows/ltx_i2v_api.json', 'utf8'));
  g['398:364'] = { class_type: 'ConditioningLoader', inputs: { conditioning_name: cond.pos }, _meta: { title: 'Pedido codificado' } };
  g['398:373'] = { class_type: 'ConditioningLoader', inputs: { conditioning_name: cond.neg }, _meta: { title: 'Negativo codificado' } };
  g['395'].inputs.image = imagem;
  g['403'].inputs.megapixels = Number(process.env.VENDA1_MP ?? 0.3);
  g['398:362'].inputs.value = segundos;
  g['398:339'].inputs.noise_seed = seed;
  g['75'].inputs.filename_prefix = prefixo;
  return g;
}

type Arquivo = { filename: string; subfolder: string; type: string };
/** Roda um grafo que só grava arquivos (sem saída para baixar) e libera a memória. */
async function rodarSemSaida(grafo: unknown): Promise<void> {
  const id = await comfy.enviar(grafo as never, randomUUID());
  const inicio = Date.now();
  try {
    for (;;) {
      await dormir(1500);
      if (Date.now() - inicio > 5 * 60_000) throw new Error('codificação de texto passou do prazo');
      const livre = await comfy.estado().then((e) => e.ramLivreGB, () => null);
      if (livre !== null && livre < RAM_CRITICA_GB) throw new Error(`RAM livre ${livre.toFixed(1)} GB`);
      const c = await comfy.consultar(id).catch(() => null);
      if (c?.situacao === 'erro') throw new Error(c.erro);
      if (c?.situacao === 'pronta') break;
    }
  } catch (e) { await comfy.interromper().catch(() => {}); throw e; }
  finally { await comfy.liberar().catch(() => {}); await dormir(4000); }
}

async function rodar(grafo: unknown, no: string, saida: string, extra: Record<string, unknown>, limites = { minima: RAM_MINIMA_GB, critica: RAM_CRITICA_GB }): Promise<void> {
  await comfy.liberar(); // descarrega modelos de gerações anteriores
  let ramInicial = 0;
  for (let i = 0; i < 15; i++) {
    ramInicial = (await comfy.estado()).ramLivreGB;
    if (ramInicial >= RAM_INICIAL_GB) break;
    await dormir(2000);
  }
  if (ramInicial < RAM_INICIAL_GB) throw new Error(`porteiro: RAM livre ${ramInicial.toFixed(1)} GB antes de começar`);
  let ramMinima = ramInicial;
  const inicio = Date.now();
  const id = await comfy.enviar(grafo as never, randomUUID());
  try {
    let arq: Arquivo | undefined;
    let ultimoVigia = Date.now();
    let baixaDesde: number | null = null;
    while (!arq) {
      await dormir(2000);
      if (Date.now() - inicio > PRAZO_MS) throw new Error('passou do prazo');
      const livre = await comfy.estado().then((e) => e.ramLivreGB, () => null);
      if (livre !== null) ramMinima = Math.min(ramMinima, livre);
      // Pico curto na carga do modelo é normal; cancela se ficar abaixo do mínimo por 10 s ou abaixo do crítico.
      if (livre !== null && livre < limites.minima) baixaDesde ??= Date.now(); else if (livre !== null) baixaDesde = null;
      if (livre !== null && (livre < limites.critica || (baixaDesde !== null && Date.now() - baixaDesde > 10_000))) throw new Error(`RAM livre ${livre.toFixed(1)} GB`);
      if (process.env.MEMESGEN_PRIORIDADE !== '1' && Date.now() - ultimoVigia > 30_000) {
        ultimoVigia = Date.now();
        const yt = execFileSync('node', ['--disable-warning=ExperimentalWarning', 'scripts/porteiro-vigia.ts', '--uma-vez'], { encoding: 'utf8', timeout: 30_000 });
        if (!/youtubeGen livre/.test(yt) && !/ECONNREFUSED/.test(yt)) throw new Error(`cedeu o PC: ${yt.trim()}`);
      }
      const c = await comfy.consultar(id).catch(() => null);
      if (c?.situacao === 'erro') throw new Error(c.erro);
      if (c?.situacao === 'pronta') {
        const s = (c.saida as Record<string, { images?: Arquivo[]; videos?: Arquivo[]; audio?: Arquivo[] }>)[no];
        arq = s?.images?.[0] ?? s?.videos?.[0] ?? s?.audio?.[0];
        if (!arq) throw new Error(`sem saída: ${JSON.stringify(c.saida).slice(0, 300)}`);
      }
    }
    const r = await fetch(new URL(`/view?${new URLSearchParams(arq)}`, comfy.base));
    if (!r.ok) throw new Error(`baixar: ${r.status}`);
    mkdirSync(dirname(saida), { recursive: true });
    writeFileSync(saida, Buffer.from(await r.arrayBuffer()));
    const medida = { arquivo: saida, ...extra, segundosGeracao: Math.round((Date.now() - inicio) / 1000), ramInicial: +ramInicial.toFixed(1), ramMinima: +ramMinima.toFixed(1), quando: new Date().toISOString() };
    appendFileSync('cenas/venda1/medidas.jsonl', `${JSON.stringify(medida)}\n`);
    console.log(JSON.stringify(medida));
  } catch (e) {
    const s = await comfy.consultar(id).catch(() => null);
    if (s?.situacao === 'rodando' || s?.situacao === 'pendente') await comfy.interromper();
    throw e;
  } finally {
    await comfy.liberar().catch(() => {});
    await dormir(6000);
  }
}

async function main(): Promise<void> {
  const [modo, ...a] = process.argv.slice(2);
  mkdirSync('cenas/venda1', { recursive: true });
  let tarefa: () => Promise<void>;
  if (modo === 'quadro' && a.length >= 3) {
    const [saida, seed, prompt, ...refs] = a;
    tarefa = async () => {
      porteiro();
      const imgs = [];
      for (const r of refs) imgs.push(await enviarImagem(r));
      await rodar(grafoQuadro(imgs, prompt, Number(seed), 'venda1/quadro'), '9', saida, { seed: Number(seed), refs });
    };
  } else if (modo === 'clipe' && a.length === 5) {
    const [entrada, saida, seed, segundos, danca] = a;
    const prompt = DANCAS[danca] ? `${CENA} ${DANCAS[danca]} ${MANTER} ${FIM}` : danca;
    const tag = `${basename(saida, '.mp4')}_${Date.now()}`;
    const negativo = JSON.parse(readFileSync('workflows/ltx_i2v_api.json', 'utf8'))['398:373'].inputs.text as string;
    tarefa = async () => {
      porteiro();
      await rodarSemSaida(grafoTexto(prompt, negativo, tag));
      const cond = moverCodificacoes(tag);
      const img = await enviarImagem(entrada);
      await rodar(grafoClipe(img, cond, Number(seed), Number(segundos), 'venda1/clipe'), '75', saida, { entrada, seed: Number(seed), segundos: Number(segundos), danca: DANCAS[danca] ? danca : 'livre' }, RAM_VIDEO);
    };
  } else if (modo === 'musica' && a.length === 3) {
    const [saida, seed, segundos] = a;
    tarefa = async () => {
      porteiro();
      await rodar(grafoMusica(Number(segundos), Number(seed), 'venda1/musica'), 'salva', saida, { seed: Number(seed), segundos: Number(segundos) });
    };
  } else {
    console.log('uso: quadro <saida.png> <seed> "<prompt>" [refs...] | clipe <entrada.png> <saida.mp4> <seed> <segundos> <danca> | musica <saida.flac> <seed> <segundos>');
    console.log(`danças: ${Object.keys(DANCAS).join(' ')}`);
    return;
  }
  for (let tentativa = 1; ; tentativa++) {
    try { await comTrava('venda1', tarefa); return; } catch (e) {
      if (tentativa >= 15 || !(e instanceof Error) || !e.message.startsWith('porteiro')) throw e;
      console.log(`${e.message.slice(0, 200)}; nova tentativa em 1 min`);
      await dormir(60_000);
    }
  }
}

main().catch((e) => { console.error(String(e instanceof Error ? e.message : e)); process.exit(1); });
