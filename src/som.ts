// Som do estúdio: efeitos sintetizados do zero (sem amostra nem modelo; obra própria), música por trechos e medida de volume.
// Usado pelo montador (src/montador.ts) e pelos roteiros de prova em scripts/.
import { execFileSync, spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { lerEbur128 } from './acabamento.ts';

export const SR = 48000;
export const TAU = 2 * Math.PI;

/** Acaso com semente: o mesmo vídeo sai sempre com o mesmo som. */
export function acaso(seed: number): () => number {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export class Faixa {
  l: Float64Array; r: Float64Array;
  constructor(segundos: number) { this.l = new Float64Array(Math.ceil(segundos * SR)); this.r = new Float64Array(this.l.length); }
  somar(t: number, x: Float64Array, ganho = 1, pan = 0): void {
    const i0 = Math.round(t * SR);
    const gl = ganho * Math.cos((pan + 1) * Math.PI / 4) * Math.SQRT2, gr = ganho * Math.sin((pan + 1) * Math.PI / 4) * Math.SQRT2;
    for (let i = 0; i < x.length; i++) if (i0 + i >= 0 && i0 + i < this.l.length) { this.l[i0 + i]! += x[i]! * gl; this.r[i0 + i]! += x[i]! * gr; }
  }
  /** Eco curto de sala, para os sons não ficarem secos. */
  sala(mistura: number, seed = 5): void {
    const rnd = acaso(seed);
    const ecos = Array.from({ length: 24 }, (_, k) => ({ d: Math.round((0.011 + 0.16 * (k + rnd()) / 24) * SR), g: mistura * Math.exp(-3.2 * k / 24) * (rnd() < 0.5 ? -1 : 1) * 0.4 }));
    for (const c of [this.l, this.r]) { const s = c.slice(); for (const e of ecos) { const d = e.d + (c === this.r ? 137 : 0); for (let i = d; i < c.length; i++) c[i]! += s[i - d]! * e.g; } }
  }
  gravar(arquivo: string): void {
    const n = this.l.length, b = Buffer.alloc(44 + n * 4);
    b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
    b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
    for (let i = 0; i < n; i++) { b.writeInt16LE(Math.round(Math.tanh(this.l[i]!) * 32000), 44 + i * 4); b.writeInt16LE(Math.round(Math.tanh(this.r[i]!) * 32000), 46 + i * 4); }
    writeFileSync(arquivo, b);
  }
}

export const onda = (seg: number, f: (t: number, i: number) => number): Float64Array => Float64Array.from({ length: Math.round(seg * SR) }, (_, i) => f(i / SR, i));

/** Soma de parciais com decaimento próprio: sino, louça, clique de metal. */
export const parciais = (seg: number, p: [hz: number, ganho: number, queda: number][]): Float64Array =>
  onda(seg, (t) => p.reduce((s, [hz, g, q]) => s + g * Math.sin(TAU * hz * t) * Math.exp(-q * t), 0) * Math.min(1, t * 2000));

export const passo = (f: Faixa, rnd: () => number, s: number, ganho = 0.14, pan = 0.3) => f.somar(s, onda(0.14, (x) => (Math.sin(TAU * 95 * x) + (rnd() * 2 - 1) * 0.25) * Math.exp(-38 * x)), ganho, pan);

/** Curva suave (Catmull-Rom) que passa pelas chaves, como expressão do ffmpeg em `T`, o tempo do filme. */
export function curva(chaves: [number, number][]): string {
  const n = chaves.length, inclina = chaves.map(([t, v], i) => {
    const a = chaves[Math.max(0, i - 1)]!, b = chaves[Math.min(n - 1, i + 1)]!;
    const [antes, depois] = [(v - a[1]) / (t - a[0] || 1), (b[1] - v) / (b[0] - t || 1)];
    return i === 0 ? depois : i === n - 1 ? antes : antes * depois <= 0 ? 0 : (b[1] - a[1]) / (b[0] - a[0]);
  });
  return chaves.slice(1).reduceRight((resto, [t1, v1], i) => {
    const [t0, v0] = chaves[i]!, h = t1 - t0, d = v1 - v0, m0 = inclina[i]! * h, m1 = inclina[i + 1]! * h;
    const u = `clip((T-${t0})/${h.toFixed(4)},0,1)`, c = (x: number) => x.toFixed(5);
    return `if(lt(T,${t1}),${c(v0)}+${u}*(${c(m0)}+${u}*(${c(3 * d - 2 * m0 - m1)}+${u}*(${c(m0 + m1 - 2 * d)}))),${resto})`;
  }, chaves.at(-1)![1].toFixed(5));
}

export function volume(arq: string, filtro = ''): { lufs: number; picoDb: number } {
  const r = spawnSync('ffmpeg', ['-nostdin', '-hide_banner', '-i', arq, '-vn', '-af', `${filtro}ebur128=peak=true:framelog=quiet`, '-f', 'null', '-'], { encoding: 'utf8' });
  return lerEbur128(r.stderr);
}

/** Trecho da trilha que entra em `em`, a partir do segundo `de` do arquivo, com a duração pedida. */
export interface TrechoMusica { em: number; de: number; dur: number; entra: number; sai: number }
export function trilha(arquivo: string, trechos: TrechoMusica[], total: number, saida: string): void {
  const partes = trechos.map((x, i) => `[0:a]atrim=${x.de}:${x.de + x.dur},asetpts=PTS-STARTPTS,afade=t=in:d=${x.entra},afade=t=out:st=${x.dur - x.sai}:d=${x.sai},adelay=${Math.round(x.em * 1000)}:all=1[m${i}]`);
  // A base de silêncio segura o zero: sem ela o ffmpeg descarta o atraso do primeiro trecho
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', arquivo, '-filter_complex',
    `anullsrc=r=${SR}:cl=stereo:d=${total}[base];${partes.join(';')};[base]${trechos.map((_, i) => `[m${i}]`).join('')}amix=inputs=${trechos.length + 1}:normalize=0:duration=first[a]`, '-map', '[a]', '-ar', String(SR), '-ac', '2', saida]);
}
