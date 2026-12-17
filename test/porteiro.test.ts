import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBanco } from '../src/db.ts';
import { Fila, type Cena } from '../src/fila.ts';
import { HttpComfy, type ComfyClient } from '../src/comfy.ts';
import { Trabalhador } from '../src/trabalhador.ts';
import { autorizar, fimDaJanela, Porteiro, type ConfigPorteiro } from '../src/porteiro.ts';
import { ConexaoPg, consultaDeLeitura, lerUrlPg } from '../src/pg.ts';
import { dentroDaJanela, FormatoMudou, FORMATO, montarSinais, SQL, YoutubeGenPg, type FonteYoutubeGen, type SinaisYt } from '../src/youtubegen.ts';
import { PgSimulado } from './pg-simulado.ts';
import { ComfySimulado } from './comfy-simulado.ts';
import { RAPIDO, cenasFalsas, esperar } from './ajuda.ts';

const GB = 1024 ** 3;

/** youtubeGen de mentira: sinais que o teste muda à vontade, ou banco fora do ar. */
class FonteFalsa implements FonteYoutubeGen {
  s: SinaisYt = livre();
  erro: Error | null = null;
  leituras = 0;
  async ler(): Promise<SinaisYt> { this.leituras++; if (this.erro) throw this.erro; return structuredClone(this.s); }
  fechar(): void {}
}
const livre = (): SinaisYt => ({ travas: 0, trabalhando: [], querendo: [], esquecidas: [], minRamGB: 7, janela: { inicio: 0, fim: 7 } });

function comfyFalso(o: { ram?: number; vram?: number; fila?: number; cai?: boolean } = {}): ComfyClient {
  return {
    estado: async () => { if (o.cai) throw new Error('fora'); return { ramLivreGB: o.ram ?? 20, vramLivreGB: o.vram ?? 23.9 }; },
    fila: async () => ({ rodando: o.fila ?? 0, pendente: 0 }),
    enviar: async (_w: object, id: string) => id, consultar: async () => ({ situacao: 'pendente' as const }),
    interromper: async () => {}, liberar: async () => {}, portaAberta: async () => true,
  } as ComfyClient;
}

/** Fila em memória com um pedido de 1 cena, porteiro com relógio controlado. */
function montar(config: Partial<ConfigPorteiro> = {}, horaInicial = 14) {
  const fila = new Fila(abrirBanco(':memory:'));
  const id = fila.criarPedido('teste', cenasFalsas(1), { versaoRoteiro: 'v1' });
  fila.enviar(id);
  const fonte = new FonteFalsa();
  const relogio = { t: new Date(2026, 11, 17, horaInicial, 0, 0) };
  const p = new Porteiro(fila, fonte, { agora: () => relogio.t, ...config });
  const cena = fila.proximaCena() as Cena;
  const andar = (s: number) => { relogio.t = new Date(relogio.t.getTime() + s * 1000); };
  /** Observa o youtubeGen livre a cada 30 s por `min` minutos. */
  const aquecer = async (comfy: ComfyClient, min = 10) => { for (let i = 0; i < min * 2; i++) { await p.perguntar(comfy, cena); andar(30); } };
  return { fila, id, fonte, relogio, p, cena, andar, aquecer };
}
const historico = (f: Fila, evento: string) => (f.db.prepare('SELECT detalhe FROM historico WHERE evento = ?').all(evento) as { detalhe: string }[]).map((r) => r.detalhe);

test('seis "sim": autorizado, youtubeGen livre há 10 min, memória e ComfyUI ok', async () => {
  const m = montar();
  autorizar(m.fila, m.id);
  const comfy = comfyFalso();
  await m.aquecer(comfy);
  assert.deepEqual(await m.p.perguntar(comfy, m.cena), { ok: true });
});

test('não 1 — pessoas: foto sem autorização válida bloqueia, mesmo autorizado', async () => {
  const m = montar({ pessoas: () => ({ ok: false, motivo: 'a foto de Ana não tem autorização válida' }) });
  autorizar(m.fila, m.id);
  const r = await m.p.perguntar(comfyFalso(), m.cena);
  assert.equal(r.motivo, 'a foto de Ana não tem autorização válida');
});

test('não 2 — permissão: sem autorização, ou roteiro mudou depois dela', async () => {
  const m = montar();
  const comfy = comfyFalso();
  assert.match((await m.p.perguntar(comfy, m.cena)).motivo!, /não foi autorizado/);
  autorizar(m.fila, m.id);
  await m.aquecer(comfy);
  assert.equal((await m.p.perguntar(comfy, m.cena)).ok, true);
  m.fila.db.prepare("UPDATE pedidos SET versao_roteiro = 'v2' WHERE id = ?").run(m.id);
  assert.match((await m.p.perguntar(comfy, m.cena)).motivo!, /nesta versão do roteiro/);
  assert.equal(historico(m.fila, 'pedido_autorizado').length, 1);
});

test('não 3 — youtubeGen: trava, render, render na fila e Short escolhido; depois espera 10 min seguidos', async () => {
  const m = montar();
  autorizar(m.fila, m.id);
  const comfy = comfyFalso();
  m.fonte.s = { ...livre(), travas: 1 };
  assert.match((await m.p.perguntar(comfy, m.cena)).motivo!, /youtubeGen está com 1 trava/);
  m.fonte.s = { ...livre(), trabalhando: [{ tipo: 'cena 1', id: '7', estado: 'rendering', idadeS: 5 }] };
  assert.match((await m.p.perguntar(comfy, m.cena)).motivo!, /está renderizando \(cena 1\)/);
  m.fonte.s = { ...livre(), querendo: [{ tipo: 'exportação', id: '3', estado: 'queued', idadeS: 5 }] };
  assert.match((await m.p.perguntar(comfy, m.cena)).motivo!, /render esperando a vez \(exportação\)/);
  m.fonte.s = { ...livre(), querendo: [{ tipo: 'Short escolhido sem render', id: '1#2', estado: 'esperando', idadeS: 0 }] };
  assert.match((await m.p.perguntar(comfy, m.cena)).motivo!, /Short escolhido/);
  m.fonte.s = livre();
  await m.aquecer(comfy, 9);
  assert.match((await m.p.perguntar(comfy, m.cena)).motivo!, /10 minutos seguidos \(faltam 1 min\)/);
  m.andar(60);
  assert.equal((await m.p.perguntar(comfy, m.cena)).ok, true);
  // Um buraco de observação maior que 1 min não prova que ficou livre: recomeça a contagem.
  m.andar(5 * 60);
  assert.match((await m.p.perguntar(comfy, m.cena)).motivo!, /faltam 10 min/);
  // As esperas vão ao histórico em linguagem simples, uma vez por mudança de motivo.
  const portao = m.p.portao();
  m.fonte.s = { ...livre(), travas: 2 };
  await portao(comfy, m.cena); await portao(comfy, m.cena);
  assert.deepEqual(historico(m.fila, 'porteiro_espera').map((d) => JSON.parse(d)), ['o youtubeGen está com 2 travas de render em uso']);
});

test('não 4 — memória: RAM abaixo de 12 GB, abaixo do mínimo maior do youtubeGen, vídeo abaixo de 20 GB', async () => {
  const m = montar();
  autorizar(m.fila, m.id);
  await m.aquecer(comfyFalso());
  assert.match((await m.p.perguntar(comfyFalso({ ram: 10 }), m.cena)).motivo!, /RAM livre \(10\.0 GB\).*mínimo de 12 GB/);
  m.fonte.s = { ...livre(), minRamGB: 14 };
  assert.match((await m.p.perguntar(comfyFalso({ ram: 13 }), m.cena)).motivo!, /mínimo de 14 GB/);
  assert.equal(m.p.portao().minRamParaCeder!(), 14);
  assert.match((await m.p.perguntar(comfyFalso({ ram: 20, vram: 18 }), m.cena)).motivo!, /memória de vídeo/);
});

test('não 5 — ComfyUI: sem resposta, fila ocupada (geração manual), e à noite só o ComfyUI do memesGen', async () => {
  const m = montar({ janelaNoturna: { inicio: 22, fim: 6 } }, 13);
  autorizar(m.fila, m.id);
  await m.aquecer(comfyFalso());
  assert.match((await m.p.perguntar(comfyFalso({ cai: true }), m.cena)).motivo!, /não responde/);
  assert.match((await m.p.perguntar(comfyFalso({ fila: 1 }), m.cena)).motivo!, /fila não vazia/);
  // À noite, pedido sem autorização: só serve o ComfyUI aberto pelo memesGen.
  const n = montar({ janelaNoturna: { inicio: 22, fim: 6 } }, 23);
  await n.aquecer(comfyFalso());
  assert.match((await n.p.perguntar(comfyFalso(), n.cena)).motivo!, /aberto pelo próprio memesGen/);
});

test('não 6 — tempo: pela janela noturna, a cena precisa terminar antes do fim pelo pior tempo medido', async () => {
  const m = montar({ janelaNoturna: { inicio: 22, fim: 6 }, comfyProprio: () => true }, 5);
  const comfy = comfyFalso();
  await m.aquecer(comfy, 10);                      // 05:10, pior tempo 15 min: termina 05:25
  assert.equal((await m.p.perguntar(comfy, m.cena)).ok, true);
  // Uma cena medida em 40 min passa a ser o pior tempo.
  m.fila.db.prepare("INSERT INTO tentativas (cena_id, numero, prompt_id, inicio, fim, resultado) VALUES (?, 99, 'x', '2026-12-16T01:00:00.000Z', '2026-12-16T02:00:00.000Z', 'pronta')").run(m.cena.id);
  assert.equal(Math.round(m.p.piorTempoMs() / 60_000), 60);
  assert.match((await m.p.perguntar(comfy, m.cena)).motivo!, /até 60 min e a janela noturna termina às 06h/);
});

test('virada da meia-noite: janelas que atravessam o dia, nos dois projetos', async () => {
  assert.equal(dentroDaJanela(23, 22, 6), true);
  assert.equal(dentroDaJanela(0, 22, 6), true);
  assert.equal(dentroDaJanela(5, 22, 6), true);
  assert.equal(dentroDaJanela(6, 22, 6), false);
  assert.equal(dentroDaJanela(12, 22, 6), false);
  assert.equal(dentroDaJanela(0, 0, 7), true);   // padrão do youtubeGen
  assert.equal(dentroDaJanela(7, 0, 7), false);
  assert.equal(dentroDaJanela(15, 3, 3), true);  // horas iguais = o dia todo
  const fim = fimDaJanela(new Date(2026, 11, 31, 23, 50), 22, 6);
  assert.equal(fim.getTime(), new Date(2027, 0, 1, 6, 0).getTime());
  assert.equal(fimDaJanela(new Date(2026, 11, 17, 1, 0), 22, 6).getTime(), new Date(2026, 11, 17, 6, 0).getTime());
  // Observação contínua de 23:45 a 00:05: a contagem de "livre há 10 min" atravessa a meia-noite sem recomeçar,
  // e com 15 min de pior tempo a cena termina bem antes das 06h do dia seguinte.
  const m = montar({ janelaNoturna: { inicio: 22, fim: 6 }, comfyProprio: () => true }, 23);
  m.relogio.t = new Date(2026, 11, 17, 23, 45);
  const comfy = comfyFalso();
  await m.aquecer(comfy, 10);
  assert.equal((await m.p.perguntar(comfy, m.cena)).ok, true);           // 23:55
  await m.aquecer(comfy, 10);
  assert.equal(m.relogio.t.getDate(), 18);
  assert.equal((await m.p.perguntar(comfy, m.cena)).ok, true);           // 00:05 do dia seguinte
  // Fora da janela (07h) e sem autorização: não gera.
  m.relogio.t = new Date(2026, 11, 18, 7, 0);
  assert.match((await m.p.perguntar(comfy, m.cena)).motivo!, /não foi autorizado/);
});

test('linha esquecida: render parado sem pulso é ignorado e registrado uma vez', async () => {
  const s = montarSinais({
    travas: [{ n: '0' }], ajustes: [],
    linhas: [
      { tipo: 'exportação', id: '1', status: 'rendering', idade: '400' },   // sem pulso há mais de 120 s
      { tipo: 'cena 1', id: '2', status: 'queued', idade: '30' },
      { tipo: 'Short', id: '3', status: 'checking', idade: '900' },         // Short não tem pulso: 15 min ainda vale
      { tipo: 'Short', id: '4', status: 'rendering', idade: '3000' },       // mais de 45 min: esquecido
    ],
    pendentes: [],
  }, 32 * GB);
  assert.deepEqual(s.esquecidas.map((o) => o.id), ['1', '4']);
  assert.deepEqual(s.querendo.map((o) => o.id), ['2']);
  assert.deepEqual(s.trabalhando.map((o) => o.id), ['3']);
  const m = montar();
  autorizar(m.fila, m.id);
  m.fonte.s = { ...livre(), esquecidas: [{ tipo: 'exportação', id: '1', estado: 'rendering', idadeS: 400 }] };
  const comfy = comfyFalso();
  await m.aquecer(comfy);
  assert.equal((await m.p.perguntar(comfy, m.cena)).ok, true);
  const h = historico(m.fila, 'porteiro_linha_esquecida');
  assert.equal(h.length, 1);
  assert.match(JSON.parse(h[0]), /exportação 1 marcada como "rendering" sem atualização há 7 min: ignorada/);
});

test('mínimo de RAM do youtubeGen: padrão 7, ajuste dele, faixa 2–32 e teto de 60% da RAM', () => {
  const aj = (v: string) => montarSinais({ travas: [], ajustes: [{ key: 'render.freeMemoryGb', value: v }], linhas: [], pendentes: [] }, 32 * GB).minRamGB;
  assert.equal(montarSinais({ travas: [], ajustes: [], linhas: [], pendentes: [] }, 32 * GB).minRamGB, 7);
  assert.equal(aj('9'), 9);
  assert.equal(aj('1'), 2);
  assert.ok(Math.abs(aj('30') - 19.2) < 0.01);
});

test('banco do youtubeGen indisponível: espera, avisa uma vez e recomeça a contagem quando volta', async () => {
  const m = montar();
  autorizar(m.fila, m.id);
  const comfy = comfyFalso();
  await m.aquecer(comfy);
  m.fonte.erro = new Error('ECONNREFUSED');
  const portao = m.p.portao();
  for (let i = 0; i < 3; i++) assert.match((await portao(comfy, m.cena)).motivo!, /banco do youtubeGen não responde/);
  assert.equal(historico(m.fila, 'porteiro_espera').filter((d) => /não responde/.test(d)).length, 1);
  m.fonte.erro = null;
  assert.match((await m.p.perguntar(comfy, m.cena)).motivo!, /faltam 10 min/);
  // Durante uma geração, banco fora do ar não faz ceder (sem o banco o youtubeGen também não renderiza).
  m.fonte.erro = new Error('ECONNREFUSED');
  assert.equal(await m.p.vigiar(), null);
});

test('leitura real pelo protocolo: SCRAM, só leitura, formato conferido, janela do youtubeGen e banco que cai', async () => {
  const estado = { travas: '0', faltaColuna: false, janela: { inicio: '0', fim: '7' } };
  const pg = await new PgSimulado({
    responder: (sql) => {
      if (sql === SQL.formato) return Object.entries(FORMATO).flatMap(([t, cs]) => cs
        .filter((c) => !(estado.faltaColuna && t === 'short_renders' && c === 'updated_at'))
        .map((c) => ({ table_name: t, column_name: c })));
      if (sql === SQL.travas) return [{ n: estado.travas }];
      if (sql === SQL.ajustes) return [{ key: 'render.nightStart', value: estado.janela.inicio }, { key: 'render.nightEnd', value: estado.janela.fim }];
      if (sql === SQL.linhas) return [{ tipo: 'cena 1', id: '9', status: 'rendering', idade: '4' }];
      if (sql.includes('video_shorts')) return [];
      return new Error('consulta inesperada');
    },
  }).iniciar();
  try {
    const yt = new YoutubeGenPg(() => lerUrlPg(pg.url()), 1000);
    const s = await yt.ler(new Date(2026, 11, 17, 3, 0));
    assert.equal(s.trabalhando[0].tipo, 'cena 1');
    assert.equal(pg.inicio[0].options, '-c default_transaction_read_only=on');
    assert.equal(pg.inicio[0].application_name, 'memesGen-porteiro');
    // Às 03h (dentro da janela 0–7) qualquer Short escolhido conta; às 08h, só os pedidos "renderizar agora".
    const pendentes = () => pg.consultas.filter((q) => q.includes('video_shorts'));
    const soPedidos = /AND r\.status = 'failed' AND r\.reason IN/;
    assert.doesNotMatch(pendentes().at(-1)!, soPedidos);
    await yt.ler(new Date(2026, 11, 17, 8, 0));
    assert.match(pendentes().at(-1)!, soPedidos);
    assert.ok(pg.consultas.every(consultaDeLeitura), 'toda consulta enviada é de leitura');
    // Banco cai: erro na leitura; volta com uma coluna a menos: formato mudou.
    await pg.parar();
    await assert.rejects(yt.ler(new Date()));
    const pg2 = await new PgSimulado({ responder: (sql) => (sql === SQL.formato ? [] : []) }).iniciar(pg.porta);
    try {
      await assert.rejects(yt.ler(new Date()), FormatoMudou);
      const fila = new Fila(abrirBanco(':memory:'));
      const p = new Porteiro(fila, yt);
      assert.match((await p.perguntar(comfyFalso())).motivo!, /formato do banco do youtubeGen mudou/);
      yt.fechar();
    } finally { await pg2.parar(); }
  } finally { await pg.parar().catch(() => {}); }
});

test('cliente Postgres: senha errada, autenticação sem SCRAM, SQL de escrita e banco fora do PC são recusados', async () => {
  const pg = await new PgSimulado({ responder: () => [] }).iniciar();
  const texto = await new PgSimulado({ pedir: 3, responder: () => [] }).iniciar();
  const md5 = await new PgSimulado({ pedir: 5, responder: () => [] }).iniciar();
  try {
    await assert.rejects(ConexaoPg.abrir(lerUrlPg(pg.url('errada')), 1000), /password authentication failed/);
    await assert.rejects(ConexaoPg.abrir(lerUrlPg(texto.url()), 1000), /só aceita SCRAM/);
    await assert.rejects(ConexaoPg.abrir(lerUrlPg(md5.url()), 1000), /só aceita SCRAM/);
    const c = await ConexaoPg.abrir(lerUrlPg(pg.url()), 1000);
    await assert.rejects(c.consultar('DELETE FROM projects'), /só faz consultas de leitura/);
    await assert.rejects(c.consultar('SELECT 1; DROP TABLE projects'), /só faz consultas de leitura/);
    assert.deepEqual(await c.consultar('SELECT 1'), []);
    c.fechar();
    assert.ok(!pg.consultas.some((q) => /delete|drop/i.test(q)));
    assert.throws(() => lerUrlPg('postgres://u:s@10.0.0.5:5432/youtubegen'), /próprio PC/);
    assert.throws(() => lerUrlPg('postgres://u:s@127.0.0.1:5432/x?sslmode=require'), /sslmode/);
  } finally { await Promise.all([pg.parar(), texto.parar(), md5.parar()]); }
});

test('durante a geração: o youtubeGen pede o PC, a cena é interrompida e devolvida à fila', async () => {
  const sim = await new ComfySimulado().iniciar();
  sim.duracaoMs = 5000;
  const fila = new Fila(abrirBanco(':memory:'));
  const fonte = new FonteFalsa();
  const p = new Porteiro(fila, fonte, { youtubeGenLivreMin: 0, vigiaMs: 0 });
  const trab = new Trabalhador(fila, new HttpComfy(sim.url, 1000), RAPIDO, p.portao());
  const laco = trab.rodar();
  try {
    const id = fila.criarPedido('t', cenasFalsas(1), { versaoRoteiro: 'v1' });
    fila.enviar(id); autorizar(fila, id);
    await esperar(() => sim.envios.length === 1);
    fonte.s = { ...livre(), querendo: [{ tipo: 'exportação', id: '5', estado: 'queued', idadeS: 1 }] };
    await esperar(() => fila.tentativas(fila.cenas(id)[0].id)[0]?.resultado === 'interrompida');
    assert.match(fila.tentativas(fila.cenas(id)[0].id)[0].motivo!, /cedeu o PC: o youtubeGen tem render esperando a vez \(exportação\)/);
    assert.ok(sim.interrupts >= 1);
    assert.equal(fila.cenas(id)[0].estado, 'aguardando');
  } finally { trab.encerrar(); await laco; await sim.parar(); }
});
