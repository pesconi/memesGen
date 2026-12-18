// Registro de consentimento (entrega B1): quem autorizou o quê, por quanto tempo,
// e o que acontece quando a pessoa revoga ou pede para apagar (RGPD, arts. 7, 17).
// Banco próprio (data/consentimento.db), separado da fila. Sem dependências.
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { readFileSync, rmSync, existsSync } from 'node:fs';
import { resolve, relative, isAbsolute, sep } from 'node:path';

export type Db = DatabaseSync;
export type Tipo = 'imagem' | 'voz';
export type Uso = 'privado' | 'publicar' | 'comercial';
export const USOS: readonly Uso[] = ['privado', 'publicar', 'comercial'];
export const VALIDADE_MAX_DIAS = 730; // consentimento não é eterno: renovar de 2 em 2 anos no máximo

const ESQUEMA = `
CREATE TABLE IF NOT EXISTS pessoas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  apelido TEXT NOT NULL,
  adulto INTEGER NOT NULL CHECK (adulto IN (0,1)),
  responsavel TEXT,
  menor_concorda INTEGER NOT NULL DEFAULT 0 CHECK (menor_concorda IN (0,1)),
  criado_em TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS consentimentos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pessoa_id INTEGER NOT NULL REFERENCES pessoas(id),
  tipo TEXT NOT NULL CHECK (tipo IN ('imagem','voz')),
  finalidade TEXT NOT NULL CHECK (length(trim(finalidade)) > 0),
  usos TEXT NOT NULL,
  ia_externa INTEGER NOT NULL DEFAULT 0 CHECK (ia_externa IN (0,1)),
  versao_termo TEXT NOT NULL,
  prova TEXT NOT NULL CHECK (length(trim(prova)) > 0),
  concedido_em TEXT NOT NULL,
  validade_ate TEXT NOT NULL,
  revogado_em TEXT
);
CREATE TABLE IF NOT EXISTS arquivos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pessoa_id INTEGER NOT NULL REFERENCES pessoas(id),
  tipo TEXT NOT NULL CHECK (tipo IN ('imagem','voz')),
  caminho TEXT NOT NULL,
  hash TEXT NOT NULL,
  apagado_em TEXT
);
-- O que foi feito com o material de cada pessoa: para a revogação achar e apagar.
CREATE TABLE IF NOT EXISTS derivados (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pessoa_id INTEGER NOT NULL REFERENCES pessoas(id),
  arquivo_id INTEGER NOT NULL REFERENCES arquivos(id),
  pedido_id INTEGER,
  caminho TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('cena','video')),
  apagado_em TEXT
);
-- Trilha de auditoria sem dados pessoais (só ids): sobrevive ao apagamento da pessoa.
CREATE TABLE IF NOT EXISTS eventos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  quando TEXT NOT NULL,
  pessoa_id INTEGER,
  evento TEXT NOT NULL,
  detalhe TEXT
);
CREATE INDEX IF NOT EXISTS arq_pessoa ON arquivos (pessoa_id);
CREATE INDEX IF NOT EXISTS cons_pessoa ON consentimentos (pessoa_id, tipo);
`;

export function abrirRegistro(caminho: string): Db {
  const db = new DatabaseSync(caminho);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;');
  db.exec(ESQUEMA);
  return db;
}

export interface NovaPessoa { apelido: string; adulto: boolean; responsavel?: string; menorConcorda?: boolean }
export interface NovoConsentimento {
  pessoaId: number; tipo: Tipo; finalidade: string; usos: Uso[]; iaExterna: boolean;
  versaoTermo: string; prova: string; validadeDias?: number;
}
export type Veredito = { ok: true; consentimentoId: number } | { ok: false; motivo: string };

const sha256 = (buf: Buffer): string => createHash('sha256').update(buf).digest('hex');

export class Registro {
  /** `raiz`: pasta que contém as fotos e vozes; nada fora dela é lido nem apagado. */
  private db: Db;
  private raiz: string;
  private relogio: () => Date;
  constructor(db: Db, raiz: string, relogio: () => Date = () => new Date()) {
    this.db = db;
    this.raiz = resolve(raiz);
    this.relogio = relogio;
  }

  private agora(): string { return this.relogio().toISOString(); }
  private evento(pessoaId: number | null, evento: string, detalhe?: string): void {
    this.db.prepare('INSERT INTO eventos (quando, pessoa_id, evento, detalhe) VALUES (?,?,?,?)').run(this.agora(), pessoaId, evento, detalhe ?? null);
  }
  /** Caminho absoluto, garantidamente dentro da raiz (barra `..`, caminho absoluto fora e links de sintaxe). */
  private dentro(caminho: string): string {
    const abs = resolve(this.raiz, caminho);
    const rel = relative(this.raiz, abs);
    if (rel === '' || rel.startsWith('..') || isAbsolute(rel) || rel.split(sep).includes('..')) throw new Error('arquivo fora da pasta de dados');
    return abs;
  }

  cadastrarPessoa(p: NovaPessoa): number {
    const apelido = p.apelido.trim();
    if (!apelido) throw new Error('apelido obrigatório');
    if (!p.adulto && !(p.responsavel ?? '').trim()) throw new Error('menor exige responsável');
    const r = this.db.prepare('INSERT INTO pessoas (apelido, adulto, responsavel, menor_concorda, criado_em) VALUES (?,?,?,?,?)')
      .run(apelido, p.adulto ? 1 : 0, p.adulto ? null : p.responsavel!.trim(), p.menorConcorda ? 1 : 0, this.agora());
    const id = Number(r.lastInsertRowid);
    this.evento(id, 'pessoa_cadastrada', p.adulto ? 'adulto' : 'menor');
    return id;
  }

  /** Registra o consentimento (imagem e voz são registros separados, cada um com sua prova). */
  conceder(c: NovoConsentimento): number {
    const pessoa = this.db.prepare('SELECT adulto, responsavel, menor_concorda FROM pessoas WHERE id = ?').get(c.pessoaId) as
      { adulto: number; responsavel: string | null; menor_concorda: number } | undefined;
    if (!pessoa) throw new Error('pessoa não encontrada');
    if (!pessoa.adulto && (!pessoa.responsavel || !pessoa.menor_concorda)) throw new Error('menor exige responsável e concordância do menor');
    if (!c.finalidade.trim()) throw new Error('finalidade obrigatória');
    if (!c.prova.trim()) throw new Error('prova obrigatória');
    if (!c.versaoTermo.trim()) throw new Error('versão do termo obrigatória');
    if (c.usos.length === 0 || c.usos.some((u) => !USOS.includes(u))) throw new Error('usos inválidos');
    const dias = c.validadeDias ?? 365;
    if (!Number.isInteger(dias) || dias < 1 || dias > VALIDADE_MAX_DIAS) throw new Error(`validade deve ter de 1 a ${VALIDADE_MAX_DIAS} dias`);
    const quando = this.relogio();
    const ate = new Date(quando.getTime() + dias * 86_400_000);
    const r = this.db.prepare(`INSERT INTO consentimentos
      (pessoa_id, tipo, finalidade, usos, ia_externa, versao_termo, prova, concedido_em, validade_ate) VALUES (?,?,?,?,?,?,?,?,?)`)
      .run(c.pessoaId, c.tipo, c.finalidade.trim(), [...new Set(c.usos)].join(','), c.iaExterna ? 1 : 0, c.versaoTermo, c.prova.trim(), quando.toISOString(), ate.toISOString());
    const id = Number(r.lastInsertRowid);
    this.evento(c.pessoaId, 'consentimento_concedido', `${c.tipo} #${id}`);
    return id;
  }

  /** Registra uma foto ou amostra de voz (caminho relativo à raiz) com a impressão digital do arquivo. */
  registrarArquivo(pessoaId: number, tipo: Tipo, caminho: string): number {
    const abs = this.dentro(caminho);
    const hash = sha256(readFileSync(abs));
    if (!this.db.prepare('SELECT 1 FROM pessoas WHERE id = ?').get(pessoaId)) throw new Error('pessoa não encontrada');
    const r = this.db.prepare('INSERT INTO arquivos (pessoa_id, tipo, caminho, hash) VALUES (?,?,?,?)').run(pessoaId, tipo, relative(this.raiz, abs), hash);
    this.evento(pessoaId, 'arquivo_registrado', `${tipo} #${r.lastInsertRowid}`);
    return Number(r.lastInsertRowid);
  }

  /** A pessoa trocou uma foto por outra: apaga só esta, do disco e do registro. A autorização continua. */
  apagarArquivo(arquivoId: number): void {
    const a = this.db.prepare('SELECT pessoa_id, caminho FROM arquivos WHERE id = ? AND apagado_em IS NULL').get(arquivoId) as { pessoa_id: number; caminho: string } | undefined;
    if (!a) return;
    rmSync(this.dentro(a.caminho), { force: true });
    this.db.prepare('UPDATE arquivos SET apagado_em = ? WHERE id = ?').run(this.agora(), arquivoId);
    this.evento(a.pessoa_id, 'arquivo_apagado', `#${arquivoId}`);
  }

  /** Porteiro do consentimento: o arquivo só entra num pedido se esta consulta disser ok. */
  podeUsar(arquivoId: number, uso: Uso, opcoes: { iaExterna?: boolean } = {}): Veredito {
    const a = this.db.prepare('SELECT * FROM arquivos WHERE id = ?').get(arquivoId) as
      { pessoa_id: number; tipo: Tipo; caminho: string; hash: string; apagado_em: string | null } | undefined;
    if (!a) return { ok: false, motivo: 'arquivo sem registro' };
    if (a.apagado_em) return { ok: false, motivo: 'arquivo apagado' };
    const p = this.db.prepare('SELECT adulto, responsavel, menor_concorda FROM pessoas WHERE id = ?').get(a.pessoa_id) as
      { adulto: number; responsavel: string | null; menor_concorda: number } | undefined;
    if (!p) return { ok: false, motivo: 'pessoa sem registro' };
    if (!p.adulto && (!p.responsavel || !p.menor_concorda)) return { ok: false, motivo: 'menor sem responsável ou sem concordância' };
    const agora = this.relogio().toISOString();
    const consentimentos = this.db.prepare('SELECT * FROM consentimentos WHERE pessoa_id = ? AND tipo = ? ORDER BY id DESC').all(a.pessoa_id, a.tipo) as
      Array<{ id: number; usos: string; ia_externa: number; validade_ate: string; revogado_em: string | null }>;
    if (consentimentos.length === 0) return { ok: false, motivo: `sem consentimento de ${a.tipo}` };
    const vigentes = consentimentos.filter((c) => !c.revogado_em);
    if (vigentes.length === 0) return { ok: false, motivo: 'consentimento revogado' };
    const validos = vigentes.filter((c) => c.validade_ate > agora);
    if (validos.length === 0) return { ok: false, motivo: 'consentimento vencido' };
    const comUso = validos.filter((c) => c.usos.split(',').includes(uso));
    if (comUso.length === 0) return { ok: false, motivo: `uso "${uso}" não autorizado` };
    const escolhido = comUso.find((c) => !opcoes.iaExterna || c.ia_externa === 1);
    if (!escolhido) return { ok: false, motivo: 'envio a IA externa não autorizado' };
    // Impressão digital: o arquivo no disco tem de ser o mesmo que foi autorizado.
    let atual: string;
    try { atual = sha256(readFileSync(this.dentro(a.caminho))); } catch { return { ok: false, motivo: 'arquivo ausente ou ilegível' }; }
    if (atual !== a.hash) return { ok: false, motivo: 'arquivo diferente do registrado' };
    return { ok: true, consentimentoId: escolhido.id };
  }

  /** Anota o que foi gerado a partir de um arquivo, para a revogação poder apagar. */
  registrarDerivado(arquivoId: number, tipo: 'cena' | 'video', caminho: string, pedidoId?: number): number {
    const a = this.db.prepare('SELECT pessoa_id FROM arquivos WHERE id = ?').get(arquivoId) as { pessoa_id: number } | undefined;
    if (!a) throw new Error('arquivo sem registro');
    const abs = this.dentro(caminho);
    const r = this.db.prepare('INSERT INTO derivados (pessoa_id, arquivo_id, pedido_id, caminho, tipo) VALUES (?,?,?,?,?)')
      .run(a.pessoa_id, arquivoId, pedidoId ?? null, relative(this.raiz, abs), tipo);
    return Number(r.lastInsertRowid);
  }

  /**
   * Revoga (tipo informado) ou revoga tudo da pessoa. Apaga os arquivos do tipo e as cenas derivadas;
   * os vídeos prontos voltam numa lista para o dono remover (publicados fora daqui, ele precisa agir).
   * Retorna também os pedidos que a fila deve cancelar.
   */
  revogar(pessoaId: number, tipo?: Tipo): Resumo {
    const t = tipo ? [tipo] : (['imagem', 'voz'] as Tipo[]);
    const agora = this.agora();
    this.db.exec('BEGIN IMMEDIATE');
    try {
      for (const x of t) {
        this.db.prepare('UPDATE consentimentos SET revogado_em = ? WHERE pessoa_id = ? AND tipo = ? AND revogado_em IS NULL').run(agora, pessoaId, x);
      }
      const r = this.limpar(pessoaId, t, agora);
      this.evento(pessoaId, 'revogado', t.join('+'));
      this.db.exec('COMMIT');
      return r;
    } catch (e) { this.db.exec('ROLLBACK'); throw e; }
  }

  /**
   * Direito ao apagamento (art. 17): revoga, apaga arquivos e cenas e remove a pessoa e os consentimentos
   * do registro. Fica só o evento sem dados pessoais (id e data) como prova de que foi cumprido.
   */
  apagarPessoa(pessoaId: number): Resumo {
    const agora = this.agora();
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const r = this.limpar(pessoaId, ['imagem', 'voz'], agora);
      for (const tab of ['derivados', 'arquivos', 'consentimentos']) this.db.prepare(`DELETE FROM ${tab} WHERE pessoa_id = ?`).run(pessoaId);
      this.db.prepare('DELETE FROM pessoas WHERE id = ?').run(pessoaId);
      this.db.prepare('UPDATE eventos SET detalhe = NULL WHERE pessoa_id = ? AND evento != ?').run(pessoaId, 'apagamento');
      this.evento(pessoaId, 'apagamento', 'dados apagados a pedido da pessoa');
      this.db.exec('COMMIT');
      return r;
    } catch (e) { this.db.exec('ROLLBACK'); throw e; }
  }

  private limpar(pessoaId: number, tipos: Tipo[], agora: string): Resumo {
    const resumo: Resumo = { arquivosApagados: 0, cenasApagadas: 0, pedidosParaCancelar: [], videosParaRemover: [] };
    const pedidos = new Set<number>();
    const apagar = (rel: string): void => { try { rmSync(this.dentro(rel), { force: true }); } catch { /* fora da raiz: ignora */ } };
    for (const x of tipos) {
      const arqs = this.db.prepare('SELECT id, caminho FROM arquivos WHERE pessoa_id = ? AND tipo = ? AND apagado_em IS NULL').all(pessoaId, x) as Array<{ id: number; caminho: string }>;
      for (const a of arqs) {
        apagar(a.caminho);
        this.db.prepare('UPDATE arquivos SET apagado_em = ? WHERE id = ?').run(agora, a.id);
        resumo.arquivosApagados++;
        const ders = this.db.prepare('SELECT id, caminho, tipo, pedido_id FROM derivados WHERE arquivo_id = ? AND apagado_em IS NULL').all(a.id) as
          Array<{ id: number; caminho: string; tipo: 'cena' | 'video'; pedido_id: number | null }>;
        for (const d of ders) {
          if (d.pedido_id != null) pedidos.add(d.pedido_id);
          if (d.tipo === 'cena') { apagar(d.caminho); resumo.cenasApagadas++; this.db.prepare('UPDATE derivados SET apagado_em = ? WHERE id = ?').run(agora, d.id); }
          else resumo.videosParaRemover.push(resolve(this.raiz, d.caminho));
        }
      }
    }
    resumo.pedidosParaCancelar = [...pedidos];
    return resumo;
  }

  /** Consentimentos que vencem nos próximos `dias` dias, para pedir renovação. */
  aVencer(dias = 30): Array<{ pessoaId: number; tipo: Tipo; validadeAte: string }> {
    const limite = new Date(this.relogio().getTime() + dias * 86_400_000).toISOString();
    const rows = this.db.prepare('SELECT pessoa_id, tipo, validade_ate FROM consentimentos WHERE revogado_em IS NULL AND validade_ate > ? AND validade_ate <= ?')
      .all(this.agora(), limite) as Array<{ pessoa_id: number; tipo: Tipo; validade_ate: string }>;
    return rows.map((r) => ({ pessoaId: r.pessoa_id, tipo: r.tipo, validadeAte: r.validade_ate }));
  }

  /** Cópia legível dos dados da pessoa (direito de acesso e portabilidade, arts. 15 e 20). */
  exportar(pessoaId: number): unknown {
    const q = (sql: string) => this.db.prepare(sql).all(pessoaId);
    return {
      pessoa: this.db.prepare('SELECT * FROM pessoas WHERE id = ?').get(pessoaId),
      consentimentos: q('SELECT * FROM consentimentos WHERE pessoa_id = ?'),
      arquivos: q('SELECT id, tipo, caminho, apagado_em FROM arquivos WHERE pessoa_id = ?'),
      derivados: q('SELECT id, tipo, caminho, apagado_em FROM derivados WHERE pessoa_id = ?'),
      eventos: q('SELECT quando, evento FROM eventos WHERE pessoa_id = ?'),
    };
  }

  existeArquivo(arquivoId: number): boolean {
    const a = this.db.prepare('SELECT caminho FROM arquivos WHERE id = ?').get(arquivoId) as { caminho: string } | undefined;
    return !!a && existsSync(this.dentro(a.caminho));
  }
}

export interface Resumo {
  arquivosApagados: number;
  cenasApagadas: number;
  pedidosParaCancelar: number[];
  videosParaRemover: string[];
}
