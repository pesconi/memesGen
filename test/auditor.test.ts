import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { lerTexto } from '../src/auditor.ts';
import { alvos, AuditoriaPendente, conferirPedido, deQuadrosJson, emendas, exigirAuditoria, fazerLaudo, juntar, lerResposta, lerRitmo, medir, pares, sha, textoLaudo, type Achado, type DadosLaudo, type Medida, type Parte, type PedidoAuditoria, type Resposta } from '../src/auditor.ts';
import { lerLicoes } from '../src/licoes.ts';
import { textoPedido } from '../src/auditor-perguntas.ts';

const pedido = (dir = 'x'): PedidoAuditoria => ({
  pedido: 'Teste', historia: 'Ana chega e dança.', comum: 'vertical', pessoas: { Ana: 'cabelo cacheado' }, alturaVideo: 1920,
  quadros: ['q1', 'q2', 'q3'].map((id) => ({ id, arquivo: join(dir, `${id}.png`), pessoas: id === 'q1' ? [] : ['Ana'], pedido: `pedido de ${id}` })),
  planos: [
    { id: 'A', segundos: 3, acao: 'abre', movimento: '', quadros: [], saida: 'clarão' },
    { id: 'B', segundos: 4, acao: 'chega', movimento: 'Ana walks in.', quadros: ['q1', 'q2'], saida: 'na batida' },
    { id: 'C', segundos: 5, acao: 'dança', movimento: 'Ana dances.', quadros: ['q3'], saida: 'fim' },
  ],
});
const achado = (x: Partial<Achado> = {}): Achado => ({ alvo: 'q2', porta: 'storyboard', categoria: 'apoio', vejo: 'sem chão', problema: 'flutua', gravidade: 'grave', conserto: { tipo: 'pc', como: 'mover' }, ...x });
const resposta = (parte: Parte, achados: Achado[] = [], p = pedido()): Resposta => ({ parte, descricoes: alvos(p)[parte].map((alvo) => ({ alvo, texto: 'visto' })), achados });
const medidas = (altura = 400): Medida[] => [{ quadro: 'q1', alturaImagem: 1920, caixas: [] }, ...['q2', 'q3'].map((quadro) => ({ quadro, alturaImagem: 1920, caixas: [[0, 0, altura, altura]] }))];
const dados = (x: Partial<DadosLaudo> = {}): DadosLaudo => ({ pedido: pedido(), imagens: {}, respostas: [resposta('roteiro'), resposta('quadros'), resposta('movimento')], medidas: medidas(), licoes: lerLicoes(), agora: 'hoje', ...x });

test('alvos: pares dentro do plano, emenda entre planos com imagem, nada com plano feito no PC', () => {
  assert.deepEqual(pares(pedido()).map((x) => x.alvo), ['B: q1>q2']);
  assert.deepEqual(emendas(pedido()), [{ alvo: 'B|C', de: 'q2', ate: 'q3' }]);
  const p = pedido(); p.planos[2]!.quadros = ['q2', 'q3'];
  assert.deepEqual(emendas(p), [], 'o mesmo quadro dos dois lados não tem emenda');
});

test('pedido com quadro inexistente, pessoa sem ficha ou quadro sem uso é recusado', () => {
  conferirPedido(pedido());
  const muda = (f: (p: PedidoAuditoria) => void) => { const p = pedido(); f(p); return () => conferirPedido(p); };
  assert.throws(muda((p) => p.planos[1]!.quadros.push('zz')), /zz não existe/);
  assert.throws(muda((p) => p.quadros[1]!.pessoas.push('Bia')), /Bia não existe/);
  assert.throws(muda((p) => { p.planos[2]!.quadros = []; }), /nenhum plano usa/);
});

test('resposta que pula um quadro ou inventa alvo não vale', () => {
  const p = pedido(), r = resposta('quadros', [achado()]);
  assert.equal(lerResposta(r, 'quadros', p).achados.length, 1);
  assert.throws(() => lerResposta({ ...r, descricoes: r.descricoes.slice(1) }, 'quadros', p), /sem descrição: q1/);
  assert.throws(() => lerResposta(resposta('quadros', [achado({ alvo: 'q9' })]), 'quadros', p), /q9 não existe/);
  assert.throws(() => lerResposta(resposta('quadros', [achado({ porta: 'leitura' })]), 'quadros', p), /porta leitura/);
  assert.throws(() => lerResposta(resposta('quadros', [achado({ gravidade: 'seria' as 'grave' })]), 'quadros', p), /gravidade/);
  assert.throws(() => lerResposta(null, 'quadros', p), /faltam/);
});

test('porta só abre auditada por inteiro e sem grave; baixa exige pessoa e motivo', () => {
  assert.equal(fazerLaudo(dados()).liberado, true);
  const semMovimento = fazerLaudo(dados({ respostas: [resposta('roteiro'), resposta('quadros')] }));
  assert.equal(semMovimento.portas.storyboard.aberta, false); assert.equal(semMovimento.portas.leitura.aberta, false); assert.equal(semMovimento.portas.roteiro.aberta, true);
  assert.equal(fazerLaudo(dados({ medidas: [] })).portas.leitura.aberta, false);
  const respostas = [resposta('roteiro'), resposta('quadros', [achado(), achado({ alvo: 'q3', gravidade: 'media' })]), resposta('movimento')], preso = fazerLaudo(dados({ respostas }));
  assert.equal(preso.liberado, false); assert.equal(preso.portas.storyboard.graves, 1);
  assert.match(textoLaudo(preso), /TRAVADO[\s\S]*\*\*q2\*\*/);
  const id = preso.achados[0]!.id;
  assert.throws(() => fazerLaudo(dados({ respostas, baixas: [{ achado: id, quem: 'dono', motivo: ' ' }] })), /sem quem ou motivo/);
  assert.throws(() => fazerLaudo(dados({ respostas, baixas: [{ achado: 'nada', quem: 'dono', motivo: 'x' }] })), /não existe/);
  const so = fazerLaudo(dados({ respostas, baixas: [{ achado: id, quem: 'dono', motivo: 'é reflexo' }] })), medio = preso.achados.find((x) => x.gravidade === 'media')!.id;
  assert.equal(so.liberado, false); assert.match(so.portas.storyboard.motivo!, /médio/, 'médio não passa calado');
  assert.throws(() => fazerLaudo(dados({ respostas, baixas: [{ achado: id, quem: 'maestro', motivo: 'x' }] })), /só uma pessoa/);
  assert.equal(fazerLaudo(dados({ respostas, baixas: [{ achado: id, quem: 'dono', motivo: 'é reflexo' }, { achado: medio, quem: 'maestro', motivo: 'sai na montagem' }] })).liberado, true);
});

test('rodadas somam: o mesmo defeito vira um, com a gravidade maior', () => {
  const j = juntar([achado({ gravidade: 'media', vejo: 'a' }), achado({ vejo: 'b' }), achado({ alvo: 'q3' })]);
  assert.equal(j.length, 2);
  assert.deepEqual([j[0]!.gravidade, j[0]!.vezes, j[0]!.vejo], ['grave', 2, 'b / a']);
});

test('rosto pequeno é medido, e pesa menos com a pessoa parada', () => {
  assert.deepEqual(medir(pedido(), medidas(400)), []);
  const deCostas = pedido(); for (const q of deCostas.quadros) q.costas = true;
  assert.deepEqual(medir(deCostas, medidas(60)), [], 'de costas não há rosto a medir');
  assert.deepEqual(medir(pedido(), medidas(200)).map((a) => [a.alvo, a.gravidade]), [['q2', 'media'], ['q3', 'media']]);
  const p = pedido(); p.planos[2]!.parado = true;
  assert.deepEqual(medir(p, medidas(150)).map((a) => a.gravidade), ['grave', 'media']);
  assert.deepEqual(medir(pedido(), [{ quadro: 'q2', alturaImagem: 1920, caixas: [[0, 0, 400, 400], [0, 0, 50, 50]] }]), [], 'caixa a mais do detector não conta');
});

test('trava do vídeo: recusa sem laudo, com grave, com imagem trocada, texto trocado e quadro de fora', () => {
  const dir = mkdtempSync(join(tmpdir(), 'auditor-'));
  try {
    const p = pedido(dir), arqP = join(dir, 'pedido.json'), arqL = join(dir, 'laudo.json'), q = (id: string) => join(dir, `${id}.png`);
    for (const x of p.quadros) writeFileSync(x.arquivo, x.id);
    const imagens = Object.fromEntries(p.quadros.map((x) => [x.id, sha(x.id)]));
    const grava = (x: Partial<DadosLaudo> = {}) => writeFileSync(arqL, JSON.stringify(fazerLaudo(dados({ pedido: p, imagens, ...x }))));
    const exige = (imgs = [q('q1'), q('q2')], prompt = 'Ana walks in. No text.') => exigirAuditoria(arqP, arqL, { imagens: imgs, prompt });
    writeFileSync(arqP, JSON.stringify(p));
    assert.throws(exige, AuditoriaPendente);
    grava(); assert.equal(exige().liberado, true);
    writeFileSync(q('fora'), 'outra'); assert.throws(() => exige([q('fora')]), /não passou pelo auditor/);
    assert.throws(() => exige(undefined, 'Ana flies.'), /não é o auditado/);
    grava({ respostas: [resposta('roteiro'), resposta('quadros', [achado()]), resposta('movimento')] });
    assert.throws(exige, /storyboard fechada/);
    const forjado = { ...fazerLaudo(dados({ pedido: p, imagens })), achados: juntar([achado()]) };
    writeFileSync(arqL, JSON.stringify(forjado)); assert.throws(exige, /fechada/, 'liberado escrito à mão não basta');
    grava({ licoes: [] }); assert.throws(exige, /lição nova/, 'laudo feito com perguntas antigas não vale');
    grava(); writeFileSync(q('q2'), 'nova versão'); assert.throws(exige, /q2 mudou/);
    writeFileSync(q('q2'), 'q2'); writeFileSync(arqP, JSON.stringify({ ...p, historia: 'outra' })); assert.throws(exige, /pedido mudou/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('quadros.json do cliente 1 vira pedido: cenário vazio, metades e plano do PC', () => {
  const p = deQuadrosJson({
    comum: 'c', pessoas: { P1: 'x' }, quadros: [{ id: 'B1', pessoas: ['P1'], prompt: 'corre' }, { id: 'H1', pessoas: ['P1'], prompt: 'a' }, { id: 'H2', pessoas: ['P1'], prompt: 'b', parado: true }],
    clipes: [{ id: 'A', de: 0, ate: 2.77, acao: 'luz', saida: 's', primeiro: null, ultimo: null, segundosPagos: 0 }, { id: 'B', de: 2.77, ate: 6, acao: 'corre', saida: 's', movimento: 'run', primeiro: 'B1', ultimo: 'cenario/rua.png', segundosPagos: 4 }, { id: 'H', de: 6, ate: 9, acao: 'pose', saida: 'fim', metades: [{ primeiro: 'H1', ultimo: 'H2', segundosPagos: 3 }] }],
  }, { pedido: 'p', historia: 'h', pasta: 'q', cenarios: 'c', alturaVideo: 1920, lugares: { rua: 'rua vazia' } });
  conferirPedido(p);
  assert.deepEqual(p.planos.map((x) => [x.id, x.segundos, x.quadros.join(), !!x.parado]), [['A', 2.77, '', false], ['B', 4, 'B1,rua', false], ['H1', 3, 'H1,H2', true]]);
  assert.deepEqual(p.quadros.at(-1), { id: 'rua', arquivo: 'c/rua.png', pessoas: [], pedido: 'rua vazia' });
  assert.match(textoPedido(p), /rua \(plano B; só cenário, ninguém\): rua vazia/);
});

test('texto que pede gota caindo trava antes do vídeo; pedra caindo e suor parado, não', () => {
  const com = (movimento: string) => { const p = pedido(); p.planos[0]!.movimento = movimento; return lerTexto(p).map((a) => a.gravidade); };
  assert.deepEqual(com('One drop of sweat falls from his forehead.'), ['grave']);
  assert.deepEqual(com('Sweat stays on his brow. The floating stones drop.'), []);
});

test('plano em corrente: o movimento declarado tem de ser o mesmo dos dois lados da emenda', () => {
  const r = { camera: 'avança', ar: 'vento médio', corpo: 'ofegante', soltos: 'pedras subindo' }, base = pedido().planos[0]!;
  const com = (corte: string, sai?: typeof r, entra?: typeof r) => lerRitmo({ ...pedido(), planos: [{ ...base, id: 'a', corte, sai }, { ...base, id: 'b', entra }] });
  assert.deepEqual(com('corte seco'), [], 'corte seco não exige');
  assert.deepEqual(com('corrente', r, { ...r }), []);
  assert.equal(com('corrente')[0]!.gravidade, 'grave');
  assert.match(com('corrente', r, { ...r, ar: 'parado' })[0]!.vejo, /: ar\.$/);
});
