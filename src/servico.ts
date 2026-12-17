import { createServer, type Server } from 'node:http';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { abrirBanco, transacao, type Db } from './db.ts';
import { Fila } from './fila.ts';
import { HttpComfy, type ComfyClient } from './comfy.ts';
import { Trabalhador, type Opcoes, type Portao } from './trabalhador.ts';
import { autorizar, Porteiro } from './porteiro.ts';
import { enderecoDoYoutubeGen, YoutubeGenPg } from './youtubegen.ts';

const BATIDA_MS = 5000;
const VELHA_MS = 20_000;

/** Garante um único serviço por banco. Pid vivo com batida recente = outro serviço ativo. */
export function assumirServico(db: Db, pid = process.pid): void {
  transacao(db, () => {
    const r = db.prepare('SELECT pid, batida_em FROM servico WHERE id = 1').get() as { pid: number; batida_em: number } | undefined;
    if (r && r.pid !== pid && Date.now() - r.batida_em < VELHA_MS && vivo(r.pid)) throw new Error(`outro serviço já usa este banco (pid ${r.pid})`);
    db.prepare('INSERT INTO servico (id, pid, batida_em) VALUES (1,?,?) ON CONFLICT(id) DO UPDATE SET pid = excluded.pid, batida_em = excluded.batida_em').run(pid, Date.now());
  });
}
const vivo = (pid: number) => { try { process.kill(pid, 0); return true; } catch { return false; } };

export function api(fila: Fila, trab: Trabalhador): Server {
  return createServer(async (req, res) => {
    const enviar = (c: number, o: unknown) => { res.writeHead(c, { 'content-type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(o)); };
    try {
      // Páginas da web não podem mandar no serviço (CSRF / DNS rebinding): sem Origin e só Host local.
      if (req.headers.origin || !/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host ?? '')) return enviar(403, { erro: 'acesso recusado' });
      const url = new URL(req.url ?? '/', 'http://127.0.0.1');
      const p = url.pathname.split('/').filter(Boolean);
      let corpo: any = {};
      if (req.method === 'POST') {
        const bufs: Buffer[] = []; let n = 0;
        for await (const b of req) { n += (b as Buffer).length; if (n > 1_000_000) return enviar(413, { erro: 'corpo grande demais' }); bufs.push(b as Buffer); }
        if (bufs.length) corpo = JSON.parse(Buffer.concat(bufs).toString('utf8'));
      }
      if (req.method === 'GET' && p[0] === 'estado') return enviar(200, { ativas: trab.ativas, bloqueio: trab.ultimoMotivo, cenaGerando: fila.cenaGerando()?.id ?? null });
      if (req.method === 'GET' && p[0] === 'pedidos' && p.length === 1) return enviar(200, fila.pedidos());
      if (req.method === 'GET' && p[0] === 'pedidos' && p.length === 2) {
        const pd = fila.pedido(Number(p[1]));
        if (!pd) return enviar(404, { erro: 'pedido não existe' });
        return enviar(200, { ...pd, cenas: fila.cenas(pd.id).map((c) => ({ ...c, workflow: undefined, tentativas: fila.tentativas(c.id) })), historico: fila.historico(pd.id) });
      }
      if (req.method === 'POST' && p[0] === 'pedidos' && p.length === 1) {
        if (!Array.isArray(corpo.cenas)) return enviar(400, { erro: 'cenas é obrigatório' });
        const id = fila.criarPedido(String(corpo.titulo ?? 'sem título'), corpo.cenas, { prioridade: corpo.prioridade, versaoRoteiro: corpo.versaoRoteiro });
        if (corpo.enviar) { fila.enviar(id); autorizar(fila, id); }
        return enviar(201, { id });
      }
      if (req.method === 'POST' && p[0] === 'pedidos' && p.length === 3) {
        const id = Number(p[1]);
        if (p[2] === 'enviar') { fila.enviar(id); autorizar(fila, id); } // enviar = o usuário autoriza esta versão do roteiro
        else if (p[2] === 'pausar') fila.pausar(id, !!corpo.interromper);
        else if (p[2] === 'retomar') fila.retomar(id);
        else if (p[2] === 'cancelar') fila.cancelar(id);
        else return enviar(404, { erro: 'ação desconhecida' });
        return enviar(200, { ok: true });
      }
      if (req.method === 'POST' && p[0] === 'cenas' && p[2] === 'refazer') { fila.refazer(Number(p[1])); return enviar(200, { ok: true }); }
      enviar(404, { erro: 'rota desconhecida' });
    } catch (e) { enviar(400, { erro: String((e as Error).message ?? e) }); }
  });
}

export interface Servico { fechar(): Promise<void>; porta: number; fila: Fila; trabalhador: Trabalhador }

export interface ConfigServico {
  banco: string; comfy?: ComfyClient; porta?: number; opcoes?: Partial<Opcoes>;
  /** Monta o portão com a fila aberta (o porteiro real precisa dela). Sem isso, o portão básico da 2.1. */
  portao?: (fila: Fila) => { portao: Portao; fechar?: () => void };
}

export async function iniciar(cfg: ConfigServico): Promise<Servico> {
  mkdirSync(dirname(resolve(cfg.banco)), { recursive: true });
  const db = abrirBanco(cfg.banco);
  assumirServico(db);
  const fila = new Fila(db);
  const pt = cfg.portao?.(fila);
  const trab = new Trabalhador(fila, cfg.comfy ?? new HttpComfy(process.env.COMFY_URL ?? 'http://127.0.0.1:8188'), cfg.opcoes, pt?.portao);
  const srv = api(fila, trab);
  await new Promise<void>((ok, erro) => { srv.once('error', erro); srv.listen(cfg.porta ?? 8790, '127.0.0.1', ok); }); // só o próprio PC
  const porta = (srv.address() as { port: number }).port;
  const bat = setInterval(() => { try { assumirServico(db); } catch { /* perdeu o banco para outro serviço */ } }, BATIDA_MS);
  const laco = trab.rodar();
  return {
    porta, fila, trabalhador: trab,
    async fechar() {
      trab.encerrar(); clearInterval(bat);
      await laco; srv.close(); srv.closeAllConnections?.();
      pt?.fechar?.();
      db.prepare('DELETE FROM servico WHERE pid = ?').run(process.pid);
      db.close();
    },
  };
}

/**
 * O serviço de verdade usa o porteiro da I1, lendo o banco do youtubeGen (pasta em YOUTUBEGEN_DIR).
 * FILA_PORTEIRO=basico volta ao portão da 2.1 sem o youtubeGen: só para os testes de queda do serviço.
 */
function portaoDoAmbiente(): ConfigServico['portao'] {
  if (process.env.FILA_PORTEIRO === 'basico') { console.warn('aviso: porteiro básico, sem olhar o youtubeGen (só para teste)'); return undefined; }
  const pasta = process.env.YOUTUBEGEN_DIR ?? 'C:\\Projects\\youtubeGen';
  return (fila) => {
    const p = new Porteiro(fila, new YoutubeGenPg(() => enderecoDoYoutubeGen(pasta)));
    return { portao: p.portao(), fechar: () => p.fechar() };
  };
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  const s = await iniciar({
    banco: process.env.FILA_DB ?? 'data/fila.db',
    porta: Number(process.env.FILA_PORTA ?? 8790),
    opcoes: process.env.FILA_POLL_MS ? { pollMs: Number(process.env.FILA_POLL_MS), ociosoMs: Number(process.env.FILA_POLL_MS) } : undefined,
    portao: portaoDoAmbiente(),
  });
  console.log(`fila ouvindo em 127.0.0.1:${s.porta}`);
  const sair = () => { s.fechar().finally(() => process.exit(0)); };
  process.on('SIGINT', sair); process.on('SIGTERM', sair);
}
