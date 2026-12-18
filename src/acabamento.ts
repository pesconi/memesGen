// Acabamento (A7d): regras puras do projeto de acabamento, das legendas, da cor e do áudio.
// Quem roda o ffmpeg é scripts/acabamento.ts. O JSON do projeto é entrada externa: tudo é conferido aqui.
import { isAbsolute, relative, resolve } from 'node:path';

export const LARGURA = 1080;
export const ALTURA = 1920;
export const LUFS_ALVO = -14;
export const LUFS_FALA = -16;
export const LUFS_MUSICA = -24;
/** Abaixo disso a faixa é quase muda: amplificar só traria ruído. */
export const LUFS_QUASE_MUDO = -35;
export const PICO_LIMITE_DB = -2;

// Área segura dos aplicativos verticais (TikTok, Reels, Shorts): 35% de baixo, 14% de cima e a coluna de botões à direita.
export const MARGEM_LADO = 150;
export const MARGEM_BAIXO = 672;
export const MARGEM_TOPO = 290;

export type Posicao = 'baixo' | 'topo';
export interface Legenda { inicio: number; fim: number; texto: string; posicao: Posicao }
export interface Faixa { arquivo: string; volumeDb: number; inicio: number }
export interface Efeito extends Faixa { tomada: string }
export interface Tomada {
  id: string;
  arquivo: string;
  /** Faixa de fala que substitui o som do clipe. */
  fala?: string;
  legendas: Legenda[];
  cor?: { gamma?: number; saturacao?: number };
  manterAudioFraco: boolean;
}
export interface Projeto {
  fps: number;
  aviso: { ativo: boolean; texto: string };
  fonte: { arquivo: string; nome: string };
  tomadas: Tomada[];
  musica?: Faixa;
  efeitos: Efeito[];
}

const falhar = (msg: string): never => { throw new Error(`projeto inválido: ${msg}`); };
const objeto = (v: unknown, onde: string): Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : falhar(`${onde} deve ser um objeto`);
const lista = (v: unknown, onde: string): unknown[] => v === undefined ? [] : Array.isArray(v) ? v : falhar(`${onde} deve ser uma lista`);
const texto = (v: unknown, onde: string, max = 120): string =>
  typeof v === 'string' && v.trim() !== '' && v.length <= max ? v.trim() : falhar(`${onde} deve ser um texto de 1 a ${max} caracteres`);
function numero(v: unknown, onde: string, min: number, max: number, padrao?: number): number {
  if (v === undefined && padrao !== undefined) return padrao;
  return typeof v === 'number' && v >= min && v <= max ? v : falhar(`${onde} deve ser um número de ${min} a ${max}`);
}

/** Caminho absoluto, obrigatoriamente dentro da raiz do projeto (o porteiro exige "memesGen" na linha de comando). */
export function dentroDaRaiz(raiz: string, caminho: string): string {
  const abs = resolve(raiz, caminho);
  const rel = relative(raiz, abs);
  if (rel === '' || rel.startsWith('..') || isAbsolute(rel)) falhar(`caminho fora do projeto: ${caminho}`);
  return abs.replaceAll('\\', '/');
}

export function lerProjeto(dados: unknown, raiz: string): Projeto {
  const p = objeto(dados, 'raiz');
  const arquivo = (v: unknown, onde: string): string => dentroDaRaiz(raiz, texto(v, onde, 400));
  const faixa = (v: unknown, onde: string): Faixa => {
    const f = objeto(v, onde);
    return { arquivo: arquivo(f.arquivo, `${onde}.arquivo`), volumeDb: numero(f.volumeDb, `${onde}.volumeDb`, -40, 12, 0), inicio: numero(f.inicio, `${onde}.inicio`, 0, 600, 0) };
  };

  const tomadas = lista(p.tomadas, 'tomadas').map((v, i): Tomada => {
    const onde = `tomadas[${i}]`;
    const t = objeto(v, onde);
    const legendas = lista(t.legendas, `${onde}.legendas`).map((l, j): Legenda => {
      const q = `${onde}.legendas[${j}]`;
      const o = objeto(l, q);
      const inicio = numero(o.inicio, `${q}.inicio`, 0, 60);
      const fim = numero(o.fim, `${q}.fim`, 0, 60);
      const posicao = o.posicao ?? 'baixo';
      if (fim <= inicio) falhar(`${q}: fim antes do início`);
      if (posicao !== 'baixo' && posicao !== 'topo') falhar(`${q}.posicao deve ser "baixo" ou "topo"`);
      return { inicio, fim, texto: texto(o.texto, `${q}.texto`, 80), posicao: posicao as Posicao };
    });
    legendas.sort((a, b) => a.inicio - b.inicio);
    if (legendas.some((l, j) => j > 0 && l.inicio < legendas[j - 1].fim)) falhar(`${onde}: legendas sobrepostas`);
    const cor = t.cor === undefined ? undefined : objeto(t.cor, `${onde}.cor`);
    return {
      id: texto(t.id, `${onde}.id`, 40),
      arquivo: arquivo(t.arquivo, `${onde}.arquivo`),
      fala: t.fala === undefined ? undefined : arquivo(t.fala, `${onde}.fala`),
      legendas,
      cor: cor && {
        gamma: cor.gamma === undefined ? undefined : numero(cor.gamma, `${onde}.cor.gamma`, 0.8, 1.25),
        saturacao: cor.saturacao === undefined ? undefined : numero(cor.saturacao, `${onde}.cor.saturacao`, 0.8, 1.2),
      },
      manterAudioFraco: t.manterAudioFraco === true,
    };
  });
  if (tomadas.length === 0) falhar('nenhuma tomada');
  if (new Set(tomadas.map((t) => t.id)).size !== tomadas.length) falhar('ids de tomada repetidos');

  const efeitos = lista(p.efeitos, 'efeitos').map((v, i): Efeito => {
    const tomada = texto(objeto(v, `efeitos[${i}]`).tomada, `efeitos[${i}].tomada`, 40);
    if (!tomadas.some((t) => t.id === tomada)) falhar(`efeitos[${i}]: tomada desconhecida "${tomada}"`);
    return { ...faixa(v, `efeitos[${i}]`), tomada };
  });

  const aviso = p.aviso === undefined ? {} : objeto(p.aviso, 'aviso');
  const fonte = p.fonte === undefined ? undefined : objeto(p.fonte, 'fonte');
  return {
    fps: numero(p.fps, 'fps', 23, 60, 48),
    aviso: { ativo: aviso.ativo !== false, texto: aviso.texto === undefined ? 'Feito com IA' : texto(aviso.texto, 'aviso.texto', 60) },
    fonte: fonte
      ? { arquivo: texto(fonte.arquivo, 'fonte.arquivo', 400), nome: texto(fonte.nome, 'fonte.nome', 60).replaceAll(',', ' ') }
      : { arquivo: 'C:/Windows/Fonts/seguibl.ttf', nome: 'Segoe UI Black' },
    tomadas,
    musica: p.musica === undefined ? undefined : faixa(p.musica, 'musica'),
    efeitos,
  };
}

/** O ASS não tem escape de verdade para chaves e barra invertida: troca por sinais equivalentes. */
export const escaparAss = (s: string): string =>
  s.replace(/[\u0000-\u001f\u007f]+/g, ' ').replaceAll('\\', '/').replaceAll('{', '(').replaceAll('}', ')');

export function tempoAss(segundos: number): string {
  const c = Math.round(segundos * 100);
  const d = (n: number): string => String(n).padStart(2, '0');
  return `${Math.floor(c / 360000)}:${d(Math.floor(c / 6000) % 60)}:${d(Math.floor(c / 100) % 60)}.${d(c % 100)}`;
}

/** Monta o ASS do vídeo inteiro. `duracoes[i]` é a duração da tomada i; os tempos do projeto são por tomada. */
export function montarAss(p: Projeto, duracoes: number[]): string {
  const estilo = (nome: string, tamanho: number, cor: string, contorno: number, alinhamento: number, lado: number, margemV: number): string =>
    `Style: ${nome},${escaparAss(p.fonte.nome)},${tamanho},${cor},${cor},&H00101010,&H80000000,0,0,0,0,100,100,0,0,1,${contorno},2,${alinhamento},${lado},${lado},${margemV},1`;
  // "\n" no texto força a quebra de linha.
  const fala = (camada: number, de: number, ate: number, nome: string, s: string): string =>
    `Dialogue: ${camada},${tempoAss(de)},${tempoAss(ate)},${nome},,0,0,0,,${s.split('\n').map(escaparAss).join('\\N')}`;
  const eventos: string[] = [];
  let base = 0;
  p.tomadas.forEach((t, i) => {
    for (const l of t.legendas) {
      if (l.inicio >= duracoes[i]) falhar(`legenda de "${t.id}" começa depois do fim da tomada (${duracoes[i].toFixed(2)} s)`);
      eventos.push(fala(0, base + l.inicio, base + Math.min(l.fim, duracoes[i]), l.posicao === 'topo' ? 'Topo' : 'Baixo', l.texto));
    }
    base += duracoes[i];
  });
  if (p.aviso.ativo) eventos.push(fala(1, 0, base, 'Aviso', p.aviso.texto));
  return [
    '[Script Info]', 'ScriptType: v4.00+', `PlayResX: ${LARGURA}`, `PlayResY: ${ALTURA}`, 'WrapStyle: 0', 'ScaledBorderAndShadow: yes', 'YCbCr Matrix: TV.709', '',
    '[V4+ Styles]',
    'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
    estilo('Baixo', 84, '&H00FFFFFF', 7, 2, MARGEM_LADO, MARGEM_BAIXO),
    estilo('Topo', 84, '&H00FFFFFF', 7, 8, MARGEM_LADO, MARGEM_TOPO),
    estilo('Aviso', 40, '&H30FFFFFF', 3, 7, 60, MARGEM_TOPO),
    '', '[Events]', 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
    ...eventos, '',
  ].join('\n');
}

const limitar = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

/** Luz média (YAVG, 0 a 255) no começo e no fim de cada tomada. */
export interface Luz { inicio: number; fim: number }

/**
 * Gamma por tomada para reduzir o salto de luz em cada corte: compara o fim da tomada anterior (já corrigida) com o
 * começo da seguinte. Só mexe na luminância, corrige 70% da diferença, ignora diferenças pequenas e fica entre 0,93 e 1,07.
 */
export function gammasDeLuz(luzes: Luz[], forca = 0.7, folga = 3): number[] {
  const norm = (y: number): number => limitar(y / 255, 0.05, 0.95);
  const gammas: number[] = [];
  luzes.forEach((l, i) => {
    if (i === 0) { gammas.push(1); return; }
    const antes = 255 * norm(luzes[i - 1].fim) ** (1 / gammas[i - 1]);
    if (Math.abs(antes - l.inicio) <= folga) { gammas.push(1); return; }
    const x = norm(l.inicio);
    const novo = norm(l.inicio + forca * (antes - l.inicio));
    gammas.push(Math.round(limitar(Math.log(x) / Math.log(novo), 0.93, 1.07) * 1000) / 1000);
  });
  return gammas;
}

export interface Volume { lufs: number; picoDb: number }

/** Lê o resumo do filtro `ebur128=peak=true` da saída de erro do ffmpeg. Silêncio total vira -70 LUFS. */
export function lerEbur128(saida: string): Volume {
  const resumo = saida.slice(saida.lastIndexOf('Summary:'));
  const i = /I:\s+(-?[\d.]+) LUFS/.exec(resumo);
  const pico = /Peak:\s+(-?[\d.]+|-inf) dBFS/.exec(resumo);
  if (!saida.includes('Summary:') || !i || !pico) throw new Error('não achei o resumo do ebur128');
  return { lufs: Number(i[1]), picoDb: pico[1] === '-inf' ? -120 : Number(pico[1]) };
}

/** Ganho para levar a faixa ao alvo, ou null se ela é quase muda e deve ficar de fora. */
export function ganhoDaFaixa(v: Volume, alvo: number, manterFraco = false): number | null {
  if (v.lufs < LUFS_QUASE_MUDO) return manterFraco ? 0 : null;
  return Math.round(limitar(Math.min(alvo - v.lufs, -1 - v.picoDb), -18, 12) * 10) / 10;
}

export interface Entrada { indice: number; ganhoDb: number }
export interface PlanoDeAudio {
  /** Fala de cada tomada, na ordem; null = tomada sem som. */
  falas: (Entrada | null)[];
  duracoes: number[];
  musica?: Entrada & { inicio: number };
  efeitos: (Entrada & { inicio: number })[];
}

const FORMATO = 'aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo';

/** filter_complex da mixagem: falas em sequência, música abaixando durante a fala e efeitos por cima. Saída em [mix]. */
export function filtroDeAudio(p: PlanoDeAudio): string {
  const total = p.duracoes.reduce((a, b) => a + b, 0);
  const partes = p.duracoes.map((d, i) => {
    const f = p.falas[i];
    const fim = `atrim=duration=${d.toFixed(6)},asetpts=PTS-STARTPTS[f${i}]`;
    if (!f) return `anullsrc=r=48000:cl=stereo,${fim}`;
    const fade = `afade=t=in:d=0.04,afade=t=out:st=${Math.max(0, d - 0.04).toFixed(6)}:d=0.04`;
    return `[${f.indice}:a]${FORMATO},volume=${f.ganhoDb}dB,apad,atrim=duration=${d.toFixed(6)},${fade},${fim}`;
  });
  partes.push(`${p.duracoes.map((_, i) => `[f${i}]`).join('')}concat=n=${p.duracoes.length}:v=0:a=1[falas]`);
  const somar = ['[voz]'];
  const atrasar = (e: Entrada & { inicio: number }): string =>
    `[${e.indice}:a]${FORMATO},volume=${e.ganhoDb}dB,adelay=${Math.round(e.inicio * 1000)}:all=1,apad,atrim=duration=${total.toFixed(6)}`;
  if (p.musica) {
    partes.push('[falas]asplit=2[voz][chave]');
    partes.push(`${atrasar(p.musica)},afade=t=out:st=${Math.max(0, total - 1).toFixed(6)}:d=1[m]`);
    partes.push('[m][chave]sidechaincompress=threshold=0.03:ratio=2:attack=30:release=1000[baixa]');
    somar.push('[baixa]');
  } else {
    partes.push('[falas]anull[voz]');
  }
  p.efeitos.forEach((e, i) => { partes.push(`${atrasar(e)}[e${i}]`); somar.push(`[e${i}]`); });
  partes.push(somar.length === 1 ? '[voz]anull[mix]' : `${somar.join('')}amix=inputs=${somar.length}:normalize=0:duration=first[mix]`);
  return partes.join(';');
}
