// Cliente 1 (dança, ~30 s): confere o plano dos clipes e calcula o custo. Não chama serviço nenhum nem gasta.
//   node scripts/cliente1.ts            custo, e quantos clipes ainda dá para repetir dentro do limite do dono
//   node scripts/cliente1.ts pedidos    texto completo de cada quadro e de cada clipe
// Livro e teto próprios, fora do Git: cenas/cliente1/gastos.jsonl e cenas/cliente1/teto.json.
import { readFileSync } from 'node:fs';

export interface Quadro { id: string; pessoas: string[]; refs: string[]; prompt: string;
  /** Mãos que têm de aparecer; as outras saem pela borda de baixo. */
  maos: number;
  enquadramento: 'perto' | 'inteiro';
  /** Pose final: a única em que ninguém precisa estar em movimento. */
  parado?: boolean }
interface Pontas { primeiro: string | null; ultimo: string | null; segundosPagos: number }
export interface Clipe extends Pontas {
  id: string; de: number; ate: number; acao: string;
  /** Por que o corte de saída não aparece: clarão, faísca ou gesto que continua. */
  saida: string;
  movimento?: string;
  /** Feito na montagem, sem geração. */
  noPC?: boolean;
  /** Duas gerações lado a lado, juntadas na montagem. */
  metades?: Pontas[];
}
export interface Plano {
  bpm: number; precos: Record<string, number>; comum: string; identidade: string; pessoas: Record<string, string>;
  preparo: { id: string; modelo: string; imagens: number }[]; clipes: Clipe[]; quadros: Quadro[];
}

export const LIMITE_DONO = 13; // US$, além dos 0,34 dos retratos ("Pode, até US$ 13", 2026-12-18)
const MAX_REFS = 10; // Seedream 4.5
const PLANO_MINIMO = 2.5; // s; abaixo disso vira corte picado
const pontas = (c: Clipe): Pontas[] => c.metades ?? [c];

/** Problemas do plano pela lista 5.1 de docs/fabrica.md; vazio = pronto para o storyboard. */
export function conferir(p: Plano): string[] {
  const erros: string[] = [];
  const q = new Map(p.quadros.map((x) => [x.id, x]));
  const batida = 60 / p.bpm;
  const usados = new Set<string>();
  for (const x of p.quadros) {
    if (x.refs.length > MAX_REFS) erros.push(`${x.id}: ${x.refs.length} referências (máximo ${MAX_REFS})`);
    if (!(x.maos >= 1 && x.maos <= 2 * x.pessoas.length)) erros.push(`${x.id}: número de mãos visíveis impossível`);
    for (const n of x.pessoas) {
      const i = n.toLowerCase();
      if (!x.prompt.includes(n)) erros.push(`${x.id}: ${n} não aparece no texto`);
      for (const r of [`rosto-mestre/aprovado/${i}.png`, `recortes/${i}-rosto.png`, `figurino/${i}.png`]) if (!x.refs.includes(r)) erros.push(`${x.id}: falta ${r}`);
    }
  }
  p.clipes.forEach((c, i) => {
    if (c.ate - c.de < PLANO_MINIMO) erros.push(`${c.id}: plano de ${(c.ate - c.de).toFixed(2)} s, curto demais`);
    if (!c.saida) erros.push(`${c.id}: corte sem motivo`);
    if (Math.abs(c.de / batida - Math.round(c.de / batida)) * batida > 0.01) erros.push(`${c.id}: começa fora da batida`);
    const antes = p.clipes[i - 1];
    if (antes && antes.ate !== c.de) erros.push(`${c.id}: buraco de tempo antes dele`);
    if (c.noPC) return;
    for (const x of pontas(c)) {
      if (x.segundosPagos < c.ate - c.de) erros.push(`${c.id}: paga ${x.segundosPagos} s para usar ${(c.ate - c.de).toFixed(2)}`);
      for (const id of [x.primeiro, x.ultimo]) {
        if (id && q.has(id)) usados.add(id);
        else if (!id?.startsWith('cenario/')) erros.push(`${c.id}: quadro ${id} não existe`);
      }
    }
  });
  for (const x of p.quadros) if (!usados.has(x.id)) erros.push(`${x.id}: quadro que nenhum clipe usa`);
  return erros;
}

export type Resolucao = 'kling4_720p' | 'kling4_1080p';
export const custoClipe = (p: Plano, c: Clipe, r: Resolucao) => pontas(c).reduce((s, x) => s + x.segundosPagos * p.precos[r]!, 0);

export function custo(p: Plano, r: Resolucao) {
  const preparo = p.preparo.reduce((s, x) => s + x.imagens * p.precos[x.modelo]!, 0);
  const quadros = p.quadros.length * p.precos.seedream45!;
  const video = p.clipes.reduce((s, c) => s + custoClipe(p, c, r), 0);
  return { preparo, quadros, video, total: preparo + quadros + video };
}

/** Todo quadro é uma edição do mesmo fundo: sem isso, o céu e os prédios mudavam entre o começo e o fim do plano (v1). */
const FUNDO = 'Edit picture 1: keep that place exactly as it is, same camera, same framing, same sky and clouds, same buildings, same floor, same light, and only add the people in front of it.';
const PERTO = 'The bottom edge of the picture cuts the bodies just below the chest; waist, legs and boots are out of the picture. Each head, hair included, is about one fifth of the picture height.';
function enquadramento(x: Quadro): string {
  if (x.enquadramento === 'inteiro') return 'One single continuous photograph, not a collage, no panels, no dividing lines. The three stand side by side on the same floor with small gaps between them, the one in the middle at the center of the picture; a strip of empty background stays visible at the left edge and at the right edge, nobody touches the edges. Tops of the heads at one third of the picture height, boots near the bottom edge, all visible.';
  if (x.pessoas.length === 1) return `Medium close-up of one single person standing one meter from the camera. This person appears only once; everything else in the picture is the empty place. ${PERTO}`;
  return `Medium close-up of two people standing one meter from the camera, close together, one head at one third and the other at two thirds of the picture width, faces and raised arms complete inside the picture. ${PERTO}`;
}

export function textoDoQuadro(p: Plano, x: Quadro): string {
  const n = x.pessoas.length;
  const quem = x.pessoas.map((i) => `${i} is ${p.pessoas[i]}.`).join(' ');
  const conta = n ? `Exactly ${n} ${n > 1 ? 'people' : 'person'} and exactly ${x.maos} ${x.maos > 1 ? 'hands' : 'hand'} visible in the whole picture.` : '';
  const vivo = n && !x.parado ? 'Caught in the middle of a movement, never standing still like a statue.' : '';
  return [n ? FUNDO : '', n ? enquadramento(x) : '', x.prompt, vivo, quem, conta, n ? p.identidade : '', n ? p.comum : 'Photorealistic, vertical 9:16, no text, no logos.'].filter(Boolean).join(' ');
}

if (import.meta.main) {
  const p = JSON.parse(readFileSync('projetos/cliente1-danca/quadros.json', 'utf8')) as Plano;
  const erros = conferir(p);
  if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
  if (process.argv[2] === 'pedidos') {
    for (const x of p.quadros) console.log(`\n## ${x.id}\nrefs: ${x.refs.join(', ')}\n${textoDoQuadro(p, x)}`);
    for (const c of p.clipes) if (!c.noPC) console.log(`\n## clipe ${c.id} (${c.de} a ${c.ate} s): ${pontas(c).map((x) => `${x.primeiro} → ${x.ultimo}, ${x.segundosPagos} s`).join(' + ')}\n${c.movimento}`);
  } else {
    for (const r of ['kling4_1080p', 'kling4_720p'] as const) {
      const c = custo(p, r);
      const imagens = c.preparo + c.quadros;
      // Reserva: metade das imagens repetida; o que sobra do limite paga clipes repetidos de preço médio
      const medio = c.video / p.clipes.reduce((s, x) => s + (x.noPC ? 0 : pontas(x).length), 0);
      const repeticoes = Math.floor((LIMITE_DONO - c.total - imagens / 2) / medio);
      console.log(`${r}: preparo ${c.preparo.toFixed(2)} + quadros ${c.quadros.toFixed(2)} + vídeo ${c.video.toFixed(2)} = ${c.total.toFixed(2)} US$ numa passagem; metade repetida ${(c.total * 1.5).toFixed(2)}; no limite de ${LIMITE_DONO}, metade das imagens e ${repeticoes} clipes podem ser refeitos`);
    }
    console.log(p.clipes.map((c) => `  ${c.id} ${custoClipe(p, c, 'kling4_1080p').toFixed(2)}`).join(''));
    console.log(`plano conferido: ${p.quadros.length} quadros, ${p.clipes.length} clipes`);
  }
}
