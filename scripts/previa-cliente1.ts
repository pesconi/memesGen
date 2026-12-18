// Cliente 1: folha do storyboard e prévia animada com a música, só no PC e sem gasto. Serve para o dono sentir a ordem e o ritmo;
// o movimento não aparece: cada corte é um quadro parado com aproximação leve.
//   node scripts/previa-cliente1.ts [pasta]     (padrão cenas/cliente1; saída em <pasta>/para-ver)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { lerPlano, segundo, type Corte, type Plano } from './cliente1.ts';

const FPS = 30;
const [W, H] = [720, 1280];
const MUSICA = 'cenas/venda1/musica/funk_s9102.flac';
const ffmpeg = (...a: string[]) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);

/** Quadros de cada corte a partir do começo do filme, para o corte cair na batida sem erro acumulado. */
export const quadrosDoCorte = (p: Plano, c: Pick<Corte, 'de' | 'ate'>) => Math.round(segundo(p, c.ate) * FPS) - Math.round(segundo(p, c.de) * FPS);

if (import.meta.main) {
  const base = process.argv[2] ?? 'cenas/cliente1';
  const p = lerPlano();
  const tmp = `${base}/para-ver/tmp-previa`;
  mkdirSync(tmp, { recursive: true });
  const quadro = (id: string) => `${base}/quadros-v2/${id.toLowerCase()}.png`;
  const faltam = p.quadros.filter((x) => !existsSync(quadro(x.id))).map((x) => x.id);
  if (faltam.length) throw new Error(`faltam quadros: ${faltam.join(', ')}`);
  const encher = `scale=${W * 2}:${H * 2}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W * 2}:${H * 2}`;
  const imagem = (c: Corte): string => {
    const saida = `${tmp}/${c.fonte}.png`, clipe = p.clipes.find((x) => x.id === c.fonte);
    if (existsSync(saida)) return saida;
    if (c.fonte === 'J') {
      const [e, d] = ['H2e', 'H2d'].map(quadro);
      ffmpeg('-i', `${base}/cenario/noite-centro.png`, '-i', e!, '-i', d!, '-filter_complex',
        `[0]${encher},gblur=30[f];[1]scale=${W}:-2[e];[2]scale=${W}:-2[d];[e][d]hstack[g];[f][g]overlay=0:(H-h)/2`, '-frames:v', '1', saida);
    } else ffmpeg('-i', clipe?.noPC && !clipe.primeiro ? `${base}/cenario/${c.fonte === 'A' ? 'noite-centro' : 'centro'}.png` : quadro(clipe?.primeiro ?? c.fonte), '-vf', `${encher}${c.fonte === 'S' ? ',eq=brightness=-0.45' : c.fonte === 'O' ? ',eq=brightness=-0.15' : ''}`, '-frames:v', '1', saida);
    return saida;
  };
  // Recorte de cada tamanho: [ampliação, centro x, centro y]; o detalhe procura o emblema (parede), as botas (E1) ou a mão (G1)
  const recorte = (c: Corte): [number, number, number] => {
    if (c.tamanho === 'detalhe') return c.fonte === 'E1' ? [2, 0.3, 0.85] : c.fonte === 'G1' ? [2.2, 0.3, 0.35] : [2, 0.5, 0.82];
    if (c.foco) { const dupla = p.quadros.find((x) => x.id === p.clipes.find((y) => y.id === c.fonte)!.primeiro)!.pessoas; return [1.5, dupla.indexOf(c.foco) ? 0.67 : 0.33, c.fonte === 'E' ? 0.6 : 0.35]; }
    return c.fonte === 'O' ? [1.6, 0.5, 0.3] : [1, 0.5, 0.5];
  };
  const partes = p.cortes.map((c, i) => {
    const n = quadrosDoCorte(p, c), [z, x, y] = recorte(c), arq = `c${i}.mp4`;
    const zoom = `${z}+0.06*on/${n}`;
    ffmpeg('-i', imagem(c), '-vf', `zoompan=z='${zoom}':x='clip(iw*${x}-iw/zoom/2,0,iw-iw/zoom)':y='clip(ih*${y}-ih/zoom/2,0,ih-ih/zoom)':d=${n}:s=${W}x${H}:fps=${FPS},format=yuv420p`, '-frames:v', String(n), '-c:v', 'libx264', '-crf', '18', `${tmp}/${arq}`);
    return `file '${arq}'`;
  });
  writeFileSync(`${tmp}/lista.txt`, partes.join('\n'));
  ffmpeg('-f', 'concat', '-safe', '0', '-i', `${tmp}/lista.txt`, '-i', MUSICA, '-map', '0:v', '-map', '1:a', '-t', String(p.fim), '-af', `afade=t=out:st=${p.fim - 0.4}:d=0.4`,
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', `${base}/para-ver/previa.mp4`);
  // Folha: um quadro por imagem gerada, na ordem do filme
  const ordem = p.quadros.map((x) => quadro(x.id));
  const colunas = 5, linhas = Math.ceil(ordem.length / colunas);
  ffmpeg(...ordem.flatMap((x) => ['-i', x]), '-filter_complex',
    `${ordem.map((_, i) => `[${i}]scale=540:960,setsar=1[v${i}]`).join(';')};${ordem.map((_, i) => `[v${i}]`).join('')}xstack=inputs=${ordem.length}:fill=white:layout=${ordem.map((_, i) => `${(i % colunas) * 552}_${Math.floor(i / colunas) * 972}`).join('|')}`, '-frames:v', '1', '-q:v', '3', `${base}/para-ver/storyboard.jpg`);
  rmSync(tmp, { recursive: true });
  console.log(`${base}/para-ver: previa.mp4, storyboard.jpg (${colunas}x${linhas})`);
}
