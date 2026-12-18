import assert from 'node:assert/strict';
import test from 'node:test';
import { custo, filme, MAXIMO, pedidoAuditoria, pedidos, producao, PROVA } from '../scripts/fragil.ts';

test('Frágil: pedidos cabem no teto e o rosto do cliente vem só das fotos originais', () => {
  const f = filme(), lista = pedidos(f);
  assert.ok(custo(lista) <= MAXIMO.imagens);
  assert.equal(new Set(lista.map((p) => p.saida)).size, lista.length);
  assert.ok(lista.every((p) => !/[{}]/.test(p.prompt)));
  const papeis = new Set(Object.values(f.etapas).map((e) => e.papel));
  for (const [nome, e] of Object.entries(f.etapas)) {
    const refs = pedidos(f, [nome])[0].refs!;
    if (e.refs.includes('cliente')) assert.deepEqual(refs.slice(0, 3), f.cliente.refs);
    else assert.ok(refs.every((r) => r.startsWith('cenas/fragil/ref/')));
    for (const r of e.refs) assert.ok(['cliente', 'sorriso'].includes(r) || papeis.has(r), `${nome}: nenhuma etapa produz ${r}`);
  }
  assert.throws(() => pedidos(f, ['outra']));
});

test('Frágil: 20 planos, 25,2 s, e a prova tem de 6 a 7 s com texto em todos os planos', () => {
  const soma = (ids?: string[]) => pedidoAuditoria(filme(), ids).planos.reduce((s, p) => s + p.noFilme!, 0);
  assert.equal(soma().toFixed(1), '25.2');
  assert.ok(soma(PROVA) >= 6 && soma(PROVA) <= 7);
  assert.ok(pedidoAuditoria(filme(), PROVA).planos.every((p) => p.movimento));
});

test('Frágil: sem o ok do dono nada é enviado; vídeo exige também as imagens aprovadas', () => {
  const ok = { usd: 1.5, frase: 'libero' };
  for (const t of [null, {}, { imagens: { usd: 1.5 } }, { imagens: { usd: 1.5, frase: ' ' } }, { imagens: { usd: 3.01, frase: 'ok' } }, { imagens: { usd: 0, frase: 'ok' } }]) {
    assert.throws(() => producao(t, 'imagens'), /não liberado/);
  }
  assert.deepEqual(producao({ imagens: ok }, 'imagens').video, []);
  assert.throws(() => producao({ imagens: ok }, 'video'), /não liberado/);
  assert.throws(() => producao({ video: { usd: 5, frase: 'libero' } }, 'video'), /não aprovou/);
  assert.throws(() => producao({ video: { usd: 5.01, frase: 'libero', aprovou: 'sim' } }, 'video'), /não liberado/);
  const p = producao({ video: { usd: 5, frase: 'libero', aprovou: 'sim' } }, 'video');
  assert.deepEqual(p.video, ['p1', 'p2', 'p4', 'p9', 'p10']);
  assert.ok(p.auditoria);
});
