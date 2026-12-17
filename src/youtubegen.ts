import { readFileSync } from 'node:fs';
import { totalmem } from 'node:os';
import { join } from 'node:path';
import { ConexaoPg, lerUrlPg, type DestinoPg, type Linha } from './pg.ts';

/**
 * Leitura dos sinais do youtubeGen (entrega I1), sempre só leitura. O youtubeGen tem prioridade total no PC.
 * Fonte das regras (código dele, conferido em 2026-12-17):
 * - travas: advisory locks `render:one-at-a-time` e `export:one-at-a-time` (render-guard.ts);
 * - cena 1 e exportação gravam `updated_at` a cada 15 s enquanto estão `queued` ou `rendering`, e o próprio
 *   youtubeGen considera morta a linha sem atualização há 120 s (project-export-contracts.ts);
 * - Shorts não têm pulso: `updated_at` muda nas etapas; o youtubeGen expira a linha depois de 45 min
 *   (short-render-store.ts, STALE_AFTER_MS);
 * - Shorts escolhidos ainda sem render não têm linha: a regra é a de `ShortRenderStore.next`, com a janela
 *   `render.nightStart`/`render.nightEnd` (fora dela, só os pedidos "renderizar agora");
 * - mínimo de RAM livre: `render.freeMemoryGb` (padrão 7, limitado a 60% da RAM do PC).
 */

export const PULSO_EXPORT_S = 120;      // linha de cena 1/exportação sem pulso há mais que isso é esquecida
export const PULSO_SHORT_S = 45 * 60;   // linha de Short sem atualização há mais que isso é esquecida
const GB = 1024 ** 3;

export interface Ocupacao { tipo: string; id: string; estado: string; idadeS: number }
export interface SinaisYt {
  travas: number;                 // sinal "trabalhando"
  trabalhando: Ocupacao[];        // linhas rendering/checking/making recentes
  querendo: Ocupacao[];           // linhas queued recentes e Shorts escolhidos sem render
  esquecidas: Ocupacao[];         // linhas velhas, ignoradas (vão para o registro)
  minRamGB: number;               // mínimo de RAM livre em vigor no youtubeGen
  janela: { inicio: number; fim: number };
}

export interface FonteYoutubeGen { ler(agora: Date): Promise<SinaisYt>; fechar(): void }

/** Mesma regra de render-window.ts do youtubeGen: horas iguais = o dia todo; atravessa a meia-noite se início > fim. */
export function dentroDaJanela(hora: number, inicio: number, fim: number): boolean {
  if (inicio === fim) return true;
  return inicio < fim ? hora >= inicio && hora < fim : hora >= inicio || hora < fim;
}

/** Colunas que o porteiro usa. Se alguma sumir, o formato mudou: não gera e avisa. */
export const FORMATO: Record<string, string[]> = {
  scene_assembly_renders: ['id', 'status', 'updated_at'],
  project_video_exports: ['id', 'project_id', 'status', 'updated_at'],
  short_renders: ['id', 'project_id', 'selection_version', 'rank', 'status', 'reason', 'updated_at'],
  video_shorts: ['project_id', 'version', 'status', 'shorts', 'created_at'],
  projects: ['id', 'archived_at'],
  tuning_settings: ['key', 'scope', 'value'],
  own_shorts: ['id', 'status', 'locked_until'],
};
const RETOMAR = `'INTERRUPTED_ONCE','RENDER_ASKED','RENDER_NOW'`;  // short-render-contracts.ts: RENDERS_TO_TAKE
const PEDIDOS = `'RENDER_ASKED','RENDER_NOW'`;                     // pedidos do usuário que valem fora da janela

export const SQL = {
  formato: `SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = current_schema()
    AND table_name IN (${Object.keys(FORMATO).map((t) => `'${t}'`).join(',')})`,
  travas: `SELECT count(*) AS n FROM pg_locks
    WHERE locktype = 'advisory' AND granted
      AND database = (SELECT oid FROM pg_database WHERE datname = current_database())
      AND ((classid::bigint << 32) | objid::bigint) IN
          (hashtext('render:one-at-a-time')::bigint, hashtext('export:one-at-a-time')::bigint)`,
  ajustes: `SELECT key, value::text AS value FROM tuning_settings
    WHERE scope = 'global' AND key IN ('render.freeMemoryGb','render.nightStart','render.nightEnd')`,
  linhas: `SELECT 'cena 1' AS tipo, id::text AS id, status, extract(epoch FROM now() - updated_at)::int AS idade
      FROM scene_assembly_renders WHERE status IN ('queued','rendering')
    UNION ALL SELECT 'exportação', id::text, status, extract(epoch FROM now() - updated_at)::int
      FROM project_video_exports WHERE status IN ('queued','rendering')
    UNION ALL SELECT 'Short', id::text, status, extract(epoch FROM now() - updated_at)::int
      FROM short_renders WHERE status IN ('rendering','checking')
    UNION ALL SELECT 'Short próprio', id::text, status, 0
      FROM own_shorts WHERE status = 'making' AND locked_until > now()`,
  shortsPendentes: (soPedidos: boolean) => `SELECT s.project_id::text || '#' || (item->>'rank') AS id
    FROM video_shorts s JOIN projects p ON p.id = s.project_id
    CROSS JOIN LATERAL jsonb_array_elements(s.shorts) item
    WHERE s.status = 'chosen' AND p.archived_at IS NULL
      AND s.version = (SELECT max(version) FROM video_shorts v WHERE v.project_id = s.project_id)
      AND EXISTS (SELECT 1 FROM project_video_exports e WHERE e.project_id = s.project_id AND e.status = 'completed')
      AND NOT EXISTS (SELECT 1 FROM short_renders r WHERE r.project_id = s.project_id AND r.selection_version = s.version
        AND r.rank = (item->>'rank')::int AND NOT (r.status = 'failed' AND r.reason IN (${RETOMAR})))
      ${soPedidos ? `AND EXISTS (SELECT 1 FROM short_renders r WHERE r.project_id = s.project_id AND r.selection_version = s.version
        AND r.rank = (item->>'rank')::int AND r.status = 'failed' AND r.reason IN (${PEDIDOS}))` : ''}
    LIMIT 20`,
};

export class FormatoMudou extends Error {
  constructor(faltam: string[]) { super('o formato do banco do youtubeGen mudou (falta ' + faltam.join(', ') + ')'); this.name = 'FormatoMudou'; }
}

/** Confere as colunas; devolve o que falta. */
export function faltasDeFormato(linhas: Linha[]): string[] {
  const tem = new Set(linhas.map((l) => `${l.table_name}.${l.column_name}`));
  return Object.entries(FORMATO).flatMap(([t, cs]) => cs.filter((c) => !tem.has(`${t}.${c}`)).map((c) => `${t}.${c}`));
}

/** Transforma as respostas do banco nos dois sinais. Separado da conexão para teste. */
export function montarSinais(r: { travas: Linha[]; ajustes: Linha[]; linhas: Linha[]; pendentes: Linha[] }, ramTotal = totalmem()): SinaisYt {
  const aj = Object.fromEntries(r.ajustes.map((l) => [l.key, Number(l.value)]));
  const num = (v: unknown, padrao: number) => (Number.isFinite(v) ? (v as number) : padrao);
  const minRamGB = Math.min(Math.min(Math.max(num(aj['render.freeMemoryGb'], 7), 2), 32), (ramTotal * 0.6) / GB); // faixa 2–32 dele
  const s: SinaisYt = {
    travas: Number(r.travas[0]?.n ?? 0), trabalhando: [], querendo: [], esquecidas: [], minRamGB,
    janela: { inicio: num(aj['render.nightStart'], 0), fim: num(aj['render.nightEnd'], 7) },
  };
  for (const l of r.linhas) {
    const o: Ocupacao = { tipo: String(l.tipo), id: String(l.id), estado: String(l.status), idadeS: Number(l.idade ?? 0) };
    const limite = o.tipo === 'Short' ? PULSO_SHORT_S : PULSO_EXPORT_S;
    if (o.idadeS > limite) s.esquecidas.push(o);
    else if (o.estado === 'queued') s.querendo.push(o);
    else s.trabalhando.push(o);
  }
  for (const l of r.pendentes) s.querendo.push({ tipo: 'Short escolhido sem render', id: String(l.id), estado: 'esperando', idadeS: 0 });
  return s;
}

/** Endereço lido na hora do arquivo do youtubeGen (mesma ordem dele: variável de ambiente, depois .env.database). */
export function enderecoDoYoutubeGen(pasta: string): DestinoPg {
  const doAmbiente = process.env.YOUTUBEGEN_DATABASE_URL?.trim();
  if (doAmbiente) return lerUrlPg(doAmbiente);
  const texto = readFileSync(join(pasta, '.env.database'), 'utf8');
  const linha = texto.split(/\r?\n/).find((l) => /^\s*DATABASE_URL\s*=/.test(l));
  if (!linha) throw new Error('DATABASE_URL não encontrado no .env.database do youtubeGen');
  return lerUrlPg(linha.replace(/^\s*DATABASE_URL\s*=\s*/, '').trim().replace(/^(['"])(.*)\1$/, '$2'));
}

/** Fonte real: uma conexão só leitura, reaberta quando cai; o formato é conferido a cada conexão nova. */
export class YoutubeGenPg implements FonteYoutubeGen {
  private con: ConexaoPg | null = null;
  private destino: () => DestinoPg;
  private prazoMs: number;
  constructor(destino: () => DestinoPg, prazoMs = 3000) { this.destino = destino; this.prazoMs = prazoMs; }

  private async conexao(): Promise<ConexaoPg> {
    if (this.con?.aberta) return this.con;
    this.con = null;
    const c = await ConexaoPg.abrir(this.destino(), this.prazoMs);
    try {
      const faltam = faltasDeFormato(await c.consultar(SQL.formato));
      if (faltam.length) throw new FormatoMudou(faltam);
    } catch (e) { c.fechar(); throw e; }
    this.con = c;
    return c;
  }

  async ler(agora: Date): Promise<SinaisYt> {
    try {
      const c = await this.conexao();
      const travas = await c.consultar(SQL.travas);
      const ajustes = await c.consultar(SQL.ajustes);
      const linhas = await c.consultar(SQL.linhas);
      const previa = montarSinais({ travas, ajustes, linhas: [], pendentes: [] });
      const soPedidos = !dentroDaJanela(agora.getHours(), previa.janela.inicio, previa.janela.fim);
      const pendentes = await c.consultar(SQL.shortsPendentes(soPedidos));
      return montarSinais({ travas, ajustes, linhas, pendentes });
    } catch (e) { this.fechar(); throw e; }
  }

  fechar(): void { this.con?.fechar(); this.con = null; }
}
