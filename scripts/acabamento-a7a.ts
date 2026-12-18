// Entrega A7a: acabamento de um clipe: ampliação com SeedVR2 3B e suavização 2x com RIFE, para 1080x1920 sem deformar
// (amplia pela largura e corta a sobra em cima e embaixo). Cada lado de um corte seco é processado sozinho, para o
// RIFE não inventar quadros entre duas tomadas. O áudio do original é copiado sem recodificar e a duração não muda.
//
//   node scripts/acabamento-a7a.ts <entrada.mp4> [--cortes 24,60] [--saida pasta/nome] [--so-ampliar]
//
// --cortes: índice (base 0) do primeiro quadro de cada tomada nova. Grava <saida>_1080x1920_24fps.mp4 (só ampliado) e
// <saida>_1080x1920_48fps.mp4 (ampliado e suavizado); sem --saida, em cenas/a7/ (fora do Git).
// Pega a trava da placa e passa pelo porteiro a cada tomada, vigia a RAM livre e descarrega os modelos ao soltar.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { freemem } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { setTimeout as esperar } from 'node:timers/promises';
import { comTrava } from './trava-gpu.ts';

const COMFY = 'http://127.0.0.1:8188';
const RAM_MIN_GB = 5;
const LARGURA = 1080, ALTURA = 1920;
// A ampliação vai em blocos para os quadros em 1080p não encherem a RAM; os quadros repetidos entre blocos são misturados.
const BLOCO_SEEDVR = 29, EMENDA = 4;
const BLOCO_RIFE = 32; // pares de quadros por pedido; o RIFE só olha o par, então emendar blocos não muda o resultado
const GB = 1024 ** 3;

function ffmpeg(args: string[]): void { execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] }); }
function sondar(arquivo: string): { largura: number; altura: number; quadros: number; fps: number } {
  const s = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=width,height,r_frame_rate,nb_read_frames', '-of', 'json', arquivo], { encoding: 'utf8' })).streams[0];
  const [n, d] = String(s.r_frame_rate).split('/').map(Number);
  return { largura: s.width, altura: s.height, quadros: Number(s.nb_read_frames), fps: n / d };
}
const semPerda = (fps: number, saida: string): string[] => ['-an', '-r', String(fps), '-c:v', 'libx264', '-qp', '0', '-pix_fmt', 'yuv444p', saida];
const quadrosParaVideo = (pasta: string, fps: number): string[] => ['-framerate', String(fps), '-i', join(pasta, '%05d.png')];
/** Etiquetas de cor de toda saída: sem elas, o celular lê 1080p como BT.709 e o ffmpeg converte RGB em BT.601. */
export const ETIQUETAS_709 = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];
/** Dos quadros PNG (RGB) para vídeo sem perda em BT.709; \`filtros\` vêm antes da conversão. */
export const deQuadros = (pasta: string, fps: number, filtros: string, quadros: number, saida: string): string[] =>
  [...quadrosParaVideo(pasta, fps), '-vf', `${filtros},scale=out_color_matrix=bt709:out_range=tv,format=yuv444p`, '-frames:v', String(quadros), ...ETIQUETAS_709, ...semPerda(fps, saida)];

/** null = o youtubeGen não precisa do PC. Com o banco desligado, ainda exige nenhum processo dele na linha de comando. */
function youtubeGenOcupado(): string | null {
  // Regra do usuário (2026-12-18): o memesGen tem prioridade no PC; com MEMESGEN_PRIORIDADE=1 o youtubeGen não barra.
  if (process.env.MEMESGEN_PRIORIDADE === '1') return null;
  const s = execFileSync('node', ['--disable-warning=ExperimentalWarning', 'scripts/porteiro-vigia.ts', '--uma-vez'], { encoding: 'utf8', timeout: 30_000 });
  if (/youtubeGen livre/.test(s)) return null;
  if (!/ECONNREFUSED/.test(s)) return s.trim();
  const procs = execFileSync('powershell', ['-NoProfile', '-Command', "@(Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -ne $PID -and $_.CommandLine -match 'youtubeGen' } | ForEach-Object { $_.Name + ' ' + $_.ProcessId }) -join ', '"], { encoding: 'utf8', timeout: 60_000 }).trim();
  return procs ? `processo do youtubeGen em execução: ${procs}` : null;
}
function porteiro(): string | null {
  const yt = youtubeGenOcupado();
  if (yt) return yt;
  try { console.log(execFileSync('powershell', ['-NoProfile', '-File', 'scripts/porteiro.ps1'], { encoding: 'utf8' }).trim()); return null; }
  catch (e) { return (e as { stdout?: string }).stdout?.trim() || String(e); }
}

const json = async (caminho: string, corpo?: unknown): Promise<any> => {
  const r = await fetch(`${COMFY}${caminho}`, corpo === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
  const t = await r.text();
  return t ? JSON.parse(t) : {};
};
async function enviar(caminho: string, nome: string): Promise<string> {
  const fd = new FormData();
  fd.append('image', new Blob([readFileSync(caminho)], { type: 'video/mp4' }), nome);
  fd.append('overwrite', 'true');
  const r = await fetch(`${COMFY}/upload/image`, { method: 'POST', body: fd });
  if (!r.ok) throw new Error(`upload ${caminho}: ${r.status}`);
  return ((await r.json()) as { name: string }).name;
}

type No = { class_type: string; inputs: Record<string, unknown> };
type Grafo = Record<string, No>;
const no = (class_type: string, inputs: Record<string, unknown>): No => ({ class_type, inputs });

function grafoAmpliar(video: string, fator: number, prefixo: string): Grafo {
  // O SeedVR2 cuida sozinho do tempo (os campos temporais são ignorados). Na RX 7900 XTX, blocos de 512 não cabem:
  // codificar pede 28,7 GB de VRAM de uma vez e decodificar derruba a RAM livre abaixo de 5 GB.
  const tiles = { tile_size: 256, overlap: 64, temporal_size: 64, temporal_overlap: 8 };
  return {
    video: no('LoadVideo', { file: video }),
    partes: no('GetVideoComponents', { video: ['video', 0] }),
    maior: no('ResizeImageMaskNode', { input: ['partes', 0], resize_type: 'scale by multiplier', 'resize_type.multiplier': fator, scale_method: 'lanczos' }),
    prep: no('SeedVR2Preprocess', { resized_images: ['maior', 0] }),
    unet: no('UNETLoader', { unet_name: 'seedvr2_3b_int8_convrot.safetensors', weight_dtype: 'default' }),
    vae: no('VAELoader', { vae_name: 'seedvr2_ema_vae_fp16.safetensors' }),
    latente: no('VAEEncodeTiled', { pixels: ['prep', 0], vae: ['vae', 0], ...tiles }),
    pedacos: no('SeedVR2TemporalChunk', { latent: ['latente', 0], temporal_overlap: 2, chunking_mode: 'manual', 'chunking_mode.frames_per_chunk': 21 }),
    cond: no('SeedVR2Conditioning', { model: ['unet', 0], vae_conditioning: ['pedacos', 0] }),
    gera: no('KSampler', { model: ['unet', 0], positive: ['cond', 0], negative: ['cond', 1], latent_image: ['pedacos', 0], seed: 42, steps: 1, cfg: 1, sampler_name: 'euler', scheduler: 'simple', denoise: 1 }),
    junta: no('SeedVR2TemporalMerge', { latents: ['gera', 0], temporal_overlap: ['pedacos', 1] }),
    decodifica: no('VAEDecodeTiled', { samples: ['junta', 0], vae: ['vae', 0], ...tiles }),
    cor: no('SeedVR2PostProcessing', { images: ['decodifica', 0], original_resized_images: ['maior', 0], color_correction_method: 'lab' }),
    salva: no('SaveImage', { images: ['cor', 0], filename_prefix: prefixo }),
  };
}
function grafoSuavizar(video: string, prefixo: string): Grafo {
  return {
    video: no('LoadVideo', { file: video }),
    partes: no('GetVideoComponents', { video: ['video', 0] }),
    modelo: no('FrameInterpolationModelLoader', { model_name: 'rife_v4.26.safetensors' }),
    meio: no('FrameInterpolate', { interp_model: ['modelo', 0], images: ['partes', 0], multiplier: 2 }),
    salva: no('SaveImage', { images: ['meio', 0], filename_prefix: prefixo }),
  };
}

let ramMin = Infinity;
/** A trava não impede um pedido que já esteja na fila (outra sessão ou o próprio ComfyUI): espera com ela na mão. */
async function filaVazia(): Promise<void> {
  for (const limite = Date.now() + 30 * 60_000; Date.now() < limite; await esperar(3000)) {
    const q = await json('/queue');
    if (!q.queue_running.length && !q.queue_pending.length) return;
  }
  throw new Error('a fila do ComfyUI não esvaziou em 30 min');
}
/** Roda um grafo, cancela se a RAM livre cair abaixo do mínimo ou o youtubeGen pedir o PC, e baixa os quadros. */
async function executar(grafo: Grafo, pasta: string): Promise<number> {
  await filaVazia();
  const { prompt_id: id, ...resto } = await json('/prompt', { prompt: grafo });
  if (!id) throw new Error(`ComfyUI recusou: ${JSON.stringify(resto).slice(0, 1500)}`);
  const enviado = Date.now();
  let inicio = 0, fim = 0, volta = 0, imagens: { filename: string; subfolder: string; type: string }[] = [];
  try {
    for (;;) {
      await esperar(700);
      const ram = freemem() / GB;
      ramMin = Math.min(ramMin, ram);
      if (ram < RAM_MIN_GB) throw new Error(`RAM livre ${ram.toFixed(1)} GB abaixo de ${RAM_MIN_GB} GB: cancelado`);
      const item = (await json(`/history/${id}`))[id];
      if (item?.status?.status_str === 'error') throw new Error(`erro na geração: ${JSON.stringify(item.status.messages).slice(-1200)}`);
      if (item?.status?.completed) {
        imagens = item.outputs.salva.images;
        // o tempo de geração é o do histórico: o envio pode ter esperado na fila
        const quando = (evento: string): number => item.status.messages.find((m: [string, { timestamp: number }]) => m[0] === evento)[1].timestamp;
        [inicio, fim] = [quando('execution_start'), quando('execution_success')];
        break;
      }
      if (++volta % 40 === 0) { const yt = youtubeGenOcupado(); if (yt) throw new Error(`cedeu o PC: ${yt}`); }
      if (Date.now() - enviado > 30 * 60_000) throw new Error('mais de 30 min sem resultado');
    }
  } catch (e) {
    await json('/interrupt', {}).catch(() => {});
    throw e;
  }
  mkdirSync(pasta, { recursive: true });
  let i = readdirSync(pasta).length;
  for (const a of imagens) {
    const r = await fetch(`${COMFY}/view?${new URLSearchParams({ filename: a.filename, subfolder: a.subfolder, type: a.type })}`);
    writeFileSync(join(pasta, `${String(++i).padStart(5, '0')}.png`), Buffer.from(await r.arrayBuffer()));
  }
  return (fim - inicio) / 1000;
}

const descarregar = async (): Promise<void> => { await json('/free', { unload_models: true, free_memory: true }); await esperar(4000); };
const png = (pasta: string, i: number): string => join(pasta, `${String(i).padStart(5, '0')}.png`);
/** Junta os quadros de um bloco aos anteriores; nos EMENDA primeiros, passa aos poucos do bloco velho para o novo. */
function emendar(todos: string, bloco: string, inicio: number): void {
  mkdirSync(todos, { recursive: true });
  const repetidos = readdirSync(todos).length - inicio;
  readdirSync(bloco).sort().forEach((f, j) => {
    const destino = png(todos, inicio + j + 1), novo = join(bloco, f);
    if (j >= repetidos) return writeFileSync(destino, readFileSync(novo));
    const p = (j + 1) / (repetidos + 1), mistura = join(bloco, 'mistura.png');
    ffmpeg(['-i', destino, '-i', novo, '-filter_complex', `[0]format=gbrp[a];[1]format=gbrp[b];[a][b]blend=all_expr='A*${1 - p}+B*${p}'`, '-frames:v', '1', mistura]);
    writeFileSync(destino, readFileSync(mistura));
    rmSync(mistura);
  });
}

/** Espera a vez (trava + porteiro), roda e descarrega os modelos antes de soltar a trava. */
async function naPlaca<T>(tarefa: () => Promise<T>): Promise<T> {
  const limite = Date.now() + 120 * 60_000;
  let ultimo = '';
  while (Date.now() < limite) {
    const r = await comTrava('A7a', async () => {
      const motivo = porteiro();
      if (motivo) return { motivo };
      try { return { valor: await tarefa() }; }
      finally {
        await json('/free', { unload_models: true, free_memory: true }).catch(() => {});
        await esperar(6000);
      }
    });
    if (!('motivo' in r)) return r.valor as T;
    if (r.motivo !== ultimo) console.log(`espera: ${r.motivo}`);
    ultimo = r.motivo as string;
    await esperar(20_000);
  }
  throw new Error(`sem vez em 120 min: ${ultimo}`);
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const opcao = (nome: string): string | undefined => { const i = args.indexOf(nome); return i < 0 ? undefined : args[i + 1]; };
  // Caminhos completos: o porteiro conta como do youtubeGen todo ffmpeg sem "memesGen" na linha de comando.
  const entrada = args[0] && resolve(args[0]);
  if (!entrada || args[0].startsWith('--') || !existsSync(entrada)) { console.log('uso: acabamento-a7a.ts <entrada.mp4> [--cortes 24,60] [--saida pasta/nome] [--so-ampliar]'); process.exit(1); }
  const soAmpliar = args.includes('--so-ampliar');
  const nome = basename(entrada).replace(/\.\w+$/, '');
  const saida = resolve(opcao('--saida') ?? join('cenas', 'a7', nome));
  const { largura, altura, quadros, fps } = sondar(entrada);
  const cortes = (opcao('--cortes') ?? '').split(',').filter(Boolean).map(Number);
  if (cortes.some((c, i) => !Number.isInteger(c) || c <= (cortes[i - 1] ?? 0) || c >= quadros)) throw new Error(`cortes inválidos para ${quadros} quadros`);
  const fator = Math.max(LARGURA / largura, ALTURA / altura);
  const recorte = `crop=${LARGURA}:${ALTURA}`;
  const trabalho = resolve('cenas', 'a7', `trabalho-${process.pid}`);
  mkdirSync(trabalho, { recursive: true });
  mkdirSync(dirname(saida), { recursive: true });
  const limites = [0, ...cortes, quadros];
  const total = Date.now();
  const tempos: string[] = [];
  const ampliados: string[] = [], suaves: string[] = [];
  try {
    for (let k = 0; k + 1 < limites.length; k++) {
      const [a, b] = [limites[k], limites[k + 1]], n = b - a, rotulo = `tomada ${k + 1} (${n} quadros)`;
      const corte = join(trabalho, `t${k}.mp4`);
      ffmpeg(['-i', entrada, '-vf', `trim=start_frame=${a}:end_frame=${b},setpts=PTS-STARTPTS`, ...semPerda(fps, corte)]);
      const id = `a7a_${process.pid}_t${k}`;
      await naPlaca(async () => {
        const pasta = join(trabalho, `g${k}`);
        let gasto = 0;
        for (let i = 0; ; i += BLOCO_SEEDVR - EMENDA) {
          const fim = Math.min(i + BLOCO_SEEDVR, n), bloco = join(trabalho, `c${k}_${i}.mp4`), pb = join(trabalho, `gb${k}_${i}`);
          ffmpeg(['-i', corte, '-vf', `trim=start_frame=${i}:end_frame=${fim},setpts=PTS-STARTPTS`, ...semPerda(fps, bloco)]);
          if (i) await descarregar();
          gasto += await executar(grafoAmpliar(await enviar(bloco, `${id}_c${i}.mp4`), fator, `natal/a7a/${id}_c${i}`), pb);
          if (readdirSync(pb).length < fim - i) throw new Error(`SeedVR2 devolveu ${readdirSync(pb).length} de ${fim - i} quadros`);
          for (const f of readdirSync(pb).sort().slice(fim - i)) rmSync(join(pb, f));
          emendar(pasta, pb, i);
          rmSync(pb, { recursive: true });
          console.log(`${rotulo}: quadros ${i}-${fim - 1} ampliados, RAM mínima até aqui ${ramMin.toFixed(1)} GB`);
          if (fim === n) break;
        }
        tempos.push(`${rotulo}: ampliar ${gasto.toFixed(0)} s, RAM mínima até aqui ${ramMin.toFixed(1)} GB`);
        console.log(tempos.at(-1));
        const amp = join(trabalho, `a${k}.mp4`);
        ffmpeg(deQuadros(pasta, fps, recorte, n, amp));
        ampliados.push(amp);
        if (soAmpliar) return;
        await descarregar();
        const meio = join(trabalho, `m${k}`);
        let segundos = 0;
        for (let i = 0; i < n - 1; i += BLOCO_RIFE) {
          const fim = Math.min(i + BLOCO_RIFE + 1, n), bloco = join(trabalho, `b${k}_${i}.mp4`), pb = join(trabalho, `mb${k}_${i}`);
          ffmpeg(['-i', amp, '-vf', `trim=start_frame=${i}:end_frame=${fim},setpts=PTS-STARTPTS`, ...semPerda(fps, bloco)]);
          segundos += await executar(grafoSuavizar(await enviar(bloco, `${id}_b${i}.mp4`), `natal/a7a/${id}_b${i}`), pb);
          // o primeiro quadro do bloco seguinte repete o último deste
          const vem = readdirSync(pb).sort().slice(0, fim < n ? -1 : undefined);
          mkdirSync(meio, { recursive: true });
          let j = readdirSync(meio).length;
          for (const f of vem) writeFileSync(join(meio, `${String(++j).padStart(5, '0')}.png`), readFileSync(join(pb, f)));
          rmSync(pb, { recursive: true });
        }
        tempos.push(`${rotulo}: suavizar ${segundos.toFixed(0)} s, RAM mínima até aqui ${ramMin.toFixed(1)} GB`);
        console.log(tempos.at(-1));
        const sua = join(trabalho, `s${k}.mp4`);
        // 2n-1 quadros do RIFE + o último repetido = 2n, para a duração bater com o áudio
        ffmpeg(deQuadros(meio, fps * 2, 'tpad=stop_mode=clone:stop=1', 2 * n, sua));
        suaves.push(sua);
      });
    }
    const montar = (partes: string[], destino: string, taxa: number) => {
      const lista = join(trabalho, `lista_${taxa}.txt`);
      writeFileSync(lista, partes.map((p) => `file '${p.replaceAll('\\', '/')}'`).join('\n'));
      ffmpeg(['-f', 'concat', '-safe', '0', '-i', lista, '-i', entrada, '-map', '0:v', '-map', '1:a?', '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-pix_fmt', 'yuv420p', ...ETIQUETAS_709, '-r', String(taxa), '-c:a', 'copy', '-movflags', '+faststart', destino]);
      console.log(destino);
    };
    montar(ampliados, `${saida}_${LARGURA}x${ALTURA}_${fps}fps.mp4`, fps);
    if (!soAmpliar) montar(suaves, `${saida}_${LARGURA}x${ALTURA}_${fps * 2}fps.mp4`, fps * 2);
    console.log(`total ${((Date.now() - total) / 1000).toFixed(0)} s (inclui espera), RAM mínima ${ramMin.toFixed(1)} GB`);
  } finally {
    rmSync(trabalho, { recursive: true, force: true });
  }
}
if (import.meta.main) main().catch((e) => { console.error(String(e instanceof Error ? e.message : e)); process.exit(1); });
