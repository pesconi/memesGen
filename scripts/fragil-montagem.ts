// Monta os segundos de prova do "Frágil": cinco clipes, cortes na batida (120 por minuto), trilha e efeitos.
//   node scripts/fragil-montagem.ts      grava cenas/fragil/prova.mp4 (fora do Git)
import { execFileSync } from 'node:child_process';

const CLIPES = 'cenas/fragil/clipes', SOM = 'cenas/a7/audio', SAIDA = 'cenas/fragil/prova.mp4';
/** Duração no filme: múltiplos de meio segundo, uma batida. `de` = início no clipe. */
export const CORTES: { id: string; de: number; dur: number; arq?: string }[] = [
  { id: '1', de: 0.35, dur: 1 }, { id: '2', de: 0.2, dur: 1.5, arq: 'p2-l' }, { id: '4', de: 0.9, dur: 1.5 }, { id: '9', de: 0.2, dur: 2, arq: 'p9-l' }, { id: '10', de: 1.5, dur: 1.5 },
];
const inicio = (id: string) => CORTES.slice(0, CORTES.findIndex((c) => c.id === id)).reduce((s, c) => s + c.dur, 0);
export const TOTAL = CORTES.reduce((s, c) => s + c.dur, 0);
/** Segundo da trilha em que a orquestra entra inteira: cai no corte da descida. */
const VIRADA = 8;

/** Sons com a causa na tela. Baque, rodas e tampa vêm do próprio clipe, já sincronizados; na descida, só vento: o cliente não tem voz. */
const EFEITOS: { arq: string; em: number; de: number; dur: number; db: number }[] = [
  { arq: `${CLIPES}/p1.mp4`, em: 0, de: 0.35, dur: 1.3, db: -2 },
  { arq: `${CLIPES}/p4.mp4`, em: inicio('4') - 0.2, de: 0.7, dur: 1.8, db: 0 }, // entra antes da imagem
  { arq: `${SOM}/vento_s8204.flac`, em: inicio('9') - 0.1, de: 1.2, dur: 2.2, db: 8 },
  { arq: `${CLIPES}/p10.mp4`, em: inicio('10'), de: 1.5, dur: 1.5, db: 5 },
];

export function montar(): void {
  const entradas = CORTES.flatMap((c) => ['-i', `${CLIPES}/${c.arq ?? `p${c.id}`}.mp4`]);
  const n = CORTES.length, tampa = inicio('10') + 1.2;
  const f: string[] = CORTES.map((c, i) => {
    // A sombra da tampa desce sobre a tela no fim da descida
    const extra = c.id === '9' ? ",geq=lum='lum(X,Y)*(1-0.6*clip((T-1.62)/0.3,0,1)*clip(1.6*clip((T-1.62)/0.3,0,1)-Y/H,0,1))':cb='cb(X,Y)':cr='cr(X,Y)'" : c.id === '10' ? ',fade=t=out:st=1.3:d=0.12' : '';
    return `[${i}:v]trim=${c.de}:${c.de + c.dur},setpts=PTS-STARTPTS,fps=24,scale=1080:1920:flags=lanczos,setsar=1${extra},format=yuv420p[v${i}]`;
  });
  f.push(`${CORTES.map((_, i) => `[v${i}]`).join('')}concat=n=${n}:v=1,eq=contrast=1.04:saturation=1.03,noise=alls=3:allf=t[v]`);
  // Trilha baixa durante a fala e cortada quando a tampa fecha
  entradas.push('-ss', String(VIRADA - inicio('9')), '-i', `${SOM}/fragil_s8101.flac`);
  const fala = inicio('2');
  f.push(`[${n}:a]atrim=0:${TOTAL},volume='if(between(t,${fala - 0.1},${fala + 1.1}),0.25,if(gte(t,${inicio('9') - 0.02}),1.5,0.75))':eval=frame,afade=t=out:st=${tampa - 0.02}:d=0.06,aresample=48000[mus]`);
  // Voz do Papai Noel, do próprio clipe
  f.push(`[1:a]atrim=0.2:1.55,asetpts=PTS-STARTPTS,highpass=f=70,loudnorm=I=-15:TP=-2,aresample=48000,afade=t=out:st=1.2:d=0.15,adelay=${fala * 1000}:all=1[voz]`);
  const sons = ['[mus]', '[voz]'];
  EFEITOS.forEach((e, i) => {
    entradas.push('-i', e.arq);
    const d = e.dur;
    f.push(`[${n + 1 + i}:a]atrim=${e.de}:${e.de + d},asetpts=PTS-STARTPTS,volume=${e.db}dB,afade=t=in:d=0.02,afade=t=out:st=${d - 0.2}:d=0.2,aresample=48000,adelay=${Math.round(e.em * 1000)}:all=1[e${i}]`);
    sons.push(`[e${i}]`);
  });
  f.push(`${sons.join('')}amix=inputs=${sons.length}:normalize=0:duration=longest,atrim=0:${TOTAL},apad=whole_dur=${TOTAL},volume=-1dB,alimiter=limit=0.8:attack=2:release=60:level=0,aresample=48000[a]`);
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...entradas, '-filter_complex', f.join(';'), '-map', '[v]', '-map', '[a]', '-t', String(TOTAL),
    '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', SAIDA], { stdio: 'inherit' });
  console.log(`${SAIDA}: ${TOTAL} s`);
}

if (import.meta.main) montar();
