import assert from 'node:assert/strict';
import { test } from 'node:test';
import { medir, medirPontas, medirRitmo } from '../scripts/emendas.ts';

const quadro = (f: (i: number) => number, u = 128, v = 128) => ({ y: Float64Array.from({ length: 400 }, (_, i) => f(i)), u, v });
/** Faixa clara que anda `passo` pontos por quadro. */
const andando = (de: number, passo: number, luz = 0) => Array.from({ length: 6 }, (_, k) => quadro((i) => (Math.abs(i - de - k * passo) < 40 ? 200 : 60) + luz));

test('emenda lisa: o movimento segue no mesmo ritmo', () => {
  assert.deepEqual(medir(andando(60, 4), andando(84, 4)).problemas, []);
});
test('aponta salto, luz, cor e câmera que freia', () => {
  assert.ok(medir(andando(60, 4), andando(300, 4)).problemas.includes('salto de imagem'));
  assert.ok(medir(andando(60, 4), andando(84, 4, 10)).problemas.includes('luz'));
  assert.ok(medir([quadro(() => 60, 128)], [quadro(() => 60, 135)]).problemas.includes('cor'));
  assert.ok(medir(andando(60, 4), andando(80, 0)).problemas.includes('velocidade'));
});
test('no filme montado: aponta movimento que nasce, close que parece foto e pausa curta', () => {
  const n = (v: number, k: number) => Array<number>(k).fill(v);
  // passo 29 é o da própria emenda (quadro 30) e não conta
  assert.deepEqual(medirRitmo([...n(4, 29), 30, ...n(5, 30)], 30).problemas, []);
  const suave = Array.from({ length: 60 }, (_, k) => 2 + 12 / (1 + Math.exp(-(k - 26) / 5)));
  assert.deepEqual(medirRitmo(suave, 30).problemas, [], 'aceleração progressiva através da emenda é o certo');
  assert.deepEqual(medirRitmo([...n(3, 29), 10, ...n(8, 30)], 30).problemas, ['o movimento nasce na emenda']);
  assert.deepEqual(medirRitmo([...n(5, 29), 59, ...n(1, 30)], 30).problemas, ['o movimento morre na emenda', 'o plano novo parece foto']);
  assert.deepEqual(medirRitmo([...n(4, 24), ...n(0.5, 5), 4, ...n(4, 30)], 30).problemas, ['pausa de poucos quadros']);
});

test('clipe novo: aponta quando não começa ou não termina no quadro pedido', () => {
  const c = andando(60, 4);
  assert.deepEqual(medirPontas(c, c[0]!, c.at(-1)!).problemas, []);
  assert.deepEqual(medirPontas(c, andando(300, 4)[0]!).problemas, ['não começa no quadro pedido']);
  assert.deepEqual(medirPontas(c, c[0]!, andando(300, 4)[0]!).problemas, ['não termina no quadro pedido']);
});
