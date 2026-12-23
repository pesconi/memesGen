import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CUSTO_OLHADA, reservarOlhada } from '../scripts/olhar.ts';
import { SemVerba } from '../src/receita.ts';

const pedido = (gasto: number, limite?: number) => {
  const d = mkdtempSync(join(tmpdir(), 'olhar-')), livro = `${d}/gastos.jsonl`;
  writeFileSync(livro, JSON.stringify({ usd: gasto, cobrado: true }) + '\n');
  writeFileSync(`${d}/ficha.json`, JSON.stringify({ limite }));
  return livro;
};

test('a conferência paga respeita o teto do pedido, contando as que estão no ar', () => {
  const livro = pedido(10, 10 + 2 * CUSTO_OLHADA);
  const a = reservarOlhada(livro); reservarOlhada(livro);
  assert.throws(() => reservarOlhada(livro), SemVerba);
  a(); reservarOlhada(livro);
});

test('sem teto na ficha, a conferência não é barrada', () => {
  assert.doesNotThrow(() => reservarOlhada(pedido(50)));
});
