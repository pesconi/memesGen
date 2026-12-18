// O filme em duas camadas (FABRICA-1; docs/fabrica.md, parte 7).
// - Modelo do estúdio: história, planos, som, montagem e os clipes comuns já prontos. Feito uma vez.
// - Encomenda do cliente: pessoas, fotos, idioma e textos. Dela nasce um pedido (src/pedido.ts) em que só os clipes
//   com o cliente estão por fazer; os comuns já entram prontos e sem custo.
// Cada publicação do modelo é uma versão nova e definitiva. O pedido fica na versão com que nasceu, e cada arquivo do
// estúdio vai com a sua impressão digital: trocar o arquivo no disco não muda um filme já entregue, dá erro.
import { createHash } from 'node:crypto';
import { createReadStream, existsSync } from 'node:fs';
import type { DatabaseSync } from 'node:sqlite';
import { dentroDaRaiz } from './acabamento.ts';
import type { Uso } from './consentimento.ts';
import { atomico } from './gastos.ts';
import { campos, conferirMontagem, resolver, type Idioma, type Montagem, type PorIdioma, type Resolvida } from './montagem.ts';
import type { Carga, Valores } from './orcamento.ts';
import type { Conteudo, DadosPeca, DadosPedido, Dependencia, Mudanca, Pedidos } from './pedido.ts';

export interface TextoPedido { rotulo: string; max: number; exemplo: string }
/** Igual para todos. `arquivo` muda por idioma só quando se vê a boca de quem fala. */
export interface ClipeComum { origem: 'comum'; cena: string; segundos: number; arquivo: string | PorIdioma }
/** Feito para cada cliente. `quadros`: o que cada quadro-chave mostra; `papeis`: quem, do pedido, aparece. */
export interface ClipeCliente { origem: 'cliente'; cena: string; segundos: number; papeis: string[]; quadros: string[]; fala?: PorIdioma }
type Resolucao = '720p' | '1080p';
export interface Modelo {
  id: string;
  titulo: string;
  idiomas: Idioma[];
  /** O que o pedido escreve no filme. */
  textos: Record<string, TextoPedido>;
  /** Quem o pedido traz: sempre gente de verdade, adulta e com fotos. Personagem do estúdio fica na cena. */
  papeis: Record<string, { papel: string; visual: string }>;
  /** Opcional: um quadro parado que o cliente aprova antes de qualquer outro. */
  heroi?: { papeis: string[]; mostra: string };
  clipes: Record<string, ClipeComum | ClipeCliente>;
  /** SHA-256 de cada arquivo do estúdio: clipes comuns e música. */
  arquivos: Record<string, string>;
  /** Para a conta. `imagensEstudio` já inclui as repetições; `variantes` = imagens por quadro do cliente. */
  producao: { imagensEstudio: number; variantes: number; resolucaoEstudio: Resolucao; resolucaoCliente: Resolucao };
  montagem: Montagem;
}

export interface Encomenda {
  titulo: string; uso: Uso; idioma: Idioma;
  textos: Record<string, string>;
  /** Por papel do modelo. `arquivos` são ids do registro de consentimento, nunca caminhos. */
  pessoas: Record<string, { adulto: boolean; arquivos: number[]; visual?: string }>;
}

const NOME = /^[a-z0-9-]+$/;
/** Letras de qualquer língua, números e pontuação de nome. Sem quebra de linha, chaves nem caractere de controle. */
const TEXTO = /^[\p{L}\p{M}\p{N} .,'’&!?-]+$/u;
function exigir(ok: unknown, msg: string): asserts ok { if (!ok) throw new Error(msg); }
const mesmos = (a: string[], b: string[]): boolean => a.length === b.length && a.every((x) => b.includes(x));
const doCliente = (m: Modelo): [string, ClipeCliente][] => Object.entries(m.clipes).filter((x): x is [string, ClipeCliente] => x[1].origem === 'cliente');
const doEstudio = (m: Modelo): [string, ClipeComum][] => Object.entries(m.clipes).filter((x): x is [string, ClipeComum] => x[1].origem === 'comum');
const arquivoComum = (c: ClipeComum, idioma: Idioma): string => (typeof c.arquivo === 'string' ? c.arquivo : c.arquivo[idioma]!);

/** Todos os arquivos do estúdio que o modelo usa. */
export const arquivosDoEstudio = (m: Modelo): string[] => [...new Set([
  ...doEstudio(m).flatMap(([, c]) => (typeof c.arquivo === 'string' ? [c.arquivo] : Object.values(c.arquivo))), m.montagem.musica.arquivo,
])];

/** Recusa modelo malformado antes de publicar. Não olha o disco. */
export function conferirModelo(m: Modelo): void {
  exigir(NOME.test(m.id), `modelo com id inválido: ${m.id}`);
  exigir(m.titulo?.trim(), 'modelo sem título');
  exigir(m.idiomas.length > 0 && new Set(m.idiomas).size === m.idiomas.length, 'modelo sem idioma, ou com idioma repetido');
  for (const [k, t] of Object.entries(m.textos)) {
    exigir(/^[a-z]+$/.test(k), `texto com nome inválido: ${k}`);
    exigir(Number.isInteger(t.max) && t.max > 0 && t.max <= 60, `texto ${k}: limite de 1 a 60 letras`);
    conferirTexto(k, t.exemplo, t);
  }
  for (const [k, p] of Object.entries(m.papeis)) exigir(NOME.test(k) && p.papel?.trim() && p.visual?.trim(), `papel ${k}: incompleto`);
  const papeisExistem = (ps: string[], onde: string): void => {
    exigir(ps.length > 0, `${onde}: diga quem do pedido aparece`);
    for (const p of ps) exigir(Object.hasOwn(m.papeis, p), `${onde}: o papel ${p} não existe`);
  };
  if (m.heroi) { papeisExistem(m.heroi.papeis, 'herói'); exigir(m.heroi.mostra?.trim(), 'herói: diga o que mostra'); }
  for (const [k, c] of Object.entries(m.clipes)) {
    exigir(NOME.test(k) && c.cena?.trim(), `clipe ${k}: nome ou cena inválidos`);
    exigir(Number.isFinite(c.segundos) && c.segundos > 0, `clipe ${k}: duração inválida`);
    if (c.origem === 'comum') {
      exigir(typeof c.arquivo === 'string' || m.idiomas.every((i) => (c.arquivo as PorIdioma)[i]), `clipe ${k}: falta o arquivo de um idioma`);
      exigir(!('papeis' in c), `clipe ${k}: quem aparece num plano comum não pode ser do pedido`);
    } else {
      exigir(c.origem === 'cliente', `clipe ${k}: origem inválida`);
      exigir(!('arquivo' in c), `clipe ${k}: o arquivo do clipe do cliente vem do pedido, nunca do modelo`);
      papeisExistem(c.papeis, `clipe ${k}`);
      exigir(c.quadros.length > 0 && c.quadros.every((q) => q.trim()), `clipe ${k}: precisa de pelo menos o quadro inicial`);
      if (c.fala) exigir(m.idiomas.every((i) => c.fala![i]?.trim()), `clipe ${k}: falta a fala de um idioma`);
      for (const t of Object.values(c.fala ?? {}).flatMap(campos)) exigir(Object.hasOwn(m.textos, t), `clipe ${k}: o texto {${t}} não existe no modelo`);
    }
  }
  const fora = Object.keys(m.clipes).filter((c) => !m.montagem.planos.some((p) => p.clipe === c));
  exigir(fora.length === 0, `clipe que não entra na montagem: ${fora.join(', ')}`);
  for (const a of arquivosDoEstudio(m)) exigir(/^[0-9a-f]{64}$/.test(m.arquivos[a] ?? ''), `${a}: falta a impressão digital (node scripts/montar.ts selar)`);
  exigir(Number.isInteger(m.producao.variantes) && m.producao.variantes > 0 && m.producao.imagensEstudio >= 0, 'produção: imagens inválidas');
  conferirMontagem(m.montagem, { clipes: Object.keys(m.clipes), idiomas: m.idiomas, textos: Object.keys(m.textos) });
}

function conferirTexto(nome: string, valor: unknown, t: TextoPedido): void {
  exigir(typeof valor === 'string' && valor === valor.trim() && valor.length > 0, `${nome}: escreva o texto, sem espaço nas pontas`);
  exigir([...valor].length <= t.max, `${nome}: no máximo ${t.max} letras`);
  exigir(TEXTO.test(valor), `${nome}: só letras, números e pontuação comum, numa linha`);
}

/** O que vem do cliente passa por aqui ao criar o pedido, ao mudar um texto e de novo antes de montar. */
export function conferirTextos(m: Modelo, textos: Record<string, string>): void {
  exigir(mesmos(Object.keys(textos), Object.keys(m.textos)), `o modelo pede: ${Object.keys(m.textos).join(', ') || 'nenhum texto'}`);
  for (const [k, t] of Object.entries(m.textos)) conferirTexto(k, textos[k], t);
}

const precoDoSegundo = (r: Resolucao, v: Valores): number => (r === '1080p' ? v.video1080UsdPorSegundo : v.videoUsdPorSegundo);

/** O pedido completo, pronto para `Pedidos.criar`: o que o cliente preencheu, os planos comuns prontos e os que faltam fazer. */
export function pedidoDoModelo(m: Modelo, e: Encomenda, v: Valores, quem: string): DadosPedido {
  exigir(m.idiomas.includes(e.idioma), `este filme ainda não existe em ${e.idioma}`);
  conferirTextos(m, e.textos);
  exigir(mesmos(Object.keys(e.pessoas), Object.keys(m.papeis)), `o modelo pede: ${Object.keys(m.papeis).join(', ')}`);
  const imagem = v.imagemClienteUsd * m.producao.variantes;
  const pessoas = (ps: string[]): Dependencia[] => ps.map((p) => ({ de: `pessoa:${p}` }));
  const pecas: DadosPeca[] = [
    { chave: 'historia', tipo: 'historia', custoUsd: 0, conteudo: { idioma: e.idioma, textos: e.textos }, pronta: { por: quem } },
    ...Object.entries(m.papeis).map(([k, p]): DadosPeca => ({
      chave: `pessoa:${k}`, tipo: 'pessoa', custoUsd: 0, pronta: { por: quem },
      conteudo: { papel: p.papel, real: true, adulto: e.pessoas[k]!.adulto, arquivos: e.pessoas[k]!.arquivos, visual: e.pessoas[k]!.visual ?? p.visual },
    })),
  ];
  // O herói é porta, não ingrediente: os quadros esperam por ele, mas refazê-lo não os refaz. Quem refaz é a foto.
  const porta: Dependencia[] = m.heroi ? [{ de: 'heroi', espera: true }] : [];
  if (m.heroi) pecas.push({ chave: 'heroi', tipo: 'heroi', custoUsd: imagem, conteudo: { mostra: m.heroi.mostra }, depende: pessoas(m.heroi.papeis) });
  Object.entries(m.clipes).forEach(([k, c], i) => {
    const chave = `tomada:${k}`, base: Conteudo = { ordem: i + 1, corte: true, clipe: k, cena: c.cena, segundos: c.segundos };
    if (c.origem === 'comum') {
      const arquivo = arquivoComum(c, e.idioma);
      pecas.push({ chave, tipo: 'tomada', custoUsd: 0, comum: true, conteudo: { ...base, sha256: m.arquivos[arquivo] }, pronta: { por: 'estúdio', resultado: arquivo } });
      return;
    }
    const quadros = c.quadros.map((mostra, q) => ({ chave: `quadro:${k}-${q + 1}`, mostra }));
    for (const q of quadros) pecas.push({ chave: q.chave, tipo: 'quadro', custoUsd: imagem, conteudo: { mostra: q.mostra }, depende: [...pessoas(c.papeis), ...porta] });
    const fala = c.fala?.[e.idioma];
    pecas.push({
      chave, tipo: 'tomada', custoUsd: c.segundos * precoDoSegundo(m.producao.resolucaoCliente, v),
      conteudo: { ...base, quadros: quadros.map((q) => q.chave), ...(fala && { fala }) },
      depende: [...quadros.map((q) => ({ de: q.chave })), ...[...new Set(campos(fala ?? ''))].map((t) => ({ de: 'historia', parte: `textos.${t}` }))],
    });
  });
  pecas.push({
    chave: 'montagem', tipo: 'montagem', custoUsd: 0, conteudo: { modelo: m.id },
    depende: [...Object.keys(m.clipes).map((k) => ({ de: `tomada:${k}` })), { de: 'historia', parte: 'textos' }],
  });
  return { titulo: e.titulo, uso: e.uso, pecas };
}

/** O que se paga uma vez pelo modelo e o que se paga por cliente, para `contaDoFilme`. */
export function cargas(m: Modelo, v: Valores): { estudio: Carga; cliente: Carga } {
  const segundos = (cs: { segundos: number }[]): number => cs.reduce((s, c) => s + c.segundos, 0);
  const cliente = doCliente(m).map(([, c]) => c), estudio = doEstudio(m).map(([, c]) => c);
  const quadros = cliente.reduce((s, c) => s + c.quadros.length, 0) + (m.heroi ? 1 : 0);
  return {
    estudio: { quadros: estudio.length, videoUsd: segundos(estudio) * precoDoSegundo(m.producao.resolucaoEstudio, v), imagensUsd: m.producao.imagensEstudio * v.imagemUsd },
    cliente: { quadros, videoUsd: segundos(cliente) * precoDoSegundo(m.producao.resolucaoCliente, v), imagensUsd: quadros * m.producao.variantes * v.imagemClienteUsd },
  };
}

/** Junta modelo, textos e clipes do cliente. Os textos são conferidos de novo: é a última porta antes do ffmpeg. */
export function resolverFilme(m: Modelo, x: { idioma: Idioma; textos: Record<string, string>; clipes: Record<string, string> }, raiz: string): Resolvida {
  conferirModelo(m);
  exigir(m.idiomas.includes(x.idioma), `este filme ainda não existe em ${x.idioma}`);
  conferirTextos(m, x.textos);
  const faltam = doCliente(m).map(([k]) => k).filter((k) => !Object.hasOwn(x.clipes, k));
  exigir(faltam.length === 0, `faltam clipes do cliente: ${faltam.join(', ')}`);
  for (const k of Object.keys(x.clipes)) exigir(m.clipes[k]?.origem === 'cliente', `${k} não é clipe do cliente neste modelo`);
  const r = resolver(m.montagem, {
    idioma: x.idioma, textos: x.textos,
    arquivoDoClipe: (k) => { const c = m.clipes[k]!; return dentroDaRaiz(raiz, c.origem === 'comum' ? arquivoComum(c, x.idioma) : x.clipes[k]!); },
  });
  return { ...r, musica: { ...r.musica, arquivo: dentroDaRaiz(raiz, r.musica.arquivo) } };
}

export async function impressao(arquivo: string): Promise<string> {
  const h = createHash('sha256');
  for await (const parte of createReadStream(arquivo)) h.update(parte as Buffer);
  return h.digest('hex');
}

/** Confere no disco que os arquivos do estúdio são os mesmos da publicação. */
export async function conferirArquivos(m: Modelo, raiz: string): Promise<void> {
  for (const a of arquivosDoEstudio(m)) {
    const abs = dentroDaRaiz(raiz, a);
    exigir(existsSync(abs), `falta o arquivo do estúdio ${a}`);
    exigir(await impressao(abs) === m.arquivos[a], `${a} mudou depois de publicado: publique uma versão nova do modelo, com outro nome de arquivo`);
  }
}

export interface Publicado { versaoId: number; numero: number; modelo: Modelo }

/** Modelos publicados e os pedidos que nascem deles, no mesmo banco dos pedidos. */
export class Modelos {
  private db: DatabaseSync;
  private pedidos: Pedidos;
  private relogio: () => Date;
  constructor(db: DatabaseSync, pedidos: Pedidos, relogio: () => Date = () => new Date()) {
    this.db = db;
    this.pedidos = pedidos;
    this.relogio = relogio;
  }

  /** Cria a próxima versão. Vale para pedidos novos; os que já existem ficam na deles. */
  publicar(m: Modelo, quem: string): Publicado {
    conferirModelo(m);
    exigir(quem.trim(), 'diga quem publicou');
    return atomico(this.db, () => {
      const { n } = this.db.prepare('SELECT COALESCE(MAX(numero), 0) + 1 AS n FROM modelo_versoes WHERE modelo = ?').get(m.id) as { n: number };
      const versaoId = Number(this.db.prepare('INSERT INTO modelo_versoes (modelo, numero, dados, publicada_por, publicada_em) VALUES (?,?,?,?,?)')
        .run(m.id, n, JSON.stringify(m), quem, this.relogio().toISOString()).lastInsertRowid);
      return { versaoId, numero: n, modelo: structuredClone(m) };
    });
  }

  private ler(l: unknown, falta: string): Publicado {
    const x = l as { id: number; numero: number; dados: string } | undefined;
    exigir(x, falta);
    return { versaoId: x.id, numero: x.numero, modelo: JSON.parse(x.dados) as Modelo };
  }
  atual(id: string): Publicado {
    return this.ler(this.db.prepare('SELECT * FROM modelo_versoes WHERE modelo = ? ORDER BY numero DESC LIMIT 1').get(id), `modelo ${id} não foi publicado`);
  }
  listar(): { id: string; titulo: string; idiomas: Idioma[] }[] {
    const ids = this.db.prepare('SELECT DISTINCT modelo FROM modelo_versoes ORDER BY modelo').all() as { modelo: string }[];
    return ids.map(({ modelo }) => { const { id, titulo, idiomas } = this.atual(modelo).modelo; return { id, titulo, idiomas }; });
  }
  /** A versão com que o pedido nasceu, e não a mais nova. */
  doPedido(pedidoId: number): Publicado {
    return this.ler(this.db.prepare('SELECT m.* FROM modelo_versoes m JOIN pedidos p ON p.modelo_versao_id = m.id WHERE p.id = ?').get(pedidoId), `pedido ${pedidoId} não nasceu de um modelo`);
  }

  criarPedido(id: string, e: Encomenda, v: Valores, quem: string): number {
    const { versaoId, modelo } = this.atual(id);
    return this.pedidos.criar(pedidoDoModelo(modelo, e, v, quem), versaoId);
  }

  /** Mudança de textos já conferida, para `prever` e `propor`. Só a montagem (e quem fala o texto) depende deles. */
  mudancaDeTextos(pedidoId: number, textos: Record<string, string>): Mudanca {
    conferirTextos(this.doPedido(pedidoId).modelo, textos);
    const { conteudo } = this.pedidos.peca(pedidoId, 'historia').versoes.at(-1)!;
    return { chave: 'historia', conteudo: { ...conteudo, textos } };
  }

  /** O filme pronto para montar: versão do modelo do pedido, textos aprovados e clipes aprovados. */
  paraMontar(pedidoId: number, raiz: string): { modelo: Modelo; filme: Resolvida } {
    const { modelo } = this.doPedido(pedidoId);
    const aprovada = (chave: string): { conteudo: Conteudo; resultado: string | null } => {
      const v = this.pedidos.peca(pedidoId, chave).vigente;
      exigir(v?.estado === 'aprovada', `falta aprovar ${chave}`);
      return v;
    };
    const { idioma, textos } = aprovada('historia').conteudo as { idioma: Idioma; textos: Record<string, string> };
    const clipes = Object.fromEntries(doCliente(modelo).map(([k]) => [k, aprovada(`tomada:${k}`).resultado!]));
    return { modelo, filme: resolverFilme(modelo, { idioma, textos, clipes }, raiz) };
  }
}
