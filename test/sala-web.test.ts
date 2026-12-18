import { test } from 'node:test';
import assert from 'node:assert/strict';
import { request } from 'node:http';
import { ouvir, servidorCliente, servidorPainel } from '../src/sala-web.ts';
import { encenar } from '../src/sala-demo.ts';
import { estudio, jpeg, TEXTOS } from './sala-ajuda.ts';

type Resposta = { status: number; corpo: Buffer; cab: Record<string, string | string[] | undefined>; json: () => Record<string, unknown> };
/** Pedido cru: o `fetch` não deixa forjar Host nem Origin. */
function pedir(porta: number, caminho: string, o: { corpo?: unknown; bruto?: Buffer; tipo?: string; cab?: Record<string, string>; metodo?: string } = {}): Promise<Resposta> {
  const dados = o.bruto ?? (o.corpo === undefined ? undefined : Buffer.from(JSON.stringify(o.corpo)));
  return new Promise((ok, erro) => {
    const r = request({ host: '127.0.0.1', port: porta, path: caminho, method: o.metodo ?? (dados ? 'POST' : 'GET'), headers: { ...(dados && { 'content-type': o.tipo ?? 'application/json' }), ...o.cab } }, (res) => {
      const ps: Buffer[] = [];
      res.on('data', (b: Buffer) => ps.push(b));
      res.on('end', () => { const corpo = Buffer.concat(ps); ok({ status: res.statusCode!, corpo, cab: res.headers, json: () => JSON.parse(corpo.toString('utf8')) as Record<string, unknown> }); });
    });
    r.on('error', erro);
    r.end(dados);
  });
}
const com = (f: (x: ReturnType<typeof estudio> & { cliente: number; painel: number }) => Promise<void>) => async () => {
  const e = estudio(), c = servidorCliente(e.salas), p = servidorPainel(e.salas, { enderecoCliente: () => 'http://127.0.0.1:1', encenacao: true });
  try { await f({ ...e, cliente: await ouvir(c, 0), painel: await ouvir(p, 0) }); } finally { for (const s of [c, p]) { s.close(); s.closeAllConnections(); } e.fim(); }
};

test('pela página: história, autorização, fotos e fechamento', com(async ({ cliente, salas, abrir }) => {
  const { codigo, salaId } = abrir(), s = `/s/${codigo}`;
  const pagina = await pedir(cliente, s);
  assert.equal(pagina.status, 200);
  assert.match(String(pagina.cab['content-security-policy']), /default-src 'none'.*frame-ancestors 'none'/);
  assert.equal(pagina.cab['referrer-policy'], 'no-referrer');
  assert.equal(pagina.cab['cache-control'], 'private, no-store');
  assert.equal((await pedir(cliente, `${s}/historia`, { corpo: { textos: { ...TEXTOS, familia: '<script>' } } })).json().erro, 'texto_invalido');
  assert.equal((await pedir(cliente, `${s}/historia`, { corpo: { textos: TEXTOS } })).status, 200);
  assert.equal((await pedir(cliente, `${s}/pessoas/guia/fotos`, { bruto: jpeg(), tipo: 'image/jpeg' })).json().erro, 'falta_autorizacao');
  for (const papel of ['guia', 'companhia']) {
    assert.equal((await pedir(cliente, `${s}/pessoas/${papel}/autorizar`, { corpo: { apelido: 'Nina', adulto: true, aceitou: true } })).status, 200);
    assert.equal((await pedir(cliente, `${s}/pessoas/${papel}/fotos`, { bruto: jpeg(), tipo: 'image/jpeg' })).status, 201);
  }
  assert.equal((await pedir(cliente, `${s}/pessoas/guia/fotos`, { bruto: jpeg(), tipo: 'image/png' })).json().erro, 'foto_tipo');
  assert.equal((await pedir(cliente, `${s}/pessoas/guia/fotos`, { bruto: Buffer.from('<svg onload=alert(1)>'.padEnd(300)), tipo: 'image/jpeg' })).json().erro, 'foto_tipo');
  assert.equal((await pedir(cliente, `${s}/pessoas/guia/fotos`, { bruto: Buffer.alloc(12_000_001), tipo: 'image/jpeg' }).catch(() => ({ status: 413 }))).status, 413);
  assert.equal((await pedir(cliente, `${s}/pessoas/fechar`, { corpo: {} })).status, 200);
  assert.equal(salas.etapas(salaId)[2]!.estado, 'atual');
}));

test('um pedido nunca enxerga nem mexe no outro', com(async ({ cliente, salas, abrir, preencher, ate }) => {
  const a = abrir(), b = abrir();
  preencher(a.salaId); preencher(b.salaId);
  ate(a.salaId, 'heroi:cliente'); ate(b.salaId, 'heroi:cliente');
  const ca = salas.verCliente(a.salaId), cb = salas.verCliente(b.salaId), versaoB = cb.heroi!.opcoes[0]!.versao, fotoB = cb.pessoas[0]!.fotos[0]!;
  const s = `/s/${a.codigo}`;
  assert.equal((await pedir(cliente, `${s}/arquivo/${ca.heroi!.opcoes[0]!.versao}`)).status, 200);
  assert.equal((await pedir(cliente, `${s}/foto/${ca.pessoas[0]!.fotos[0]}`)).status, 200);
  for (const [caminho, corpo] of [[`arquivo/${versaoB}`], [`foto/${fotoB}`], [`fotos/${fotoB}/tirar`, {}], ['aprovar', { versoes: [versaoB] }], ['aprovar', { versoes: [ca.heroi!.opcoes[0]!.versao, versaoB] }]] as [string, object?][]) {
    const r = await pedir(cliente, `${s}/${caminho}`, corpo ? { corpo } : {});
    assert.ok([404, 409].includes(r.status), `${caminho}: ${r.status}`);
  }
  assert.equal(salas.etapas(b.salaId)[2]!.estado, 'atual', 'o herói do outro pedido continua por aprovar');
  assert.equal(salas.etapas(a.salaId)[2]!.estado, 'atual', 'a lista com uma versão alheia não aprova nem a própria');
  assert.equal((await pedir(cliente, `/s/${b.codigo}/foto/${fotoB}`)).status, 200);
}));

test('a página do cliente não recebe nada de dentro do estúdio', com(async ({ cliente, abrir, preencher, ate }) => {
  const { codigo, salaId } = abrir();
  preencher(salaId);
  ate(salaId, 'pronto');
  const texto = (await pedir(cliente, `/s/${codigo}/estado`)).corpo.toString('utf8');
  for (const p of ['usd', 'teto', 'custo', 'laudo', 'saida/', 'pedidos/', 'Filomena', 'estúdio', 'saldo', 'motivo', 'sha']) assert.ok(!texto.toLowerCase().includes(p.toLowerCase()), `vazou "${p}"`);
}));

test('link errado, vencido ou cancelado dá a mesma resposta, e quem insiste é freado', com(async ({ cliente, salas, abrir, avancar }) => {
  const a = abrir(), b = abrir(), c = abrir();
  salas.links.cancelar(a.salaId);
  const respostas = [await pedir(cliente, `/s/${a.codigo}`), await pedir(cliente, `/s/${'x'.repeat(43)}`)];
  avancar(31);
  respostas.push(await pedir(cliente, `/s/${b.codigo}`));
  for (const r of respostas) { assert.equal(r.status, 404); assert.deepEqual(r.corpo, respostas[0]!.corpo); }
  assert.equal((await pedir(cliente, `/s/${b.codigo}/estado`)).json().erro, 'link');
  let ultimo = 0;
  for (let i = 0; i < 40; i++) ultimo = (await pedir(cliente, `/s/${String(i).padStart(43, 'y')}/estado`)).status;
  assert.equal(ultimo, 429);
  const vivo = salas.novoLink(c.salaId);
  assert.equal((await pedir(cliente, `/s/${vivo.codigo}/estado`)).status, 200, 'o código certo passa mesmo assim');
}));

test('caminhos estranhos não saem da pasta', com(async ({ cliente, painel, abrir }) => {
  const { codigo } = abrir();
  for (const c of ['/pagina/painel.js', '/pagina/..%2f..%2fpackage.json', '/pagina/../../package.json', '/', '/pedidos', `/s/${codigo}/cena/..%2fapresentacao.json`, `/s/${codigo}/cena/__proto__`, `/s/${codigo}/foto/1e0`, `/s/${codigo}/arquivo/-1`, `/s/${codigo}/baixar`]) {
    const r = await pedir(cliente, c);
    assert.equal(r.status, 404, c);
  }
  assert.equal((await pedir(painel, '/pagina/..%2f..%2fpackage.json')).status, 404);
  assert.equal((await pedir(cliente, `/s/${codigo}/cena/mar`)).cab['content-type'], 'image/jpeg');
  assert.equal((await pedir(cliente, `/s/${codigo}/historia`, { bruto: Buffer.from('textos=1'), tipo: 'application/x-www-form-urlencoded' })).status, 415);
  assert.equal((await pedir(cliente, `/s/${codigo}/historia`, { bruto: Buffer.from('[1]') })).status, 400);
  assert.equal((await pedir(cliente, `/s/${codigo}/estado`, { metodo: 'DELETE' })).status, 405);
}));

test('o filme toca em trechos e só se baixa depois da entrega', com(async ({ cliente, salas, abrir, preencher, ate }) => {
  const { codigo, salaId } = abrir(), s = `/s/${codigo}`;
  preencher(salaId);
  ate(salaId, 'filme:cliente');
  const { versao } = salas.verCliente(salaId).filme!.opcoes[0]!;
  const trecho = await pedir(cliente, `${s}/arquivo/${versao}`, { cab: { range: 'bytes=4-7' } });
  assert.deepEqual([trecho.status, trecho.corpo.toString()], [206, 'ftyp']);
  assert.equal((await pedir(cliente, `${s}/arquivo/${versao}`, { cab: { range: 'bytes=999999-' } })).status, 416);
  assert.equal((await pedir(cliente, `${s}/baixar`)).status, 404);
  ate(salaId, 'pronto');
  assert.match(String((await pedir(cliente, `${s}/baixar`)).cab['content-disposition']), /filme\.mp4/);
}));

test('o cliente pode apagar tudo na hora', com(async ({ cliente, salas, abrir, preencher }) => {
  const { codigo, salaId } = abrir();
  preencher(salaId);
  assert.equal((await pedir(cliente, `/s/${codigo}/apagar`, { corpo: {} })).status, 404);
  assert.deepEqual((await pedir(cliente, `/s/${codigo}/apagar`, { corpo: { confirmo: true } })).json(), { apagado: true });
  assert.equal((await pedir(cliente, `/s/${codigo}`)).status, 404);
  assert.equal(salas.listar().length, 0);
}));

test('painel: só deste PC, só da própria página, com nome de quem abre cada porta', com(async ({ painel, cliente, salas, abrir, preencher }) => {
  const { salaId } = abrir();
  preencher(salaId);
  assert.equal((await pedir(painel, '/pedidos', { cab: { host: 'mal.example' } })).status, 403);
  assert.equal((await pedir(painel, '/pedidos', { cab: { origin: 'http://mal.example' } })).status, 403);
  assert.equal((await pedir(painel, '/pedidos', { cab: { origin: `http://127.0.0.1:${cliente}` } })).status, 403);
  assert.equal((await pedir(painel, '/pedidos', { cab: { host: `127.0.0.1:${painel}`, origin: `http://127.0.0.1:${painel}` } })).status, 200);
  assert.equal((await pedir(painel, `/pedidos/${salaId}/registrar`, { corpo: { chave: 'heroi' } })).json().erro, 'quem');
  assert.equal((await pedir(painel, `/pedidos/${salaId}/registrar`, { corpo: { chave: 'heroi', quem: 'Ana' } })).status, 200);
  const novo = await pedir(painel, '/pedidos', { corpo: { modelo: 'farol', titulo: 'Outro', idioma: 'en', uso: 'privado', tetoUsd: 5, dias: 7 } });
  assert.match(String(novo.json().link), /\/s\/[\w-]{43}$/);
  assert.equal((await pedir(painel, '/pedidos', { corpo: { modelo: 'farol', titulo: 'Outro', idioma: 'en', uso: 'privado', tetoUsd: -5, dias: 7 } })).status, 400);
  assert.equal((await pedir(painel, `/pedidos/${salaId}/encenar`, { corpo: { quem: 'Ana' } })).status, 200);
  assert.equal(salas.etapas(salaId)[2]!.vez, 'cliente');
  assert.equal(encenar(salas, salaId), 0);
}));
