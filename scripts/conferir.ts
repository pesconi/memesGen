// Entrega A6: confere clipes com o Qwen3-VL 4B local e grava um JSON por clipe em cenas/conferencia/.
// Trava de placa entre sessões, porteiro antes de cada clipe e modelos descarregados ao soltar.
//
//   node scripts/conferir.ts [--objeto "the gold bow on the gift box"] [--rosto-boca] [--qps 8] <clipe.mp4> [...]
// Confere texto na imagem, mãos e, com --objeto, um objeto. Rosto e boca NÃO são conferidos (precisam de outro
// revisor); --rosto-boca faz as perguntas só para registro, sem entrar no veredito.
//
//   node scripts/conferir.ts --rejulgar <resultado.json> [...]       (refaz o veredito das respostas gravadas, sem GPU)
//
// Sai com 0 se todos foram aprovados, 2 se algum foi reprovado, 1 em erro.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { HttpComfy } from '../src/comfy.ts';
import { julgar, lerCaixa, PERGUNTA_CAIXA, pedidosDe, perguntar, type Caixa, type Criterio, type Item, type Resposta } from '../src/conferencia.ts';
import { comTrava } from './trava-gpu.ts';

const comfy = new HttpComfy();
const SAIDA = 'cenas/conferencia';
const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));
const ffmpeg = (args: string[]) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args]);

/** Motivo para não usar a placa, ou null. Banco desligado não basta: nenhum processo pode citar youtubeGen. */
function youtubeGenOcupado(): string | null {
  const t = execFileSync('node', ['--disable-warning=ExperimentalWarning', 'scripts/porteiro-vigia.ts', '--uma-vez'], { encoding: 'utf8', timeout: 30_000 });
  if (!/youtubeGen livre/.test(t) && !/ECONNREFUSED/.test(t)) return t.trim();
  const n = execFileSync('powershell', ['-NoProfile', '-Command', "@(Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -ne $PID -and $_.CommandLine -match 'youtube' + 'Gen' }).Count"], { encoding: 'utf8' }).trim();
  return n === '0' ? null : `${n} processo(s) com youtubeGen na linha de comando`;
}
function porteiro(): void {
  const yt = youtubeGenOcupado();
  if (yt) throw new Error(`porteiro (youtubeGen): ${yt}`);
  try { execFileSync('powershell', ['-NoProfile', '-File', 'scripts/porteiro.ps1'], { encoding: 'utf8' }); }
  catch (e) { throw new Error(`porteiro: ${(e as { stdout?: string }).stdout ?? e}`); }
}

async function enviarImagem(caminho: string): Promise<string> {
  const fd = new FormData();
  fd.append('image', new Blob([readFileSync(caminho)], { type: 'image/png' }), basename(caminho));
  fd.append('subfolder', 'conferencia');
  fd.append('overwrite', 'true');
  const r = await fetch(new URL('/upload/image', comfy.base), { method: 'POST', body: fd });
  if (!r.ok) throw new Error(`upload ${caminho}: ${r.status}`);
  const j = (await r.json()) as { name: string; subfolder: string };
  return `${j.subfolder}/${j.name}`;
}

/** Caixa do rosto (0..1000) para recorte quadrado em pixels, com folga para a cabeça se mexer. */
function quadrado([x1, y1, x2, y2]: Caixa, w: number, h: number, folga: number) {
  const lado = Math.round(Math.min(w, h, Math.max((x2 - x1) * w, (y2 - y1) * h) / 1000 * folga));
  const preso = (v: number, max: number) => Math.round(Math.max(0, Math.min(max - lado, v)));
  return { lado, x: preso((x1 + x2) * w / 2000 - lado / 2, w), y: preso((y1 + y2) * h / 2000 - lado / 2, h) };
}

const acompanhar = (() => {
  let ultimo = 0;
  return async () => {
    const livre = await comfy.estado().then((e) => e.ramLivreGB, () => null);
    if (livre !== null && livre < 0.8) throw new Error(`RAM livre ${livre.toFixed(1)} GB`);
    if (Date.now() - ultimo > 30_000) {
      ultimo = Date.now();
      const yt = youtubeGenOcupado();
      if (yt) throw new Error(`cedeu o PC: ${yt}`);
    }
  };
})();

async function conferir(clipe: string, qps: number, rostoEBoca: boolean, objeto?: string) {
  const nome = basename(clipe).replace(/\.\w+$/, '');
  const pasta = resolve(SAIDA, 'quadros', nome);
  rmSync(pasta, { recursive: true, force: true });
  mkdirSync(pasta, { recursive: true });
  const origem = resolve(clipe);
  const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', origem], { encoding: 'utf8' }).trim().split(',').map(Number) as [number, number];
  ffmpeg(['-i', origem, '-vf', `fps=${qps}`, join(pasta, 'q_%03d.png')]);
  const quadros = readdirSync(pasta).filter((f) => f.startsWith('q_')).sort();
  const inicio = Date.now();
  porteiro();
  try {
    const enviar = async (rotulo: string, filtro: string, de: string) => {
      const destino = join(pasta, `${nome}_${rotulo}.png`);
      ffmpeg(['-i', de, '-vf', filtro, '-frames:v', '1', destino]);
      return enviarImagem(destino);
    };
    const inteiro = (i: number) => enviar(`inteiro_${i}`, 'null', join(pasta, quadros[i]!));
    const primeiro = await inteiro(0);
    const itens: Item[] = [];
    let caixa: Caixa | null = null;
    if (rostoEBoca) {
      const texto = (await perguntar(comfy, [{ id: 'caixa', prompt: PERGUNTA_CAIXA, imagens: [primeiro], maximo: 64 }], { acompanhar })).get('caixa')!;
      caixa = lerCaixa(texto);
      if (!caixa) throw new Error(`não achei o rosto no quadro inicial: ${texto.slice(0, 200)}`);
      const r = quadrado(caixa, w, h, 1.35);
      // Boca: recorte justo, centro a 76% da altura do rosto e lado de 65% da largura, para os dentes ocuparem pixels.
      const [x1, y1, x2, y2] = caixa;
      const cy = y1 + (y2 - y1) * 0.76;
      const meiaBoca = (x2 - x1) * w * 0.65 / 2 / h;
      const boca = quadrado([x1 + (x2 - x1) * 0.175, cy - meiaBoca, x2 - (x2 - x1) * 0.175, cy + meiaBoca], w, h, 1);
      const corte = (c: { lado: number; x: number; y: number }, lado: number) => `crop=${c.lado}:${c.lado}:${c.x}:${c.y},scale=${lado}:${lado}:flags=lanczos`;
      const refRosto = await enviar('rosto_ref', corte(r, 448), join(pasta, quadros[0]!));

      // Mosaicos de 4x2 quadros seguidos; a sobra vira painéis em branco no último.
      for (const [criterio, c] of [['rosto', r], ['boca', boca]] as const) {
        ffmpeg(['-i', origem, '-vf', `fps=${qps},${corte(c, 280)},tile=4x2:color=white`, '-fps_mode', 'passthrough', join(pasta, `${nome}_${criterio}_%02d.png`)]);
        const mosaicos = readdirSync(pasta).filter((f) => new RegExp(`_${criterio}_\\d+\\.png$`).test(f)).sort();
        for (const [i, m] of mosaicos.entries()) {
          const imagem = await enviarImagem(join(pasta, m));
          itens.push({ id: `${criterio}_${i}`, criterio, quadro: i, imagens: criterio === 'rosto' ? [refRosto, imagem] : [imagem] });
        }
      }
    }
    for (let i = 0; i < 4; i++) {
      const imagem = await inteiro(Math.round((i + 0.5) * quadros.length / 4 - 0.5));
      itens.push({ id: `legenda_${i}`, criterio: 'legenda', quadro: i, imagens: [imagem] });
      itens.push({ id: `maos_${i}`, criterio: 'maos', quadro: i, imagens: [imagem] });
      if (objeto) itens.push({ id: `objeto_${i}`, criterio: 'objeto', quadro: i, imagens: [primeiro, imagem], objeto });
    }
    const textos = await perguntar(comfy, pedidosDe(itens), { acompanhar });
    const respostas: Resposta[] = itens.map((i) => ({ criterio: i.criterio, quadro: i.quadro, texto: textos.get(i.id)! }));
    return { clipe, qps, quadros: quadros.length, caixa, objeto, segundos: Math.round((Date.now() - inicio) / 1000), ...julgar(respostas), respostas };
  } finally {
    await comfy.liberar().catch(() => {});
    await dormir(4000);
  }
}

const resumo = (r: { clipe: string; aprovado: boolean; defeitos: Criterio[]; achados: { criterio: Criterio; quadros: number[]; seguidos: number }[]; semResposta: number; segundos?: number }) =>
  JSON.stringify({ clipe: r.clipe, aprovado: r.aprovado, defeitos: r.defeitos, precisaOutroRevisor: ['rosto', 'boca'], ruins: Object.fromEntries(r.achados.map((a) => [a.criterio, `${a.quadros.length} (${a.seguidos} seg.)`])), semResposta: r.semResposta, segundos: r.segundos });

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  let qps = 8;
  let objeto: string | undefined;
  let rejulgar = false;
  let rostoEBoca = false;
  const arquivos: string[] = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--qps') qps = Number(args[++i]);
    else if (args[i] === '--objeto') objeto = args[++i];
    else if (args[i] === '--rejulgar') rejulgar = true;
    else if (args[i] === '--rosto-boca') rostoEBoca = true;
    else arquivos.push(args[i]!);
  }
  if (!arquivos.length || !(qps > 0)) throw new Error('uso: node scripts/conferir.ts [--objeto "..."] [--qps 8] <clipe.mp4> [...]');
  let reprovados = 0;
  if (rejulgar) {
    for (const a of arquivos) {
      const g = JSON.parse(readFileSync(a, 'utf8'));
      const r = { ...g, ...julgar(g.respostas) };
      console.log(resumo(r));
      if (!r.aprovado) reprovados++;
    }
  } else {
    mkdirSync(SAIDA, { recursive: true });
    for (const clipe of arquivos) {
      for (let tentativa = 1; ; tentativa++) {
        try {
          const r = await comTrava('A6', () => conferir(clipe, qps, rostoEBoca, objeto));
          writeFileSync(join(SAIDA, `${basename(clipe).replace(/\.\w+$/, '')}.json`), JSON.stringify(r, null, 1));
          console.log(resumo(r));
          if (!r.aprovado) reprovados++;
          break;
        } catch (e) {
          if (tentativa >= 30 || !(e instanceof Error) || !e.message.startsWith('porteiro')) throw e;
          console.log(`${e.message.slice(0, 200)}; nova tentativa em 1 min`);
          await dormir(60_000);
        }
      }
      await dormir(6000); // dá a vez à outra sessão
    }
  }
  process.exitCode = reprovados ? 2 : 0;
}

main().catch((e) => { console.error(String(e instanceof Error ? e.message : e)); process.exit(1); });
