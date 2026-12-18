// Animatic do plano-sequência (projetos/natal/roteiro-v4.md): os quadros-chave na ordem da cadeia, com uma câmera
// virtual que não para, o clipe 13 na confissão, uma música só, ambiente contínuo, legendas e cartão.
// Só CPU, sem custo. Mídia em cenas/prova/ (fora do Git).
//
//   node scripts/montagem-sequencia.ts [saida.mp4]
//   node scripts/montagem-sequencia.ts folha [saida.jpg]    a cadeia de quadros na ordem, com tempo e conexões
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { LUFS_ALVO } from '../src/acabamento.ts';
import { CADEIA, FIM, TOMADAS, V4 } from './ensaio-prova.ts';
import { quebrar, volume } from './montagem-prova.ts';
import { cartaoFinal } from './quadros-prova.ts';
import { Faixa, TAU, acaso, arrasto, onda, parciais, trilha } from './som-prova.ts';

const BASE = 'cenas/prova', TMP = `${BASE}/tmp/sequencia`;
export const FONTE = 'C\\:/Windows/Fonts/segoeuib.ttf';
export const TRILHA = 'cenas/a7/audio/trilha_s7102.flac'; // original do estúdio, 100 bpm
const L = 720, A = 1280, FPS = 24;
/** Cor da cozinha antes de a luz acender. */
export const NOITE = ['eq=brightness=-0.13:contrast=0.85:saturation=0.45', 'colorbalance=rs=-0.14:bs=0.16:rm=-0.14:bm=0.14'];
const CLIQUE = 5.9;
export const CARTAO = 41.9;
export const TOTAL = 45;

/** Janela da câmera sobre um quadro: centro em fração do quadro e aproximação (1 = quadro inteiro). */
interface Janela { x: number; y: number; z: number }
type Chave = [t: number, j: Janela];
const j = (x: number, y: number, z: number): Janela => ({ x, y, z });

/**
 * Janela no quadro A que põe o ponto `pa` onde o quadro B, visto por `jb`, mostra o ponto `pb`, do mesmo tamanho.
 * `escala` = tamanho da coisa em B dividido pelo tamanho em A. É o que faz a conexão parecer movimento, e não troca.
 */
export function casar(jb: Janela, escala: number, pa: [number, number], pb: [number, number]): Janela {
  const z = jb.z * escala;
  return presa(j(pa[0] - (pb[0] - jb.x) / escala, pa[1] - (pb[1] - jb.y) / escala, z));
}
/** Mantém a janela dentro do quadro. */
function presa({ x, y, z }: Janela): Janela {
  const zz = Math.max(1, z), m = 0.5 / zz, limita = (v: number) => Math.min(1 - m, Math.max(m, v));
  return j(limita(x), limita(y), zz);
}

const INTEIRO = j(0.5, 0.5, 1);
// O que liga um quadro ao outro: prato (1d, 2a, 2b, 2c), rosto do cliente 1 (2c, 3a, 4b, 4d), rosto do Papai Noel (3b, clipe 13)
const pratoEm2a = j(0.45, 0.56, 1.12), chega2c = j(0.5, 0.52, 1.06), abre3 = j(0.5, 0.5, 1), fecha4 = j(0.48, 0.5, 1.03);
const confissao = casar(INTEIRO, 2.1, [0.76, 0.51], [0.58, 0.335]);
export const CAMERAS: Record<string, Chave[]> = {
  // Mesma câmera de 0a a 1d: desliza da bancada até o cliente 1 e, na conexão, desce até o prato
  flagrante: [[0, j(0.737, 0.6, 1.9)], [4.2, j(0.69, 0.6, 1.6)], [6.2, j(0.52, 0.54, 1.12)], [8.6, j(0.5, 0.51, 1.03)], [10.6, j(0.53, 0.52, 1.2)], [12.7, casar(pratoEm2a, 2.5, [0.59, 0.655], [0.43, 0.845])]],
  prato: [[12.1, j(0.46, 0.52, 1.02)], [12.7, pratoEm2a], [15.6, j(0.44, 0.6, 1.26)]],
  pergunta: [[15.2, casar(j(0.44, 0.6, 1.26), 1.5, [0.52, 0.755], [0.43, 0.845])], [17.4, j(0.52, 0.5, 1.12)], [19.6, j(0.5, 0.5, 1.02)]],
  garfada: [[19.1, chega2c], [21, j(0.47, 0.51, 1.16)], [23, casar(abre3, 1.6, [0.235, 0.46], [0.385, 0.47])]],
  mesa: [[22.5, abre3], [26, j(0.52, 0.505, 1.1)], [27.6, j(0.6, 0.54, 1.4)], [29.5, confissao]],
  volta: [[32.4, confissao], [33.8, j(0.58, 0.53, 1.35)], [35.2, abre3]],
  porta: [[34.7, casar(abre3, 1.7, [0.3625, 0.594], [0.385, 0.47])], [36.6, j(0.46, 0.53, 1.2)], [38.4, j(0.49, 0.51, 1.07)], [41.5, fecha4]],
  ceia: [[40.9, casar(fecha4, 1.25, [0.22, 0.46], [0.34, 0.594])], [43, j(0.49, 0.49, 1.06)], [TOTAL, INTEIRO]],
};

/** Pedaço da imagem, de `ini` a `fim` na linha do tempo; `funde` = quanto leva para surgir sobre o anterior. */
interface Peca { quadro?: string; camera?: string; escuro?: true; clipe?: string; de?: number; ini: number; fim: number; funde?: number }
export const PECAS: Peca[] = [
  { quadro: '0a', camera: 'flagrante', escuro: true, ini: 0, fim: 2.2 },
  { quadro: '1a', camera: 'flagrante', escuro: true, ini: 2.2, fim: 4.1, funde: 0.5 },
  { quadro: '1b', camera: 'flagrante', escuro: true, ini: 4.1, fim: CLIQUE, funde: 0.4 },
  { quadro: '1b', camera: 'flagrante', ini: CLIQUE, fim: 6.9 },
  { quadro: '1c', camera: 'flagrante', ini: 6.9, fim: 9.2, funde: 0.25 },
  { quadro: '1d', camera: 'flagrante', ini: 9.2, fim: 12.7, funde: 0.4 },
  { quadro: '2a', camera: 'prato', ini: 12.7, fim: 15.7, funde: 0.5 },
  { quadro: '2b', camera: 'pergunta', ini: 15.7, fim: 19.6, funde: 0.5 },
  { quadro: '2c', camera: 'garfada', ini: 19.6, fim: 23, funde: 0.5 },
  { quadro: '3a', camera: 'mesa', ini: 23, fim: 26.1, funde: 0.5 },
  { quadro: '3b', camera: 'mesa', ini: 26.1, fim: 29.5, funde: 0.5 },
  { clipe: '13', de: 1.2, ini: 29.5, fim: 32.9, funde: 0.4 },
  { quadro: '3c', camera: 'volta', ini: 32.9, fim: 35.2, funde: 0.5 },
  { quadro: '4b', camera: 'porta', ini: 35.2, fim: 38.2, funde: 0.5 },
  { quadro: '4c', camera: 'porta', ini: 38.2, fim: 41.4, funde: 0.35 },
  { quadro: '4d', camera: 'ceia', ini: 41.4, fim: TOTAL, funde: 0.5 },
];

/** Vozes provisórias: clipes da primeira versão, com a voz aprovada do personagem. Sem `clipe`, só legenda. */
const FALAS: { ini: number; fim: number; texto: string; clipe?: string; trecho?: [number, number] }[] = [
  { ini: 7.1, fim: 8.9, texto: 'Ho… ho… ho…?', clipe: '3', trecho: [1.45, 2.4] },
  { ini: 16.1, fim: 18, texto: 'Pra mim?' },
  { ini: 23.4, fim: 25.5, texto: 'Hmm… que delícia!' },
  { ini: 26.2, fim: 29, texto: 'É sempre leite com biscoito…' },
  // O som acompanha a boca: o clipe entra em 29,1 no segundo 1,2
  { ini: 29.36, fim: 32.4, texto: 'Ninguém nunca fez um prato pra mim.', clipe: '13', trecho: [1.56, 3.55] },
  { ini: 38.3, fim: 41.2, texto: 'Senta aí, que daqui ninguém sai sem comer!', clipe: '16', trecho: [0.22, 2.25] },
];

const ff = (a: string[]) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });

/** Som da cozinha sem interrupção (ar da sala, grilos e relógio) e o clique da luz. */
export function ambiente(f: Faixa, rnd: () => number, total: number, clique: number) {
  { let a = 0, b = 0; const r = acaso(3); f.somar(0, onda(total, (x) => { a += 0.02 * ((r() * 2 - 1) - a); b += 0.2 * ((r() * 2 - 1) - b); return (a * 4 + b * 0.25) * Math.min(1, (total - x) / 0.6); }), 0.009); }
  for (let s = 0.1; s < total - 0.5; s += 0.62 + rnd() * 0.12) for (let k = 0; k < 3; k++) f.somar(s + k * 0.045, onda(0.032, (x) => Math.sin(TAU * 4350 * x) * Math.sin(Math.PI * x / 0.032) ** 2), s < clique ? 0.02 : 0.008, 0.5);
  for (let s = 0.4, k = 0; s < total - 1; s += 0.75, k++) f.somar(s, onda(0.05, (x) => (Math.sin(TAU * (k % 2 ? 1750 : 2150) * x) * 0.6 + (rnd() * 2 - 1) * 0.5) * Math.exp(-170 * x)), 0.018, 0.35);
  f.somar(clique, onda(0.06, (x) => (rnd() * 2 - 1) * Math.exp(-420 * x) + 0.7 * Math.sin(TAU * 1900 * x) * Math.exp(-150 * x) + 0.6 * Math.sin(TAU * 320 * x) * Math.exp(-90 * x)), 0.42, -0.5);
}
export const passo = (f: Faixa, rnd: () => number, s: number, ganho = 0.14) => f.somar(s, onda(0.14, (x) => (Math.sin(TAU * 95 * x) + (rnd() * 2 - 1) * 0.25) * Math.exp(-38 * x)), ganho, 0.3);

function efeitos(saida: string) {
  const f = new Faixa(TOTAL), rnd = acaso(21);
  ambiente(f, rnd, TOTAL, CLIQUE);
  // Passos leves e o presente na bancada
  for (const s of [0.5, 1.3, 3.1, 3.9, 4.7]) passo(f, rnd, s);
  f.somar(2.3, onda(0.12, (x) => ((rnd() * 2 - 1) * 0.4 + Math.sin(TAU * 150 * x)) * Math.exp(-45 * x)), 0.2, 0.4);
  // Saco no chão, cadeira, garfo no prato
  f.somar(15.3, onda(0.3, (x) => (Math.sin(TAU * 70 * x) + (rnd() * 2 - 1) * 0.5) * Math.exp(-16 * x)), 0.3, 0.4);
  f.somar(19.1, arrasto(0.5, rnd), 0.4, 0.3);
  const louca = parciais(0.4, [[1240, 0.5, 22], [2780, 0.5, 18], [4330, 0.3, 22], [6100, 0.15, 30]]);
  for (const [s, g] of [[20.6, 0.14], [25.6, 0.1], [26, 0.07]] as const) f.somar(s, louca, g, 0.3);
  // Porta rangendo: abre antes de a câmera achar a família
  { let fase = 0; f.somar(33.6, onda(1.1, (x) => { fase += (300 + 190 * Math.sin(2.6 * x) + 25 * Math.sin(TAU * 11 * x)) / 48000; const d = fase % 1; return (d * 2 - 1) * Math.sin(Math.PI * x / 1.1) ** 0.7 * (0.6 + 0.4 * Math.sin(TAU * 23 * x)); }), 0.05, -0.6); }
  f.somar(41, arrasto(0.4, rnd), 0.22, 0); f.somar(41.4, arrasto(0.35, rnd), 0.18, 0.2);
  for (let k = 0; k < 4; k++) f.somar(CARTAO + 0.4 + k * 0.08, parciais(1.8, [[[1175, 1568, 1976, 3136][k]! / 2, 0.6, 3], [[1175, 1568, 1976, 3136][k]! * 1.38, 0.3, 5]]), 0.05, k * 0.2 - 0.3);
  f.sala(0.4);
  f.gravar(saida);
}

/** Curva suave (Catmull-Rom) que passa pelas chaves, como expressão do ffmpeg em `T`, o tempo do filme. */
export function curva(chaves: [number, number][]): string {
  const n = chaves.length, inclina = chaves.map(([t, v], i) => {
    const a = chaves[Math.max(0, i - 1)]!, b = chaves[Math.min(n - 1, i + 1)]!;
    const [antes, depois] = [(v - a[1]) / (t - a[0] || 1), (b[1] - v) / (b[0] - t || 1)];
    return i === 0 ? depois : i === n - 1 ? antes : antes * depois <= 0 ? 0 : (b[1] - a[1]) / (b[0] - a[0]);
  });
  return chaves.slice(1).reduceRight((resto, [t1, v1], i) => {
    const [t0, v0] = chaves[i]!, h = t1 - t0, d = v1 - v0, m0 = inclina[i]! * h, m1 = inclina[i + 1]! * h;
    const u = `clip((T-${t0})/${h.toFixed(4)},0,1)`, c = (x: number) => x.toFixed(5);
    return `if(lt(T,${t1}),${c(v0)}+${u}*(${c(m0)}+${u}*(${c(3 * d - 2 * m0 - m1)}+${u}*(${c(m0 + m1 - 2 * d)}))),${resto})`;
  }, chaves.at(-1)![1].toFixed(5));
}

/** Antes do clique: a lâmpada do quadro nasce acesa, então o vidro dela é apagado e a cozinha vira noite. */
function escurecer(id: string): string {
  const saida = `${TMP}/escuro-${id}.png`;
  const vidro = (k: number) => `exp(-pow(pow((X/W-0.525)/${0.052 / k},2)+pow((Y/H-0.326)/${0.037 / k},2),3))`;
  ff(['-i', `${V4}/${id}.png`, '-vf', [
    `scale=${L * 2}:${A * 2}:force_original_aspect_ratio=increase,crop=${L * 2}:${A * 2},format=yuv444p`,
    `geq=lum='lum(X,Y)*(1-0.55*${vidro(1)})':cb='128+(cb(X,Y)-128)*(1-0.7*${vidro(1)})':cr='128+(cr(X,Y)-128)*(1-0.7*${vidro(1)})'`,
    ...NOITE,
  ].join(','), '-frames:v', '1', saida]);
  return saida;
}

function imagem(saida: string) {
  const entradas: string[] = [], f: string[] = [`color=black:s=${L}x${A}:r=${FPS}:d=${TOTAL}[b0]`];
  const G = 4; // zoompan anda em pixels inteiros: ampliar antes evita o tremor
  PECAS.forEach((p, i) => {
    const entra = p.ini - (p.funde ?? 0), dur = p.fim - entra + 0.05, n = Math.ceil(dur * FPS);
    // Um arquivo por pedaço: tudo num comando só passa do limite de tamanho do Windows e da memória
    const arq = `${TMP}/p-${String(i).padStart(2, '0')}.mp4`, final = ['-an', '-frames:v', String(n), '-r', String(FPS), '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-crf', '10', '-preset', 'veryfast', arq];
    if (p.quadro) {
      const ch = CAMERAS[p.camera!]!, T = `(${entra.toFixed(4)}+on/${FPS})`;
      const expr = (de: (j: Janela) => number) => curva(ch.map(([t, w]) => [t, de(w)])).replaceAll('T', T);
      const lugar = (c: string, lado: string) => `clip(${c}*${lado}-${lado}/zoom/2,0,${lado}-${lado}/zoom)`;
      ff(['-i', p.escuro ? escurecer(p.quadro) : `${V4}/${p.quadro}.png`, '-vf', `scale=${L * G}:${A * G}:force_original_aspect_ratio=increase:flags=lanczos,crop=${L * G}:${A * G},zoompan=z='exp(${expr((w) => Math.log(w.z))})':x='${lugar(`(${expr((w) => w.x)})`, 'iw')}':y='${lugar(`(${expr((w) => w.y)})`, 'ih')}':d=${n}:s=${L}x${A}:fps=${FPS},setsar=1`, ...final]);
    } else {
      ff(['-i', `${BASE}/clipes/${p.clipe}.mp4`, '-vf', `trim=start=${p.de},setpts=PTS-STARTPTS,fps=${FPS},scale=${L}:${A}:force_original_aspect_ratio=increase:flags=lanczos,crop=${L}:${A},setsar=1,tpad=stop_mode=clone:stop_duration=1`, ...final]);
    }
    entradas.push('-i', arq);
    f.push(`[${i}:v]format=yuva420p${p.funde ? `,fade=t=in:d=${p.funde}:alpha=1` : ''},setpts=PTS-STARTPTS+${entra.toFixed(4)}/TB[p${i}]`);
    f.push(`[b${i}][p${i}]overlay=eof_action=pass:enable='between(t,${entra.toFixed(3)},${(p.fim + 0.04).toFixed(3)})'[b${i + 1}]`);
  });
  const pos: string[] = [];
  const texto = (nome: string, t: string, quando: string, y: number, tam: number) => t.split('\n').forEach((linha, k) => {
    const arq = `${TMP}/${nome}-${k}.txt`;
    writeFileSync(arq, linha);
    pos.push(`drawtext=fontfile='${FONTE}':textfile='${arq}':expansion=none:${quando}:x=(w-text_w)/2:y=${y + Math.round(k * tam * 1.28)}:fontsize=${tam}:fontcolor=white:borderw=4:bordercolor=black@0.85`);
  });
  texto('ensaio', 'ANIMATIC (quadros parados, só para ver ordem e ritmo)', `enable='lt(t,${CARTAO})'`, 24, 20);
  FALAS.forEach((x, i) => texto(`fala${i}`, quebrar(x.texto), `enable='between(t,${x.ini},${x.fim})'`, 985, 44));
  const { familia, aviso } = cartaoFinal();
  const surge = `enable='gte(t,${CARTAO})':alpha='min(1,(t-${CARTAO})/0.4)'`;
  texto('cartao', `Feliz Natal e\nmuitas felicidades!\nFamília ${familia}`, surge, 60, 46);
  texto('aviso', aviso, surge, A - 60, 24);
  f.push(`[b${PECAS.length}]${pos.join(',')},format=yuv420p[v]`);
  ff([...entradas, '-filter_complex', f.join(';'), '-map', '[v]', '-t', String(TOTAL), '-r', String(FPS), '-c:v', 'libx264', '-crf', '21', '-preset', 'medium', saida]);
}

/** A trilha dos 45 s, com o acorde final no cartão (41,9 s). */
export function musica(saida: string) {
  // Uma música só: 4 compassos (9,6 s) repetem a mesma harmonia, então as duas voltas não se notam.
  // Começa no segundo 5,1 do arquivo para o acorde final (28,2) cair junto com o cartão
  const volta = 9.6, desvio = 5.1, e1 = 14.302, e2 = 19.102, x = 0.03;
  trilha(TRILHA, [
    { em: 0, de: desvio, dur: e1 - desvio + x, entra: 0.8, sai: x },
    { em: e1 - desvio, de: e1 - volta, dur: e2 - e1 + volta + x, entra: x, sai: x },
    { em: e2 - desvio + volta, de: e2 - volta, dur: 30 - e2 + volta, entra: x, sai: 0.8 },
  ], TOTAL, saida);
}

export function montar(saida: string) {
  mkdirSync(TMP, { recursive: true });
  imagem(`${TMP}/imagem.mp4`);
  efeitos(`${TMP}/efeitos.wav`);
  musica(`${TMP}/musica.wav`);
  // Volume por trechos, em dB, ligado em linha reta: baixinho no escuro, abre no prato, recolhe na confissão, cresce no convite
  const pontos: [number, number][] = [[0, -24], [5.8, -22], [6.6, -17], [12.5, -15], [20, -14], [26, -19], [34.5, -19], [37.5, -15], [41.5, -9], [TOTAL, -9]];
  const nivel = pontos.slice(1).reduceRight((resto, [t1, v1], k) => { const [t0, v0] = pontos[k]!; return `if(lt(t,${t1}),${v0}+(${v1 - v0})*(t-${t0})/${t1 - t0},${resto})`; }, String(pontos.at(-1)![1]));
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
    `[1:a]volume='pow(10,(${nivel})/20)':eval=frame[m]`,
    ...vozes.map((v, i) => `[${i + 2}:a]adelay=${Math.round(v.em * 1000)}:all=1[f${i}]`),
    `[0:a][m]${vozes.map((_, i) => `[f${i}]`).join('')}amix=inputs=${vozes.length + 2}:normalize=0:duration=first[a]`,
  ].join(';');
  ff(['-i', `${TMP}/efeitos.wav`, '-i', `${TMP}/musica.wav`, ...vozes.flatMap((v) => ['-i', v.arq]), '-filter_complex', grafo, '-map', '[a]', '-ar', '48000', `${TMP}/mistura.wav`]);
  const ganho = LUFS_ALVO - volume(`${TMP}/mistura.wav`).lufs;
  ff(['-i', `${TMP}/imagem.mp4`, '-i', `${TMP}/mistura.wav`, '-c:v', 'copy', '-af', `volume=${ganho.toFixed(2)}dB,alimiter=limit=0.7:level=0`, '-t', String(TOTAL), '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', saida]);
  console.log(JSON.stringify({ saida, ...volume(saida) }));
}

/** A cadeia na ordem do filme: cada quadro é o fim de um trecho e o começo do seguinte. */
function folha(saida: string) {
  mkdirSync(TMP, { recursive: true });
  const ids = [...CADEIA.map((e) => e.de), FIM], col = 5, w = 396, h = 704, rodape = 92, emenda = TOMADAS.slice(1).map(([de]) => de);
  let t = 0;
  const f = ids.map((id, i) => {
    const elo = CADEIA[i], quando = t;
    t += elo?.seg ?? 0;
    const linhas = [`${i + 1}. ${id}   ${String(quando).replace('.', ',')} s${emenda.includes(id) ? '   EMENDA' : ''}`, elo ? `até o próximo: ${String(elo.seg).replace('.', ',')} s${elo.conexao ? ', CONEXÃO' : ''}` : 'fim, com o cartão'];
    const textos = linhas.map((s, k) => {
      const arq = `${TMP}/folha-${i}-${k}.txt`;
      writeFileSync(arq, s);
      return `drawtext=fontfile='${FONTE}':textfile='${arq}':expansion=none:x=10:y=${h + 10 + k * 40}:fontsize=${k ? 24 : 28}:fontcolor=${k && elo?.conexao ? '0xC04000' : 'black'}`;
    });
    return `[${i}:v]scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},setsar=1,pad=${w}:${h + rodape}:0:0:white,${textos.join(',')}[a${i}]`;
  });
  const grade = ids.map((_, i) => `${(i % col) * (w + 8)}_${Math.floor(i / col) * (h + rodape + 8)}`).join('|');
  ff([...ids.flatMap((id) => ['-i', `${V4}/${id}.png`]), '-filter_complex', `${f.join(';')};${ids.map((_, i) => `[a${i}]`).join('')}xstack=inputs=${ids.length}:layout=${grade}:fill=white`, '-frames:v', '1', '-q:v', '3', saida]);
  console.log(saida);
}

if (import.meta.main) {
  const [a, b] = process.argv.slice(2);
  if (a === 'folha') folha(b ?? `${BASE}/para-ver/cadeia-sequencia.jpg`);
  else montar(a ?? `${BASE}/para-ver/animatic-sequencia-celular.mp4`);
}
