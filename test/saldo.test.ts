import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { valores } from '../src/orcamento.ts';
import { acrescentar, conta, faltaParaMudar, ofertas, precoDaMudanca, precoTotal, versoesRestantes, sobraAoParar, type Evento, type Plano } from '../src/saldo.ts';

const dados = JSON.parse(readFileSync(new URL('../dados/saldo.json', import.meta.url), 'utf8')) as { plano: Plano; custoUsd: Record<string, { valor: number }> };
const p = dados.plano, pagou: Evento = { tipo: 'pagou', valor: precoTotal(p) };
const fez = (etapa: string): Evento[] => [{ tipo: 'iniciou', etapa }, { tipo: 'entregou', etapa }];

test('cada etapa separa o preço ao começar e só desconta quando sai', () => {
  let ev = acrescentar(p, [pagou], { tipo: 'iniciou', etapa: 'roteiro' });
  assert.deepEqual([conta(p, ev).separado, conta(p, ev).usado, conta(p, ev).saldo], [1900, 0, 13000]);
  assert.equal(conta(p, acrescentar(p, ev, { tipo: 'falhou', etapa: 'roteiro' })).saldo, 14900);
  ev = acrescentar(p, ev, { tipo: 'entregou', etapa: 'roteiro' });
  assert.deepEqual([conta(p, ev).usado, conta(p, ev).proxima?.id], [1900, 'cenas']);
  assert.throws(() => acrescentar(p, ev, { tipo: 'iniciou', etapa: 'video' }), /próxima/);
  assert.throws(() => acrescentar(p, [{ tipo: 'pagou', valor: 100 }], { tipo: 'iniciou', etapa: 'roteiro' }), /saldo/);
});

test('defeito nosso nunca desconta; mudança de ideia desconta só depois das incluídas', () => {
  let ev: Evento[] = [pagou, ...fez('roteiro'), ...fez('cenas')];
  const antes = conta(p, ev).usado;
  ev = acrescentar(p, ev, { tipo: 'mudou', etapa: 'cenas', culpa: 'cliente' });
  assert.equal(conta(p, ev).usado, antes);
  assert.equal(precoDaMudanca(p, conta(p, ev), 'cenas'), 300);
  // a mudança paga não pode comer o dinheiro das etapas que faltam: soma-se ao pagamento
  assert.throws(() => acrescentar(p, ev, { tipo: 'mudou', etapa: 'cenas', culpa: 'cliente' }), /acabar/);
  assert.equal(faltaParaMudar(p, conta(p, ev), 'cenas'), 300);
  ev = acrescentar(p, acrescentar(p, ev, { tipo: 'pagou', valor: 300 }), { tipo: 'mudou', etapa: 'cenas', culpa: 'cliente' });
  assert.equal(conta(p, ev).usado, antes + 300);
  assert.equal(conta(p, [...ev, ...fez('video'), ...fez('final')]).pronto, true);
});

test('encerrar pergunta o motivo, oferece uma saída e devolve o que não foi usado', () => {
  const ev: Evento[] = [pagou, ...fez('roteiro')];
  assert.throws(() => acrescentar(p, ev, { tipo: 'encerrou' }), /motivo/);
  const parando = acrescentar(p, ev, { tipo: 'quis-parar', motivo: 'rosto' });
  assert.equal(ofertas(conta(p, parando))[0], 'refazer');
  assert.throws(() => acrescentar(p, parando, { tipo: 'iniciou', etapa: 'cenas' }), /parar/);
  const fim = acrescentar(p, parando, { tipo: 'encerrou' });
  assert.equal(conta(p, fim).devolver, 13000);
  assert.throws(() => acrescentar(p, fim, pagou), /encerrado/);
  // a cortesia vale uma vez
  const ficou = acrescentar(p, parando, { tipo: 'ficou', oferta: 'refazer' }), outra = acrescentar(p, ficou, { tipo: 'quis-parar', motivo: 'visual' });
  assert.ok(!ofertas(conta(p, outra)).includes('refazer')); assert.throws(() => acrescentar(p, outra, { tipo: 'ficou', oferta: 'refazer' }), /graça/);
  // etapa já mandada fazer conta como usada
  const meio = acrescentar(p, acrescentar(p, acrescentar(p, ev, { tipo: 'iniciou', etapa: 'cenas' }), { tipo: 'quis-parar', motivo: 'preco' }), { tipo: 'encerrou' });
  assert.equal(conta(p, meio).devolver, 9100);
});

test('os preços de dados/saldo.json somam o Freedom aprovado e nenhuma parada dá prejuízo', () => {
  assert.equal(precoTotal(p), 14900);
  const v = valores(), s = sobraAoParar(p, Object.fromEntries(Object.entries(dados.custoUsd).map(([k, x]) => [k, x.valor])), { iva: v.ivaPortugal, taxa: v.cartaoPercentual, taxaFixa: v.cartaoFixoEur * 100, usdPorMoeda: v.usdPorEur });
  console.log(JSON.stringify(s)); for (const x of s) assert.ok(x.sobra > 0, x.etapa);
  assert.equal(conta(p, [pagou, ...p.etapas.flatMap((e) => fez(e.id))]).pronto, true);
});

test('cada etapa para na 3ª versão, e o filme segue ou encerra', () => {
  let ev: Evento[] = [pagou, ...fez('roteiro'), ...fez('cenas')];
  const usado = conta(p, ev).usado;
  for (let i = 0; i < 2; i++) ev = acrescentar(p, ev, { tipo: 'mudou', etapa: 'cenas', culpa: 'estudio' });
  assert.deepEqual([conta(p, ev).usado, versoesRestantes(conta(p, ev), 'cenas')], [usado, 0]);
  for (const culpa of ['estudio', 'cliente'] as const) assert.throws(() => acrescentar(p, ev, { tipo: 'mudou', etapa: 'cenas', culpa }), /última versão/);
  const parando = acrescentar(p, ev, { tipo: 'quis-parar', motivo: 'visual' });
  assert.ok(!ofertas(conta(p, parando)).includes('refazer'));
  assert.equal(conta(p, acrescentar(p, parando, { tipo: 'encerrou' })).devolver, 14900 - usado);
  assert.equal(conta(p, [...ev, ...fez('video'), ...fez('final')]).pronto, true);
});
