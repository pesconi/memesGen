// Pergunta a uma IA que vê vídeo ou ouve áudio (fal.ai) sobre um arquivo pronto. É uma segunda opinião, nunca a trava.
//
//   node scripts/olho-ouvido.ts <ver|ouvir> <arquivo> <livro.jsonl> <teto US$> "<pergunta>"
//
// O arquivo vai embutido no pedido, sem endereço público: pode ter rosto. Preço publicado em 2026-12-20: US$ 0,01 a cada 5 s.
// A resposta é opinião de máquina sobre o material: conferir antes de usar.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { cabecalhos, chave, gastoTotal, pedir } from './video-pago.ts';

export const custoOpiniao = (segundos: number) => Math.round(Math.ceil(segundos / 5) * 0.01 * 100) / 100;
export function exigirTeto(gasto: number, custo: number, teto: number): void {
  if (gasto + custo > teto + 1e-9) throw new Error(`recusado: gasto ${gasto.toFixed(2)} + ${custo} > teto ${teto} US$`);
}

export async function opinar(modo: 'ver' | 'ouvir', arq: string, livro: string, teto: number, pergunta: string): Promise<string> {
  if (!existsSync(arq)) throw new Error(`${arq} não existe`);
  const seg = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', arq], { encoding: 'utf8' }).trim()), usd = custoOpiniao(seg), h = cabecalhos('fal', chave('FAL_KEY'));
  exigirTeto(existsSync(livro) ? gastoTotal(livro) : 0, usd, teto);
  const modelo = modo === 'ver' ? 'fal-ai/video-understanding' : 'fal-ai/audio-understanding', reg = { quando: new Date().toISOString(), modelo, arquivo: arq, usd, pergunta };
  let enviado = false;
  try {
    const dados = `data:${modo === 'ver' ? 'video/mp4' : 'audio/mpeg'};base64,${readFileSync(arq).toString('base64')}`;
    const sub = await pedir(`https://queue.fal.run/${modelo}`, h, { method: 'POST', body: JSON.stringify({ [modo === 'ver' ? 'video_url' : 'audio_url']: dados, prompt: pergunta }) });
    enviado = true;
    for (const ate = Date.now() + 300_000; ;) {
      await new Promise((r) => setTimeout(r, 3000));
      if ((await pedir(sub.status_url, h)).status === 'COMPLETED') break;
      if (Date.now() > ate) throw new Error('demorou mais de 5 min');
    }
    const { output } = await pedir(sub.response_url, h) as { output: string };
    appendFileSync(livro, JSON.stringify({ ...reg, request: sub.request_id, resposta: output, cobrado: true }) + '\n');
    return output;
  } catch (e) {
    appendFileSync(livro, JSON.stringify({ ...reg, erro: (e as Error).message.slice(0, 300), cobrado: enviado && (e as { unidades?: string }).unidades !== '0' }) + '\n');
    throw e;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [modo, arq, livro, teto, pergunta] = process.argv.slice(2);
  if ((modo !== 'ver' && modo !== 'ouvir') || !arq || !livro || !(Number(teto) > 0) || !pergunta) { console.error('uso: olho-ouvido.ts <ver|ouvir> <arquivo> <livro.jsonl> <teto> "<pergunta>"'); process.exitCode = 1; }
  else console.log(await opinar(modo, arq, livro, Number(teto), pergunta));
}
