import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { pedidoVideo, PROD, TESTE } from '../scripts/heroi-estudio.ts';
import { custoEstimado, MODELOS } from '../scripts/video-pago.ts';

test('o teste de vídeo cabe no valor aprovado e envia começo, meio e fim na ordem', () => {
  const p = JSON.parse(readFileSync('projetos/heroi-estudio/pedido.json', 'utf8')), v = ['4', '6'].map((x) => pedidoVideo(p, x));
  // Já pagos até a versão 2: 5,65. A versão 3 refaz 2, 3, 5 e 7 e tem de caber no teto do vídeo
  const faltam = ['2', '3', '5', '7'].reduce((t, x) => t + custoEstimado(MODELOS.kling4!, pedidoVideo(p, x).seg, true), 0);
  assert.ok(5.65 + faltam <= TESTE.teto);
  assert.ok((PROD.teto - 3.2) + (TESTE.teto - 5.65) <= 3.7 + 1.5 + 1.0 + 3.5 + 1e-9, 'imagens e vídeo das versões 3 e 4 e do teste do arco somam no máximo o aprovado');
  // Versão 5: já pagos 9,65 até o teste a5; os planos em corrente (c1 e c2 descartados, c2 e c3 finais) custaram 2,98 dos 3,50 aprovados
  assert.ok(9.65 + 3.5 <= TESTE.teto + 1e-9, 'a versão 5 cabe no teto do vídeo');
  const v5 = JSON.parse(readFileSync(TESTE.auditoria.pedido, 'utf8'));
  for (const id of ['c2', 'c3']) assert.equal(pedidoVideo(v5, id).fim, undefined, 'plano em corrente não tem imagem de fim');
  const b = v[1]!, corpo = MODELOS.kling4!.corpo({ img: b.inicio, meio: b.meio, fim: b.fim!, prompt: b.prompt, seg: b.seg, audio: true });
  assert.deepEqual([corpo.start_image_url, corpo.middle_image_urls, corpo.end_image_url].flat().map((x) => String(x).slice(-6)), ['6i.png', '6m.png', '6q.png', '6f.png']);
  assert.equal(v[0]!.meio.length, 0);
});
