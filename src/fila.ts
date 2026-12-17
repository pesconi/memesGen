import { randomUUID } from 'node:crypto';
import { agora, transacao, type Db } from './db.ts';

export const LIMITE_FALHAS = 2;        // tentativas que falham por cena (plano 2.1)
export const LIMITE_INTERRUPCOES = 5;  // interrupções (queda, cedeu o PC) não são culpa da cena, mas têm teto

export type EstadoPedido = 'rascunho' | 'aguardando' | 'gerando' | 'pausada' | 'pronta' | 'falhou' | 'cancelada';
export type EstadoCena = 'aguardando' | 'gerando' | 'pronta' | 'falhou' | 'cancelada';

export interface Pedido { id: number; titulo: string; estado: EstadoPedido; prioridade: number; versao_roteiro: string | null; interromper: number }
export interface Cena { id: number; pedido_id: number; ordem: number; texto: string; workflow: string; estado: EstadoCena; falhas: number; interrupcoes: number; saida: string | null; motivo: string | null }
export interface Tentativa { id: number; cena_id: number; numero: number; prompt_id: string; resultado: string; motivo: string | null }

export class Fila {
  readonly db: Db;
  constructor(db: Db) { this.db = db; }

  log(evento: string, pedidoId: number | null, cenaId: number | null, detalhe?: unknown): void {
    this.db.prepare('INSERT INTO historico (quando, pedido_id, cena_id, evento, detalhe) VALUES (?,?,?,?,?)')
      .run(agora(), pedidoId, cenaId, evento, detalhe === undefined ? null : JSON.stringify(detalhe));
  }

  criarPedido(titulo: string, cenas: { texto?: string; workflow: object }[], opcoes: { prioridade?: number; versaoRoteiro?: string } = {}): number {
    if (cenas.length === 0) throw new Error('pedido sem cenas');
    return transacao(this.db, () => {
      const t = agora();
      const r = this.db.prepare('INSERT INTO pedidos (titulo, prioridade, versao_roteiro, criado_em, atualizado_em) VALUES (?,?,?,?,?)')
        .run(titulo, opcoes.prioridade ?? 0, opcoes.versaoRoteiro ?? null, t, t);
      const id = Number(r.lastInsertRowid);
      cenas.forEach((c, i) =>
        this.db.prepare('INSERT INTO cenas (pedido_id, ordem, texto, workflow) VALUES (?,?,?,?)')
          .run(id, i + 1, c.texto ?? '', JSON.stringify(c.workflow)));
      this.log('pedido_criado', id, null, { titulo, cenas: cenas.length });
      return id;
    });
  }

  pedido(id: number): Pedido | undefined {
    return this.db.prepare('SELECT * FROM pedidos WHERE id = ?').get(id) as Pedido | undefined;
  }
  cena(id: number): Cena | undefined {
    return this.db.prepare('SELECT * FROM cenas WHERE id = ?').get(id) as Cena | undefined;
  }
  cenas(pedidoId: number): Cena[] {
    return this.db.prepare('SELECT * FROM cenas WHERE pedido_id = ? ORDER BY ordem').all(pedidoId) as unknown as Cena[];
  }
  pedidos(): Pedido[] {
    return this.db.prepare('SELECT * FROM pedidos ORDER BY id').all() as unknown as Pedido[];
  }
  tentativas(cenaId: number): Tentativa[] {
    return this.db.prepare('SELECT * FROM tentativas WHERE cena_id = ? ORDER BY numero').all(cenaId) as unknown as Tentativa[];
  }
  historico(pedidoId?: number): { evento: string; detalhe: string | null; cena_id: number | null }[] {
    return (pedidoId === undefined
      ? this.db.prepare('SELECT * FROM historico ORDER BY id').all()
      : this.db.prepare('SELECT * FROM historico WHERE pedido_id = ? ORDER BY id').all(pedidoId)) as never;
  }
  cenaGerando(): Cena | undefined {
    return this.db.prepare("SELECT * FROM cenas WHERE estado = 'gerando'").get() as Cena | undefined;
  }
  tentativaAtiva(cenaId: number): Tentativa | undefined {
    return this.db.prepare("SELECT * FROM tentativas WHERE cena_id = ? AND resultado = 'gerando'").get(cenaId) as Tentativa | undefined;
  }

  private setPedido(id: number, estado: EstadoPedido, extra = ''): void {
    this.db.prepare(`UPDATE pedidos SET estado = ?, atualizado_em = ?${extra} WHERE id = ?`).run(estado, agora(), id);
  }

  /** Recalcula o estado do pedido a partir das cenas. Pedido rascunho, pausado ou cancelado não muda sozinho. */
  recalcular(pedidoId: number): EstadoPedido {
    const p = this.pedido(pedidoId)!;
    if (['rascunho', 'pausada', 'cancelada'].includes(p.estado)) return p.estado;
    const cs = this.cenas(pedidoId).filter((c) => c.estado !== 'cancelada');
    let novo: EstadoPedido;
    if (cs.some((c) => c.estado === 'falhou')) novo = 'falhou';
    else if (cs.length > 0 && cs.every((c) => c.estado === 'pronta')) novo = 'pronta';
    else if (cs.some((c) => c.estado === 'gerando')) novo = 'gerando';
    else novo = 'aguardando';
    if (novo !== p.estado) { this.setPedido(pedidoId, novo); this.log('pedido_' + novo, pedidoId, null); }
    return novo;
  }

  enviar(pedidoId: number): void {
    transacao(this.db, () => {
      const p = this.pedido(pedidoId);
      if (p?.estado !== 'rascunho') throw new Error('só rascunho pode ser enviado');
      this.setPedido(pedidoId, 'aguardando');
      this.log('pedido_enviado', pedidoId, null);
    });
  }

  /** Pausa o pedido. Com `interromper`, a cena em geração é cancelada no ComfyUI e volta à fila. */
  pausar(pedidoId: number, interromper = false): void {
    transacao(this.db, () => {
      const p = this.pedido(pedidoId);
      if (!p || !['aguardando', 'gerando'].includes(p.estado)) throw new Error('pedido não está na fila');
      this.setPedido(pedidoId, 'pausada', `, interromper = ${interromper ? 1 : 0}`);
      this.log('pedido_pausada', pedidoId, null, { interromper });
    });
  }

  retomar(pedidoId: number): void {
    transacao(this.db, () => {
      if (this.pedido(pedidoId)?.estado !== 'pausada') throw new Error('pedido não está pausado');
      this.setPedido(pedidoId, 'aguardando', ', interromper = 0');
      this.recalcular(pedidoId);
      this.log('pedido_retomado', pedidoId, null);
    });
  }

  /** Cancela o pedido. Cenas paradas viram canceladas já; a que está gerando é interrompida pelo trabalhador. */
  cancelar(pedidoId: number): void {
    transacao(this.db, () => {
      const p = this.pedido(pedidoId);
      if (!p || ['pronta', 'cancelada'].includes(p.estado)) throw new Error('pedido já terminou');
      this.setPedido(pedidoId, 'cancelada');
      this.db.prepare("UPDATE cenas SET estado = 'cancelada' WHERE pedido_id = ? AND estado = 'aguardando'").run(pedidoId);
      this.db.prepare("UPDATE cenas SET estado = 'cancelada', motivo = 'pedido cancelado' WHERE pedido_id = ? AND estado = 'falhou'").run(pedidoId);
      this.log('pedido_cancelada', pedidoId, null);
    });
  }

  /** Usuário manda refazer uma cena que falhou: zera o contador de falhas e devolve o pedido à fila. */
  refazer(cenaId: number): void {
    transacao(this.db, () => {
      const c = this.cena(cenaId);
      if (c?.estado !== 'falhou') throw new Error('só cena que falhou pode ser refeita');
      this.db.prepare("UPDATE cenas SET estado = 'aguardando', falhas = 0, interrupcoes = 0, motivo = NULL WHERE id = ?").run(cenaId);
      this.log('cena_refeita', c.pedido_id, cenaId);
      const p = this.pedido(c.pedido_id)!;
      if (p.estado === 'falhou') this.setPedido(p.id, 'aguardando');
      this.recalcular(p.id);
    });
  }

  /**
   * Próxima cena a gerar: a primeira cena não terminada do pedido elegível de maior prioridade.
   * As cenas de um pedido vão em ordem (a seguinte usa o último quadro da anterior).
   */
  proximaCena(): Cena | undefined {
    const ps = this.db.prepare("SELECT id FROM pedidos WHERE estado IN ('aguardando','gerando') ORDER BY prioridade DESC, id").all() as { id: number }[];
    for (const { id } of ps) {
      const c = this.cenas(id).find((x) => x.estado !== 'pronta' && x.estado !== 'cancelada');
      if (c && c.estado === 'aguardando') return c;
    }
    return undefined;
  }

  /** Reserva a próxima cena e abre a tentativa (gravando o prompt_id ANTES de enviar ao ComfyUI). */
  iniciarTentativa(): { cena: Cena; tentativa: Tentativa } | undefined {
    return transacao(this.db, () => {
      if (this.cenaGerando()) return undefined;
      const c = this.proximaCena();
      if (!c) return undefined;
      const n = (this.db.prepare('SELECT COALESCE(MAX(numero),0) AS n FROM tentativas WHERE cena_id = ?').get(c.id) as { n: number }).n + 1;
      const promptId = randomUUID();
      this.db.prepare("UPDATE cenas SET estado = 'gerando' WHERE id = ?").run(c.id);
      const r = this.db.prepare('INSERT INTO tentativas (cena_id, numero, prompt_id, inicio) VALUES (?,?,?,?)').run(c.id, n, promptId, agora());
      this.recalcular(c.pedido_id);
      this.log('tentativa_iniciada', c.pedido_id, c.id, { numero: n, prompt_id: promptId });
      return { cena: { ...c, estado: 'gerando' }, tentativa: { id: Number(r.lastInsertRowid), cena_id: c.id, numero: n, prompt_id: promptId, resultado: 'gerando', motivo: null } };
    });
  }

  /** Troca o prompt_id se o ComfyUI devolveu outro id. */
  ajustarPromptId(tentativaId: number, promptId: string): void {
    this.db.prepare('UPDATE tentativas SET prompt_id = ? WHERE id = ?').run(promptId, tentativaId);
  }

  /** Conclui a tentativa em geração (idempotente: se já foi fechada, não faz nada). */
  concluirTentativa(cenaId: number, resultado: 'pronta' | 'falhou' | 'interrompida', motivo?: string, saida?: unknown): Cena | undefined {
    return transacao(this.db, () => {
      const t = this.tentativaAtiva(cenaId);
      const c = this.cena(cenaId);
      if (!t || !c || c.estado !== 'gerando') return undefined;
      this.db.prepare('UPDATE tentativas SET resultado = ?, fim = ?, motivo = ? WHERE id = ?').run(resultado, agora(), motivo ?? null, t.id);
      const p = this.pedido(c.pedido_id)!;
      let estado: EstadoCena = 'aguardando';
      let falhas = c.falhas;
      let interrupcoes = c.interrupcoes;
      if (resultado === 'pronta') estado = 'pronta';
      else if (resultado === 'falhou') { falhas++; if (falhas >= LIMITE_FALHAS) estado = 'falhou'; }
      else { interrupcoes++; if (interrupcoes > LIMITE_INTERRUPCOES) estado = 'falhou'; }
      if (p.estado === 'cancelada') estado = resultado === 'pronta' ? 'pronta' : 'cancelada';
      this.db.prepare('UPDATE cenas SET estado = ?, falhas = ?, interrupcoes = ?, saida = ?, motivo = ? WHERE id = ?')
        .run(estado, falhas, interrupcoes, saida === undefined ? c.saida : JSON.stringify(saida), motivo ?? null, cenaId);
      this.recalcular(c.pedido_id);
      this.log('tentativa_' + resultado, c.pedido_id, cenaId, { numero: t.numero, motivo, cena: estado });
      return this.cena(cenaId);
    });
  }
}
