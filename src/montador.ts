// Executa uma montagem resolvida (src/montagem.ts) com o ffmpeg. Só CPU, sem rede e sem custo.
// Os textos do pedido vão sempre por arquivo, com expansion=none: nunca entram na linha de filtros.
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { LUFS_ALVO } from './acabamento.ts';
import type { Letreiro, Resolvida } from './montagem.ts';
import { Faixa, TAU, acaso, curva, onda, parciais, passo, trilha, volume } from './som.ts';

const FONTE = 'C\\:/Windows/Fonts/segoeuib.ttf';
const ff = (a: string[]) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });

/** Cortes secos, sem fusão. Cada plano sai com o número exato de quadros da linha do tempo. */
function imagem(m: Resolvida, tmp: string, saida: string): void {
  const nomes = m.planos.map((p, i) => {
    const nome = `p-${String(i).padStart(2, '0')}.mp4`, v = (p.ate - p.de) / p.n;
    ff(['-i', p.arquivo, '-vf', `${p.filtro ? `${p.filtro},` : ''}select='between(n,${p.de},${p.ate - 1})',setpts=(N/${v.toFixed(5)})/${m.fps}/TB,fps=${m.fps}:round=near,scale=720:1280:flags=lanczos,setsar=1,tpad=stop_mode=clone:stop_duration=3,format=yuv420p`, '-an', '-frames:v', String(p.n), '-r', String(m.fps), '-c:v', 'libx264', '-crf', '8', '-preset', 'veryfast', `${tmp}/${nome}`]);
    return nome;
  });
  writeFileSync(`${tmp}/lista.txt`, nomes.map((n) => `file '${n}'`).join('\n'));
  ff(['-f', 'concat', '-safe', '0', '-i', `${tmp}/lista.txt`, '-c', 'copy', saida]);
}

/** Ar da sala bem baixo, só para o silêncio não virar buraco. */
function ar(f: Faixa, total: number): void {
  let a = 0, b = 0; const r = acaso(3);
  f.somar(0, onda(total, (x) => { a += 0.02 * ((r() * 2 - 1) - a); b += 0.2 * ((r() * 2 - 1) - b); return (a * 4 + b * 0.25) * Math.min(1, (total - x) / 0.6); }), 0.009);
}

type Efeito = (rnd: () => number) => Float64Array;
const EFEITOS: Record<Exclude<Resolvida['sons'][number]['tipo'], 'passo'>, Efeito> = {
  clique: (rnd) => onda(0.06, (x) => (rnd() * 2 - 1) * Math.exp(-420 * x) + 0.7 * Math.sin(TAU * 1900 * x) * Math.exp(-150 * x) + 0.6 * Math.sin(TAU * 320 * x) * Math.exp(-90 * x)),
  pousar: (rnd) => onda(0.12, (x) => ((rnd() * 2 - 1) * 0.4 + Math.sin(TAU * 150 * x)) * Math.exp(-45 * x)),
  louca: () => parciais(0.4, [[1240, 0.5, 22], [2780, 0.5, 18], [4330, 0.3, 22], [6100, 0.15, 30]]),
};

/** Uma camada só do começo ao fim: ar da sala e música atravessam todos os cortes; só a voz vem dos clipes. */
function som(m: Resolvida, tmp: string, saida: string): void {
  const f = new Faixa(m.total), rnd = acaso(m.semente);
  ar(f, m.total);
  for (const s of m.sons) {
    if (s.tipo === 'passo') passo(f, rnd, s.em, s.ganho, s.pan);
    else f.somar(s.em, EFEITOS[s.tipo](rnd), s.ganho, s.pan);
  }
  f.sala(0.4);
  f.gravar(`${tmp}/efeitos.wav`);
  trilha(m.musica.arquivo, m.musica.trechos, m.total, `${tmp}/musica.wav`);

  const vozes = m.falas.map(({ arquivo, som: [a, b], em, lufs }, i) => {
    const arq = `${tmp}/voz-${i}.wav`, d = b - a;
    const corte = `atrim=${a}:${b},asetpts=PTS-STARTPTS,highpass=f=65,acompressor=threshold=0.08:ratio=2.5:attack=5:release=120,afade=t=in:d=0.04,afade=t=out:st=${(d - 0.12).toFixed(3)}:d=0.12`;
    const medido = volume(arquivo, `aresample=48000,${corte},aloop=loop=5:size=${Math.round(d * 48000)},`).lufs;
    ff(['-i', arquivo, '-vn', '-af', `aresample=48000,${corte},volume=${(lufs - medido).toFixed(2)}dB,alimiter=limit=0.7:level=0`, '-ac', '2', '-ar', '48000', arq]);
    return { arq, em };
  });
  const nivel = curva(m.musica.niveis).replaceAll('T', 't');
  const grafo = [`[1:a]volume='pow(10,(${nivel})/20)':eval=frame[m]`, ...vozes.map((v, i) => `[${i + 2}:a]adelay=${Math.round(v.em * 1000)}:all=1[f${i}]`), `[0:a][m]${vozes.map((_, i) => `[f${i}]`).join('')}amix=inputs=${vozes.length + 2}:normalize=0:duration=first[a]`].join(';');
  ff(['-i', `${tmp}/efeitos.wav`, '-i', `${tmp}/musica.wav`, ...vozes.flatMap((v) => ['-i', v.arq]), '-filter_complex', grafo, '-map', '[a]', '-ar', '48000', `${tmp}/mistura.wav`]);
  ff(['-i', `${tmp}/mistura.wav`, '-af', `volume=${(LUFS_ALVO - volume(`${tmp}/mistura.wav`).lufs).toFixed(2)}dB,alimiter=limit=0.7:level=0`, '-ar', '48000', saida]);
}

/** Legendas e cartão escritos no tamanho final, para a letra sair nítida em todas as versões. */
function acabar(m: Resolvida, tmp: string, largura: number, saida: string): void {
  const k = largura / 720, filtros: string[] = largura === 720 ? [] : [`scale=${largura}:${largura * 16 / 9}:flags=lanczos`, 'unsharp=5:5:0.45:5:5:0'];
  const escrever = (l: Letreiro, nome: string, quando: string): void => l.linhas.forEach((s, i) => {
    const arq = `${tmp}/${nome}-${i}.txt`;
    writeFileSync(arq, s.texto);
    filtros.push(`drawtext=fontfile='${FONTE}':textfile='${arq}':expansion=none:${quando}:x=(w-text_w)/2:y=${Math.round((l.y + i * l.tamanho * 1.28) * k)}:fontsize=${Math.round(s.tamanho * k)}:fontcolor=white:borderw=${Math.round(4 * k)}:bordercolor=black@0.85`);
  });
  m.legendas.forEach((l, i) => escrever(l, `fala${i}`, `enable='between(t,${l.de.toFixed(2)},${l.ate!.toFixed(2)})'`));
  m.fechos.forEach((l, i) => escrever(l, `fecho${i}`, `enable='gte(t,${l.de})':alpha='min(1,(t-${l.de})/0.4)'`));
  ff(['-i', `${tmp}/base.mp4`, '-i', `${tmp}/som.wav`, '-vf', `${filtros.join(',')},format=yuv420p`, '-map', '0:v', '-map', '1:a', '-t', m.total.toFixed(3), '-c:v', 'libx264', '-crf', largura === 720 ? '21' : '18', '-preset', 'medium', '-c:a', 'aac', '-b:a', largura === 720 ? '128k' : '192k', '-movflags', '+faststart', saida]);
}

/**
 * Monta o filme nas larguras pedidas. `tmp` é só deste filme, em caminho relativo e sem aspas (vai na linha de
 * filtros), e é apagado no fim, porque guarda os textos do cliente.
 */
export function montar(m: Resolvida, saidas: { largura: number; arquivo: string }[], tmp: string): void {
  if (!/^[\w./-]+$/.test(tmp)) throw new Error('pasta temporária com caractere não aceito');
  mkdirSync(tmp, { recursive: true });
  try {
    imagem(m, tmp, `${tmp}/base.mp4`);
    som(m, tmp, `${tmp}/som.wav`);
    for (const s of saidas) { mkdirSync(dirname(s.arquivo), { recursive: true }); acabar(m, tmp, s.largura, s.arquivo); }
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}
