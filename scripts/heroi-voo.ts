// O herói exausto que sai voando (projetos/heroi-voo/cena.md): uma cena de 15 s, quatro planos numa geração só, por referências.
//
//   node scripts/heroi-voo.ts                       mostra textos, referências que faltam e conta; não envia nada
//   node scripts/heroi-voo.ts imagens [traje|lugar]  gera as versões do traje e do lugar, sem rosto (pago)
//   node scripts/heroi-voo.ts imagens rosto         retoca os ferimentos no rosto aprovado (pago, envia o rosto)
//   node scripts/heroi-voo.ts pedido                escreve o pedido do auditor, depois que traje.png e lugar.png foram escolhidos
//   node scripts/heroi-voo.ts video <nome> [A B C D] [--hd]   gera a cena, ou só os planos pedidos (pago, envia o rosto)
//
// Envio só com a frase do dono em cenas/heroi-voo/teto.json (fora do Git):
//   { "imagens": { "usd": 0.88, "frase": "..." }, "video": { "usd": 5.03, "frase": "...", "nomes": ["t3"], "hd": false } }
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { sha, type PedidoAuditoria } from '../src/auditor.ts';
import { custoEstimado, gerar, IMAGENS, lote, MODELOS, type Cena, type PedidoImagem, type Producao } from './video-pago.ts';

const BASE = 'cenas/heroi-voo';
/** Máximos: o total de 6,92 mostrado ao dono não mudou; os 0,24 do retoque do rosto saíram do vídeo. Um teto.json maior não vale. */
export const MAXIMO = { imagens: 0.88, video: 6.04 };
export interface Roteiro {
  historia: string; comum: string; pessoas: Record<string, string>; rosto: string[]; traje: string; lugar: string;
  planos: { id: string; segundos: number; acao: string; saida: string; movimento: string }[];
  imagens: { versoes: number; traje: string; lugar: string; rosto: string; rostoBase: string };
}
interface Ok { usd?: unknown; frase?: unknown; nomes?: unknown; hd?: unknown }

export const roteiro = (): Roteiro => JSON.parse(readFileSync('projetos/heroi-voo/cena.json', 'utf8'));

export function producao(teto: Partial<Record<'imagens' | 'video', Ok>> | null, parte: 'imagens' | 'video'): Producao {
  const ok = teto?.[parte];
  if (!ok || typeof ok.usd !== 'number' || !(ok.usd > 0 && ok.usd <= MAXIMO[parte]) || typeof ok.frase !== 'string' || !ok.frase.trim()) throw new Error(`envio não liberado: falta a frase do dono para ${parte}`);
  return {
    livro: `${BASE}/gastos-${parte}.jsonl`, teto: ok.usd, video: parte === 'video' && Array.isArray(ok.nomes) ? ok.nomes as string[] : [],
    modelosVideo: ok.hd === true ? ['kling4ref', 'kling4refhd'] : ['kling4ref'],
    ...(parte === 'video' && { auditoria: { pedido: `${BASE}/auditoria/pedido.json`, laudo: `${BASE}/auditoria/laudo.json` } }),
  };
}

export function pedidosImagem(r: Roteiro, so?: string): PedidoImagem[] {
  if (so && !['traje', 'lugar', 'rosto'].includes(so)) throw new Error('imagens: traje, lugar ou rosto');
  // O rosto só vai quando pedido pelo nome
  return (['traje', 'lugar', 'rosto'] as const).filter((x) => (so ? x === so : x !== 'rosto'))
    .flatMap((x) => Array.from({ length: r.imagens.versoes }, (_, i) => ({
      saida: `${BASE}/${x}-${i + 1}.png`, prompt: r.imagens[x], ...(x === 'rosto' ? { modelo: 'nano2rosto', refs: [r.imagens.rostoBase] } : { modelo: 'nano2' }),
    })));
}

export function cena(r: Roteiro, ids: string[] = []): Cena {
  const estranho = ids.find((id) => !r.planos.some((x) => x.id === id));
  if (estranho) throw new Error(`plano ${estranho} não existe`);
  return { refs: [r.lugar], planos: r.planos.filter((x) => !ids.length || ids.includes(x.id)).map((x) => ({ prompt: x.movimento, segundos: x.segundos })) };
}

/** Não há quadro de cena: rosto, traje e lugar entram como anexos, presos byte a byte; o revisor lê o roteiro e os textos. */
export function pedidoAuditoria(r: Roteiro, conteudo: (arq: string) => Buffer = (a) => readFileSync(a)): PedidoAuditoria {
  const anexo = (arquivo: string, conferido: string) => ({ arquivo, sha: sha(conteudo(arquivo)), conferido });
  return {
    pedido: 'O herói exausto que sai voando', historia: r.historia, comum: r.comum, pessoas: r.pessoas, alturaVideo: 1280, quadros: [], cortes: true,
    planos: r.planos.map((x) => ({ ...x, quadros: [] })),
    anexos: [...r.rosto.map((x) => anexo(x, 'foto real, ou retoque dela, aprovada pelo dono')), anexo(r.traje, 'traje escolhido pelo dono'), anexo(r.lugar, 'lugar escolhido pelo dono')],
  };
}

async function principal([acao, ...resto]: string[]) {
  const r = roteiro(), arqTeto = `${BASE}/teto.json`, teto = existsSync(arqTeto) ? JSON.parse(readFileSync(arqTeto, 'utf8')) : null;
  if (acao === 'imagens' && resto[0] === 'mostrar') return console.log(JSON.stringify(pedidosImagem(r, resto[1]), null, 1));
  if (acao === 'imagens') return lote(producao(teto, 'imagens'), pedidosImagem(r, resto[0]));
  if (acao === 'pedido') {
    mkdirSync(`${BASE}/auditoria`, { recursive: true });
    return writeFileSync(`${BASE}/auditoria/pedido.json`, JSON.stringify(pedidoAuditoria(r), null, 1));
  }
  if (acao === 'video') {
    const hd = resto.includes('--hd'), [nome, ...ids] = resto.filter((x) => x !== '--hd');
    if (!nome) throw new Error('diga o nome da tentativa');
    return gerar(producao(teto, 'video'), hd ? 'kling4refhd' : 'kling4ref', r.traje, `${BASE}/clipes/${nome}.mp4`, 0, '', true, undefined, undefined, undefined, [], r.rosto, cena(r, ids));
  }
  for (const x of r.planos) console.log(`\n${x.id}, ${x.segundos} s, ${x.movimento.length} letras\n${x.movimento}`);
  const faltam = [...r.rosto, r.traje, r.lugar].filter((x) => !existsSync(x)), seg = r.planos.reduce((t, x) => t + x.segundos, 0), p = pedidosImagem(r);
  console.log(`\nfaltam: ${faltam.join(', ') || 'nada'}\nimagens: ${p.length} x ${IMAGENS.nano2!.usd(0)} = ${(p.length * IMAGENS.nano2!.usd(0)).toFixed(2)} US$`);
  for (const m of ['kling4ref', 'kling4refhd']) console.log(`${m}, ${seg} s: ${custoEstimado(MODELOS[m]!, seg, true)} US$; por plano: ${r.planos.map((x) => `${x.id} ${custoEstimado(MODELOS[m]!, x.segundos, true)}`).join(', ')}`);
  console.log('Nada foi enviado.');
}

if (import.meta.main) await principal(process.argv.slice(2));
