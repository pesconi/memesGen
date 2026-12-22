import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apagarBrilho, CHUTES, encaixar, julgarEntrada, quadrosDoEncaixe, registrar, vazia, type Encaixe, type Imagem } from '../src/encaixe.ts';

const L = 720, A = 1280, CAIXA: [number, number, number, number] = [150, 580, 120, 900];
/** Pessoa de mentira: manchas de vários tamanhos, para haver um só encaixe certo. `sobe` desloca o desenho para baixo. */
function cena(sobe: number, pessoa = 0): Imagem {
  const o = vazia(L, A);
  o.u.fill(128); o.v.fill(128);
  for (let y = 0, i = 0; y < A; y++) for (let x = 0; x < L; x++, i++) {
    const Y = y - sobe + pessoa * 900;
    o.y[i] = 120 + 30 * Math.sin(x / 41 + Math.sin(Y / 97) * 2) + 30 * Math.sin(Y / 67 + Math.sin(x / 83) * 2) + 20 * Math.sin((x + Y) / 151);
  }
  return o;
}
const distancia = (a: Imagem, b: Imagem, y0: number, y1: number) => { let s = 0; for (let i = y0 * L; i < y1 * L; i++) s += Math.abs(a.y[i]! - b.y[i]!); return s / ((y1 - y0) * L); };

test('mede o deslocamento e separa entrada natural, entrada a encaixar e outra pose', () => {
  const m = registrar(cena(0), cena(-140), CAIXA, CHUTES);
  assert.ok(Math.abs(m.dy + 140) < 2 || Math.abs(m.dy - 140) < 2, `dy ${m.dy}`);
  // Números medidos nos clipes pagos de quatro pessoas
  for (const [s, dx, dy, erro] of [[1, -2.9, 3, 0.05], [1.004, 0.8, 4.4, 0.01]] as const) assert.equal(julgarEntrada({ s, dx, dy, erro }), 'natural');
  assert.equal(julgarEntrada({ s: 0.967, dx: -0.9, dy: 172.2, erro: 0.25 }), 'encaixar');
  for (const [s, dx, dy, erro] of [[0.828, 18.4, 253.4, 0.85], [0.963, 10, 138.3, 0.93], [1.002, 3.5, 163.8, 0.67], [1, 0, -60, 0.1], [1.2, 0, 0, 0.1], [1.004, -1.5, 1.2, 0.29]] as const) assert.equal(julgarEntrada({ s, dx, dy, erro }), 'recusar');
});

test('a entrada atrasada mostra o mestre, atrasa o clipe e o alcança nos pulos', () => {
  const base = Array.from({ length: 12 }, (_, i) => i);
  assert.deepEqual(quadrosDoEncaixe({ quadro: 102, pula: [106, 109] }, 100, base), [null, null, 0, 1, 2, 3, 5, 6, 7, 9, 10, 11]);
});

test('o encaixe começa alinhado ao mestre e termina no lugar do clipe', () => {
  const e: Encaixe = { quadro: 2, suave: 8, funde: 2, referencia: 0, caixa: CAIXA, pula: [12, 14] };
  const clipe = Array.from({ length: 10 }, (_, k) => cena(-100 + 12 * k)), mestre = (f: number) => cena(12 * (f - 2));
  const { quadros, desvio } = encaixar(e, clipe, mestre, () => { throw new Error('sem nada na frente'); });
  assert.equal(quadros.length, 10);
  assert.ok(Math.abs(Math.abs(desvio) - 100) < 2, `desvio ${desvio}`);
  assert.ok(distancia(quadros[0]!, mestre(2), 150, 900) < 3);
  assert.ok(distancia(quadros[9]!, clipe[9]!, 0, A) < 0.01);
});

test('clarão que some de uma vez apaga aos poucos, sem clarear o resto; sem clarão, nada muda', () => {
  const com = (g: number) => { const o = cena(0); for (let y = 0, i = 0; y < A; y++) for (let x = 0; x < L; x++, i++) o.y[i] = Math.min(235, o.y[i]! * 0.6 + g * Math.exp(-((x - 250) ** 2 + (y - 400) ** 2) / 20000)); return o; };
  const luz = [140, 140, 140, 0, 0, 0, 0, 0].map(com), r = apagarBrilho(luz)!, no = (c: Imagem) => c.y[400 * L + 250]!;
  assert.equal(r.de, 3);
  const passos = [luz[2]!, ...r.quadros, luz[7]!].map(no);
  for (let i = 1; i < passos.length; i++) assert.ok(passos[i]! <= passos[i - 1]! + 0.5, passos.join(' '));
  assert.ok(Math.max(...passos.slice(1).map((v, i) => passos[i]! - v)) < 0.75 * (passos[0]! - passos.at(-1)!), passos.join(' '));
  assert.ok(distancia(r.quadros[0]!, luz[3]!, 1000, A) < 1);
  assert.equal(apagarBrilho([140, 120, 100, 80, 60, 40, 20, 0].map(com)), null);
});
