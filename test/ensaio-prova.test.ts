import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CADEIA, FIM, QUADROS, TOMADAS, TRECHOS, pedido } from '../scripts/ensaio-prova.ts';
import { CAMERAS, PECAS, TOTAL, casar } from '../scripts/montagem-sequencia.ts';
import { PEDACOS, linha, noFilme } from '../scripts/montagem-filme.ts';
import { tomada } from '../scripts/tomadas-prova.ts';
import { MODELOS, PRODUCOES, custoEstimado, exigirVideoLiberado } from '../scripts/video-pago.ts';

test('nenhum clipe do vídeo-prova está liberado até o dono decidir', () => {
  for (const nome of ['s01', '14', 'tomada1', 'tomada2']) assert.throws(() => exigirVideoLiberado(PRODUCOES.prova!, `x/${nome}.mp4`), /não liberado/);
});

test('tomada 1: do 0a ao 1d, com os três quadros do meio na ordem, voz fixa e 11 s', () => {
  const t = tomada(1);
  assert.deepEqual([t.de, ...t.meio, t.ate], ['0a', '1a', '1b', '1c', '1d']);
  assert.equal(t.seg, 11);
  assert.equal(custoEstimado(MODELOS.kling4voz!, t.seg, true), 1.727);
  assert.match(t.prompt, /@Voice1/);
  const corpo = MODELOS.kling4voz!.corpo({ img: 'a', meio: ['b', 'c'], fim: 'd', voz: 'v', prompt: t.prompt, seg: t.seg, audio: true });
  assert.deepEqual(corpo.middle_image_urls, ['b', 'c']);
  assert.throws(() => tomada(5), /sem prompt/);
});

test('tomadas 2 a 4: voz fixa, 34 s no total, custo da passagem dentro do que resta', () => {
  const t = [2, 3, 4].map(tomada);
  for (const x of t) assert.match(x.prompt, /@Voice1/);
  assert.equal(t.reduce((s, x) => s + x.seg, 0), 34);
  assert.ok(t.reduce((s, x) => s + custoEstimado(MODELOS.kling4voz!, x.seg, true), 0) < PRODUCOES.prova!.teto - 18.09);
});

test('plano-sequência: cada trecho termina no arquivo em que o seguinte começa, e o filme tem 45 s', () => {
  const t = Object.values(TRECHOS);
  for (const [i, x] of t.entries()) {
    assert.ok(QUADROS[x.de] && QUADROS[x.ate], `${x.de} -> ${x.ate}`);
    assert.equal(x.ate, t[i + 1]?.de ?? FIM);
  }
  assert.equal(t.reduce((s, x) => s + x.seg, 0), 45);
});

test('tomadas finais: emendam no mesmo quadro, têm segundos inteiros e até 8 quadros intermediários, e a emenda cai num quadro do cliente', () => {
  const ordem = [...CADEIA.map((e) => e.de), FIM];
  for (const [i, [de, ate]] of TOMADAS.entries()) {
    const [a, b] = [ordem.indexOf(de), ordem.indexOf(ate)];
    assert.ok(Number.isInteger(CADEIA.slice(a, b).reduce((s, e) => s + e.seg, 0)), de);
    assert.ok(b - a - 1 <= 8);
    if (i > 0) { assert.equal(TOMADAS[i - 1]![1], de); assert.ok(QUADROS[de]!.refs.includes('eu')); }
  }
});

test('quadro com o cliente sai das fotos originais, no Seedream, com as fotos em primeiro lugar', () => {
  for (const [id, q] of Object.entries(QUADROS)) {
    if (!q.refs.includes('eu')) continue;
    const p = pedido(id);
    assert.equal(p.modelo, 'seedream45', id);
    assert.match(p.refs![0]!, /\/cliente\//, id);
  }
});

test('animatic: a linha do tempo não tem buraco e a câmera cobre cada pedaço inteiro', () => {
  for (let i = 1; i < PECAS.length; i++) assert.equal(PECAS[i]!.ini, PECAS[i - 1]!.fim);
  assert.equal(PECAS.at(-1)!.fim, TOTAL);
  for (const p of PECAS) {
    if (!p.camera) continue;
    const c = CAMERAS[p.camera]!;
    assert.ok(c[0]![0] <= p.ini - (p.funde ?? 0) + 1e-9 && c.at(-1)![0] >= p.fim - 0.15, `${p.quadro}`);
  }
});

test('na conexão, o ponto de interesse fica no mesmo lugar da tela nos dois quadros', () => {
  const b = { x: 0.5, y: 0.5, z: 1.1 }, a = casar(b, 2, [0.55, 0.52], [0.45, 0.6]);
  const tela = (j: typeof b, p: number, e: 'x' | 'y') => (p - j[e]) * j.z;
  assert.ok(Math.abs(tela(a, 0.55, 'x') - tela(b, 0.45, 'x')) < 1e-9);
  assert.ok(Math.abs(tela(a, 0.52, 'y') - tela(b, 0.6, 'y')) < 1e-9);
});

test('filme: 45 s sem buraco, último pedaço quase na velocidade normal e falas sem aceleração', () => {
  const l = linha();
  for (let i = 1; i < l.length; i++) assert.equal(l[i]!.em, l[i - 1]!.em + l[i - 1]!.n);
  assert.equal(l.at(-1)!.em + l.at(-1)!.n, TOTAL * 24);
  const fim = l.at(-1)!;
  assert.ok((fim.p.ate - fim.p.de) / fim.n > 0.7 && (fim.p.ate - fim.p.de) / fim.n <= 1);
  for (const id of ['t1b', 't2b', 't3b', 't4a']) assert.equal(PEDACOS.find((p) => p.id === id)!.v, undefined);
  assert.ok(Math.abs(noFilme('t3b', 3.25) - noFilme('t3b', 2.25) - 1) < 1e-9);
});

test('filme v3: cortes limpos, sem buraco, falas na velocidade normal e nada acima de 1,15 vez', async () => {
  const v3 = await import('../scripts/montagem-filme-v3.ts');
  const l = v3.linha();
  for (let i = 1; i < l.length - 1; i++) assert.equal(l[i]!.em, l[i - 1]!.em + l[i - 1]!.n);
  assert.equal(l.at(-1)!.em, l.at(-2)!.em + l.at(-2)!.n - v3.FUSAO);
  for (const { p } of l) assert.ok((p.v ?? 1) <= 1.15, p.id);
  for (const id of ['t1b', 't2b', 't3a', 't3p', 't3b', 't4a']) assert.equal(v3.PLANOS.find((p) => p.id === id)!.v, undefined);
  assert.equal(v3.PLANOS[0]!.id, 'e1'); // o Papai Noel entra antes de a luz acender
  assert.ok(v3.CARTAO < v3.TOTAL - 2);
  assert.ok(Math.abs(v3.noFilme('t3a', 9.1) - v3.noFilme('t3a', 2.4) - 6.7) < 1e-9); // a tomada 3 segue inteira pelos três planos
});
