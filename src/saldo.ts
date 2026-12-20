// Saldo do cliente num filme criado do zero (decisão REV4): paga antes, cada etapa desconta um preço fixo mostrado antes,
// e quem encerra recebe de volta o que não usou. Só regras, em centavos inteiros, sem banco nem página: a tela usa este mesmo arquivo.
// Não confundir com src/gastos.ts, que é o custo do estúdio com os fornecedores. O cliente só vê preço.

export interface Etapa { id: string; nome: string; preco: number; /** Mudanças de ideia já incluídas no preço. */ mudancas: number; /** Preço de cada mudança além das incluídas. */ precoMudanca: number }
export interface Plano { moeda: string; etapas: Etapa[] }
export const MOTIVOS = ['rosto', 'historia', 'visual', 'preco', 'outro'] as const;
export type Motivo = (typeof MOTIVOS)[number];
export const OFERTAS = ['refazer', 'caminho', 'conversa'] as const;
export type Oferta = (typeof OFERTAS)[number];
export type Evento =
  | { tipo: 'pagou'; valor: number }
  /** O cliente viu o preço e mandou fazer: o valor fica separado até a etapa sair. */
  | { tipo: 'iniciou'; etapa: string }
  | { tipo: 'entregou'; etapa: string }
  /** Não saiu nada que preste: o valor separado volta para o saldo. */
  | { tipo: 'falhou'; etapa: string }
  /** `estudio` = defeito nosso, nunca desconta. */
  | { tipo: 'mudou'; etapa: string; culpa: 'cliente' | 'estudio' }
  | { tipo: 'quis-parar'; motivo: Motivo }
  | { tipo: 'ficou'; oferta: Oferta }
  | { tipo: 'encerrou' };

export interface Conta {
  pago: number; usado: number; separado: number; saldo: number;
  entregues: string[]; fazendo: string | null; proxima: Etapa | null;
  mudancas: Record<string, number>;
  /** Pediu para parar e ainda não respondeu à oferta. */ parando: Motivo | null;
  /** A etapa refeita de graça vale uma vez por filme. */ cortesiaUsada: boolean;
  encerrada: boolean; devolver: number; pronto: boolean;
}

export function conferirPlano(p: Plano): void {
  if (!p.etapas.length || new Set(p.etapas.map((e) => e.id)).size !== p.etapas.length) throw new Error('plano sem etapas ou com etapa repetida');
  for (const e of p.etapas) if (![e.preco, e.mudancas, e.precoMudanca].every((n) => Number.isSafeInteger(n) && n >= 0) || e.preco === 0) throw new Error(`${e.id}: preço em centavos inteiros`);
}
export const precoTotal = (p: Plano) => p.etapas.reduce((s, e) => s + e.preco, 0);
/** Quanto custa ao cliente a próxima mudança de ideia numa etapa. */
export const precoDaMudanca = (p: Plano, c: Conta, etapa: string): number => {
  const e = p.etapas.find((x) => x.id === etapa);
  if (!e) throw new Error(`etapa ${etapa} não existe`);
  return (c.mudancas[etapa] ?? 0) < e.mudancas ? 0 : e.precoMudanca;
};

/** O que falta pagar a mais para uma mudança sem tirar dinheiro das etapas que ainda faltam: o filme tem de poder acabar. */
export const faltaParaMudar = (p: Plano, c: Conta, etapa: string): number =>
  Math.max(0, precoDaMudanca(p, c, etapa) + p.etapas.slice(c.entregues.length).reduce((s, e) => s + e.preco, 0) - c.saldo);

export function conta(p: Plano, eventos: Evento[]): Conta {
  conferirPlano(p);
  const c: Conta = { pago: 0, usado: 0, separado: 0, saldo: 0, entregues: [], fazendo: null, proxima: p.etapas[0]!, mudancas: {}, parando: null, cortesiaUsada: false, encerrada: false, devolver: 0, pronto: false };
  for (const e of eventos) {
    if (c.encerrada) throw new Error('o filme foi encerrado');
    if (c.parando && e.tipo !== 'ficou' && e.tipo !== 'encerrou') throw new Error('responda primeiro se quer parar');
    const livre = c.pago - c.usado - c.separado;
    if (e.tipo === 'pagou') {
      if (!Number.isSafeInteger(e.valor) || e.valor <= 0) throw new Error('valor inválido');
      c.pago += e.valor;
    } else if (e.tipo === 'iniciou') {
      if (c.fazendo) throw new Error('já há uma etapa em produção');
      if (c.proxima?.id !== e.etapa) throw new Error(`${e.etapa} não é a próxima etapa`);
      if (c.proxima.preco > livre) throw new Error('saldo não cobre a etapa');
      c.separado = c.proxima.preco; c.fazendo = e.etapa;
    } else if (e.tipo === 'entregou' || e.tipo === 'falhou') {
      if (c.fazendo !== e.etapa) throw new Error(`${e.etapa} não está em produção`);
      if (e.tipo === 'entregou') { c.usado += c.separado; c.entregues.push(e.etapa); c.proxima = p.etapas[c.entregues.length] ?? null; }
      c.separado = 0; c.fazendo = null;
    } else if (e.tipo === 'mudou') {
      if (c.fazendo || c.entregues.at(-1) !== e.etapa) throw new Error('só a última etapa entregue pode mudar');
      if (e.culpa === 'cliente') {
        const preco = precoDaMudanca(p, c, e.etapa);
        if (preco && faltaParaMudar(p, c, e.etapa) > 0) throw new Error('a mudança deixaria o filme sem saldo para acabar');
        c.usado += preco; c.mudancas[e.etapa] = (c.mudancas[e.etapa] ?? 0) + 1;
      }
    } else if (e.tipo === 'quis-parar') {
      if (!c.proxima && !c.fazendo) throw new Error('o filme já está pronto');
      c.parando = e.motivo;
    } else if (e.tipo === 'ficou') {
      if (!c.parando) throw new Error('ninguém pediu para parar');
      if (e.oferta === 'refazer') {
        if (c.cortesiaUsada || !c.entregues.length) throw new Error('a etapa de graça não está disponível');
        c.cortesiaUsada = true;
      }
      c.parando = null;
    } else {
      if (!c.parando) throw new Error('pergunte o motivo antes de encerrar');
      // O que já foi mandado fazer já custou: entra como usado.
      c.usado += c.separado; c.separado = 0; c.fazendo = null; c.parando = null; c.encerrada = true;
    }
    c.saldo = c.pago - c.usado - c.separado;
    c.devolver = c.encerrada ? c.saldo : 0;
    c.pronto = !c.proxima && !c.encerrada;
  }
  return c;
}

/** Junta um evento só se as regras deixarem. */
export function acrescentar(p: Plano, eventos: Evento[], e: Evento): Evento[] { const r = [...eventos, e]; conta(p, r); return r; }

/** O que oferecer a quem quer sair, do mais útil para o menos. Encerrar está sempre disponível ao lado. */
export function ofertas(c: Conta): Oferta[] {
  const r: Oferta[] = c.parando === 'preco' ? ['conversa'] : c.parando === 'historia' ? ['caminho', 'refazer', 'conversa'] : ['refazer', 'caminho', 'conversa'];
  return r.filter((x) => x !== 'refazer' || (!c.cortesiaUsada && c.entregues.length > 0 && !c.fazendo));
}

export interface Descontos { iva: number; taxa: number; taxaFixa: number; usdPorMoeda: number }
/** Para o estúdio: o que sobra, em centavos, se o cliente parar depois de cada etapa. A taxa incide sobre tudo o que ele pagou e não volta. */
export function sobraAoParar(p: Plano, custoUsd: Record<string, number>, d: Descontos): { etapa: string; recebido: number; custo: number; sobra: number }[] {
  const taxa = precoTotal(p) * d.taxa + d.taxaFixa;
  let recebido = 0, custo = 0;
  return p.etapas.map((e) => {
    if (custoUsd[e.id] === undefined) throw new Error(`falta o custo de ${e.id}`);
    recebido += e.preco; custo += (custoUsd[e.id]! / d.usdPorMoeda) * 100;
    return { etapa: e.id, recebido, custo: Math.round(custo), sobra: Math.round(recebido / (1 + d.iva) - taxa - custo) };
  });
}
