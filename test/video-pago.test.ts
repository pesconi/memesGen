import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { IMAGENS, MODELOS, PRODUCOES, custoEstimado, exigirVerba, exigirClipeAuditado, exigirVideoLiberado, gastoTotal, gerar, lerChave, tipoMidia, type Producao } from '../scripts/video-pago.ts';
import { alvos, AuditoriaPendente, fazerLaudo, sha, type Achado, type PedidoAuditoria } from '../src/auditor.ts';
import { lerLicoes } from '../src/licoes.ts';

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

test('a produção da prova tem livro e teto próprios, e só gera os clipes que o dono liberou', () => {
  assert.notEqual(PRODUCOES.prova.livro, PRODUCOES.qualidade.livro);
  assert.equal(PRODUCOES.prova.teto, 33.58); // 26,58 do filme mais os 7 US$ do conserto (2026-12-18)
  assert.equal(PRODUCOES.prova.tetoEtapa, 32.58);
  exigirVideoLiberado({ ...PRODUCOES.prova, video: ['14'] }, 'x/14.mp4');
  assert.throws(() => exigirVideoLiberado({ ...PRODUCOES.prova, video: ['14'] }, 'x/18.mp4'), /não liberado/);
  assert.throws(() => exigirVideoLiberado({ ...PRODUCOES.prova, video: [] }, 'x/14.mp4'), /não liberado/);
});

test('a verba para no limite da etapa e conta as chamadas em curso', () => {
  const d = mkdtempSync(join(tmpdir(), 'pago-'));
  const livro = join(d, 'g.jsonl');
  writeFileSync(livro, JSON.stringify({ usd: 3.9, cobrado: true }) + '\n');
  const p = { livro, teto: 21, tetoEtapa: 4, video: [] };
  assert.equal(exigirVerba(p, 0.08), 3.9);
  assert.throws(() => exigirVerba(p, 0.15), /recusado/);
  assert.throws(() => exigirVerba(p, 0.08, 0.08), /recusado/);
  assert.equal(exigirVerba({ ...p, tetoEtapa: undefined }, 5), 3.9);
  assert.throws(() => exigirVerba({ ...p, tetoEtapa: undefined }, 17.2), /recusado/);
});

test('imagem com referências manda todas na ordem; Kling 4 recebe o quadro final só quando há', () => {
  assert.deepEqual(IMAGENS.nano2.corpo('p', ['a', 'b']).image_urls, ['a', 'b']);
  assert.equal(IMAGENS.kontext.corpo('p', ['a']).image_url, 'a');
  const base = { img: 'i', prompt: 'p', seg: 3, audio: true };
  assert.equal(MODELOS.kling4.corpo({ ...base, fim: 'f' }).end_image_url, 'f');
  assert.equal('end_image_url' in MODELOS.kling4.corpo(base), false);
});

test('nenhum vídeo é pago sem auditoria, com defeito grave em aberto ou com quadro ou texto que o auditor não viu', async () => {
  const d = mkdtempSync(join(tmpdir(), 'pago-')), q = (n: string) => join(d, `${n}.png`);
  for (const n of ['a', 'b', 'fora']) writeFileSync(q(n), n);
  const pedido: PedidoAuditoria = {
    pedido: 'Teste', historia: 'Ana chega.', comum: '', pessoas: {}, alturaVideo: 1280,
    quadros: ['a', 'b'].map((id) => ({ id, arquivo: q(id), pessoas: [], pedido: id })),
    planos: [{ id: 'P', segundos: 5, acao: 'chega', movimento: 'Ana walks in.', quadros: ['a', 'b'], saida: 'fim' }],
  };
  const auditoria = { pedido: join(d, 'pedido.json'), laudo: join(d, 'laudo.json') };
  const gravarLaudo = (achados: Achado[]) => writeFileSync(auditoria.laudo, JSON.stringify(fazerLaudo({ licoes: lerLicoes(),
    pedido, agora: 'hoje', imagens: Object.fromEntries(pedido.quadros.map((x) => [x.id, sha(readFileSync(x.arquivo))])),
    medidas: pedido.quadros.map((x) => ({ quadro: x.id, alturaImagem: 1280, caixas: [] })),
    respostas: (['roteiro', 'quadros', 'movimento'] as const).map((parte) => ({ parte, descricoes: alvos(pedido)[parte].map((alvo) => ({ alvo, texto: 'visto' })), achados: parte === 'quadros' ? achados : [] })),
  })));
  writeFileSync(auditoria.pedido, JSON.stringify(pedido));
  // Teto zero: mesmo se a trava falhasse, a verba recusaria antes de qualquer envio
  const prod: Producao = { livro: join(d, 'g.jsonl'), teto: 0, video: true, auditoria };
  const pagar = (p: Producao, img = q('a'), prompt = 'Ana walks in. No text.', guia?: string) => gerar(p, 'kling4', img, join(d, 'x.mp4'), 5, prompt, true, guia, q('b'));

  await assert.rejects(pagar({ ...prod, auditoria: undefined }), AuditoriaPendente);
  await assert.rejects(pagar(prod), /sem laudo/);
  gravarLaudo([{ alvo: 'a', porta: 'storyboard', categoria: 'apoio', vejo: 'sem chão', problema: 'flutua', gravidade: 'grave', conserto: { tipo: 'pc', como: 'mover' } }]);
  await assert.rejects(pagar(prod), /porta storyboard fechada/);
  gravarLaudo([]);
  await assert.rejects(pagar(prod, q('fora')), /não passou pelo auditor/);
  await assert.rejects(pagar(prod, q('a'), 'Ana walks in. No text.', q('fora')), /não passou pelo auditor/);
  await assert.rejects(pagar(prod, q('a'), 'Ana flies away.'), /não é o auditado/);
  exigirClipeAuditado(prod, [q('a'), undefined, q('b')], 'Ana walks in. No text.');
  await assert.rejects(pagar(prod), /recusado: gasto/, 'auditado, só a verba segura');
  assert.equal(existsSync(prod.livro), false, 'nada foi enviado nem registrado');
});
