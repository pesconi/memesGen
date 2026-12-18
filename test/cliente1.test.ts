import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { conferir, custo, LIMITE_DONO, textoDoQuadro, type Plano } from '../scripts/cliente1.ts';
import { custoEstimado, MODELOS } from '../scripts/video-pago.ts';
import { quadrosDoPlano } from '../scripts/previa-cliente1.ts';

const ler = () => JSON.parse(readFileSync('projetos/cliente1-danca/quadros.json', 'utf8')) as Plano;

test('cliente 1: o plano passa na conferência e cabe no limite do dono', () => {
  const p = ler();
  assert.deepEqual(conferir(p), []);
  assert.ok(custo(p, 'kling4_1080p').total < LIMITE_DONO);
});

test('cliente 1: recusa plano picado, corte sem motivo, fora da batida e rosto sem referência', () => {
  const p = ler();
  p.clipes[1]!.saida = '';
  p.clipes[2]!.ate = 8;
  p.clipes[3]!.de = 8;
  p.quadros[0]!.refs = ['cenario/rua.png'];
  const erros = conferir(p).join('\n');
  assert.match(erros, /B: corte sem motivo/);
  assert.match(erros, /C: plano de 1\.54 s/);
  assert.match(erros, /D: começa fora da batida/);
  assert.match(erros, /B1: falta recortes\/p1-rosto\.png/);
});

test('cliente 1: cada quadro diz quantas mãos aparecem, e só a pose final fica parada', () => {
  const p = ler();
  const texto = (id: string) => textoDoQuadro(p, p.quadros.find((x) => x.id === id)!);
  assert.match(texto('F2'), /Exactly 2 people and exactly 4 hands visible/);
  assert.match(texto('H2e'), /Exactly 3 people and exactly 6 hands visible/);
  assert.match(texto('H1e'), /never standing still/);
  assert.doesNotMatch(texto('H2e'), /never standing still/);
});

test('cliente 1: na prévia, todo corte cai a menos de um quadro da batida', () => {
  const p = ler();
  let soma = 0;
  for (const c of p.clipes) {
    soma += quadrosDoPlano(c) / 30;
    assert.ok(Math.abs(soma - c.ate) < 1 / 30, c.id);
  }
});

test('cliente 1: o envio em 1080p cobra o mesmo preço do plano', () => {
  const p = ler();
  const m = MODELOS.kling4hd!;
  assert.equal(custoEstimado(m, 1, false), p.precos.kling4_1080p);
  assert.deepEqual(m.corpo({ img: 'a', fim: 'b', prompt: 'x', seg: 5, audio: false }), { start_image_url: 'a', end_image_url: 'b', prompt: 'x', duration: 5, resolution: '1080p' });
});

test('cliente 1: de corpo inteiro, todos pisam na frente da mureta; último quadro só falta com motivo', () => {
  const p = ler();
  for (const x of p.quadros) assert.match(textoDoQuadro(p, x), x.enquadramento === 'inteiro' ? /in FRONT of the low stone wall/ : /cut only by the bottom edge/, x.id);
  delete p.clipes[1]!.fimLivre;
  assert.match(conferir(p).join('\n'), /B: quadro null não existe/);
});

test('cliente 1: o texto liga cada pessoa às suas próprias imagens', () => {
  const p = ler();
  const q = p.quadros.find((x) => x.id === 'H2e')!;
  assert.match(textoDoQuadro(p, q), /face and hair of P3 come only from pictures 8 and 9, suit of P3 only from picture 10\./);
});
