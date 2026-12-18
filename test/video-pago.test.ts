import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { MODELOS, custoEstimado, gastoTotal, lerChave, tipoMidia } from '../scripts/video-pago.ts';

test('custo estimado usa o preço com ou sem áudio', () => {
  assert.equal(custoEstimado(MODELOS.kling3, 5, true), 0.84);
  assert.equal(custoEstimado(MODELOS.veo31fast, 4, false), 0.4);
  assert.equal(custoEstimado(MODELOS.acttwo, 12, false), 0.6);
});

test('gasto total soma só o que foi cobrado', () => {
  const d = mkdtempSync(join(tmpdir(), 'pago-'));
  const livro = join(d, 'g.jsonl');
  writeFileSync(livro, [{ usd: 1.5, cobrado: true }, { usd: 2, cobrado: false }, { usd: 0.5 }].map((x) => JSON.stringify(x)).join('\n') + '\n');
  assert.equal(gastoTotal(livro), 2);
  assert.equal(gastoTotal(join(d, 'nao-existe.jsonl')), 0);
});

test('lê a chave do arquivo sem aspas e ignora as outras', () => {
  const d = mkdtempSync(join(tmpdir(), 'pago-'));
  const env = join(d, '.env.local');
  writeFileSync(env, 'OUTRA=1\nFAL_KEY="abc:def=1"\n');
  assert.equal(lerChave('FAL_KEY', env), 'abc:def=1');
  assert.equal(lerChave('RUNWAY_API_KEY', env), undefined);
});

test('tipo da mídia vem do conteúdo, não do nome', () => {
  assert.equal(tipoMidia(Buffer.from([0xff, 0xd8, 0xff, 0xe0])), 'image/jpeg');
  assert.equal(tipoMidia(Buffer.from([0x89, 0x50, 0x4e, 0x47])), 'image/png');
  assert.equal(tipoMidia(Buffer.from('\0\0\0\x20ftypisom', 'latin1')), 'video/mp4');
  assert.throws(() => tipoMidia(Buffer.from('texto')));
});
