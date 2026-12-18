// O vídeo-prova inteiro em plano-sequência (projetos/natal/roteiro-v4.md): tomadas e pontes emendadas, som único,
// legendas e cartão. Só CPU, sem custo. Mídia em cenas/prova/ (fora do Git).
//
//   node scripts/montagem-filme.ts           gera a versão de celular (720x1280) e a final (1080x1920)
//   node scripts/montagem-filme.ts tempos    mostra onde cada pedaço cai na linha do tempo
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { LUFS_ALVO } from '../src/acabamento.ts';
import { V4 } from './ensaio-prova.ts';
import { quebrar, volume } from './montagem-prova.ts';
import { CARTAO, FONTE, TOTAL, ambiente, curva, musica, passo } from './montagem-sequencia.ts';
import { CLIPE, CLIQUE, FALA, imagemTomada1 } from './montagem-tomada1.ts';
import { cartaoFinal } from './quadros-prova.ts';
import { Faixa, TAU, acaso, arrasto, onda, parciais } from './som-prova.ts';

const TMP = 'cenas/prova/tmp/filme', SAIDA = 'cenas/prova/para-ver', FPS = 24;

/**
 * Pedaço do filme, de `de` até antes de `ate`, em quadros do clipe. `v` = velocidade: só os trechos sem fala aceleram.
 * As `uniao` são quadros feitos por deformação entre os dois lados de um corte do modelo (ver prova-quadros.md).
 */
export interface Pedaco { id: string; arq: string; de: number; ate: number; v?: number; filtro?: string }
// Na ponte34 o modelo criou um segundo prato por meio segundo: a janela sobe e ele fica fora do quadro
const sobe = `(1+0.22*clip((on/24-0.55)/0.6,0,1)*clip((2.75-on/24)/0.75,0,1))`;
export const PEDACOS: Pedaco[] = [
  { id: 't1a', arq: `${TMP}/tomada1.mp4`, de: 4, ate: 80, v: 1.15 },
  { id: 't1b', arq: `${TMP}/tomada1.mp4`, de: 80, ate: 208 },
  { id: 't1c', arq: `${TMP}/tomada1.mp4`, de: 208, ate: 264, v: 1.2 },
  { id: 't2a', arq: `${V4}/tomada2.mp4`, de: 1, ate: 58, v: 1.25 },
  { id: 'u1', arq: `${V4}/uniao1/mf%d.png`, de: 0, ate: 10 },
  { id: 't2a2', arq: `${V4}/tomada2.mp4`, de: 60, ate: 98, v: 1.25 },
  { id: 'p2a', arq: `${V4}/ponte2a.mp4`, de: 0, ate: 72, v: 1.7 },
  { id: 't2b', arq: `${V4}/tomada2.mp4`, de: 113, ate: 142 },
  { id: 't2c', arq: `${V4}/tomada2.mp4`, de: 142, ate: 178, v: 1.25 },
  { id: 'p2b', arq: `${V4}/ponte2b.mp4`, de: 0, ate: 14 },
  { id: 'u2', arq: `${V4}/uniao2/mf%d.png`, de: 0, ate: 8 },
  { id: 't2d', arq: `${V4}/tomada2.mp4`, de: 190, ate: 264, v: 1.3 },
  { id: 't3a', arq: `${V4}/tomada3.mp4`, de: 1, ate: 54, v: 1.35 },
  { id: 't3b', arq: `${V4}/tomada3.mp4`, de: 54, ate: 286 },
  { id: 'p34', arq: `${V4}/ponte34.mp4`, de: 0, ate: 72, v: 1.4, filtro: `scale=2160:3840:flags=lanczos,zoompan=z='${sobe}':x='iw/2-iw/zoom/2':y=0:d=1:s=720x1280:fps=24` },
  { id: 't4a', arq: `${V4}/tomada4.mp4`, de: 1, ate: 101 },
  { id: 'p4a', arq: `${V4}/ponte4b.mp4`, de: 0, ate: 58, v: 1.3 },
  { id: 'u4', arq: `${V4}/uniao4/mf%d.png`, de: 0, ate: 10 },
  { id: 'p4b', arq: `${V4}/ponte4b.mp4`, de: 58, ate: 121, v: 1.25 },
  { id: 't4b', arq: `${V4}/tomada4.mp4`, de: 219, ate: 264 },
];
/** Onde cada pedaço cai, em quadros do filme. O último estica (câmera quase parada) até fechar o tempo. */
export function linha(): { p: Pedaco; em: number; n: number }[] {
  let em = 0;
  const l = PEDACOS.map((p) => { const n = Math.round((p.ate - p.de) / (p.v ?? 1)); const r = { p, em, n }; em += n; return r; });
  l.at(-1)!.n += TOTAL * FPS - em;
  return l;
}
const LINHA = linha();
/** Segundo do filme em que cai o segundo `t` do clipe, dentro do pedaço `id`. */
export function noFilme(id: string, t: number): number {
  const x = LINHA.find(({ p }) => p.id === id)!;
  return (x.em + (t * FPS - x.p.de) * x.n / (x.p.ate - x.p.de)) / FPS;
}

/** Falas: trecho do som do clipe, o pedaço em que ele toca (velocidade normal) e a legenda. */
const FALAS: { id: string; clipe: string; som: readonly [number, number]; texto: string; legenda: [number, number] }[] = [
  { id: 't1b', clipe: CLIPE, som: FALA, texto: 'Ho… ho… ho…?', legenda: [4.9, 7.4] },
  { id: 't2b', clipe: `${V4}/tomada2.mp4`, som: [4.85, 5.85], texto: 'Pra mim?', legenda: [4.95, 6.6] },
  { id: 't3b', clipe: `${V4}/tomada3.mp4`, som: [2.4, 5.2], texto: 'Hmm… que delícia!', legenda: [2.5, 5.2] },
  { id: 't3b', clipe: `${V4}/tomada3.mp4`, som: [5.55, 8.6], texto: 'É sempre leite com biscoito…', legenda: [5.65, 8.7] },
  { id: 't3b', clipe: `${V4}/tomada3.mp4`, som: [9.1, 11.85], texto: 'Ninguém nunca fez um prato pra mim.', legenda: [9.2, 11.85] },
  { id: 't4a', clipe: `${V4}/tomada4.mp4`, som: [0.4, 3.7], texto: 'Senta aí, que daqui ninguém sai sem comer!', legenda: [0.5, 4] },
];

const ff = (a: string[]) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });

function base(saida: string) {
  imagemTomada1(`${TMP}/tomada1.mp4`);
  const lista = LINHA.map(({ p, n }, i) => {
    const arq = `${TMP}/p-${String(i).padStart(2, '0')}.mp4`, v = (p.ate - p.de) / n;
    const entrada = p.arq.includes('%') ? ['-framerate', String(FPS), '-start_number', '1', '-i', p.arq] : ['-i', p.arq];
    ff([...entrada, '-vf', `${p.filtro ? `${p.filtro},` : ''}select='between(n,${p.de},${p.ate - 1})',setpts=(N/${v.toFixed(5)})/${FPS}/TB,fps=${FPS}:round=near,scale=720:1280,setsar=1,tpad=stop_mode=clone:stop_duration=1,format=yuv420p`, '-an', '-frames:v', String(n), '-r', String(FPS), '-c:v', 'libx264', '-crf', '8', '-preset', 'veryfast', arq]);
    return `file '${arq.split('/').at(-1)}'`;
  });
  writeFileSync(`${TMP}/lista.txt`, lista.join('\n'));
  ff(['-f', 'concat', '-safe', '0', '-i', `${TMP}/lista.txt`, '-c', 'copy', saida]);
}

/** Legendas e cartão escritos no tamanho final, para a letra sair nítida nas duas versões. */
function acabar(entrada: string, som: string, largura: number, saida: string) {
  const k = largura / 720, pos: string[] = largura === 720 ? [] : [`scale=${largura}:${largura * 16 / 9}:flags=lanczos`, 'unsharp=5:5:0.45:5:5:0'];
  const texto = (nome: string, t: string, quando: string, y: number, tam: number) => t.split('\n').forEach((s, i) => {
    const arq = `${TMP}/${nome}-${i}.txt`;
    writeFileSync(arq, s);
    pos.push(`drawtext=fontfile='${FONTE}':textfile='${arq}':expansion=none:${quando}:x=(w-text_w)/2:y=${Math.round((y + i * tam * 1.28) * k)}:fontsize=${Math.round(tam * k)}:fontcolor=white:borderw=${Math.round(4 * k)}:bordercolor=black@0.85`);
  });
  FALAS.forEach((f, i) => { const [a, b] = f.legenda.map((t) => noFilme(f.id, t).toFixed(2)); texto(`fala${i}`, quebrar(f.texto), `enable='between(t,${a},${b})'`, 1030, 44); });
  const { familia, aviso } = cartaoFinal(), surge = `enable='gte(t,${CARTAO})':alpha='min(1,(t-${CARTAO})/0.4)'`;
  texto('cartao', `Feliz Natal e\nmuitas felicidades!\nFamília ${familia}`, surge, 70, 46);
  texto('aviso', aviso, surge, 1220, 24);
  ff(['-i', entrada, '-i', som, '-vf', `${pos.join(',')},format=yuv420p`, '-map', '0:v', '-map', '1:a', '-t', String(TOTAL), '-c:v', 'libx264', '-crf', largura === 720 ? '21' : '18', '-preset', 'medium', '-c:a', 'aac', '-b:a', largura === 720 ? '128k' : '192k', '-movflags', '+faststart', saida]);
  console.log(JSON.stringify({ saida, ...volume(saida) }));
}

function som(saida: string) {
  const f = new Faixa(TOTAL), rnd = acaso(21), clique = noFilme('t1b', CLIQUE);
  ambiente(f, rnd, TOTAL, clique);
  for (const t of [0.4, 1, 1.7, 2.4]) passo(f, rnd, noFilme('t1a', t));
  for (const [id, t] of [['t1c', 9.8], ['t1c', 10.4], ['t2a', 0.5], ['t2a', 1.1]] as const) passo(f, rnd, noFilme(id, t), 0.2);
  const baque = (x: number) => (Math.sin(TAU * 70 * x) + (rnd() * 2 - 1) * 0.5) * Math.exp(-16 * x);
  f.somar(noFilme('t2a', 1.7), onda(0.3, baque), 0.28, 0.4); // saco no chão
  f.somar(noFilme('t2d', 8.1), arrasto(0.5, rnd), 0.35, 0.3); // ele senta
  const louca = parciais(0.4, [[1240, 0.5, 22], [2780, 0.5, 18], [4330, 0.3, 22], [6100, 0.15, 30]]);
  for (const [id, t, g] of [['t2d', 9.4, 0.12], ['t3b', 3.4, 0.1]] as const) f.somar(noFilme(id, t), louca, g, 0.3);
  // A porta range antes de a câmera achar a família
  { let fase = 0; f.somar(noFilme('p34', 0.1), onda(1.1, (x) => { fase += (300 + 190 * Math.sin(2.6 * x) + 25 * Math.sin(TAU * 11 * x)) / 48000; const d = fase % 1; return (d * 2 - 1) * Math.sin(Math.PI * x / 1.1) ** 0.7 * (0.6 + 0.4 * Math.sin(TAU * 23 * x)); }), 0.05, -0.6); }
  for (const t of [0.7, 1.3, 1.9]) passo(f, rnd, noFilme('p4a', t), 0.12);
  f.somar(noFilme('p4b', 3.2), arrasto(0.4, rnd), 0.2, 0); f.somar(noFilme('p4b', 4), arrasto(0.35, rnd), 0.16, 0.2);
  for (let k = 0; k < 4; k++) f.somar(CARTAO + 0.4 + k * 0.08, parciais(1.8, [[[1175, 1568, 1976, 3136][k]! / 2, 0.6, 3], [[1175, 1568, 1976, 3136][k]! * 1.38, 0.3, 5]]), 0.05, k * 0.2 - 0.3);
  f.sala(0.4);
  f.gravar(`${TMP}/efeitos.wav`);
  musica(`${TMP}/musica.wav`);

  const vozes = FALAS.map(({ id, clipe, som: [a, b] }, i) => {
    const arq = `${TMP}/voz-${i}.wav`, d = b - a;
    const corte = `atrim=${a}:${b},asetpts=PTS-STARTPTS,highpass=f=65,acompressor=threshold=0.08:ratio=2.5:attack=5:release=120,afade=t=in:d=0.04,afade=t=out:st=${(d - 0.12).toFixed(3)}:d=0.12`;
    const alvo = i === 3 || i === 4 ? -18 : -16; // a confissão é mais baixa
    ff(['-i', clipe, '-vn', '-af', `aresample=48000,${corte},volume=${(alvo - volume(clipe, `aresample=48000,${corte},aloop=loop=5:size=${Math.round(d * 48000)},`).lufs).toFixed(2)}dB,alimiter=limit=0.7:level=0`, '-ac', '2', '-ar', '48000', arq]);
    return { arq, em: noFilme(id, a) };
  });
  // Música baixinha no escuro, abre no prato, recolhe na confissão, cresce no convite e no cartão
  const nivel = curva([[0, -24], [clique, -22], [noFilme('t1c', 9.5), -16], [noFilme('p2a', 2), -16], [noFilme('t3b', 2.4), -18], [noFilme('t3b', 6), -20], [noFilme('p34', 1.5), -19], [noFilme('t4a', 3.8), -16], [CARTAO - 0.4, -9], [TOTAL, -9]]).replaceAll('T', 't');
  const grafo = [`[1:a]volume='pow(10,(${nivel})/20)':eval=frame[m]`, ...vozes.map((v, i) => `[${i + 2}:a]adelay=${Math.round(v.em * 1000)}:all=1[f${i}]`), `[0:a][m]${vozes.map((_, i) => `[f${i}]`).join('')}amix=inputs=${vozes.length + 2}:normalize=0:duration=first[a]`].join(';');
  ff(['-i', `${TMP}/efeitos.wav`, '-i', `${TMP}/musica.wav`, ...vozes.flatMap((v) => ['-i', v.arq]), '-filter_complex', grafo, '-map', '[a]', '-ar', '48000', `${TMP}/mistura.wav`]);
  ff(['-i', `${TMP}/mistura.wav`, '-af', `volume=${(LUFS_ALVO - volume(`${TMP}/mistura.wav`).lufs).toFixed(2)}dB,alimiter=limit=0.7:level=0`, '-ar', '48000', saida]);
}

if (import.meta.main) {
  if (process.argv[2] === 'tempos') for (const { p, em, n } of LINHA) console.log(`${(em / FPS).toFixed(2)} s  ${p.id}  ${(n / FPS).toFixed(2)} s  x${((p.ate - p.de) / n).toFixed(2)}`);
  else {
    mkdirSync(TMP, { recursive: true });
    base(`${TMP}/base.mp4`);
    som(`${TMP}/som.wav`);
    acabar(`${TMP}/base.mp4`, `${TMP}/som.wav`, 720, `${SAIDA}/video-prova-v2-celular.mp4`);
    acabar(`${TMP}/base.mp4`, `${TMP}/som.wav`, 1080, `${SAIDA}/video-prova-v2-1080x1920.mp4`);
  }
}
