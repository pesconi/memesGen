// Filme do herói com o rosto de um cliente: o modelo pronto da versão 5 (nota 9) refeito com as fotos dele.
// Primeira compra simulada, 2026-12-21. Método: docs/metodo-estudio.md ("Modelo pronto com o rosto do cliente").
//   node scripts/heroi-cliente.ts                  mostra os quadros e o que já foi gasto
//   node scripts/heroi-cliente.ts quadros [id...]   troca o rosto nos quadros-chave do modelo (pago; só os que faltam)
//   node scripts/heroi-cliente.ts video <plano> [modelo]   gera o vídeo do plano (pago; exige o laudo do auditor)
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import type { PedidoAuditoria } from '../src/auditor.ts';
import { conferirPontas } from './emendas.ts';
import { gastoTotal, gerar, lote } from './video-pago.ts';

export const BASE = 'cenas/heroi-cliente-teste';
const MODELO = 'cenas/heroi-estudio/quadros';
/** Fotos do cliente, na ordem em que vão como referência: frente, perfil, frente de novo. */
export const FOTOS = ['frente-1.jpg', 'perfil.jpg', 'frente-2.jpg'].map((f) => `${BASE}/fotos/${f}`);
/** Recortes do rosto para o modo de referência do vídeo (foto principal primeiro). */
export const ROSTOS = ['rosto-frente.png', 'rosto-perfil.png', 'rosto-frente2.png'].map((f) => `${BASE}/fotos/${f}`);
/** Aprovado pelo dono em 2026-12-21: "Aprovo até US$ 7,00" (compra simulada do filme do herói). Imagens 1,00 e vídeo 6,00.
 * Mais US$ 1,00 aprovado pelo dono em 2026-12-21 ("Aprovo refazer") para refazer o arco e os dois planos em corrente: vídeo 7,00. */
export const IMG = { livro: `${BASE}/gastos-imagens.jsonl`, teto: 1.0, video: [] as string[], modelosVideo: [] as string[] };
export const VID = {
  livro: `${BASE}/gastos-video.jsonl`, teto: 7.0, video: /^p(1|2|3|7|a5|c2|c3)$/, modelosVideo: ['kling4', 'h3turbo768', 'kling4arco'],
  auditoria: { pedido: 'projetos/heroi-cliente-teste/pedido.json', laudo: `${BASE}/auditoria/laudo.json` },
};

/** Versão 8: refazer o plano 3 (entra no arco já em movimento) e o final (a câmera viaja até o rosto). Dono, 2026-12-21: "Pode refazer", à pergunta de até US$ 3,00. */
export const VID8 = {
  livro: `${BASE}/gastos-video-v8.jsonl`, teto: 3.0, video: /^p(3b|fim)$/, modelosVideo: ['kling4', 'kling4arco'],
  auditoria: { pedido: 'projetos/heroi-cliente-teste/pedido-v8.json', laudo: `${BASE}/auditoria-v8/laudo.json` },
};

/** Versão 9: do quadro 94 do arco em diante, trechos em corrente (olhos fecham, o poder carrega em etapas, a câmera vai ao rosto); c3e e fime são ligações com quadro real nas duas pontas. Dono, 2026-12-21: "Aprovo até US$ 4,00". */
export const VID9 = {
  livro: `${BASE}/gastos-video-v9.jsonl`, teto: 4.0, video: /^p(c2n|c3n|c3e|fime)$/, modelosVideo: ['kling4', 'kling4arco'],
  auditoria: { pedido: 'projetos/heroi-cliente-teste/pedido-v9.json', laudo: `${BASE}/auditoria-v9/laudo.json` },
};

/** Novo final da versão 9: ele dispara na frente da câmera, sem corte. Mesmo livro e mesmo teto da versão 9. Dono, 2026-12-21: "Pode usar" (o que sobrou dos US$ 4,00). */
export const VID9V = { ...VID9, video: /^pvoo$/, auditoria: { pedido: 'projetos/heroi-cliente-teste/pedido-v9-voo.json', laudo: `${BASE}/auditoria-v9-voo/laudo.json` } };

/** Versão 11: só o céu, do quadro 694 em diante, com ele voando de verdade. Mesmo livro e mesmo teto. Dono, 2026-12-21: "Ajustar o voo" (com os US$ 0,70 que sobraram). */
export const VID11 = { ...VID9, video: /^pceu$/, auditoria: { pedido: 'projetos/heroi-cliente-teste/pedido-v11-ceu.json', laudo: `${BASE}/auditoria-v11-ceu/laudo.json` } };

/** Quadros-chave do modelo que mostram o herói, e o que muda em cada um. */
export const QUADROS: Record<string, string> = {
  '1i': 'face', '2i': 'face', '2f': 'face', '3i': 'costas', '3f': 'costas', '7i': 'face', '7f': 'face',
};
const IDENT = 'the young man in images 2, 3 and 4: his exact face shape, eyes, nose, eyebrows, lips, ears, the small moles on his cheeks, his thin dark beard and moustache, and his thick wavy dark hair parted in the middle with loose strands over the forehead';
export function textoQuadro(tipo: string): string {
  if (tipo === 'costas') return `Edit image 1 only where needed: the man is seen from behind; give him the hair of ${IDENT} (from behind and at this size, only the hair and the back of the neck show). Keep everything else in image 1 exactly as it is: pose, body, costume, cape, smoke, sun, light, colours, framing and background. Photorealistic, same film look.`;
  return `Edit image 1: replace the man's face and hair with those of ${IDENT}. He must be clearly recognisable as that young man. Keep everything else in image 1 exactly as it is: head angle, expression, eyes open or closed as in image 1, the cut on the eyebrow and the scratch on the cheekbone, sweat and dust on the skin, costume, cape, light direction and colour, framing and background. Photorealistic, same film look, no smoothing, no make-up.`;
}

export function pedidosQuadros(ids = Object.keys(QUADROS)) {
  return ids.map((id) => {
    const tipo = QUADROS[id];
    if (!tipo) throw new Error(`quadro ${id} não está no modelo`);
    const refs = [`${MODELO}/${id}.png`, ...FOTOS];
    const falta = refs.filter((x) => !existsSync(x));
    if (falta.length) throw new Error(`${id}: falta ${falta.join(', ')}`);
    return { modelo: 'nano2', saida: `${BASE}/quadros/${id}.png`, refs, prompt: textoQuadro(tipo) };
  });
}

export function pedidoVideo(p: PedidoAuditoria, id: string) {
  const x = p.planos.find((y) => y.id === id);
  if (!x) throw new Error(`plano ${id} não existe`);
  const arq = (q: string) => p.quadros.find((y) => y.id === q)!.arquivo;
  const a = x.quadros.map(arq);
  return { inicio: a[0]!, meio: a.slice(1, -1), fim: a.length > 1 ? a.at(-1) : undefined, seg: x.segundos, prompt: x.movimento, saida: `${BASE}/clipes/p${id}.mp4`, rosto: (x.rosto ?? []).map(arq) };
}

if (import.meta.main && process.argv[2] === 'video') {
  mkdirSync(`${BASE}/clipes`, { recursive: true });
  const id = process.argv[3] ?? '', prod = [VID9, VID9V, VID11, VID8].find((x) => x.video.test('p' + id)) ?? VID;
  const v = pedidoVideo(JSON.parse(readFileSync(prod.auditoria.pedido, 'utf8')), id);
  await gerar(prod, process.argv[4] ?? 'kling4', v.inicio, v.saida, v.seg, v.prompt, true, undefined, v.fim, undefined, v.meio, v.rosto);
  if (conferirPontas(v.saida, v.inicio, v.fim).problemas.length) process.exitCode = 2;
} else if (import.meta.main && process.argv[2] === 'quadros') {
  mkdirSync(`${BASE}/quadros`, { recursive: true });
  const ids = process.argv.slice(3);
  await lote(IMG, pedidosQuadros(ids.length ? ids : undefined).filter((x) => !existsSync(x.saida)));
} else if (import.meta.main) {
  for (const id of Object.keys(QUADROS)) console.log(id, existsSync(`${BASE}/quadros/${id}.png`) ? 'pronto' : 'falta');
  console.log(`imagens ${gastoTotal(IMG.livro).toFixed(2)} de ${IMG.teto.toFixed(2)}; vídeo ${gastoTotal(VID.livro).toFixed(2)} de ${VID.teto.toFixed(2)} US$; versão 8 ${gastoTotal(VID8.livro).toFixed(2)} de ${VID8.teto.toFixed(2)} US$; versão 9 ${gastoTotal(VID9.livro).toFixed(2)} de ${VID9.teto.toFixed(2)} US$`);
}
