// A Sala do Filme (docs/fabrica.md, 3.1 e parte 8): as etapas que o cliente atravessa e as portas do estúdio.
// Só regras, sem rede e sem páginas (src/sala-web.ts). Nada aqui gera imagem ou vídeo, nem cobra.
//
// - O pedido (src/pedido.ts) só nasce quando o cliente fecha a história e as pessoas. Antes disso há um rascunho.
// - As opções A, B e C de uma imagem são versões da mesma peça: aprovar uma vence as outras.
// - "Registrar a tarefa" é `Pedidos.iniciar`: confere a ordem, as autorizações e o teto e reserva o valor. Quem produz é
//   o estúdio, fora daqui, e anexa o arquivo.
// - O cliente só vê o que tem laudo aprovado do arquivo exato e foi liberado por uma pessoa do estúdio.
import { createHmac, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { dentroDaRaiz } from './acabamento.ts';
import { gravesAbertos, sha, type Laudo } from './auditor.ts';
import { abrirRegistro, Registro, USOS, type Uso } from './consentimento.ts';
import { atomico, emMicro, type Saldo } from './gastos.ts';
import { conferirTextos, Modelos, type Modelo } from './modelo.ts';
import { linha, type Idioma } from './montagem.ts';
import { valores, type Valores } from './orcamento.ts';
import { abrirPedidos, Pedidos, type Mudanca, type Peca, type TipoPeca, type Versao } from './pedido.ts';
import { conferirApresentacao, type Apresentacao } from './sala-apresentacao.ts';
import { limparFoto, tipoDe } from './sala-arquivos.ts';
import { Links } from './sala-links.ts';

const ESQUEMA = `
CREATE TABLE IF NOT EXISTS salas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  modelo TEXT NOT NULL,
  titulo TEXT NOT NULL,
  uso TEXT NOT NULL,
  idioma TEXT NOT NULL,
  teto REAL NOT NULL CHECK (teto >= 0),
  textos TEXT NOT NULL DEFAULT '{}',
  historia_em TEXT,
  pedido_id INTEGER UNIQUE REFERENCES pedidos(id),
  previa_liberada TEXT,
  previa_aprovada TEXT,
  entrega_versao INTEGER,
  entregue_em TEXT,
  criada_em TEXT NOT NULL,
  movida_em TEXT NOT NULL,
  apagada_em TEXT
);
CREATE TABLE IF NOT EXISTS sala_pessoas (
  sala_id INTEGER NOT NULL REFERENCES salas(id),
  papel TEXT NOT NULL,
  registro_id INTEGER NOT NULL,
  PRIMARY KEY (sala_id, papel)
);
CREATE TABLE IF NOT EXISTS sala_fotos (
  arquivo_id INTEGER PRIMARY KEY,
  sala_id INTEGER NOT NULL REFERENCES salas(id),
  papel TEXT NOT NULL,
  caminho TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sala_laudos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sala_id INTEGER NOT NULL REFERENCES salas(id),
  versao_id INTEGER NOT NULL,
  ok INTEGER NOT NULL CHECK (ok IN (0, 1)),
  impressao TEXT NOT NULL,
  quem TEXT NOT NULL,
  resumo TEXT NOT NULL,
  quando TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sala_mudancas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sala_id INTEGER NOT NULL REFERENCES salas(id),
  chave TEXT NOT NULL,
  versao_id INTEGER,
  x REAL, y REAL, segundo REAL,
  motivo TEXT NOT NULL,
  estado TEXT NOT NULL CHECK (estado IN ('aberta', 'decidir', 'atendida', 'recusada')),
  quando TEXT NOT NULL
);`;

export const VERSAO_TERMO = 'sala-2026-12-18';
export const DIAS_GUARDA = 30;
export const FOTOS_MAX = 6;
export const MOTIVO_MAX = 400;

/** Erro que a pessoa pode resolver. A página traduz o código; a mensagem é para o painel e os testes. */
export class ErroSala extends Error {
  codigo: string;
  constructor(codigo: string, mensagem = codigo) { super(mensagem); this.codigo = codigo; }
}
function exigir(ok: unknown, codigo: string, mensagem?: string): asserts ok { if (!ok) throw new ErroSala(codigo, mensagem); }
function exigirQuem(quem: unknown): asserts quem is string { exigir(typeof quem === 'string' && quem.trim(), 'quem', 'diga o seu nome'); }

export const ETAPAS = ['historia', 'pessoas', 'heroi', 'storyboard', 'previa', 'pagamento', 'filme', 'entrega'] as const;
export type NomeEtapa = (typeof ETAPAS)[number];
export type Vez = 'cliente' | 'estudio';
export interface Etapa { nome: NomeEtapa; estado: 'feita' | 'atual' | 'depois' | 'desligada'; vez: Vez | null }

/** O que uma pessoa confere no vídeo: o auditor só cobre roteiro e imagens (docs/fabrica.md, 5.3 e 5.4). */
export const CONFERENCIA = {
  tomada: ['Olhei o clipe inteiro, devagar', 'Mãos, braços e objetos certos do começo ao fim', 'Rosto igual ao do quadro aprovado', 'Nenhum corte que não foi pedido'],
  montagem: ['Olhei o filme inteiro, com som', 'Cada ação da história é vista acontecer', 'Nome e textos iguais aos aprovados', 'Aparece "Feito com IA"'],
} as const;

const EM_OBRA = ['na_fila', 'gerando', 'conferencia'];
const no = (p: Peca, estado: string): Versao[] => p.versoes.filter((v) => v.estado === estado);
const emObra = (p: Peca): boolean => p.versoes.some((v) => EM_OBRA.includes(v.estado));
const fechada = (p: Peca): boolean => p.vigente?.estado === 'aprovada' && !emObra(p) && no(p, 'esperando_cliente').length === 0;
const eImagem = (t: TipoPeca): boolean => t === 'heroi' || t === 'quadro';
const clipeDoQuadro = (chave: string): string => chave.replace(/^quadro:/, '').replace(/-\d+$/, '');

interface LinhaSala {
  id: number; modelo: string; titulo: string; uso: Uso; idioma: Idioma; teto: number; textos: string; historia_em: string | null; pedido_id: number | null;
  previa_liberada: string | null; previa_aprovada: string | null; entrega_versao: number | null; entregue_em: string | null; criada_em: string; movida_em: string; apagada_em: string | null;
}

export type Alvo =
  | { tipo: 'imagem'; versao: number; x?: number; y?: number; motivo: string }
  | { tipo: 'textos'; textos: Record<string, string> }
  | { tipo: 'filme'; segundo: number; que: 'cena' | 'resto'; motivo: string };
/** O efeito de uma mudança nas palavras do cliente: quantas coisas se refazem. `decidir` = o estúdio responde antes. */
export interface Efeito { imagens: number; cenas: number; filme: boolean; custo: 'nenhum' | 'estudio'; decidir: boolean; assinatura: string }
export interface MudancaPedida { id: number; chave: string; versao: number | null; x: number | null; y: number | null; segundo: number | null; motivo: string; estado: 'aberta' | 'decidir' | 'atendida' | 'recusada'; quando: string }
export interface Pendencia { chave: string; tipo: TipoPeca | 'previa' | 'entrega'; acao: 'registrar' | 'anexar' | 'conferir' | 'refazer' | 'liberar'; custoUsd?: number }

interface Plano { chave: string; mudanca: Mudanca | null; motivo: string; versao?: number; x?: number; y?: number; segundo?: number }

export class Salas {
  readonly pedidos: Pedidos;
  readonly modelos: Modelos;
  readonly registro: Registro;
  readonly links: Links;
  readonly pasta: string;
  readonly raiz: string;
  private db: DatabaseSync;
  private registroDb: DatabaseSync;
  private relogio: () => Date;
  private segredo = randomBytes(32);
  private precos: Valores;

  /** `pasta`: bancos, fotos e resultados, fora do Git. `raiz`: o projeto, de onde vêm os textos e desenhos de cada modelo. */
  constructor(o: { pasta: string; raiz: string; relogio?: () => Date; precos?: Valores }) {
    this.pasta = resolve(o.pasta);
    this.raiz = realpathSync(resolve(o.raiz));
    this.relogio = o.relogio ?? (() => new Date());
    this.precos = o.precos ?? valores();
    mkdirSync(this.pasta, { recursive: true });
    this.db = abrirPedidos(join(this.pasta, 'pedidos.db'));
    this.registroDb = abrirRegistro(join(this.pasta, 'consentimento.db'));
    for (const b of [this.db, this.registroDb]) b.exec('PRAGMA secure_delete = ON'); // o apagado é sobrescrito com zeros
    this.registro = new Registro(this.registroDb, this.pasta, this.relogio);
    this.pedidos = new Pedidos(this.db, this.registro, this.relogio);
    this.modelos = new Modelos(this.db, this.pedidos, this.relogio);
    this.db.exec(ESQUEMA);
    this.links = new Links(this.db, this.relogio);
  }
  fechar(): void { this.db.close(); this.registroDb.close(); }

  // ---------- base ----------

  private agora(): string { return this.relogio().toISOString(); }
  private sala(id: number): LinhaSala {
    const s = this.db.prepare('SELECT * FROM salas WHERE id = ?').get(id) as unknown as LinhaSala | undefined;
    exigir(s && !s.apagada_em, 'nao_existe', `a sala ${id} não existe ou já foi apagada`);
    return s;
  }
  private mudar(id: number, campos: Partial<Omit<LinhaSala, 'id'>> = {}): void {
    const c = { ...campos, movida_em: this.agora() };
    this.db.prepare(`UPDATE salas SET ${Object.keys(c).map((k) => `${k} = ?`).join(', ')} WHERE id = ?`).run(...Object.values(c), id);
  }
  private modeloDe(s: LinhaSala): Modelo { return s.pedido_id ? this.modelos.doPedido(s.pedido_id).modelo : this.modelos.atual(s.modelo).modelo; }
  apresentacao(id: string): Apresentacao {
    if (!/^[a-z0-9-]+$/.test(id)) throw new Error('modelo inválido');
    return JSON.parse(readFileSync(join(this.raiz, 'dados', 'sala', id, 'apresentacao.json'), 'utf8')) as Apresentacao;
  }
  private pedidoDe(s: LinhaSala): number { exigir(s.pedido_id, 'cedo', 'o cliente ainda não fechou a história e as pessoas'); return s.pedido_id; }
  private pecas(s: LinhaSala): Peca[] { return s.pedido_id ? this.pedidos.ver(s.pedido_id) : []; }
  private gravar(salaId: number, bytes: Buffer, pasta: 'fotos' | 'saida', ext: string): string {
    const rel = `pedidos/${salaId}/${pasta}/${randomBytes(12).toString('hex')}.${ext}`;
    mkdirSync(join(this.pasta, `pedidos/${salaId}/${pasta}`), { recursive: true });
    writeFileSync(join(this.pasta, rel), bytes, { flag: 'wx' });
    return rel;
  }
  private emDisco(rel: string): string {
    const abs = dentroDaRaiz(this.pasta, rel);
    exigir(existsSync(abs), 'nao_existe');
    return abs;
  }

  // ---------- estúdio: abrir ----------

  abrir(e: { modelo: string; titulo: string; idioma: Idioma; uso: Uso; tetoUsd: number; dias?: number }): { salaId: number; codigo: string; expiraEm: string } {
    const { modelo } = this.modelos.atual(e.modelo);
    conferirApresentacao(this.apresentacao(modelo.id), modelo);
    exigir(typeof e.titulo === 'string' && e.titulo.trim() && e.titulo.length <= 80, 'titulo', 'dê um título de até 80 letras');
    exigir(modelo.idiomas.includes(e.idioma), 'idioma', `este filme não existe em ${e.idioma}`);
    exigir(USOS.includes(e.uso), 'uso', 'uso inválido');
    emMicro(e.tetoUsd);
    return atomico(this.db, () => {
      const agora = this.agora();
      const salaId = Number(this.db.prepare('INSERT INTO salas (modelo, titulo, uso, idioma, teto, criada_em, movida_em) VALUES (?,?,?,?,?,?,?)')
        .run(modelo.id, e.titulo.trim(), e.uso, e.idioma, e.tetoUsd, agora, agora).lastInsertRowid);
      const { codigo, expiraEm } = this.links.criar(salaId, e.dias);
      return { salaId, codigo, expiraEm };
    });
  }
  novoLink(salaId: number, dias?: number): { codigo: string; expiraEm: string } { this.sala(salaId); return this.links.criar(salaId, dias); }

  definirTeto(salaId: number, usd: number, quem: string): void {
    emMicro(usd);
    exigirQuem(quem);
    const s = this.sala(salaId);
    atomico(this.db, () => {
      this.mudar(salaId, { teto: usd });
      if (s.pedido_id) this.pedidos.livro.definirTeto(s.pedido_id, usd, quem, 'mudado no painel');
    });
  }

  // ---------- cliente: história e pessoas ----------

  private conferirTextos(m: Modelo, textos: unknown): asserts textos is Record<string, string> {
    exigir(textos && typeof textos === 'object' && !Array.isArray(textos), 'texto_invalido');
    try { conferirTextos(m, textos as Record<string, string>); } catch (e) { throw new ErroSala('texto_invalido', (e as Error).message); }
  }
  private rascunho(salaId: number): LinhaSala { const s = this.sala(salaId); exigir(!s.pedido_id, 'ja_fechado'); return s; }

  salvarHistoria(salaId: number, textos: Record<string, string>): void {
    this.conferirTextos(this.modeloDe(this.rascunho(salaId)), textos);
    this.mudar(salaId, { textos: JSON.stringify(textos), historia_em: this.agora() });
  }

  private fotosDe(salaId: number, papel?: string): { arquivo_id: number; papel: string; caminho: string }[] {
    return this.db.prepare('SELECT * FROM sala_fotos WHERE sala_id = ? AND (? IS NULL OR papel = ?) ORDER BY arquivo_id').all(salaId, papel ?? null, papel ?? null) as never;
  }
  private pessoaDe(salaId: number, papel: string): number | undefined {
    return (this.db.prepare('SELECT registro_id FROM sala_pessoas WHERE sala_id = ? AND papel = ?').get(salaId, papel) as { registro_id: number } | undefined)?.registro_id;
  }

  /** A autorização vem antes da primeira foto: sem ela, nenhuma foto entra no nosso disco. */
  autorizar(salaId: number, papel: string, c: { apelido: string; adulto: boolean; aceitou: boolean }): void {
    const s = this.rascunho(salaId);
    exigir(s.historia_em, 'cedo');
    exigir(Object.hasOwn(this.modeloDe(s).papeis, papel), 'nao_existe');
    exigir(!this.pessoaDe(salaId, papel), 'ja_autorizada');
    exigir(typeof c.apelido === 'string' && /^[\p{L}\p{M}\p{N} .'’-]{1,40}$/u.test(c.apelido) && c.apelido.trim(), 'nome_invalido');
    exigir(c.adulto === true, 'so_adultos');
    exigir(c.aceitou === true, 'falta_autorizacao');
    const registroId = this.registro.cadastrarPessoa({ apelido: c.apelido, adulto: true });
    this.registro.conceder({
      pessoaId: registroId, tipo: 'imagem', finalidade: 'aparecer no filme deste pedido', usos: [s.uso], iaExterna: true,
      versaoTermo: VERSAO_TERMO, prova: `confirmado na página do pedido, sala ${salaId}`,
    });
    this.db.prepare('INSERT INTO sala_pessoas (sala_id, papel, registro_id) VALUES (?,?,?)').run(salaId, papel, registroId);
    this.mudar(salaId);
  }

  receberFoto(salaId: number, papel: string, bytes: Buffer): number {
    this.rascunho(salaId);
    const pessoa = this.pessoaDe(salaId, papel);
    exigir(pessoa, 'falta_autorizacao');
    exigir(this.fotosDe(salaId, papel).length < FOTOS_MAX, 'fotos_demais');
    const caminho = this.gravar(salaId, limparFoto(bytes), 'fotos', 'jpg');
    const id = this.registro.registrarArquivo(pessoa, 'imagem', caminho);
    this.db.prepare('INSERT INTO sala_fotos (arquivo_id, sala_id, papel, caminho) VALUES (?,?,?,?)').run(id, salaId, papel, caminho);
    this.mudar(salaId);
    return id;
  }
  tirarFoto(salaId: number, arquivoId: number): void {
    this.rascunho(salaId);
    exigir(this.fotosDe(salaId).some((f) => f.arquivo_id === arquivoId), 'nao_existe');
    this.registro.apagarArquivo(arquivoId);
    this.db.prepare('DELETE FROM sala_fotos WHERE arquivo_id = ?').run(arquivoId);
  }
  /** A pessoa saiu do filme antes de ele começar: some do registro, com as fotos. */
  tirarPessoa(salaId: number, papel: string): void {
    this.rascunho(salaId);
    const id = this.pessoaDe(salaId, papel);
    exigir(id, 'nao_existe');
    this.esquecerPessoa(salaId, papel, id);
  }
  private esquecerPessoa(salaId: number, papel: string, registroId: number): void {
    this.registro.apagarPessoa(registroId);
    this.db.prepare('DELETE FROM sala_fotos WHERE sala_id = ? AND papel = ?').run(salaId, papel);
    this.db.prepare('DELETE FROM sala_pessoas WHERE sala_id = ? AND papel = ?').run(salaId, papel);
  }

  /** "Está tudo certo, podem começar": o pedido nasce. */
  fecharPessoas(salaId: number): void {
    const s = this.rascunho(salaId);
    exigir(s.historia_em, 'cedo');
    const pessoas = Object.fromEntries(Object.keys(this.modeloDe(s).papeis).map((p) => {
      const arquivos = this.fotosDe(salaId, p).map((f) => f.arquivo_id);
      exigir(this.pessoaDe(salaId, p) && arquivos.length > 0, 'faltam_fotos');
      return [p, { adulto: true, arquivos }];
    }));
    atomico(this.db, () => {
      const pedidoId = this.modelos.criarPedido(s.modelo, { titulo: s.titulo, uso: s.uso, idioma: s.idioma, textos: JSON.parse(s.textos) as Record<string, string>, pessoas }, this.precos, 'cliente');
      this.pedidos.livro.definirTeto(pedidoId, s.teto, 'estúdio', 'definido ao abrir o pedido');
      this.mudar(salaId, { pedido_id: pedidoId });
    });
  }

  // ---------- etapas ----------

  /** A prévia vale para este conjunto de imagens. Mudou uma, ela volta a ser conferida e aprovada. */
  private basePrevia(ps: Peca[]): string { return sha(JSON.stringify(ps.filter((p) => p.tipo === 'quadro').map((p) => [p.vigente?.id, p.vigente?.estado]))); }

  etapas(salaId: number): Etapa[] { const s = this.sala(salaId); return this.etapasDe(s, this.pecas(s)); }
  private etapasDe(s: LinhaSala, ps: Peca[]): Etapa[] {
    const de = (t: TipoPeca): Peca[] => ps.filter((p) => p.tipo === t && !p.comum);
    /** É a vez do cliente se algo já liberado espera por ele; senão, do estúdio. */
    const vez = (x: Peca[]): Vez => (x.some((p) => !emObra(p) && no(p, 'esperando_cliente').length) ? 'cliente' : 'estudio');
    const todas = (x: Peca[]): boolean => x.length > 0 && x.every(fechada);
    const base = this.basePrevia(ps), filme = de('montagem');
    const feito: Record<NomeEtapa, [feita: boolean, vez: Vez]> = {
      historia: s.pedido_id ? [todas(de('historia')), vez(de('historia'))] : [!!s.historia_em, 'cliente'],
      pessoas: [!!s.pedido_id, 'cliente'],
      heroi: [todas(de('heroi')), vez(de('heroi'))],
      storyboard: [todas(de('quadro')), this.storyboardPronto(ps) ? vez(de('quadro')) : 'estudio'],
      previa: [s.previa_aprovada === base, s.previa_liberada === base ? 'cliente' : 'estudio'],
      pagamento: [false, 'estudio'],
      filme: [todas(de('tomada')) && todas(filme), de('tomada').some(emObra) ? 'estudio' : vez(filme)],
      entrega: [s.entrega_versao !== null && s.entrega_versao === filme[0]?.vigente?.id, 'estudio'],
    };
    let achou = false;
    return ETAPAS.filter((n) => n !== 'heroi' || this.modeloDe(s).heroi).map((nome): Etapa => {
      if (nome === 'pagamento') return { nome, estado: 'desligada', vez: null };
      if (achou) return { nome, estado: 'depois', vez: null };
      const [feita, deQuem] = feito[nome];
      if (feita) return { nome, estado: 'feita', vez: null };
      achou = true;
      return { nome, estado: 'atual', vez: deQuem };
    });
  }
  private atual(s: LinhaSala, ps = this.pecas(s)): Etapa | undefined { return this.etapasDe(s, ps).find((e) => e.estado === 'atual'); }
  /** O cliente recebe a história em imagens inteira, nunca aos pedaços. */
  private storyboardPronto(ps: Peca[]): boolean {
    return ps.filter((p) => p.tipo === 'quadro').every((p) => p.vigente?.estado === 'aprovada' || no(p, 'esperando_cliente').length > 0);
  }
  /** Só o que já foi liberado. É a única lista de onde sai arquivo para o cliente. */
  private visiveis(ps: Peca[]): Map<number, Versao> {
    const storyboard = this.storyboardPronto(ps);
    return new Map(ps.filter((p) => p.tipo === 'heroi' || p.tipo === 'montagem' || (p.tipo === 'quadro' && storyboard))
      .flatMap((p) => p.versoes.filter((v) => v.estado === 'esperando_cliente' || (v.estado === 'aprovada' && v.id === p.vigente?.id)))
      .map((v) => [v.id, v]));
  }

  // ---------- cliente: ver ----------

  /** Tudo o que a página mostra. Não leva custo, teto, caminho, laudo nem motivo interno. */
  verCliente(salaId: number) {
    const s = this.sala(salaId), m = this.modeloDe(s), ps = this.pecas(s), a = this.apresentacao(m.id).idiomas[s.idioma]!;
    const historia = ps.find((p) => p.tipo === 'historia'), textoNovo = historia && no(historia, 'esperando_cliente').at(-1);
    const textos = (historia?.vigente?.conteudo.textos ?? JSON.parse(s.textos)) as Record<string, string>;
    const momento = (clipe: string) => {
      const { titulo, texto } = a.momentos[clipe]!;
      return { titulo, texto: texto.replace(/\{([a-z]+)\}/g, (_, k: string) => textos[k] ?? '…') };
    };
    const visiveis = this.visiveis(ps), base = this.basePrevia(ps);
    const opcoes = (p: Peca) => ({
      chave: p.chave, emAjuste: emObra(p),
      escolhida: p.vigente?.estado === 'aprovada' ? p.vigente.id : null,
      opcoes: p.versoes.filter((v) => visiveis.has(v.id)).map((v) => ({ versao: v.id, nova: v.estado === 'esperando_cliente' })),
    });
    const quadros = ps.filter((p) => p.tipo === 'quadro').map((p) => ({ ...opcoes(p), ...momento(clipeDoQuadro(p.chave)) }));
    const heroi = ps.find((p) => p.tipo === 'heroi'), filme = ps.find((p) => p.tipo === 'montagem'), mudancas = this.mudancas(salaId);
    return {
      idioma: s.idioma, titulo: a.titulo, sinopse: a.sinopse, etapas: this.etapasDe(s, ps), fechado: !!s.pedido_id,
      campos: Object.entries(m.textos).map(([chave, t]) => ({ chave, ...a.textos[chave]!, max: t.max, valor: textos[chave] ?? '' })),
      textoNovo: textoNovo ? { versao: textoNovo.id, textos: textoNovo.conteudo.textos as Record<string, string> } : null,
      textoEmLeitura: !!historia && emObra(historia),
      textoRecusado: mudancas.find((x) => x.chave === 'historia')?.estado === 'recusada',
      pessoas: Object.keys(m.papeis).map((papel) => ({ papel, ...a.papeis[papel]!, autorizada: !!this.pessoaDe(salaId, papel), fotos: this.fotosDe(salaId, papel).map((f) => f.arquivo_id) })),
      fotosMax: FOTOS_MAX,
      heroi: heroi && opcoes(heroi).opcoes.length ? { ...opcoes(heroi), titulo: a.heroi!, texto: '' } : null,
      quadros: quadros.every((q) => q.opcoes.length) ? quadros : [],
      previa: s.pedido_id && (s.previa_liberada === base || s.previa_aprovada === base) ? {
        base, aprovada: s.previa_aprovada === base,
        cenas: Object.entries(m.clipes).map(([clipe, c]) => ({
          ...momento(clipe), segundos: c.segundos, cena: c.origem === 'comum' ? clipe : null,
          quadros: ps.filter((p) => p.tipo === 'quadro' && clipeDoQuadro(p.chave) === clipe).map((p) => ({ chave: p.chave, versao: p.vigente!.id })),
        })),
      } : null,
      filme: filme && opcoes(filme).opcoes.length ? opcoes(filme) : null,
      entregue: !!s.entregue_em && visiveis.has(s.entrega_versao!) ? s.entrega_versao : null,
      apagaEm: this.apagaEm(s),
      mudancaRecebida: mudancas.some((x) => x.estado === 'aberta' && x.chave !== 'historia'),
      emAnalise: mudancas.some((x) => x.estado === 'decidir'),
    };
  }

  arquivoParaCliente(salaId: number, versaoId: number): string {
    const v = this.visiveis(this.pecas(this.sala(salaId))).get(versaoId);
    exigir(v?.resultado, 'nao_existe');
    return this.emDisco(v.resultado);
  }
  fotoParaCliente(salaId: number, arquivoId: number): string {
    this.sala(salaId);
    const f = this.fotosDe(salaId).find((x) => x.arquivo_id === arquivoId);
    exigir(f, 'nao_existe');
    return this.emDisco(f.caminho);
  }
  /** Capa do modelo ou imagem de uma cena do estúdio: iguais para todos. */
  imagemDoModelo(salaId: number, nome: string): string {
    const a = this.apresentacao(this.modeloDe(this.sala(salaId)).id);
    const arquivo = nome === 'capa' ? a.capa : Object.hasOwn(a.cenas, nome) ? a.cenas[nome] : undefined;
    exigir(arquivo, 'nao_existe');
    return dentroDaRaiz(join(this.raiz, 'dados', 'sala', a.modelo), arquivo);
  }

  // ---------- cliente: aprovar ----------

  /** Aprova as versões escolhidas, todas ou nenhuma. */
  aprovar(salaId: number, versoes: number[]): void {
    const s = this.sala(salaId), pedidoId = this.pedidoDe(s);
    exigir(Array.isArray(versoes) && versoes.length > 0 && versoes.length <= 60 && new Set(versoes).size === versoes.length && versoes.every(Number.isInteger), 'nao_existe');
    atomico(this.db, () => {
      for (const id of versoes) {
        const ps = this.pecas(s), p = ps.find((x) => x.versoes.some((v) => v.id === id)), v = p?.versoes.find((x) => x.id === id);
        exigir(p && v && (p.tipo === 'historia' || this.visiveis(ps).has(id)), 'nao_existe');
        if (v.estado === 'aprovada') this.pedidos.manter(pedidoId, p.chave, 'cliente'); // "fico com a que já tinha"
        else {
          exigir(v.estado === 'esperando_cliente', 'mudou');
          this.repor(pedidoId, this.pedidos.aprovar(id, 'cliente').venceram);
        }
        this.db.prepare("UPDATE sala_mudancas SET estado = 'atendida' WHERE sala_id = ? AND chave = ? AND estado != 'recusada'").run(salaId, p.chave);
      }
      this.mudar(salaId);
    });
  }
  /** O que venceu volta para a fila com o mesmo conteúdo. Se não couber no teto, fica vencido e o painel avisa. */
  private repor(pedidoId: number, chaves: string[]): void {
    for (const chave of this.pedidos.ver(pedidoId).map((p) => p.chave).filter((c) => chaves.includes(c))) {
      const i = this.pedidos.prever(pedidoId, [{ chave }]);
      if (i.cabeNoTeto) this.pedidos.propor(pedidoId, [{ chave }], i.assinatura, 'estúdio');
    }
  }
  /** "Fico com o texto que já estava." */
  manterTexto(salaId: number): void { this.pedidos.manter(this.pedidoDe(this.sala(salaId)), 'historia', 'cliente'); this.mudar(salaId); }
  aprovarPrevia(salaId: number, base: string): void {
    const s = this.sala(salaId), ps = this.pecas(s);
    exigir(typeof base === 'string' && this.atual(s, ps)?.nome === 'previa' && s.previa_liberada === base && base === this.basePrevia(ps), 'mudou');
    this.mudar(salaId, { previa_aprovada: base });
  }

  // ---------- cliente: pedir mudança ----------

  private planejar(s: LinhaSala, alvo: Alvo): Plano {
    const pedidoId = this.pedidoDe(s), m = this.modeloDe(s), ps = this.pecas(s), visiveis = this.visiveis(ps);
    exigir(!s.entregue_em, 'ja_entregue'); // reabrir um filme entregue é conversa com o estúdio
    const numero = (v: unknown, max: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max;
    const livre = (chave: string, ver: boolean): Peca => {
      const p = ps.find((x) => x.chave === chave);
      exigir(p && (!ver || p.versoes.some((v) => visiveis.has(v.id))), 'nao_existe');
      exigir(!emObra(p), 'em_ajuste');
      return p;
    };
    if (alvo?.tipo === 'textos') {
      this.conferirTextos(m, alvo.textos);
      livre('historia', false);
      return { chave: 'historia', mudanca: this.modelos.mudancaDeTextos(pedidoId, alvo.textos), motivo: '' };
    }
    exigir(typeof alvo?.motivo === 'string' && alvo.motivo.trim() && alvo.motivo.length <= MOTIVO_MAX, 'falta_motivo');
    const motivo = alvo.motivo.trim();
    if (alvo.tipo === 'imagem') {
      // A versão diz em qual das opções a pessoa tocou: sem isso o estúdio não sabe o que o ponto mostra.
      const p = ps.find((x) => x.versoes.some((v) => v.id === alvo.versao));
      exigir(p && eImagem(p.tipo) && visiveis.has(alvo.versao), 'nao_existe');
      livre(p.chave, true);
      exigir((alvo.x === undefined && alvo.y === undefined) || (numero(alvo.x, 1) && numero(alvo.y, 1)), 'ponto_invalido');
      return { chave: p.chave, mudanca: { chave: p.chave, opcoes: m.producao.variantes, custoUsd: this.precos.imagemClienteUsd }, motivo, versao: alvo.versao, x: alvo.x, y: alvo.y };
    }
    const segundo = alvo.segundo;
    exigir(alvo.tipo === 'filme' && numero(segundo, 7200), 'ponto_invalido');
    livre('montagem', true);
    if (alvo.que !== 'cena') return { chave: 'montagem', mudanca: { chave: 'montagem' }, motivo, segundo };
    const { clipe } = linha(m.montagem.planos).findLast((x) => x.em / m.montagem.fps <= segundo)!.p;
    // Cena do estúdio é igual para todos: quem decide o que dá para fazer é uma pessoa.
    if (m.clipes[clipe]!.origem === 'comum') return { chave: 'montagem', mudanca: null, motivo, segundo };
    const { chave } = livre(`tomada:${clipe}`, false);
    return { chave, mudanca: { chave }, motivo, segundo };
  }

  /** `interna` é a assinatura do pedido, feita também com os custos: o cliente só recebe um selo dela, de onde não se tira o valor. */
  private efeito(s: LinhaSala, mudanca: Mudanca | null): { efeito: Efeito; interna: string } {
    if (!mudanca) return { efeito: { imagens: 0, cenas: 0, filme: false, custo: 'nenhum', decidir: true, assinatura: 'decidir' }, interna: '' };
    const i = this.pedidos.prever(this.pedidoDe(s), [mudanca]), tipos = new Map(this.pecas(s).map((p) => [p.chave, p.tipo]));
    const refeitas = [...i.mudam, ...i.refazer].map((c) => tipos.get(c)!), conta = (...ts: TipoPeca[]): number => refeitas.filter((t) => ts.includes(t)).length;
    const efeito: Efeito = {
      imagens: conta('heroi', 'quadro'), cenas: conta('tomada'), filme: conta('montagem') > 0,
      custo: i.custoExtraUsd > 0 ? 'estudio' : 'nenhum', decidir: !i.cabeNoTeto,
      assinatura: createHmac('sha256', this.segredo).update(i.assinatura).digest('hex'),
    };
    return { efeito, interna: i.assinatura };
  }

  /** Diz o que a mudança refaz e se tem custo. Não grava nada. */
  preverMudanca(salaId: number, alvo: Alvo): Efeito { const s = this.sala(salaId); return this.efeito(s, this.planejar(s, alvo).mudanca).efeito; }

  /** Confirma a mudança cujo efeito a pessoa viu. Nada aprovado se perde até ela aprovar a versão nova. */
  pedirMudanca(salaId: number, alvo: Alvo, assinatura: string): Efeito {
    const s = this.sala(salaId);
    return atomico(this.db, () => {
      const p = this.planejar(s, alvo), { efeito: e, interna } = this.efeito(s, p.mudanca);
      exigir(e.assinatura === assinatura, 'mudou');
      if (!e.decidir) {
        const [nova] = this.pedidos.propor(this.pedidoDe(s), [p.mudanca!], interna, 'cliente');
        // Texto não se produz: vai direto para a leitura do estúdio.
        if (p.chave === 'historia') { this.pedidos.iniciar(nova!); this.pedidos.concluir(nova!, 'texto do cliente'); }
      }
      this.db.prepare('INSERT INTO sala_mudancas (sala_id, chave, versao_id, x, y, segundo, motivo, estado, quando) VALUES (?,?,?,?,?,?,?,?,?)')
        .run(salaId, p.chave, p.versao ?? null, p.x ?? null, p.y ?? null, p.segundo ?? null, p.motivo, e.decidir ? 'decidir' : 'aberta', this.agora());
      this.mudar(salaId);
      return e;
    });
  }

  // ---------- estúdio: produzir e liberar ----------

  mudancas(salaId: number): MudancaPedida[] {
    return this.db.prepare('SELECT id, chave, versao_id AS versao, x, y, segundo, motivo, estado, quando FROM sala_mudancas WHERE sala_id = ? ORDER BY id DESC').all(salaId) as unknown as MudancaPedida[];
  }
  /** O estúdio respondeu a um pedido que o sistema não podia aceitar sozinho. */
  resolverMudanca(salaId: number, id: number): void {
    this.sala(salaId);
    this.db.prepare("UPDATE sala_mudancas SET estado = 'atendida' WHERE sala_id = ? AND id = ? AND estado = 'decidir'").run(salaId, id);
  }

  private propor(pedidoId: number, m: Mudanca, quem: string): void { this.pedidos.propor(pedidoId, [m], this.pedidos.prever(pedidoId, [m]).assinatura, quem); }

  /** Registra a tarefa de produzir uma peça: confere tudo e reserva o valor. Nenhuma geração é disparada. */
  registrarTarefa(salaId: number, chave: string, quem: string): { versoes: number[]; fotos: number } {
    exigirQuem(quem);
    const s = this.sala(salaId), pedidoId = this.pedidoDe(s);
    return atomico(this.db, () => {
      const fila = (): Versao[] => no(this.pedidos.peca(pedidoId, chave), 'na_fila');
      const p = this.pedidos.peca(pedidoId, chave);
      exigir(!p.comum, 'comum', 'esta cena é do estúdio e já está pronta');
      // Vídeo é a parte cara: espera a prévia aprovada pelo cliente.
      if (p.tipo === 'tomada') exigir(s.previa_aprovada === this.basePrevia(this.pecas(s)), 'cedo', 'o cliente ainda não aprovou a prévia');
      if (p.estado === 'vencida') this.propor(pedidoId, { chave }, quem);
      const [primeira, ...outras] = fila();
      exigir(primeira, 'nada', `${chave} não tem nada por fazer`);
      // O modelo orça as variantes juntas; aqui cada uma vira uma versão, para o cliente escolher por letra.
      const n = eImagem(p.tipo) && !outras.length ? Math.round(primeira.custoUsd / this.precos.imagemClienteUsd) : 1;
      if (n > 1) this.propor(pedidoId, { chave, opcoes: n, custoUsd: primeira.custoUsd / n }, quem);
      const versoes = fila().map((v) => v.id), fotos = new Set(versoes.flatMap((v) => this.pedidos.iniciar(v).fotos));
      this.mudar(salaId);
      return { versoes, fotos: fotos.size };
    });
  }

  private daSala(s: LinhaSala, versaoId: number): { p: Peca; v: Versao } {
    const p = this.pecas(s).find((x) => x.versoes.some((v) => v.id === versaoId)), v = p?.versoes.find((x) => x.id === versaoId);
    exigir(p && v, 'nao_existe', `a versão ${versaoId} não é deste pedido`);
    return { p, v };
  }
  /** Onde o estúdio trabalha este pedido. Só daqui se anexa: assim, apagar o pedido apaga também os originais. */
  pastaDeTrabalho(salaId: number): string {
    this.sala(salaId);
    const abs = join(this.pasta, 'pedidos', String(salaId), 'trabalho');
    mkdirSync(abs, { recursive: true });
    return realpathSync(abs);
  }
  /** Um arquivo da pasta de trabalho do pedido. Um atalho não leva para fora. */
  private doTrabalho(salaId: number, nome: string): string {
    exigir(typeof nome === 'string' && nome.trim(), 'arquivo', 'diga qual é o arquivo');
    const pasta = this.pastaDeTrabalho(salaId), abs = dentroDaRaiz(pasta, nome.trim());
    exigir(existsSync(abs), 'arquivo', `não achei ${nome} na pasta de trabalho deste pedido`);
    return dentroDaRaiz(pasta, realpathSync(abs));
  }

  /** O arquivo que o estúdio produziu na pasta de trabalho, copiado com outro nome para a saída do pedido. `custoUsd` = o que foi cobrado de verdade. */
  anexar(salaId: number, versaoId: number, nome: string, custoUsd?: number): void {
    const s = this.sala(salaId), { p, v } = this.daSala(s, versaoId);
    exigir(v.estado === 'gerando', 'cedo', 'registre a tarefa antes de anexar');
    const bytes = readFileSync(this.doTrabalho(salaId, nome)), tipo = tipoDe(bytes);
    exigir(tipo && (tipo === 'mp4') === !eImagem(p.tipo), 'arquivo', eImagem(p.tipo) ? 'aqui entra uma imagem JPG ou PNG' : 'aqui entra um vídeo MP4');
    const fotos = this.pedidos.fotosAutorizadas(versaoId), destino = this.gravar(salaId, bytes, 'saida', tipo);
    try {
      this.pedidos.concluir(versaoId, destino, custoUsd);
      for (const f of fotos) this.registro.registrarDerivado(f, tipo === 'mp4' ? 'video' : 'cena', destino, s.pedido_id!);
    } catch (e) { rmSync(join(this.pasta, destino), { force: true }); throw e; }
    this.mudar(salaId);
  }
  /** Não deu certo. Sem valor, conta o previsto: na dúvida, o dinheiro saiu. */
  falhou(salaId: number, versaoId: number, cobradoUsd?: number): void { this.daSala(this.sala(salaId), versaoId); this.pedidos.falhar(versaoId, cobradoUsd); }

  private impressao(v: Versao): string { return sha(readFileSync(this.emDisco(v.resultado!))); }
  private gravarLaudo(salaId: number, v: Versao, ok: boolean, quem: string, resumo: string): void {
    this.db.prepare('INSERT INTO sala_laudos (sala_id, versao_id, ok, impressao, quem, resumo, quando) VALUES (?,?,?,?,?,?,?)')
      .run(salaId, v.id, ok ? 1 : 0, this.impressao(v), quem, resumo, this.agora());
  }

  /** Liga o laudo do auditor (laudo.json) às imagens em conferência, pela impressão digital de cada arquivo. */
  ligarLaudo(salaId: number, arquivo: string): { ligadas: number; ok: boolean; resumo: string } {
    const s = this.sala(salaId);
    const l = JSON.parse(readFileSync(this.doTrabalho(salaId, arquivo), 'utf8')) as Laudo;
    exigir(l?.versao === 1 && l.imagens && Array.isArray(l.achados) && l.portas, 'laudo', 'este arquivo não é um laudo do auditor');
    // Os graves são recontados aqui: um "liberado" escrito à mão não basta.
    const portas = ['roteiro', 'storyboard'] as const;
    const ok = portas.every((p) => l.portas[p]?.aberta === true && gravesAbertos(l.achados, p) === 0);
    const conta = (g: string): number => l.achados.filter((a) => a.gravidade === g && !a.baixa).length;
    const resumo = `${conta('grave')} grave(s), ${conta('media')} médio(s), ${conta('leve')} leve(s)`, vistas = new Set(Object.values(l.imagens));
    const alvo = this.pecas(s).filter((p) => eImagem(p.tipo)).flatMap((p) => no(p, 'conferencia')).filter((v) => vistas.has(this.impressao(v)));
    exigir(alvo.length, 'laudo', 'o laudo não fala de nenhuma imagem que está em conferência');
    atomico(this.db, () => { for (const v of alvo) this.gravarLaudo(salaId, v, ok, 'auditor', resumo); });
    return { ligadas: alvo.length, ok, resumo };
  }
  /** Vídeo: uma pessoa olha e assina a lista inteira. */
  conferirVideo(salaId: number, versaoId: number, quem: string, itens: string[]): void {
    const { p, v } = this.daSala(this.sala(salaId), versaoId);
    exigir(p.tipo === 'tomada' || p.tipo === 'montagem', 'laudo', 'imagem passa pelo auditor');
    exigir(v.estado === 'conferencia', 'cedo', 'ainda não há vídeo para conferir');
    exigirQuem(quem);
    const faltam = CONFERENCIA[p.tipo].filter((i) => !Array.isArray(itens) || !itens.includes(i));
    exigir(faltam.length === 0, 'laudo', `falta conferir: ${faltam.join('; ')}`);
    this.gravarLaudo(salaId, v, true, quem.trim(), 'lista de conferência completa');
  }
  laudo(versaoId: number): { ok: boolean; impressao: string; quem: string; resumo: string; quando: string } | null {
    const l = this.db.prepare('SELECT ok, impressao, quem, resumo, quando FROM sala_laudos WHERE versao_id = ? ORDER BY id DESC LIMIT 1').get(versaoId) as { ok: number; impressao: string; quem: string; resumo: string; quando: string } | undefined;
    return l ? { ...l, ok: l.ok === 1 } : null;
  }

  /** A porta para o cliente. Libera tudo o que está em conferência na peça, ou nada. */
  liberar(salaId: number, chave: string, quem: string): void {
    const s = this.sala(salaId), pedidoId = this.pedidoDe(s);
    exigirQuem(quem);
    const p = this.pedidos.peca(pedidoId, chave), vs = no(p, 'conferencia');
    exigir(vs.length, 'nada', `${chave} não tem nada em conferência`);
    exigir(!no(p, 'gerando').length, 'cedo', `${chave}: falta anexar uma opção`);
    if (p.tipo !== 'historia') for (const v of vs) {
      const l = this.laudo(v.id);
      exigir(l?.ok && l.impressao === this.impressao(v), 'laudo', `${chave} v${v.numero}: sem laudo aprovado deste arquivo`);
    }
    atomico(this.db, () => {
      for (const v of vs) this.pedidos.conferir(v.id, true, quem);
      // Clipe solto não vai ao cliente: ele vê o filme inteiro. Quem aprova o clipe é o estúdio.
      if (p.tipo === 'tomada') this.repor(pedidoId, this.pedidos.aprovar(vs.at(-1)!.id, quem).venceram);
      this.db.prepare("UPDATE sala_mudancas SET estado = 'atendida' WHERE sala_id = ? AND estado = 'aberta' AND (chave = ? OR (? = 'montagem' AND chave LIKE 'tomada:%'))").run(salaId, chave, chave);
      this.mudar(salaId);
    });
  }
  /** Não passou na conferência. Imagem e vídeo voltam para a fila; texto volta para a pessoa escrever outro. */
  reprovar(salaId: number, versaoId: number, quem: string): void {
    const s = this.sala(salaId), { p } = this.daSala(s, versaoId), pedidoId = this.pedidoDe(s);
    exigirQuem(quem);
    atomico(this.db, () => {
      this.pedidos.conferir(versaoId, false, quem);
      if (p.tipo === 'historia') this.db.prepare("UPDATE sala_mudancas SET estado = 'recusada' WHERE sala_id = ? AND chave = 'historia' AND estado = 'aberta'").run(salaId);
      else if (!emObra(this.pedidos.peca(pedidoId, p.chave))) this.repor(pedidoId, [p.chave]);
      this.mudar(salaId);
    });
  }

  liberarPrevia(salaId: number, quem: string): void {
    const s = this.sala(salaId), ps = this.pecas(s);
    exigirQuem(quem);
    exigir(this.atual(s, ps)?.nome === 'previa', 'cedo', 'a prévia só sai com todas as imagens aprovadas');
    this.mudar(salaId, { previa_liberada: this.basePrevia(ps) });
  }
  liberarEntrega(salaId: number, quem: string): void {
    const s = this.sala(salaId);
    exigirQuem(quem);
    exigir(this.atual(s)?.nome === 'entrega', 'cedo', 'o cliente ainda não aprovou o filme');
    this.mudar(salaId, { entrega_versao: this.pedidos.peca(s.pedido_id!, 'montagem').vigente!.id, entregue_em: this.agora() });
  }

  /** O que o estúdio tem para fazer agora, na ordem do filme. */
  pendencias(salaId: number): Pendencia[] {
    const s = this.sala(salaId), ps = this.pecas(s);
    if (!s.pedido_id) return [];
    const etapa = this.atual(s, ps), previaOk = s.previa_aprovada === this.basePrevia(ps);
    const ligadas = this.db.prepare('SELECT p.chave, o.chave AS de FROM dependencias d JOIN pecas p ON p.id = d.peca_id JOIN pecas o ON o.id = d.de_id WHERE p.pedido_id = ?').all(s.pedido_id) as { chave: string; de: string }[];
    const pode = (p: Peca): boolean => (p.tipo !== 'tomada' || previaOk) && ligadas.filter((l) => l.chave === p.chave).every((l) => fechada(ps.find((x) => x.chave === l.de)!));
    const r = ps.filter((p) => !p.comum).flatMap((p): Pendencia[] => {
      const x = { chave: p.chave, tipo: p.tipo };
      if (no(p, 'gerando').length) return [{ ...x, acao: 'anexar' }];
      if (no(p, 'conferencia').length) return [{ ...x, acao: 'conferir' }];
      if (no(p, 'na_fila').length) return pode(p) ? [{ ...x, acao: 'registrar', custoUsd: no(p, 'na_fila').reduce((n, v) => n + v.custoUsd, 0) }] : [];
      return p.estado === 'vencida' && pode(p) ? [{ ...x, acao: 'refazer', custoUsd: p.versoes.at(-1)!.custoUsd }] : [];
    });
    if (etapa?.vez === 'estudio' && (etapa.nome === 'previa' || etapa.nome === 'entrega')) r.push({ chave: etapa.nome, tipo: etapa.nome, acao: 'liberar' });
    return r;
  }

  // ---------- painel ----------

  private resumo(s: LinhaSala) {
    const etapa = this.atual(s), zero: Saldo = { teto: s.teto, cobrado: 0, reservado: 0, livre: s.teto };
    return {
      id: s.id, titulo: s.titulo, modelo: s.modelo, idioma: s.idioma, uso: s.uso, criadaEm: s.criada_em, movidaEm: s.movida_em, apagaEm: this.apagaEm(s),
      etapa: etapa?.nome ?? 'pronto', vez: etapa?.vez ?? null, saldo: s.pedido_id ? this.pedidos.livro.saldo(s.pedido_id) : zero,
      tarefas: this.pendencias(s.id).length, decidir: this.mudancas(s.id).filter((m) => m.estado === 'decidir').length,
    };
  }
  listar() { return (this.db.prepare('SELECT * FROM salas WHERE apagada_em IS NULL ORDER BY movida_em DESC').all() as unknown as LinhaSala[]).map((s) => this.resumo(s)); }
  verEstudio(salaId: number) {
    const s = this.sala(salaId), ps = this.pecas(s);
    return {
      ...this.resumo(s), trabalho: relative(this.raiz, this.pastaDeTrabalho(salaId)).replaceAll('\\', '/'), etapas: this.etapasDe(s, ps), pendencias: this.pendencias(salaId), mudancas: this.mudancas(salaId), links: this.links.listar(salaId), conferencia: CONFERENCIA,
      textos: (ps.find((p) => p.tipo === 'historia')?.vigente?.conteudo.textos ?? JSON.parse(s.textos)) as Record<string, string>,
      pessoas: Object.entries(this.modeloDe(s).papeis).map(([papel, p]) => ({ papel, descricao: p.papel, autorizada: !!this.pessoaDe(salaId, papel), fotos: this.fotosDe(salaId, papel).length })),
      pecas: ps.filter((p) => !p.comum && p.tipo !== 'pessoa').map((p) => {
        const c = p.versoes.at(-1)!.conteudo;
        return {
          chave: p.chave, tipo: p.tipo, estado: p.estado, mostra: String(c.mostra ?? c.cena ?? ''),
          versoes: p.versoes.map((v) => ({
            id: v.id, numero: v.numero, estado: v.estado, custoUsd: v.custoUsd, motivo: v.motivo, laudo: this.laudo(v.id), video: !!v.resultado?.endsWith('.mp4'),
            arquivo: !!v.resultado && p.tipo !== 'historia', textos: p.tipo === 'historia' ? v.conteudo.textos as Record<string, string> : null,
          })),
        };
      }),
    };
  }
  arquivoParaEstudio(salaId: number, versaoId: number): string {
    const { p, v } = this.daSala(this.sala(salaId), versaoId);
    exigir(v.resultado && !p.comum && p.tipo !== 'historia', 'nao_existe');
    return this.emDisco(v.resultado);
  }

  // ---------- apagar em 30 dias ----------

  /** 30 dias depois da entrega ou, sem entrega, depois do último movimento. */
  private apagaEm(s: LinhaSala): string { return new Date(Date.parse(s.entregue_em ?? s.movida_em) + DIAS_GUARDA * 86_400_000).toISOString(); }

  /** Apaga fotos, imagens, filmes, textos, nomes e autorizações de um pedido. Ficam só datas e valores gastos. */
  apagar(salaId: number): void {
    const s = this.sala(salaId);
    this.links.cancelar(salaId);
    for (const p of this.db.prepare('SELECT papel, registro_id FROM sala_pessoas WHERE sala_id = ?').all(salaId) as { papel: string; registro_id: number }[]) this.esquecerPessoa(salaId, p.papel, p.registro_id);
    rmSync(join(this.pasta, 'pedidos', String(salaId)), { recursive: true, force: true });
    atomico(this.db, () => {
      if (s.pedido_id) this.pedidos.esquecer(s.pedido_id);
      for (const t of ['sala_laudos', 'sala_mudancas']) this.db.prepare(`DELETE FROM ${t} WHERE sala_id = ?`).run(salaId);
      this.mudar(salaId, { titulo: 'apagado', textos: '{}', apagada_em: this.agora() });
    });
    for (const b of [this.db, this.registroDb]) b.exec('PRAGMA wal_checkpoint(TRUNCATE)'); // o diário do banco também guardava cópias
  }
  /** Rotina: devolve quantos pedidos apagou. */
  apagarVencidos(): number {
    const agora = this.agora();
    const vencidas = (this.db.prepare('SELECT * FROM salas WHERE apagada_em IS NULL').all() as unknown as LinhaSala[]).filter((s) => this.apagaEm(s) <= agora);
    for (const s of vencidas) this.apagar(s.id);
    return vencidas.length;
  }
}
