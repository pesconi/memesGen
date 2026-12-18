import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QUADROS, TRECHOS, pedido } from '../scripts/ensaio-prova.ts';
import { PECAS } from '../scripts/montagem-ensaio.ts';
import { MODELOS, PRODUCOES, custoEstimado, exigirVideoLiberado, gerar } from '../scripts/video-pago.ts';

test('na etapa do ensaio, só os trechos baratos são liberados', async () => {
  const prova = PRODUCOES.prova!;
  exigirVideoLiberado(prova, 'x/t1a.mp4');
  assert.throws(() => exigirVideoLiberado(prova, 'x/14.mp4'), /não liberado/);
  await assert.rejects(gerar(prova, 'kling4', 'i.png', 'x/t1a.mp4', 3, 'p', true), /não está liberado/);
  assert.equal(custoEstimado(MODELOS.wan22turbo!, 5, false), 0.05);
});

test('dentro de cada tomada, um trecho começa no quadro em que o anterior terminou', () => {
  const ids = Object.keys(TRECHOS);
  for (const [i, id] of ids.entries()) {
    const t = TRECHOS[id]!;
    assert.ok(QUADROS[t.de] && QUADROS[t.ate], id);
    const antes = ids[i - 1];
    if (antes && antes[1] === id[1]) assert.equal(TRECHOS[antes]!.ate, t.de, id);
  }
  assert.equal(TRECHOS.t4a!.de, TRECHOS.t3b!.ate); // a tomada 4 abre na última imagem da 3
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
