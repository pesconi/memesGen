import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { alvos, conferirPedido, fazerLaudo } from '../src/auditor.ts';
import { cena, MAXIMO, pedidoAuditoria, pedidosImagem, producao, roteiro } from '../scripts/heroi-voo.ts';
import { IMAGENS, MAX_LETRAS_PLANO, MODELOS, custoEstimado, gerar, type Producao } from '../scripts/video-pago.ts';
import { lerLicoes } from '../src/licoes.ts';

test('a cena cabe nos limites do modelo, cita as três referências e custa o que foi dito ao dono', () => {
  const r = roteiro(), c = cena(r);
  for (const x of c.planos) {
    assert.ok(x.prompt.length <= MAX_LETRAS_PLANO, `${x.prompt.length} letras`);
    for (const ref of ['@Image1', '@Image2']) assert.ok(x.prompt.includes(ref));
  }
  assert.deepEqual(r.planos.filter((x) => !x.movimento.includes('@Element1')).map((x) => x.id), ['1', '3'], 'só os detalhes de bota e mão ficam sem rosto');
  assert.equal(c.planos.reduce((t, x) => t + x.segundos, 0), 15);
  assert.equal(custoEstimado(MODELOS.kling4ref!, 15, true), 2.355);
  assert.ok(MAXIMO.imagens + MAXIMO.video <= 8.26 + 1e-9, 'o total mostrado ao dono não cresce');
  assert.ok(pedidosImagem(r).every((x) => !x.refs?.length), 'traje e lugar vão sem rosto');
  const rosto = pedidosImagem(r, 'rosto');
  assert.deepEqual([rosto.length, rosto[0]!.refs], [3, [r.imagens.rostoBase]]);
  assert.equal(rosto.reduce((t, x) => t + IMAGENS[x.modelo]!.usd(1), 0).toFixed(2), '0.24');
  assert.throws(() => cena(r, ['Z']), /não existe/);
});

test('o pedido de referência leva um rosto com ângulos, traje, lugar e os planos, sem quadro inicial', () => {
  const corpo = MODELOS.kling4ref!.corpo({ img: 'traje', prompt: '', seg: 4, audio: true, rosto: ['f', 'l'], cena: { refs: ['lugar'], planos: [{ prompt: 'p', segundos: 4 }] } });
  assert.deepEqual(corpo, {
    multi_prompt: [{ prompt: 'p', duration: 4 }], duration: 4, image_urls: ['traje', 'lugar'],
    elements: [{ frontal_image_url: 'f', reference_image_urls: ['l'] }], resolution: '720p', aspect_ratio: '9:16',
  });
});

test('sem a frase do dono, nada; e o valor não passa do máximo', () => {
  assert.throws(() => producao(null, 'video'), /não liberado/);
  assert.throws(() => producao({ video: { usd: 1.89 } }, 'video'), /não liberado/);
  assert.throws(() => producao({ video: { usd: 50, frase: 'sim' } }, 'video'), /não liberado/);
  assert.throws(() => producao({ imagens: { usd: 0.64, frase: 'sim' } }, 'video'), /não liberado/);
  const p = producao({ video: { usd: 1.89, frase: 'sim', nomes: ['t1'] } }, 'video');
  assert.deepEqual([p.video, p.modelosVideo], [['t1'], ['kling4ref']]);
});

test('a cena por referências passa pelas travas de auditoria e de verba antes de qualquer envio', async () => {
  const d = mkdtempSync(join(tmpdir(), 'voo-')), arq = (n: string) => join(d, `${n}.png`);
  const png = Buffer.alloc(24); png.set([0x89, 0x50, 0x4e, 0x47]); png.writeUInt32BE(900, 16); png.writeUInt32BE(900, 20);
  ['frente', 'lado', 'traje', 'lugar', 'fora'].forEach((n, i) => writeFileSync(arq(n), Buffer.concat([png, Buffer.from([i])])));
  const r = { ...roteiro(), rosto: [arq('frente'), arq('lado')], traje: arq('traje'), lugar: arq('lugar') };
  const pedido = pedidoAuditoria(r), auditoria = { pedido: join(d, 'pedido.json'), laudo: join(d, 'laudo.json') };
  conferirPedido(pedido);
  writeFileSync(auditoria.pedido, JSON.stringify(pedido));
  // Teto zero: mesmo se uma trava falhasse, a verba recusaria antes do envio
  const prod: Producao = { livro: join(d, 'g.jsonl'), teto: 0, video: ['t1'], auditoria };
  const pagar = (c = cena(r), rosto = r.rosto, modelo = 'kling4ref', nome = 't1') => gerar(prod, modelo, r.traje, join(d, `${nome}.mp4`), 0, '', true, undefined, undefined, undefined, [], rosto, c);

  await assert.rejects(pagar(), /sem laudo/);
  writeFileSync(auditoria.laudo, JSON.stringify(fazerLaudo({ licoes: lerLicoes(),
    pedido, agora: 'hoje', imagens: {}, medidas: [],
    respostas: (['roteiro', 'quadros', 'movimento'] as const).map((parte) => ({ parte, descricoes: alvos(pedido)[parte].map((alvo) => ({ alvo, texto: 'visto' })), achados: [] })),
  })));
  const [a, b] = cena(r).planos;
  await assert.rejects(pagar(undefined, undefined, undefined, 't2'), /não liberado/);
  await assert.rejects(pagar({ refs: [r.lugar], planos: [a!, { ...b!, prompt: 'He dances.' }] }), /não é o auditado/, 'todos os planos são conferidos, não só o primeiro');
  await assert.rejects(pagar(undefined, [arq('frente'), arq('fora')]), /não passou pelo auditor/);
  await assert.rejects(pagar({ refs: [arq('fora')], planos: [a!] }), /não passou pelo auditor/);
  await assert.rejects(pagar(undefined, []), /fotos do rosto/);
  await assert.rejects(pagar(undefined, undefined, 'kling4'), /não aceita cena/);
  await assert.rejects(pagar(), /recusado: gasto 0\.00 \+ 2\.355/, 'cobra a soma dos planos');
  assert.equal(existsSync(prod.livro), false);
});
