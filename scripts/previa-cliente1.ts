// Cliente 1: folha do storyboard e prévia animada com a música, só no PC e sem gasto. Serve para o dono sentir a ordem e o ritmo;
// o movimento não aparece: cada plano passa do primeiro para o último quadro.
//   node scripts/previa-cliente1.ts [pasta]     (padrão cenas/cliente1; saída em <pasta>/para-ver)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { Clipe, Plano } from './cliente1.ts';

const FPS = 30;
const [W, H] = [720, 1280];
const MUSICA = 'cenas/venda1/musica/funk_s9102.flac';
const ffmpeg = (...a: string[]) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);

/** Quadros de cada plano a partir do começo do filme, para o corte cair na batida sem erro acumulado. */
export const quadrosDoPlano = (c: Pick<Clipe, 'de' | 'ate'>) => Math.round(c.ate * FPS) - Math.round(c.de * FPS);

if (import.meta.main) {
  const base = process.argv[2] ?? 'cenas/cliente1';
  const { clipes } = JSON.parse(readFileSync('projetos/cliente1-danca/quadros.json', 'utf8')) as Plano;
  const tmp = `${base}/para-ver/tmp-previa`;
  mkdirSync(tmp, { recursive: true });
  const caminho = (id: string) => `${base}/${id.includes('/') ? id : `quadros/${id.toLowerCase()}.png`}`;
  const terraco = caminho('cenario/terraco.png');
  const encher = `scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W}:${H}`;
  /** Imagem 720x1280 do começo ou do fim do plano; o plano dos seis junta as duas metades sobre o mesmo terraço. */
  const ponta = (c: Clipe, qual: 'primeiro' | 'ultimo'): string => {
    const saida = `${tmp}/${c.id}-${qual}.png`;
    if (c.metades) {
      const [e, d] = c.metades.map((m) => caminho(m[qual]!));
      ffmpeg('-i', terraco, '-i', e!, '-i', d!, '-filter_complex',
        `[0]${encher},gblur=20[f];[1]scale=${W / 2}:-2[e];[2]scale=${W / 2}:-2[d];[e][d]hstack[g];[f][g]overlay=0:(H-h)/2`, '-frames:v', '1', saida);
    } else ffmpeg('-i', c[qual] ?? c.primeiro ? caminho((c[qual] ?? c.primeiro)!) : terraco, '-vf', encher, '-frames:v', '1', saida);
    return saida;
  };
  const faltam = clipes.flatMap((c) => (c.metades ?? [c]).flatMap((m) => [m.primeiro, m.ultimo])).filter((x) => x && !existsSync(caminho(x)));
  if (faltam.length) throw new Error(`faltam imagens: ${faltam.join(', ')}`);

  const partes: string[] = [];
  const linhas: string[] = [];
  clipes.forEach((c, i) => {
    const [a, b] = [ponta(c, 'primeiro'), ponta(c, 'ultimo')];
    const n = quadrosDoPlano(c);
    const dur = n / FPS;
    // Clarão dourado nas saídas de A, B e C, como no roteiro
    const clarao = c.saida.startsWith('clarão') ? `,fade=t=out:st=${(dur - 0.35).toFixed(3)}:d=0.33:color=0xFFE3A0` : '';
    const arq = `${tmp}/${c.id}.mp4`;
    ffmpeg('-loop', '1', '-framerate', String(FPS), '-t', String(dur + 1), '-i', a, '-loop', '1', '-framerate', String(FPS), '-t', String(dur + 1), '-i', b,
      '-filter_complex', `[0][1]xfade=transition=fade:duration=0.5:offset=${(dur / 2 - 0.25).toFixed(3)},format=yuv420p${clarao}`, '-frames:v', String(n), '-c:v', 'libx264', '-crf', '18', arq);
    partes.push(`file '${c.id}.mp4'`);
    const texto = `${tmp}/${c.id}.txt`;
    const seg = (x: number) => x.toFixed(1).replace('.', ',');
    const palavras = c.acao.split(' ');
    const corte: string[] = [''];
    for (const p of palavras) { if (corte.at(-1)!.length + p.length > 46) corte.push(''); corte[corte.length - 1] += `${p} `; }
    writeFileSync(texto, [`${i + 1}.  ${seg(c.de)} a ${seg(c.ate)} s`, ...corte.map((x) => x.trim())].join('\n'));
    const linha = `${tmp}/linha-${c.id}.png`;
    ffmpeg('-i', a, '-i', b, '-filter_complex',
      `[0]scale=530:-2[a];[1]scale=530:-2[b];[a][b]hstack,pad=1080:ih+190:(ow-iw)/2:170:color=white,drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':textfile='${texto.replace(':', '\\:')}':expansion=none:fontsize=38:line_spacing=8:fontcolor=black:x=14:y=16`, '-frames:v', '1', linha);
    linhas.push(linha);
  });
  writeFileSync(`${tmp}/lista.txt`, partes.join('\n'));
  const total = clipes.at(-1)!.ate;
  ffmpeg('-f', 'concat', '-safe', '0', '-i', `${tmp}/lista.txt`, '-i', MUSICA, '-map', '0:v', '-map', '1:a', '-t', String(total), '-af', `afade=t=out:st=${total - 0.4}:d=0.4`,
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', `${base}/para-ver/previa.mp4`);
  [0, 4].forEach((de, k) => ffmpeg(...linhas.slice(de, de + 4).flatMap((x) => ['-i', x]), '-filter_complex', 'vstack=inputs=4', '-frames:v', '1', '-q:v', '3', `${base}/para-ver/storyboard-${k + 1}.jpg`));
  rmSync(tmp, { recursive: true });
  console.log(`${base}/para-ver: previa.mp4, storyboard-1.jpg, storyboard-2.jpg`);
}
