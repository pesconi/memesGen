// Confere as emendas de um plano-sequência: compara o fim de cada clipe com o começo do seguinte. Só CPU, sem custo.
// Aponta o que denuncia o corte: salto de imagem, de luz, de cor e de velocidade do movimento.
//
//   node scripts/emendas.ts clipe1.mp4 clipe2.mp4 [clipe3.mp4 ...]
//   node scripts/emendas.ts pontas <clipe.mp4> <inicio.png> [fim.png]   o clipe recém-gerado contra os quadros pedidos; sai com 2 se não casar
//   node scripts/emendas.ts filme <filme.mp4> <quadro,quadro,...>   o filme montado, em cada emenda da mesma cena; sai com 2 se houver o que ver
import { execFileSync } from 'node:child_process';

const L = 90, A = 160, N = L * A, VIZINHOS = 6;
type Quadro = { y: Float64Array; u: number; v: number };

/** Primeiros ou últimos quadros do clipe, reduzidos, a 24 por segundo. */
function ler(arq: string): Quadro[] {
  const b = execFileSync('ffmpeg', ['-v', 'error', '-i', arq, '-vf', `fps=24,scale=${L}:${A}:flags=area,format=yuv444p`, '-f', 'rawvideo', '-'], { maxBuffer: 1 << 30 });
  const media = (c: Buffer) => c.reduce((s, x) => s + x, 0) / c.length;
  return Array.from({ length: Math.floor(b.length / (3 * N)) }, (_, i) => {
    const q = b.subarray(i * 3 * N, (i + 1) * 3 * N);
    return { y: Float64Array.from(q.subarray(0, N)), u: media(q.subarray(N, 2 * N)), v: media(q.subarray(2 * N)) };
  });
}
const media = (x: ArrayLike<number>) => Array.from(x).reduce((s, v) => s + v, 0) / x.length;
const distancia = (a: Quadro, b: Quadro) => media(a.y.map((v, i) => Math.abs(v - b.y[i]!)));
/** Mudança média entre quadros vizinhos: medida simples da velocidade da câmera e das pessoas. */
const velocidade = (q: Quadro[]) => media(q.slice(1).map((x, i) => distancia(q[i]!, x)));

export interface Emenda { salto: number; luz: number; cor: number; velAntes: number; velDepois: number; problemas: string[] }
/** Escala de 0 a 255. Limites escolhidos à mão; servem para apontar onde olhar, não para aprovar sozinhos. */
export function medir(fim: Quadro[], comeco: Quadro[]): Emenda {
  const a = fim.at(-1)!, b = comeco[0]!;
  const velAntes = velocidade(fim), velDepois = velocidade(comeco);
  const salto = distancia(a, b), luz = Math.abs(media(a.y) - media(b.y)), cor = Math.hypot(a.u - b.u, a.v - b.v);
  const problemas: string[] = [];
  if (salto > Math.max(4, 2.5 * Math.max(velAntes, velDepois))) problemas.push('salto de imagem');
  if (luz > 3) problemas.push('luz');
  if (cor > 2.5) problemas.push('cor');
  if (Math.max(velAntes, velDepois) > 0.6 && Math.max(velAntes, velDepois) > 2 * Math.min(velAntes, velDepois)) problemas.push('velocidade');
  return { salto, luz, cor, velAntes, velDepois, problemas };
}

/** Diferença média (0 a 255) aceita entre o quadro pedido e o que o serviço entregou: os clipes bons deram 2 a 4; os que começaram fora do lugar, mais de 20. */
export const PONTA = 8;
export function medirPontas(clipe: Quadro[], inicio: Quadro, fim?: Quadro) {
  const comeco = distancia(clipe[0]!, inicio), final = fim ? distancia(clipe.at(-1)!, fim) : 0;
  const problemas = [...(comeco > PONTA ? ['não começa no quadro pedido'] : []), ...(final > PONTA ? ['não termina no quadro pedido'] : [])];
  return { comeco, final, problemas };
}
/** Conferência do clipe assim que chega, antes de encadear o próximo. Versão 9 do herói: o modo de referência ignorou o quadro inicial em 2 clipes (e respeitou em outro). */
export function conferirPontas(clipe: string, inicio: string, fim?: string) {
  const m = medirPontas(ler(clipe), ler(inicio)[0]!, fim ? ler(fim)[0] : undefined);
  console.log(`pontas de ${clipe}: começo ${m.comeco.toFixed(1)}${fim ? `, fim ${m.final.toFixed(1)}` : ''}: ${m.problemas.length ? `VER (${m.problemas.join(', ')})` : 'casam'}`);
  return m;
}

const JANELA = 24;
export interface Ritmo { antes: number; depois: number; problemas: string[] }
/**
 * Um segundo de cada lado da emenda, no filme montado. `passos[k]` = mudança do quadro k para o k+1; `corte` = primeiro quadro do plano novo.
 * Nasceu da versão 7 do herói (dono, 2026-12-21): vento, poeira e respiração nasciam na emenda, e no close as pedras pareciam foto.
 */
export function medirRitmo(passos: number[], corte: number): Ritmo {
  const a = passos.slice(Math.max(0, corte - 1 - JANELA), corte - 1), d = passos.slice(corte, corte + JANELA);
  if (a.length < 6 || d.length < 6) throw new Error(`emenda ${corte}: menos de 6 quadros de um dos lados`);
  const antes = media(a), depois = media(d), menor = Math.min(antes, depois), maior = Math.max(antes, depois), problemas: string[] = [];
  // Um segundo mais rápido que o outro pode ser aceleração suave, que é o que se quer; defeito é a mudança acontecer na própria emenda
  const pa = media(a.slice(-5)), pd = media(d.slice(0, 5)), degrau = Math.max(pa, pd) > 1.6 * Math.min(pa, pd);
  if (degrau && maior > 1 && maior > 2 * menor) problemas.push(depois > antes ? 'o movimento nasce na emenda' : 'o movimento morre na emenda');
  if (depois < 1.5 && antes > 3) problemas.push('o plano novo parece foto');
  const perto = passos.slice(Math.max(0, corte - 13), corte + 12).filter((_, i, l) => i !== Math.min(12, corte - 1) && l.length > 0);
  const vale = Math.min(...perto.slice(4).map((_, i) => media(perto.slice(i, i + 5))));
  if (menor > 1 && vale < 0.5 * menor) problemas.push('pausa de poucos quadros');
  return { antes, depois, problemas };
}

if (import.meta.main && process.argv[2] === 'pontas') {
  const [clipe, inicio, fim] = process.argv.slice(3);
  if (!clipe || !inicio) throw new Error('uso: node scripts/emendas.ts pontas <clipe.mp4> <inicio.png> [fim.png]');
  if (conferirPontas(clipe, inicio, fim).problemas.length) process.exitCode = 2;
} else if (import.meta.main && process.argv[2] === 'filme') {
  const [arq, lista] = process.argv.slice(3);
  if (!arq || !lista) throw new Error('uso: node scripts/emendas.ts filme <filme.mp4> <quadro,quadro,...>');
  const q = ler(arq), passos = q.slice(1).map((x, i) => distancia(q[i]!, x));
  for (const c of lista.split(',').map(Number)) {
    const m = medirRitmo(passos, c);
    if (m.problemas.length) process.exitCode = 2;
    console.log(`emenda no quadro ${c} (${(c / 24).toFixed(2)} s): movimento ${m.antes.toFixed(1)} -> ${m.depois.toFixed(1)}: ${m.problemas.length ? `VER (${m.problemas.join(', ')})` : 'lisa'}`);
  }
} else if (import.meta.main) {
  const clipes = process.argv.slice(2);
  if (clipes.length < 2) throw new Error('uso: node scripts/emendas.ts clipe1.mp4 clipe2.mp4 [...]');
  const q = clipes.map(ler);
  for (let i = 1; i < q.length; i++) {
    const m = medir(q[i - 1]!.slice(-VIZINHOS), q[i]!.slice(0, VIZINHOS));
    console.log(`${clipes[i - 1]} -> ${clipes[i]}: salto ${m.salto.toFixed(1)}, luz ${m.luz.toFixed(1)}, cor ${m.cor.toFixed(1)}, velocidade ${m.velAntes.toFixed(1)} -> ${m.velDepois.toFixed(1)}: ${m.problemas.length ? `VER (${m.problemas.join(', ')})` : 'lisa'}`);
  }
}
