// Livro de gastos por pedido, com teto (FABRICA-1). A regra: nenhuma chamada paga começa sem uma
// reserva, e a reserva é recusada se cobrado + reservado + valor passar do teto do pedido.
// Dinheiro é guardado em milionésimos de dólar (inteiro), para a soma nunca errar por arredondamento.
// Ainda não está ligado a scripts/video-pago.ts (ponto de ligação em docs/fabrica.md, 4.6).
import type { DatabaseSync } from 'node:sqlite';
import { transacao } from './db.ts';

export const ESQUEMA_GASTOS = `
CREATE TABLE IF NOT EXISTS tetos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id),
  valor INTEGER NOT NULL CHECK (valor >= 0),
  quem TEXT NOT NULL CHECK (length(trim(quem)) > 0),
  motivo TEXT NOT NULL CHECK (length(trim(motivo)) > 0),
  quando TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS gastos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id),
  versao_id INTEGER,
  descricao TEXT NOT NULL CHECK (length(trim(descricao)) > 0),
  previsto INTEGER NOT NULL CHECK (previsto > 0),
  cobrado INTEGER CHECK (cobrado >= 0),
  estado TEXT NOT NULL DEFAULT 'reservado' CHECK (estado IN ('reservado','cobrado','cancelado')),
  aberto_em TEXT NOT NULL,
  fechado_em TEXT
);
CREATE INDEX IF NOT EXISTS gastos_pedido ON gastos (pedido_id, estado);
`;

const MICRO = 1_000_000;

/** US$ para milionésimos inteiros. Recusa NaN, infinito e negativo: um valor inválido furaria o teto. */
export function emMicro(usd: number): number {
  const v = Math.round(usd * MICRO);
  if (!Number.isSafeInteger(v) || v < 0) throw new Error(`valor em US$ inválido: ${usd}`);
  return v;
}
export const emUsd = (micro: number): number => micro / MICRO;

/** Transação que aceita ser chamada dentro de outra (a de fora é que confirma ou desfaz). */
export const atomico = <T>(db: DatabaseSync, fn: () => T): T => (db.isTransaction ? fn() : transacao(db, fn));

export class TetoExcedido extends Error {}

export interface Saldo { teto: number; cobrado: number; reservado: number; livre: number }

export class Livro {
  private db: DatabaseSync;
  private relogio: () => Date;
  constructor(db: DatabaseSync, relogio: () => Date = () => new Date()) {
    db.exec(ESQUEMA_GASTOS);
    this.db = db;
    this.relogio = relogio;
  }

  private agora(): string { return this.relogio().toISOString(); }

  /** Define ou muda o teto. O histórico fica: quem mudou, quando e por quê. */
  definirTeto(pedidoId: number, usd: number, quem: string, motivo: string): void {
    this.db.prepare('INSERT INTO tetos (pedido_id, valor, quem, motivo, quando) VALUES (?,?,?,?,?)')
      .run(pedidoId, emMicro(usd), quem, motivo, this.agora());
  }

  private somas(pedidoId: number): { teto: number; cobrado: number; reservado: number } {
    const t = this.db.prepare('SELECT valor FROM tetos WHERE pedido_id = ? ORDER BY id DESC LIMIT 1').get(pedidoId) as { valor: number } | undefined;
    const g = this.db.prepare(`SELECT
        COALESCE(SUM(CASE estado WHEN 'cobrado' THEN cobrado ELSE 0 END), 0) AS cobrado,
        COALESCE(SUM(CASE estado WHEN 'reservado' THEN previsto ELSE 0 END), 0) AS reservado
      FROM gastos WHERE pedido_id = ?`).get(pedidoId) as { cobrado: number; reservado: number };
    return { teto: t?.valor ?? 0, cobrado: g.cobrado, reservado: g.reservado }; // sem teto definido, nada pode ser gasto
  }

  saldo(pedidoId: number): Saldo {
    const s = this.somas(pedidoId);
    return { teto: emUsd(s.teto), cobrado: emUsd(s.cobrado), reservado: emUsd(s.reservado), livre: emUsd(s.teto - s.cobrado - s.reservado) };
  }

  /** Chamar ANTES da chamada paga. Lança TetoExcedido e nada fica registrado se não couber. */
  reservar(pedidoId: number, usd: number, descricao: string, opcoes: { versaoId?: number; saldoFornecedorUsd?: number } = {}): number {
    const valor = emMicro(usd);
    if (valor === 0) throw new Error('reserva precisa de um valor maior que zero');
    return atomico(this.db, () => {
      const s = this.somas(pedidoId);
      if (s.cobrado + s.reservado + valor > s.teto) {
        throw new TetoExcedido(`teto do pedido: ${emUsd(valor).toFixed(2)} US$ não cabem (${emUsd(s.cobrado + s.reservado).toFixed(2)} de ${emUsd(s.teto).toFixed(2)} já usados ou reservados)`);
      }
      if (opcoes.saldoFornecedorUsd !== undefined && emMicro(opcoes.saldoFornecedorUsd) < valor) throw new Error('saldo do fornecedor não cobre a chamada');
      const r = this.db.prepare('INSERT INTO gastos (pedido_id, versao_id, descricao, previsto, aberto_em) VALUES (?,?,?,?,?)')
        .run(pedidoId, opcoes.versaoId ?? null, descricao, valor, this.agora());
      return Number(r.lastInsertRowid);
    });
  }

  /**
   * Fecha a reserva com o valor cobrado de verdade. Se vier maior que o previsto, registra assim mesmo
   * (o dinheiro já saiu) e a próxima reserva é que será recusada.
   */
  cobrar(gastoId: number, usdReal: number): void { this.fechar(gastoId, 'cobrado', emMicro(usdReal)); }

  /** Só quando há certeza de que nada foi cobrado. Na dúvida, usar `cobrar` com o previsto. */
  cancelar(gastoId: number): void { this.fechar(gastoId, 'cancelado', null); }

  private fechar(id: number, estado: 'cobrado' | 'cancelado', valor: number | null): void {
    const r = this.db.prepare("UPDATE gastos SET estado = ?, cobrado = ?, fechado_em = ? WHERE id = ? AND estado = 'reservado'").run(estado, valor, this.agora(), id);
    if (r.changes !== 1) throw new Error(`gasto ${id} não está reservado`);
  }

  /** Reserva aberta de uma versão (no máximo uma, porque cada versão gera uma vez por tentativa). */
  reservaDaVersao(versaoId: number): { id: number; previstoUsd: number } | undefined {
    const g = this.db.prepare("SELECT id, previsto FROM gastos WHERE versao_id = ? AND estado = 'reservado'").get(versaoId) as { id: number; previsto: number } | undefined;
    return g && { id: g.id, previstoUsd: emUsd(g.previsto) };
  }
}
