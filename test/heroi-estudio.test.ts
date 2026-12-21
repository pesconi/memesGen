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
  // Versão 5: já pagos 9,65 até o teste a5; os 4 planos em corrente (5 + 4 + 5 + 5 s no modo de referência) cabem no teto
  assert.ok(9.65 + custoEstimado(MODELOS.kling4arco!, 19, true) <= TESTE.teto, 'os planos da versão 5 cabem no que sobra do vídeo');
  const c1 = pedidoVideo(JSON.parse(readFileSync(TESTE.auditoria.pedido, 'utf8')), 'c1');
  assert.equal(c1.fim, undefined, 'plano em corrente não tem imagem de fim');
  const b = v[1]!, corpo = MODELOS.kling4!.corpo({ img: b.inicio, meio: b.meio, fim: b.fim!, prompt: b.prompt, seg: b.seg, audio: true });
  assert.deepEqual([corpo.start_image_url, corpo.middle_image_urls, corpo.end_image_url].flat().map((x) => String(x).slice(-6)), ['6i.png', '6m.png', '6q.png', '6f.png']);
  assert.equal(v[0]!.meio.length, 0);
});
