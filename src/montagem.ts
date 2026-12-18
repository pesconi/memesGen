// Montagem descrita em dados (FABRICA-1; docs/fabrica.md, parte 7): contas puras, sem ffmpeg e sem disco.
// Recebe a montagem do modelo do estúdio e o que o pedido preencheu, e devolve o plano de montagem já resolvido,
// com cada tempo em segundos do filme. Quem executa é src/montador.ts.
//
// Filtro de imagem e caminho do estúdio só existem no modelo. Do pedido entram apenas textos conferidos e os
// clipes do cliente, pelo nome do clipe.

export type Idioma = string;
export type PorIdioma = Record<Idioma, string>;

/**
 * Um instante do filme, preso ao conteúdo e não ao relógio: trocar a duração de um plano leva tudo junto.
 * `s` = segundo do clipe desse plano (sem `s`, o começo do plano); `mais` = segundos a somar.
 */
export type Ancora = { plano: string; s?: number; mais?: number } | { marco: 'comeco' | 'cartao' | 'fim'; mais?: number };

/** Quadros `de` até antes de `ate` do clipe; `v` = velocidade; `filtro` = nome em `filtros`. */
export interface PlanoDados { id: string; clipe: string; de: number; ate: number; v?: number; filtro?: string }
/** `som` e `legenda` em segundos do clipe; sem `texto`, o som entra e nada se escreve. */
export interface FalaDados { plano: string; som: [number, number]; lufs: number; texto?: PorIdioma; legenda?: [number, number] }
export const SONS = ['clique', 'passo', 'pousar', 'louca'] as const;
/** A ordem da lista importa: os sons sorteiam o ruído em sequência, da mesma semente. */
export interface SomDados { tipo: (typeof SONS)[number]; em: Ancora; ganho: number; pan: number }
/**
 * Uma música em voltas: em cada emenda (segundo do arquivo) volta-se `volta` segundos, sem se notar. O ponto de partida
 * é escolhido para o segundo `acorde` do arquivo cair em `cai`.
 */
export interface MusicaDados {
  arquivo: string; duracao: number; volta: number; emendas: number[]; cruzamento: number; entra: number; sai: number;
  acorde: number; cai: Ancora; niveis: { em: Ancora; db: number }[];
}
export interface LetreiroDados { texto: PorIdioma; y: number; tamanho: number }
export interface Montagem {
  fps: number;
  filtros: Record<string, string>;
  planos: PlanoDados[];
  legenda: { y: number; tamanho: number };
  falas: FalaDados[];
  semente: number;
  sons: SomDados[];
  musica: MusicaDados;
  cartao: LetreiroDados & { em: Ancora };
  /** "Feito com IA": obrigatório em todo filme. */
  aviso: LetreiroDados;
}

export interface Letreiro { linhas: { texto: string; tamanho: number }[]; de: number; ate?: number; y: number; tamanho: number }
export interface Resolvida {
  fps: number; total: number; cartao: number;
  planos: { id: string; arquivo: string; de: number; ate: number; em: number; n: number; filtro?: string }[];
  falas: { arquivo: string; som: [number, number]; em: number; lufs: number }[];
  semente: number;
  sons: { tipo: SomDados['tipo']; em: number; ganho: number; pan: number }[];
  musica: { arquivo: string; trechos: { em: number; de: number; dur: number; entra: number; sai: number }[]; niveis: [number, number][] };
  legendas: Letreiro[];
  fechos: Letreiro[];
}

const CAMPO = /\{([a-z]+)\}/g;
/** Nomes dos textos do pedido usados numa frase: "Família {familia}" → ["familia"]. */
export const campos = (s: string): string[] => [...s.matchAll(CAMPO)].map((m) => m[1]!);
const preencher = (s: string, textos: Record<string, string>): string => s.replace(CAMPO, (_, k: string) => {
  if (!Object.hasOwn(textos, k)) throw new Error(`falta o texto "${k}"`);
  return textos[k]!;
});

export const quebrar = (s: string, max = 22): string => {
  if (s.length <= max) return s;
  const pal = s.split(' ');
  let melhor = 1;
  for (let k = 1; k < pal.length; k++) if (Math.abs(pal.slice(0, k).join(' ').length - s.length / 2) < Math.abs(pal.slice(0, melhor).join(' ').length - s.length / 2)) melhor = k;
  return `${pal.slice(0, melhor).join(' ')}\n${pal.slice(melhor).join(' ')}`;
};

/** Cabe na largura em negrito com folga até 26 letras; daí em diante a letra diminui na mesma proporção. */
const LETRAS_POR_LINHA = 26;
const linhas = (texto: string, tamanho: number): Letreiro['linhas'] => texto.split('\n')
  .map((t) => ({ texto: t, tamanho: tamanho * Math.min(1, LETRAS_POR_LINHA / t.length) }));

/** Onde cada plano cai, em quadros do filme. */
export function linha<P extends Pick<PlanoDados, 'de' | 'ate' | 'v'>>(planos: P[]): { p: P; em: number; n: number }[] {
  let em = 0;
  return planos.map((p) => { const n = Math.round((p.ate - p.de) / (p.v ?? 1)); const r = { p, em, n }; em += n; return r; });
}

export interface Preenchido { idioma: Idioma; textos: Record<string, string>; arquivoDoClipe: (clipe: string) => string }

export function resolver(m: Montagem, x: Preenchido): Resolvida {
  const { fps } = m, filme = linha(m.planos), ultimo = filme.at(-1)!, total = (ultimo.em + ultimo.n) / fps;
  const noPlano = (id: string) => {
    const r = filme.find(({ p }) => p.id === id);
    if (!r) throw new Error(`plano ${id} não existe na montagem`);
    return r;
  };
  let cartao = Number.NaN;
  const quando = (a: Ancora): number => {
    let t: number;
    if ('marco' in a) t = a.marco === 'comeco' ? 0 : a.marco === 'fim' ? total : cartao;
    else {
      const { p, em, n } = noPlano(a.plano);
      t = a.s === undefined ? em / fps : (em + (a.s * fps - p.de) * n / (p.ate - p.de)) / fps;
    }
    if (Number.isNaN(t)) throw new Error('o cartão não pode ser marcado por ele mesmo');
    return a.mais === undefined ? t : t + a.mais;
  };
  const noIdioma = (t: PorIdioma): string => {
    const s = t[x.idioma];
    if (s === undefined) throw new Error(`falta texto em ${x.idioma}`);
    return preencher(s, x.textos);
  };
  cartao = quando(m.cartao.em);

  const u = m.musica, partida = u.acorde + u.emendas.length * u.volta - quando(u.cai);
  if (partida < 0 || partida >= (u.emendas[0] ?? u.duracao)) throw new Error('a música não alcança o cartão com estas emendas');
  // Trecho 0 vai do ponto de partida à primeira emenda; os outros recomeçam uma volta antes da emenda.
  const trechos = [partida, ...u.emendas.map((e) => e - u.volta)].map((de, k, todos) => {
    const emenda = u.emendas[k], anterior = u.emendas[k - 1];
    return {
      em: anterior === undefined ? 0 : anterior - partida + (k - 1) * u.volta, de,
      dur: emenda === undefined ? u.duracao - de : k === 0 ? emenda - de + u.cruzamento : emenda - anterior! + u.volta + u.cruzamento,
      entra: k === 0 ? u.entra : u.cruzamento, sai: k === todos.length - 1 ? u.sai : u.cruzamento,
    };
  });

  const fecho = (l: LetreiroDados): Letreiro => ({ linhas: linhas(noIdioma(l.texto), l.tamanho), de: cartao, y: l.y, tamanho: l.tamanho });
  return {
    fps, total, cartao,
    planos: filme.map(({ p, em, n }) => ({ id: p.id, arquivo: x.arquivoDoClipe(p.clipe), de: p.de, ate: p.ate, em, n, ...(p.filtro && { filtro: m.filtros[p.filtro]! }) })),
    falas: m.falas.map((f) => ({ arquivo: x.arquivoDoClipe(noPlano(f.plano).p.clipe), som: f.som, em: quando({ plano: f.plano, s: f.som[0] }), lufs: f.lufs })),
    semente: m.semente,
    sons: m.sons.map((s) => ({ tipo: s.tipo, em: quando(s.em), ganho: s.ganho, pan: s.pan })),
    musica: { arquivo: u.arquivo, trechos, niveis: u.niveis.map((n) => [quando(n.em), n.db]) },
    legendas: m.falas.flatMap((f) => (f.texto && f.legenda ? [{
      linhas: quebrar(noIdioma(f.texto)).split('\n').map((texto) => ({ texto, tamanho: m.legenda.tamanho })),
      de: quando({ plano: f.plano, s: f.legenda[0] }), ate: quando({ plano: f.plano, s: f.legenda[1] }), ...m.legenda,
    }] : [])),
    fechos: [fecho(m.cartao), fecho(m.aviso)],
  };
}

/** Recusa montagem de modelo com plano, filtro, clipe, idioma ou texto que não existe. */
export function conferirMontagem(m: Montagem, x: { clipes: string[]; idiomas: Idioma[]; textos: string[] }): void {
  const exigir = (ok: boolean, msg: string): void => { if (!ok) throw new Error(`montagem: ${msg}`); };
  const num = (v: unknown, onde: string): void => exigir(typeof v === 'number' && Number.isFinite(v), `${onde}: número inválido`);
  exigir(Number.isInteger(m.fps) && m.fps > 0, 'quadros por segundo inválido');
  exigir(m.planos.length > 0, 'sem planos');
  const ids = m.planos.map((p) => p.id);
  exigir(new Set(ids).size === ids.length, 'plano repetido');
  for (const p of m.planos) {
    exigir(x.clipes.includes(p.clipe), `${p.id} usa o clipe ${p.clipe}, que não existe`);
    exigir(Number.isInteger(p.de) && Number.isInteger(p.ate) && p.de >= 0 && p.ate > p.de, `${p.id}: trecho inválido`);
    exigir(p.v === undefined || (Number.isFinite(p.v) && p.v > 0), `${p.id}: velocidade inválida`);
    exigir(p.filtro === undefined || Object.hasOwn(m.filtros, p.filtro), `${p.id}: filtro ${p.filtro} não existe`);
  }
  const frase = (t: PorIdioma, onde: string): void => {
    for (const i of x.idiomas) exigir(!!t?.[i]?.trim(), `${onde}: falta o texto em ${i}`);
    for (const c of Object.values(t).flatMap(campos)) exigir(x.textos.includes(c), `${onde}: o texto {${c}} não existe no modelo`);
  };
  for (const f of m.falas) {
    num(f.lufs, `fala ${f.plano}`);
    exigir(f.som.length === 2 && f.som[1] > f.som[0], `fala ${f.plano}: trecho inválido`);
    exigir(!f.texto === !f.legenda, `fala ${f.plano}: texto e tempo da legenda andam juntos`);
    if (f.texto) frase(f.texto, `fala ${f.plano}`);
  }
  for (const s of m.sons) { exigir(SONS.includes(s.tipo), `som ${s.tipo} não existe`); num(s.ganho, `som ${s.tipo}`); num(s.pan, `som ${s.tipo}`); }
  frase(m.cartao.texto, 'cartão');
  frase(m.aviso?.texto, 'aviso de IA');
  // Resolver uma vez com textos de mentira confere as âncoras e se a música alcança o cartão.
  const r = resolver(m, { idioma: x.idiomas[0]!, textos: Object.fromEntries(x.textos.map((t) => [t, 'X'])), arquivoDoClipe: (c) => c });
  for (const t of [r.cartao, ...r.falas.map((f) => f.em), ...r.sons.map((s) => s.em)]) exigir(t >= 0 && t < r.total, 'há um tempo fora do filme');
  exigir(r.musica.niveis.length > 1 && r.musica.niveis.every(([t], i, a) => i === 0 || t > a[i - 1]![0]), 'os níveis da música têm de vir em ordem de tempo');
}
