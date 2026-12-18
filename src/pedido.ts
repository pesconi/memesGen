// O pedido como árvore de peças com versões (FABRICA-1; desenho em docs/fabrica.md, 3.2, 3.3 e parte 4).
// Banco próprio (data/pedidos.db), separado da fila do PC. Sem dependências e sem rede: aqui só há regras.
//
// - Cada peça (história, pessoa, cenário, quadro, tomada, montagem) tem versões. Conteúdo, resultado e
//   aprovação de uma versão não mudam mais depois de gravados: o próprio banco recusa.
// - Uma mudança nasce como candidata. A versão aprovada continua valendo até a pessoa aprovar a nova;
//   só então vencem as peças que dependem do que mudou.
// - Num pedido nascido de um modelo do estúdio (src/modelo.ts), as peças comuns já entram prontas, sem custo, e
//   não mudam: quem as troca é o estúdio, numa versão nova do modelo, que só vale para pedidos novos.
// - Uma dependência pode ser de uma parte do conteúdo ("cenas.c2.fala"): mudar outra parte não a atinge.
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { atomico, emMicro, emUsd, Livro } from './gastos.ts';
import type { Registro, Uso } from './consentimento.ts';

export const TIPOS = ['historia', 'pessoa', 'cenario', 'heroi', 'quadro', 'tomada', 'montagem'] as const;
export type TipoPeca = (typeof TIPOS)[number];
export const ESTADOS = ['na_fila', 'gerando', 'conferencia', 'esperando_cliente', 'aprovada', 'vencida'] as const;
export type Estado = (typeof ESTADOS)[number];
export type Conteudo = Record<string, unknown>;

const lista = (xs: readonly string[]): string => xs.map((x) => `'${x}'`).join(',');
const ESQUEMA = `
CREATE TABLE IF NOT EXISTS modelo_versoes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  modelo TEXT NOT NULL,
  numero INTEGER NOT NULL,
  dados TEXT NOT NULL,
  publicada_por TEXT NOT NULL,
  publicada_em TEXT NOT NULL,
  UNIQUE (modelo, numero)
);
CREATE TRIGGER IF NOT EXISTS modelo_imutavel BEFORE UPDATE ON modelo_versoes
BEGIN SELECT RAISE(ABORT, 'versão de modelo publicada não pode ser alterada'); END;
CREATE TRIGGER IF NOT EXISTS modelo_permanente BEFORE DELETE ON modelo_versoes
BEGIN SELECT RAISE(ABORT, 'versão de modelo publicada não pode ser apagada'); END;
CREATE TABLE IF NOT EXISTS pedidos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo TEXT NOT NULL CHECK (length(trim(titulo)) > 0),
  uso TEXT NOT NULL CHECK (uso IN ('privado','publicar','comercial')),
  modelo_versao_id INTEGER REFERENCES modelo_versoes(id),
  criado_em TEXT NOT NULL
);
CREATE TRIGGER IF NOT EXISTS pedido_fica_no_modelo BEFORE UPDATE ON pedidos
WHEN NEW.modelo_versao_id IS NOT OLD.modelo_versao_id
BEGIN SELECT RAISE(ABORT, 'o pedido fica na versão do modelo com que nasceu'); END;
CREATE TABLE IF NOT EXISTS pecas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id),
  chave TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN (${lista(TIPOS)})),
  comum INTEGER NOT NULL DEFAULT 0 CHECK (comum IN (0, 1)),
  vigente_id INTEGER REFERENCES versoes(id),
  UNIQUE (pedido_id, chave)
);
CREATE TABLE IF NOT EXISTS dependencias (
  peca_id INTEGER NOT NULL REFERENCES pecas(id),
  de_id INTEGER NOT NULL REFERENCES pecas(id),
  parte TEXT NOT NULL DEFAULT '',
  espera INTEGER NOT NULL DEFAULT 0 CHECK (espera IN (0, 1)),
  PRIMARY KEY (peca_id, de_id, parte)
);
CREATE TABLE IF NOT EXISTS versoes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  peca_id INTEGER NOT NULL REFERENCES pecas(id),
  numero INTEGER NOT NULL,
  conteudo TEXT NOT NULL,
  custo INTEGER NOT NULL CHECK (custo >= 0),
  estado TEXT NOT NULL DEFAULT 'na_fila' CHECK (estado IN (${lista(ESTADOS)})),
  resultado TEXT,
  motivo TEXT,
  criada_em TEXT NOT NULL,
  aprovada_por TEXT,
  aprovada_em TEXT,
  UNIQUE (peca_id, numero),
  CHECK (estado != 'aprovada' OR (aprovada_por IS NOT NULL AND aprovada_em IS NOT NULL))
);
CREATE TRIGGER IF NOT EXISTS versao_imutavel BEFORE UPDATE ON versoes
WHEN NEW.conteudo IS NOT OLD.conteudo OR NEW.custo IS NOT OLD.custo
  OR NEW.peca_id IS NOT OLD.peca_id OR NEW.numero IS NOT OLD.numero
  OR (OLD.resultado IS NOT NULL AND NEW.resultado IS NOT OLD.resultado)
  OR (OLD.aprovada_em IS NOT NULL AND (NEW.aprovada_em IS NOT OLD.aprovada_em OR NEW.aprovada_por IS NOT OLD.aprovada_por))
BEGIN SELECT RAISE(ABORT, 'versão gravada não pode ser alterada'); END;
CREATE TABLE IF NOT EXISTS historico (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  quando TEXT NOT NULL,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id),
  peca_id INTEGER,
  versao_id INTEGER,
  evento TEXT NOT NULL,
  quem TEXT
);
`;

export function abrirPedidos(caminho: string): DatabaseSync {
  const db = new DatabaseSync(caminho);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;');
  db.exec(ESQUEMA);
  return db;
}

// ---------- formato do arquivo de pedido ----------

/** `espera`: só começa depois de a outra estar aprovada, mas mudar a outra não a refaz nem leva as fotos dela. */
export interface Dependencia { de: string; parte?: string; espera?: boolean }
/**
 * `pronta`: entra já aprovada, sem produção (o que o cliente preencheu, ou plano do estúdio).
 * `comum`: pertence ao modelo do estúdio e não muda dentro do pedido.
 */
export interface DadosPeca { chave: string; tipo: TipoPeca; conteudo: Conteudo; custoUsd: number; depende?: Dependencia[]; pronta?: { por: string; resultado?: string }; comum?: boolean }
export interface DadosPedido { titulo: string; uso: Uso; pecas: DadosPeca[] }

/** Conteúdo de uma peça do tipo "pessoa". `arquivos` são ids do registro de consentimento, nunca caminhos. */
export interface ConteudoPessoa { papel: string; real: boolean; adulto?: boolean; arquivos?: number[] }

/** Compara sem depender da ordem das chaves. */
function canonico(v: unknown): string {
  return JSON.stringify(v, (_, x: unknown) => (x && typeof x === 'object' && !Array.isArray(x)
    ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x)) ?? 'undefined';
}
function parteDe(c: Conteudo, parte: string): unknown {
  let v: unknown = c;
  for (const p of parte ? parte.split('.') : []) {
    if (!v || typeof v !== 'object' || !Object.hasOwn(v, p)) return undefined;
    v = (v as Conteudo)[p];
  }
  return v;
}
/** Saem sempre para um fornecedor, com as fotos das pessoas de que dependem. */
const externa = (t: TipoPeca): boolean => t === 'heroi' || t === 'quadro' || t === 'tomada';
const quadrosDe = (c: Conteudo): string[] => (Array.isArray(c.quadros) ? c.quadros.map(String) : []);

function conferirPessoa(chave: string, c: Conteudo): void {
  if (typeof c.papel !== 'string' || !c.papel.trim()) throw new Error(`${chave}: falta o papel`);
  if (typeof c.real !== 'boolean') throw new Error(`${chave}: diga se é pessoa real ou personagem`);
  if (c.arquivos !== undefined && (!Array.isArray(c.arquivos) || c.arquivos.some((a) => !Number.isInteger(a)))) throw new Error(`${chave}: arquivos devem ser ids do registro`);
  if (!c.real && (c.arquivos as number[] | undefined)?.length) throw new Error(`${chave}: personagem inventado não tem foto`);
  if (c.real && c.adulto !== true) throw new Error(`${chave}: só adultos (docs/fabrica.md, 3.5)`);
}

/** Recusa arquivo de pedido malformado antes de gravar qualquer coisa. */
export function conferirDados(d: DadosPedido): void {
  if (!Array.isArray(d.pecas) || d.pecas.length === 0) throw new Error('pedido sem peças');
  const por = new Map<string, DadosPeca>();
  for (const p of d.pecas) {
    if (!/^[a-z]+(:[a-z0-9-]+)?$/.test(p.chave)) throw new Error(`chave inválida: ${p.chave}`);
    if (por.has(p.chave)) throw new Error(`peça repetida: ${p.chave}`);
    if (!TIPOS.includes(p.tipo)) throw new Error(`${p.chave}: tipo inválido`);
    if (!p.conteudo || typeof p.conteudo !== 'object' || Array.isArray(p.conteudo)) throw new Error(`${p.chave}: conteúdo inválido`);
    if (p.tipo === 'pessoa') conferirPessoa(p.chave, p.conteudo);
    emMicro(p.custoUsd);
    if (p.comum && (!p.pronta?.resultado || p.tipo === 'pessoa' || p.depende?.length)) throw new Error(`${p.chave}: peça comum entra pronta, com resultado, sem pessoa e sem depender do pedido`);
    if (p.pronta && !p.pronta.por.trim()) throw new Error(`${p.chave}: diga quem aprovou`);
    if (p.pronta && p.custoUsd !== 0) throw new Error(`${p.chave}: peça pronta não tem custo no pedido`);
    if (p.pronta && !p.comum && externa(p.tipo)) throw new Error(`${p.chave}: só o estúdio traz imagem ou vídeo pronto`);
    por.set(p.chave, p);
  }
  for (const p of d.pecas) for (const x of p.pronta ? p.depende ?? [] : []) if (!por.get(x.de)?.pronta) throw new Error(`${p.chave}: pronta, mas depende de ${x.de}, que não está`);
  // Dependências existem, apontam para uma parte que existe e não formam círculo.
  const visto = new Map<string, 'aberta' | 'ok'>();
  const visitar = (chave: string): void => {
    if (visto.get(chave) === 'ok') return;
    if (visto.get(chave) === 'aberta') throw new Error(`dependência em círculo em ${chave}`);
    visto.set(chave, 'aberta');
    for (const { de, parte } of por.get(chave)!.depende ?? []) {
      const origem = por.get(de);
      if (!origem) throw new Error(`${chave} depende de ${de}, que não existe`);
      if (parte && parteDe(origem.conteudo, parte) === undefined) throw new Error(`${chave} depende de ${de} → ${parte}, que não existe`);
      visitar(de);
    }
    visto.set(chave, 'ok');
  };
  for (const chave of por.keys()) visitar(chave);
  // Cadeia: cada tomada depende dos quadros que usa e começa no quadro em que a anterior terminou. Com `corte: true`
  // (corte seco) ela começa onde quiser e basta o quadro inicial. A comum já está filmada e não traz quadros.
  const tomadas = d.pecas.filter((p) => p.tipo === 'tomada').sort((a, b) => Number(a.conteudo.ordem) - Number(b.conteudo.ordem));
  tomadas.forEach((t, i) => {
    const qs = quadrosDe(t.conteudo);
    const corte = t.conteudo.corte === true;
    if (t.comum) { if (!corte) throw new Error(`${t.chave}: plano comum entra por corte`); return; }
    if (qs.length < (corte ? 1 : 2)) throw new Error(`${t.chave}: precisa do quadro inicial${corte ? '' : ' e do final'}`);
    for (const q of qs) if (!t.depende?.some((x) => x.de === q && !x.parte && !x.espera)) throw new Error(`${t.chave}: usa ${q} e não depende dele`);
    if (corte) return;
    const fim = i > 0 ? quadrosDe(tomadas[i - 1].conteudo).at(-1) : qs[0];
    if (qs[0] !== fim) throw new Error(`cadeia quebrada: ${t.chave} começa em ${qs[0]} e a anterior termina em ${fim}`);
  });
}

// ---------- operações ----------

interface LinhaPeca { id: number; chave: string; tipo: TipoPeca; comum: number; vigente_id: number | null }
interface LinhaVersao { id: number; peca_id: number; numero: number; conteudo: string; custo: number; estado: Estado; resultado: string | null; motivo: string | null; aprovada_por: string | null; aprovada_em: string | null }

export interface Versao { id: number; numero: number; conteudo: Conteudo; custoUsd: number; estado: Estado; resultado: string | null; motivo: string | null; aprovadaPor: string | null; aprovadaEm: string | null }
export interface Peca { chave: string; tipo: TipoPeca; comum: boolean; estado: Estado; vigente: Versao | null; versoes: Versao[] }

/** `opcoes` = quantas variantes gerar para a pessoa escolher por letra. Sem `conteudo`: refazer igual. */
export interface Mudanca { chave: string; conteudo?: Conteudo; custoUsd?: number; opcoes?: number }
export interface Impacto {
  mudam: string[];
  /** Já estavam feitas (ou em produção) e terão de ser refeitas. */
  refazer: string[];
  /** Dependem da mudança, mas ainda não foram feitas: só se ajusta o pedido, sem perda. */
  ajustar: string[];
  aproveitar: string[];
  /** Quanto a mudança acrescenta ao que já faltava gastar. */
  custoExtraUsd: number;
  /** Tudo o que falta gastar no pedido depois da mudança, sem contar repetições. */
  faltaGastarUsd: number;
  cabeNoTeto: boolean;
  frase: string;
  /** Identifica esta previsão: `propor` só aceita a que a pessoa viu. */
  assinatura: string;
}

const ABERTAS: readonly Estado[] = ['na_fila', 'gerando', 'conferencia', 'esperando_cliente'];
const NOMES: Record<TipoPeca, [string, string]> = {
  historia: ['a história', 'histórias'], pessoa: ['1 pessoa', 'pessoas'], cenario: ['o cenário', 'cenários'],
  heroi: ['o quadro de herói', 'quadros de herói'],
  quadro: ['1 quadro', 'quadros'], tomada: ['1 tomada', 'tomadas'], montagem: ['a montagem', 'montagens'],
};

export class Pedidos {
  readonly livro: Livro;
  private db: DatabaseSync;
  private registro: Pick<Registro, 'podeUsar'>;
  private relogio: () => Date;
  constructor(db: DatabaseSync, registro: Pick<Registro, 'podeUsar'>, relogio: () => Date = () => new Date()) {
    this.db = db;
    this.registro = registro;
    this.relogio = relogio;
    this.livro = new Livro(db, relogio);
  }

  private agora(): string { return this.relogio().toISOString(); }
  private anotar(pedidoId: number, evento: string, x: { peca?: number; versao?: number; quem?: string } = {}): void {
    this.db.prepare('INSERT INTO historico (quando, pedido_id, peca_id, versao_id, evento, quem) VALUES (?,?,?,?,?,?)')
      .run(this.agora(), pedidoId, x.peca ?? null, x.versao ?? null, evento, x.quem ?? null);
  }

  /** Grava um pedido inteiro a partir do arquivo de dados. O teto começa em zero: nada se gasta sem `livro.definirTeto`. */
  criar(d: DadosPedido, modeloVersaoId?: number): number {
    conferirDados(d);
    return atomico(this.db, () => {
      const pedidoId = Number(this.db.prepare('INSERT INTO pedidos (titulo, uso, modelo_versao_id, criado_em) VALUES (?,?,?,?)').run(d.titulo, d.uso, modeloVersaoId ?? null, this.agora()).lastInsertRowid);
      const ids = new Map<string, number>();
      for (const p of d.pecas) {
        const id = Number(this.db.prepare('INSERT INTO pecas (pedido_id, chave, tipo, comum) VALUES (?,?,?,?)').run(pedidoId, p.chave, p.tipo, p.comum ? 1 : 0).lastInsertRowid);
        ids.set(p.chave, id);
        const versaoId = this.novaVersao(id, p.conteudo, emMicro(p.custoUsd));
        if (!p.pronta) continue;
        this.db.prepare("UPDATE versoes SET estado = 'aprovada', resultado = ?, aprovada_por = ?, aprovada_em = ? WHERE id = ?").run(p.pronta.resultado ?? null, p.pronta.por, this.agora(), versaoId);
        this.db.prepare('UPDATE pecas SET vigente_id = ? WHERE id = ?').run(versaoId, id);
        this.anotar(pedidoId, 'entrou_pronta', { peca: id, versao: versaoId, quem: p.pronta.por });
      }
      const ligar = this.db.prepare('INSERT INTO dependencias (peca_id, de_id, parte, espera) VALUES (?,?,?,?)');
      for (const p of d.pecas) for (const x of p.depende ?? []) ligar.run(ids.get(p.chave)!, ids.get(x.de)!, x.parte ?? '', x.espera ? 1 : 0);
      this.anotar(pedidoId, 'pedido_criado');
      return pedidoId;
    });
  }

  private novaVersao(pecaId: number, conteudo: Conteudo, custo: number): number {
    const { n } = this.db.prepare('SELECT COALESCE(MAX(numero), 0) + 1 AS n FROM versoes WHERE peca_id = ?').get(pecaId) as { n: number };
    return Number(this.db.prepare('INSERT INTO versoes (peca_id, numero, conteudo, custo, criada_em) VALUES (?,?,?,?,?)')
      .run(pecaId, n, JSON.stringify(conteudo), custo, this.agora()).lastInsertRowid);
  }

  // ---------- leitura ----------

  private pecasDe(pedidoId: number): LinhaPeca[] {
    const r = this.db.prepare('SELECT id, chave, tipo, comum, vigente_id FROM pecas WHERE pedido_id = ? ORDER BY id').all(pedidoId) as unknown as LinhaPeca[];
    if (r.length === 0) throw new Error(`pedido ${pedidoId} não existe`);
    return r;
  }
  private versoesDe(pecaId: number): LinhaVersao[] {
    return this.db.prepare('SELECT * FROM versoes WHERE peca_id = ? ORDER BY numero').all(pecaId) as unknown as LinhaVersao[];
  }
  private versao(id: number): { v: LinhaVersao; peca: LinhaPeca; pedidoId: number } {
    const v = this.db.prepare('SELECT * FROM versoes WHERE id = ?').get(id) as unknown as LinhaVersao | undefined;
    if (!v) throw new Error(`versão ${id} não existe`);
    const peca = this.db.prepare('SELECT * FROM pecas WHERE id = ?').get(v.peca_id) as unknown as LinhaPeca & { pedido_id: number };
    return { v, peca, pedidoId: peca.pedido_id };
  }

  ver(pedidoId: number): Peca[] {
    return this.pecasDe(pedidoId).map((p) => {
      const linhas = this.versoesDe(p.id);
      const versoes = linhas.map((v): Versao => ({
        id: v.id, numero: v.numero, conteudo: JSON.parse(v.conteudo) as Conteudo, custoUsd: emUsd(v.custo), estado: v.estado,
        resultado: v.resultado, motivo: v.motivo, aprovadaPor: v.aprovada_por, aprovadaEm: v.aprovada_em,
      }));
      const vigente = versoes.find((v) => v.id === p.vigente_id) ?? null;
      // Com uma candidata aberta, o estado da peça é o dela; senão, o da versão que vale.
      const aberta = versoes.findLast((v) => ABERTAS.includes(v.estado));
      return { chave: p.chave, tipo: p.tipo, comum: p.comum === 1, estado: (aberta ?? vigente ?? versoes.at(-1)!).estado, vigente, versoes };
    });
  }

  peca(pedidoId: number, chave: string): Peca {
    const p = this.ver(pedidoId).find((x) => x.chave === chave);
    if (!p) throw new Error(`peça ${chave} não existe no pedido ${pedidoId}`);
    return p;
  }

  // ---------- efeito de uma mudança ----------

  /** Conteúdo em que as dependentes se basearam: a versão que vale ou, antes da primeira aprovação, a primeira. */
  private base(p: LinhaPeca, versoes: LinhaVersao[]): Conteudo {
    return JSON.parse((versoes.find((v) => v.id === p.vigente_id) ?? versoes[0]).conteudo) as Conteudo;
  }

  /** Peças atingidas. Na primeira ligação vale a parte; daí em diante a peça será refeita e atinge todas as suas. */
  private atingidas(pedidoId: number, mudadas: Map<number, { antes: Conteudo; depois: Conteudo }>): Set<number> {
    const ligacoes = this.db.prepare('SELECT d.* FROM dependencias d JOIN pecas p ON p.id = d.peca_id WHERE p.pedido_id = ? AND d.espera = 0').all(pedidoId) as Array<{ peca_id: number; de_id: number; parte: string }>;
    const fora = new Set<number>();
    const pendentes: number[] = [];
    const marcar = (id: number): void => { if (!fora.has(id)) { fora.add(id); pendentes.push(id); } };
    for (const l of ligacoes) {
      const m = mudadas.get(l.de_id);
      if (m && (!l.parte || canonico(parteDe(m.antes, l.parte)) !== canonico(parteDe(m.depois, l.parte)))) marcar(l.peca_id);
    }
    while (pendentes.length) {
      const id = pendentes.pop()!;
      for (const l of ligacoes) if (l.de_id === id) marcar(l.peca_id);
    }
    return fora;
  }

  /** O que ainda falta gastar numa peça, em milionésimos (o que está em produção já está reservado no livro). */
  private falta(p: LinhaPeca, versoes: LinhaVersao[]): number {
    const abertas = versoes.filter((v) => ABERTAS.includes(v.estado));
    if (abertas.length) return abertas.filter((v) => v.estado === 'na_fila').reduce((s, v) => s + v.custo, 0);
    return versoes.find((v) => v.id === p.vigente_id)?.estado === 'aprovada' ? 0 : versoes.at(-1)!.custo;
  }

  /** Responde, sem gravar nada, o que será refeito, o que se aproveita e quanto custa. */
  prever(pedidoId: number, mudancas: Mudanca[]): Impacto {
    if (mudancas.length === 0) throw new Error('nenhuma mudança');
    const pecas = this.pecasDe(pedidoId);
    const versoes = new Map(pecas.map((p) => [p.id, this.versoesDe(p.id)]));
    const mudadas = new Map<number, { antes: Conteudo; depois: Conteudo }>();
    const custoNovo = new Map<number, number>();
    for (const m of mudancas) {
      const p = pecas.find((x) => x.chave === m.chave);
      if (!p) throw new Error(`peça ${m.chave} não existe no pedido ${pedidoId}`);
      if (p.comum) throw new Error(`${m.chave} é do estúdio, igual em todos os pedidos: não muda dentro de um pedido`);
      if (mudadas.has(p.id)) throw new Error(`${m.chave} aparece duas vezes na mudança`);
      const vs = versoes.get(p.id)!;
      const antes = this.base(p, vs);
      const depois = m.conteudo ?? (JSON.parse(vs.at(-1)!.conteudo) as Conteudo);
      if (p.tipo === 'pessoa') conferirPessoa(m.chave, depois);
      if (p.tipo === 'tomada' && canonico([quadrosDe(antes), antes.ordem]) !== canonico([quadrosDe(depois), depois.ordem])) {
        throw new Error(`${m.chave}: mudar a ordem ou os quadros de uma tomada muda a cadeia; ainda não é suportado`);
      }
      const opcoes = m.opcoes ?? 1;
      if (!Number.isInteger(opcoes) || opcoes < 1 || opcoes > 5) throw new Error('de 1 a 5 opções por peça');
      mudadas.set(p.id, { antes, depois });
      custoNovo.set(p.id, opcoes * (m.custoUsd === undefined ? vs.at(-1)!.custo : emMicro(m.custoUsd)));
    }
    const atingidas = this.atingidas(pedidoId, mudadas);
    // Aprovar a origem venceria a candidata da outra: uma de cada vez, a partir do que já foi aprovado.
    const presa = pecas.find((p) => mudadas.has(p.id) && atingidas.has(p.id));
    if (presa) throw new Error(`${presa.chave} depende de outra peça desta mudança: aprove a outra primeiro`);

    let antes = 0; let depois = 0;
    const r = { mudam: [] as string[], refazer: [] as string[], ajustar: [] as string[], aproveitar: [] as string[] };
    const contagem = new Map<TipoPeca, number>();
    for (const p of pecas) {
      const vs = versoes.get(p.id)!;
      const falta = this.falta(p, vs);
      antes += falta;
      if (mudadas.has(p.id)) { r.mudam.push(p.chave); depois += custoNovo.get(p.id)!; continue; }
      if (!atingidas.has(p.id)) { r.aproveitar.push(p.chave); depois += falta; continue; }
      depois += vs.at(-1)!.custo;
      if (vs.some((v) => ['gerando', 'conferencia', 'esperando_cliente', 'aprovada'].includes(v.estado))) {
        r.refazer.push(p.chave);
        contagem.set(p.tipo, (contagem.get(p.tipo) ?? 0) + 1);
      } else r.ajustar.push(p.chave);
    }
    const refeitas = [...contagem].map(([t, n]) => (n === 1 ? NOMES[t][0] : `${n} ${NOMES[t][1]}`));
    const extra = emUsd(depois - antes);
    const corpo = {
      ...r, custoExtraUsd: extra, faltaGastarUsd: emUsd(depois),
      // Mudança que não encarece passa sempre (na etapa do roteiro o teto ainda não cobre o filme); `iniciar` barra o gasto.
      cabeNoTeto: extra <= 0 || emUsd(depois) <= this.livro.saldo(pedidoId).livre,
      frase: refeitas.length ? `Isto refaz ${refeitas.join(', ')}; o resto fica igual.` : 'Isto não refaz nada que já esteja pronto.',
    };
    const assinatura = createHash('sha256').update(canonico([pedidoId, mudancas, corpo])).digest('hex');
    return { ...corpo, assinatura };
  }

  /**
   * Confirma a mudança que a pessoa viu em `prever`. Cria as candidatas; nada vence ainda.
   * Devolve os ids das versões novas, na ordem das mudanças.
   */
  propor(pedidoId: number, mudancas: Mudanca[], assinatura: string, quem: string): number[] {
    return atomico(this.db, () => {
      const impacto = this.prever(pedidoId, mudancas);
      if (impacto.assinatura !== assinatura) throw new Error('o pedido mudou desde a previsão: mostre o efeito de novo');
      if (!impacto.cabeNoTeto) throw new Error('a mudança passa do teto do pedido');
      const novas: number[] = [];
      for (const m of mudancas) {
        const p = this.pecasDe(pedidoId).find((x) => x.chave === m.chave)!;
        const ultima = this.versoesDe(p.id).at(-1)!;
        this.vencer(pedidoId, p.id, ['na_fila'], 'substituída antes de ser feita');
        for (let i = 0; i < (m.opcoes ?? 1); i++) {
          const id = this.novaVersao(p.id, m.conteudo ?? (JSON.parse(ultima.conteudo) as Conteudo), m.custoUsd === undefined ? ultima.custo : emMicro(m.custoUsd));
          this.anotar(pedidoId, 'mudanca_proposta', { peca: p.id, versao: id, quem });
          novas.push(id);
        }
      }
      return novas;
    });
  }

  private vencer(pedidoId: number, pecaId: number, estados: readonly Estado[], motivo: string, menos = 0): void {
    for (const v of this.versoesDe(pecaId)) {
      if (v.id === menos || !estados.includes(v.estado)) continue;
      this.db.prepare("UPDATE versoes SET estado = 'vencida', motivo = ? WHERE id = ?").run(motivo, v.id);
      this.anotar(pedidoId, 'vencida', { peca: pecaId, versao: v.id });
    }
  }

  // ---------- vida de uma versão ----------

  private passar(v: LinhaVersao, de: Estado, para: Estado): void {
    const r = this.db.prepare('UPDATE versoes SET estado = ? WHERE id = ? AND estado = ?').run(para, v.id, de);
    if (r.changes !== 1) throw new Error(`versão ${v.id} está "${v.estado}", e só de "${de}" passa a "${para}"`);
  }

  /**
   * Fotos que esta versão pode levar a um fornecedor. Percorre todas as pessoas de que ela depende, mesmo
   * de longe (uma tomada leva o rosto pelos quadros), e lança erro se faltar a autorização de uma delas.
   * Quem envia usa só esta lista.
   */
  fotosAutorizadas(versaoId: number): number[] {
    const { v, peca, pedidoId } = this.versao(versaoId);
    const { uso } = this.db.prepare('SELECT uso FROM pedidos WHERE id = ?').get(pedidoId) as { uso: Uso };
    const pessoas = this.db.prepare(`WITH RECURSIVE acima(id) AS (
        SELECT ? UNION SELECT d.de_id FROM dependencias d JOIN acima a ON d.peca_id = a.id WHERE d.espera = 0)
      SELECT p.* FROM pecas p JOIN acima a ON a.id = p.id WHERE p.tipo = 'pessoa' ORDER BY p.id`).all(peca.id) as unknown as LinhaPeca[];
    const fotos: number[] = [];
    for (const p of pessoas) {
      const c = (p.id === peca.id ? JSON.parse(v.conteudo) : this.base(p, this.versoesDe(p.id))) as ConteudoPessoa;
      if (!c.real) continue;
      if (!c.arquivos?.length) throw new Error(`${p.chave}: sem foto registrada`);
      for (const a of c.arquivos) {
        const r = this.registro.podeUsar(a, uso, { iaExterna: true });
        if (!r.ok) throw new Error(`${p.chave}: ${r.motivo}`);
        fotos.push(a);
      }
    }
    return fotos;
  }

  /**
   * Única porta para produzir uma versão. Recusa, nesta ordem: peça anterior não aprovada, mudança em aberto
   * que a tornaria inútil, foto sem autorização e gasto acima do teto. Só devolve depois de tudo reservado.
   */
  iniciar(versaoId: number, opcoes: { saldoFornecedorUsd?: number } = {}): { fotos: number[] } {
    return atomico(this.db, () => {
      const { v, peca, pedidoId } = this.versao(versaoId);
      const faltando = this.db.prepare(`SELECT DISTINCT o.chave FROM dependencias d JOIN pecas o ON o.id = d.de_id
        LEFT JOIN versoes w ON w.id = o.vigente_id WHERE d.peca_id = ? AND (w.estado IS NULL OR w.estado != 'aprovada')`).all(peca.id) as Array<{ chave: string }>;
      if (faltando.length) throw new Error(`${peca.chave}: falta aprovar ${faltando.map((f) => f.chave).join(', ')}`);
      for (const outra of this.pecasDe(pedidoId)) {
        if (outra.id === peca.id) continue;
        const vs = this.versoesDe(outra.id);
        for (const c of vs.filter((x) => ABERTAS.includes(x.estado))) {
          const m = new Map([[outra.id, { antes: this.base(outra, vs), depois: JSON.parse(c.conteudo) as Conteudo }]]);
          if (this.atingidas(pedidoId, m).has(peca.id)) throw new Error(`${peca.chave}: espere a decisão sobre a mudança em ${outra.chave}`);
        }
      }
      const externo = v.custo > 0 || externa(peca.tipo);
      const fotos = externo ? this.fotosAutorizadas(versaoId) : [];
      this.passar(v, 'na_fila', 'gerando');
      if (v.custo > 0) this.livro.reservar(pedidoId, emUsd(v.custo), `${peca.chave} v${v.numero}`, { versaoId, ...opcoes });
      this.anotar(pedidoId, 'iniciada', { peca: peca.id, versao: v.id });
      return { fotos };
    });
  }

  /** Geração terminou. Se a versão venceu no meio do caminho, o gasto é registrado e ela continua vencida. */
  concluir(versaoId: number, resultado: string, custoRealUsd?: number): void {
    atomico(this.db, () => {
      const { v, peca, pedidoId } = this.versao(versaoId);
      const reserva = this.livro.reservaDaVersao(versaoId);
      if (reserva) this.livro.cobrar(reserva.id, custoRealUsd ?? reserva.previstoUsd);
      else if (v.estado === 'vencida') return; // trabalho sem custo que venceu no meio: não há o que registrar
      else if (v.estado !== 'gerando') throw new Error(`versão ${v.id} não está em geração`);
      else if (custoRealUsd) throw new Error(`versão ${v.id} tem custo sem reserva`);
      this.db.prepare('UPDATE versoes SET resultado = ? WHERE id = ?').run(resultado, v.id);
      if (v.estado === 'gerando') this.passar(v, 'gerando', 'conferencia');
      this.anotar(pedidoId, 'concluida', { peca: peca.id, versao: v.id });
    });
  }

  /** Geração falhou. `cobradoUsd` ausente = não se sabe: conta o previsto, que é o lado seguro do teto. */
  falhar(versaoId: number, cobradoUsd?: number): void {
    atomico(this.db, () => {
      const { v, peca, pedidoId } = this.versao(versaoId);
      const reserva = this.livro.reservaDaVersao(versaoId);
      if (!reserva && v.estado === 'vencida') return;
      if (!reserva && v.estado !== 'gerando') throw new Error(`versão ${v.id} não está em geração`);
      if (reserva && cobradoUsd === 0) this.livro.cancelar(reserva.id);
      else if (reserva) this.livro.cobrar(reserva.id, cobradoUsd ?? reserva.previstoUsd);
      if (v.estado === 'gerando') this.passar(v, 'gerando', 'na_fila');
      this.anotar(pedidoId, 'falhou', { peca: peca.id, versao: v.id });
    });
  }

  /** Conferência do estúdio, antes de o cliente ver. Reprovada, vence, e a peça precisa de outra proposta. */
  conferir(versaoId: number, ok: boolean, quem: string): void {
    atomico(this.db, () => {
      const { v, peca, pedidoId } = this.versao(versaoId);
      this.passar(v, 'conferencia', ok ? 'esperando_cliente' : 'vencida');
      if (!ok) this.db.prepare("UPDATE versoes SET motivo = 'reprovada na conferência' WHERE id = ?").run(v.id);
      this.anotar(pedidoId, ok ? 'conferida' : 'reprovada', { peca: peca.id, versao: v.id, quem });
    });
  }

  /** A pessoa aprova (ou escolhe uma das opções). A anterior fica guardada e vence o que dependia do que mudou. */
  aprovar(versaoId: number, quem: string): { venceram: string[] } {
    if (!quem.trim()) throw new Error('diga quem aprovou');
    return atomico(this.db, () => {
      const { v, peca, pedidoId } = this.versao(versaoId);
      if (v.estado !== 'esperando_cliente') throw new Error(`versão ${v.id} está "${v.estado}", e só se aprova o que espera o cliente`);
      const antes = this.base(peca, this.versoesDe(peca.id));
      const primeira = peca.vigente_id === null;
      this.vencer(pedidoId, peca.id, [...ABERTAS, 'aprovada'], 'outra versão aprovada', v.id);
      this.db.prepare("UPDATE versoes SET estado = 'aprovada', aprovada_por = ?, aprovada_em = ? WHERE id = ?").run(quem, this.agora(), v.id);
      this.db.prepare('UPDATE pecas SET vigente_id = ? WHERE id = ?').run(v.id, peca.id);
      this.anotar(pedidoId, 'aprovada', { peca: peca.id, versao: v.id, quem });
      const depois = JSON.parse(v.conteudo) as Conteudo;
      // Na primeira aprovação nada que depende dela foi feito ainda. Só história e cenário, que são texto em que
      // os planos seguintes se basearam, os fazem vencer se mudaram; quadro refeito apenas será usado como ficou.
      if (primeira && (canonico(antes) === canonico(depois) || (peca.tipo !== 'historia' && peca.tipo !== 'cenario'))) return { venceram: [] };
      const ids = this.atingidas(pedidoId, new Map([[peca.id, { antes, depois }]]));
      for (const id of ids) this.vencer(pedidoId, id, [...ABERTAS, 'aprovada'], `mudou ${peca.chave}`);
      return { venceram: this.pecasDe(pedidoId).filter((p) => ids.has(p.id)).map((p) => p.chave) };
    });
  }

  /**
   * Fim do prazo de guarda: apaga peças, versões e textos do pedido. Ficam a linha do pedido, sem título, e os
   * registros de dinheiro e de etapas, que não têm dados de ninguém.
   */
  esquecer(pedidoId: number): void {
    atomico(this.db, () => {
      this.db.prepare('UPDATE pecas SET vigente_id = NULL WHERE pedido_id = ?').run(pedidoId);
      for (const t of ['dependencias', 'versoes']) this.db.prepare(`DELETE FROM ${t} WHERE peca_id IN (SELECT id FROM pecas WHERE pedido_id = ?)`).run(pedidoId);
      this.db.prepare('DELETE FROM pecas WHERE pedido_id = ?').run(pedidoId);
      this.db.prepare("UPDATE pedidos SET titulo = 'apagado' WHERE id = ?").run(pedidoId);
      this.anotar(pedidoId, 'apagado');
    });
  }

  /** "Fico com a que já estava": as candidatas vencem e nada mais muda. */
  manter(pedidoId: number, chave: string, quem: string): void {
    atomico(this.db, () => {
      const p = this.pecasDe(pedidoId).find((x) => x.chave === chave);
      if (!p?.vigente_id || this.versao(p.vigente_id).v.estado !== 'aprovada') throw new Error(`${chave} não tem versão aprovada em vigor para manter`);
      this.vencer(pedidoId, p.id, ABERTAS, 'a pessoa manteve a anterior');
      this.anotar(pedidoId, 'mantida', { peca: p.id, versao: p.vigente_id, quem });
    });
  }
}
