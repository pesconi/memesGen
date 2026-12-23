// O olho do sistema: manda imagens e uma pergunta a um modelo de visão (pela fal, mesma chave dos vídeos)
// e só devolve resposta que passou pela conferência. Resposta torta volta uma vez, com o motivo.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { cabecalhos, chave, gastoTotal, pedir } from './video-pago.ts';
import { exigirLimite } from '../src/receita.ts';
import { extrairJson } from '../src/juiz.ts';

export const SERVICO_OLHO = 'openrouter/router/vision';
/** O barato, que olha tudo, e o segundo, que confere os clipes, o filme e os apontamentos médios. Medidos em 22/12/2026 com os filmes já julgados (docs/metodo-estudio.md). */
export const MODELO_OLHO = process.env.MODELO_OLHO ?? 'openai/gpt-6.2-sol';
export const MODELO_SEGUNDO = process.env.MODELO_SEGUNDO ?? 'anthropic/claude-opus-5.6';
export const LADO_OLHO = 1024;
/** O máximo que se espera de uma pergunta: a mais cara de 220 já feitas custou 0,134. */
export const CUSTO_OLHADA = 0.15;

const emCurso = new Map<string, number>();
/** Separa a verba de uma pergunta antes de fazê-la, contando as que estão no ar, e barra a que passaria do teto da ficha ao lado do livro. Devolve quem libera. */
export function reservarOlhada(livro: string): () => void {
  const ficha = `${dirname(livro)}/ficha.json`, noAr = emCurso.get(livro) ?? 0;
  const { limite } = existsSync(ficha) ? JSON.parse(readFileSync(ficha, 'utf8')) as { limite?: number } : {};
  exigirLimite((existsSync(livro) ? gastoTotal(livro) : 0) + noAr, CUSTO_OLHADA, limite, 0);
  emCurso.set(livro, noAr + CUSTO_OLHADA);
  return () => { emCurso.set(livro, emCurso.get(livro)! - CUSTO_OLHADA); };
}

export interface Olhada<T> {
  assunto: string; pergunta: string; imagens: string[]; livro: string;
  conferir: (bruto: unknown) => T; sistema?: string; modelo?: string; tentativas?: number; lado?: number;
}

/** Imagem menor e em JPG: o modelo cobra por tamanho, e acima disso não enxerga mais. */
export function dadosImagem(arq: string, lado = LADO_OLHO): string {
  if (!existsSync(arq)) throw new Error(`${arq} não existe`);
  const jpg = execFileSync('ffmpeg', ['-v', 'error', '-i', arq, '-frames:v', '1', '-vf',
    `scale=w='min(iw,${lado})':h='min(ih,${lado})':force_original_aspect_ratio=decrease`, '-q:v', '3', '-f', 'image2pipe', '-c:v', 'mjpeg', '-'], { maxBuffer: 1 << 26 });
  return `data:image/jpeg;base64,${jpg.toString('base64')}`;
}

async function chamar(corpo: object): Promise<{ output: string; usage?: { cost?: number }; request: string }> {
  const h = cabecalhos('fal', chave('FAL_KEY'));
  const sub = await pedir(`https://queue.fal.run/${SERVICO_OLHO}`, h, { method: 'POST', body: JSON.stringify(corpo) });
  for (const ate = Date.now() + 300_000; ;) {
    await new Promise((r) => setTimeout(r, 2000));
    if ((await pedir(sub.status_url, h)).status === 'COMPLETED') break;
    if (Date.now() > ate) throw new Error('o olho demorou mais de 5 min');
  }
  return { ...await pedir(sub.response_url, h), request: sub.request_id };
}

export async function olhar<T>(o: Olhada<T>): Promise<T> {
  const modelo = o.modelo ?? MODELO_OLHO, image_urls = o.imagens.map((i) => dadosImagem(i, o.lado));
  let erro = '', antes = '';
  for (let vez = 1; vez <= (o.tentativas ?? 2); vez++) {
    const reg = { quando: new Date().toISOString(), modelo: `${SERVICO_OLHO}:${modelo}`, assunto: o.assunto, imagens: o.imagens.length, vez };
    const prompt = o.pergunta + (erro ? `\n\nSua resposta anterior foi recusada: ${erro}\nResposta anterior:\n${antes.slice(0, 6000)}\n\nResponda de novo, inteira e corrigida, só com o JSON.` : '');
    const liberar = reservarOlhada(o.livro);
    let r;
    try { r = await chamar({ model: modelo, prompt, system_prompt: o.sistema, image_urls, temperature: 0, max_tokens: 16000, reasoning: true }); }
    catch (e) { appendFileSync(o.livro, JSON.stringify({ ...reg, usd: 0, erro: (e as Error).message.slice(0, 300), cobrado: false }) + '\n'); throw e; }
    finally { liberar(); }
    const linha = { ...reg, usd: r.usage?.cost ?? 0, request: r.request, cobrado: true };
    try {
      const pronto = o.conferir(extrairJson(r.output));
      appendFileSync(o.livro, JSON.stringify(linha) + '\n');
      return pronto;
    } catch (e) {
      erro = (e as Error).message; antes = r.output ?? '';
      appendFileSync(o.livro, JSON.stringify({ ...linha, recusada: erro.slice(0, 300) }) + '\n');
    }
  }
  throw new Error(`o olho não deu resposta válida para "${o.assunto}": ${erro}`);
}
