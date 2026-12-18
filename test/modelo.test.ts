import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrirRegistro, Registro } from '../src/consentimento.ts';
import { linha } from '../src/montagem.ts';
import { cargas, conferirArquivos, conferirModelo, impressao, Modelos, pedidoDoModelo, resolverFilme, type ClipeComum, type Encomenda, type Modelo } from '../src/modelo.ts';
import { contaDoFilme, valores, type Carga } from '../src/orcamento.ts';
import { abrirPedidos, conferirDados, Pedidos } from '../src/pedido.ts';
import { PLANOS } from '../scripts/montagem-filme-v3.ts';

const natal = (): Modelo => JSON.parse(readFileSync(new URL('../dados/modelos/natal-prato.json', import.meta.url), 'utf8')) as Modelo;
const v = valores();
const CLIPES = ['susto', 'bilhete', 'pra-mim', 'sentar', 'delicia', 'confissao', 'convite', 'entram', 'ceia'];
const clipes = Object.fromEntries(CLIPES.map((c) => [c, `cenas/x/${c}.mp4`]));
const encomenda = (familia = 'Silva'): Encomenda => ({ titulo: 'Natal', uso: 'privado', idioma: 'pt', textos: { familia }, pessoas: { anfitriao: { adulto: true, arquivos: [] } } });

/** O filme de Natal com dois papéis (o convite só mostra a visita) e com o quadro de herói ligado. */
function comHeroi(): Modelo {
  const m = natal();
  m.papeis.visita = { papel: 'quem chega', visual: 'vestido verde' };
  m.heroi = { papeis: ['anfitriao', 'visita'], mostra: 'os dois ao lado da árvore' };
  (m.clipes.convite as { papeis: string[] }).papeis = ['visita'];
  return m;
}

function estudio(modelo: Modelo) {
  const raiz = mkdtempSync(join(tmpdir(), 'modelo-'));
  const relogio = () => new Date('2026-12-18T12:00:00Z');
  const registro = new Registro(abrirRegistro(':memory:'), raiz, relogio);
  const foto = (nome: string): number => {
    writeFileSync(join(raiz, `${nome}.jpg`), `foto falsa ${nome}`);
    const id = registro.cadastrarPessoa({ apelido: nome, adulto: true });
    const f = registro.registrarArquivo(id, 'imagem', `${nome}.jpg`);
    registro.conceder({ pessoaId: id, tipo: 'imagem', finalidade: 'filme', usos: ['privado'], versaoTermo: 't1', prova: 'teste', iaExterna: true });
    return f;
  };
  const db = abrirPedidos(':memory:');
  const p = new Pedidos(db, registro, relogio);
  const ms = new Modelos(db, p, relogio);
  ms.publicar(modelo, 'estúdio');
  const abrir = (): { id: number; fotos: Record<string, number> } => {
    const papeis = Object.keys(ms.atual(modelo.id).modelo.papeis);
    const fotos = Object.fromEntries(papeis.map((k) => [k, foto(`${k}-${Math.random()}`)]));
    const id = ms.criarPedido(modelo.id, { ...encomenda(), pessoas: Object.fromEntries(papeis.map((k) => [k, { adulto: true, arquivos: [fotos[k]!] }])) }, v, 'cliente');
    p.livro.definirTeto(id, 60, 'estúdio', 'filme pago');
    return { id, fotos };
  };
  const ultima = (id: number, chave: string): number => p.peca(id, chave).versoes.at(-1)!.id;
  const fazer = (id: number, chaves: string[]): void => {
    for (const c of chaves) {
      const x = ultima(id, c);
      p.iniciar(x); p.concluir(x, `cenas/pedido-${id}/${c.replace(':', '-')}-${x}.mp4`); p.conferir(x, true, 'estúdio'); p.aprovar(x, 'cliente');
    }
  };
  /** Tudo o que falta, na ordem em que as peças foram criadas. */
  const terminar = (id: number): void => fazer(id, p.ver(id).filter((x) => x.estado !== 'aprovada').map((x) => x.chave));
  return { raiz, db, p, ms, foto, abrir, ultima, fazer, terminar, limpar: () => rmSync(raiz, { recursive: true, force: true }) };
}

test('o modelo de Natal descreve o filme entregue: mesmos planos, cortes e duração', () => {
  const m = natal();
  conferirModelo(m);
  const r = resolverFilme(m, { idioma: 'pt', textos: { familia: 'Silva' }, clipes }, 'C:/raiz');
  assert.deepEqual(r.planos.map((p) => [p.id, p.em, p.n]), linha(PLANOS).map(({ p, em, n }) => [p.id, em, n]));
  assert.equal(r.total, 40);
  assert.equal(r.cartao.toFixed(2), '36.56');
  assert.deepEqual(r.fechos[0]!.linhas.map((l) => l.texto), ['Feliz Natal e', 'muitas felicidades!', 'Família Silva']);
  assert.equal(r.fechos[1]!.linhas[0]!.texto, 'Feito com IA');
  // A música chega ao cartão no acorde, e os trechos cobrem o filme inteiro.
  const fim = r.musica.trechos.at(-1)!;
  assert.ok(Math.abs(fim.de + (r.cartao + 0.4 - fim.em) - 28.2) < 1e-9);
  assert.ok(fim.em + fim.dur >= r.cartao);
});

test('outro nome no cartão muda só o cartão', () => {
  const filme = (familia: string) => resolverFilme(natal(), { idioma: 'pt', textos: { familia }, clipes }, 'C:/raiz');
  const a = filme('Silva'), b = filme('Andrade Vasconcelos Sá');
  assert.deepEqual({ ...a, fechos: [] }, { ...b, fechos: [] });
  assert.deepEqual(a.fechos[1], b.fechos[1]);
  assert.equal(a.fechos[0]!.linhas[2]!.tamanho, 46);
  assert.ok(b.fechos[0]!.linhas[2]!.tamanho < 46, 'nome comprido diminui para caber');
});

test('texto do cliente é conferido, e caminho não sai da pasta', () => {
  const m = natal();
  const filme = (familia: string, cs: Record<string, string> = clipes) => () => resolverFilme(m, { idioma: 'pt', textos: { familia }, clipes: cs }, 'C:/raiz');
  for (const ruim of ['', ' Silva', 'Silva\nOutra', "{familia}", '%{pts}', 'a:b', 'x'.repeat(25), 'Silva\u202e']) assert.throws(filme(ruim), /familia:/, JSON.stringify(ruim));
  for (const bom of ['D’Ávila', "O'Neil", 'Souza & Lima', 'Müller-Łuk', 'Silva e Cia.']) assert.doesNotThrow(filme(bom));
  assert.throws(filme('Silva', { ...clipes, susto: '../fora.mp4' }), /fora do projeto/);
  assert.throws(filme('Silva', { ...clipes, entrada: 'cenas/x.mp4' }), /não é clipe do cliente/);
  assert.throws(filme('Silva', {}), /faltam clipes do cliente: susto/);
  assert.throws(() => resolverFilme(m, { idioma: 'pt', textos: { familia: 'Silva', outro: 'x' }, clipes }, 'C:/raiz'), /o modelo pede/);
  assert.throws(() => resolverFilme(m, { idioma: 'en', textos: { familia: 'Silva' }, clipes }, 'C:/raiz'), /ainda não existe em en/);
});

test('modelo errado é recusado antes de publicar', () => {
  const com = (f: (m: Modelo) => void) => () => { const m = natal(); f(m); conferirModelo(m); };
  assert.throws(com((m) => { m.montagem.planos[1]!.clipe = 'nada'; }), /clipe nada/);
  assert.throws(com((m) => { m.montagem.planos[0]!.filtro = 'nada'; }), /filtro nada/);
  assert.throws(com((m) => { m.montagem.sons[0]!.em = { plano: 'nada' }; }), /plano nada/);
  assert.throws(com((m) => { m.montagem.cartao.texto.pt = 'Olá {nome}'; }), /\{nome\}/);
  assert.throws(com((m) => { m.montagem.aviso.texto.pt = ''; }), /aviso de IA/);
  assert.throws(com((m) => { m.idiomas.push('en'); }), /en|idioma/);
  assert.throws(com((m) => { m.arquivos = {}; }), /impressão digital/);
  assert.throws(com((m) => { (m.clipes.susto as { papeis: string[] }).papeis = ['ninguem']; }), /papel ninguem/);
  assert.throws(com((m) => { (m.clipes.entrada as object as { papeis: string[] }).papeis = ['anfitriao']; }), /não pode ser do pedido/);
  assert.throws(com((m) => { m.montagem.musica.emendas = []; }), /música/);
});

test('pedido nasce com os planos comuns prontos, sem custo, e só os do cliente por fazer', () => {
  const m = natal(), d = pedidoDoModelo(m, encomenda(), v, 'cliente');
  conferirDados(d);
  const comuns = d.pecas.filter((p) => p.comum);
  assert.deepEqual(comuns.map((p) => p.chave), ['tomada:entrada', 'tomada:flagrante']);
  assert.ok(comuns.every((p) => p.custoUsd === 0 && p.pronta?.por === 'estúdio' && !p.depende));
  assert.equal(d.pecas.some((p) => p.tipo === 'heroi'), false, 'o herói é opcional');
  const { cliente } = cargas(m, v);
  const soma = d.pecas.reduce((s, p) => s + p.custoUsd, 0);
  assert.ok(Math.abs(soma - cliente.videoUsd - cliente.imagensUsd) < 1e-9, 'o pedido custa só a camada do cliente');
  // As portas do pedido não deixam passar peça pronta com custo, com pessoa ou sem dono.
  const ruim = (f: (p: (typeof d.pecas)[number]) => void) => () => { const x = structuredClone(d); f(x.pecas.find((p) => p.comum)!); conferirDados(x); };
  assert.throws(ruim((p) => { p.custoUsd = 1; }), /não tem custo/);
  assert.throws(ruim((p) => { p.depende = [{ de: 'pessoa:anfitriao' }]; }), /sem depender do pedido/);
  assert.throws(ruim((p) => { p.comum = false; }), /só o estúdio/);
});

test('trocar uma foto refaz só o que depende dela', () => {
  const e = estudio(comHeroi());
  const { id } = e.abrir();
  e.terminar(id);
  const { conteudo } = e.p.peca(id, 'pessoa:visita').vigente!;
  const troca = { chave: 'pessoa:visita', conteudo: { ...conteudo, arquivos: [e.foto('nova')] } };
  const efeito = e.p.prever(id, [troca]);
  assert.deepEqual(efeito.refazer, ['heroi', 'quadro:convite-1', 'quadro:convite-2', 'tomada:convite', 'montagem']);
  const [nova] = e.p.propor(id, [troca], efeito.assinatura, 'cliente');
  e.p.iniciar(nova!); e.p.concluir(nova!, 'ok'); e.p.conferir(nova!, true, 'estúdio');
  e.p.aprovar(nova!, 'cliente');
  assert.equal(e.p.peca(id, 'tomada:susto').estado, 'aprovada');
  assert.equal(e.p.peca(id, 'tomada:entrada').estado, 'aprovada');
  e.limpar();
});

test('trocar o nome refaz só a montagem', () => {
  const e = estudio(natal());
  const { id } = e.abrir();
  e.terminar(id);
  assert.deepEqual(e.p.prever(id, [e.ms.mudancaDeTextos(id, { familia: 'Souza' })]).refazer, ['montagem']);
  assert.throws(() => e.ms.mudancaDeTextos(id, { familia: 'a\nb' }), /familia/);
  assert.equal(e.ms.paraMontar(id, e.raiz).filme.fechos[0]!.linhas[2]!.texto, 'Família Silva');
  e.limpar();
});

test('trocar um plano comum vale para pedidos novos, nunca para um já entregue', () => {
  const e = estudio(natal());
  const { id: entregue } = e.abrir();
  e.terminar(entregue);
  const antes = { pecas: e.p.ver(entregue), filme: e.ms.paraMontar(entregue, e.raiz).filme };

  const m2 = natal(), novo = 'cenas/natal/entrada-2.mp4';
  (m2.clipes.entrada as ClipeComum).arquivo = novo;
  m2.arquivos[novo] = 'a'.repeat(64);
  assert.equal(e.ms.publicar(m2, 'estúdio').numero, 2);

  assert.deepEqual(e.p.ver(entregue), antes.pecas);
  assert.deepEqual(e.ms.paraMontar(entregue, e.raiz).filme, antes.filme);
  assert.equal(e.ms.doPedido(entregue).numero, 1);
  const { id: outro } = e.abrir();
  assert.equal(e.p.peca(outro, 'tomada:entrada').vigente!.resultado, novo);

  // Nem por dentro do pedido, nem direto no banco.
  assert.throws(() => e.p.prever(outro, [{ chave: 'tomada:entrada' }]), /é do estúdio/);
  assert.throws(() => e.db.exec("UPDATE modelo_versoes SET dados = '{}'"), /não pode ser alterada/);
  assert.throws(() => e.db.exec('DELETE FROM modelo_versoes'), /não pode ser apagada/);
  assert.throws(() => e.db.exec(`UPDATE pedidos SET modelo_versao_id = 2 WHERE id = ${entregue}`), /fica na versão/);
  e.limpar();
});

test('herói ligado é a primeira aprovação: nenhum quadro do cliente começa antes', () => {
  const e = estudio(comHeroi());
  const { id, fotos } = e.abrir();
  assert.throws(() => e.p.iniciar(e.ultima(id, 'quadro:susto-1')), /falta aprovar heroi/);
  assert.deepEqual(e.p.iniciar(e.ultima(id, 'heroi')).fotos.sort(), Object.values(fotos).sort());
  const h = e.ultima(id, 'heroi');
  e.p.concluir(h, 'heroi.png'); e.p.conferir(h, true, 'estúdio'); e.p.aprovar(h, 'cliente');
  assert.deepEqual(e.p.iniciar(e.ultima(id, 'quadro:susto-1')).fotos, [fotos.anfitriao], 'cada quadro leva só as fotos de quem está nele');
  assert.deepEqual(e.p.prever(id, [{ chave: 'heroi', opcoes: 3 }]).refazer, [], 'outro herói não refaz os quadros');
  e.limpar();
});

test('arquivo do estúdio trocado no disco é recusado', async () => {
  const raiz = mkdtempSync(join(tmpdir(), 'selo-')), m = natal();
  (m.clipes.entrada as ClipeComum).arquivo = 'a.mp4';
  (m.clipes.flagrante as ClipeComum).arquivo = 'b.mp4';
  m.montagem.musica.arquivo = 'c.flac';
  m.arquivos = {};
  for (const a of ['a.mp4', 'b.mp4', 'c.flac']) { writeFileSync(join(raiz, a), a); m.arquivos[a] = await impressao(join(raiz, a)); }
  await conferirArquivos(m, raiz);
  writeFileSync(join(raiz, 'b.mp4'), 'outro');
  await assert.rejects(conferirArquivos(m, raiz), /b\.mp4 mudou depois de publicado/);
  rmSync(raiz, { recursive: true, force: true });
});

test('conta: modelo uma vez, cliente a cada venda, auditor à parte (conceitos-piloto.md, seção 3)', () => {
  const pilotos = JSON.parse(readFileSync(new URL('../dados/exemplos/conta-piloto.json', import.meta.url), 'utf8')) as Record<string, { estudio: Carga; cliente: Carga }>;
  const c2 = (x: number): number => Math.round(x * 100) / 100;
  const a = contaDoFilme(pilotos.A!, v), b = contaDoFilme(pilotos.B!, v);
  const perto = (x: number, y: number): void => assert.ok(Math.abs(x - y) <= 0.011, `${c2(x)} ≠ ${y}`);
  perto(a.estudio.esperadoUsd, 15.38); perto(a.cliente.esperadoUsd, 6.60); perto(a.cliente.primeiraUsd, 4.56); perto(a.medioUsd(10), 8.14);
  perto(b.estudio.esperadoUsd, 13.64); perto(b.cliente.esperadoUsd, 5.06); perto(b.cliente.primeiraUsd, 3.54); perto(b.medioUsd(10), 6.43);
  assert.equal(c2(a.cliente.auditorUsd), 0.72);
  // O auditor não entra em nenhuma soma.
  const semAuditor = contaDoFilme(pilotos.A!, { ...v, auditorUsdPorQuadro: 0 });
  assert.equal(semAuditor.cliente.esperadoUsd, a.cliente.esperadoUsd);
  assert.equal(semAuditor.medioUsd(10), a.medioUsd(10));
  assert.throws(() => a.medioUsd(0), /venda/);
});
