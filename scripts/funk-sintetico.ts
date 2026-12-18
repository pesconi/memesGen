// Batida de funk instrumental original, sintetizada do zero (sem amostras nem modelo): plano B de trilha.
// 130 BPM, levada de tamborzão, grave 808, palmas, chimbal e um riff curto de sintetizador. Sem voz.
// Licença: obra própria do estúdio (gerada por este código).
//
//   node scripts/funk-sintetico.ts <saida.wav> [compassos=16] [seed=1]
import { writeFileSync } from 'node:fs';

const SR = 44100;
const BPM = 130;
const PASSO = 60 / BPM / 4; // semicolcheia
const [saida = 'cenas/venda1/funk.wav', compTxt = '16', seedTxt = '1'] = process.argv.slice(2);
const COMPASSOS = Number(compTxt);
const total = Math.ceil((COMPASSOS * 16 * PASSO + 1) * SR);
const L = new Float32Array(total);
const R = new Float32Array(total);

let s = Number(seedTxt) * 9301 + 49297;
const ruido = () => { s = (s * 1103515245 + 12345) % 2147483648; return (s / 1073741824) - 1; };

function som(t0: number, dur: number, pan: number, f: (t: number) => number): void {
  const i0 = Math.round(t0 * SR);
  for (let i = 0; i < dur * SR && i0 + i < total; i++) {
    const v = f(i / SR);
    L[i0 + i] += v * (1 - Math.max(0, pan));
    R[i0 + i] += v * (1 + Math.min(0, pan));
  }
}
const bumbo = (t0: number) => som(t0, 0.35, 0, (t) => {
  const fase = 2 * Math.PI * (45 * t + (105 / 30) * (1 - Math.exp(-30 * t)));
  return 0.9 * Math.sin(fase) * Math.exp(-9 * t);
});
const grave = (t0: number, f: number, dur: number) => som(t0, dur, 0, (t) => 0.55 * Math.tanh(2.2 * Math.sin(2 * Math.PI * f * t)) * Math.exp(-3.5 * t) * Math.min(1, t * 200));
const palma = (t0: number) => {
  let ant = 0;
  som(t0, 0.25, 0.1, (t) => {
    const n = ruido(); const hp = n - ant; ant = n;
    const env = (t < 0.01 ? 1 : 0) + (t > 0.012 && t < 0.022 ? 0.8 : 0) + (t > 0.024 ? Math.exp(-18 * (t - 0.024)) : 0);
    return 0.35 * hp * env;
  });
};
const chimbal = (t0: number, forte: boolean, pan: number) => {
  let ant = 0;
  som(t0, 0.06, pan, (t) => { const n = ruido(); const hp = n - ant; ant = n; return (forte ? 0.16 : 0.09) * hp * Math.exp(-70 * t); });
};
const tambor = (t0: number, alto: boolean) => som(t0, 0.2, alto ? -0.3 : 0.3, (t) => {
  const f0 = alto ? 260 : 170;
  return 0.42 * Math.sin(2 * Math.PI * (f0 * 0.7 * t + (f0 * 0.3 / 25) * (1 - Math.exp(-25 * t)))) * Math.exp(-16 * t) + 0.05 * ruido() * Math.exp(-60 * t);
});
const nota = (m: number) => 440 * 2 ** ((m - 69) / 12);
const stab = (t0: number, notas: number[], dur: number) => som(t0, dur, 0, (t) => {
  let v = 0;
  for (const m of notas) { const f = nota(m); for (let h = 1; h <= 7; h += 2) v += Math.sin(2 * Math.PI * f * h * t * (1 + 0.003 * (h - 1))) / h; }
  return 0.09 * v * Math.exp(-7 * t) * Math.min(1, t * 400);
});

// Levadas em 16 semicolcheias por compasso.
const BUMBO = [0, 3, 6, 10];
const PALMA = [4, 12];
const TAMBOR: [number, boolean][] = [[2, false], [7, true], [9, false], [11, true], [14, false], [15, true]];
const GRAVE: [number, number][] = [[0, 33], [3, 33], [6, 36], [10, 31]]; // Lá menor, notas MIDI
// Riff de 2 compassos (passo, acorde) em Lá menor.
const RIFF: [number, number[]][] = [[0, [69, 72, 76]], [3, [69, 72, 76]], [6, [67, 71, 74]], [10, [64, 67, 72]], [16, [69, 72, 76]], [19, [72, 76, 79]], [22, [71, 74, 79]], [26, [67, 71, 74]], [28, [64, 69, 72]]];

for (let c = 0; c < COMPASSOS; c++) {
  const tc = c * 16 * PASSO;
  const intro = c < 2;
  const quebra = c === COMPASSOS / 2 - 1; // meio: só riff e palmas
  for (let p = 0; p < 16; p++) chimbal(tc + p * PASSO, p % 4 === 2, p % 2 ? 0.4 : -0.4);
  if (c % 2 === 0) for (const [p, ac] of RIFF) stab(tc + p * PASSO, ac, 0.3);
  if (intro) continue;
  for (const p of PALMA) palma(tc + p * PASSO);
  if (quebra) continue;
  for (const p of BUMBO) bumbo(tc + p * PASSO);
  for (const [p, alto] of TAMBOR) tambor(tc + p * PASSO, alto);
  for (const [p, m] of GRAVE) grave(tc + p * PASSO, nota(m), 0.35);
}

// Normaliza (o acabamento acerta a sonoridade em -14 LUFS) e grava WAV PCM 16 bits estéreo.
let pico = 0;
for (let i = 0; i < total; i++) pico = Math.max(pico, Math.abs(L[i]), Math.abs(R[i]));
const g = 0.89 / pico;
const buf = Buffer.alloc(44 + total * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + total * 4, 4); buf.write('WAVEfmt ', 8);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(total * 4, 40);
for (let i = 0; i < total; i++) {
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g)) * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g)) * 32767), 46 + i * 4);
}
writeFileSync(saida, buf);
console.log(`${saida}: ${(total / SR).toFixed(1)} s, ${BPM} BPM, ${COMPASSOS} compassos`);
