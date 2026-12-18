import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { CLIPES, PLANOS, TODOS, cartaoFinal, pedidoQuadro } from '../scripts/quadros-prova.ts';

test('o cartão usa o nome do pedido nos dois idiomas, e o exemplo quando não há pedido', () => {
  const d = mkdtempSync(join(tmpdir(), 'prova-'));
  const pedido = join(d, 'pedido.json');
  assert.match(cartaoFinal('pt', pedido).texto, /família Silva$/);
  writeFileSync(pedido, JSON.stringify({ familia: ' Exemplo ' }));
  assert.match(cartaoFinal('pt', pedido).texto, /família Exemplo$/);
  assert.match(cartaoFinal('en', pedido).texto, /the Exemplo family$/);
});

test('o rosto do cliente sai sempre das fotos originais, nunca de um quadro gerado dele', () => {
  const doCliente = PLANOS.filter((p) => p.refs.includes('cliente')).map((p) => p.id);
  assert.ok(doCliente.length >= 6);
  for (const id of doCliente) {
    const p = pedidoQuadro(id);
    assert.equal(p.modelo, 'seedream45');
    assert.ok(!p.refs!.some((r) => doCliente.some((x) => r.endsWith(`/quadros/${x}.png`))), `plano ${id}`);
  }
});

test('todo clipe parte de um quadro do roteiro e dura o bastante para a montagem; cliente 1 é sempre laço e mudo', () => {
  for (const [id, c] of Object.entries(CLIPES)) {
    const p = PLANOS.find((x) => x.id === id);
    assert.ok(p, id);
    assert.ok(!c.fim || TODOS.includes(c.fim), `${id}: fim ${c.fim}`);
    if (p.refs.includes('cliente')) {
      assert.equal(c.fim, id);
      assert.match(c.prompt, /does not speak/);
    } else assert.ok(c.seg >= p.fim - p.ini, id);
  }
});
