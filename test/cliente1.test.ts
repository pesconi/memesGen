import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { comFolga, conferir, custo, type Plano } from '../scripts/cliente1.ts';

const ler = () => JSON.parse(readFileSync('projetos/cliente1-danca/quadros.json', 'utf8')) as Plano;

test('cliente 1: a cadeia está fechada, na batida e com o rosto original em cada quadro', () => {
  assert.deepEqual(conferir(ler()), []);
});

test('cliente 1: recusa tomada que não começa no último quadro da anterior e rosto sem foto original', () => {
  const p = ler();
  p.tomadas[1]!.quadros[0] = '2b';
  p.quadros[0]!.refs = ['cenario/rua.png'];
  const erros = conferir(p).join('\n');
  assert.match(erros, /T2: não começa no último quadro/);
  assert.match(erros, /1a: falta o rosto original de P1/);
});

test('cliente 1: custo soma as etapas e cobra os 30 s de vídeo', () => {
  const p = ler();
  const c = custo(p, 'kling4_1080p');
  assert.ok(Math.abs(c.primeira + c.filme - 30 * 0.235) < 1e-9);
  assert.ok(Math.abs(c.total - (c.rosto + c.storyboard + c.primeira + c.filme)) < 1e-9);
});

test('cliente 1: a tomada 2 folgada mantém a cadeia fechada, as emendas e os 30 s', () => {
  const p = comFolga(ler());
  assert.deepEqual(conferir(p), []);
  assert.deepEqual(p.tomadas[1]!.quadros, ['2a', '2b', '2d', '2e', '3a']);
  assert.equal(p.quadros.some((x) => x.id === '2c'), false);
  assert.equal(p.tomadas.reduce((s, t) => s + t.segundosPagos, 0), 30);
});
