import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { sha, type PedidoAuditoria } from '../src/auditor.ts';
import { avisoRosto, VER_MOVIMENTO, VER_QUADROS } from '../src/auditor-perguntas.ts';
import { doLugar, exigirSemRevisao, faltaNasLicoes, lerLicoes, LUGARES, novaAvaliacao, perguntasLicoes, revisoesAbertas, shaLicoes, tratar, type Licao } from '../src/licoes.ts';
import { custoOpiniao, exigirTeto } from '../scripts/olho-ouvido.ts';
import { alvosFilme, cabecasEm, conferirFilme, exigirRevisao, instrucoesFilme, laudoFilme, textoSom, type PedidoFilme } from '../src/revisao-filme.ts';

const licao = (x: Partial<Licao> = {}): Licao => ({ id: 'peso', revisada: '2026-01-10', origem: 'dono', erro: 'e', causa: 'c', regra: 'r', pergunta: 'cai no ritmo certo?', onde: ['filme'], ativa: true, ...x });
const filme = (arquivo = 'f.mp4'): PedidoFilme => ({ filme: 'F', arquivo, historia: 'h', largura: 100, altura: 200, fps: 24, planos: [{ id: '1', de: 0, ate: 2, acao: 'a', cabecas: [[[0, 10, 10, 20, 20], [1, 30, 10, 20, 20]]] }, { id: '2', de: 2, ate: 4, acao: 'b', semRosto: true }] });
const resposta = (x: object = {}) => ({ descricoes: alvosFilme(filme()).map((alvo) => ({ alvo, texto: 'v' })), achados: [], licoes: [{ id: 'peso', situacao: 'ok', vejo: 'plano 1' }], ...x });
const achado = { alvo: '1|2', porta: 'filme', categoria: 'luz', vejo: 'v', problema: 'p', gravidade: 'media', licao: 'peso', conserto: { tipo: 'pc', como: 'c' } };

test('as lições do projeto são válidas e chegam ao revisor em cada conferência', () => {
  const ls = lerLicoes();
  for (const l of LUGARES) { assert.ok(doLugar(ls, l).length, l); for (const x of doLugar(ls, l)) assert.ok(perguntasLicoes(ls, l).includes(x.pergunta)); }
  assert.ok(instrucoesFilme(filme(), ls).includes('velocidade-fisica'));
});

test('lição sem resposta, ou defeito sem achado, recusa a revisão; pergunta nova invalida a antiga', () => {
  const ls = [licao()];
  assert.deepEqual(faltaNasLicoes(ls, 'filme', undefined, []), ['lição peso sem resposta']);
  assert.match(faltaNasLicoes(ls, 'filme', [{ id: 'peso', situacao: 'defeito', vejo: 'x' }], [])[0]!, /sem achado/);
  assert.deepEqual(faltaNasLicoes(ls, 'roteiro', undefined, []), [], 'só pergunta onde foi mandada');
  assert.notEqual(shaLicoes(ls, ['filme']), shaLicoes([licao({ pergunta: 'outra' })], ['filme']));
});

test('avaliação baixa trava filme novo até virar lição nova, pergunta refeita ou motivo escrito', () => {
  assert.throws(() => novaAvaliacao([], { filme: 'F', quem: 'cliente', quando: '2026-02-01', nota: 2, comentario: ' ' }), /incomodou/);
  const a = novaAvaliacao([], { filme: 'F', quem: 'cliente', quando: '2026-02-01', nota: 2, comentario: 'parece falso' }), boa = novaAvaliacao([a], { filme: 'G', quem: 'cliente', quando: '2026-02-01', nota: 5, comentario: '' });
  assert.deepEqual(revisoesAbertas([a, boa]).map((x) => x.id), ['a1']);
  assert.throws(() => exigirSemRevisao([a]), /sem revisão/);
  const t = { licoes: ['peso'], quando: '2026-02-02' };
  assert.throws(() => tratar(a, t, [licao()]), /refaça a pergunta/, 'a pergunta antiga não pegou o erro');
  assert.doesNotThrow(() => exigirSemRevisao([tratar(a, t, [licao({ revisada: '2026-02-02' })])]));
  assert.throws(() => tratar(a, { semRegra: '', quem: 'dono', quando: 'x' }, []), /motivo/);
});

test('revisão do filme: exige todos os planos e cortes, trava no médio e confere arquivo e lições', () => {
  const dir = mkdtempSync(join(tmpdir(), 'filme-')), arq = join(dir, 'f.mp4'), laudo = join(dir, 'l.json'), ls = [licao()];
  try {
    writeFileSync(arq, 'video'); const p = filme(arq), d = { pedido: p, arquivoSha: sha('video'), licoes: ls, agora: 'hoje' };
    assert.throws(() => laudoFilme({ ...d, respostas: [resposta({ descricoes: [] })] }), /sem descrição: 1, 2, 1\|2/);
    assert.throws(() => laudoFilme({ ...d, respostas: [resposta({ licoes: [] })] }), /sem resposta/);
    const preso = laudoFilme({ ...d, respostas: [resposta({ achados: [achado] })] });
    writeFileSync(laudo, JSON.stringify(preso)); assert.throws(() => exigirRevisao(arq, laudo, ls), /travado/);
    writeFileSync(laudo, JSON.stringify(laudoFilme({ ...d, respostas: [resposta({ achados: [achado] })], baixas: [{ achado: 'filme/1|2/luz', quem: 'maestro', motivo: 'nuvem' }] })));
    assert.doesNotThrow(() => exigirRevisao(arq, laudo, ls));
    assert.throws(() => exigirRevisao(arq, laudo, [licao({ pergunta: 'nova' })]), /lição nova/);
    writeFileSync(arq, 'outro'); assert.throws(() => exigirRevisao(arq, laudo, ls), /mudou/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('cabeças: anda entre os pontos, some fora deles, e plano sem declaração é recusado', () => {
  const p = filme(), x = p.planos[0]!;
  assert.deepEqual(cabecasEm(x, 0.5, 24, 0), [[20, 10, 20, 20]]); assert.deepEqual(cabecasEm(x, 1, 24, 0), [[30, 10, 20, 20]]); assert.deepEqual(cabecasEm(x, 1.5, 24, 0), []);
  conferirFilme(p); delete p.planos[1]!.semRosto; assert.throws(() => conferirFilme(p), /cabeças/);
});

test('o revisor vê os rostos por padrão, e só vão cobertos a pedido; o som medido marca os cortes; segunda opinião respeita o teto', () => {
  const p = filme(), coberto = { ...filme(), cobrirRostos: true }, a = { cobrirRostos: true } as PedidoAuditoria;
  assert.match(instrucoesFilme(p, []), /rostos\.jpg/); assert.doesNotMatch(instrucoesFilme(p, []), /manchas cinzas/); assert.match(instrucoesFilme(coberto, []), /manchas cinzas/);
  assert.doesNotMatch(avisoRosto(VER_QUADROS, {} as PedidoAuditoria), /manchas cinzas/); for (const t of [VER_QUADROS, VER_MOVIMENTO]) assert.match(avisoRosto(t, a), /manchas cinzas/);
  assert.match(textoSom(Array(16).fill(-20), p), /2\.00 s: -20 \(corte para 2\)/);
  assert.equal(custoOpiniao(28.2), 0.06); assert.doesNotThrow(() => exigirTeto(0.94, 0.06, 1)); assert.throws(() => exigirTeto(0.95, 0.06, 1), /teto/);
});
