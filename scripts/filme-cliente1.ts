// Cliente 1: os vídeos (Kling 4 em 1080p, 0,235 US$/s). ENVIA quadros com rosto de cliente à fal.ai: só com o ok do dono.
//   node scripts/filme-cliente1.ts               mostra a ordem, o custo e o que ainda trava cada clipe; não envia nada
//   node scripts/filme-cliente1.ts gerar E       gera um clipe
// Três travas, todas em cenas/cliente1/ (fora do Git):
//   teto.json        { "teto": US$ no filme inteiro, "videos": ["E", ...], "frase": "palavras do dono" }
//   auditoria/       pedido.json e laudo.json do auditor, sem grave em aberto; os arquivos enviados são os auditados, byte a byte
//   exigirAuditoria  em scripts/video-pago.ts: confere imagens e texto de novo na hora de pagar
import { existsSync, readFileSync, statSync } from 'node:fs';
import { exigirAuditoria } from '../src/auditor.ts';
import { BASE, conferir, custoClipe, lerPlano, LIMITE_DONO, PEDIDO_AUDITOR, QUADROS, rostoDe, type Plano } from './cliente1.ts';
import { gerar, type Producao } from './video-pago.ts';

/** Do mais arriscado ao mais barato de substituir: se o dinheiro acabar, o final é a imagem parada com luz e vento feitos no PC. */
export const ORDEM = ['E', 'D3', 'D5', 'D1', 'D4', 'D2', 'D6', 'P1', 'P3', 'P4', 'P5'];
const MAX_BYTES = 10 * 1024 * 1024; // limite do Kling por imagem

/** Liga o reforço de rosto à pessoa da imagem. */
const ELEMENTO = '@Element1 is the only person in the picture; keep exactly that face, hair and age in every frame.';

export interface Envio { id: string; imagem: string; fim?: string; guia?: string; rosto?: string[]; seg: number; prompt: string; saida: string; usd: number }
/** Os envios de vídeo do plano, com os mesmos caminhos que o auditor recebe. */
export function envios(p: Plano): Envio[] {
  const arq = (x: string) => (x.startsWith('cenario/') ? `${BASE}/${x}` : `${QUADROS}/${x.toLowerCase()}.png`);
  const lista = p.clipes.filter((c) => !c.noPC).map((c) => ({
    id: c.id, imagem: arq(c.primeiro!), ...(c.ultimo && { fim: arq(c.ultimo) }), ...(c.guia && { guia: `${BASE}/${c.guia}`, rosto: rostoDe(c.id.replace('D', 'P')) }), seg: c.segundosPagos, prompt: c.guia ? `${ELEMENTO} ${c.movimento}` : c.movimento!, saida: `${BASE}/clipes/${c.id}.mp4`, usd: custoClipe(p, c, 'kling4_1080p'),
  }));
  return lista.sort((a, b) => ORDEM.indexOf(a.id) - ORDEM.indexOf(b.id));
}

/** Sem a frase do dono e a lista dele, nenhum vídeo é liberado. */
export function producao(t: { teto?: unknown; videos?: unknown; frase?: unknown } | null, danca?: string): Producao {
  const liberados = t && typeof t.frase === 'string' && t.frase.trim() && Array.isArray(t.videos) ? t.videos as string[] : [];
  const teto = typeof t?.teto === 'number' ? Math.min(t.teto, LIMITE_DONO) : 0;
  return { livro: `${BASE}/gastos.jsonl`, teto, video: liberados, modelosVideo: ['kling4hd', 'kling3guia'], auditoria: danca ? { pedido: `${BASE}/auditoria-${danca}/pedido.json`, laudo: `${BASE}/auditoria-${danca}/laudo.json` } : { pedido: PEDIDO_AUDITOR, laudo: `${BASE}/auditoria/laudo.json` } };
}

if (import.meta.main) {
  const p = lerPlano(), erros = conferir(p);
  if (erros.length) throw new Error(erros.join('\n'));
  const teto = existsSync(`${BASE}/teto.json`) ? JSON.parse(readFileSync(`${BASE}/teto.json`, 'utf8')) : null;
  // Dança testada sozinha tem laudo próprio em auditoria-<id>/; as outras usam o do filme inteiro
  const de = (id: string) => producao(teto, existsSync(`${BASE}/auditoria-${id}/pedido.json`) ? id : undefined);
  const todos = envios(p), [acao, id] = process.argv.slice(2);
  if (acao === 'gerar') {
    const e = todos.find((x) => x.id === id);
    if (!e) throw new Error(`clipe: use ${todos.map((x) => x.id).join(', ')}`);
    for (const i of [e.imagem, e.fim]) if (i && statSync(i).size > MAX_BYTES) throw new Error(`${i} passa de 10 MB`);
    await gerar(de(e.id), e.guia ? 'kling3guia' : 'kling4hd', e.imagem, e.saida, e.seg, e.prompt, false, e.guia, e.fim, undefined, [], e.rosto);
  } else {
    for (const e of todos) {
      const imagens = [e.imagem, ...(e.fim ? [e.fim] : []), ...(e.guia ? [e.guia] : []), ...(e.rosto ?? [])], prod = de(e.id), falta = imagens.filter((x) => !existsSync(x));
      let trava = '';
      if (falta.length) trava = `falta ${falta.join(', ')}`;
      else try { exigirAuditoria(prod.auditoria!.pedido, prod.auditoria!.laudo, { imagens, prompt: e.prompt }); } catch (x) { trava = (x as Error).message; }
      if (!(prod.video as string[]).includes(e.id)) trava = `sem ok do dono${trava && `; ${trava}`}`;
      console.log(`${e.id.padEnd(3)} ${e.seg} s  ${e.usd.toFixed(2)} US$  ${existsSync(e.saida) ? 'feito' : trava || 'pronto para gerar'}`);
    }
    console.log(`total ${todos.reduce((s, e) => s + e.usd, 0).toFixed(2)} US$. Nada foi enviado.`);
  }
}
