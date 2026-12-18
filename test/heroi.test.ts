import assert from 'node:assert/strict';
import test from 'node:test';
import { pedidos, plano, producao } from '../scripts/heroi.ts';

test('quadro de herói: três direções, rosto só das fotos e custo dentro de 1 US$', () => {
  const p = plano();
  const lista = pedidos(p);
  assert.equal(lista.length, 12);
  assert.equal(new Set(lista.map((x) => x.saida)).size, 12);
  assert.ok(lista.length * 0.04 <= 1);
  assert.ok(lista.every((x) => x.refs!.every((r) => r.startsWith('cenas/prova/cliente/'))));
  assert.throws(() => pedidos(p, 'outra'));
});

test('quadro de herói: sem a frase do dono ou acima do valor, não envia', () => {
  for (const t of [null, {}, { usd: 1 }, { usd: 1, frase: ' ' }, { usd: 2, frase: 'ok' }, { usd: 0, frase: 'ok' }]) {
    assert.throws(() => producao(t), /não liberado/);
  }
  assert.equal(producao({ usd: 1, frase: 'pode' }).teto, 1);
});
