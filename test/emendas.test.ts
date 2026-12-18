import assert from 'node:assert/strict';
import { test } from 'node:test';
import { medir } from '../scripts/emendas.ts';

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
