import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { pedidoVideo, TESTE } from '../scripts/heroi-estudio.ts';
import { custoEstimado, MODELOS } from '../scripts/video-pago.ts';

test('o teste de vídeo cabe no valor aprovado e envia começo, meio e fim na ordem', () => {
  const p = JSON.parse(readFileSync('projetos/heroi-estudio/pedido.json', 'utf8')), v = ['4', '6'].map((x) => pedidoVideo(p, x));
  // Já pagos: plano 4 (0,471) e o plano 6 de 4 s (0,628)
  assert.ok(0.471 + 0.628 + custoEstimado(MODELOS.kling4!, v[1]!.seg, true) <= TESTE.teto);
  const b = v[1]!, corpo = MODELOS.kling4!.corpo({ img: b.inicio, meio: b.meio, fim: b.fim!, prompt: b.prompt, seg: b.seg, audio: true });
  assert.deepEqual([corpo.start_image_url, corpo.middle_image_urls, corpo.end_image_url].flat().map((x) => String(x).slice(-6)), ['6i.png', '6m.png', '6q.png', '6f.png']);
  assert.equal(v[0]!.meio.length, 0);
});
