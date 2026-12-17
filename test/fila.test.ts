import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBanco } from '../src/db.ts';
import { Fila } from '../src/fila.ts';
import { cenasFalsas } from './ajuda.ts';

const nova = () => new Fila(abrirBanco(':memory:'));

test('pedido nasce rascunho e só vai à fila ao ser enviado', () => {
  const f = nova();
  const id = f.criarPedido('t', cenasFalsas(2));
  assert.equal(f.pedido(id)!.estado, 'rascunho');
  assert.equal(f.iniciarTentativa(), undefined);
  f.enviar(id);
  assert.equal(f.pedido(id)!.estado, 'aguardando');
  assert.throws(() => f.enviar(id));
});

test('nunca duas cenas gerando: o banco recusa', () => {
  const f = nova();
  f.enviar(f.criarPedido('a', cenasFalsas(2)));
  f.enviar(f.criarPedido('b', cenasFalsas(2)));
  const r = f.iniciarTentativa()!;
  assert.equal(f.iniciarTentativa(), undefined);
  assert.throws(() => f.db.prepare("UPDATE cenas SET estado = 'gerando' WHERE estado = 'aguardando'").run());
  assert.equal(f.cenaGerando()!.id, r.cena.id);
});

test('cenas de um pedido saem em ordem e o pedido fica pronto no fim', () => {
  const f = nova();
  const id = f.criarPedido('a', cenasFalsas(2));
  f.enviar(id);
  const a = f.iniciarTentativa()!;
  assert.equal(a.cena.ordem, 1);
  assert.equal(f.pedido(id)!.estado, 'gerando');
  f.concluirTentativa(a.cena.id, 'pronta');
  assert.equal(f.pedido(id)!.estado, 'aguardando');
  const b = f.iniciarTentativa()!;
  assert.equal(b.cena.ordem, 2);
  f.concluirTentativa(b.cena.id, 'pronta');
  assert.equal(f.pedido(id)!.estado, 'pronta');
});

test('limite de 2 tentativas que falham por cena; refazer zera', () => {
  const f = nova();
  const id = f.criarPedido('a', cenasFalsas(1));
  f.enviar(id);
  let r = f.iniciarTentativa()!;
  f.concluirTentativa(r.cena.id, 'falhou', 'x');
  assert.equal(f.cena(r.cena.id)!.estado, 'aguardando');
  r = f.iniciarTentativa()!;
  assert.equal(r.tentativa.numero, 2);
  f.concluirTentativa(r.cena.id, 'falhou', 'y');
  assert.equal(f.cena(r.cena.id)!.estado, 'falhou');
  assert.equal(f.pedido(id)!.estado, 'falhou');
  assert.equal(f.iniciarTentativa(), undefined);
  f.refazer(r.cena.id);
  assert.equal(f.pedido(id)!.estado, 'aguardando');
  assert.equal(f.iniciarTentativa()!.tentativa.numero, 3);
});

test('interrupção não conta como falha, mas tem teto', () => {
  const f = nova();
  const id = f.criarPedido('a', cenasFalsas(1));
  f.enviar(id);
  for (let i = 0; i < 5; i++) { const r = f.iniciarTentativa()!; f.concluirTentativa(r.cena.id, 'interrompida', 'queda'); assert.equal(f.cena(r.cena.id)!.estado, 'aguardando'); }
  const r = f.iniciarTentativa()!;
  f.concluirTentativa(r.cena.id, 'interrompida', 'queda');
  assert.equal(f.cena(r.cena.id)!.estado, 'falhou');
});

test('pausar impede novas cenas; retomar devolve à fila', () => {
  const f = nova();
  const id = f.criarPedido('a', cenasFalsas(2));
  f.enviar(id);
  f.pausar(id);
  assert.equal(f.iniciarTentativa(), undefined);
  f.retomar(id);
  assert.ok(f.iniciarTentativa());
});

test('pausar com cena em geração: a cena termina e o pedido continua pausado', () => {
  const f = nova();
  const id = f.criarPedido('a', cenasFalsas(2));
  f.enviar(id);
  const r = f.iniciarTentativa()!;
  f.pausar(id);
  f.concluirTentativa(r.cena.id, 'pronta');
  assert.equal(f.pedido(id)!.estado, 'pausada');
  assert.equal(f.iniciarTentativa(), undefined);
});

test('cancelar cancela cenas paradas; a que gera é fechada como cancelada', () => {
  const f = nova();
  const id = f.criarPedido('a', cenasFalsas(3));
  f.enviar(id);
  const r = f.iniciarTentativa()!;
  f.cancelar(id);
  assert.deepEqual(f.cenas(id).map((c) => c.estado), ['gerando', 'cancelada', 'cancelada']);
  f.concluirTentativa(r.cena.id, 'interrompida', 'pedido cancelado');
  assert.deepEqual(f.cenas(id).map((c) => c.estado), ['cancelada', 'cancelada', 'cancelada']);
  assert.equal(f.pedido(id)!.estado, 'cancelada');
  assert.equal(f.iniciarTentativa(), undefined);
});

test('concluir duas vezes a mesma tentativa não duplica nada', () => {
  const f = nova();
  const id = f.criarPedido('a', cenasFalsas(1));
  f.enviar(id);
  const r = f.iniciarTentativa()!;
  f.concluirTentativa(r.cena.id, 'pronta');
  assert.equal(f.concluirTentativa(r.cena.id, 'falhou'), undefined);
  assert.equal(f.cena(r.cena.id)!.estado, 'pronta');
  assert.equal(f.tentativas(r.cena.id).length, 1);
});

test('histórico registra os eventos', () => {
  const f = nova();
  const id = f.criarPedido('a', cenasFalsas(1));
  f.enviar(id);
  f.concluirTentativa(f.iniciarTentativa()!.cena.id, 'pronta');
  const ev = f.historico(id).map((h) => h.evento);
  for (const e of ['pedido_criado', 'pedido_enviado', 'tentativa_iniciada', 'tentativa_pronta', 'pedido_pronta']) assert.ok(ev.includes(e), e);
});
