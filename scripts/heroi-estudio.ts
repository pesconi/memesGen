// Storyboard do herói pelo método do estúdio (docs/metodo-estudio.md).
//   node scripts/heroi-estudio.ts                 mostra os quadros e o que já foi gasto
//   node scripts/heroi-estudio.ts <id> [<id>...]  gera os quadros pedidos (pago; os que têm rosto enviam as fotos)
// Quadro que já existe não é refeito: para refazer, guarde o antigo com outro nome.
import { existsSync, readFileSync } from 'node:fs';
import { IMAGENS, gastoTotal, lote } from './video-pago.ts';

const BASE = 'cenas/heroi-estudio';
/** Aprovado pelo dono em 2026-12-19: "Pode, até US$ 2,80". Só imagens. */
export const PROD = { livro: `${BASE}/gastos-imagens.jsonl`, teto: 2.80, video: [] as string[], modelosVideo: [] as string[] };
interface Quadro { id: string; refs: string[]; texto: string }
interface Historia { arquivos: Record<string, string>; estilo: string; quadros: Quadro[] }

export function pedidos(h: Historia, ids: string[]) {
  return ids.map((id) => {
    const q = h.quadros.find((x) => x.id === id);
    if (!q) throw new Error(`quadro ${id} não existe`);
    const refs = q.refs.map((r) => h.arquivos[r] ?? `${BASE}/quadros/${r}.png`);
    const falta = refs.filter((x) => !existsSync(x));
    if (falta.length) throw new Error(`${id}: falta ${falta.join(', ')}`);
    return { modelo: 'nano2', saida: `${BASE}/quadros/${id}.png`, refs, prompt: `${q.texto} ${h.estilo}` };
  });
}

if (import.meta.main) {
  const h: Historia = JSON.parse(readFileSync('projetos/heroi-estudio/storyboard.json', 'utf8')), ids = process.argv.slice(2);
  if (ids.length) {
    const p = pedidos(h, ids).filter((x) => !existsSync(x.saida));
    if (p.length) await lote(PROD, p);
  } else for (const q of h.quadros) console.log(q.id, existsSync(`${BASE}/quadros/${q.id}.png`) ? 'pronto' : 'falta');
  console.log(`gasto ${gastoTotal(PROD.livro).toFixed(2)} de ${PROD.teto.toFixed(2)} US$; cada imagem ${IMAGENS.nano2!.usd(0)}`);
}
