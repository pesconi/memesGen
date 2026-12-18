// Orçamento por duração (FABRICA-1): de segundos de filme, pessoas e idiomas para custo previsto, preço e sobra.
// Os números moram em dados/orcamento.json, cada um com a origem; aqui só há contas.
import { readFileSync } from 'node:fs';

export const ORIGENS = ['medido', 'publicado', 'suposto', 'dono'] as const;
export interface Parametro { valor: number | null; origem: (typeof ORIGENS)[number]; fonte: string; confirmar?: string }

const NOMES = [
  'videoUsdPorSegundo', 'video1080UsdPorSegundo', 'segundosPorTomada', 'minutosPorTomada', 'imagemUsd', 'imagemClienteUsd', 'minutosPorImagem', 'quadrosPorSegundo',
  'imagensDeRostoPorPessoa', 'folgaImagem', 'folgaVideo', 'parteRefeitaPorIdioma', 'roteiroUsd', 'roteiroUsdPorMinuto',
  'fixoPorPedidoUsd', 'auditorUsdPorQuadro', 'auditorPassadas', 'multiplicador', 'roteiroPrecoUsd', 'cartaoPercentual', 'cartaoFixoEur', 'pixPercentual',
  'conversaoPercentual', 'ivaPortugal', 'impostoBrasil2027', 'iofCliente', 'usdPorEur', 'brlPorEur',
] as const;
export type Valores = Record<(typeof NOMES)[number], number> & { precoMinimoUsd: number | null };
export type Pais = 'BR' | 'US';
export type Pagamento = 'cartao' | 'pix';

export const ARQUIVO = new URL('../dados/orcamento.json', import.meta.url);

export function lerParametros(arquivo: string | URL = ARQUIVO): Record<string, Parametro> {
  return (JSON.parse(readFileSync(arquivo, 'utf8')) as { parametros: Record<string, Parametro> }).parametros;
}

/** Confere que nenhum número falta nem está sem origem. */
export function valores(ps: Record<string, Parametro> = lerParametros()): Valores {
  const r: Record<string, number | null> = {};
  for (const nome of [...NOMES, 'precoMinimoUsd']) {
    const p = ps[nome];
    if (!p) throw new Error(`falta o parâmetro ${nome}`);
    if (!ORIGENS.includes(p.origem) || !p.fonte?.trim()) throw new Error(`${nome}: diga a origem e a fonte`);
    const emAberto = nome === 'precoMinimoUsd' && p.valor === null;
    if (!emAberto && (typeof p.valor !== 'number' || !Number.isFinite(p.valor) || p.valor < 0)) throw new Error(`${nome}: valor inválido`);
    r[nome] = p.valor;
  }
  return r as Valores;
}

export interface Encomenda { segundos: number; pessoas: number; idiomas: number; pais: Pais; pagamento: Pagamento }

export interface Orcamento {
  tomadas: number;
  quadros: number;
  custoUsd: { roteiro: number; rostos: number; quadros: number; video: number; fixo: number; total: number };
  horasDeGeracao: number;
  /** Auditoria antes do vídeo. Informação à parte: NÃO entra no custo nem no preço até o dono decidir. */
  auditorUsd: number;
  /** Regra do dono: custo × multiplicador, nunca abaixo do mínimo. */
  precoUsd: number;
  precoBrl: number;
  minimoAplicado: boolean;
  /** O preço em duas cobranças: o roteiro antes, este resto se a pessoa quiser o filme. */
  restanteUsd: number;
  /** O que a pessoa paga de verdade, com o IOF no Brasil. */
  clientePagaUsd: number;
  taxasUsd: number;
  impostosUsd: number;
  /** Depois de custo, taxas e impostos sobre a venda. Não desconta imposto sobre o lucro nem o tempo do dono. */
  sobraUsd: number;
  /** Abaixo deste preço o pedido dá prejuízo. */
  precoEmpateUsd: number;
  /** Preço para a sobra ser igual ao custo, isto é, 100 % livres depois de taxas e impostos. */
  precoSobraIgualCustoUsd: number;
  /** Se a pessoa parar no roteiro: o que sobra do que ela pagou por ele. */
  sobraSoRoteiroUsd: number;
}

const centavos = (v: number): number => Math.round(v * 100) / 100;
/** Preço arredonda para cima; o desconto mínimo evita que 4,00 vire 4,01 por erro de representação. */
const paraCima = (v: number): number => Math.ceil(v * 100 - 1e-6) / 100;

/** O que sai de cada venda: imposto e taxa como parte do preço, mais a taxa fixa por cobrança. */
function descontos(pais: Pais, pagamento: Pagamento, v: Valores): { imposto: number; taxa: number; fixa: number } {
  if (pagamento === 'pix' && pais !== 'BR') throw new Error('Pix só existe para cliente no Brasil');
  return {
    // O IVA já está dentro do preço, porque a pessoa vê um preço só: a parte do imposto é 23/123.
    imposto: v.ivaPortugal / (1 + v.ivaPortugal) + (pais === 'BR' ? v.impostoBrasil2027 : 0),
    taxa: (pagamento === 'pix' ? v.pixPercentual : v.cartaoPercentual) + v.conversaoPercentual,
    fixa: pagamento === 'pix' ? 0 : v.cartaoFixoEur * v.usdPorEur,
  };
}

/** Quanto sobra de uma cobrança, antes do custo de produção. */
export function liquido(valorUsd: number, pais: Pais, pagamento: Pagamento, v: Valores = valores()): { taxas: number; impostos: number; liquido: number } {
  const d = descontos(pais, pagamento, v);
  const taxas = valorUsd * d.taxa + d.fixa;
  const impostos = valorUsd * d.imposto;
  return { taxas, impostos, liquido: valorUsd - taxas - impostos };
}

export function orcar(e: Encomenda, v: Valores = valores()): Orcamento {
  if (!Number.isFinite(e.segundos) || e.segundos <= 0) throw new Error('duração inválida');
  if (!Number.isInteger(e.pessoas) || e.pessoas < 0) throw new Error('número de pessoas inválido');
  if (!Number.isInteger(e.idiomas) || e.idiomas < 1) throw new Error('pelo menos um idioma');
  const d = descontos(e.pais, e.pagamento, v);
  const livre = 1 - d.imposto - d.taxa;
  if (livre <= 0) throw new Error('taxas e impostos passam de 100 % do preço');

  const tomadas = Math.ceil(e.segundos / v.segundosPorTomada);
  const quadros = Math.max(2, Math.ceil(e.segundos * v.quadrosPorSegundo));
  const vezesVideo = (1 + v.folgaVideo) * (1 + (e.idiomas - 1) * v.parteRefeitaPorIdioma);
  const imagensRosto = e.pessoas * v.imagensDeRostoPorPessoa;
  const imagensQuadro = quadros * (1 + v.folgaImagem);

  const roteiro = v.roteiroUsd + (e.segundos / 60) * v.roteiroUsdPorMinuto;
  const rostos = imagensRosto * v.imagemUsd;
  const custoQuadros = imagensQuadro * v.imagemUsd;
  const video = e.segundos * v.videoUsdPorSegundo * vezesVideo;
  const total = roteiro + rostos + custoQuadros + video + v.fixoPorPedidoUsd;

  const pelaRegra = total * v.multiplicador;
  const minimo = v.precoMinimoUsd ?? 0;
  // O roteiro já foi pago à parte: o preço inteiro nunca fica abaixo dele.
  const preco = paraCima(Math.max(pelaRegra, minimo, v.roteiroPrecoUsd));
  const restante = centavos(preco - v.roteiroPrecoUsd);
  const fixas = d.fixa * ((v.roteiroPrecoUsd > 0 ? 1 : 0) + (restante > 0 ? 1 : 0));
  const taxas = preco * d.taxa + fixas;
  const impostos = preco * d.imposto;
  return {
    tomadas, quadros,
    custoUsd: { roteiro, rostos, quadros: custoQuadros, video, fixo: v.fixoPorPedidoUsd, total },
    horasDeGeracao: (tomadas * vezesVideo * v.minutosPorTomada + (imagensRosto + imagensQuadro) * v.minutosPorImagem) / 60,
    auditorUsd: quadros * v.auditorUsdPorQuadro * v.auditorPassadas,
    precoUsd: preco,
    precoBrl: centavos(preco * (v.brlPorEur / v.usdPorEur)),
    minimoAplicado: minimo > pelaRegra,
    restanteUsd: restante,
    clientePagaUsd: centavos(preco * (e.pais === 'BR' ? 1 + v.iofCliente : 1)),
    taxasUsd: taxas,
    impostosUsd: impostos,
    sobraUsd: preco - total - taxas - impostos,
    precoEmpateUsd: paraCima((total + fixas) / livre),
    precoSobraIgualCustoUsd: paraCima((2 * total + fixas) / livre),
    sobraSoRoteiroUsd: liquido(v.roteiroPrecoUsd, e.pais, e.pagamento, v).liquido - roteiro,
  };
}

// ---------- filme em duas camadas (docs/fabrica.md, parte 7) ----------

/** O que se gera numa camada, se tudo sair de primeira. `imagensUsd` já traz as variantes. */
export interface Carga { quadros: number; videoUsd: number; imagensUsd: number }
export interface Camada {
  primeiraUsd: number;
  /** Com a repetição de clipes prevista em `folgaVideo`. */
  esperadoUsd: number;
  /** À parte: não entra em nenhuma soma até o dono decidir. */
  auditorUsd: number;
}
export interface ContaDoFilme { estudio: Camada; cliente: Camada; medioUsd: (vendas: number) => number; medioAuditorUsd: (vendas: number) => number }

/** Custo do modelo (pago uma vez pelo estúdio) separado do custo de cada cliente. Só custo: o preço é de `orcar`. */
export function contaDoFilme(c: { estudio: Carga; cliente: Carga }, v: Valores = valores()): ContaDoFilme {
  const camada = (x: Carga): Camada => ({
    primeiraUsd: x.videoUsd + x.imagensUsd,
    esperadoUsd: x.videoUsd * (1 + v.folgaVideo) + x.imagensUsd,
    auditorUsd: x.quadros * v.auditorUsdPorQuadro * v.auditorPassadas,
  });
  const medio = (uma: number, cada: number) => (vendas: number): number => {
    if (!Number.isInteger(vendas) || vendas < 1) throw new Error('pelo menos uma venda');
    return uma / vendas + cada;
  };
  const estudio = camada(c.estudio), cliente = camada(c.cliente);
  return { estudio, cliente, medioUsd: medio(estudio.esperadoUsd, cliente.esperadoUsd), medioAuditorUsd: medio(estudio.auditorUsd, cliente.auditorUsd) };
}
