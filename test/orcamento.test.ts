import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lerParametros, liquido, orcar, valores, type Encomenda } from '../src/orcamento.ts';

const v = valores();
const base: Encomenda = { segundos: 45, pessoas: 3, idiomas: 1, pais: 'BR', pagamento: 'cartao' };
const perto = (a: number, b: number, margem = 0.011) => assert.ok(Math.abs(a - b) <= margem, `${a} ≠ ${b}`);

test('45 s bate com o que foi medido no vídeo-prova', () => {
  const o = orcar(base, v);
  assert.equal(o.quadros, 14);
  perto(orcar(base, { ...v, folgaVideo: 0 }).custoUsd.video, 1.73 + 5.34); // tomada 1 medida + 2 a 4 calculadas
});

test('preço é o custo × 2, arredondado para cima, e a conta fecha', () => {
  for (const segundos of [15, 30, 45, 60, 90, 300, 7200]) {
    const o = orcar({ ...base, segundos }, v);
    const partes = o.custoUsd;
    perto(partes.roteiro + partes.rostos + partes.quadros + partes.video + partes.fixo, partes.total, 1e-9);
    assert.ok(o.precoUsd >= partes.total * 2 && o.precoUsd - partes.total * 2 < 0.0101);
    perto(partes.total + o.taxasUsd + o.impostosUsd + o.sobraUsd, o.precoUsd, 1e-9);
    perto(o.restanteUsd + 2, o.precoUsd, 1e-9);
  }
});

test('preço de empate deixa sobra zero; o outro deixa sobra igual ao custo', () => {
  const o = orcar(base, v);
  perto(orcar(base, { ...v, precoMinimoUsd: o.precoEmpateUsd, multiplicador: 0 }).sobraUsd, 0);
  perto(orcar(base, { ...v, precoMinimoUsd: o.precoSobraIgualCustoUsd }).sobraUsd, o.custoUsd.total);
});

test('preço mínimo só vale quando a regra dá menos', () => {
  assert.equal(orcar(base, v).minimoAplicado, false);
  const curto = orcar({ ...base, segundos: 15 }, { ...v, precoMinimoUsd: 25 });
  assert.deepEqual([curto.precoUsd, curto.minimoAplicado], [25, true]);
  assert.equal(orcar({ ...base, segundos: 300 }, { ...v, precoMinimoUsd: 25 }).minimoAplicado, false);
});

test('mais tempo, pessoas e idiomas custam mais; cliente nos EUA não paga imposto brasileiro nem IOF', () => {
  const c = (e: Partial<Encomenda>) => orcar({ ...base, ...e }, v);
  assert.ok(c({ segundos: 46 }).custoUsd.total > c({}).custoUsd.total);
  assert.ok(c({ pessoas: 4 }).custoUsd.total > c({}).custoUsd.total);
  assert.ok(c({ idiomas: 2 }).custoUsd.video > c({}).custoUsd.video);
  assert.ok(c({ idiomas: 2 }).horasDeGeracao > c({}).horasDeGeracao);
  assert.ok(c({ pais: 'US' }).sobraUsd > c({}).sobraUsd);
  assert.equal(c({ pais: 'US' }).clientePagaUsd, c({}).precoUsd);
  assert.ok(c({}).clientePagaUsd > c({}).precoUsd);
});

test('cobrança de 2 US$: a taxa fixa pesa no cartão e não existe no Pix', () => {
  perto(liquido(2, 'US', 'cartao', v).taxas, 2 * 0.0515 + 0.25 * 1.0711, 1e-9);
  perto(liquido(2, 'BR', 'pix', v).taxas, 0.11, 1e-9);
  assert.throws(() => liquido(2, 'US', 'pix', v), /Pix/);
});

test('encomenda e parâmetros inválidos são recusados', () => {
  for (const e of [{ segundos: 0 }, { segundos: NaN }, { pessoas: -1 }, { pessoas: 1.5 }, { idiomas: 0 }]) assert.throws(() => orcar({ ...base, ...e }, v));
  const ps = lerParametros();
  assert.throws(() => valores({ ...ps, imagemUsd: { ...ps.imagemUsd, valor: null } }), /imagemUsd/);
  assert.throws(() => valores({ ...ps, imagemUsd: { ...ps.imagemUsd, fonte: '' } }), /origem/);
  const { imagemUsd: _, ...sem } = ps;
  assert.throws(() => valores(sem), /falta/);
});

test('auditor aparece à parte e não muda custo nem preço', () => {
  const com = orcar({ ...base, segundos: 45 }, v), sem = orcar({ ...base, segundos: 45 }, { ...v, auditorUsdPorQuadro: 0 });
  perto(com.auditorUsd, 14 * 0.09 * 2, 1e-9);
  assert.deepEqual({ ...com, auditorUsd: 0 }, sem);
});
