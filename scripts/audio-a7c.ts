// Entrega A7c: trilha (ACE-Step 1.5 XL turbo) e efeitos (Stable Audio 3 Medium) originais, gerados no ComfyUI local.
// Uma geração por vez: pega a trava da placa, passa pelo porteiro, vigia a RAM e o youtubeGen e libera a memória no fim.
//
//   node scripts/audio-a7c.ts <tarefa> <seed> [<tarefa> <seed> ...]     (sem argumento lista as tarefas)
//   node scripts/audio-a7c.ts recortar                                  (trechos escolhidos, para o acabamento)
//
// Grava em cenas/a7/audio/<tarefa>_s<seed>.flac e, no recorte, em cenas/a7/audio/pronto/ (tudo fora do Git).
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as esperar } from 'node:timers/promises';
import { comTrava } from './trava-gpu.ts';

const COMFY = 'http://127.0.0.1:8188';
const SAIDA = 'cenas/a7/audio';
const RAM_MIN_GB = 5;

type No = { class_type: string; inputs: Record<string, unknown>; _meta: { title: string } };
type Grafo = Record<string, No>;
type Tarefa = { tipo: 'musica' | 'efeito'; segundos: number; pedido: string; bpm?: number; tom?: string };

// Trilha e efeitos pedidos do zero, sem citar música, artista ou marca.
const TAREFAS: Record<string, Tarefa> = {
  trilha: {
    tipo: 'musica', segundos: 30,
    pedido: 'Original instrumental Christmas music for a Brazilian family gathering, warm and joyful, gentle swaying bossa-samba groove, '
      + 'nylon string acoustic guitar, cavaquinho, soft pandeiro and shaker, glockenspiel and small bells, upright bass, '
      + 'cozy living room mood, light and playful, background score, no vocals',
  },
  sinos: { tipo: 'efeito', segundos: 4, pedido: 'Small sleigh bells jingling in two short festive shakes, bright and clean, close-up, no music, no voice' },
  passos: { tipo: 'efeito', segundos: 5, pedido: 'One man in heavy boots taking slow footsteps on a ceramic tile floor in a quiet house veranda, dry and close, no music, no voice' },
  ohh: { tipo: 'efeito', segundos: 4, pedido: 'A small family of adults, women and men, saying "ohhh!" together in happy surprise, warm living room, crowd reaction, no words, no applause, no music' },
  // Frágil (projetos/natal/fragil.md): trilha de aventura a 120 por minuto, para os cortes caírem na batida
  fragil: { tipo: 'musica', segundos: 24, bpm: 120, tom: 'D minor', pedido: 'Original instrumental action-comedy film trailer music, Christmas adventure, high energy, live orchestra and drum kit, pounding tom drums and taiko, driving staccato strings, bold brass stabs, electric bass groove, sleigh bells on the beat, huge and cheeky, punchy modern cinematic mix, no vocals' },
  baque: { tipo: 'efeito', segundos: 3, pedido: 'One very heavy large cardboard box dropping flat on a concrete warehouse floor, single deep boomy thud with a puff of dust, close, no music, no voice' },
  triciclo: { tipo: 'efeito', segundos: 5, pedido: 'Heavy cargo tricycle racing fast over wet cobblestones, rattling metal frame, rubber tires splashing through puddles, close, no music, no voice' },
  vento: { tipo: 'efeito', segundos: 5, pedido: 'Strong wind rushing past at high speed while riding downhill outdoors, coat fabric flapping hard, no music, no voice' },
  tampa: { tipo: 'efeito', segundos: 3, pedido: 'A big cardboard lid slammed shut on a large box, heard from inside the box, one dull deep whoomp and then muffled silence, no music, no voice' },
};

/** Trechos usados no vídeo (tomada escolhida de cada som): corta o silêncio e suaviza as pontas. */
const RECORTES: Record<string, { origem: string; inicio: number; duracao: number; saida?: number }> = {
  trilha: { origem: 'trilha_s7101', inicio: 0, duracao: 30 },
  sinos: { origem: 'sinos_s7201', inicio: 0, duracao: 1.2, saida: 0.2 }, // acaba antes da primeira fala
  sinos_final: { origem: 'sinos_s7202', inicio: 1.35, duracao: 1.45, saida: 0.3 }, // cauda natural, cabe no fim do vídeo
  passos: { origem: 'passos_s7301', inicio: 2.1, duracao: 2.25 },
  ohh: { origem: 'ohh_s7401', inicio: 0.08, duracao: 2.2 },
};

function recortar(): void {
  mkdirSync(join(SAIDA, 'pronto'), { recursive: true });
  for (const [nome, r] of Object.entries(RECORTES)) {
    execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-protocol_whitelist', 'file', '-ss', String(r.inicio), '-i', join(SAIDA, `${r.origem}.flac`), '-t', String(r.duracao),
      '-af', `afade=t=in:d=0.02,afade=t=out:st=${(r.duracao - (r.saida ?? 0.15)).toFixed(2)}:d=${r.saida ?? 0.15}`, join(SAIDA, 'pronto', `${nome}.wav`)]);
    console.log(`${join(SAIDA, 'pronto', `${nome}.wav`)} <- ${r.origem}`);
  }
}

const no = (g: Grafo, id: string, class_type: string, title: string, inputs: Record<string, unknown>): void => { g[id] = { class_type, inputs, _meta: { title } }; };

function grafoMusica(t: Tarefa, seed: number, prefixo: string): Grafo {
  const g: Grafo = {};
  no(g, 'unet', 'UNETLoader', 'Modelo ACE-Step 1.5 XL turbo', { unet_name: 'acestep_v1.5_xl_turbo_bf16.safetensors', weight_dtype: 'default' });
  no(g, 'clip', 'DualCLIPLoader', 'Codificadores de texto', { clip_name1: 'qwen_0.6b_ace15.safetensors', clip_name2: 'qwen_4b_ace15.safetensors', type: 'ace', device: 'default' });
  no(g, 'vae', 'VAELoader', 'VAE de áudio', { vae_name: 'ace_1.5_vae.safetensors' });
  no(g, 'pos', 'TextEncodeAceStepAudio1.5', 'Pedido', {
    clip: ['clip', 0], tags: t.pedido, lyrics: '[Instrumental]', seed, bpm: t.bpm ?? 100, duration: t.segundos, timesignature: '4',
    language: 'pt', keyscale: t.tom ?? 'G major', generate_audio_codes: true, cfg_scale: 2, temperature: 0.85, top_p: 0.9, top_k: 0, min_p: 0,
  });
  no(g, 'neg', 'ConditioningZeroOut', 'Negativo vazio', { conditioning: ['pos', 0] });
  no(g, 'lat', 'EmptyAceStep1.5LatentAudio', 'Áudio vazio', { seconds: t.segundos, batch_size: 1 });
  no(g, 'shift', 'ModelSamplingAuraFlow', 'Ajuste de passos', { model: ['unet', 0], shift: 3 });
  no(g, 'gera', 'KSampler', 'Gerar', { model: ['shift', 0], positive: ['pos', 0], negative: ['neg', 0], latent_image: ['lat', 0], seed, steps: 8, cfg: 1, sampler_name: 'euler', scheduler: 'simple', denoise: 1 });
  no(g, 'som', 'VAEDecodeAudio', 'Decodificar', { samples: ['gera', 0], vae: ['vae', 0] });
  no(g, 'salva', 'SaveAudioAdvanced', 'Salvar', { audio: ['som', 0], filename_prefix: prefixo, format: 'flac' });
  return g;
}

function grafoEfeito(t: Tarefa, seed: number, prefixo: string): Grafo {
  const g: Grafo = {};
  no(g, 'ckpt', 'CheckpointLoaderSimple', 'Modelo Stable Audio 3 Medium', { ckpt_name: 'stable_audio_3_medium.safetensors' });
  no(g, 'clip', 'CLIPLoader', 'Codificador de texto', { clip_name: 't5gemma_b_b_ul2.safetensors', type: 'stable_audio', device: 'default' });
  no(g, 'pos', 'CLIPTextEncode', 'Pedido', { text: t.pedido, clip: ['clip', 0] });
  no(g, 'neg', 'CLIPTextEncode', 'Negativo vazio', { text: '', clip: ['clip', 0] });
  no(g, 'lat', 'EmptyLatentAudio', 'Áudio vazio', { seconds: t.segundos, batch_size: 1 });
  no(g, 'gera', 'KSampler', 'Gerar', { model: ['ckpt', 0], positive: ['pos', 0], negative: ['neg', 0], latent_image: ['lat', 0], seed, steps: 8, cfg: 1, sampler_name: 'lcm', scheduler: 'simple', denoise: 1 });
  no(g, 'som', 'VAEDecodeAudio', 'Decodificar', { samples: ['gera', 0], vae: ['ckpt', 2] });
  no(g, 'salva', 'SaveAudioAdvanced', 'Salvar', { audio: ['som', 0], filename_prefix: prefixo, format: 'flac' });
  return g;
}

const json = async (caminho: string, corpo?: unknown): Promise<any> => {
  const r = await fetch(`${COMFY}${caminho}`, corpo === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
  const t = await r.text();
  return t ? JSON.parse(t) : {};
};

/** null = o youtubeGen não precisa do PC. Com o banco desligado, confere também os processos (docs/porteiro.md). */
function youtubeGenOcupado(): string | null {
  const s = execFileSync('node', ['--disable-warning=ExperimentalWarning', 'scripts/porteiro-vigia.ts', '--uma-vez'], { encoding: 'utf8', timeout: 30_000 }).trim();
  if (/youtubeGen livre/.test(s)) return null;
  if (!/ECONNREFUSED/.test(s)) return s;
  const n = execFileSync('powershell', ['-NoProfile', '-Command',
    "@(Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -ne $PID -and $_.Name -match '^(node|ffmpeg|python|python3|pythonw)(\\.exe)?$' -and $_.CommandLine -match 'youtubeGen' }).Count"],
    { encoding: 'utf8', timeout: 30_000 }).trim();
  return n === '0' ? null : `${n} processo(s) do youtubeGen em execução`;
}

function porteiro(): string | null {
  const yt = youtubeGenOcupado();
  if (yt) return yt;
  try { console.log(execFileSync('powershell', ['-NoProfile', '-File', 'scripts/porteiro.ps1'], { encoding: 'utf8' }).trim()); return null; }
  catch (e) { return (e as { stdout?: string }).stdout?.trim() || String(e); }
}

async function gerar(nome: string, seed: number): Promise<void> {
  const t = TAREFAS[nome];
  const prefixo = `natal/a7c_${nome}_s${seed}`;
  const destino = join(SAIDA, `${nome}_s${seed}.flac`);
  const inicio = Date.now();
  const { prompt_id: id, ...resto } = await json('/prompt', { prompt: (t.tipo === 'musica' ? grafoMusica : grafoEfeito)(t, seed, prefixo) });
  if (!id) throw new Error(`ComfyUI recusou: ${JSON.stringify(resto).slice(0, 1500)}`);
  let ramMin = Infinity, volta = 0;
  try {
    for (;;) {
      await esperar(1000);
      const item = (await json(`/history/${id}`))[id];
      if (item?.status?.status_str === 'error') throw new Error(`erro na geração: ${JSON.stringify(item.status.messages).slice(-800)}`);
      if (item?.status?.completed) {
        const arq = Object.values(item.outputs as Record<string, Record<string, { filename: string; subfolder: string; type: string }[]>>)
          .flatMap((o) => Object.values(o).flat()).find((a) => a?.filename?.endsWith('.flac'));
        if (!arq) throw new Error('terminou sem arquivo');
        writeFileSync(destino, Buffer.from(await (await fetch(`${COMFY}/view?${new URLSearchParams({ filename: arq.filename, subfolder: arq.subfolder, type: arq.type })}`)).arrayBuffer()));
        break;
      }
      const ram = (await json('/system_stats')).system.ram_free / 1024 ** 3;
      ramMin = Math.min(ramMin, ram);
      if (ram < RAM_MIN_GB) throw new Error(`RAM livre ${ram.toFixed(1)} GB`);
      if (++volta % 15 === 0) { const yt = youtubeGenOcupado(); if (yt) throw new Error(`cedeu o PC: ${yt}`); }
      if (Date.now() - inicio > 20 * 60_000) throw new Error('mais de 20 min sem resultado');
    }
  } catch (e) { await json('/interrupt', {}).catch(() => {}); throw e; }
  console.log(`${destino}  (${((Date.now() - inicio) / 1000).toFixed(0)} s, RAM mínima ${ramMin === Infinity ? '-' : ramMin.toFixed(1)} GB)`);
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args[0] === 'recortar') return recortar();
  const pedidos: [string, number][] = [];
  for (let i = 0; i < args.length; i += 2) pedidos.push([args[i], Number(args[i + 1])]);
  if (pedidos.length === 0 || pedidos.some(([n, s]) => !TAREFAS[n] || !Number.isInteger(s))) {
    console.log(`uso: audio-a7c.ts <tarefa> <seed> [...]; tarefas: ${Object.keys(TAREFAS).join(' ')}`);
    process.exit(args.length ? 1 : 0);
  }
  mkdirSync(SAIDA, { recursive: true });
  await comTrava('A7c', async () => {
    try {
      for (const [nome, seed] of pedidos) {
        // Descarrega antes de cada geração: o porteiro exige 12 GB livres e os dois modelos não cabem juntos com folga.
        await json('/free', { unload_models: true, free_memory: true });
        await esperar(6000);
        const motivo = porteiro();
        if (motivo) throw new Error(`porteiro: ${motivo}`);
        await gerar(nome, seed);
      }
    } finally {
      await json('/free', { unload_models: true, free_memory: true }).catch(() => {});
      await esperar(6000);
    }
  });
}
main().catch((e) => { console.error(String(e instanceof Error ? e.message : e)); process.exit(1); });
