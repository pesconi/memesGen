// Cliente 1: folha do storyboard e prévia animada com a música, só no PC e sem gasto. Serve para o dono sentir a ordem e o ritmo;
// clipe já gerado (RITMO) entra em movimento; o resto é um quadro parado com aproximação leve e a saída imitada.
//   node scripts/previa-cliente1.ts [pasta]     (padrão cenas/cliente1; saída em <pasta>/para-ver)
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { lerPlano, segundo, type Corte, type Plano } from './cliente1.ts';

const FPS = 30;
const [W, H] = [1080, 1920];
const MUSICA = 'cenas/venda1/musica/funk_s9102.flac';
const ffmpeg = (...a: string[]) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);

/** Quadros de cada corte a partir do começo do filme, para o corte cair na batida sem erro acumulado. */
export const quadrosDoCorte = (p: Plano, c: Pick<Corte, 'de' | 'ate'>) => Math.round(segundo(p, c.ate) * FPS) - Math.round(segundo(p, c.de) * FPS);

/**
 * Clipes já gerados que entram no lugar da imagem parada: por batida de início, os trechos [quadro inicial, quadro final, quadros de saída] (24 por segundo, a partir de 1).
 * E: só o impacto e o erguer-se. No salto a cabeça de P3 passa do topo: ali acelera.
 */
const FINURA = 5; // quadros interpolados por quadro do clipe
export const RITMO: Record<string, Record<number, [number, number, number?][]>> = {
  E: { 33: [[1, 15, 17], [16, 24, 4], [25, 41]] },
  // Partidas: um instante parado, a arrancada e o corte com a tela já coberta
  P1: { 7: [[27, 61]] }, P3: { 11: [[15, 47]] }, P5: { 19: [[19, 53]] }, P4: { 23: [[13, 45]] },
  // Danças: quadros sem os repetidos (ver SEM_REPETIDO)
  D1: { 44: [[17, 59]] }, D4: { 39: [[10, 52]] }, D2: { 52: [[1, 43]] }, D5: { 47: [[30, 71]] }, D6: { 55: [[4, 31]], 57: [[31, 59]] },
};
/** O Kling com vídeo-guia entrega 24 quadros por segundo em 30: um em cada cinco é repetido e faz a dança engasgar. Tira o que tem resto 3. */
const SEM_REPETIDO = "select='not(eq(mod(n,5),3))',setpts=N/(24*TB)";
/** Posição no clipe (quadros a partir de 0) de cada quadro de saída do corte. */
export const passos = (trechos: [number, number, number?][], n: number): number[] => {
  const livre = n - trechos.reduce((s, t) => s + (t[2] ?? 0), 0);
  return trechos.flatMap(([a, b, q = livre]) => Array.from({ length: q }, (_, i) => a - 1 + (b - a) * i / q));
};

/** Trecho já montado na batida, com a poeira entre os dois planos: por batida de início, o primeiro quadro dele. */
export const MONTADO = { arquivo: 'pouso-danca-p3.mp4', cortes: { 33: 0, 36: 41 } as Record<number, number> };
/** Dança que ainda não tem imagem própria: recorte da pessoa num quadro que já existe, [quadro, ampliação, centro x, centro y]. */
const RASCUNHO: Record<string, [string, number, number, number]> = {
  D4: ['e1', 1.5, 0.72, 0.36], D1: ['h1e', 1.9, 0.25, 0.63], D5: ['h1d', 1.9, 0.5, 0.6], D2: ['h2e', 1.9, 0.5, 0.63], D6: ['h2d', 1.9, 0.78, 0.63],
};
const BATIDA = 60 / 130;

if (import.meta.main) {
  const base = process.argv[2] ?? 'cenas/cliente1';
  const p = lerPlano();
  const tmp = `${base}/para-ver/tmp-previa`;
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  // montagem/: cópia com o céu igualado (ferramentas/ceu.py e ceu-j.py); o quadro auditado não muda
  const quadro = (id: string) => [`${base}/montagem/${id.toLowerCase()}.png`, `${base}/quadros-v2/${id.toLowerCase()}.png`].find((x, i) => i === 1 || existsSync(x))!;
  const faltam = p.quadros.filter((x) => !existsSync(quadro(x.id))).map((x) => x.id);
  const semRascunho = faltam.filter((x) => !RASCUNHO[x]);
  if (semRascunho.length) throw new Error(`faltam quadros: ${semRascunho.join(', ')}`);
  /** Etiqueta na tela do que ainda não é o material final. */
  const etiqueta = (c: Corte): string => {
    const clipe = p.clipes.find((x) => x.id === c.fonte);
    const texto = faltam.includes(c.fonte) ? `RASCUNHO - aqui entra a dança de ${c.fonte.replace('D', 'P')}` : clipe && !clipe.noPC && !existsSync(`${base}/clipes/${c.fonte}.mp4`) ? `RASCUNHO - aqui entra o vídeo de ${c.fonte} partindo` : '';
    return texto && `,drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='${texto}':fontsize=38:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=14:x=(w-text_w)/2:y=110`;
  };
  const encher = `scale=${W * 2}:${H * 2}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W * 2}:${H * 2}`;
  const imagem = (c: Corte): string => {
    const saida = `${tmp}/${c.fonte}.png`, clipe = p.clipes.find((x) => x.id === c.fonte);
    if (existsSync(saida)) return saida;
    ffmpeg('-i', clipe?.noPC && !clipe.primeiro ? `${base}/cenario/${c.fonte === 'A' ? 'noite-centro' : 'noite-vazio'}.png` : quadro(faltam.includes(c.fonte) ? RASCUNHO[c.fonte]![0] : c.fonte === 'J' ? 'j' : clipe?.primeiro ?? c.fonte), '-vf', `${encher}${c.fonte === 'S' ? ',eq=brightness=-0.03' : c.fonte === 'O' ? ',eq=brightness=-0.15' : ''}`, '-frames:v', '1', saida);
    return saida;
  };
  // Recorte de cada tamanho: [ampliação, centro x, centro y]; o detalhe procura o emblema (parede), as botas (E1) ou a mão (G1)
  const EMBLEMA: Record<string, number> = { P1: 0.35, P2: 0.35, P3: 0.68, P4: 0.75, P5: 0.5, P6: 0.45 };
  const ALTURA: Record<string, number> = { E: 0.33, F: 0.34, G: 0.5 };
  const recorte = (c: Corte): [number, number, number] => {
    if (faltam.includes(c.fonte)) { const [, z, x, y] = RASCUNHO[c.fonte]!; return [c.tamanho === 'medio' ? z * 1.25 : z, x, y]; }
    if (c.tamanho === 'detalhe') return c.fonte === 'E1' ? [2, 0.3, 0.72] : c.fonte === 'G1' ? [2.2, 0.23, 0.42] : [2, EMBLEMA[c.fonte.slice(0, 2)] ?? 0.5, 0.82];
    if (c.foco && c.fonte.startsWith('D')) return [1.5, 0.5, 0.38];
    if (c.foco) { const dupla = p.quadros.find((x) => x.id === p.clipes.find((y) => y.id === c.fonte)!.primeiro)!.pessoas; return [1.5, dupla.indexOf(c.foco) ? 0.67 : 0.33, ALTURA[c.fonte] ?? 0.4]; }
    return c.fonte === 'O' ? [1.6, 0.5, 0.3] : [1, 0.5, 0.5];
  };
  /** A saída de cada pessoa, imitada com a imagem parada: sem ela, a prévia não deixa julgar a passagem. Devolve entradas a mais e o fim do filtro. */
  const saidaDe = (c: Corte, n: number): { zoom: string; entradas: string[]; filtro: string } => {
    const T = n / FPS, seco = { zoom: '', entradas: [], filtro: '[v]null' }, imagemDe = (x: string) => ['-loop', '1', '-framerate', String(FPS), '-i', `${base}/cenario/${x}.png`];
    if (c.fonte === 'P1' || c.fonte === 'P5') return { ...seco, zoom: `+3*pow(max(0,(on-${n - 10})/10),2)`, filtro: `[v]fade=t=out:st=${T - 5 / FPS}:d=${5 / FPS}` };
    if (c.fonte === 'P3' || c.fonte === 'P4') return { ...seco, entradas: imagemDe(p.quadros.find((x) => x.id === `${c.fonte}-parede`)!.lugar), filtro: `[1]scale=${W}:${H},setsar=1[f];[f][v]overlay=0:'-${H}*pow(max(0,(t-${T - 0.4})/0.36),2)':eval=frame:shortest=1` };
    if (c.fonte === 'P2' || c.fonte === 'P6') return { ...seco, entradas: imagemDe(c.fonte === 'P2' ? 'faiscas-azul' : 'faiscas-verde'), filtro: `[1]scale=${W}:${H},setsar=1,format=yuva420p,fade=t=in:st=${T - 0.5}:d=0.42:alpha=1[f];[v][f]overlay=shortest=1` };
    if (c.fonte === 'S') { // os rastros de P3 e P4 caem onde os dois pousam em E1
      const risco = (w: number) => ['-f', 'lavfi', '-i', `color=0xffd27a:s=${w * 1.5}x${H}:r=${FPS}`], cai = (atraso: number) => `'min(0.66*H-h,-h+(0.66*H)*pow(max(0,(t-${T - 0.42 + atraso})/0.36),2))'`;
      return { ...seco, entradas: [...risco(10), ...risco(10), ...imagemDe('noite-centro')], filtro: `[1]format=rgba[a];[2]format=rgba[b];[3]scale=${W}:${H},setsar=1,format=rgba,fade=t=out:st=0.05:d=0.3:alpha=1[l];[v]format=rgba[k];[k][l]overlay=format=rgb:shortest=1[q];[q][a]overlay=format=rgb:x=0.27*W:y=${cai(0)}:eval=frame:shortest=1[x];[x][b]overlay=format=rgb:x=0.72*W:y=${cai(0.05)}:eval=frame:shortest=1` };
    }
    return /^H2[ed]$/.test(c.fonte) ? { ...seco, filtro: `[v]fade=t=in:st=0:d=${5 / FPS}:color=0xffe0a0` } : seco;
  };
  // H1 e H2: a segunda pose entra na batida do meio, com um clarão
  const cortes = p.cortes.flatMap((c): Corte[] => c.fonte === 'H1' || c.fonte === 'H2' ? [{ ...c, ate: c.de! + 1 }, { ...c, de: c.de! + 1, fonte: p.clipes.find((x) => x.id === c.fonte)!.ultimo! }] : [c]);
  const partes = cortes.map((c, i) => {
    const n = quadrosDoCorte(p, c), [z, x, y] = recorte(c), arq = `c${i}.mp4`, fim = saidaDe(c, n);
    const pronto = `${base}/clipes/${MONTADO.arquivo}`, inicio = MONTADO.cortes[c.de ?? 0];
    if (inicio !== undefined && existsSync(pronto)) {
      ffmpeg('-i', pronto, '-vf', `trim=start_frame=${inicio}:end_frame=${inicio + n},setpts=PTS-STARTPTS,scale=${W}:${H},setsar=1,format=yuv420p`, '-frames:v', String(n), '-c:v', 'libx264', '-crf', '14', `${tmp}/${arq}`);
      return `file '${arq}'`;
    }
    const limpo = `${base}/clipes/${c.fonte}-limpo.mp4`, clipe = existsSync(limpo) ? limpo : `${base}/clipes/${c.fonte}.mp4`, ritmo = RITMO[c.fonte]?.[c.de ?? 0];
    if (ritmo && existsSync(clipe)) {
      // Dança: quadros originais, sem inventar nenhum. Os outros são interpolados uma vez só e guardados em montagem/
      const danca = c.fonte.startsWith('D'), finura = danca ? 1 : FINURA, seq = `${tmp}/seq${i}`, fino = danca ? `${tmp}/${c.fonte}` : `${base}/montagem/fino-${c.fonte}`;
      if (!existsSync(fino)) {
        const parcial = `${tmp}/fino-${c.fonte}`;
        mkdirSync(parcial, { recursive: true });
        ffmpeg('-i', clipe, '-vf', danca ? SEM_REPETIDO : `minterpolate=fps=${24 * FINURA}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none`, '-fps_mode', 'passthrough', '-q:v', '2', '-start_number', '0', `${parcial}/%05d.jpg`);
        renameSync(parcial, fino);
      }
      const total = readdirSync(fino).length;
      mkdirSync(seq);
      passos(ritmo, n).forEach((q, k) => copyFileSync(`${fino}/${String(Math.min(total - 1, Math.round(q * finura))).padStart(5, '0')}.jpg`, `${seq}/${String(k).padStart(4, '0')}.jpg`));
      ffmpeg('-framerate', String(FPS), '-i', `${seq}/%04d.jpg`, '-vf', `crop=iw/${c.foco ? 1.5 : z}:ih/${c.foco ? 1.5 : z}:'clip(iw*${x}-ow/2,0,iw-ow)':'clip(ih*${y}-oh/2,0,ih-oh)',scale=${W}:${H}:flags=lanczos,setsar=1,format=yuv420p`, '-frames:v', String(n), '-c:v', 'libx264', '-crf', '18', `${tmp}/${arq}`);
      return `file '${arq}'`;
    }
    // Depois do grave, a imagem parada dá um tranco em cada batida; J respira mais devagar
    const passo = BATIDA * FPS, desvio = Math.round(segundo(p, c.de) * FPS) % passo;
    const pulso = (c.de ?? 0) < p.batidaDoGrave ? '' : `+${c.fonte === 'J' ? 0.018 : 0.05}*exp(-mod(on+${desvio.toFixed(3)},${passo.toFixed(3)})/4)`;
    const zoom = `${z}+${{ F: 0.2, G: 0.13 }[c.fonte] ?? 0.06}*on/${n}${fim.zoom}${pulso}`;
    ffmpeg('-i', imagem(c), ...fim.entradas, '-filter_complex', `[0]zoompan=z='${zoom}':x='clip(iw*${x}-iw/zoom/2,0,iw-iw/zoom)':y='clip(ih*${y}-ih/zoom/2,0,ih-ih/zoom)':d=${n}:s=${W}x${H}:fps=${FPS},setsar=1[v];${fim.filtro}${etiqueta(c)},format=yuv420p[s]`, '-map', '[s]', '-frames:v', String(n), '-c:v', 'libx264', '-crf', '18', `${tmp}/${arq}`);
    return `file '${arq}'`;
  });
  writeFileSync(`${tmp}/lista.txt`, partes.join('\n'));
  ffmpeg('-f', 'concat', '-safe', '0', '-i', `${tmp}/lista.txt`, '-i', MUSICA, '-map', '0:v', '-map', '1:a', '-t', String(p.fim), '-af', `afade=t=out:st=${p.fim - 0.4}:d=0.4`,
    '-r', String(FPS), '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', `${base}/para-ver/previa.mp4`);
  // Folha: um quadro por imagem do filme, com a foto final já montada
  const ordem = [...p.quadros.filter((x) => !faltam.includes(x.id) && !['Je', 'Jd'].includes(x.id)).map((x) => x.id), 'j'].map(quadro);
  const colunas = 5, linhas = Math.ceil(ordem.length / colunas);
  ffmpeg(...ordem.flatMap((x) => ['-i', x]), '-filter_complex',
    `${ordem.map((_, i) => `[${i}]scale=540:960,setsar=1[v${i}]`).join(';')};${ordem.map((_, i) => `[v${i}]`).join('')}xstack=inputs=${ordem.length}:fill=white:layout=${ordem.map((_, i) => `${(i % colunas) * 552}_${Math.floor(i / colunas) * 972}`).join('|')}`, '-frames:v', '1', '-q:v', '3', `${base}/para-ver/storyboard.jpg`);
  rmSync(tmp, { recursive: true });
  console.log(`${base}/para-ver: previa.mp4, storyboard.jpg (${colunas}x${linhas})`);
}
