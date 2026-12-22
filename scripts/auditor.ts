// Auditor integral: prepara o pacote do revisor (com os rostos à vista, medidos no PC), recebe as respostas e dá o laudo que trava o vídeo.
//
//   node scripts/auditor.ts cliente1 <quadros.json> <origem.json> <pedido.json>   converte um quadros.json em pedido de auditoria
//   node scripts/auditor.ts preparar <pedido.json> <pasta>               mede rostos, monta pares e emendas, escreve as perguntas
//   node scripts/auditor.ts laudo <pedido.json> <pasta> [baixas.json]    lê <pasta>/respostas/*.json e grava laudo.json e laudo.md
//   node scripts/auditor.ts porta <pedido.json> <pasta>                  sai com 0 se o vídeo está liberado, 2 se está travado
//
// A pasta fica em cenas/, fora do Git. O revisor recebe SÓ <pasta>/revisor: lá não há histórico nem conferência anterior. Rosto só vai coberto com "cobrirRostos" no pedido.
// Respostas: roteiro*.json, quadros*.json e movimento*.json (mais de uma rodada por parte é somada).
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { alvos, AuditoriaPendente, conferirPedido, deQuadrosJson, emendas, exigirAuditoria, fazerLaudo, lerResposta, PARTES, pares, sha, textoLaudo, type Baixa, type Medida, type Par, type PedidoAuditoria, type Resposta } from '../src/auditor.ts';
import { AUDITAR_ROTEIRO, avisoRosto, COMPARAR_MOVIMENTO, COMPARAR_QUADROS, textoPedido, VER_MOVIMENTO, VER_QUADROS } from '../src/auditor-perguntas.ts';
import { exigirSemRevisao, lerAvaliacoes, lerLicoes, perguntasLicoes } from '../src/licoes.ts';

const ler = <T>(arq: string) => JSON.parse(readFileSync(arq, 'utf8').replace(/^\uFEFF/, '')) as T;
const gravar = (arq: string, v: unknown) => writeFileSync(arq, typeof v === 'string' ? v : JSON.stringify(v, null, 1));
interface Coberto { ok: boolean; motivo: string | null; aviso: string | null; altura: number; caixas: number[][] }

function cobrir(p: PedidoAuditoria, dir: string): Medida[] {
  if (!p.quadros.length) return []; // cena por referências: não há quadro a cobrir
  const lista = join(dir, 'lista-rostos.json');
  gravar(lista, p.quadros.map((q) => ({ entrada: q.arquivo, saida: join(dir, 'cobertos', `${q.id}.jpg`), pessoas: q.aprovado ? 0 : q.pessoas.length, ficticias: q.ficticias ?? 0, ...(q.caixas ? { caixas: q.caixas } : {}) })));
  const linhas = execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 'scripts/cobrir-rostos.ps1', '-Lista', lista], { encoding: 'utf8' }).trim().split(/\r?\n/).map((l) => JSON.parse(l) as Coberto);
  if (linhas.length !== p.quadros.length) throw new Error('o programa que cobre rostos não respondeu por todos os quadros');
  const de = (i: number) => p.quadros[i]!.id, ruins = linhas.flatMap((l, i) => (l.ok ? [] : [`${de(i)}: ${l.motivo}`]));
  if (ruins.length) throw new Error(`rosto sem medir, o pacote não sai. ${ruins.join('; ')}. Marque "caixas" no quadro, à mão, e rode de novo`);
  linhas.forEach((l, i) => l.aviso && console.log(`aviso ${de(i)}: ${l.aviso}`));
  return linhas.map((l, i) => ({ quadro: de(i), alturaImagem: l.altura, caixas: l.caixas, aviso: l.aviso }));
}
const nomeDe = (x: Par) => `${x.alvo.replace(/[^\w]+/g, '-')}.jpg`;
function ladoALado(dir: string, x: Par, saida: string) {
  const um = (i: number) => `[${i}]scale=-2:1120,pad=iw+8:ih:4:0:white,setsar=1[v${i}]`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', join(dir, 'cobertos', `${x.de}.jpg`), '-i', join(dir, 'cobertos', `${x.ate}.jpg`), '-filter_complex', `${um(0)};${um(1)};[v0][v1]hstack`, '-frames:v', '1', '-q:v', '3', saida]);
}

function preparar(arq: string, dir: string) {
  const p = ler<PedidoAuditoria>(arq), rev = join(dir, 'revisor');
  conferirPedido(p); exigirSemRevisao(lerAvaliacoes());
  const licoes = lerLicoes();
  for (const x of ['cobertos', 'revisor', 'respostas', 'laudo.json', 'laudo.md']) rmSync(join(dir, x), { recursive: true, force: true });
  for (const x of ['cobertos', 'respostas', 'revisor/roteiro', 'revisor/quadros/imagens', 'revisor/movimento/pares', 'revisor/movimento/emendas']) mkdirSync(join(dir, x), { recursive: true });
  const imagens = Object.fromEntries(p.quadros.map((q) => [q.id, sha(readFileSync(q.arquivo))])), a = alvos(p), ps = pares(p), es = emendas(p);
  gravar(join(dir, 'medidas.json'), cobrir(p, dir));
  gravar(join(dir, 'imagens.json'), imagens);
  // As cópias cobertas servem para medir o rosto; o revisor recebe as originais
  if (!p.cobrirRostos) for (const q of p.quadros) execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', q.arquivo, '-frames:v', '1', '-q:v', '2', join(dir, 'cobertos', `${q.id}.jpg`)]);
  for (const q of p.quadros) copyFileSync(join(dir, 'cobertos', `${q.id}.jpg`), join(rev, 'quadros/imagens', `${q.id}.jpg`));
  for (const [pasta, lista] of [['pares', ps], ['emendas', es]] as const) for (const x of lista) ladoALado(dir, x, join(rev, 'movimento', pasta, nomeDe(x)));
  for (const parte of PARTES) gravar(join(rev, parte, 'pedido.md'), textoPedido(p));
  gravar(join(rev, 'roteiro/1-auditar.md'), `${AUDITAR_ROTEIRO}\n\n${perguntasLicoes(licoes, 'roteiro')}\n\nAlvos a descrever: ${a.roteiro.join(', ')}\n`);
  gravar(join(rev, 'quadros/1-ver.md'), `${avisoRosto(VER_QUADROS, p)}\n\nImagens, em imagens/: ${a.quadros.map((x) => `${x}.jpg`).join(', ')}. Alvo = nome sem .jpg.\n`);
  gravar(join(rev, 'quadros/2-comparar.md'), `${COMPARAR_QUADROS}\n\n${perguntasLicoes(licoes, 'quadros')}\n`);
  gravar(join(rev, 'movimento/1-ver.md'), `${avisoRosto(VER_MOVIMENTO, p)}\n\nImagens e o alvo de cada uma:\n${[...ps.map((x) => `- pares/${nomeDe(x)} = "${x.alvo}"`), ...es.map((x) => `- emendas/${nomeDe(x)} = "${x.alvo}"`)].join('\n')}\n`);
  gravar(join(rev, 'movimento/2-comparar.md'), `${COMPARAR_MOVIMENTO}\n\n${perguntasLicoes(licoes, 'movimento')}\n`);
  console.log(`${p.quadros.length} quadros, ${ps.length} pares e ${es.length} emendas em ${rev}.\n${p.cobrirRostos ? `Antes de enviar, uma pessoa olha ${join(dir, 'cobertos')}: nenhum rosto à mostra.` : 'Rostos à vista para o revisor.'}`);
}

function laudo(arq: string, dir: string, arqBaixas?: string) {
  const p = ler<PedidoAuditoria>(arq), licoes = lerLicoes();
  const respostas = readdirSync(join(dir, 'respostas')).filter((x) => x.endsWith('.json')).sort().map((f): Resposta => {
    const parte = PARTES.find((x) => f.startsWith(x));
    if (!parte) throw new Error(`${f}: o nome tem de começar por ${PARTES.join(', ')}`);
    return lerResposta(ler(join(dir, 'respostas', f)), parte, p, licoes);
  });
  const l = fazerLaudo({ pedido: p, imagens: ler(join(dir, 'imagens.json')), respostas, medidas: ler(join(dir, 'medidas.json')), baixas: arqBaixas ? ler<Baixa[]>(arqBaixas) : [], licoes, agora: new Date().toISOString() });
  gravar(join(dir, 'laudo.json'), l); gravar(join(dir, 'laudo.md'), textoLaudo(l));
  console.log(textoLaudo(l).split('\n').slice(0, 8).join('\n'));
}

const [cmd, a, b, c] = process.argv.slice(2);
if (cmd === 'preparar' && a && b) preparar(a, b);
else if (cmd === 'cliente1' && a && b && c) gravar(c, deQuadrosJson(ler(a), ler(b)));
else if (cmd === 'laudo' && a && b) laudo(a, b, c);
else if (cmd === 'porta' && a && b) {
  try { exigirAuditoria(a, join(b, 'laudo.json'), { imagens: [] }); console.log('liberado'); }
  catch (e) { if (!(e instanceof AuditoriaPendente)) throw e; console.log(`travado: ${e.message}`); process.exitCode = 2; }
} else { console.error('uso: auditor.ts cliente1|preparar|laudo|porta (ver o começo do arquivo)'); process.exitCode = 1; }
