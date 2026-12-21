import assert from 'node:assert/strict';
import { test } from 'node:test';
import { corpo, RESERVA_USD, TRILHA } from '../scripts/trilha.ts';

test('a trilha cabe nos US$ 2,00 aprovados e três versões cabem com a reserva', () => {
  assert.ok(TRILHA.teto <= 2.0 + 1e-9);
  assert.ok(3 * RESERVA_USD <= TRILHA.teto + 1e-9);
});

test('seções da trilha têm a duração exata e nenhuma abaixo do mínimo do serviço', () => {
  const c = corpo({ estilos: ['epic'], evitar: ['vocals'], secoes: [{ nome: 'a', ms: 4170, estilos: ['quiet'] }, { nome: 'b', ms: 3000, estilos: ['loud'] }] });
  assert.deepEqual(c.composition_plan.sections.map((s) => s.duration_ms), [4170, 3000]);
  assert.deepEqual(c.composition_plan.sections[0]!.lines, []);
  assert.throws(() => corpo({ estilos: [], evitar: [], secoes: [{ nome: 'x', ms: 2000, estilos: [] }] }));
});
