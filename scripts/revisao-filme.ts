// Revisão do vídeo pronto por quem não o fez, antes de ele chegar a alguém.
//
//   node scripts/revisao-filme.ts preparar <filme.json> <pasta>              folhas com tempo, trechos bruscos e cortes, de rosto coberto
//   node scripts/revisao-filme.ts laudo <filme.json> <pasta> [baixas.json]   lê <pasta>/respostas/filme*.json e grava laudo-filme.json
//   node scripts/revisao-filme.ts porta <filme.json> <pasta>                 sai com 0 se pode mostrar, 2 se está travado
//
// O revisor recebe SÓ <pasta>/revisor. Antes de enviar, alguém olha as folhas: nenhum rosto à mostra.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { sha, type Baixa } from '../src/auditor.ts';
import { lerLicoes } from '../src/licoes.ts';
import { cabecasEm, conferirFilme, cortesFilme, exigirRevisao, instantes, instrucoesFilme, laudoFilme, textoSom, type PedidoFilme, type PlanoFilme } from '../src/revisao-filme.ts';

const ler = <T>(arq: string) => JSON.parse(readFileSync(arq, 'utf8').replace(/^\uFEFF/, '')) as T;
const ff = (a: string[], bin = 'ffmpeg') => execFileSync(bin, bin === 'ffmpeg' ? ['-y', '-v', 'error', ...a] : a, { maxBuffer: 1 << 30, stdio: ['ignore', 'pipe', 'pipe'] });

function preparar(arq: string, dir: string) {
  const p = ler<PedidoFilme>(arq), rev = join(dir, 'revisor'), tmp = join(dir, 'quadros-cobertos');
  conferirFilme(p);
  for (const x of [rev, tmp, join(dir, 'respostas'), join(dir, 'laudo-filme.json')]) rmSync(x, { recursive: true, force: true });
  for (const x of [tmp, join(dir, 'respostas'), ...['planos', 'bruscos', 'cortes'].map((y) => join(rev, y))]) mkdirSync(x, { recursive: true });
  const feito = new Set<number>();
  const quadro = (x: PlanoFilme, n: number) => {
    const s = join(tmp, `${n}.jpg`);
    if (feito.has(n)) return s;
    const caixas = p.rostoLiberado ? [] : cabecasEm(x, n / p.fps, p.fps).map(([a, b, w, h]) => `drawbox=x=${Math.max(0, a!)}:y=${Math.max(0, b!)}:w=${w}:h=${h}:color=gray:t=fill`);
    const letra = `drawtext=font=Arial:text='${(n / p.fps).toFixed(2)} s':x=8:y=8:fontsize=${Math.round(p.altura / 28)}:fontcolor=white:box=1:boxcolor=black@0.7`;
    ff([/* meio quadro antes: o corte cai no quadro n, e não no seguinte, que teria outra cabeça */ '-ss', String(Math.max(0, (n - 0.5) / p.fps)), '-i', p.arquivo, '-frames:v', '1', '-vf', [...caixas, letra, 'scale=-2:900'].join(','), '-q:v', '3', s]);
    feito.add(n); return s;
  };
  const folha = (x: PlanoFilme, ns: number[], col: number, saida: string) => {
    const fs = ns.map((n) => quadro(x, n)), lin = Math.ceil(fs.length / col), e = fs.flatMap((f) => ['-i', f]);
    const pos = fs.map((_, i) => `${i % col ? Array(i % col).fill('w0').join('+') : 0}_${i < col ? 0 : Array(Math.floor(i / col)).fill('h0').join('+')}`).join('|');
    const red = fs.map((_, i) => `[${i}]scale=-2:${lin > 1 ? 620 : 900}[v${i}]`).join(';');
    ff([...e, '-filter_complex', fs.length > 1 ? `${red};${fs.map((_, i) => `[v${i}]`).join('')}xstack=inputs=${fs.length}:layout=${pos}:fill=black` : red.replace('[v0]', ''), '-frames:v', '1', '-q:v', '3', saida]);
  };
  // Quanto a imagem muda de um quadro ao outro, para achar o trecho brusco de cada plano
  const L = 64, A = 114, bruto = ff(['-i', p.arquivo, '-vf', `scale=${L}:${A},format=gray`, '-f', 'rawvideo', '-']), muda = (n: number) => { let s = 0; for (let i = 0; i < L * A; i++) s += Math.abs(bruto[n * L * A + i]! - bruto[(n - 1) * L * A + i]!); return s; };
  for (const x of p.planos) {
    folha(x, instantes(x, p.fps), 6, join(rev, 'planos', `${x.id}.jpg`));
    const a = Math.round(x.de * p.fps), b = Math.min(Math.round(x.ate * p.fps), bruto.length / (L * A)) - 1, pico = Array.from({ length: b - a }, (_, i) => a + 1 + i).reduce((m, n) => (muda(n) > muda(m) ? n : m), a + 1), ini = Math.max(a, Math.min(pico - 3, b - 11));
    folha(x, Array.from({ length: Math.min(12, b - ini + 1) }, (_, i) => ini + i), 6, join(rev, 'bruscos', `${x.id}.jpg`));
  }
  for (const c of cortesFilme(p)) {
    const n = Math.round(c.ate.de * p.fps), s = join(rev, 'cortes', `${c.alvo.replace('|', '-')}.jpg`);
    ff(['-i', quadro(c.de, n - 1), '-i', quadro(c.ate, n), '-filter_complex', 'hstack', '-frames:v', '1', '-q:v', '3', s]);
  }
  if (p.rostoLiberado) {
    // Rosto no meio do tempo em que está na tela, ampliado: é onde olhos, dentes, pele e machucados se comparam
    const rs = p.planos.flatMap((x) => { const m = x.cabecas?.[0], t = m ? (m[0]![0]! + m.at(-1)![0]!) / 2 : x.de, c = cabecasEm(x, t, p.fps, 0.25)[0]; return c ? [{ t, c }] : []; });
    if (rs.length) ff([...rs.flatMap((r) => ['-ss', String(r.t), '-i', p.arquivo]), '-filter_complex', `${rs.map(({ c: [x, y, w, h] }, i) => { const a = Math.max(0, x!), b = Math.max(0, y!); return `[${i}]crop=${Math.min(w!, p.largura - a)}:${Math.min(h!, p.altura - b)}:${a}:${b},scale=-2:700,setsar=1[v${i}]`; }).join(';')};${rs.map((_, i) => `[v${i}]`).join('')}${rs.length > 1 ? `hstack=${rs.length}` : 'null'}`, '-frames:v', '1', '-q:v', '2', join(rev, 'rostos.jpg')]);
  }
  const pcm = ff(['-i', p.arquivo, '-ac', '1', '-ar', '8000', '-f', 's16le', '-']), bloco = 2000, niveis = Array.from({ length: Math.floor(pcm.length / 2 / bloco) }, (_, i) => { let s = 0; for (let k = 0; k < bloco; k++) s += (pcm.readInt16LE((i * bloco + k) * 2) / 32768) ** 2; return 10 * Math.log10(s / bloco + 1e-9); });
  writeFileSync(join(rev, 'som.md'), textoSom(niveis, p));
  writeFileSync(join(rev, 'instrucoes.md'), instrucoesFilme(p, lerLicoes()));
  writeFileSync(join(dir, 'arquivo.sha'), sha(readFileSync(p.arquivo)));
  console.log(`${p.planos.length} planos e ${cortesFilme(p).length} cortes em ${rev}. Antes de enviar, ${p.rostoLiberado ? `confira a autorização: ${p.rostoLiberado}` : 'olhe as folhas: nenhum rosto à mostra'}.`);
}

const [cmd, a, b, c] = process.argv.slice(2);
if (cmd === 'preparar' && a && b) preparar(a, b);
else if (cmd === 'laudo' && a && b) {
  const respostas = readdirSync(join(b, 'respostas')).filter((f) => /^filme.*\.json$/.test(f)).sort().map((f) => ler<unknown>(join(b, 'respostas', f)));
  const l = laudoFilme({ pedido: ler(a), arquivoSha: readFileSync(join(b, 'arquivo.sha'), 'utf8'), respostas, licoes: lerLicoes(), baixas: c ? ler<Baixa[]>(c) : [], agora: new Date().toISOString() });
  writeFileSync(join(b, 'laudo-filme.json'), JSON.stringify(l, null, 1));
  console.log(l.liberado ? 'LIBERADO para mostrar' : `TRAVADO: ${l.motivo}`);
  for (const x of l.achados) console.log(`- [${x.gravidade}${x.baixa ? ', aceito' : ''}] ${x.id}: ${x.vejo}`);
} else if (cmd === 'porta' && a && b) {
  try { exigirRevisao(ler<PedidoFilme>(a).arquivo, join(b, 'laudo-filme.json')); console.log('pode mostrar'); } catch (e) { console.log(`travado: ${(e as Error).message}`); process.exitCode = 2; }
} else { console.error('uso: revisao-filme.ts preparar|laudo|porta (ver o começo do arquivo)'); process.exitCode = 1; }
