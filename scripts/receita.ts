// Modelo aprovado com a pessoa de cada cliente. Só `trocar` gasta.
//
//   node scripts/receita.ts plano <receita.json>                                   o que troca, o que fica e quanto custa
//   node scripts/receita.ts preparar <receita.json> <pasta>                        corta do mestre os trechos que vão ao serviço e os quadros em que se fazem as imagens-chave (base-<trecho>.png)
//   node scripts/receita.ts pedido <receita.json> <pasta>                          da <pasta>/ficha.json e das <pasta>/chave-<trecho>.png sai o pedido para o auditor; ficha incompleta para aqui
//   node scripts/receita.ts trocar <receita.json> <pasta> <trecho>                  PAGO: exige o laudo do auditor e a verba da ficha
//   node scripts/receita.ts montar <receita.json> <pasta> <saida.mp4>              põe os trechos do cliente (<pasta>/cliente-<id>.mp4) no mestre; o som é o do mestre
//   node scripts/receita.ts conferir <receita.json> <filme.mp4>                    contra o mestre, quadro a quadro; sai com 2 se não puder ser entregue
//   node scripts/receita.ts entregar <receita.json> <filme.mp4> <laudo.json> <pasta>   as cópias do cliente; só depois de todas as travas; exige <pasta>/semelhanca.json
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { conferirPedido, sha, type PedidoAuditoria } from '../src/auditor.ts';
import { exigirRevisao } from '../src/revisao-filme.ts';
import { comparar, conferirFicha, conferirReceita, engasgos, escolherQuadros, problemasSemelhanca, rostoDoTrecho, saltosNovos, segundosTrocados, textoTroca, type Ficha, type Receita, type Semelhanca } from '../src/receita.ts';
import { MODELOS, custoEstimado, gerar, ladoMenorPng } from './video-pago.ts';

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
  for (const t of r.trechos) {
    ff(['-i', r.mestre, '-an', '-vf', `trim=start_frame=${t.de}:end_frame=${t.ate},setpts=PTS-STARTPTS,scale=720:1280:flags=lanczos`, '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', `${pasta}/mestre-${t.id}.mp4`]);
    ff(['-i', r.mestre, '-vf', `select=eq(n\\,${t.chave.quadro})`, '-frames:v', '1', `${pasta}/base-${t.id}.png`]);
  }
}
type FichaPaga = Ficha & { /** Teto do cliente em US$, imagens incluídas. */ verba: number };
function lerFicha(pasta: string): FichaPaga {
  const f = JSON.parse(readFileSync(`${pasta}/ficha.json`, 'utf8')) as FichaPaga;
  conferirFicha(f, ladoMenorPng);
  if (!(f.verba > 0)) throw new Error('ficha do cliente: falta a verba');
  return f;
}
/** O que o revisor vê antes de pagar: as fotos, o começo e o fim de cada trecho do mestre e o texto que vai ao serviço. */
export function pedidoTroca(r: Receita, f: Ficha, pasta: string, shaDe: (arq: string) => string): PedidoAuditoria {
  const fotos = f.fotos.map((arquivo, i) => ({ id: `foto${i + 1}`, arquivo, pedido: 'Foto da pessoa que entra no filme: é dela o rosto, o cabelo e a barba', pessoas: ['cliente'] }));
  const chaves = r.trechos.map((t) => ({ id: `chave-${t.id}`, arquivo: `${pasta}/chave-${t.id}.png`, pedido: `Quadro ${t.chave.quadro} do filme aprovado já com a pessoa das fotos no traje: mesma pessoa, mesma cena, só os dois machucados do modelo`, pessoas: ['cliente'] }));
  const idDe = new Map([...fotos, ...chaves].map((x) => [x.arquivo, x.id]));
  return {
    pedido: `Trocar só a pessoa no filme aprovado (${r.modelo}). O vídeo do mestre vai inteiro ao serviço; as fotos dizem quem entra.`,
    historia: 'O filme já está aprovado pelo dono: câmera, tempo, luz, lugar, traje e ação não mudam. Muda só quem é o herói.',
    comum: 'Não se corrige aqui a cena do mestre. Confira se as fotos são da mesma pessoa e nítidas, se o texto descreve essa pessoa e se algo no texto pode mudar a cena. A foto não precisa parecer com o quadro do mestre: a troca é o pedido.',
    pessoas: { cliente: `Adulto que autorizou o uso. Cabelo: ${f.cabelo}. Barba: ${f.barba}. Olhos: ${f.olhos}. Marcas: ${f.sinais}` },
    alturaVideo: 1280,
    quadros: [...fotos, ...chaves, ...r.trechos.map((t) => ({ id: `mestre-${t.id}`, arquivo: `${pasta}/mestre-${t.id}.png`, pedido: `Primeiro quadro do trecho ${t.id} do filme aprovado, com o herói que sai: ${t.oQue}`, pessoas: [] }))],
    planos: r.trechos.map((t) => ({ id: t.id, segundos: (t.ate - t.de) / r.fps, acao: t.oQue, movimento: textoTroca(r, f, t), saida: 'Igual ao fim do trecho do mestre, com a pessoa nova', quadros: [`mestre-${t.id}`], rosto: rostoDoTrecho(t, f, pasta).map((a) => idDe.get(a)!), corte: 'os trechos não são vizinhos: entre um e outro o filme aprovado segue como está, sem rosto à vista' })),
    anexos: r.trechos.map((t) => ({ arquivo: `${pasta}/mestre-${t.id}.mp4`, sha: shaDe(`${pasta}/mestre-${t.id}.mp4`), conferido: 'trecho do filme aprovado pelo dono, cortado pelo programa' })),
  };
}
export async function trocar(r: Receita, pasta: string, id: string): Promise<void> {
  const f = lerFicha(pasta), t = r.trechos.find((x) => x.id === id);
  if (!t) throw new Error(`trecho ${id} não existe`);
  const prod = { livro: `${pasta}/gastos.jsonl`, teto: f.verba, video: r.trechos.map((x) => `cliente-${x.id}`), modelosVideo: [r.servico], auditoria: { pedido: `${pasta}/pedido-${r.trechos.map((x) => x.id).join('-')}.json`, laudo: `${pasta}/auditoria-${r.trechos.map((x) => x.id).join('-')}/laudo.json` } };
  await gerar(prod, r.servico, `${pasta}/chave-${id}.png`, `${pasta}/cliente-${id}.mp4`, (t.ate - t.de) / r.fps, textoTroca(r, f, t), false, `${pasta}/mestre-${id}.mp4`, undefined, undefined, [], rostoDoTrecho(t, f, pasta));
}
export function montar(r: Receita, pasta: string, saida: string): void {
  exigirMestre(r);
  const mestre = r.trechos.some((t) => t.acerto !== undefined) ? lerQuadros(r.mestre, r.fps) : [];
  const filtros = r.trechos.map((t, i) => {
    const n = t.usa ?? t.ate - t.de, f = r.fps;
    const q = t.acerto === undefined ? [] : escolherQuadros(t, mestre, lerQuadros(`${pasta}/cliente-${t.id}.mp4`, f)).slice(t.acerto);
    if (q.length) console.log(`trecho ${t.id}: do quadro ${t.acerto} em diante entram ${q.join(', ')}`);
    const escolha = q.length ? `,select='lt(n\,${t.acerto})${q.map((k) => `+eq(n\,${k})`).join('')}',setpts=N/${f}/TB` : '';
    const fusao = `${t.entra ? `,fade=t=in:s=0:n=${t.entra}:alpha=1` : ''}${t.sai ? `,fade=t=out:s=${n - t.sai}:n=${t.sai}:alpha=1` : ''}`;
    return `[${i + 1}:v]fps=${f}${escolha},trim=end_frame=${n},scale=${r.largura}:${r.altura}:flags=lanczos,format=yuva420p${fusao},setpts=PTS-STARTPTS+${t.de}/${f}/TB[t${i}];[m${i}][t${i}]overlay=eof_action=pass:format=yuv420[m${i + 1}]`;
  });
  ff(['-i', r.mestre, ...r.trechos.flatMap((t) => ['-i', `${pasta}/cliente-${t.id}.mp4`]), '-filter_complex', `[0:v]null[m0];${filtros.join(';')}`, '-map', `[m${r.trechos.length}]`, '-map', '0:a', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', saida]);
}
/** Trava da entrega de todo filme feito por receita. Vale junto com a revisão do filme (scripts/revisao-filme.ts). */
export function conferirContraMestre(r: Receita, arq: string): string[] {
  exigirMestre(r);
  const m = lerQuadros(r.mestre, r.fps), f = lerQuadros(arq, r.fps), t = (k: number) => `${(k / r.fps).toFixed(1)} s (quadro ${k})`;
  if (f.length !== r.quadros) return [`o filme tem ${f.length} quadros; o modelo tem ${r.quadros}`];
  return [...comparar(m, f, r, L).flatMap((j) => j.problemas.map((p) => `${t(j.de)}: ${p} (diferença ${j.diferenca.toFixed(1)}, ritmo ${j.ritmo.toFixed(2)})`)), ...saltosNovos(m, f, L).map((k) => `${t(k)}: algo muda de repente, e no modelo não`), ...engasgos(f).map((k) => `${t(k)}: quadro repetido no meio do movimento`)];
}

/** O que o cliente recebe: Full HD para guardar e publicar, e uma cópia leve para mandar por mensagem. */
export function exportar(filme: string, pasta: string): string[] {
  mkdirSync(pasta, { recursive: true });
  const fim = ['-pix_fmt', 'yuv420p', '-map_metadata', '-1', '-movflags', '+faststart'], hd = `${pasta}/filme-full-hd.mp4`, leve = `${pasta}/filme-para-mensagem.mp4`;
  ff(['-i', filme, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-c:a', 'copy', ...fim, hd]);
  ff(['-i', filme, '-vf', 'scale=720:1280:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-maxrate', '3400k', '-bufsize', '6800k', '-c:a', 'aac', '-b:a', '128k', ...fim, leve]);
  return [hd, leve];
}
function exigirSemelhanca(r: Receita, filme: string, arq: string): void {
  if (!existsSync(arq)) throw new Error(`falta comparar a pessoa com as fotos: ${arq}`);
  const p = problemasSemelhanca(r, JSON.parse(readFileSync(arq, 'utf8')) as Semelhanca, sha(readFileSync(filme)));
  if (p.length) throw new Error(`não é a pessoa das fotos: ${p.join('; ')}`);
}
export function entregar(r: Receita, filme: string, laudo: string, pasta: string): string[] {
  if (!r.provada) throw new Error('receita ainda não provada: nada feito por ela vai a cliente');
  exigirSemelhanca(r, filme, `${pasta}/semelhanca.json`);
  exigirRevisao(filme, laudo);
  const p = conferirContraMestre(r, filme);
  if (p.length) throw new Error(`filme diferente do modelo: ${p.slice(0, 3).join('; ')}`);
  return exportar(filme, pasta);
}

if (import.meta.main) {
  const [cmd, arq, x, y, z] = process.argv.slice(2);
  if (!cmd || !arq) throw new Error('uso: node scripts/receita.ts plano|preparar|pedido|trocar|montar|conferir|entregar <receita.json> ...');
  const r = lerReceita(arq);
  if (cmd === 'plano') {
    const s = segundosTrocados(r);
    console.log(`${r.modelo}: ${(r.quadros / r.fps).toFixed(1)} s; ${s} s trocam a pessoa, ${(r.quadros / r.fps - s).toFixed(1)} s e todo o som ficam. ${custoPessoa(r).toFixed(2)} US$ por cliente. ${r.provada ? 'Receita provada.' : 'RECEITA AINDA NÃO PROVADA: não vender.'}`);
    for (const t of r.trechos) console.log(`- ${t.id}: quadros ${t.de} a ${t.ate - 1}: ${t.oQue}`);
  } else if (cmd === 'preparar' && x) preparar(r, x);
  else if (cmd === 'pedido' && x) {
    const f = lerFicha(x); preparar(r, x);
    const faltam = r.trechos.map((t) => `${x}/chave-${t.id}.png`).filter((a) => !existsSync(a));
    if (faltam.length) throw new Error(`faltam as imagens-chave (faça a partir de base-<trecho>.png): ${faltam.join(', ')}`);
    for (const t of r.trechos) ff(['-i', `${x}/mestre-${t.id}.mp4`, '-frames:v', '1', `${x}/mestre-${t.id}.png`]);
    const p = pedidoTroca(r, f, x, (a) => sha(readFileSync(a))), saida = `${x}/pedido-${r.trechos.map((t) => t.id).join('-')}.json`;
    conferirPedido(p); writeFileSync(saida, JSON.stringify(p, null, 1)); console.log(saida);
  } else if (cmd === 'trocar' && x && y) await trocar(r, x, y);
  else if (cmd === 'montar' && x && y) montar(r, x, y);
  else if (cmd === 'entregar' && x && y && z) console.log(entregar(r, x, y, z).join('\n'));
  else if (cmd === 'conferir' && x) {
    const p = conferirContraMestre(r, x);
    console.log(p.length ? `NÃO ENTREGAR:\n${p.map((l) => `- ${l}`).join('\n')}` : 'igual ao modelo aprovado, fora a pessoa');
    if (p.length) process.exitCode = 2;
  } else throw new Error('comando ou parâmetro faltando');
}
