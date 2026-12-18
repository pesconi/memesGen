// Rosto-mestre: um retrato em alta resolução por pessoa, feito só do recorte dela, para o dono escolher por letra.
// Duas rotas: restauração (parte dos pixels reais) e reconstrução (o Seedream redesenha). Livro e teto em cenas/cliente1/.
// ENVIA o recorte do rosto à fal.ai e GASTA: só com o ok do dono e com o valor em teto.json (0 = recusa tudo).
//   node scripts/rostos-mestre.ts folha      (só no PC: recorte original ao lado das versões, com letras)
//   node scripts/rostos-mestre.ts P3 codeformer codeformer70 seedvr seedream      (pula o que já existe; uma chamada por vez)
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { exigirVerba, gastoTotal, lerChave, type Producao } from './video-pago.ts';

const PASTA = 'cenas/cliente1';

// Nada de descrever o rosto: a aparência de cada um vem só do recorte.
const MANTER = 'Recreate this exact photo as a sharp high-resolution portrait of the same person. Same framing, same head angle, same facial expression, same gaze, same mouth opening. Keep identical: face shape, eyes, eyebrows, nose, lips, teeth, ears, age, weight, skin tone, hair color, hair style and hairline, beard, glasses if present, makeup if present. Do not beautify, do not make younger, do not slim the face, do not smooth the skin. Neutral soft front light, plain grey background. Realistic photograph, natural skin texture, no text.';

interface Rota { endpoint: string; usd: number; corpo: (img: string, w: number, h: number) => Record<string, unknown> }

const codeformer = (fidelity: number): Rota => ({
  endpoint: 'fal-ai/codeformer', usd: 0.01, // sai com 4,7 MP (medido), a 0,0021 por MP
  corpo: (img) => ({ image_url: img, fidelity, upscale_factor: 4, face_upscale: true, only_center_face: true, seed: 1 }),
});
// Largura e altura mínimas de 1920, na proporção do recorte
const seedream = (seed: number): Rota => ({
  endpoint: 'fal-ai/bytedance/seedream/v4.5/edit', usd: 0.04,
  corpo: (img, w, h) => ({ prompt: MANTER, image_urls: [img], image_size: { width: 1920, height: Math.max(1920, Math.round(1920 * h / w)) }, num_images: 1, max_images: 1, seed }),
});

// Preços das páginas da fal.ai em 2026-12-18. A restauração cobra por megapixel: conta-se 4,7 (CodeFormer, medido) e 4 (SeedVR2, sai com 2,1).
export const ROTAS: Record<string, Rota> = {
  codeformer: codeformer(0.95),
  codeformer70: codeformer(0.7),
  seedvr: { endpoint: 'fal-ai/seedvr/upscale/image', usd: 0.004, corpo: (img) => ({ image_url: img, upscale_mode: 'target', target_resolution: '1080p', noise_scale: 0.1, output_format: 'png', seed: 1 }) },
  seedream: seedream(1),
  seedream2: seedream(2),
};

async function pedir(url: string, init: RequestInit = {}): Promise<any> {
  const r = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', Authorization: `Key ${lerChave('FAL_KEY')}` } });
  const t = await r.text();
  if (!r.ok) throw new Error(`HTTP ${r.status}: ${t.slice(0, 300)}`);
  return JSON.parse(t);
}

async function gerar(prod: Producao, pessoa: string, nome: string): Promise<void> {
  const rota = ROTAS[nome];
  if (!rota || !/^P[1-6]$/.test(pessoa)) throw new Error(`uso: P1..P6 e ${Object.keys(ROTAS).join(', ')}`);
  const saida = `${PASTA}/rosto-mestre/${pessoa.toLowerCase()}-${nome}.png`;
  if (existsSync(saida)) return;
  const recorte = `${PASTA}/recortes/${pessoa.toLowerCase()}-rosto.png`;
  const png = readFileSync(recorte);
  exigirVerba(prod, rota.usd);
  const reg = { quando: new Date().toISOString(), etapa: 'rosto-mestre', modelo: nome, endpoint: rota.endpoint, refs: [recorte], saida, usd: rota.usd };
  let enviado = false;
  try {
    const corpo = rota.corpo(`data:image/png;base64,${png.toString('base64')}`, png.readUInt32BE(16), png.readUInt32BE(20));
    const sub = await pedir(`https://queue.fal.run/${rota.endpoint}`, { method: 'POST', body: JSON.stringify(corpo) });
    enviado = true;
    for (const inicio = Date.now(); (await pedir(sub.status_url)).status !== 'COMPLETED';) {
      if (Date.now() - inicio > 5 * 60_000) throw new Error('passou de 5 min');
      await new Promise((r) => setTimeout(r, 2000));
    }
    const res = await pedir(sub.response_url);
    const url = res.image?.url ?? res.images?.[0]?.url;
    if (!url) throw new Error('resposta sem imagem');
    const img = await fetch(url);
    if (!img.ok) throw new Error(`download: HTTP ${img.status}`);
    mkdirSync(`${PASTA}/rosto-mestre`, { recursive: true });
    writeFileSync(saida, Buffer.from(await img.arrayBuffer()));
    appendFileSync(prod.livro, JSON.stringify({ ...reg, request: sub.request_id, cobrado: true }) + '\n');
    console.log(saida);
  } catch (e) {
    const msg = (e as Error).message;
    appendFileSync(prod.livro, JSON.stringify({ ...reg, erro: msg, cobrado: enviado && !/^HTTP 422/.test(msg) }) + '\n');
    throw e;
  }
}

/** Folha única para celular: uma linha por pessoa; a letra não se repete entre pessoas. Não diz a rota, para a escolha ser às cegas. */
function folha(): void {
  const [largura, altura] = [480, 560];
  const args: string[] = ['-v', 'error', '-y'];
  const filtros: string[] = [];
  const posicoes: string[] = [];
  const chaveDasLetras: Record<string, string> = {};
  let letra = 0;
  for (let p = 1; p <= 6; p++) {
    const versoes = Object.keys(ROTAS).map((r) => `${PASTA}/rosto-mestre/p${p}-${r}.png`).filter((f) => existsSync(f));
    [`${PASTA}/recortes/p${p}-rosto.png`, ...versoes].forEach((arq, coluna) => {
      const nome = coluna === 0 ? `P${p} original` : String.fromCharCode(65 + letra++);
      if (coluna) chaveDasLetras[nome] = arq;
      const i = filtros.length;
      args.push('-i', arq);
      filtros.push(`[${i}:v]scale=${largura - 8}:${altura - 64}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${largura}:${altura}:(ow-iw)/2:56:color=white,drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='${nome}':fontsize=40:fontcolor=black:x=(w-tw)/2:y=8,format=rgb24[c${i}]`);
      posicoes.push(`${coluna * largura}_${(p - 1) * altura}`);
    });
  }
  const saida = `${PASTA}/para-ver/rostos-mestre.jpg`;
  mkdirSync(`${PASTA}/para-ver`, { recursive: true });
  const n = filtros.length;
  execFileSync('ffmpeg', [...args, '-filter_complex', `${filtros.join(';')};${filtros.map((_, i) => `[c${i}]`).join('')}xstack=inputs=${n}:layout=${posicoes.join('|')}:fill=white`, '-frames:v', '1', '-q:v', '2', saida]);
  writeFileSync(`${PASTA}/para-ver/letras.json`, JSON.stringify(chaveDasLetras, null, 1));
  console.log(`${saida}: ${Object.keys(chaveDasLetras).length} versões`);
}

if (import.meta.main && process.argv[2] === 'folha') folha();
else if (import.meta.main) {
  const { teto } = JSON.parse(readFileSync(`${PASTA}/teto.json`, 'utf8')) as { teto: number };
  const prod: Producao = { livro: `${PASTA}/gastos.jsonl`, teto, video: [] }; // nenhum vídeo liberado
  const [pessoa, ...rotas] = process.argv.slice(2);
  for (const r of rotas) await gerar(prod, pessoa!, r);
  console.log(`gasto: ${gastoTotal(prod.livro).toFixed(4)} de ${teto} US$`);
}
