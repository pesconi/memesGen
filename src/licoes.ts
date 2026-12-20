// O que o sistema aprende com os próprios erros. Cada lição ativa é uma pergunta que o revisor tem de responder; sem resposta, a porta não abre.
// Avaliação final baixa abre uma revisão, e filme novo não entra em auditoria enquanto ela não virar lição (ou tiver motivo escrito para não virar).
// As lições ficam no Git e falam do tipo de erro, nunca do cliente. As avaliações têm palavras do cliente e ficam em data/, fora do Git.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';

export const ARQ_LICOES = 'projetos/licoes.json', ARQ_AVALIACOES = 'data/avaliacoes.json';
export const LUGARES = ['roteiro', 'quadros', 'movimento', 'filme'] as const;
export type Lugar = (typeof LUGARES)[number];
export interface Licao {
  id: string; /** Dia em que nasceu ou em que a pergunta foi refeita por último. */ revisada: string; origem: 'dono' | 'cliente' | 'revisor' | 'teste';
  erro: string; causa: string; regra: string; pergunta: string; /** Em que conferências a pergunta é feita. */ onde: Lugar[]; ativa: boolean;
}
export type Tratamento = { licoes: string[]; quando: string } | { semRegra: string; quem: string; quando: string };
export interface Avaliacao { id: string; filme: string; quem: string; quando: string; /** De 1 a 5. */ nota: number; comentario: string; tratamento?: Tratamento }
export interface RespostaLicao { id: string; situacao: 'ok' | 'defeito' | 'nao_se_aplica'; vejo: string }

/** Até esta nota, a avaliação obriga a rever o processo. */
export const NOTA_BAIXA = 3;
const texto = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const ler = <T>(arq: string): T => JSON.parse(readFileSync(arq, 'utf8').replace(/^\uFEFF/, '')) as T;

export function conferirLicoes(ls: Licao[]): Licao[] {
  const erros = ls.flatMap((l, i) => {
    const falta = (['id', 'revisada', 'erro', 'causa', 'regra', 'pergunta'] as const).filter((k) => !texto(l[k]));
    return [...falta.map((k) => `lição ${l.id ?? i + 1}: falta ${k}`), ...(l.onde?.length && l.onde.every((x) => LUGARES.includes(x)) ? [] : [`lição ${l.id ?? i + 1}: onde`])];
  });
  if (new Set(ls.map((l) => l.id)).size !== ls.length) erros.push('id de lição repetido');
  if (erros.length) throw new Error(erros.join('; '));
  return ls;
}
export const lerLicoes = (arq = ARQ_LICOES): Licao[] => conferirLicoes(ler(arq));
export const lerAvaliacoes = (arq = ARQ_AVALIACOES): Avaliacao[] => (existsSync(arq) ? ler(arq) : []);
export const doLugar = (ls: Licao[], onde: Lugar) => ls.filter((l) => l.ativa && l.onde.includes(onde));
/** Muda quando entra, sai ou muda uma pergunta: laudo feito com perguntas antigas deixa de valer. */
export const shaLicoes = (ls: Licao[], lugares: readonly Lugar[]) => createHash('sha256').update(JSON.stringify(ls.filter((l) => l.ativa && l.onde.some((x) => lugares.includes(x))).map((l) => [l.id, l.pergunta, l.onde]).sort())).digest('hex');

/** O trecho que entra nas instruções do revisor. */
export function perguntasLicoes(ls: Licao[], onde: Lugar): string {
  const q = doLugar(ls, onde);
  if (!q.length) return '';
  return `Perguntas obrigatórias, nascidas de erros que já chegaram a quem assiste. Responda a todas, olhando o material inteiro, em "licoes" no mesmo JSON:
${q.map((l) => `- ${l.id}: ${l.pergunta}`).join('\n')}
"licoes":[{"id":"...","situacao":"ok|defeito|nao_se_aplica","vejo":"o que você viu que sustenta a resposta, com o alvo"}]. Cada "defeito" precisa também de um achado com "licao":"<id>".`;
}
/** Diz o que falta nas respostas às lições. */
export function faltaNasLicoes(ls: Licao[], onde: Lugar, respostas: unknown, achados: { licao?: string }[]): string[] {
  const rs = Array.isArray(respostas) ? (respostas as Partial<RespostaLicao>[]) : [];
  return doLugar(ls, onde).flatMap((l) => {
    const r = rs.find((x) => x?.id === l.id);
    if (!r || !['ok', 'defeito', 'nao_se_aplica'].includes(r.situacao ?? '') || !texto(r.vejo)) return [`lição ${l.id} sem resposta`];
    return r.situacao === 'defeito' && !achados.some((a) => a.licao === l.id) ? [`lição ${l.id}: defeito sem achado`] : [];
  });
}

export function novaAvaliacao(as: Avaliacao[], a: Omit<Avaliacao, 'id' | 'tratamento'>): Avaliacao {
  if (!Number.isInteger(a.nota) || a.nota < 1 || a.nota > 5) throw new Error('nota de 1 a 5');
  if (!texto(a.filme) || !texto(a.quem)) throw new Error('falta o filme ou quem avaliou');
  if (a.nota <= NOTA_BAIXA && !texto(a.comentario)) throw new Error('nota baixa precisa dizer o que incomodou');
  return { id: `a${as.length + 1}`, ...a };
}
export const revisoesAbertas = (as: Avaliacao[]) => as.filter((a) => a.nota <= NOTA_BAIXA && !a.tratamento);
/**
 * Fecha a revisão de uma avaliação. A lição apontada tem de ser nova ou ter tido a pergunta refeita depois da avaliação:
 * se o erro passou por uma pergunta que já existia, a pergunta não serviu.
 */
export function tratar(a: Avaliacao, t: Tratamento, ls: Licao[]): Avaliacao {
  if ('semRegra' in t) { if (!texto(t.semRegra) || !texto(t.quem)) throw new Error('sem regra exige motivo e quem decidiu'); return { ...a, tratamento: t }; }
  if (!t.licoes.length) throw new Error('diga que lição nasceu da avaliação');
  for (const id of t.licoes) {
    const l = ls.find((x) => x.id === id && x.ativa);
    if (!l) throw new Error(`lição ${id} não existe ou está parada`);
    if (l.revisada.slice(0, 10) < a.quando.slice(0, 10)) throw new Error(`a lição ${id} já existia e não pegou o erro: refaça a pergunta dela`);
  }
  return { ...a, tratamento: t };
}
export function exigirSemRevisao(as: Avaliacao[]): void {
  const ab = revisoesAbertas(as);
  if (ab.length) throw new Error(`avaliação baixa sem revisão: ${ab.map((a) => `${a.id} (${a.filme}, nota ${a.nota})`).join(', ')}. Trate com scripts/licoes.ts antes de um filme novo`);
}
