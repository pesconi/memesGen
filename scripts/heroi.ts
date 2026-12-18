// Quadro de herói do cliente: imagem parada, o primeiro teste de nível (projetos/heroi/roteiro.md).
//
//   node scripts/heroi.ts                    mostra pedidos, referências e custo; não envia nada
//   node scripts/heroi.ts enviar [direção]   gera; só com o ok do dono anotado em cenas/heroi/teto.json
//
// teto.json (fora do Git): { "usd": 1, "frase": "<as palavras do dono>", "quando": "<data>" }
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { IMAGENS, lote, type PedidoImagem, type Producao } from './video-pago.ts';

interface Plano {
  referencias: string[];
  tamanho: { width: number; height: number };
  versoes: number;
  comum: string;
  direcoes: Record<string, { nome: string; cena: string }>;
}

const BASE = 'cenas/heroi';
const TETO = `${BASE}/teto.json`;
const MAXIMO_USD = 1; // valor pedido ao dono; um teto.json maior não vale

export const plano = (): Plano => JSON.parse(readFileSync('projetos/heroi/quadros.json', 'utf8'));

export function pedidos(p: Plano, direcao?: string): PedidoImagem[] {
  if (direcao && !p.direcoes[direcao]) throw new Error(`direção: use ${Object.keys(p.direcoes).join(', ')}`);
  return Object.entries(p.direcoes)
    .filter(([id]) => !direcao || id === direcao)
    .flatMap(([id, d]) => Array.from({ length: p.versoes }, (_, i) => ({
      modelo: 'seedream45heroi',
      saida: `${BASE}/${id}-${i + 1}.png`,
      prompt: `${p.comum} ${d.cena}`,
      refs: p.referencias,
      seed: 7100 + i,
    })));
}

/** Produção liberada pelo dono; sem a frase dele e um valor até 1 US$, nada é enviado. */
export function producao(teto: { usd?: unknown; frase?: unknown } | null): Producao {
  if (!teto || typeof teto.usd !== 'number' || !(teto.usd > 0 && teto.usd <= MAXIMO_USD) || typeof teto.frase !== 'string' || !teto.frase.trim()) {
    throw new Error(`envio não liberado: falta o ok do dono em ${TETO}`);
  }
  return { livro: `${BASE}/gastos.jsonl`, teto: teto.usd, video: [] };
}

async function principal([acao, direcao]: string[]) {
  const p = plano();
  const lista = pedidos(p, acao === 'enviar' ? direcao : undefined);
  const { seedream45 } = IMAGENS;
  IMAGENS.seedream45heroi = {
    ...seedream45,
    corpo: (prompt, refs, seed) => ({ ...(seedream45.corpo(prompt, refs, seed) as object), image_size: p.tamanho }),
  };
  if (acao === 'enviar') {
    const prod = producao(existsSync(TETO) ? JSON.parse(readFileSync(TETO, 'utf8')) : null);
    mkdirSync(BASE, { recursive: true });
    return lote(prod, lista);
  }
  for (const [id, d] of Object.entries(p.direcoes)) console.log(`\n${id} (${d.nome})\n${p.comum} ${d.cena}`);
  const faltam = p.referencias.filter((r) => !existsSync(r));
  console.log(`\nreferências: ${p.referencias.join(', ')}${faltam.length ? ` | FALTAM: ${faltam.join(', ')}` : ''}`);
  console.log(`${lista.length} imagens de ${p.tamanho.width}x${p.tamanho.height}: ${(lista.length * seedream45.usd(p.referencias.length)).toFixed(2)} US$. Nada foi enviado.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await principal(process.argv.slice(2));
