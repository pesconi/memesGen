import assert from 'node:assert/strict';
import { test } from 'node:test';
import { A, L, medir } from '../scripts/movimento.ts';

/** Paisagem lisa vista por uma câmera que aproxima e desliza; `corpo` balança só uma mancha no meio. */
const filme = (zoom: number, desliza: number, corpo: number) => Array.from({ length: 24 }, (_, t) => {
  const q = new Uint8Array(L * A), z = 1 + zoom * t;
  for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
    const u = (x - L / 2) / z + desliza * t, v = (y - A / 2) / z, d = Math.hypot(u - corpo * Math.sin(t * 0.8), v);
    q[y * L + x] = 120 + 50 * Math.sin(u / 7) * Math.cos(v / 9) + 60 * Math.exp(-d * d / 200);
  }
  return q;
});

test('foto parada e foto com zoom ou deslize contam como travadas; corpo que se mexe, não', () => {
  assert.ok(medir(filme(0, 0, 0)).every((x) => x.travado));
  const foto = medir(filme(0.012, 0.25, 0));
  assert.ok(foto.every((x) => x.travado), JSON.stringify(foto));
  assert.ok(foto.some((x) => x.bruto > 1.5), 'a diferença simples seria enganada');
  assert.ok(medir(filme(0.012, 0.25, 12)).every((x) => !x.travado));
});
