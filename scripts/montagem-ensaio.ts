// Montagem do ensaio da história contínua (projetos/natal/roteiro-v4.md): trechos baratos, vozes já aprovadas,
// uma música só, ambiente contínuo, legendas e cartão. Só CPU. Mídia em cenas/prova/ (fora do Git).
//
//   node scripts/montagem-ensaio.ts [saida.mp4]
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { LUFS_ALVO } from '../src/acabamento.ts';
import { V4 } from './ensaio-prova.ts';
import { lampadaApagada, quebrar, volume } from './montagem-prova.ts';
import { cartaoFinal } from './quadros-prova.ts';
import { Faixa, TAU, acaso, arrasto, onda, parciais, trilha } from './som-prova.ts';

const BASE = 'cenas/prova', TMP = `${BASE}/tmp/ensaio`;
const FONTE = 'C\\:/Windows/Fonts/segoeuib.ttf';
const TRILHA = 'cenas/a7/audio/trilha_s7102.flac'; // original do estúdio, 100 bpm
const L = 720, A = 1280, FPS = 24, TOTAL = 41, CLIQUE = 4.6, CARTAO = 37.4;

/** Pedaço da imagem, de `ini` a `fim` na linha do tempo. `funde` = entra por fusão sobre o anterior; sem ela, é corte. */
interface Peca { trecho?: string; de?: number; ate?: number; quadro?: string; ini: number; fim: number; funde?: number }
export const PECAS: Peca[] = [
  // Tomada 1: o Papai Noel some do trecho depois de 2 s, então o resto é o quadro-chave; a luz acende nele, sem corte
  { trecho: 't1a', de: 0, ate: 1.95, ini: 0, fim: 3.7 },
  { quadro: '1b', ini: 3.7, fim: 5.1, funde: 0.5 },
  { trecho: 't1b', de: 0, ate: 2.7, ini: 5.1, fim: 7.6, funde: 0.16 },
  { trecho: 't1c', de: 0, ate: 2.6, ini: 7.6, fim: 10, funde: 0.4 },
  // Tomada 2
  { trecho: 't2a', de: 0, ate: 1.4, ini: 10, fim: 12.9 },
  { trecho: 't2a', de: 3.25, ate: 5.1, ini: 12.9, fim: 15.6, funde: 0.5 },
  { trecho: 't2b', de: 0.4, ate: 4, ini: 15.6, fim: 19, funde: 0.5 },
  // Tomada 3
  { quadro: '3a', ini: 19, fim: 20.6 },
  { trecho: 't3a', de: 0.6, ate: 5.1, ini: 20.6, fim: 25, funde: 0.5 },
  { trecho: 't3b', de: 0, ate: 5.1, ini: 25, fim: 30, funde: 0.5 },
  // Tomada 4: continua da 3, sem corte
  { trecho: 't4a', de: 0, ate: 3, ini: 30, fim: 33, funde: 0.6 },
  { trecho: 't4b', de: 0, ate: 3.4, ini: 33, fim: 36.2, funde: 0.6 },
  { trecho: 't4c', de: 0, ate: 5.1, ini: 36.2, fim: TOTAL, funde: 0.6 },
];

/** Vozes provisórias: clipes da primeira versão, com a voz aprovada do personagem. Sem `clipe`, só legenda. */
const FALAS: { ini: number; fim: number; texto: string; clipe?: string; trecho?: [number, number] }[] = [
  { ini: 5.7, fim: 7.4, texto: 'Ho… ho… ho…?', clipe: '3', trecho: [1.45, 2.4] },
  { ini: 13.4, fim: 15.3, texto: 'Pra mim?' },
  { ini: 19.8, fim: 22, texto: 'Hmm… que delícia!' },
  { ini: 22.6, fim: 25.2, texto: 'É sempre leite com biscoito…' },
  { ini: 25.7, fim: 28.6, texto: 'Ninguém nunca fez um prato pra mim.', clipe: '13', trecho: [1.56, 3.55] },
  { ini: 33.3, fim: 36.1, texto: 'Senta aí, que daqui ninguém sai sem comer!', clipe: '16', trecho: [0.22, 2.25] },
];

const ff = (a: string[]) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });

function efeitos(saida: string) {
  const f = new Faixa(TOTAL), rnd = acaso(21);
  // Ambiente sem interrupção: ar da sala, grilos e relógio
  { let a = 0, b = 0; const r = acaso(3); f.somar(0, onda(TOTAL, (x) => { a += 0.02 * ((r() * 2 - 1) - a); b += 0.2 * ((r() * 2 - 1) - b); return (a * 4 + b * 0.25) * Math.min(1, (TOTAL - x) / 0.6); }), 0.009); }
  for (let s = 0.1; s < TOTAL - 0.5; s += 0.62 + rnd() * 0.12) for (let k = 0; k < 3; k++) f.somar(s + k * 0.045, onda(0.032, (x) => Math.sin(TAU * 4350 * x) * Math.sin(Math.PI * x / 0.032) ** 2), s < CLIQUE ? 0.02 : 0.008, 0.5);
  for (let s = 0.4, k = 0; s < TOTAL - 1; s += 0.75, k++) f.somar(s, onda(0.05, (x) => (Math.sin(TAU * (k % 2 ? 1750 : 2150) * x) * 0.6 + (rnd() * 2 - 1) * 0.5) * Math.exp(-170 * x)), 0.018, 0.35);
  // Presente na bancada e passos leves
  f.somar(0.35, onda(0.12, (x) => ((rnd() * 2 - 1) * 0.4 + Math.sin(TAU * 150 * x)) * Math.exp(-45 * x)), 0.2, 0.4);
  for (const s of [1.2, 2, 2.8, 3.6]) f.somar(s, onda(0.14, (x) => (Math.sin(TAU * 95 * x) + (rnd() * 2 - 1) * 0.25) * Math.exp(-38 * x)), 0.14, 0.3);
  const clique = onda(0.06, (x) => (rnd() * 2 - 1) * Math.exp(-420 * x) + 0.7 * Math.sin(TAU * 1900 * x) * Math.exp(-150 * x) + 0.6 * Math.sin(TAU * 320 * x) * Math.exp(-90 * x));
  f.somar(CLIQUE, clique, 0.42, -0.5);
  // Saco no chão, cadeira, garfo no prato
  f.somar(11.9, onda(0.3, (x) => (Math.sin(TAU * 70 * x) + (rnd() * 2 - 1) * 0.5) * Math.exp(-16 * x)), 0.3, 0.4);
  f.somar(15.5, arrasto(0.5, rnd), 0.4, 0.3);
  const louca = parciais(0.4, [[1240, 0.5, 22], [2780, 0.5, 18], [4330, 0.3, 22], [6100, 0.15, 30]]);
  for (const [s, g] of [[17.2, 0.14], [21.9, 0.1], [23, 0.07]] as const) f.somar(s, louca, g, 0.3);
  // Porta rangendo: começa na tomada 3 e termina na 4
  { let fase = 0; f.somar(29.2, onda(1.1, (x) => { fase += (300 + 190 * Math.sin(2.6 * x) + 25 * Math.sin(TAU * 11 * x)) / 48000; const d = fase % 1; return (d * 2 - 1) * Math.sin(Math.PI * x / 1.1) ** 0.7 * (0.6 + 0.4 * Math.sin(TAU * 23 * x)); }), 0.05, -0.6); }
  f.somar(36.4, arrasto(0.4, rnd), 0.22, 0); f.somar(36.75, arrasto(0.35, rnd), 0.18, 0.2);
  for (let k = 0; k < 4; k++) f.somar(CARTAO + 0.8 + k * 0.08, parciais(1.8, [[[1175, 1568, 1976, 3136][k]! / 2, 0.6, 3], [[1175, 1568, 1976, 3136][k]! * 1.38, 0.3, 5]]), 0.05, k * 0.2 - 0.3);
  f.sala(0.4);
  f.gravar(saida);
}

function imagem(saida: string) {
  const entradas: string[] = [], f: string[] = [`color=black:s=${L}x${A}:r=${FPS}:d=${TOTAL}[b0]`];
  PECAS.forEach((p, i) => {
    const entra = p.ini - (p.funde ?? 0), dur = p.fim - entra + 0.05;
    const enquadra = `scale=${L}:${A}:force_original_aspect_ratio=increase:flags=lanczos,crop=${L}:${A},setsar=1`;
    const fusao = p.funde ? `,format=yuva420p,fade=t=in:d=${p.funde}:alpha=1` : ',format=yuva420p';
    if (p.quadro) {
      const n = Math.ceil(dur * FPS);
      entradas.push('-i', `${V4}/${p.quadro}.png`);
      f.push(`[${i}:v]scale=${L * 3}:${A * 3}:force_original_aspect_ratio=increase,crop=${L * 3}:${A * 3},zoompan=z='1+0.012*on/${n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${n}:s=${L}x${A}:fps=${FPS},setsar=1${fusao},setpts=PTS+${entra}/TB[p${i}]`);
    } else {
      const [de, ate] = [p.de!, p.ate!];
      entradas.push('-i', `${V4}/${p.trecho}.mp4`);
      f.push(`[${i}:v]trim=${de}:${ate},setpts=(PTS-STARTPTS)*${(dur / (ate - de)).toFixed(4)},fps=${FPS},${enquadra},tpad=stop_mode=clone:stop_duration=0.3,trim=end=${dur.toFixed(3)}${fusao},setpts=PTS+${entra}/TB[p${i}]`);
    }
    f.push(`[b${i}][p${i}]overlay=eof_action=pass:enable='between(t,${entra.toFixed(3)},${(p.fim + 0.04).toFixed(3)})'[b${i + 1}]`);
  });
  const escuro = `enable='lt(t,${CLIQUE})'`;
  const pos = [`${lampadaApagada(CLIQUE)}`, `eq=brightness=-0.2:contrast=0.85:saturation=0.45:${escuro}`, `colorbalance=rs=-0.14:bs=0.16:rm=-0.14:bm=0.14:${escuro}`];
  const texto = (nome: string, t: string, quando: string, y: number, tam: number) => t.split('\n').forEach((linha, k) => {
    const arq = `${TMP}/${nome}-${k}.txt`;
    writeFileSync(arq, linha);
    pos.push(`drawtext=fontfile='${FONTE}':textfile='${arq}':expansion=none:${quando}:x=(w-text_w)/2:y=${y + Math.round(k * tam * 1.28)}:fontsize=${tam}:fontcolor=white:borderw=4:bordercolor=black@0.85`);
  });
  texto('ensaio', 'ENSAIO (imagem provisória)', `enable='lt(t,${CARTAO})'`, 24, 22);
  FALAS.forEach((x, i) => texto(`fala${i}`, quebrar(x.texto), `enable='between(t,${x.ini},${x.fim})'`, 985, 44));
  const { familia, aviso } = cartaoFinal();
  const surge = `enable='gte(t,${CARTAO})':alpha='min(1,(t-${CARTAO})/0.4)'`;
  texto('cartao', `Feliz Natal e\nmuitas felicidades!\nFamília ${familia}`, surge, 60, 46);
  texto('aviso', aviso, surge, A - 60, 24);
  f.push(`[b${PECAS.length}]${pos.join(',')},format=yuv420p[v]`);
  ff([...entradas, '-filter_complex', f.join(';'), '-map', '[v]', '-t', String(TOTAL), '-r', String(FPS), '-c:v', 'libx264', '-crf', '21', '-preset', 'medium', saida]);
}

export function montar(saida: string) {
  mkdirSync(TMP, { recursive: true });
  imagem(`${TMP}/imagem.mp4`);
  efeitos(`${TMP}/efeitos.wav`);
  // Uma música só: os compassos 4 a 7 se repetem (9,6 s, a mesma harmonia), e o acorde final cai no cartão
  const volta = 9.6, emenda = 14.302, inicio = 0.4;
  trilha(TRILHA, [
    { em: inicio, de: 0, dur: emenda + 0.03, entra: 0.5, sai: 0.03 },
    { em: inicio + emenda, de: emenda - volta, dur: 30 - emenda + volta, entra: 0.03, sai: 0.6 },
  ], TOTAL, `${TMP}/musica.wav`);
  // Volume por trechos, em dB, ligado em linha reta: baixinho no escuro, abre no prato, recolhe na confissão, cresce no convite
  const pontos: [number, number][] = [[0, -24], [4.5, -22], [5.2, -17], [10, -15], [17, -14], [22, -19], [30, -19], [33, -15], [36.5, -9], [TOTAL, -9]];
  const curva = pontos.slice(1).reduceRight((resto, [t1, v1], k) => { const [t0, v0] = pontos[k]!; return `if(lt(t,${t1}),${v0}+(${v1 - v0})*(t-${t0})/${t1 - t0},${resto})`; }, String(pontos.at(-1)![1]));
  const vozes = FALAS.filter((x) => x.clipe).map((x, i) => {
    const arq = `${TMP}/voz-${i}.wav`, clipe = `${BASE}/clipes/${x.clipe}.mp4`, [a, b] = x.trecho!, d = b - a;
    // A confissão começa forte e termina sussurrada: aproxima as duas pontas e fica mais baixa
    const confissao = x.clipe === '13', alvo = confissao ? -18.5 : -16;
    const corte = `atrim=${a}:${b},asetpts=PTS-STARTPTS,highpass=f=65${confissao ? ',acompressor=threshold=0.06:ratio=3:attack=5:release=120' : ''},afade=t=in:d=0.04,afade=t=out:st=${(d - 0.12).toFixed(3)}:d=0.12`;
    const v = volume(clipe, `${corte},aloop=loop=5:size=${Math.round(d * 48000)},`);
    ff(['-i', clipe, '-vn', '-af', `aresample=48000,${corte},volume=${(alvo - v.lufs).toFixed(2)}dB,alimiter=limit=0.7:level=0`, '-ac', '2', '-ar', '48000', arq]);
    return { arq, em: x.ini + 0.1 };
  });
  const grafo = [
    `[1:a]volume='pow(10,(${curva})/20)':eval=frame[m]`,
    ...vozes.map((v, i) => `[${i + 2}:a]adelay=${Math.round(v.em * 1000)}:all=1[f${i}]`),
    `[0:a][m]${vozes.map((_, i) => `[f${i}]`).join('')}amix=inputs=${vozes.length + 2}:normalize=0:duration=first[a]`,
  ].join(';');
  ff(['-i', `${TMP}/efeitos.wav`, '-i', `${TMP}/musica.wav`, ...vozes.flatMap((v) => ['-i', v.arq]), '-filter_complex', grafo, '-map', '[a]', '-ar', '48000', `${TMP}/mistura.wav`]);
  const ganho = LUFS_ALVO - volume(`${TMP}/mistura.wav`).lufs;
  ff(['-i', `${TMP}/imagem.mp4`, '-i', `${TMP}/mistura.wav`, '-c:v', 'copy', '-af', `volume=${ganho.toFixed(2)}dB,alimiter=limit=0.79:level=0`, '-t', String(TOTAL), '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', saida]);
  console.log(JSON.stringify({ saida, ...volume(saida) }));
}

if (import.meta.main) montar(process.argv[2] ?? `${BASE}/para-ver/ensaio-v2-celular.mp4`);
