// Rota B do teste de qualidade (2026-12-18): vídeo e voz em serviços pagos, com teto de gasto somando todos.
// Chaves só em .env.local (FAL_KEY, RUNWAY_API_KEY, GEMINI_API_KEY, ELEVENLABS_API_KEY); nunca impressas.
// Antes de cada chamada estima o custo pelo preço publicado e recusa se o total passar do teto.
// Cada chamada (feita ou falhada depois do envio) entra em cenas/qualidade/gastos.jsonl.
//
//   node scripts/video-pago.ts gerar <modelo> <imagem.png> <saida.mp4> <segundos> "<prompt>" [--sem-audio] [--guia <video.mp4>]
//   node scripts/video-pago.ts voz <voice_id> <saida.mp3> "<texto>"
//   node scripts/video-pago.ts vozes [filtro]       (lista vozes da ElevenLabs)
//   node scripts/video-pago.ts gasto | precos | chaves
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export const TETO_EUR = 20; // teto do dono
export const EUR_USD = 1.05; // câmbio conservador (o real em dez/2026 é maior), para o teto em US$ nunca passar de 20 €
export const TETO_USD = Math.floor(TETO_EUR * EUR_USD * 100) / 100;
const LIVRO = 'cenas/qualidade/gastos.jsonl';
const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Servico = 'fal' | 'runway' | 'gemini';
const CHAVE: Record<Servico | 'eleven', string> = { fal: 'FAL_KEY', runway: 'RUNWAY_API_KEY', gemini: 'GEMINI_API_KEY', eleven: 'ELEVENLABS_API_KEY' };

interface Pedido { img: string; prompt: string; seg: number; audio: boolean; guia?: string }
interface Modelo {
  servico: Servico;
  endpoint: string;
  /** US$ por segundo de vídeo, com e sem áudio, do preço publicado (2026-12-18). */
  usdPorSeg: { audio: number; mudo: number };
  duracoes: number[];
  precisaGuia?: boolean;
  corpo: (p: Pedido) => Record<string, unknown>;
}

export const MODELOS: Record<string, Modelo> = {
  kling3: {
    servico: 'fal', endpoint: 'fal-ai/kling-video/v3/pro/image-to-video',
    usdPorSeg: { audio: 0.168, mudo: 0.112 }, duracoes: [3, 4, 5, 6, 7, 8, 9, 10],
    corpo: (p) => ({ start_image_url: p.img, prompt: p.prompt, duration: String(p.seg), generate_audio: p.audio }),
  },
  kling4: {
    // 0,157 US$/s a 720p (0,235 a 1080p); o som vem sempre incluído, sem opção de desligar
    servico: 'fal', endpoint: 'kling/v4/image-to-video',
    usdPorSeg: { audio: 0.157, mudo: 0.157 }, duracoes: [3, 4, 5, 6, 7, 8, 9, 10],
    corpo: (p) => ({ start_image_url: p.img, prompt: p.prompt, duration: p.seg, resolution: '720p' }),
  },
  veo31fast: {
    servico: 'fal', endpoint: 'fal-ai/veo3.1/fast/image-to-video',
    usdPorSeg: { audio: 0.15, mudo: 0.1 }, duracoes: [4, 6, 8],
    corpo: (p) => ({ image_url: p.img, prompt: p.prompt, duration: `${p.seg}s`, aspect_ratio: '9:16', resolution: '720p', generate_audio: p.audio }),
  },
  veo31: {
    servico: 'fal', endpoint: 'fal-ai/veo3.1/image-to-video',
    usdPorSeg: { audio: 0.4, mudo: 0.2 }, duracoes: [4, 6, 8],
    corpo: (p) => ({ image_url: p.img, prompt: p.prompt, duration: `${p.seg}s`, aspect_ratio: '9:16', resolution: '720p', generate_audio: p.audio }),
  },
  seedance25: {
    // por tokens: 720x1280x24/1024 x US$0,0214/1000 ≈ 0,473 US$/s; sem preço mudo publicado
    servico: 'fal', endpoint: 'bytedance/seedance-2.5/image-to-video',
    usdPorSeg: { audio: 0.473, mudo: 0.473 }, duracoes: [4, 5, 6, 7, 8],
    corpo: (p) => ({ image_url: p.img, prompt: p.prompt, duration: String(p.seg), resolution: '720p', aspect_ratio: '9:16', generate_audio: p.audio }),
  },
  gen45: {
    servico: 'runway', endpoint: '/v1/image_to_video', // 12 créditos/s a 0,01 US$; sem áudio
    usdPorSeg: { audio: 0.12, mudo: 0.12 }, duracoes: [2, 3, 4, 5, 6, 7, 8, 9, 10],
    corpo: (p) => ({ model: 'gen4.5', promptImage: p.img, promptText: p.prompt, ratio: '720:1280', duration: p.seg }),
  },
  acttwo: {
    servico: 'runway', endpoint: '/v1/character_performance', // 5 créditos/s; duração = a do vídeo-guia
    usdPorSeg: { audio: 0.05, mudo: 0.05 }, duracoes: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], precisaGuia: true,
    corpo: (p) => ({ model: 'act_two', character: { type: 'image', uri: p.img }, reference: { type: 'video', uri: p.guia }, bodyControl: true, expressionIntensity: 3, ratio: '720:1280' }),
  },
  veo31fast_rw: {
    servico: 'runway', endpoint: '/v1/image_to_video', // Veo 3.1 Fast revendido pela Runway: 15 créditos/s com áudio
    usdPorSeg: { audio: 0.15, mudo: 0.1 }, duracoes: [4, 6, 8],
    corpo: (p) => ({ model: 'veo3.1_fast', promptImage: p.img, promptText: p.prompt, ratio: '720:1280', duration: p.seg, audio: p.audio }),
  },
  veo31_rw: {
    servico: 'runway', endpoint: '/v1/image_to_video', // Veo 3.1 pela Runway: 40 créditos/s com áudio
    usdPorSeg: { audio: 0.4, mudo: 0.2 }, duracoes: [4, 6, 8],
    corpo: (p) => ({ model: 'veo3.1', promptImage: p.img, promptText: p.prompt, ratio: '720:1280', duration: p.seg, audio: p.audio }),
  },
  // Outros modelos revendidos pela Runway (preços da página de preços da Runway, 0,01 US$ por crédito, 2026-12-18)
  kling3pro_rw: {
    servico: 'runway', endpoint: '/v1/image_to_video', usdPorSeg: { audio: 0.17, mudo: 0.12 }, duracoes: [3, 4, 5, 6, 7, 8, 9, 10],
    corpo: (p) => ({ model: 'kling3.0_pro', promptImage: p.img, promptText: p.prompt, ratio: '1080:1920', duration: p.seg, audio: p.audio }),
  },
  kling4_rw: {
    // 12,56 créditos/s com desconto até 30/11; preço cheio ~15,7: uso o cheio
    servico: 'runway', endpoint: '/v1/image_to_video', usdPorSeg: { audio: 0.157, mudo: 0.157 }, duracoes: [3, 4, 5, 6, 7, 8, 9, 10],
    corpo: (p) => ({ model: 'kling_4', promptImage: p.img, promptText: p.prompt, ratio: 'auto_720p', duration: p.seg }),
  },
  kling4guia_rw: {
    // com vídeo-guia: ~9,4 créditos/s de saída + 9,4/s do guia (preço cheio, sem o desconto de novembro); guia e saída de mesma duração
    servico: 'runway', endpoint: '/v1/image_to_video', usdPorSeg: { audio: 0.19, mudo: 0.19 }, duracoes: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], precisaGuia: true,
    corpo: (p) => ({ model: 'kling_4', promptImage: p.img, promptText: p.prompt, ratio: 'auto_720p', duration: p.seg, referenceVideos: [{ uri: p.guia }] }),
  },
  seedance25_rw: {
    servico: 'runway', endpoint: '/v1/image_to_video', usdPorSeg: { audio: 0.3, mudo: 0.3 }, duracoes: [4, 5, 6, 7, 8],
    corpo: (p) => ({ model: 'seedance2_5', promptImage: p.img, promptText: p.prompt, ratio: '720:1280', duration: p.seg, audio: p.audio }),
  },
  wan3_rw: {
    servico: 'runway', endpoint: '/v1/image_to_video', usdPorSeg: { audio: 0.1, mudo: 0.1 }, duracoes: [2, 3, 4, 5, 6, 7, 8, 9, 10],
    corpo: (p) => ({ model: 'wan3', promptImage: p.img, promptText: p.prompt, ratio: '720:1280', duration: p.seg, audio: p.audio }),
  },
  hailuo3_rw: {
    // 10 créditos/s + 2 pela imagem inicial
    servico: 'runway', endpoint: '/v1/image_to_video', usdPorSeg: { audio: 0.105, mudo: 0.105 }, duracoes: [5, 6, 7, 8, 9, 10],
    corpo: (p) => ({ model: 'hailuo3', promptImage: p.img, promptText: p.prompt, ratio: '9:16', resolution: '768p', duration: p.seg }),
  },
  omni: {
    // substituto do Veo na API do Gemini; preço oficial não confirmado (~0,07 US$/s a 720p); margem: 0,15
    servico: 'gemini', endpoint: 'gemini-omni-1.2-flash',
    usdPorSeg: { audio: 0.15, mudo: 0.15 }, duracoes: [3, 4, 5, 6, 7, 8, 9, 10],
    corpo: (p) => ({
      model: 'gemini-omni-1.2-flash',
      input: [{ type: 'image', data: p.img.split(',')[1], mime_type: p.img.slice(5, p.img.indexOf(';')) }, { type: 'text', text: p.prompt }],
      response_format: { type: 'video', aspect_ratio: '9:16', resolution: '720p', duration: `${p.seg}s` },
    }),
  },
};

/** ElevenLabs: estimativa conservadora (preço avulso varia por plano). */
export const USD_POR_CARACTERE_VOZ = 0.0003;

export function custoEstimado(m: Modelo, seg: number, audio: boolean): number {
  return Math.round(m.usdPorSeg[audio ? 'audio' : 'mudo'] * seg * 1000) / 1000;
}

export function gastoTotal(livro = LIVRO): number {
  if (!existsSync(livro)) return 0;
  return readFileSync(livro, 'utf8').split('\n').filter(Boolean)
    .map((l) => JSON.parse(l) as { usd?: number; cobrado?: boolean })
    .reduce((s, r) => s + (r.cobrado === false ? 0 : r.usd ?? 0), 0);
}

export function lerChave(nome: string, arq = '.env.local'): string | undefined {
  if (!existsSync(arq)) return undefined;
  const linha = readFileSync(arq, 'utf8').split(/\r?\n/).find((l) => new RegExp(`^\\s*${nome}\\s*=`).test(l));
  return linha?.split('=').slice(1).join('=').trim().replace(/^["']|["']$/g, '') || undefined;
}

function chave(nome: string): string {
  const v = lerChave(nome);
  if (!v) throw new Error(`falta ${nome} em .env.local (o dono grava a chave lá)`);
  return v;
}

function cabecalhos(s: Servico, key: string): Record<string, string> {
  if (s === 'fal') return { Authorization: `Key ${key}` };
  if (s === 'runway') return { Authorization: `Bearer ${key}`, 'X-Runway-Version': '2024-11-06' };
  return { 'x-goog-api-key': key };
}

async function pedir(url: string, h: Record<string, string>, init: RequestInit = {}): Promise<any> {
  const r = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', ...h } });
  const txt = await r.text();
  if (!r.ok) throw new Error(`HTTP ${r.status} em ${url.replace(/\?.*/, '')}: ${txt.slice(0, 400)}`);
  return txt ? JSON.parse(txt) : {};
}

/** Tipo pelo conteúdo, não pelo nome: a fal.ai devolve JPEG mesmo quando o arquivo é gravado como .png. */
export function tipoMidia(b: Buffer): string {
  if (b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return 'image/png';
  if (b.subarray(0, 2).equals(Buffer.from([0xff, 0xd8]))) return 'image/jpeg';
  if (b.subarray(4, 8).toString('latin1') === 'ftyp') return 'video/mp4';
  throw new Error('arquivo não é PNG, JPEG nem MP4');
}

function dataUri(caminho: string): string {
  const b = readFileSync(caminho);
  return `data:${tipoMidia(b)};base64,${b.toString('base64')}`;
}

function duracaoVideo(caminho: string): number {
  return Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', caminho], { encoding: 'utf8' }).trim());
}

async function baixar(url: string, saida: string, h: Record<string, string> = {}) {
  const r = await fetch(url, { headers: h });
  if (!r.ok) throw new Error(`download falhou: HTTP ${r.status}`);
  mkdirSync(dirname(saida), { recursive: true });
  writeFileSync(saida, Buffer.from(await r.arrayBuffer()));
}

/** Envia, espera e grava o vídeo; devolve o id do pedido. */
async function executar(m: Modelo, p: Pedido, saida: string, aoEnviar: () => void): Promise<string> {
  const key = chave(CHAVE[m.servico]);
  const h = cabecalhos(m.servico, key);
  const inicio = Date.now();
  const prazo = () => { if (Date.now() - inicio > 20 * 60_000) throw new Error('demorou mais de 20 min'); };
  if (m.servico === 'fal') {
    const sub = await pedir(`https://queue.fal.run/${m.endpoint}`, h, { method: 'POST', body: JSON.stringify(m.corpo(p)) });
    aoEnviar();
    for (;;) { await dormir(5000); prazo(); if ((await pedir(sub.status_url, h)).status === 'COMPLETED') break; }
    const res = await pedir(sub.response_url, h);
    const url = res.video?.url ?? res.output?.video?.url;
    if (!url) throw new Error(`resposta sem vídeo: ${JSON.stringify(res).slice(0, 300)}`);
    await baixar(url, saida);
    return sub.request_id;
  }
  if (m.servico === 'runway') {
    const base = 'https://api.dev.runwayml.com';
    const sub = await pedir(base + m.endpoint, h, { method: 'POST', body: JSON.stringify(m.corpo(p)) });
    aoEnviar();
    for (;;) {
      await dormir(6000); prazo();
      const t = await pedir(`${base}/v1/tasks/${sub.id}`, h);
      if (t.status === 'SUCCEEDED') { await baixar(t.output[0], saida); return sub.id; }
      if (['FAILED', 'CANCELLED'].includes(t.status)) throw new Error(`Runway ${t.status}: ${t.failure ?? ''} ${t.failureCode ?? ''}`);
    }
  }
  // gemini: chamada síncrona; vídeo em base64 nos passos da resposta
  aoEnviar();
  const res = await pedir('https://generativelanguage.googleapis.com/v1beta/interactions', h, { method: 'POST', body: JSON.stringify(m.corpo(p)), signal: AbortSignal.timeout(20 * 60_000) });
  const vid = (res.steps ?? []).flatMap((s: any) => s.content ?? []).find((c: any) => c.type === 'video')?.data ?? res.output_video?.data;
  if (!vid) throw new Error(`resposta sem vídeo: ${JSON.stringify(res).slice(0, 300)}`);
  mkdirSync(dirname(saida), { recursive: true });
  writeFileSync(saida, Buffer.from(vid, 'base64'));
  return res.id ?? '';
}

async function gerar(nome: string, imagem: string, saida: string, seg: number, prompt: string, audio: boolean, guia?: string) {
  const m = MODELOS[nome];
  if (!m) throw new Error(`modelo desconhecido: ${nome} (use: ${Object.keys(MODELOS).join(', ')})`);
  if (m.precisaGuia) {
    if (!guia) throw new Error(`${nome} precisa de --guia <video.mp4>`);
    seg = Math.ceil(duracaoVideo(guia));
  }
  if (!m.duracoes.includes(seg)) throw new Error(`${nome} aceita ${m.duracoes.join('/')} s`);
  const usd = custoEstimado(m, seg, audio);
  const antes = gastoTotal();
  if (antes + usd > TETO_USD) throw new Error(`recusado: gasto ${antes.toFixed(2)} + ${usd} > teto ${TETO_USD} US$`);
  chave(CHAVE[m.servico]); // falha cedo, sem registrar gasto
  const inicio = Date.now();
  const registro = { quando: new Date().toISOString(), modelo: nome, endpoint: m.endpoint, imagem, guia, saida, seg, audio, usd, prompt };
  let enviado = false;
  try {
    const id = await executar(m, { img: dataUri(imagem), prompt, seg, audio, guia: guia && dataUri(guia) }, saida, () => {
      enviado = true;
      console.log(`enviado ${nome} (${usd} US$ estimado)`);
    });
    const segundos = Math.round((Date.now() - inicio) / 1000);
    appendFileSync(LIVRO, JSON.stringify({ ...registro, request: id, segundos, cobrado: true }) + '\n');
    console.log(JSON.stringify({ saida, usd, segundos, total: Math.round((antes + usd) * 100) / 100 }));
  } catch (e) {
    // Erro antes do envio não é cobrado; depois do envio conta como cobrado (lado seguro do teto).
    appendFileSync(LIVRO, JSON.stringify({ ...registro, erro: (e as Error).message.slice(0, 300), cobrado: enviado }) + '\n');
    throw e;
  }
}

async function voz(voiceId: string, saida: string, texto: string) {
  const usd = Math.round(texto.length * USD_POR_CARACTERE_VOZ * 1000) / 1000;
  const antes = gastoTotal();
  if (antes + usd > TETO_USD) throw new Error(`recusado: teto ${TETO_USD} US$`);
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
    method: 'POST', headers: { 'xi-api-key': chave(CHAVE.eleven), 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: texto, model_id: 'eleven_multilingual_v2' }),
  });
  const reg = { quando: new Date().toISOString(), modelo: 'elevenlabs', saida, usd, texto };
  if (!r.ok) {
    appendFileSync(LIVRO, JSON.stringify({ ...reg, erro: `HTTP ${r.status}`, cobrado: false }) + '\n');
    throw new Error(`ElevenLabs HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`);
  }
  mkdirSync(dirname(saida), { recursive: true });
  writeFileSync(saida, Buffer.from(await r.arrayBuffer()));
  appendFileSync(LIVRO, JSON.stringify({ ...reg, cobrado: true }) + '\n');
  console.log(JSON.stringify({ saida, usd }));
}

/** Imagens no fal.ai (texto para imagem ou edição que mantém o rosto). Preço por imagem da página do modelo. */
export const IMAGENS: Record<string, { endpoint: string; usd: number; corpo: (prompt: string, ref?: string) => Record<string, unknown> }> = {
  fluxultra: { endpoint: 'fal-ai/flux-pro/v1.1-ultra', usd: 0.06, corpo: (prompt) => ({ prompt, aspect_ratio: '9:16', raw: true, num_images: 1, safety_tolerance: '2' }) },
  kontext: { endpoint: 'fal-ai/flux-pro/kontext', usd: 0.04, corpo: (prompt, ref) => ({ prompt, image_url: ref, aspect_ratio: '9:16', num_images: 1, safety_tolerance: '2' }) },
};

async function imagem(nome: string, saida: string, prompt: string, ref?: string) {
  const m = IMAGENS[nome];
  if (!m) throw new Error(`imagem: use ${Object.keys(IMAGENS).join(', ')}`);
  const antes = gastoTotal();
  if (antes + m.usd > TETO_USD) throw new Error(`recusado: teto ${TETO_USD} US$`);
  const h = cabecalhos('fal', chave(CHAVE.fal));
  const reg = { quando: new Date().toISOString(), modelo: nome, endpoint: m.endpoint, imagem: ref, saida, usd: m.usd, prompt };
  let enviado = false;
  const inicio = Date.now();
  try {
    const sub = await pedir(`https://queue.fal.run/${m.endpoint}`, h, { method: 'POST', body: JSON.stringify(m.corpo(prompt, ref && dataUri(ref))) });
    enviado = true;
    for (;;) { await dormir(3000); if ((await pedir(sub.status_url, h)).status === 'COMPLETED') break; if (Date.now() - inicio > 5 * 60_000) throw new Error('imagem passou de 5 min'); }
    const res = await pedir(sub.response_url, h);
    const url = res.images?.[0]?.url;
    if (!url) throw new Error(`resposta sem imagem: ${JSON.stringify(res).slice(0, 300)}`);
    await baixar(url, saida);
    appendFileSync(LIVRO, JSON.stringify({ ...reg, request: sub.request_id, segundos: Math.round((Date.now() - inicio) / 1000), cobrado: true }) + '\n');
    console.log(JSON.stringify({ saida, usd: m.usd }));
  } catch (e) {
    appendFileSync(LIVRO, JSON.stringify({ ...reg, erro: (e as Error).message.slice(0, 300), cobrado: enviado }) + '\n');
    throw e;
  }
}

async function vozes(filtro = '') {
  const r = await pedir('https://api.elevenlabs.io/v1/voices', { 'xi-api-key': chave(CHAVE.eleven) });
  for (const v of r.voices ?? []) {
    const linha = `${v.voice_id} ${v.name} ${JSON.stringify(v.labels ?? {})}`;
    if (linha.toLowerCase().includes(filtro.toLowerCase())) console.log(linha);
  }
}

if (import.meta.main) {
  const [cmd, ...a] = process.argv.slice(2);
  mkdirSync(dirname(LIVRO), { recursive: true });
  if (cmd === 'gerar') {
    const [nome, img, saida, seg, prompt] = a;
    const gi = a.indexOf('--guia');
    await gerar(nome, img, saida, Number(seg), prompt, !a.includes('--sem-audio'), gi >= 0 ? a[gi + 1] : undefined);
  } else if (cmd === 'imagem') {
    await imagem(a[0], a[1], a[2], a[3]);
  } else if (cmd === 'voz') {
    await voz(a[0], a[1], a[2]);
  } else if (cmd === 'vozes') {
    await vozes(a[0]);
  } else if (cmd === 'gasto') {
    console.log(`gasto: ${gastoTotal().toFixed(2)} US$ de ${TETO_USD}`);
  } else if (cmd === 'precos') {
    for (const [n, m] of Object.entries(MODELOS)) console.log(n, m.servico, m.endpoint, m.usdPorSeg, 'durações', m.duracoes.join('/'));
  } else if (cmd === 'chaves') {
    for (const [s, n] of Object.entries(CHAVE)) console.log(s, n, lerChave(n) ? 'presente' : 'ausente');
  } else {
    console.log('uso: gerar <modelo> <imagem> <saida.mp4> <seg> "<prompt>" [--sem-audio] [--guia v.mp4] | imagem <fluxultra|kontext> <saida.png> "<prompt>" [ref.png] | voz <voice_id> <saida.mp3> "<texto>" | vozes [filtro] | gasto | precos | chaves');
  }
}
