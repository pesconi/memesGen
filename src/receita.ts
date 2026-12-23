// Receita de um modelo aprovado: o filme do dono é o mestre, e cada cliente troca só a pessoa. O que não mostra rosto não é gerado de novo.
// O cliente não opina nem pede mudança: por isso nada sai sem passar por exigirIgualAoMestre, além da revisão do filme.
import { createHash } from 'node:crypto';
import type { Encaixe } from './encaixe.ts';
export interface Trecho { id: string; /** Quadros do mestre, `ate` fora. */ de: number; ate: number; /** Quadros de fusão com o mestre nas pontas, onde não há rosto. */ entra: number; sai: number; oQue: string; /** O trecho seguinte assume bem num corte visível do mestre, e não no meio de um plano. */ trocaNoCorte?: boolean; /** O que existe neste trecho e não pode mudar, em inglês. Citar o que não está nele faz o serviço inventar. */ mantem: string;
  /** Quantos quadros do clipe entram; o resto volta ao mestre, onde já não há rosto. */ usa?: number;
  /** Quadro do trecho a partir do qual a montagem casa o tempo com o mestre (arranque rápido, em que 2 quadros de atraso aparecem). */ acerto?: number;
  /** Cortes do mestre dentro do trecho (quadro em que o plano novo começa). O clipe costuma atrasá-los 2 a 4 quadros; a montagem casa. */ cortes?: number[];
  /** Quadro do mestre em que se faz a imagem-chave: a pessoa já no traje, em `<pasta>/chave-<id>.png`. Sem ela o serviço não acerta o rosto. */ chave: { quadro: number; /** O que a imagem mostra, em inglês. */ vista: string; /** De que lado se vê o rosto: diz qual foto manda. */ lado: 'frente' | 'perfil'; /** Outro trecho cuja chave também vai como referência (o perfil, quando a câmera passa de lado). */ apoio?: string };
  /** Entrada no meio de um movimento de câmera: se o clipe veio deslocado, a montagem o alinha ao mestre e o devolve devagar ao lugar dele (src/encaixe.ts). */ encaixe?: Encaixe;
  /** Quadros do filme (o fim fora) em que o sol some atrás da pessoa: se o clarão do clipe apaga de uma vez, a montagem o apaga aos poucos. */ brilho?: [number, number];
  /** Quadros do filme em que o rosto aparece: é neles que o juiz compara com as fotos. */ olhar?: number[];
  /** Quadros do filme em que a roupa é comparada com o modelo; inclui os de costas. */ roupa?: number[] }
export interface Receita {
  modelo: string; aprovado: string; mestre: string; sha: string; fps: number; quadros: number; largura: number; altura: number; servico: string;
  /** Só deixa de ser false depois de um filme inteiro feito por ela passar nas travas e o dono aprovar. */
  provada: false | Prova;
  /** Meta de custo por cliente, em US$, com imagens e tentativas. Passar dela avisa, nunca para o filme no meio. */ tetoCliente: number;
  /** Imagens-chave: serviço, texto e a ordem em que imagens e clipes são feitos e conferidos (o barato primeiro). */ chaves: { modelo: string; prompt: string; ordem: string[]; /** Só nas imagens de lado: o serviço repõe a ferida onde o ator anterior a tinha, então ela é apagada e refeita em dois pedidos à parte. */ corteLado?: { limpar: string; por: string } };
  trechos: Trecho[]; emendas: number[]; limites: Limites; prompt: string;
  /** Onde ficam os machucados da história, em inglês, para o juiz. */ feridas?: string;
}
/** O sim do dono a um filme inteiro feito por esta receita. Vale só para o texto que ele aprovou: mudou o texto, a receita volta a ser não provada. */
export interface Prova { /** `shaTexto` da receita no dia. */ texto: string; quem: string; /** O que a pessoa disse. */ palavras: string; quando: string }
/** Impressão digital de tudo na receita que muda o que o serviço faz. */
export const shaTexto = (r: Receita) => createHash('sha256').update(JSON.stringify([r.sha, r.servico, r.prompt, r.chaves, r.trechos, r.emendas, r.feridas ?? ''])).digest('hex');
export const provaValida = (r: Receita): Prova | null => (r.provada && r.provada.texto === shaTexto(r) && r.provada.quem?.trim() && r.provada.palavras?.trim() ? r.provada : null);
/** O texto fixo é julgado uma vez, com a receita. Com ela provada, o que o revisor acha no roteiro dos trechos já foi aceito pelo dono; imagens, leitura e ficha do cliente continuam segurando. */
export const aceitosNaReceita = (r: Receita, achados: { id: string; porta: string; alvo: string }[]): { achado: string; quem: string; motivo: string }[] => {
  const p = provaValida(r);
  return p ? achados.filter((a) => a.porta === 'roteiro' && r.trechos.some((t) => t.id === a.alvo)).map((a) => ({ achado: a.id, quem: p.quem, motivo: `texto fixo da receita, aprovado em ${p.quando}: "${p.palavras}"` })) : [];
};
export interface Limites { /** Diferença média (0 a 255) por segundo onde nada foi trocado. */ fixo: number; /** O mesmo onde a pessoa foi trocada. */ troca: number; ritmoMin: number; ritmoMax: number }
export interface Ficha { adulto: boolean; autorizacao: string; fotos: string[]; cabelo: string; barba: string; olhos: string; sinais: string; /** Formato de nariz, testa, maxilar, bochechas e pescoço. */ rosto: string; /** Teto do pedido em US$, com tentativas e conferências. Sem ele só as tentativas seguram o gasto. */ limite?: number }

const fimUsado = (t: Trecho) => t.de + (t.usa ?? t.ate - t.de);
export function conferirReceita(r: Receita): Receita {
  let fim = 0;
  for (const t of r.trechos) {
    const n = t.ate - t.de, s = n / r.fps;
    if (t.de < fim || t.ate > r.quadros) throw new Error(`trecho ${t.id}: fora do filme ou por cima de outro`);
    if (!Number.isInteger(s) || s < 3 || s > 30) throw new Error(`trecho ${t.id}: ${s} s; o serviço pede segundos inteiros, de 3 a 30`);
    if (t.entra + t.sai >= (t.usa ?? n)) throw new Error(`trecho ${t.id}: fusão maior que o trecho`);
    if (!t.chave || t.chave.quadro < t.de || t.chave.quadro >= t.ate || (t.chave.apoio && !r.trechos.some((x) => x.id === t.chave.apoio && x !== t))) throw new Error(`trecho ${t.id}: imagem-chave fora do trecho ou apoio que não existe`);
    if ((t.usa ?? n) > n || (t.acerto ?? 0) >= (t.usa ?? n)) throw new Error(`trecho ${t.id}: usa ou acerto fora do trecho`);
    fim = fimUsado(t);
  }
  if (!r.trechos.length) throw new Error('receita sem trechos');
  if ([...r.chaves.ordem].sort().join() !== r.trechos.map((t) => t.id).sort().join()) throw new Error('chaves.ordem precisa ter cada trecho uma vez');
  for (const t of r.trechos) if (t.cortes?.some((c, i) => c <= (t.cortes![i - 1] ?? 0) || c >= (t.usa ?? t.ate - t.de))) throw new Error(`trecho ${t.id}: cortes fora de ordem ou do trecho`);
  for (const t of r.trechos) if (t.roupa?.some((q) => q < t.de || q >= fimUsado(t))) throw new Error(`trecho ${t.id}: roupa fora do que entra no filme`);
  for (const t of r.trechos) if (t.olhar?.some((q) => q < t.de || q >= fimUsado(t))) throw new Error(`trecho ${t.id}: olhar fora do que entra no filme`);
  for (const t of r.trechos) if (t.brilho && !(t.brilho[0] >= t.de && t.brilho[1] <= fimUsado(t) && t.brilho[1] - t.brilho[0] >= 8)) throw new Error(`trecho ${t.id}: brilho fora do que entra no filme`);
  for (const t of r.trechos) if (t.encaixe) {
    const e = t.encaixe, fim = e.quadro + e.suave + e.funde, F = e.frente;
    if (!t.entra || e.quadro <= t.de || e.referencia < t.de || e.referencia > e.quadro || fim >= fimUsado(t)) throw new Error(`trecho ${t.id}: encaixe fora do trecho`);
    if (e.pula.length !== e.quadro - t.de || e.pula.some((p, i) => p < (e.pula[i - 1] ?? fim - 1) + 1 || p >= fimUsado(t))) throw new Error(`trecho ${t.id}: o encaixe precisa pular, depois de acabar, tantos quadros quantos atrasou`);
    if (F && !(F.desliza > e.quadro && F.desliza < F.ate - 2 && F.ate <= fim)) throw new Error(`trecho ${t.id}: o que passa na frente precisa sumir antes do fim do encaixe`);
  }
  return r;
}
/** Barra o pedido incompleto antes de gastar. */
export function conferirFicha(f: Ficha, lado: (arq: string) => number): void {
  const falta = [
    ...(f.adulto === true ? [] : ['confirmação de que é adulto']), ...(f.autorizacao?.trim() ? [] : ['autorização da pessoa']),
    ...((['cabelo', 'barba', 'olhos', 'sinais', 'rosto'] as const).filter((k) => !f[k]?.trim())),
    ...(f.fotos?.length >= 2 && f.fotos.length <= 4 ? [] : ['de 2 a 4 fotos: a primeira de frente e ao menos uma de perfil']),
    ...(f.fotos ?? []).filter((x) => lado(x) < 300).map((x) => `${x}: menos de 300 px`),
  ];
  for (const k of ['cabelo', 'barba', 'olhos', 'sinais', 'rosto'] as const) if (/\b(no|not|without)\b/i.test(f[k] ?? '')) falta.push(`${k} sem negação (descreva o que ele tem, não o que não tem)`);
  if (/\bblack\b/i.test(f.olhos ?? '')) falta.push('olhos com a cor da íris, sem "black" (o serviço pinta o olho inteiro de preto)');
  if (falta.length) throw new Error(`ficha do cliente: falta ${falta.join('; ')}`);
}
export const textoTroca = (r: Receita, f: Ficha, t: Trecho) => r.prompt.replace(/\{(\w+)\}/g, (_, k: string) => {
  const v = ({ ...f, mantem: t.mantem, vista: t.chave.vista } as unknown as Record<string, unknown>)[k];
  if (typeof v !== 'string' || !v.trim()) throw new Error(`texto da troca: falta ${k}`);
  return v.trim().replace(/\.$/, '');
});
/** Imagens da pessoa que vão com o trecho: a chave dele, a de apoio, o perfil e a frente. */
export const rostoDoTrecho = (t: Trecho, f: Ficha, pasta: string) => [`${pasta}/chave-${t.id}.png`, ...(t.chave.apoio ? [`${pasta}/chave-${t.chave.apoio}.png`] : []), ...f.fotos.slice(0, 2).reverse()];
/** Semelhança com as fotos, dada por quem não fez o filme. A trava contra o mestre não vê isso: um filme com a cena certa e outra pessoa já foi entregue. */
export interface Semelhanca { filmeSha: string; quem: string; reconheceriaASiMesmo: boolean; /** Nota de 0 a 10 por trecho, contra as fotos. */ notas: Record<string, number>; obs?: string }
export const NOTA_SEMELHANCA = 7;
export function problemasSemelhanca(r: Receita, s: Semelhanca, filmeSha: string): string[] {
  return [
    ...(s.filmeSha === filmeSha ? [] : ['a semelhança foi medida em outro filme']), ...(s.quem?.trim() ? [] : ['falta dizer quem comparou']),
    ...(s.reconheceriaASiMesmo === true ? [] : ['a pessoa não se reconheceria']),
    ...r.trechos.filter((t) => !(s.notas?.[t.id]! >= NOTA_SEMELHANCA)).map((t) => `trecho ${t.id}: semelhança ${s.notas?.[t.id] ?? 'sem nota'}, o mínimo é ${NOTA_SEMELHANCA}`),
  ];
}
/** Nota dada a uma imagem-chave ou a um clipe, presa ao arquivo, por quem comparou com as fotos. */
export interface Nota { arquivo: string; sha: string; quem: string; nota: number }
export type Situacao = 'falta' | 'sem nota' | 'reprovado' | 'aprovado';
/** `sha` ausente = o arquivo ainda não existe. */
export function situacao(notas: Nota[], arquivo: string, sha: string | undefined): Situacao {
  if (!sha) return 'falta';
  const n = notas.findLast((x) => x.arquivo === arquivo && x.sha === sha);
  return !n ? 'sem nota' : n.nota >= NOTA_SEMELHANCA ? 'aprovado' : 'reprovado';
}
/** Barra o gasto seguinte enquanto o anterior não tiver sido conferido e aprovado. `antes`: o que já devia estar pronto. */
export function exigirVez(arquivo: string, antes: string[], de: (arquivo: string) => Situacao): void {
  const pend = antes.find((a) => de(a) !== 'aprovado');
  if (pend) throw new Error(`antes de pagar ${arquivo}: ${pend} está ${de(pend)}`);
  if (de(arquivo) === 'aprovado') throw new Error(`${arquivo} já está aprovado; não se paga de novo`);
  if (de(arquivo) === 'sem nota') throw new Error(`${arquivo} já existe e espera a nota`);
}
/** Quanto do teto fica guardado para as conferências, que são pagas depois de cada peça. */
export const RESERVA_CONFERENCIA = 1;
export class SemVerba extends Error {}
/** Barra a peça que faria o pedido passar do teto dado pelo dono. */
export function exigirLimite(gasto: number, usd: number, limite?: number, reserva = RESERVA_CONFERENCIA): void {
  if (limite === undefined) return;
  if (!(limite > 0)) throw new Error('limite do pedido precisa ser um valor em US$');
  if (gasto + usd + reserva > limite + 1e-9) throw new SemVerba(`o teto de ${limite.toFixed(2)} US$ não cobre mais este passo: já gasto ${gasto.toFixed(2)}, ele pode custar ${usd.toFixed(2)}${reserva ? ` e ${reserva.toFixed(2)} ficam para conferir` : ''}`);
}
/** Aviso quando o cliente vai sair mais caro que a meta. Não recusa: parar no meio joga fora tudo o que já foi pago. */
export function avisoMeta(gasto: number, usd: number, reservaClipes: number, meta: number): string | null {
  const total = gasto + usd + reservaClipes;
  return total > meta + 1e-9 ? `aviso: este cliente deve sair por ${total.toFixed(2)} US$, acima da meta de ${meta.toFixed(2)} (já gasto ${gasto.toFixed(2)}, agora ${usd.toFixed(2)}, clipes que faltam ${reservaClipes.toFixed(2)})` : null;
}
/** Imagens que vão com o pedido da imagem-chave: o quadro do mestre, a foto que manda, a outra e a primeira chave aprovada. */
export const refsChave = (r: Receita, t: Trecho, f: Ficha, pasta: string) => {
  const [frente, perfil, ...resto] = f.fotos as [string, string, ...string[]], primeira = r.chaves.ordem[0]!;
  return [`${pasta}/base-${t.id}.png`, ...(t.chave.lado === 'perfil' ? [perfil, frente] : [frente, perfil]), ...(t.id === primeira ? [] : [`${pasta}/chave-${primeira}.png`]), ...resto];
};
export const textoChave = (r: Receita, f: Ficha, t: Trecho) => {
  const lado = t.chave.lado === 'perfil', v: Record<string, string> = { ...(f as unknown as Record<string, string>),
    manda: lado ? 'image 2 shows him from the side and rules the profile, image 3 shows his face from the front' : 'image 2 shows his face from the front and rules, image 3 shows his profile',
    apoio: t.id === r.chaves.ordem[0] ? '' : ' Image 4 is an approved film close-up of him in costume: match his skin, his beard and the place of his two small cuts.' };
  return r.chaves.prompt.replace(/\{(\w+)\}/g, (_, k: string) => { if (typeof v[k] !== 'string') throw new Error(`texto da imagem-chave: falta ${k}`); return v[k]; });
};
export const segundosTrocados = (r: Receita) => r.trechos.reduce((s, t) => s + (t.ate - t.de) / r.fps, 0);

export type Quadro = ArrayLike<number>;
const dist = (a: Quadro, b: Quadro) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i]! - b[i]!); return s / a.length; };
const media = (x: number[]) => x.reduce((s, v) => s + v, 0) / x.length;
/** O clipe não casa com o modelo: é defeito do clipe, e não do programa, e pede outra tentativa. */
export class ClipeSemEncaixe extends Error {}
/** Onde o clipe pôs cada corte do mestre: a maior mudança de quadro perto do lugar certo, e só se for mesmo um corte. O serviço de vídeo já atrasou um corte em 11 quadros sem estragar os planos. */
export function acharCortes(t: Trecho, clipe: Quadro[], folga = 14): number[] {
  const passo = clipe.slice(1).map((q, i) => dist(clipe[i]!, q));
  return (t.cortes ?? []).map((c) => {
    const ks = Array.from({ length: 2 * folga + 1 }, (_, i) => c - folga + i).filter((k) => k >= 1 && k <= passo.length);
    const k = ks.reduce((a, b) => (passo[b - 1]! > passo[a - 1]! ? b : a)), viz = [passo[k - 3], passo[k - 2], passo[k], passo[k + 1]].filter((v) => v !== undefined);
    if (passo[k - 1]! < 3 * (media(viz) + 0.5)) throw new ClipeSemEncaixe(`trecho ${t.id}: o clipe não tem o corte do quadro ${c}`);
    return k;
  });
}
/** Quais quadros do clipe entram: os mesmos do mestre e, a partir de `acerto`, o que mais casa com ele, sempre para a frente e pulando no máximo 3. */
export function escolherQuadros(t: Trecho, mestre: Quadro[], clipe: Quadro[]): number[] {
  const n = t.usa ?? t.ate - t.de, saida: number[] = [], achados = acharCortes(t, clipe);
  for (let k = 0; k < Math.min(n, t.acerto ?? n); k++) {
    const i = (t.cortes ?? []).findLastIndex((c) => k >= c), q = i < 0 ? k : k + achados[i]! - t.cortes![i]!, fim = achados[i + 1];
    if (q >= (fim ?? clipe.length)) throw new ClipeSemEncaixe(`trecho ${t.id}: no clipe o plano acaba antes do que no mestre (quadro ${k})`);
    saida.push(q);
  }
  // A melhor sequência inteira, e não o melhor quadro de cada vez: quem escolhe um a um pula cedo demais e fica sem clipe no fim
  let caminhos = new Map([[saida.at(-1) ?? -1, { custo: 0, qs: [] as number[] }]]);
  for (let k = saida.length; k < n; k++) {
    const novos: typeof caminhos = new Map();
    for (const [j, c] of caminhos) for (let q = j + 1; q <= j + 4 && q < clipe.length; q++) {
      const custo = c.custo + dist(clipe[q]!, mestre[t.de + k]!);
      if (custo < (novos.get(q)?.custo ?? Infinity)) novos.set(q, { custo, qs: [...c.qs, q] });
    }
    if (!novos.size) throw new ClipeSemEncaixe(`trecho ${t.id}: faltam quadros no clipe para casar com o mestre`);
    caminhos = novos;
  }
  saida.push(...[...caminhos.values()].reduce((a, b) => (b.custo < a.custo ? b : a)).qs);
  return saida;
}
/** Diferença do que está em volta da cabeça trocada: o terço das regiões que mais se parece (fundo, ombros), no melhor encaixe de até 2 quadros e 2 pontos. Média e mediana acusavam o close, onde a cabeça nova ocupa mais de meia imagem. Medido no herói: pessoa nova até 14; versões reprovadas de 17 a 60. */
export function cenaEmVolta(m: Quadro, vizinhos: Quadro[], larg: number, folga = 2): number {
  const alt = m.length / larg, fy = alt > 20 ? folga : 0, tw = Math.ceil(larg / 6), th = Math.max(1, Math.ceil(alt / 10));
  let melhor = Infinity;
  for (const q of vizinhos) for (let dy = -fy; dy <= fy; dy++) for (let dx = -folga; dx <= folga; dx++) {
    const soma = new Float64Array(60), conta = new Float64Array(60);
    for (let y = fy; y < alt - fy; y += alt > 20 ? 2 : 1) for (let x = folga; x < larg - folga; x++) {
      const r = Math.floor(y / th) * 6 + Math.floor(x / tw); soma[r]! += Math.abs(m[y * larg + x]! - q[(y + dy) * larg + x + dx]!); conta[r]! += 1;
    }
    const l = [...soma].map((v, r) => v / conta[r]!).filter((v) => !Number.isNaN(v)).sort((a, b) => a - b);
    melhor = Math.min(melhor, l[Math.floor(l.length * 0.3)]!);
  }
  return melhor;
}
/** Quanto o enquadramento pode fugir do mestre: aproximação e deslocamento (fração da largura e da altura). O filme aceito pelo dono chegou a 1,22 e a 7,5% da altura. */
const ENQUADRE = { menor: 0.8, maior: 1.25, x: 0.09, y: 0.08 };
/**
 * A mesma cena filmada um pouco mais de perto ou de lado? Procura a aproximação e o deslocamento em que o fundo volta a bater e devolve a diferença que sobra.
 * No filme aceito cai de 22 para menos de 16; outro lugar ou outra luz continua acima (17 ou mais nas versões reprovadas).
 */
export function cenaReenquadrada(m: Quadro, vizinhos: Quadro[], larg: number): number {
  const alt = m.length / larg; if (alt <= 20) return Infinity;
  const tw = Math.ceil(larg / 6), th = Math.ceil(alt / 10), mx = Math.round(larg * ENQUADRE.x), my = Math.round(alt * ENQUADRE.y);
  const custo = (q: Quadro, s: number, dx: number, dy: number, p: number): number => {
    const soma = new Float64Array(60), conta = new Float64Array(60), l: number[] = [];
    for (let y = 1; y < alt - 1; y += p) for (let x = 1; x < larg - 1; x += p) {
      const u = Math.round((x - larg / 2) * s + larg / 2 + dx), v = Math.round((y - alt / 2) * s + alt / 2 + dy);
      if (u < 0 || v < 0 || u >= larg || v >= alt) continue;
      const r = Math.floor(y / th) * 6 + Math.floor(x / tw); soma[r]! += Math.abs(m[y * larg + x]! - q[v * larg + u]!); conta[r]! += 1;
    }
    for (let r = 0; r < 60; r++) if (conta[r]! > 0.4 * (tw / p) * (th / p)) l.push(soma[r]! / conta[r]!);
    return l.length < 36 ? Infinity : l.sort((a, b) => a - b)[Math.floor(l.length * 0.3)]!; // com pouca imagem em comum não é a mesma cena
  };
  const meio = vizinhos[Math.floor(vizinhos.length / 2)]!;
  let b = { e: Infinity, s: 1, dx: 0, dy: 0 };
  for (let s = ENQUADRE.menor; s <= ENQUADRE.maior + 1e-9; s += 0.05) for (let dy = -my; dy <= my; dy += 2) for (let dx = -mx; dx <= mx; dx += 2) {
    const e = custo(meio, s, dx, dy, 4); if (e < b.e) b = { e, s, dx, dy };
  }
  let melhor = Infinity;
  for (const q of vizinhos) for (const s of [-0.04, -0.02, 0, 0.02, 0.04].map((d) => b.s + d)) for (let dy = b.dy - 1; dy <= b.dy + 1; dy++) for (let dx = b.dx - 1; dx <= b.dx + 1; dx++) melhor = Math.min(melhor, custo(q, s, dx, dy, 2));
  return melhor;
}
export interface Janela { de: number; trocado: boolean; diferenca: number; ritmo: number; problemas: string[] }
/** Movimento que precisa faltar, em tons por quadro, para um ritmo baixo contar. No fim da aproximação a câmera já está parando: ali falta 2,6 no filme aceito e o ritmo cai a 0,61 sem travar. Nas versões que travavam faltam 6 ou mais. */
const FALTA_MOVIMENTO = 3;
/**
 * O filme do cliente contra o mestre, segundo a segundo: mesma imagem onde nada mudou, mesma cena e mesmo ritmo onde a pessoa mudou.
 * Provada nas versões reprovadas do herói (7, 8, 9 e 10): a cópia de celular do mestre dá 0,6; os trechos de que o dono reclamou passam do limite.
 */
export function comparar(mestre: Quadro[], filme: Quadro[], r: Receita, larg: number): Janela[] {
  if (filme.length !== mestre.length) throw new Error(`o filme tem ${filme.length} quadros; o mestre tem ${mestre.length}`);
  const n = mestre.length, trocado = (k: number) => r.trechos.some((t) => k >= t.de && k < fimUsado(t));
  const perto = (k: number) => filme.slice(Math.max(0, k - 2), k + 3);
  const dif = (k: number) => (trocado(k) ? cenaEmVolta(mestre[k]!, perto(k), larg) : dist(mestre[k]!, filme[k]!));
  const passo = (q: Quadro[], k: number) => (k + 1 < n ? dist(q[k]!, q[k + 1]!) : 0);
  const saida: Janela[] = [];
  for (let de = 0; de < n;) {
    const lado = trocado(de); let ate = de;
    while (ate < n && ate < de + r.fps && trocado(ate) === lado) ate++;
    const ks = Array.from({ length: ate - de }, (_, i) => de + i), olhados = ks.filter((_, i) => !lado || i % 4 === 0);
    let diferenca = media(olhados.map(dif));
    if (lado && diferenca > r.limites.troca) diferenca = Math.min(diferenca, media(olhados.map((k) => cenaReenquadrada(mestre[k]!, perto(k), larg))));
    const pm = media(ks.map((k) => passo(mestre, k))), pf = media(ks.map((k) => passo(filme, k))), ritmo = Math.max(pf, 0.3) / Math.max(pm, 0.3), problemas: string[] = [];
    if (diferenca > (lado ? r.limites.troca : r.limites.fixo)) problemas.push(lado ? 'a cena não é a do modelo' : 'mudou onde nada devia mudar');
    if (lado && ks.length >= r.fps / 2 && ritmo < r.limites.ritmoMin && (pm - pf > FALTA_MOVIMENTO || ritmo < 0.5)) problemas.push('movimento mais lento ou travado que o do modelo');
    if (lado && ks.length >= r.fps / 2 && ritmo > r.limites.ritmoMax) problemas.push('movimento mais brusco que o do modelo');
    saida.push({ de, trocado: lado, diferenca, ritmo, problemas }); de = ate;
  }
  return saida;
}
/** Mudança de cada região da imagem (6 por 10) de um quadro para o seguinte (ou para o que vem `passo` quadros depois). A média da imagem inteira esconde o que muda só no rosto. */
function regioes(q: Quadro[], larg: number, passo = 1): number[][] {
  const alt = q[0]!.length / larg, tw = Math.ceil(larg / 6), th = Math.max(1, Math.ceil(alt / 10));
  return q.slice(passo).map((b, k) => {
    const a = q[k]!, soma: number[] = [], conta: number[] = [];
    for (let i = 0; i < b.length; i++) { const r = Math.floor(i / larg / th) * 6 + Math.floor((i % larg) / tw); soma[r] = (soma[r] ?? 0) + Math.abs(a[i]! - b[i]!); conta[r] = (conta[r] ?? 0) + 1; }
    return soma.map((v, r) => v / conta[r]!);
  });
}
/** Capa ou braço entrando no quadro: região da borda, com dois passos seguidos quase iguais que se somam. O que muda de repente muda num quadro só, e um clarão de um quadro volta para onde estava. */
const entraPelaBorda = (p: number[][], dois: number[][], k: number, r: number): boolean =>
  (r % 6 === 0 || r % 6 === 5 || r < 6 || r >= 54) && [k - 1, k].some((i) => Math.min(p[i]?.[r] ?? 0, p[i + 1]?.[r] ?? 0) > 0.8 * p[k]![r]! && (dois[i]?.[r] ?? 0) > 1.2 * p[k]![r]!);
/** Quanto a região que mais pulou pulou acima do próprio ritmo dela, em cada passagem de quadro. */
const pulos = (p: number[][], dois?: number[][]) => p.map((x, k) => Math.max(...x.map((v, r) => {
  if (dois && entraPelaBorda(p, dois, k, r)) return 0;
  const viz = [...p.slice(Math.max(0, k - 4), k), ...p.slice(k + 1, k + 5)].map((y) => y[r]!);
  return v > 8 ? v / (media(viz) + 1.5) : 0;
})));
/** Pulo de uma região que o mestre não tem ali: rosto que muda de repente, corte que não existe. Na versão 1 do herói acha o quadro 58, onde o dono viu o rosto mudar. */
export function saltosNovos(mestre: Quadro[], filme: Quadro[], larg: number): number[] {
  const a = pulos(regioes(mestre, larg)), b = pulos(regioes(filme, larg), regioes(filme, larg, 2));
  return b.flatMap((v, k) => (v > 2.8 && v > 1.4 * Math.max(...a.slice(Math.max(0, k - 3), k + 4)) ? [k + 1] : []));
}
/** Quadro quase repetido no meio de um movimento: a sensação de "25% menos quadros" do giro. O mestre não tem nenhum. */
export function engasgos(filme: Quadro[]): number[] {
  const p = filme.slice(1).map((x, i) => dist(filme[i]!, x));
  return p.flatMap((v, k) => (k > 0 && k + 1 < p.length && Math.min(p[k - 1]!, p[k + 1]!) > 1.2 && v < 0.55 * Math.min(p[k - 1]!, p[k + 1]!) ? [k + 1] : []));
}
/** Dois quadros em tons de cinza são o mesmo, fora o ruído de gravar de novo? Olha a média e o pior pedaço de 20 por 20: mudança pequena num canto também conta. */
export function mesmoQuadro(a: Uint8Array, b: Uint8Array, largura: number, media = 0.6, pedaco = 1): boolean {
  const alto = a.length / largura, somas = new Map<number, [number, number]>();
  if (a.length !== b.length) return false;
  let total = 0;
  for (let i = 0; i < a.length; i++) {
    const d = Math.abs(a[i]! - b[i]!), k = Math.floor(Math.floor(i / largura) / 20) * alto + Math.floor((i % largura) / 20), s = somas.get(k);
    total += d;
    if (s) { s[0] += d; s[1]++; } else somas.set(k, [d, 1]);
  }
  return total / a.length < media && [...somas.values()].every(([d, n]) => d / n < pedaco);
}

/** A ferida desta imagem é apagada e refeita à parte? A primeira imagem é a que dá o modelo da ferida. */
export const corteSeparado = (r: Receita, t: Trecho): boolean => !!r.chaves.corteLado && t.chave.lado === 'perfil' && t.id !== r.chaves.ordem[0];
/** Os pedidos de uma imagem-chave, em ordem: o último sai com o nome definitivo. */
export function pedidosChave(r: Receita, t: Trecho, f: Ficha, pasta: string, correcao = ''): Array<{ saida: string; prompt: string; refs: string[] }> {
  const final = `${pasta}/chave-${t.id}.png`, corte = r.chaves.corteLado;
  const inteira = { saida: final, prompt: textoChave(r, f, t) + correcao, refs: refsChave(r, t, f, pasta) };
  if (!corte || !corteSeparado(r, t)) return [inteira];
  const rosto = `${pasta}/passo-${t.id}-rosto.png`, limpa = `${pasta}/passo-${t.id}-limpa.png`;
  return [{ ...inteira, saida: rosto }, { saida: limpa, prompt: corte.limpar, refs: [rosto] }, { saida: final, prompt: corte.por + (correcao.includes('wounds: ') ? correcao : ''), refs: [limpa, `${pasta}/chave-${r.chaves.ordem[0]!}.png`] }];
}
