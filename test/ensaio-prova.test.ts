import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CADEIA, FIM, QUADROS, TOMADAS, TRECHOS, pedido } from '../scripts/ensaio-prova.ts';
import { PECAS } from '../scripts/montagem-ensaio.ts';
import { MODELOS, PRODUCOES, custoEstimado, exigirVideoLiberado, gerar } from '../scripts/video-pago.ts';

test('na etapa do ensaio, só os trechos baratos são liberados', async () => {
  const prova = PRODUCOES.prova!;
  exigirVideoLiberado(prova, 'x/s01.mp4');
  assert.throws(() => exigirVideoLiberado(prova, 'x/14.mp4'), /não liberado/);
  await assert.rejects(gerar(prova, 'kling4', 'i.png', 'x/s01.mp4', 3, 'p', true), /não está liberado/);
  assert.equal(custoEstimado(MODELOS.wan22turbo!, 5, false), 0.05);
  assert.equal(custoEstimado(MODELOS.h3turbo!, 3.3, false), 0.1); // conta a sobra de 0,7 s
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

test('a linha do tempo do ensaio não tem buraco', () => {
  for (let i = 1; i < PECAS.length; i++) assert.equal(PECAS[i]!.ini, PECAS[i - 1]!.fim);
});
