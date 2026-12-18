// Acabamento da tomada 1 do plano-sequência: noite até o clique da luz, voz do clipe, ambiente, passos, música e legenda.
// Só CPU, sem custo. Mídia em cenas/prova/ (fora do Git).
//
//   node scripts/montagem-tomada1.ts [saida.mp4]
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { LUFS_ALVO } from '../src/acabamento.ts';
import { V4 } from './ensaio-prova.ts';
import { volume } from './montagem-prova.ts';
import { FONTE, NOITE, TRILHA, ambiente, curva, passo } from './montagem-sequencia.ts';
import { Faixa, acaso, trilha } from './som-prova.ts';
import { JANELAS } from './tomadas-prova.ts';

export const CLIPE = `${V4}/tomada1.mp4`, TMP = 'cenas/prova/tmp/tomada1', TOTAL = 11;
/** A mão dele aparece no interruptor em 3,7 s. */
export const CLIQUE = 3.9;
/** Trecho do som do clipe com a fala; o resto do som do modelo fica fora. */
export const FALA = [4.75, 8.65] as const;
// A câmera anda, e a lâmpada com ela: centro e raio do vidro medidos no clipe
const LX = curva([[0, 207], [1, 236], [2, 290], [3, 342], [3.7, 370], [4, 376]]), LY = curva([[0, 128], [1, 165], [2, 235], [3, 304], [3.7, 344], [4, 356]]);
const RX = curva([[0, 57], [2, 49], [4, 41]]), RY = curva([[0, 65], [2, 57], [4, 47]]);

/** Borda direita do rosto dele antes do clique: cabeça e corpo ficam em sombra, para ele só ser notado com a luz. */
const VULTO = curva([[1, -40], [1.4, 24], [1.7, 60], [2.4, 147], [3, 232], [3.4, 280], [CLIQUE, 315]]);
/** Aproximação lenta do fim, encostada na direita: tira do quadro a mão a mais que o modelo deixou no interruptor. */
const APROXIMA = [7.2, 9.5] as const;

const ff = (a: string[]) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });

/** A tomada 1 com a noite, o clique e a aproximação, sem legenda: serve à versão sozinha e ao filme inteiro. */
export function imagemTomada1(saida: string) {
  mkdirSync(TMP, { recursive: true });
  const vidro = (k: number) => `exp(-pow(pow((${k}*X-(${LX}))/(${RX}),2)+pow((${k}*Y-(${LY}))/(${RY}),2),3))`;
  const suave = (v: string) => `(${v}*${v}*(3-2*${v}))`;
  const cabeca = `exp(-pow(pow((X-(${VULTO})+95)/145,2)+pow((Y-505)/190,2),2))`, corpo = `clip(((${VULTO})+10+80*clip((Y-800)/150,0,1)-X)/60,0,1)*clip((Y-600)/120,0,1)`;
  const sombra = `max(${cabeca},${suave(`(${corpo})`)})`;
  // A janela final é a mesma do primeiro quadro da tomada 2
  const [jx, jy, jz] = JANELAS['1d']!, G = 3, anda = suave(`clip((on/24-${APROXIMA[0]})/${APROXIMA[1] - APROXIMA[0]},0,1)`);
  const camera = `scale=${720 * G}:${1280 * G}:flags=lanczos,zoompan=z='1+${(jz - 1).toFixed(4)}*${anda}':x='(0.5+${(jx - 0.5).toFixed(4)}*${anda})*iw-iw/zoom/2':y='(0.5+${(jy - 0.5).toFixed(4)}*${anda})*ih-ih/zoom/2':d=1:s=720x1280:fps=24`;
  const filtro = `[0:v]split[a][b];[a]trim=end=${CLIQUE},geq=lum='lum(X,Y)*(1-0.55*${vidro(1)})*(1-0.6*${sombra})':cb='128+(cb(X,Y)-128)*(1-0.7*${vidro(2)})':cr='128+(cr(X,Y)-128)*(1-0.7*${vidro(2)})',${NOITE.join(',')},format=yuv420p[n];[b]trim=start=${CLIQUE},setpts=PTS-STARTPTS,format=yuv420p[d];[n][d]concat=n=2,${camera}[v]`;
  ff(['-i', CLIPE, '-filter_complex', filtro, '-map', '[v]', '-an', '-t', String(TOTAL), '-c:v', 'libx264', '-crf', '8', '-preset', 'veryfast', saida]);
}

export function montar(saida: string) {
  imagemTomada1(`${TMP}/limpa.mp4`);
  writeFileSync(`${TMP}/fala.txt`, 'Ho… ho… ho…?');
  ff(['-i', `${TMP}/limpa.mp4`, '-vf', `drawtext=fontfile='${FONTE}':textfile='${TMP}/fala.txt':expansion=none:enable='between(t,4.9,7.4)':x=(w-text_w)/2:y=985:fontsize=44:fontcolor=white:borderw=4:bordercolor=black@0.85`, '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', `${TMP}/imagem.mp4`]);

  const f = new Faixa(TOTAL), rnd = acaso(21);
  ambiente(f, rnd, TOTAL, CLIQUE);
  for (const s of [0.6, 1.2, 1.9, 2.6]) passo(f, rnd, s);
  for (const s of [9.8, 10.4]) passo(f, rnd, s, 0.2);
  f.sala(0.4);
  f.gravar(`${TMP}/efeitos.wav`);
  trilha(TRILHA, [{ em: 0, de: 5.1, dur: TOTAL, entra: 0.8, sai: 0.5 }], TOTAL, `${TMP}/musica.wav`);

  const [a, b] = FALA, corte = `atrim=${a}:${b},asetpts=PTS-STARTPTS,highpass=f=65,afade=t=in:d=0.04,afade=t=out:st=${(b - a - 0.15).toFixed(2)}:d=0.15`;
  ff(['-i', CLIPE, '-vn', '-af', `aresample=48000,${corte},volume=${(-16 - volume(CLIPE, `${corte},`).lufs).toFixed(2)}dB,alimiter=limit=0.7:level=0`, '-ac', '2', '-ar', '48000', `${TMP}/voz.wav`]);
  const nivel = curva([[0, -24], [CLIQUE, -22], [4.8, -19], [8.5, -18], [TOTAL, -15]]).replaceAll('T', 't');
  ff(['-i', `${TMP}/efeitos.wav`, '-i', `${TMP}/musica.wav`, '-i', `${TMP}/voz.wav`, '-filter_complex', `[1:a]volume='pow(10,(${nivel})/20)':eval=frame[m];[2:a]adelay=${a * 1000}:all=1[f];[0:a][m][f]amix=inputs=3:normalize=0:duration=first[a]`, '-map', '[a]', '-ar', '48000', `${TMP}/mistura.wav`]);
  const ganho = LUFS_ALVO - volume(`${TMP}/mistura.wav`).lufs;
  ff(['-i', `${TMP}/imagem.mp4`, '-i', `${TMP}/mistura.wav`, '-c:v', 'copy', '-af', `volume=${ganho.toFixed(2)}dB,alimiter=limit=0.7:level=0`, '-t', String(TOTAL), '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', saida]);
  console.log(JSON.stringify({ saida, ...volume(saida) }));
}

if (import.meta.main) montar(process.argv[2] ?? 'cenas/prova/para-ver/tomada1-celular.mp4');
