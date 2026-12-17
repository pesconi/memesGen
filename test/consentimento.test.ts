import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrirRegistro, Registro } from '../src/consentimento.ts';

function cenario() {
  const raiz = mkdtempSync(join(tmpdir(), 'cons-'));
  mkdirSync(join(raiz, 'fotos')); mkdirSync(join(raiz, 'vozes')); mkdirSync(join(raiz, 'cenas'));
  let t = Date.parse('2026-12-17T10:00:00Z');
  const db = abrirRegistro(':memory:');
  const r = new Registro(db, raiz, () => new Date(t));
  const avancar = (dias: number) => { t += dias * 86_400_000; };
  const foto = (nome: string, conteudo = nome) => { writeFileSync(join(raiz, 'fotos', nome), conteudo); return `fotos/${nome}`; };
  const base = { finalidade: 'vídeo de Natal da família', usos: ['privado' as const], iaExterna: false, versaoTermo: 'rascunho-1', prova: 'mensagem de 2026-12-17' };
  return { raiz, db, r, avancar, foto, base, limpar: () => rmSync(raiz, { recursive: true, force: true }) };
}

test('foto sem registro, sem consentimento, e com consentimento válido', () => {
  const c = cenario();
  const p = c.r.cadastrarPessoa({ apelido: 'Tio Carlos', adulto: true });
  const a = c.r.registrarArquivo(p, 'imagem', c.foto('carlos.jpg'));
  assert.deepEqual(c.r.podeUsar(999, 'privado'), { ok: false, motivo: 'arquivo sem registro' });
  assert.equal(c.r.podeUsar(a, 'privado').ok, false);
  c.r.conceder({ pessoaId: p, tipo: 'imagem', ...c.base });
  assert.equal(c.r.podeUsar(a, 'privado').ok, true);
  c.limpar();
});

test('vencida, uso não permitido e IA externa são recusados', () => {
  const c = cenario();
  const p = c.r.cadastrarPessoa({ apelido: 'A', adulto: true });
  const a = c.r.registrarArquivo(p, 'imagem', c.foto('a.jpg'));
  c.r.conceder({ pessoaId: p, tipo: 'imagem', ...c.base, validadeDias: 30 });
  assert.match((c.r.podeUsar(a, 'comercial') as { motivo: string }).motivo, /não autorizado/);
  assert.match((c.r.podeUsar(a, 'privado', { iaExterna: true }) as { motivo: string }).motivo, /IA externa/);
  c.avancar(31);
  assert.equal((c.r.podeUsar(a, 'privado') as { motivo: string }).motivo, 'consentimento vencido');
  c.limpar();
});

test('arquivo trocado por outro conteúdo é recusado', () => {
  const c = cenario();
  const p = c.r.cadastrarPessoa({ apelido: 'A', adulto: true });
  const a = c.r.registrarArquivo(p, 'imagem', c.foto('a.jpg', 'original'));
  c.r.conceder({ pessoaId: p, tipo: 'imagem', ...c.base });
  c.foto('a.jpg', 'outra pessoa');
  assert.equal((c.r.podeUsar(a, 'privado') as { motivo: string }).motivo, 'arquivo diferente do registrado');
  c.limpar();
});

test('menor: exige responsável e concordância; sem isso nada é aceito', () => {
  const c = cenario();
  assert.throws(() => c.r.cadastrarPessoa({ apelido: 'M', adulto: false }), /responsável/);
  const p = c.r.cadastrarPessoa({ apelido: 'M', adulto: false, responsavel: 'Mãe de M' });
  assert.throws(() => c.r.conceder({ pessoaId: p, tipo: 'imagem', ...c.base }), /concordância/);
  const q = c.r.cadastrarPessoa({ apelido: 'N', adulto: false, responsavel: 'Pai de N', menorConcorda: true });
  const a = c.r.registrarArquivo(q, 'imagem', c.foto('n.jpg'));
  c.r.conceder({ pessoaId: q, tipo: 'imagem', ...c.base });
  assert.equal(c.r.podeUsar(a, 'privado').ok, true);
  c.limpar();
});

test('voz exige consentimento próprio: o de imagem não vale', () => {
  const c = cenario();
  const p = c.r.cadastrarPessoa({ apelido: 'A', adulto: true });
  writeFileSync(join(c.raiz, 'vozes', 'a.wav'), 'voz');
  const v = c.r.registrarArquivo(p, 'voz', 'vozes/a.wav');
  c.r.conceder({ pessoaId: p, tipo: 'imagem', ...c.base });
  assert.equal((c.r.podeUsar(v, 'privado') as { motivo: string }).motivo, 'sem consentimento de voz');
  c.r.conceder({ pessoaId: p, tipo: 'voz', ...c.base });
  assert.equal(c.r.podeUsar(v, 'privado').ok, true);
  c.limpar();
});

test('revogar de voz mantém a imagem; revogar apaga arquivos e cenas e lista vídeos', () => {
  const c = cenario();
  const p = c.r.cadastrarPessoa({ apelido: 'A', adulto: true });
  const f = c.r.registrarArquivo(p, 'imagem', c.foto('a.jpg'));
  writeFileSync(join(c.raiz, 'vozes', 'a.wav'), 'voz');
  c.r.registrarArquivo(p, 'voz', 'vozes/a.wav');
  c.r.conceder({ pessoaId: p, tipo: 'imagem', ...c.base });
  c.r.conceder({ pessoaId: p, tipo: 'voz', ...c.base });
  writeFileSync(join(c.raiz, 'cenas', 'c1.png'), 'x'); writeFileSync(join(c.raiz, 'cenas', 'v.mp4'), 'x');
  c.r.registrarDerivado(f, 'cena', 'cenas/c1.png', 7);
  c.r.registrarDerivado(f, 'video', 'cenas/v.mp4', 7);
  const rv = c.r.revogar(p, 'voz');
  assert.equal(rv.arquivosApagados, 1);
  assert.equal(existsSync(join(c.raiz, 'vozes', 'a.wav')), false);
  assert.equal(c.r.podeUsar(f, 'privado').ok, true);
  const r = c.r.revogar(p);
  assert.equal(r.arquivosApagados, 1);
  assert.equal(r.cenasApagadas, 1);
  assert.deepEqual(r.pedidosParaCancelar, [7]);
  assert.equal(r.videosParaRemover.length, 1);
  assert.equal(existsSync(join(c.raiz, 'fotos', 'a.jpg')), false);
  assert.equal(existsSync(join(c.raiz, 'cenas', 'c1.png')), false);
  assert.equal(existsSync(join(c.raiz, 'cenas', 'v.mp4')), true); // vídeo pronto: o dono remove
  assert.equal(c.r.podeUsar(f, 'privado').ok, false);
  c.limpar();
});

test('apagar pessoa remove os dados e deixa só o evento sem dados pessoais', () => {
  const c = cenario();
  const p = c.r.cadastrarPessoa({ apelido: 'Tio Carlos', adulto: true });
  c.r.registrarArquivo(p, 'imagem', c.foto('carlos.jpg'));
  c.r.conceder({ pessoaId: p, tipo: 'imagem', ...c.base });
  c.r.apagarPessoa(p);
  assert.equal(existsSync(join(c.raiz, 'fotos', 'carlos.jpg')), false);
  for (const tab of ['pessoas', 'consentimentos', 'arquivos', 'derivados']) {
    assert.equal((c.db.prepare(`SELECT count(*) n FROM ${tab}`).get() as { n: number }).n, 0);
  }
  const ev = c.db.prepare('SELECT * FROM eventos WHERE pessoa_id = ?').all(p) as Array<{ evento: string; detalhe: string | null }>;
  assert.ok(ev.some((e) => e.evento === 'apagamento'));
  assert.ok(!JSON.stringify(ev).includes('Carlos'));
  c.limpar();
});

test('caminho fora da pasta de dados é recusado; validade tem teto; aviso de vencimento', () => {
  const c = cenario();
  const p = c.r.cadastrarPessoa({ apelido: 'A', adulto: true });
  assert.throws(() => c.r.registrarArquivo(p, 'imagem', '../fora.jpg'), /fora da pasta/);
  assert.throws(() => c.r.registrarArquivo(p, 'imagem', join(tmpdir(), 'qualquer.jpg')), /fora da pasta/);
  assert.throws(() => c.r.conceder({ pessoaId: p, tipo: 'imagem', ...c.base, validadeDias: 5000 }), /validade/);
  assert.throws(() => c.r.conceder({ pessoaId: p, tipo: 'imagem', ...c.base, finalidade: ' ' }), /finalidade/);
  c.r.conceder({ pessoaId: p, tipo: 'imagem', ...c.base, validadeDias: 20 });
  assert.equal(c.r.aVencer(30).length, 1);
  assert.equal(c.r.aVencer(10).length, 0);
  c.limpar();
});
