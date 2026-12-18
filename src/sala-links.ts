// Link privado de cada pedido (docs/fabrica.md, parte 8). O código tem 256 bits e só existe no link: aqui fica o resumo
// dele, então quem ler o banco não consegue abrir a sala de ninguém.
import { createHash, randomBytes } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';

const ESQUEMA = `
CREATE TABLE IF NOT EXISTS sala_links (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sala_id INTEGER NOT NULL REFERENCES salas(id),
  resumo TEXT NOT NULL UNIQUE,
  criado_em TEXT NOT NULL,
  expira_em TEXT NOT NULL,
  cancelado_em TEXT
);`;
export const DIAS_PADRAO = 30;
export const DIAS_MAX = 90;
const FORMATO = /^[A-Za-z0-9_-]{43}$/;
const resumir = (codigo: string): string => createHash('sha256').update(codigo).digest('hex');

export interface Link { id: number; criadoEm: string; expiraEm: string; estado: 'ativo' | 'vencido' | 'cancelado' }

export class Links {
  private db: DatabaseSync;
  private relogio: () => Date;
  constructor(db: DatabaseSync, relogio: () => Date = () => new Date()) { db.exec(ESQUEMA); this.db = db; this.relogio = relogio; }

  /** Devolve o código uma única vez. */
  criar(salaId: number, dias = DIAS_PADRAO): { id: number; codigo: string; expiraEm: string } {
    if (!Number.isInteger(dias) || dias < 1 || dias > DIAS_MAX) throw new Error(`o link vale de 1 a ${DIAS_MAX} dias`);
    const codigo = randomBytes(32).toString('base64url'), agora = this.relogio();
    const expiraEm = new Date(agora.getTime() + dias * 86_400_000).toISOString();
    const r = this.db.prepare('INSERT INTO sala_links (sala_id, resumo, criado_em, expira_em) VALUES (?,?,?,?)').run(salaId, resumir(codigo), agora.toISOString(), expiraEm);
    return { id: Number(r.lastInsertRowid), codigo, expiraEm };
  }

  /** A sala que este código abre, ou nada. Não diz se o código venceu, foi cancelado ou nunca existiu. */
  abrir(codigo: string): number | undefined {
    if (!FORMATO.test(codigo)) return undefined;
    const r = this.db.prepare('SELECT sala_id FROM sala_links WHERE resumo = ? AND cancelado_em IS NULL AND expira_em > ?').get(resumir(codigo), this.relogio().toISOString()) as { sala_id: number } | undefined;
    return r?.sala_id;
  }

  listar(salaId: number): Link[] {
    const agora = this.relogio().toISOString();
    return (this.db.prepare('SELECT * FROM sala_links WHERE sala_id = ? ORDER BY id DESC').all(salaId) as Array<{ id: number; criado_em: string; expira_em: string; cancelado_em: string | null }>)
      .map((l) => ({ id: l.id, criadoEm: l.criado_em, expiraEm: l.expira_em, estado: l.cancelado_em ? 'cancelado' : l.expira_em <= agora ? 'vencido' : 'ativo' }));
  }

  /** Sem `linkId`, cancela todos os da sala. */
  cancelar(salaId: number, linkId?: number): void {
    this.db.prepare('UPDATE sala_links SET cancelado_em = ? WHERE sala_id = ? AND cancelado_em IS NULL AND (? IS NULL OR id = ?)').run(this.relogio().toISOString(), salaId, linkId ?? null, linkId ?? null);
  }
}
