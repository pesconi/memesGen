// Revisão do vídeo pronto, antes de a pessoa ver: quem não fez o filme olha sequências com o tempo marcado e cada corte lado a lado.
// A auditoria de antes (auditor.ts) só vê imagens paradas; velocidade, peso, tecido e passagem entre planos só aparecem aqui.
import { existsSync, readFileSync } from 'node:fs';
import { CATEGORIAS, conferirResposta, darBaixas, sha, type Achado, type Baixa, type Gravidade } from './auditor.ts';
import { lerLicoes, perguntasLicoes, shaLicoes, type Licao } from './licoes.ts';

export interface PlanoFilme {
  id: string; /** Segundos no filme. */ de: number; ate: number; acao: string;
  /** Onde está cada cabeça de pessoa real: uma lista por pessoa, de [segundo no filme, x, y, largura, altura] em pixels. Entre um ponto e outro, anda em linha reta. */
  cabecas?: number[][][];
  /** Declara que ninguém real aparece de rosto neste plano. */
  semRosto?: boolean;
}
export interface PedidoFilme { filme: string; arquivo: string; historia: string; largura: number; altura: number; fps: number; planos: PlanoFilme[];
  /** Só quando alguém pede. O padrão é o revisor ver e conferir os rostos: a autorização da pessoa já cobre isso (dono, 2026-12-20). */
  cobrirRostos?: boolean;
  /** Alvos medidos iguais aos do filme que o dono já aprovou: não se julgam de novo. Quem escreve é o programa, nunca à mão. */
  herdados?: string[];
}
export type AchadoFilme = Omit<Achado, 'porta'> & { porta: 'filme'; id: string; baixa?: Baixa };
export interface LaudoFilme { versao: 1; filme: string; arquivoSha: string; licoesSha: string; auditadoEm: string; achados: AchadoFilme[]; liberado: boolean; motivo: string | null; /** Não julgados aqui: idênticos ao filme aprovado. */ herdados?: string[] }

export const cortesFilme = (p: PedidoFilme) => p.planos.slice(1).map((b, i) => ({ alvo: `${p.planos[i]!.id}|${b.id}`, de: p.planos[i]!, ate: b }));
export const alvosFilme = (p: PedidoFilme) => [...p.planos.map((x) => x.id), ...cortesFilme(p).map((x) => x.alvo)].filter((x) => !p.herdados?.includes(x));
/** `iguais[k]` = o quadro k é o do filme aprovado. Um plano só é herdado se todos os quadros forem; um corte, se os dois lados dele forem. */
export function alvosHerdados(p: PedidoFilme, iguais: boolean[]): string[] {
  const q = (s: number) => Math.round(s * p.fps);
  return [
    ...p.planos.filter((x) => { const b = iguais.slice(q(x.de), q(x.ate)); return b.length === q(x.ate) - q(x.de) && b.every(Boolean); }).map((x) => x.id),
    ...cortesFilme(p).filter((c) => iguais[q(c.ate.de) - 1] && iguais[q(c.ate.de)]).map((c) => c.alvo),
  ];
}
export function conferirFilme(p: PedidoFilme): void {
  if (!p.planos.length || new Set(p.planos.map((x) => x.id)).size !== p.planos.length) throw new Error('filme: sem planos ou com id repetido');
  p.planos.forEach((x, i) => {
    if (!(x.ate > x.de) || (i && Math.abs(x.de - p.planos[i - 1]!.ate) > 1 / p.fps)) throw new Error(`plano ${x.id}: os tempos não fecham`);
    if (!x.semRosto && !x.cabecas?.length) throw new Error(`plano ${x.id}: diga onde estão as cabeças ou marque semRosto`);
  });
}
/** Caixas a cobrir num instante, com folga. Fora do intervalo marcado a cabeça não está na tela. */
export function cabecasEm(x: PlanoFilme, t: number, fps: number, folga = 0.06): number[][] {
  const meio = 0.5 / fps;
  return (x.cabecas ?? []).flatMap((pts) => {
    const a = pts.filter((c) => c[0]! <= t + meio).at(-1), b = pts.find((c) => c[0]! > t + meio);
    if (!a || (!b && t > a[0]! + meio)) return [];
    const k = b ? Math.max(0, (t - a[0]!) / (b[0]! - a[0]!)) : 0, [cx, cy, w, h] = [1, 2, 3, 4].map((i) => a[i]! + ((b?.[i] ?? a[i]!) - a[i]!) * k) as [number, number, number, number];
    return [[cx - w * folga, cy - h * folga, w * (1 + 2 * folga), h * (1 + 2 * folga)].map(Math.round)];
  });
}
/** Instantes mostrados de um plano: a sequência inteira em passos iguais e, no trecho de mudança mais brusca, quadro a quadro. */
export function instantes(x: PlanoFilme, fps: number, n = 12): number[] {
  const a = Math.round(x.de * fps), b = Math.round(x.ate * fps) - 1, m = Math.min(n, b - a + 1);
  return [...new Set(Array.from({ length: m }, (_, i) => Math.round(a + ((b - a) * i) / Math.max(1, m - 1))))];
}

const ROSTO_COBERTO = 'As manchas cinzas cobrem rostos por privacidade; não são defeito, e rosto e expressão são conferidos por uma pessoa: responda nao_se_aplica ao que depender deles.';
const ROSTO_ABERTO = 'Os rostos estão à vista e são o ponto principal: é por eles que a pessoa se reconhece. Julgue defeito, expressão e se o rosto se mantém de um plano ao outro. Não diga quem é a pessoa nem opine se ela parece com alguém: isso é com ela.';
/** Volume em dB por quarto de segundo, com os cortes marcados. */
export function textoSom(niveis: number[], p: PedidoFilme, passo = 0.25): string {
  const cortes = p.planos.slice(1);
  return ['# Som medido', '', 'Em dB: perto de -10 é forte; abaixo de -35, quase silêncio. Salto de mais de 15 dB num corte pode soar picado.', '', ...niveis.map((n, i) => {
    const c = cortes.find((x) => x.de >= i * passo && x.de < (i + 1) * passo);
    return `${(i * passo).toFixed(2)} s: ${Math.round(n)}${c ? ` (corte para ${c.id})` : ''}`;
  }), ''].join('\n');
}

export function instrucoesFilme(p: PedidoFilme, licoes: Licao[]): string {
  return `Você é o revisor de um vídeo pronto. Você não o fez. A meta é parecer filmado de verdade, com qualidade de cinema: aqui param os erros que denunciam vídeo feito por IA. ${p.cobrirRostos ? ROSTO_COBERTO : ROSTO_ABERTO}

Em planos/, cada folha é um plano, com o segundo do filme escrito em cada quadro. Em bruscos/, o trecho de mudança mais rápida de cada plano, quadro a quadro (24 por segundo). Em cortes/, o último quadro de um plano e o primeiro do seguinte.${!p.cobrirRostos && p.planos.some((x) => x.cabecas?.length) ? ' Em rostos.jpg, o rosto de cada plano, ampliado e lado a lado.' : ''} Em som.md, o volume medido a cada quarto de segundo: você não ouve, mas confira se silêncio e pancada caem onde a imagem pede.

Primeiro olhe todas as folhas e escreva em "descricoes" o que se vê em cada alvo, antes de ler a história: nos planos, como cada coisa anda de um quadro ao outro e em quanto tempo; nos cortes, cada diferença. Alvos: ${alvosFilme(p).join(', ')}.${p.herdados?.length ? ` Não julgue ${p.herdados.join(', ')}: são, quadro a quadro, os do filme já aprovado, e não entram na resposta.` : ''}

Depois leia a história e os planos:
${p.historia}
${p.planos.map((x) => `- ${x.id} (${x.de.toFixed(2)} a ${x.ate.toFixed(2)} s): ${x.acao}`).join('\n')}

Meça, não suponha: quantos quadros uma coisa leva para atravessar a tela, quando começa e quando para. Compare também planos distantes do mesmo lugar.

${perguntasLicoes(licoes, 'filme')}

Gravidade: grave = uma pessoa comum nota na primeira vez, ou quebra a física ou a história; media = nota quem olha com atenção; leve = detalhe de acabamento. Na dúvida entre grave e media, diga o que pesou em "problema".

Responda com um JSON só: {"descricoes":[{"alvo":"...","texto":"..."}],"achados":[{"alvo":"...","porta":"filme","categoria":"...","vejo":"o que se vê, com o segundo","problema":"...","gravidade":"grave|media|leve","licao":"id, se veio de uma pergunta obrigatória","conserto":{"tipo":"pc|roteiro|imagem","como":"..."}}],"licoes":[...]}
categoria: ${CATEGORIAS.join(', ')}. conserto: pc = na montagem, sem custo; roteiro = mudar tempo, ordem ou texto; imagem = gerar de novo.
`;
}

export interface DadosLaudoFilme { pedido: PedidoFilme; arquivoSha: string; respostas: unknown[]; licoes: Licao[]; baixas?: Baixa[]; agora: string }
const abertos = (as: { gravidade: Gravidade; baixa?: Baixa }[]) => as.filter((a) => a.gravidade !== 'leve' && !a.baixa).length;
export function laudoFilme({ pedido, arquivoSha, respostas, licoes, baixas = [], agora }: DadosLaudoFilme): LaudoFilme {
  if (!respostas.length) throw new Error('filme: sem resposta do revisor');
  const alvos = alvosFilme(pedido), lidos = respostas.map((r) => conferirResposta(r, { nome: 'filme', exigidos: alvos, validos: alvos, portas: ['filme'] as const, licoes }));
  const conta = new Map<string, number>();
  const achados = lidos.flatMap((r) => r.achados).map((a): AchadoFilme => {
    const base = `filme/${a.alvo}/${a.categoria}`, n = (conta.get(base) ?? 0) + 1; conta.set(base, n);
    return { ...a, id: n > 1 ? `${base}/${n}` : base };
  });
  darBaixas(achados, baixas);
  const n = abertos(achados), motivo = n ? `${n} defeito(s) grave(s) ou médio(s) sem conserto nem aceite escrito` : null;
  return { versao: 1, filme: pedido.filme, arquivoSha, licoesSha: shaLicoes(licoes, ['filme']), auditadoEm: agora, achados, liberado: !motivo, motivo, ...(pedido.herdados?.length ? { herdados: pedido.herdados } : {}) };
}
/** Trava da entrega: chamar antes de mostrar o filme a alguém. */
export function exigirRevisao(arqFilme: string, arqLaudo: string, licoes: Licao[] = lerLicoes()): LaudoFilme {
  if (!existsSync(arqLaudo)) throw new Error('o filme não passou pela revisão');
  const l = JSON.parse(readFileSync(arqLaudo, 'utf8')) as LaudoFilme;
  if (l.arquivoSha !== sha(readFileSync(arqFilme))) throw new Error('o filme mudou depois da revisão');
  if (l.licoesSha !== shaLicoes(licoes, ['filme'])) throw new Error('há lição nova depois da revisão');
  if (!l.liberado || abertos(l.achados)) throw new Error(`filme travado: ${l.motivo ?? 'defeito em aberto'}`);
  return l;
}
