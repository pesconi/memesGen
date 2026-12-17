import { DatabaseSync } from 'node:sqlite';

export type Db = DatabaseSync;

const ESQUEMA = `
CREATE TABLE IF NOT EXISTS pedidos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'rascunho'
    CHECK (estado IN ('rascunho','aguardando','gerando','pausada','pronta','falhou','cancelada')),
  prioridade INTEGER NOT NULL DEFAULT 0,
  versao_roteiro TEXT,
  interromper INTEGER NOT NULL DEFAULT 0,
  criado_em TEXT NOT NULL,
  atualizado_em TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS cenas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id),
  ordem INTEGER NOT NULL,
  texto TEXT NOT NULL DEFAULT '',
  workflow TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'aguardando'
    CHECK (estado IN ('aguardando','gerando','pronta','falhou','cancelada')),
  falhas INTEGER NOT NULL DEFAULT 0,
  interrupcoes INTEGER NOT NULL DEFAULT 0,
  saida TEXT,
  motivo TEXT,
  UNIQUE (pedido_id, ordem)
);
-- No máximo uma cena em geração no banco inteiro: garantia no próprio banco.
CREATE UNIQUE INDEX IF NOT EXISTS uma_cena_gerando ON cenas ((1)) WHERE estado = 'gerando';
CREATE TABLE IF NOT EXISTS tentativas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cena_id INTEGER NOT NULL REFERENCES cenas(id),
  numero INTEGER NOT NULL,
  prompt_id TEXT NOT NULL UNIQUE,
  inicio TEXT NOT NULL,
  fim TEXT,
  resultado TEXT NOT NULL DEFAULT 'gerando'
    CHECK (resultado IN ('gerando','pronta','falhou','interrompida')),
  motivo TEXT
);
CREATE TABLE IF NOT EXISTS historico (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  quando TEXT NOT NULL,
  pedido_id INTEGER,
  cena_id INTEGER,
  evento TEXT NOT NULL,
  detalhe TEXT
);
CREATE TABLE IF NOT EXISTS servico (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  pid INTEGER NOT NULL,
  batida_em INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS cenas_pedido ON cenas (pedido_id, ordem);
`;

export function abrirBanco(caminho: string): Db {
  const db = new DatabaseSync(caminho);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;');
  db.exec(ESQUEMA);
  return db;
}

/** Executa fn numa transação imediata; desfaz tudo se lançar. */
export function transacao<T>(db: Db, fn: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try {
    const r = fn();
    db.exec('COMMIT');
    return r;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

export const agora = (): string => new Date().toISOString();
