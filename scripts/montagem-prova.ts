// Montagem do vídeo-prova de Natal (projetos/natal/roteiro-v3.md): clipes, imagens paradas, voz, música, efeitos,
// legendas e cartão. Só CPU. Tudo que é mídia fica em cenas/prova/ (fora do Git).
//
//   node scripts/montagem-prova.ts [saida.mp4]
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ALTURA, LARGURA, LUFS_ALVO, lerEbur128 } from '../src/acabamento.ts';
import { PLANOS, cartaoFinal, corDe } from './quadros-prova.ts';
import { efeitos, toques, trilha, type Tempos } from './som-prova.ts';

const BASE = 'cenas/prova';
const TMP = `${BASE}/tmp/montagem`;
const FPS = 24;
const FONTE = 'C\\:/Windows/Fonts/segoeuib.ttf';
const TRILHA = 'cenas/a7/audio/trilha_s7102.flac'; // original do estúdio, ACE-Step 1.5 (MIT), 100 bpm, sol maior

interface Corte {
  /** Arquivo em clipes/, quando não é o do próprio plano. */
  clipe?: string;
  /** Início do trecho dentro do clipe, em segundos. */
  de?: number;
  /** Filtro próprio, aplicado depois do corte. */
  filtro?: string;
  /** Aproximação na montagem: escala final (1.06 = 6%). Sem clipe, o plano é a imagem parada. */
  zoom?: number;
  /** Imagem parada em vez de clipe. */
  parado?: boolean;
  /** Congela o quadro depois de tantos segundos do plano. */
  congela?: number;
  /** Velocidade do trecho, imagem e voz juntas (a altura da voz não muda). */
  vel?: number;
  /** Trecho com fala, dentro do clipe: só ele entra na mistura. */
  fala?: [inicio: number, fim: number];
}

const CLIQUE = 1.5;
// A lâmpada do quadro já nasce acesa: antes do clique, escurece só o vidro dela (posição no clipe de 720x1280)
const VIDRO = 'exp(-pow(pow((X-379)/37,2)+pow((Y-420)/45,2),3))';
export const lampadaApagada = (clique: number) => `geq=lum='lum(X,Y)*(1-0.5*${VIDRO})':cb='128+(cb(X,Y)-128)*(1-0.8*${VIDRO.replaceAll('X-', '2*X-').replaceAll('Y-', '2*Y-')})':cr='128+(cr(X,Y)-128)*(1-0.8*${VIDRO.replaceAll('X-', '2*X-').replaceAll('Y-', '2*Y-')})':enable='lt(t,${clique})'`;

/** Trechos escolhidos depois de ver os clipes quadro a quadro. */
export const CORTES: Record<string, Corte> = {
  // No escuro, meia velocidade até o clique; ele se assusta logo depois que a luz acende
  1: { de: 0, filtro: `setpts='if(lt(T,0.7),PTS*${CLIQUE}/0.7,PTS+${(CLIQUE - 0.7).toFixed(2)}/TB)',${lampadaApagada(CLIQUE)},eq=brightness=-0.09:saturation=0.5:enable='lt(t,${CLIQUE})',colorbalance=rs=-0.14:bs=0.16:rm=-0.12:bm=0.12:enable='lt(t,${CLIQUE})'` },
  2: { de: 0.5 },
  3: { de: 0.95, fala: [1.45, 2.4] },
  4: { de: 0.3 },
  5: { de: 1.78, fala: [2.16, 3.82] },
  6: { parado: true, zoom: 1.09 },
  '7a': { de: 0.4 },
  '7b': { parado: true, zoom: 1.04 },
  // A frase é cortada em "inteiro" pela sobrancelha do plano 9; 10% mais rápido para caber sem perder a pausa depois de "Filho"
  8: { de: 0.14, vel: 1.1, fala: [0.15, 2.79] },
  9: { de: 0.15 },
  10: { parado: true, zoom: 1.05 },
  11: { de: 1.22, fala: [1.56, 3.95] },
  12: { de: 1.6 },
  13: { de: 1.2, fala: [1.56, 3.55] },
  14: { de: 1.85, congela: 1.12, zoom: 1.02 },
  '15a': { de: 1 },
  '15b': { de: 0 },
  // Depois de 2,95 s ele lê em voz alta a dica de pronúncia do pedido: fica fora
  16: { de: 0.1, fala: [0.22, 2.25] },
  17: { clipe: '15b', de: 1.75 },
  18: { de: 1.6, congela: 1.4, zoom: 1.06 },
};

const plano = (id: string) => PLANOS.find((p) => p.id === id)!;
export const TEMPOS: Tempos = {
  total: PLANOS.at(-1)!.fim, clique: CLIQUE, cadeira: 8.62, mesa: plano('6').ini, pilha: plano('7b').ini, seguraNota: plano('9').ini, corte: plano('10').ini,
  fimConfissao: 23.55, sorriso: plano('14').ini, porta: plano('15a').ini, abre: plano('16').ini, cartao: 33.2,
};

/** Quadros de cada plano, arredondando o acumulado para a soma bater com a duração total. */
export const quadrosDoPlano = (p: { ini: number; fim: number }): number => Math.round(p.fim * FPS) - Math.round(p.ini * FPS);

const ff = (args: string[]) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });
const duracao = (arq: string) => Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0', arq], { encoding: 'utf8' }));
export function volume(arq: string, filtro = ''): { lufs: number; picoDb: number } {
  const r = spawnSync('ffmpeg', ['-nostdin', '-hide_banner', '-i', arq, '-vn', '-af', `${filtro}ebur128=peak=true:framelog=quiet`, '-f', 'null', '-'], { encoding: 'utf8' });
  return lerEbur128(r.stderr);
}

function segmento(id: string): string {
  const p = plano(id), c = CORTES[id]!, n = quadrosDoPlano(p), saida = `${TMP}/v-${id}.mp4`;
  const clipe = `${BASE}/clipes/${c.clipe ?? id}.mp4`;
  const parado = c.parado || !existsSync(clipe);
  if (parado && !c.parado) console.log(`plano ${id}: clipe ainda não existe, entra a imagem parada`);
  const f: string[] = [];
  if (!parado) {
    f.push(`trim=start=${c.de ?? 0}`, 'setpts=PTS-STARTPTS');
    if (c.vel) f.push(`setpts=PTS/${c.vel}`);
    if (c.filtro) f.push(c.filtro);
    f.push(`fps=${FPS}`);
    if (c.congela) f.push(`trim=end=${c.congela}`, 'setpts=PTS-STARTPTS');
    // Se o trecho acabar antes do plano, segura o último quadro
    f.push('tpad=stop_mode=clone:stop_duration=3');
    const usado = (c.congela ?? n / FPS) * (c.vel ?? 1);
    if (!c.filtro && (c.de ?? 0) + usado > duracao(clipe) + 0.05) console.log(`plano ${id}: o clipe acaba ${((c.de ?? 0) + usado - duracao(clipe)).toFixed(2)} s antes do corte`);
  }
  const cor = corDe(id).replace(/^,/, '');
  if (cor) f.push(cor);
  f.push(`scale=${LARGURA}:${ALTURA}:force_original_aspect_ratio=increase:flags=lanczos`, `crop=${LARGURA}:${ALTURA}`, 'setsar=1');
  const z = c.zoom ?? (parado ? 1.04 : 1);
  // zoompan trabalha em pixels inteiros: ampliar antes evita o tremor
  if (z !== 1) f.push(`scale=${LARGURA * 3}:-2:flags=bicubic`, `zoompan=z='1+${(z - 1).toFixed(3)}*on/${n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${LARGURA}x${ALTURA}:fps=${FPS}`);
  if (!parado) f.push('unsharp=5:5:0.35');
  f.push('format=yuv420p');
  ff([...(parado ? ['-loop', '1', '-framerate', String(FPS), '-i', `${BASE}/quadros/${id}.png`] : ['-i', clipe]), '-an', '-vf', f.join(','), '-frames:v', String(n), '-r', String(FPS), '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', saida]);
  return saida;
}

export const quebrar = (s: string, max = 22): string => {
  if (s.length <= max) return s;
  const pal = s.split(' ');
  let melhor = 1;
  for (let k = 1; k < pal.length; k++) if (Math.abs(pal.slice(0, k).join(' ').length - s.length / 2) < Math.abs(pal.slice(0, melhor).join(' ').length - s.length / 2)) melhor = k;
  return `${pal.slice(0, melhor).join(' ')}\n${pal.slice(melhor).join(' ')}`;
};

function textos(): string {
  const f: string[] = [];
  const escrever = (nome: string, texto: string, quando: string, y: string, tam: number, borda = 6) => {
    // Uma linha por filtro: cada uma sai centralizada e sem caractere de quebra aparecendo
    texto.split('\n').forEach((linha, k) => {
      const arq = `${TMP}/${nome}-${k}.txt`;
      writeFileSync(arq, linha);
      f.push(`drawtext=fontfile='${FONTE}':textfile='${arq}':expansion=none:${quando}:x=(w-text_w)/2:y=${y}+${Math.round(k * tam * 1.28)}:fontsize=${tam}:fontcolor=white:borderw=${borda}:bordercolor=black@0.85`);
    });
  };
  for (const p of PLANOS) {
    const c = CORTES[p.id]!;
    if (!p.fala) continue;
    const noVideo = (s: number) => p.ini + (s - (c.de ?? 0)) / (c.vel ?? 1);
    const ini = Math.max(p.ini, noVideo(c.fala?.[0] ?? c.de ?? 0));
    // Fica até o corte; a confissão sai antes, para o olhar dele ficar limpo
    const fim = p.id === '13' ? p.ini + 2.9 : Math.max(p.fim, noVideo(c.fala?.[1] ?? 0) - 0.1);
    escrever(`leg-${p.id}`, quebrar(p.fala), `enable='between(t,${ini.toFixed(2)},${(fim - 0.02).toFixed(2)})'`, '1330', 66);
  }
  const { texto, aviso } = cartaoFinal();
  const surge = `enable='gte(t,${TEMPOS.cartao})':alpha='min(1,(t-${TEMPOS.cartao})/0.3)'`;
  escrever('cartao', texto, surge, '200', 62);
  escrever('aviso', aviso, surge, 'h-230', 38, 4);
  return f.join(',');
}

function vozes(): { arq: string; em: number }[] {
  const r: { arq: string; em: number }[] = [];
  for (const p of PLANOS) {
    const c = CORTES[p.id]!, clipe = `${BASE}/clipes/${p.id}.mp4`;
    if (!c.fala || !existsSync(clipe)) continue;
    const vel = c.vel ?? 1, [a, b] = c.fala, d = (b - a) / vel, arq = `${TMP}/voz-${p.id}.wav`;
    // A confissão começa forte e termina sussurrada: aproxima as duas pontas
    const nivela = p.id === '13' ? ',acompressor=threshold=0.06:ratio=3:attack=5:release=120' : '';
    const limpo = `atrim=${a}:${b},asetpts=PTS-STARTPTS${vel === 1 ? '' : `,atempo=${vel}`},highpass=f=65${nivela},afade=t=in:d=0.04,afade=t=out:st=${(d - 0.12).toFixed(3)}:d=0.12`;
    // Trecho curto: mede repetido, porque a norma ignora menos de 0,4 s
    const v = volume(clipe, `${limpo},aloop=loop=5:size=${Math.round(d * 48000)},`);
    const alvo = p.id === '13' ? -18.5 : p.id === '3' ? -18 : -16; // a confissão é mais baixa de propósito
    ff(['-i', clipe, '-vn', '-af', `aresample=48000,${limpo},volume=${(alvo - v.lufs).toFixed(2)}dB,alimiter=limit=0.7:level=0`, '-ac', '2', '-ar', '48000', arq]);
    const em = p.ini + (a - (c.de ?? 0)) / vel;
    r.push({ arq, em });
    console.log(`voz ${p.id}: ${v.lufs.toFixed(1)} LUFS -> ${alvo}, de ${em.toFixed(2)} a ${(em + d).toFixed(2)} s`);
  }
  return r;
}

export function montar(saida: string): void {
  mkdirSync(TMP, { recursive: true });
  mkdirSync(dirname(saida), { recursive: true });
  const segs = PLANOS.map((p) => segmento(p.id));
  writeFileSync(`${TMP}/lista.txt`, segs.map((s) => `file '${s.split('/').at(-1)}'`).join('\n'));

  efeitos(TEMPOS, `${TMP}/efeitos.wav`);
  toques(TEMPOS, `${TMP}/toques.wav`);
  // O último acorde da trilha (28,2 s do arquivo) cai junto com o cartão
  const acorde = 28.2, abre = TEMPOS.abre;
  trilha(TRILHA, [
    { em: TEMPOS.mesa - 0.1, de: 2.302, dur: TEMPOS.seguraNota - TEMPOS.mesa + 0.12, entra: 0.02, sai: 0.06 },
    { em: abre, de: acorde - (TEMPOS.cartao - abre), dur: TEMPOS.total - abre, entra: 0.12, sai: 0.5 },
  ], TEMPOS.total, `${TMP}/musica.wav`);

  const vz = vozes();
  const entradas = [`${TMP}/efeitos.wav`, `${TMP}/toques.wav`, `${TMP}/musica.wav`, ...vz.map((v) => v.arq)];
  const n = vz.length;
  const grafo = [
    ...vz.map((v, i) => `[${i + 3}:a]adelay=${Math.round(v.em * 1000)}:all=1,apad,atrim=0:${TEMPOS.total}[f${i}]`),
    `${vz.map((_, i) => `[f${i}]`).join('')}amix=inputs=${n}:normalize=0,asplit=2[voz][chave]`,
    // A música abaixa sozinha quando ele fala
    `[2:a]volume=-9dB[mus];[mus][chave]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=260[musb]`,
    `[0:a][1:a][musb][voz]amix=inputs=4:normalize=0[a]`,
  ].join(';');
  ff([...entradas.flatMap((e) => ['-i', e]), '-filter_complex', grafo, '-map', '[a]', '-ar', '48000', `${TMP}/mistura.wav`]);
  const m = volume(`${TMP}/mistura.wav`);
  const ganho = LUFS_ALVO - m.lufs;
  ff(['-f', 'concat', '-safe', '0', '-i', `${TMP}/lista.txt`, '-i', `${TMP}/mistura.wav`, '-vf', textos(), '-af', `volume=${ganho.toFixed(2)}dB,aresample=192000,alimiter=limit=0.79:level=0:attack=3:release=60,aresample=48000`,
    '-t', String(TEMPOS.total), '-c:v', 'libx264', '-crf', '18', '-preset', 'slow', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', saida]);
  const v = volume(saida);
  console.log(JSON.stringify({ saida, duracao: duracao(saida), lufs: v.lufs, picoDb: v.picoDb }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) montar(process.argv[2] ?? `${BASE}/para-ver/video-prova-v1.mp4`);
