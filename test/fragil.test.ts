import assert from 'node:assert/strict';
import test from 'node:test';
import { clipes, CONTINUIDADE, custo, custoClipes, DO_PC, filme, MAXIMO, pedidoAuditoria, pedidos, producao, PROVA, verba } from '../scripts/fragil.ts';

test('Frágil: pedidos cabem no teto e o rosto do cliente vem só das fotos originais', () => {
  const f = filme(), lista = pedidos(f);
  for (const v of ['imagens', 'continuidade-imagens', 'resto-imagens'] as const) assert.ok(custo(pedidos(f, Object.keys(f.etapas).filter((e) => verba(e) === v))) <= MAXIMO[v], v);
  assert.equal(new Set(lista.map((p) => p.saida)).size, lista.length);
  assert.ok(lista.every((p) => !/[{}]/.test(p.prompt)));
  const papeis = new Set(Object.values(f.etapas).map((e) => e.papel));
  for (const [nome, e] of Object.entries(f.etapas)) {
    const refs = pedidos(f, [nome])[0].refs!;
    if (e.refs.includes('cliente')) assert.deepEqual(refs.slice(0, 3), f.cliente.refs);
    else assert.ok(refs.every((r) => r.startsWith('cenas/fragil/ref/')));
    for (const r of e.refs) assert.ok(['cliente', 'sorriso', ...DO_PC].includes(r) || papeis.has(r), `${nome}: nenhuma etapa produz ${r}`);
  }
  assert.throws(() => pedidos(f, ['outra']));
});

test('Frágil: 20 planos, 28 s, e a prova aprovada tem 8,5 s com texto em todos os planos', () => {
  const soma = (ids?: string[]) => pedidoAuditoria(filme(), ids).planos.reduce((s, p) => s + p.noFilme!, 0);
  assert.equal(soma().toFixed(1), '28.0');
  assert.equal(soma(PROVA), 8.5);
  assert.ok(filme().planos.every((p) => p.comeca && p.continuidade && p.corte && Number.isInteger(p.noFilme! * 2)), 'todo plano tem estado e corte, e cai na batida');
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

test('Frágil: a prova de continuidade nasce dos quadros reais do clipe 9 e cabe no limite com uma repetição', () => {
  const l = clipes(filme(), CONTINUIDADE);
  assert.deepEqual(l.map((c) => [c.id, c.imagem, c.fim]), [['7', 'cenas/fragil/ref/q7.jpg', 'cenas/fragil/ref/q9i.jpg'], ['9b', 'cenas/fragil/ref/q9b.jpg', 'cenas/fragil/ref/q9p.jpg']]);
  assert.ok(custoClipes(l) + Math.max(...l.map((c) => custoClipes([c]))) <= MAXIMO['continuidade-video']);
  const ok = { usd: 2.6, frase: 'libero', aprovou: 'sim' };
  assert.throws(() => producao({ video: { ...ok, usd: 5 } }, 'continuidade-video'), /não liberado/, 'o ok antigo não vale para a prova nova');
  assert.deepEqual(producao({ 'continuidade-video': ok }, 'continuidade-video').video, ['p7', 'p9b']);
});
