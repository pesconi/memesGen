// Storyboard do herói pelo método do estúdio (docs/metodo-estudio.md).
//   node scripts/heroi-estudio.ts                 mostra os quadros e o que já foi gasto
//   node scripts/heroi-estudio.ts <id> [<id>...]  gera os quadros pedidos (pago; os que têm rosto enviam as fotos)
//   node scripts/heroi-estudio.ts video <plano> [modelo]   gera o vídeo do plano (pago; exige o laudo do auditor; kling4 por padrão)
// Quadro que já existe não é refeito: para refazer, guarde o antigo com outro nome.
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import type { PedidoAuditoria } from '../src/auditor.ts';
import { IMAGENS, gastoTotal, gerar, lote } from './video-pago.ts';

const BASE = 'cenas/heroi-estudio';
/** Aprovado pelo dono em 2026-12-19: "Pode, até US$ 2,80"; mais 0,24 para os punhos, dentro de "Pode, até US$ 1,40"; mais até 0,40 de "Pode, até US$ 4,50"; mais até 1,28 da versão 3 (total de 3,70 aprovado em 2026-12-20); mais até 0,32 da versão 4 ("Pode refazer", 2026-12-20, até US$ 1,50 novos). Só imagens. */
export const PROD = { livro: `${BASE}/gastos-imagens.jsonl`, teto: 4.80, video: [] as string[], modelosVideo: [] as string[] };
/** Teste de vídeo: "Pode, até US$ 1,40" (2026-12-19), menos 0,24 das imagens dos punhos; mais 0,94 para o plano 6 com 6 s, que ele pediu mais lento e com a capa viva; mais 4,08 de "Pode, até US$ 4,50" (7 planos e uma repetição); mais até 2,42 da versão 3, a última, só depois de o dono ver as imagens. O plano 7 recusado no Kling vai ao MiniMax: "Pode tentar" (2026-12-20), até 2 tentativas dentro do que sobrou. Versão 4, as ligações de câmera entre os planos: "Pode refazer" (2026-12-20), até 1,18 dos US$ 1,50 novos. Teste do arco com o rosto e o traje como referência: "Aprovo até US$ 1,00" (2026-12-20). Versão 5, os 4 planos em corrente com o herói como referência: "Aprovo até US$ 3,50" (2026-12-20). */
export const TESTE = {
  livro: `${BASE}/gastos-video.jsonl`, teto: 13.15, video: /^p([1-9]|e[1-4]|a[1-9]|c[1-9])$/, modelosVideo: ['kling4', 'h3turbo768', 'kling4arco'],
  auditoria: { pedido: 'projetos/heroi-estudio/pedido-v5.json', laudo: `${BASE}/auditoria-v5/laudo.json` },
};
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

/** O que vai ao Kling: o primeiro quadro é o começo, o último é o fim, e o resto são os do meio. */
export function pedidoVideo(p: PedidoAuditoria, id: string) {
  const x = p.planos.find((y) => y.id === id);
  if (!x) throw new Error(`plano ${id} não existe`);
  const a = x.quadros.map((q) => p.quadros.find((y) => y.id === q)!.arquivo);
  return { inicio: a[0]!, meio: a.slice(1, -1), fim: a.length > 1 ? a.at(-1) : undefined, seg: x.segundos, prompt: x.movimento, saida: `${BASE}/clipes/p${id}.mp4` };
}

if (import.meta.main && process.argv[2] === 'video') {
  mkdirSync(`${BASE}/clipes`, { recursive: true });
  const v = pedidoVideo(JSON.parse(readFileSync(TESTE.auditoria.pedido, 'utf8')), process.argv[3] ?? '');
  const pl = JSON.parse(readFileSync(TESTE.auditoria.pedido, 'utf8')) as { planos: { id: string; rosto?: string[] }[]; quadros: { id: string; arquivo: string }[] }, ped = pl.planos.find((x) => x.id === process.argv[3]);
  const rosto = (ped?.rosto ?? []).map((q) => pl.quadros.find((y) => y.id === q)!.arquivo);
  await gerar(TESTE, process.argv[4] ?? 'kling4', v.inicio, v.saida, v.seg, v.prompt, true, undefined, v.fim, undefined, v.meio, rosto);
} else if (import.meta.main) {
  const h: Historia = JSON.parse(readFileSync('projetos/heroi-estudio/storyboard.json', 'utf8')), ids = process.argv.slice(2);
  if (ids.length) {
    const p = pedidos(h, ids).filter((x) => !existsSync(x.saida));
    if (p.length) await lote(PROD, p);
  } else for (const q of h.quadros) console.log(q.id, existsSync(`${BASE}/quadros/${q.id}.png`) ? 'pronto' : 'falta');
  console.log(`gasto ${gastoTotal(PROD.livro).toFixed(2)} de ${PROD.teto.toFixed(2)} US$; cada imagem ${IMAGENS.nano2!.usd(0)}`);
}
