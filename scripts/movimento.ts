// Confere se um vídeo se mexe de verdade, no PC e sem custo. Foto com zoom engana a diferença simples entre quadros:
// aqui o movimento da câmera (deslocar e aproximar) é descontado, e conta só o que sobra, isto é, o que se mexe DENTRO da cena.
//
//   node scripts/movimento.ts <video.mp4> [pasta]   tabela por meio segundo; com pasta, grava também as folhas de quadros (8 por segundo)
//
// A medida acusa travamento; não julga atuação. Depois dela, ver o vídeo inteiro em velocidade normal e as folhas.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

export const L = 54, A = 96;
const FPS = 12;
/** Abaixo disto, o trecho é foto parada ou foto com zoom (calibrado em 2026-12-19; ver projetos/heroi-voo/cena.md). */
export const LIMIAR = 1.5;

/** Diferença média entre dois quadros depois de aplicar deslocamento e zoom ao primeiro. */
function diferenca(a: Uint8Array, b: Uint8Array, dx: number, dy: number, z: number): number {
  let soma = 0, n = 0;
  for (let y = 6; y < A - 6; y++) for (let x = 4; x < L - 4; x++) {
    const u = (x - L / 2) / z + L / 2 + dx, v = (y - A / 2) / z + A / 2 + dy, i = Math.floor(u), j = Math.floor(v);
    if (i < 0 || j < 0 || i >= L - 1 || j >= A - 1) continue;
    const fu = u - i, fv = v - j, k = j * L + i;
    const p = (a[k]! * (1 - fu) + a[k + 1]! * fu) * (1 - fv) + (a[k + L]! * (1 - fu) + a[k + L + 1]! * fu) * fv;
    soma += Math.abs(p - b[y * L + x]!); n++;
  }
  return soma / n;
}

/** Bruto = o que o olho ingênuo mede; vivo = o que sobra depois de descontar a câmera. */
export function comparar(a: Uint8Array, b: Uint8Array): { bruto: number; vivo: number } {
  const bruto = diferenca(a, b, 0, 0, 1);
  let m = { dx: 0, dy: 0, z: 1, d: bruto };
  for (const [passo, zoom] of [[2, 0.03], [1, 0.015], [0.5, 0.008], [0.25, 0.004], [0.12, 0.002]] as const) {
    for (let melhorou = true, voltas = 0; melhorou && voltas < 8; voltas++) {
      melhorou = false;
      for (const [x, y, z] of [[passo, 0, 0], [-passo, 0, 0], [0, passo, 0], [0, -passo, 0], [0, 0, zoom], [0, 0, -zoom]] as const) {
        const t = { dx: m.dx + x, dy: m.dy + y, z: m.z + z }, d = diferenca(a, b, t.dx, t.dy, t.z);
        if (d < m.d - 1e-6) { m = { ...t, d }; melhorou = true; }
      }
    }
  }
  return { bruto, vivo: m.d };
}

export interface Trecho { de: number; bruto: number; vivo: number; travado: boolean }
/** Cada quadro é comparado com o de 1/4 de segundo depois; mediana por meio segundo, para um corte não esconder trecho parado. */
export function medir(quadros: Uint8Array[], fps = FPS): Trecho[] {
  const salto = Math.round(fps / 4), bloco = Math.round(fps / 2), pares = quadros.slice(salto).map((b, i) => comparar(quadros[i]!, b));
  const mediana = (v: number[]) => [...v].sort((x, y) => x - y)[Math.floor((v.length - 1) / 2)]!;
  return Array.from({ length: Math.ceil(pares.length / bloco) }, (_, i) => {
    const p = pares.slice(i * bloco, (i + 1) * bloco), vivo = mediana(p.map((x) => x.vivo));
    return { de: i * bloco / fps, bruto: mediana(p.map((x) => x.bruto)), vivo, travado: vivo < LIMIAR };
  });
}

export function lerQuadros(video: string): Uint8Array[] {
  const b = execFileSync('ffmpeg', ['-v', 'error', '-i', video, '-vf', `fps=${FPS},scale=${L}:${A}:flags=area,gblur=sigma=1.5,format=gray`, '-f', 'rawvideo', '-'], { maxBuffer: 256 << 20 });
  return Array.from({ length: Math.floor(b.length / (L * A)) }, (_, i) => b.subarray(i * L * A, (i + 1) * L * A));
}

if (import.meta.main) {
  const [video, pasta] = process.argv.slice(2);
  if (!video) throw new Error('uso: node scripts/movimento.ts <video.mp4> [pasta]');
  const t = medir(lerQuadros(video));
  for (const x of t) console.log(`${x.de.toFixed(1).padStart(5)} s  bruto ${x.bruto.toFixed(1).padStart(5)}  vivo ${x.vivo.toFixed(1).padStart(5)}  ${'#'.repeat(Math.min(40, Math.round(x.vivo * 2)))}${x.travado ? ' TRAVADO' : ''}`);
  let maior = 0, atual = 0;
  for (const x of t) { atual = x.travado ? atual + 0.5 : 0; maior = Math.max(maior, atual); }
  console.log(`travado: ${Math.round(100 * t.filter((x) => x.travado).length / t.length)}% do vídeo; maior trecho seguido: ${maior} s`);
  if (pasta) {
    mkdirSync(pasta, { recursive: true });
    // Uma folha a cada 2 s: 16 quadros, da esquerda para a direita, de cima para baixo
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', video, '-vf', 'fps=8,scale=240:-2,tile=8x2:padding=4', '-q:v', '3', join(pasta, 'folha-%02d.jpg')]);
  }
}
