// Modelo aprovado com a pessoa de cada cliente. Nada aqui gasta: a troca paga sai por video-pago.ts (kling4troca), com laudo e verba.
//
//   node scripts/receita.ts plano <receita.json>                                   o que troca, o que fica e quanto custa
//   node scripts/receita.ts preparar <receita.json> <pasta>                        corta do mestre os trechos que vão ao serviço
//   node scripts/receita.ts montar <receita.json> <pasta> <saida.mp4>              põe os trechos do cliente (<pasta>/cliente-<id>.mp4) no mestre; o som é o do mestre
//   node scripts/receita.ts conferir <receita.json> <filme.mp4>                    contra o mestre, quadro a quadro; sai com 2 se não puder ser entregue
//   node scripts/receita.ts entregar <receita.json> <filme.mp4> <laudo.json> <pasta>   as cópias do cliente; só depois de todas as travas
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { sha } from '../src/auditor.ts';
import { exigirRevisao } from '../src/revisao-filme.ts';
import { comparar, conferirReceita, engasgos, saltosNovos, segundosTrocados, type Receita } from '../src/receita.ts';
import { MODELOS, custoEstimado } from './video-pago.ts';

const L = 90, A = 160;
export function lerReceita(arq: string): Receita {
  const r = conferirReceita(JSON.parse(readFileSync(arq, 'utf8')) as Receita);
  if (!MODELOS[r.servico]) throw new Error(`serviço ${r.servico} não existe`);
  return r;
}
/** O mestre é o arquivo que o dono aprovou; outro arquivo com o mesmo nome não serve. */
export function exigirMestre(r: Receita): void {
  if (sha(readFileSync(r.mestre)) !== r.sha) throw new Error(`${r.mestre} não é o filme aprovado`);
}
const ff = (args: string[]) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { maxBuffer: 1 << 30 });
function lerQuadros(arq: string, fps: number): Uint8Array[] {
  const b = ff(['-i', arq, '-vf', `fps=${fps},scale=${L}:${A}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'gray', '-']), n = L * A;
  return Array.from({ length: Math.floor(b.length / n) }, (_, i) => b.subarray(i * n, (i + 1) * n));
}
export const custoPessoa = (r: Receita) => r.trechos.reduce((s, t) => s + custoEstimado(MODELOS[r.servico]!, (t.ate - t.de) / r.fps, false), 0);

export function preparar(r: Receita, pasta: string): void {
  exigirMestre(r); mkdirSync(pasta, { recursive: true });
  for (const t of r.trechos) ff(['-i', r.mestre, '-an', '-vf', `trim=start_frame=${t.de}:end_frame=${t.ate},setpts=PTS-STARTPTS,scale=720:1280:flags=lanczos`, '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', `${pasta}/mestre-${t.id}.mp4`]);
}
export function montar(r: Receita, pasta: string, saida: string): void {
  exigirMestre(r);
  const filtros = r.trechos.map((t, i) => {
    const n = t.ate - t.de, f = r.fps;
    const fusao = `${t.entra ? `,fade=t=in:s=0:n=${t.entra}:alpha=1` : ''}${t.sai ? `,fade=t=out:s=${n - t.sai}:n=${t.sai}:alpha=1` : ''}`;
    return `[${i + 1}:v]fps=${f},trim=end_frame=${n},scale=${r.largura}:${r.altura}:flags=lanczos,format=yuva420p${fusao},setpts=PTS-STARTPTS+${t.de}/${f}/TB[t${i}];[m${i}][t${i}]overlay=eof_action=pass:format=yuv420[m${i + 1}]`;
  });
  ff(['-i', r.mestre, ...r.trechos.flatMap((t) => ['-i', `${pasta}/cliente-${t.id}.mp4`]), '-filter_complex', `[0:v]null[m0];${filtros.join(';')}`, '-map', `[m${r.trechos.length}]`, '-map', '0:a', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', saida]);
}
/** Trava da entrega de todo filme feito por receita. Vale junto com a revisão do filme (scripts/revisao-filme.ts). */
export function conferirContraMestre(r: Receita, arq: string): string[] {
  exigirMestre(r);
  const m = lerQuadros(r.mestre, r.fps), f = lerQuadros(arq, r.fps), t = (k: number) => `${(k / r.fps).toFixed(1)} s (quadro ${k})`;
  if (f.length !== r.quadros) return [`o filme tem ${f.length} quadros; o modelo tem ${r.quadros}`];
  return [...comparar(m, f, r).flatMap((j) => j.problemas.map((p) => `${t(j.de)}: ${p} (diferença ${j.diferenca.toFixed(1)}, ritmo ${j.ritmo.toFixed(2)})`)), ...saltosNovos(m, f, L).map((k) => `${t(k)}: algo muda de repente, e no modelo não`), ...engasgos(f).map((k) => `${t(k)}: quadro repetido no meio do movimento`)];
}

/** O que o cliente recebe: Full HD para guardar e publicar, e uma cópia leve para mandar por mensagem. */
export function exportar(filme: string, pasta: string): string[] {
  mkdirSync(pasta, { recursive: true });
  const fim = ['-pix_fmt', 'yuv420p', '-map_metadata', '-1', '-movflags', '+faststart'], hd = `${pasta}/filme-full-hd.mp4`, leve = `${pasta}/filme-para-mensagem.mp4`;
  ff(['-i', filme, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-c:a', 'copy', ...fim, hd]);
  ff(['-i', filme, '-vf', 'scale=720:1280:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-maxrate', '3400k', '-bufsize', '6800k', '-c:a', 'aac', '-b:a', '128k', ...fim, leve]);
  return [hd, leve];
}
export function entregar(r: Receita, filme: string, laudo: string, pasta: string): string[] {
  if (!r.provada) throw new Error('receita ainda não provada: nada feito por ela vai a cliente');
  exigirRevisao(filme, laudo);
  const p = conferirContraMestre(r, filme);
  if (p.length) throw new Error(`filme diferente do modelo: ${p.slice(0, 3).join('; ')}`);
  return exportar(filme, pasta);
}

if (import.meta.main) {
  const [cmd, arq, x, y, z] = process.argv.slice(2);
  if (!cmd || !arq) throw new Error('uso: node scripts/receita.ts plano|preparar|montar|conferir|entregar <receita.json> ...');
  const r = lerReceita(arq);
  if (cmd === 'plano') {
    const s = segundosTrocados(r);
    console.log(`${r.modelo}: ${(r.quadros / r.fps).toFixed(1)} s; ${s} s trocam a pessoa, ${(r.quadros / r.fps - s).toFixed(1)} s e todo o som ficam. ${custoPessoa(r).toFixed(2)} US$ por cliente. ${r.provada ? 'Receita provada.' : 'RECEITA AINDA NÃO PROVADA: não vender.'}`);
    for (const t of r.trechos) console.log(`- ${t.id}: quadros ${t.de} a ${t.ate - 1}: ${t.oQue}`);
  } else if (cmd === 'preparar' && x) preparar(r, x);
  else if (cmd === 'montar' && x && y) montar(r, x, y);
  else if (cmd === 'entregar' && x && y && z) console.log(entregar(r, x, y, z).join('\n'));
  else if (cmd === 'conferir' && x) {
    const p = conferirContraMestre(r, x);
    console.log(p.length ? `NÃO ENTREGAR:\n${p.map((l) => `- ${l}`).join('\n')}` : 'igual ao modelo aprovado, fora a pessoa');
    if (p.length) process.exitCode = 2;
  } else throw new Error('comando ou parâmetro faltando');
}
