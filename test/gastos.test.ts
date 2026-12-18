import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirPedidos } from '../src/pedido.ts';
import { Livro, TetoExcedido } from '../src/gastos.ts';

function cenario(teto?: number) {
  const db = abrirPedidos(':memory:');
  const novo = () => Number(db.prepare("INSERT INTO pedidos (titulo, uso, criado_em) VALUES ('t','privado','agora')").run().lastInsertRowid);
  const id = novo();
  const l = new Livro(db);
  if (teto !== undefined) l.definirTeto(id, teto, 'dono', 'teste');
  return { l, id, novo };
}

test('sem teto definido nada é reservado', () => {
  const { l, id } = cenario();
  assert.throws(() => l.reservar(id, 0.01, 'imagem'), TetoExcedido);
});

test('cobrado e reservado somam contra o teto; o valor exato cabe e um centavo a mais não', () => {
  const { l, id } = cenario(3);
  const a = l.reservar(id, 1.73, 'tomada 1');
  assert.throws(() => l.reservar(id, 1.28, 'tomada 2'), TetoExcedido);
  l.cobrar(a, 1.7);
  l.reservar(id, 1.3, 'tomada 2');
  assert.deepEqual(l.saldo(id), { teto: 3, cobrado: 1.7, reservado: 1.3, livre: 0 });
  assert.throws(() => l.reservar(id, 0.000001, 'nada'), TetoExcedido);
});

test('trinta imagens de 0,1 cabem em 3 US$, sem erro de arredondamento', () => {
  const { l, id } = cenario(3);
  for (let i = 0; i < 30; i++) l.cobrar(l.reservar(id, 0.1, `imagem ${i}`), 0.1);
  assert.equal(l.saldo(id).livre, 0);
});

test('cobrança maior que a prevista entra no livro e barra a próxima', () => {
  const { l, id } = cenario(1);
  l.cobrar(l.reservar(id, 0.9, 'x'), 1.2);
  assert.ok(l.saldo(id).livre < 0);
  assert.throws(() => l.reservar(id, 0.01, 'y'), TetoExcedido);
});

test('cancelar devolve a verba; a mesma reserva não fecha duas vezes', () => {
  const { l, id } = cenario(1);
  const r = l.reservar(id, 1, 'x');
  l.cancelar(r);
  assert.equal(l.saldo(id).livre, 1);
  assert.throws(() => l.cobrar(r, 1), /não está reservado/);
});

test('valores inválidos não furam o teto', () => {
  const { l, id } = cenario(1);
  for (const v of [NaN, Infinity, -1, 0]) assert.throws(() => l.reservar(id, v, 'x'));
  assert.throws(() => l.definirTeto(id, NaN, 'dono', 'x'), /inválido/);
  assert.throws(() => l.definirTeto(id, 5, ' ', 'x'));
});

test('tetos são por pedido e o saldo do fornecedor também barra', () => {
  const { l, id, novo } = cenario(1);
  const outro = novo();
  l.definirTeto(outro, 5, 'dono', 'teste');
  l.reservar(id, 1, 'x');
  assert.equal(l.saldo(outro).livre, 5);
  assert.throws(() => l.reservar(outro, 2, 'x', { saldoFornecedorUsd: 1.5 }), /saldo do fornecedor/);
  assert.equal(l.saldo(outro).reservado, 0);
});
