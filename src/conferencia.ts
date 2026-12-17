// Entrega A6: conferência dos clipes com o Qwen3-VL 4B local. Aqui ficam as perguntas, o fluxo do ComfyUI,
// a leitura das respostas, o veredito e a peneira de até 3 seeds (D9). Quadros e arquivos ficam em scripts/conferir.ts.
import { randomUUID } from 'node:crypto';
import type { ComfyClient } from './comfy.ts';

export const MODELO = 'qwen3vl_4b_int8_convrot.safetensors';
export type Criterio = 'rosto' | 'boca' | 'legenda' | 'maos' | 'objeto';
export type Caixa = [number, number, number, number]; // x1 y1 x2 y2 em 0..1000

export interface Pergunta { prompt: (objeto: string) => string; defeitoSe: 'yes' | 'no'; minimoSeguidos: number; informativo?: boolean }

/**
 * Legenda e mãos olham quadros inteiros espaçados; o objeto exige dois seguidos.
 * Rosto e boca são só informativos: no teste da A6 o 4B não viu a troca de rosto nem separou boca boa de ruim
 * (docs/testes-qualidade.md). Não entram no veredito; precisam de outro revisor.
 */
export const PERGUNTAS: Record<Criterio, Pergunta> = {
  rosto: { informativo: true, defeitoSe: 'yes', minimoSeguidos: 1, prompt: () => 'Picture 1 is the reference face. Picture 2 is a grid of later frames of the same video. Does any panel look like a different person, with clearly different age, facial structure, wrinkles, eyebrows or eye size? Ignore expression, mouth, blinking, blur of a single panel and blank panels. Answer only yes or no.' },
  boca: { informativo: true, defeitoSe: 'yes', minimoSeguidos: 1, prompt: () => 'This grid shows consecutive close-ups of the same mouth from a video, in reading order. Is the mouth or are the teeth deformed or unnatural in any panel: melted lips, a shapeless dark or pink hole, missing, fused or discolored teeth? A normal open, closed or talking mouth is not deformed. Ignore blank panels. Answer only yes or no.' },
  legenda: { defeitoSe: 'yes', minimoSeguidos: 1, prompt: () => 'Is there any written text, subtitle, caption or lettering visible anywhere in this image? Answer only yes or no.' },
  maos: { defeitoSe: 'yes', minimoSeguidos: 1, prompt: () => 'Are there deformed hands or fingers in this image (extra, fused or broken fingers)? If no hands are visible, answer no. Answer only yes or no.' },
  objeto: { defeitoSe: 'no', minimoSeguidos: 2, prompt: (o) => `Picture 1 is the first frame of a video and picture 2 is a later frame. Look only at ${o}. Does it keep the same shape, size, color and position on its support in picture 2 as in picture 1? Answer only yes or no.` },
};

export interface Item { id: string; criterio: Criterio; quadro: number; imagens: string[]; objeto?: string }

export const PERGUNTA_CAIXA = 'Locate the face of the main person in this image. Output only JSON: [{"bbox_2d": [x1, y1, x2, y2], "label": "face"}]';

interface Pedido { id: string; prompt: string; imagens: string[]; maximo: number }

/** Um fluxo só com todas as perguntas: o modelo carrega uma vez. Resposta gulosa (sem sorteio). */
export function grafoPerguntas(pedidos: Pedido[]): Record<string, unknown> {
  const g: Record<string, unknown> = { clip: { class_type: 'CLIPLoader', inputs: { clip_name: MODELO, type: 'stable_diffusion', device: 'default' } } };
  const cargas = new Map<string, string>();
  for (const p of pedidos) {
    const imagens: Record<string, unknown> = {};
    p.imagens.forEach((nome, i) => {
      let no = cargas.get(nome);
      if (!no) {
        no = `img${cargas.size}`;
        cargas.set(nome, no);
        g[no] = { class_type: 'LoadImage', inputs: { image: nome } };
      }
      imagens[`images.image${i + 1}`] = [no, 0];
    });
    g[`q_${p.id}`] = { class_type: 'TextGenerateV2', inputs: { clip: ['clip', 0], prompt: p.prompt, max_length: p.maximo, sampling_mode: 'off', ...imagens } };
    g[`r_${p.id}`] = { class_type: 'PreviewAny', inputs: { source: [`q_${p.id}`, 0] } };
  }
  return g;
}

export const pedidosDe = (itens: Item[]): Pedido[] => itens.map((i) => ({ id: i.id, imagens: i.imagens, maximo: 2, prompt: PERGUNTAS[i.criterio].prompt(i.objeto ?? '') }));

export interface Espera { pollMs?: number; prazoMs?: number; acompanhar?: () => Promise<void> }

/** Envia o fluxo e devolve o texto de cada pedido. `acompanhar` pode lançar para interromper (RAM, youtubeGen). */
export async function perguntar(comfy: ComfyClient, pedidos: Pedido[], { pollMs = 2000, prazoMs = 20 * 60_000, acompanhar }: Espera = {}): Promise<Map<string, string>> {
  const id = await comfy.enviar(grafoPerguntas(pedidos), randomUUID());
  const fim = Date.now() + prazoMs;
  try {
    for (;;) {
      await new Promise((r) => setTimeout(r, pollMs));
      if (Date.now() > fim) throw new Error('conferência passou do prazo');
      await acompanhar?.();
      // Consulta isolada pode falhar durante a carga do modelo: tenta de novo na volta seguinte.
      const c = await comfy.consultar(id).catch(() => null);
      if (c?.situacao === 'erro') throw new Error(c.erro);
      if (c?.situacao === 'pronta') {
        const saida = (c.saida ?? {}) as Record<string, { text?: unknown[] }>;
        return new Map(pedidos.map((p) => {
          const t = saida[`r_${p.id}`]?.text?.[0];
          if (typeof t !== 'string') throw new Error(`sem resposta para ${p.id}`);
          return [p.id, t];
        }));
      }
    }
  } catch (e) {
    const s = await comfy.consultar(id).catch(() => null);
    if (s?.situacao === 'rodando' || s?.situacao === 'pendente') await comfy.interromper();
    throw e;
  }
}

export function lerSimNao(texto: string): 'yes' | 'no' | null {
  const m = /^\W*(yes|no)\b/i.exec(texto);
  return m ? (m[1]!.toLowerCase() as 'yes' | 'no') : null;
}

export function lerCaixa(texto: string): Caixa | null {
  const m = /\[\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*\]/.exec(texto);
  if (!m) return null;
  const c = m.slice(1, 5).map(Number) as Caixa;
  return c.every((v) => v >= 0 && v <= 1000) && c[2] > c[0] && c[3] > c[1] ? c : null;
}

export interface Resposta { criterio: Criterio; quadro: number; texto: string }
export interface Achado { criterio: Criterio; quadros: number[]; seguidos: number; defeito: boolean }
export interface Veredito { aprovado: boolean; defeitos: Criterio[]; precisaOutroRevisor: Criterio[]; achados: Achado[]; semResposta: number }

/** `quadro` é a ordem da pergunta no critério (mosaico ou instante). Reprova com respostas ruins em sequência. Resposta que não é yes/no reprova o clipe: na dúvida, não aprovar. */
export function julgar(respostas: Resposta[], minimos: Partial<Record<Criterio, number>> = {}): Veredito {
  const achados: Achado[] = [];
  let semResposta = 0;
  for (const criterio of Object.keys(PERGUNTAS) as Criterio[]) {
    const lista = respostas.filter((r) => r.criterio === criterio).sort((a, b) => a.quadro - b.quadro);
    if (!lista.length) continue;
    const ruins: number[] = [];
    let atual = 0;
    let maior = 0;
    for (const r of lista) {
      const lida = lerSimNao(r.texto);
      if (!lida && !PERGUNTAS[criterio].informativo) semResposta++;
      if (lida === PERGUNTAS[criterio].defeitoSe) { ruins.push(r.quadro); maior = Math.max(maior, ++atual); }
      else atual = 0;
    }
    achados.push({ criterio, quadros: ruins, seguidos: maior, defeito: maior >= (minimos[criterio] ?? PERGUNTAS[criterio].minimoSeguidos) });
  }
  const defeitos = achados.filter((a) => a.defeito && !PERGUNTAS[a.criterio].informativo).map((a) => a.criterio);
  const precisaOutroRevisor = (Object.keys(PERGUNTAS) as Criterio[]).filter((c) => PERGUNTAS[c].informativo);
  return { aprovado: respostas.length > 0 && !defeitos.length && !semResposta, defeitos, precisaOutroRevisor, achados, semResposta };
}

export interface Tentativa<T> { seed: number; clipe: T; veredito: Veredito }
export type Peneira<T> = { situacao: 'aprovada'; escolhida: Tentativa<T>; tentativas: Tentativa<T>[] } | { situacao: 'revisao_humana'; tentativas: Tentativa<T>[] };

/** D9: até 3 seeds por cena, parando na primeira aprovada. Uma geração e uma conferência por vez. */
export async function peneirar<T>(seeds: number[], gerar: (seed: number) => Promise<T>, conferir: (clipe: T) => Promise<Veredito>): Promise<Peneira<T>> {
  const tentativas: Tentativa<T>[] = [];
  for (const seed of seeds.slice(0, 3)) {
    const clipe = await gerar(seed);
    const t = { seed, clipe, veredito: await conferir(clipe) };
    tentativas.push(t);
    if (t.veredito.aprovado) return { situacao: 'aprovada', escolhida: t, tentativas };
  }
  return { situacao: 'revisao_humana', tentativas };
}
