// Som do vídeo-prova de Natal: efeitos e toques sintetizados do zero (sem amostra nem modelo; obra própria do estúdio)
// e a edição da trilha original do estúdio (ACE-Step 1.5, licença MIT; docs/audio.md). Tudo no tempo da montagem.
// Chamado por scripts/montagem-prova.ts.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const SR = 48000;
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

/** Corda dedilhada (Karplus-Strong). `sustento` perto de 1 = violão; menor = pizzicato. */
export function corda(hz: number, seg: number, sustento: number, brilho: number, seed: number): Float64Array {
  const rnd = acaso(seed), per = SR / hz, n = Math.floor(per), frac = per - n;
  const buf = new Float64Array(n + 2);
  let ant = 0;
  for (let i = 0; i < n; i++) { const r = rnd() * 2 - 1; ant = brilho * r + (1 - brilho) * ant; buf[i] = ant; }
  const x = new Float64Array(Math.round(seg * SR));
  for (let i = 0; i < x.length; i++) {
    if (i < n) x[i] = buf[i]!;
    else { const a = x[i - n]!, b = i - n - 1 >= 0 ? x[i - n - 1]! : 0, c = i - n - 2 >= 0 ? x[i - n - 2]! : 0; x[i] = sustento * ((1 - frac) * 0.5 * (a + b) + frac * 0.5 * (b + c)); }
  }
  const fim = Math.min(x.length, Math.round(0.05 * SR));
  for (let i = 0; i < fim; i++) x[x.length - 1 - i]! *= i / fim;
  return x;
}

/** Soma de parciais com decaimento próprio: sino, louça, clique de metal. */
export const parciais = (seg: number, p: [hz: number, ganho: number, queda: number][]): Float64Array =>
  onda(seg, (t) => p.reduce((s, [hz, g, q]) => s + g * Math.sin(TAU * hz * t) * Math.exp(-q * t), 0) * Math.min(1, t * 2000));

const NOTA = (semitonsDoLa4: number): number => 440 * 2 ** (semitonsDoLa4 / 12);
const G3 = NOTA(-14), B3 = NOTA(-10), D4 = NOTA(-7), G4 = NOTA(-2), B4 = NOTA(2), E3 = NOTA(-17), E4 = NOTA(-5), D3 = NOTA(-19), FS4 = NOTA(-3), C4 = NOTA(-9), A3 = NOTA(-12);

/** Momentos, em segundos da montagem. */
export interface Tempos {
  total: number; clique: number; cadeira: number; mesa: number; pilha: number; seguraNota: number; corte: number;
  fimConfissao: number; sorriso: number; porta: number; abre: number; cartao: number;
}

/** Cadeira arrastando no piso: prende e solta, com ressonância de madeira. */
export function arrasto(dur: number, rnd: () => number): Float64Array {
  const n = Math.round(dur * SR), x = new Float64Array(n);
  let prox = 0;
  for (let i = 0; i < n; i++) if (i >= prox) { x[i] = 1; prox = i + SR / ((95 + 55 * Math.sin(Math.PI * i / n)) * (0.85 + 0.3 * rnd())); } else x[i] = (rnd() * 2 - 1) * 0.05;
  const y = new Float64Array(n);
  for (const [hz, q, g] of [[310, 0.985, 0.5], [720, 0.985, 0.45], [1480, 0.98, 0.3], [2650, 0.97, 0.16]] as const) {
    let a = 0, b = 0; const c = 2 * q * Math.cos(TAU * hz / SR);
    for (let i = 0; i < n; i++) { const v = x[i]! + c * a - q * q * b; b = a; a = v; y[i]! += v * g * (1 - q) * 6; }
  }
  for (let i = 0; i < n; i++) y[i]! *= Math.min(1, i / (0.04 * SR)) * Math.min(1, (n - i) / (0.03 * SR));
  return y;
}

export function efeitos(t: Tempos, saida: string): void {
  const f = new Faixa(t.total), rnd = acaso(11);
  // Grilos lá fora: param de chamar atenção quando a luz acende
  for (let s = 0.1; s < t.cadeira; s += 0.62 + rnd() * 0.12) {
    const g = s < t.clique ? 0.02 : 0.007;
    for (let k = 0; k < 3; k++) f.somar(s + k * 0.045, onda(0.032, (x) => Math.sin(TAU * 4350 * x) * Math.sin(Math.PI * x / 0.032) ** 2), g, 0.5);
  }
  // Sininho abafado do gorro, no escuro
  for (const s of [0.35, 0.95]) f.somar(s, parciais(0.5, [[2100, 0.5, 14], [3170, 0.3, 18], [4410, 0.12, 24]]), 0.05, 0.2);
  // Interruptor: mola e batente
  const clique = onda(0.06, (x) => (rnd() * 2 - 1) * Math.exp(-420 * x) + 0.7 * Math.sin(TAU * 1900 * x) * Math.exp(-150 * x) + 0.6 * Math.sin(TAU * 320 * x) * Math.exp(-90 * x));
  f.somar(t.clique, clique, 0.4, -0.5); f.somar(t.clique - 0.028, clique, 0.12, -0.5);
  f.somar(t.cadeira, arrasto(t.mesa - t.cadeira, rnd), 0.55, -0.1);
  const prato = parciais(0.5, [[880, 0.5, 26], [2130, 0.45, 20], [3420, 0.3, 24], [5210, 0.16, 30], [140, 0.9, 38]]);
  f.somar(t.mesa + 0.02, prato, 0.28);
  f.somar(t.pilha, parciais(0.4, [[1240, 0.5, 22], [2780, 0.5, 18], [4330, 0.3, 22], [6100, 0.15, 30]]), 0.24, 0.1);
  f.somar(t.pilha + 0.09, parciais(0.3, [[1310, 0.4, 30], [2900, 0.4, 26], [4500, 0.2, 30]]), 0.12, 0.1);
  // Relógio de parede no silêncio
  for (let s = t.corte + 0.5, k = 0; s < t.porta - 0.1; s += 0.75, k++) {
    f.somar(s, onda(0.05, (x) => (Math.sin(TAU * (k % 2 ? 1750 : 2150) * x) * 0.6 + (rnd() * 2 - 1) * 0.5) * Math.exp(-170 * x) + 0.4 * Math.sin(TAU * 420 * x) * Math.exp(-110 * x)), 0.035, 0.35);
  }
  // Sininhos quando ele convida e no cartão
  const sino = (hz: number): Float64Array => parciais(1.8, [[hz, 0.6, 3], [hz * 2.76, 0.3, 5], [hz * 5.4, 0.12, 9]]);
  [G4 * 4, B4 * 4, D4 * 8].forEach((hz, k) => f.somar(t.abre + k * 0.09, sino(hz / 2), 0.045, 0.3 - k * 0.3));
  [D4 * 4, G4 * 4, B4 * 4, G4 * 8].forEach((hz, k) => f.somar(t.cartao + k * 0.08, sino(hz / 2), 0.05, k * 0.2 - 0.3));
  // Ar da sala, para o silêncio não virar buraco
  { let a = 0, b = 0; const r2 = acaso(3); f.somar(0, onda(t.total, (x) => { a += 0.02 * ((r2() * 2 - 1) - a); b += 0.2 * ((r2() * 2 - 1) - b); return (a * 4 + b * 0.25) * Math.min(1, (t.total - x) / 0.5); }), 0.006); }
  f.sala(0.5);
  f.gravar(saida);
}

export function toques(t: Tempos, saida: string): void {
  const f = new Faixa(t.total);
  // Pizzicato de flagrante, em mi menor (relativo da trilha em sol)
  const linha = [E3, 0, B3, 0, E4, 0, B3, G3, E3, 0, B3, 0, G4, 0, FS4, 0, E4, 0, B3, 0];
  for (let k = 0, s = t.clique + 0.9; s < t.cadeira - 0.1; k++, s += 0.3) { const n = linha[k % linha.length]!; if (n) f.somar(s, corda(n, 0.5, 0.965, 0.5, 100 + k), 0.36, k % 4 ? 0.2 : -0.2); }
  // A música segura a respiração na sobrancelha: acorde dominante arpejado; a última batida resolve e corta seco
  [D3, A3, C4, FS4].forEach((n, k) => f.somar(t.seguraNota + k * 0.03, corda(n, t.corte - t.seguraNota - k * 0.03, 0.996, 0.45, 200 + k), 0.26, k * 0.15 - 0.2));
  [NOTA(-26), G3, B3, D4, G4].forEach((n, k) => f.somar(t.corte + k * 0.006, corda(n, 0.28, 0.985, 0.6, 220 + k), 0.4, k * 0.1 - 0.2));
  // Violão sozinho: uma nota no fim da confissão, e o sorriso responde
  f.somar(t.fimConfissao, corda(B3, 2.2, 0.997, 0.3, 301), 0.34);
  f.somar(t.fimConfissao + 0.02, corda(E3, 2.2, 0.997, 0.25, 302), 0.2);
  [G3, B3, D4, G4].forEach((n, k) => f.somar(t.sorriso + 0.15 + k * 0.11, corda(n, 2, 0.997, 0.35, 310 + k), 0.27, k * 0.1 - 0.15));
  // A porta: notas repetidas, de quem prende o riso, até ele falar
  for (let s = t.porta, k = 0; s < t.abre - 0.1; s += 0.3, k++) f.somar(s, corda([D4, D4, A3, D4][k % 4]!, 0.4, 0.97, 0.45, 400 + k), 0.13 + 0.012 * k, k % 2 ? 0.2 : -0.2);
  f.sala(0.35, 9);
  f.gravar(saida);
}

/** Trecho da trilha que entra em `em`, a partir do segundo `de` do arquivo, com a duração pedida. */
export interface TrechoMusica { em: number; de: number; dur: number; entra: number; sai: number }
export function trilha(arquivo: string, trechos: TrechoMusica[], total: number, saida: string): void {
  const partes = trechos.map((x, i) => `[0:a]atrim=${x.de}:${x.de + x.dur},asetpts=PTS-STARTPTS,afade=t=in:d=${x.entra},afade=t=out:st=${x.dur - x.sai}:d=${x.sai},adelay=${Math.round(x.em * 1000)}:all=1[m${i}]`);
  // A base de silêncio segura o zero: sem ela o ffmpeg descarta o atraso do primeiro trecho
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', arquivo, '-filter_complex',
    `anullsrc=r=${SR}:cl=stereo:d=${total}[base];${partes.join(';')};[base]${trechos.map((_, i) => `[m${i}]`).join('')}amix=inputs=${trechos.length + 1}:normalize=0:duration=first[a]`, '-map', '[a]', '-ar', String(SR), '-ac', '2', saida]);
}
