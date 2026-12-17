// Entrega A7d: junta as tomadas num vídeo vertical com legendas, cor uniforme, mixagem a -14 LUFS e aviso de IA.
// Só CPU (libx264, 4 threads): não usa a placa nem o ComfyUI.
//
//   node scripts/acabamento.ts <projeto.json> <saida.mp4>
//
// O projeto (tomadas, legendas, música, efeitos, aviso) está descrito em docs/acabamento.md. Grava ao lado da saída um
// <saida>.relatorio.json com o que foi medido e decidido.
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ALTURA, LARGURA, LUFS_ALVO, LUFS_FALA, LUFS_MUSICA, PICO_LIMITE_DB,
  dentroDaRaiz, filtroDeAudio, gammasDeLuz, ganhoDaFaixa, lerEbur128, lerProjeto, montarAss,
  type Entrada, type Luz, type Projeto, type Volume,
} from '../src/acabamento.ts';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const COMUM = ['-nostdin', '-hide_banner', '-filter_threads', '4', '-filter_complex_threads', '4'];
// Só arquivos locais: um "vídeo" que seja lista de reprodução não pode buscar nada na rede.
const entrada = (arquivo: string): string[] => ['-protocol_whitelist', 'file', '-threads', '4', '-i', arquivo];

function ffmpeg(args: string[], cwd: string): string {
  const r = spawnSync('ffmpeg', [...COMUM, ...args], { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`ffmpeg falhou (${r.status}): ${(r.stderr ?? String(r.error)).slice(-2000)}`);
  return r.stderr;
}

interface Midia { duracao: number; temAudio: boolean; temVideo: boolean; semMatriz: boolean }
function sondar(arquivo: string): Midia {
  if (!existsSync(arquivo)) throw new Error(`arquivo não encontrado: ${arquivo}`);
  const j = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-protocol_whitelist', 'file',
    '-show_entries', 'stream=codec_type,duration,color_space:format=duration', '-of', 'json', arquivo], { encoding: 'utf8' }));
  const video = j.streams.find((s: { codec_type: string }) => s.codec_type === 'video');
  const duracao = Number(video?.duration ?? j.format.duration);
  if (!(duracao > 0)) throw new Error(`sem duração: ${arquivo}`);
  return { duracao, semMatriz: !video?.color_space || video.color_space === 'unknown', temVideo: !!video, temAudio: j.streams.some((s: { codec_type: string }) => s.codec_type === 'audio') };
}

const medirVolume = (arquivo: string, cwd: string): Volume =>
  lerEbur128(ffmpeg([...entrada(arquivo), '-vn', '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], cwd));

/** Luz média do primeiro e do último meio segundo, que são o que se compara no corte. */
function medirLuz(arquivo: string, cwd: string): Luz {
  ffmpeg([...entrada(arquivo), '-an', '-vf', 'fps=8,scale=270:-2,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=luz.txt', '-f', 'null', '-'], cwd);
  const v = [...readFileSync(join(cwd, 'luz.txt'), 'utf8').matchAll(/YAVG=([\d.]+)/g)].map((m) => Number(m[1]));
  if (v.length === 0) throw new Error(`não consegui medir a luz de ${arquivo}`);
  const media = (a: number[]): number => a.reduce((x, y) => x + y, 0) / a.length;
  return { inicio: media(v.slice(0, 4)), fim: media(v.slice(-4)) };
}

/** Mistura o áudio, leva o total a -14 LUFS com limitador e devolve o WAV pronto e o ganho usado. */
function montarAudio(p: Projeto, midias: Midia[], duracoes: number[], tmp: string, notas: string[]): string {
  const entradas: string[] = [];
  let n = 0;
  const abrir = (arquivo: string, ganhoDb: number): Entrada => { entradas.push(...entrada(arquivo)); return { indice: n++, ganhoDb }; };

  const falas = p.tomadas.map((t, i) => {
    const arquivo = t.fala ?? (midias[i].temAudio ? t.arquivo : undefined);
    if (!arquivo) { notas.push(`${t.id}: sem faixa de áudio`); return null; }
    if (t.fala && !sondar(t.fala).temAudio) throw new Error(`fala sem áudio: ${t.fala}`);
    const v = medirVolume(arquivo, tmp);
    const ganho = ganhoDaFaixa(v, LUFS_FALA, t.manterAudioFraco);
    if (ganho === null) { notas.push(`${t.id}: áudio quase mudo (${v.lufs} LUFS), deixado de fora para não amplificar ruído`); return null; }
    notas.push(`${t.id}: fala a ${v.lufs} LUFS, ganho ${ganho} dB`);
    return abrir(arquivo, ganho);
  });

  const extra = (arquivo: string, alvo: number | null, volumeDb: number, nome: string): Entrada | null => {
    if (!sondar(arquivo).temAudio) throw new Error(`sem áudio: ${arquivo}`);
    const v = medirVolume(arquivo, tmp);
    const base = alvo === null ? 0 : ganhoDaFaixa(v, alvo);
    if (base === null || v.lufs <= -69) { notas.push(`${nome}: quase mudo (${v.lufs} LUFS), deixado de fora`); return null; }
    notas.push(`${nome}: ${v.lufs} LUFS, ganho ${base + volumeDb} dB`);
    return abrir(arquivo, base + volumeDb);
  };

  let musica: (Entrada & { inicio: number }) | undefined;
  if (p.musica) {
    const e = extra(p.musica.arquivo, LUFS_MUSICA, p.musica.volumeDb, 'música');
    if (e) musica = { ...e, inicio: p.musica.inicio };
  }
  // Efeitos curtos não têm loudness integrado confiável: entram no nível do arquivo, ajustado por volumeDb.
  const efeitos = p.efeitos.flatMap((f) => {
    const i = p.tomadas.findIndex((t) => t.id === f.tomada);
    const e = extra(f.arquivo, null, f.volumeDb, `efeito em ${f.tomada}`);
    return e ? [{ ...e, inicio: duracoes.slice(0, i).reduce((a, b) => a + b, 0) + f.inicio }] : [];
  });

  const grafo = filtroDeAudio({ falas, duracoes, musica, efeitos });
  ffmpeg([...entradas, '-filter_complex', grafo, '-map', '[mix]', '-c:a', 'pcm_f32le', '-y', join(tmp, 'mix.wav')], tmp);

  const mix = medirVolume(join(tmp, 'mix.wav'), tmp);
  if (mix.lufs <= -69) { notas.push('mixagem sem som: volume não ajustado'); return join(tmp, 'mix.wav'); }
  let ganho = LUFS_ALVO - mix.lufs;
  const limite = (10 ** (PICO_LIMITE_DB / 20)).toFixed(4);
  for (let tentativa = 0; tentativa < 4; tentativa++) {
    // Limitador a 192 kHz para segurar também o pico entre amostras.
    const af = `volume=${ganho.toFixed(2)}dB,aresample=192000,alimiter=limit=${limite}:level=disabled:attack=5:release=60,aresample=48000`;
    ffmpeg([...entrada(join(tmp, 'mix.wav')), '-af', af, '-c:a', 'pcm_f32le', '-y', join(tmp, 'final.wav')], tmp);
    const r = medirVolume(join(tmp, 'final.wav'), tmp);
    if (Math.abs(r.lufs - LUFS_ALVO) <= 0.3) break;
    ganho += LUFS_ALVO - r.lufs;
  }
  notas.push(`mixagem a ${mix.lufs} LUFS, ganho total ${ganho.toFixed(1)} dB`);
  return join(tmp, 'final.wav');
}

export function acabar(arquivoProjeto: string, arquivoSaida: string): { volume: Volume; notas: string[] } {
  const saida = dentroDaRaiz(RAIZ, arquivoSaida);
  if (extname(saida).toLowerCase() !== '.mp4') throw new Error('a saída deve ser um .mp4');
  const p = lerProjeto(JSON.parse(readFileSync(dentroDaRaiz(RAIZ, arquivoProjeto), 'utf8')), RAIZ);
  const fontesDeEntrada = p.tomadas.flatMap((t) => [t.arquivo, t.fala]).concat(p.musica?.arquivo, p.efeitos.map((e) => e.arquivo));
  if (fontesDeEntrada.some((a) => a?.toLowerCase() === saida.toLowerCase())) throw new Error('a saída não pode sobrescrever uma entrada');

  const midias = p.tomadas.map((t) => sondar(t.arquivo));
  if (midias.some((m) => !m.temVideo)) throw new Error('toda tomada precisa de vídeo');
  const quadros = midias.map((m) => Math.round(m.duracao * p.fps));
  const duracoes = quadros.map((q) => q / p.fps);

  mkdirSync(join(RAIZ, 'data'), { recursive: true });
  const tmp = mkdtempSync(join(RAIZ, 'data', 'acabamento-')).replaceAll('\\', '/');
  try {
    const notas: string[] = [];
    // Legendas e fonte vão para a pasta de trabalho: o filtro recebe nomes relativos e nada precisa de escape.
    mkdirSync(join(tmp, 'fontes'));
    if (!/\.(ttf|otf)$/i.test(p.fonte.arquivo)) throw new Error('a fonte deve ser .ttf ou .otf');
    copyFileSync(p.fonte.arquivo, join(tmp, 'fontes', `fonte${extname(p.fonte.arquivo)}`));
    writeFileSync(join(tmp, 'legendas.ass'), montarAss(p, duracoes), 'utf8');

    const luzes = p.tomadas.map((t) => medirLuz(t.arquivo, tmp));
    const gammas = gammasDeLuz(luzes);
    const cores = p.tomadas.map((t, i) => ({ gamma: t.cor?.gamma ?? gammas[i], saturacao: t.cor?.saturacao ?? 1 }));
    p.tomadas.forEach((t, i) => notas.push(`${t.id}: luz ${luzes[i].inicio.toFixed(1)} no começo e ${luzes[i].fim.toFixed(1)} no fim, gamma ${cores[i].gamma}`));

    const audio = montarAudio(p, midias, duracoes, tmp, notas);

    const video = p.tomadas.map((_, i) =>
      // Matriz fixa em cada tomada: sem isso, juntar uma sem marcação com uma bt709 converte as cores e muda a pele.
      // Sem marcação é tratada como bt709, que é como os reprodutores mostram vídeo HD.
      `[${i}:v]fps=${p.fps},${midias[i].semMatriz ? 'setparams=colorspace=bt709,' : ''}` +
      `scale=${LARGURA}:${ALTURA}:force_original_aspect_ratio=increase:flags=lanczos:out_range=tv:out_color_matrix=bt709,` +
      `crop=${LARGURA}:${ALTURA},setsar=1,format=yuv420p,eq=gamma=${cores[i].gamma}:saturation=${cores[i].saturacao},` +
      `tpad=stop_mode=clone:stop_duration=1,trim=end_frame=${quadros[i]},setpts=PTS-STARTPTS[v${i}]`);
    video.push(`${p.tomadas.map((_, i) => `[v${i}]`).join('')}concat=n=${p.tomadas.length}:v=1:a=0,` +
      'setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709,ass=legendas.ass:fontsdir=fontes[v]');

    mkdirSync(dirname(saida), { recursive: true });
    ffmpeg([
      ...p.tomadas.flatMap((t) => entrada(t.arquivo)), ...entrada(audio),
      '-filter_complex', video.join(';'), '-map', '[v]', '-map', `${p.tomadas.length}:a`,
      '-c:v', 'libx264', '-threads', '4', '-preset', 'medium', '-crf', '18', '-maxrate', '20M', '-bufsize', '30M',
      '-profile:v', 'high', '-level:v', '4.2', '-pix_fmt', 'yuv420p', '-g', String(p.fps * 2),
      '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-map_metadata', '-1',
      '-metadata', `comment=${p.aviso.texto}`, '-movflags', '+faststart', '-y', saida,
    ], tmp);

    const volume = medirVolume(saida, tmp);
    writeFileSync(`${saida}.relatorio.json`, JSON.stringify({ volume, duracoes, fps: p.fps, notas }, null, 2));
    return { volume, notas };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [projeto, saida] = process.argv.slice(2);
  if (!projeto || !saida) { console.log('uso: node scripts/acabamento.ts <projeto.json> <saida.mp4>'); process.exit(1); }
  const r = acabar(projeto, saida);
  console.log(r.notas.join('\n'));
  console.log(`saída: ${r.volume.lufs} LUFS, pico ${r.volume.picoDb} dBFS`);
  if (r.volume.lufs > -69 && (Math.abs(r.volume.lufs - LUFS_ALVO) > 1 || r.volume.picoDb > -1)) {
    console.error('FORA DO ACEITE de volume');
    process.exit(2);
  }
}
