import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { lerRitmo } from '../src/auditor.ts';
import { IMG, pedidoVideo, QUADROS, textoQuadro, VID, VID8, VID9, VID9V, VID11, IMG12, VID12, pedidosQuadros12 } from '../scripts/heroi-cliente.ts';

test('a compra simulada cabe nos US$ 7,00 aprovados mais US$ 1,00 para refazer o arco', () => {
  assert.ok(IMG.teto + VID.teto <= 7.0 + 1.0 + 1e-9);
});

test('o arco do cliente leva o rosto dele como referência e a corrente não tem imagem de fim', () => {
  const p = JSON.parse(readFileSync('projetos/heroi-cliente-teste/pedido.json', 'utf8'));
  const a5 = pedidoVideo(p, 'a5');
  assert.equal(a5.rosto.length, 4);
  assert.ok(a5.rosto.every((x) => x.startsWith('cenas/heroi-cliente-teste/')));
  for (const id of ['a5', 'c2', 'c3']) assert.equal(pedidoVideo(p, id).fim, undefined);
  for (const id of ['1', '2', '3', '7', 'a5', 'c2', 'c3']) assert.match('p' + id, VID.video);
});

test('quadro de costas troca só o cabelo; de frente troca rosto e cabelo', () => {
  assert.equal(QUADROS['3f'], 'costas');
  assert.match(textoQuadro('costas'), /only the hair/);
  assert.match(textoQuadro('face'), /replace the man's face and hair/);
});

test('versão 8: cabe nos US$ 3,00, só gera os dois planos novos, e o movimento atravessa as emendas', () => {
  assert.ok(VID8.teto <= 3.0);
  assert.ok(!VID8.video.test('pa5') && !VID8.video.test('parco'));
  const p = JSON.parse(readFileSync(VID8.auditoria.pedido, 'utf8'));
  assert.deepEqual(lerRitmo(p), []);
  assert.equal(pedidoVideo(p, '3b').fim, 'cenas/heroi-cliente-teste/quadros/a5p.png');
  assert.equal(pedidoVideo(p, 'fim').fim, undefined);
  assert.equal(pedidoVideo(p, 'fim').rosto.length, 4);
});

test('versão 9: cabe nos US$ 4,00, só gera os trechos novos, e o movimento atravessa as emendas', () => {
  assert.ok(VID9.teto <= 4.0);
  for (const id of ['pa5', 'pc2', 'pc3', 'pfim', 'p3b']) assert.ok(!VID9.video.test(id), id);
  assert.ok(!VID8.video.test('pfime') && !VID.video.test('pc2n'));
  const p = JSON.parse(readFileSync(VID9.auditoria.pedido, 'utf8'));
  assert.deepEqual(lerRitmo(p), []);
  assert.equal(pedidoVideo(p, 'c2n').inicio, 'cenas/heroi-cliente-teste/quadros/a5s.png');
  assert.equal(pedidoVideo(p, 'c2n').fim, undefined);
  assert.equal(pedidoVideo(p, 'c3e').fim, 'cenas/heroi-cliente-teste/quadros/c3m.png');
  assert.equal(pedidoVideo(p, 'fime').fim, 'cenas/heroi-cliente-teste/quadros/fm.png');
});

test('final da versão 9: usa o mesmo livro e o mesmo teto, e emenda sem corte', () => {
  assert.equal(VID9V.livro, VID9.livro);
  assert.equal(VID9V.teto, VID9.teto);
  assert.ok(VID9V.video.test('pvoo') && !VID9V.video.test('pfime'));
  const p = JSON.parse(readFileSync(VID9V.auditoria.pedido, 'utf8'));
  assert.deepEqual(lerRitmo(p), []);
  assert.equal(pedidoVideo(p, 'voo').fim, undefined);
});

test('versão 11: só o céu, no mesmo livro e teto, continuando o giro da câmera', () => {
  assert.deepEqual([VID11.livro, VID11.teto], [VID9.livro, VID9.teto]);
  assert.ok(VID11.video.test('pceu') && !VID11.video.test('pvoo'));
  const p = JSON.parse(readFileSync(VID11.auditoria.pedido, 'utf8'));
  assert.deepEqual(lerRitmo(p), []);
  assert.match(pedidoVideo(p, 'ceu').inicio, /ce\.png$/);
});

test('versão 12: imagens e vídeo cabem nos US$ 4,25 aprovados, e nenhum plano novo termina em imagem fixa', () => {
  assert.ok(IMG12.teto + VID12.teto <= 4.25 + 1e-9);
  assert.equal(pedidosQuadros12().length, 3);
  const p = JSON.parse(readFileSync(VID12.auditoria.pedido, 'utf8'));
  assert.deepEqual(lerRitmo(p), []);
  for (const id of ['xa', 'xb', 'xc']) {
    assert.match('p' + id, VID12.video);
    assert.equal(pedidoVideo(p, id).fim, undefined);
  }
  assert.ok(!VID12.video.test('pvoo'));
});
