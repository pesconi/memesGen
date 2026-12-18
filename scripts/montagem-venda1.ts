// Venda 1: monta o vídeo vertical das 6 pessoas dançando, com cortes no compasso do funk (130 BPM).
// Abertura (1 compasso): foto do grupo com zoom lento. Seis solos de 2 compassos cada. Final (2 compassos): os seis
// dançando juntos numa grade 3x2. Depois chama o acabamento (cor bt709, -14 LUFS, aviso "Feito com IA").
// Só CPU (ffmpeg). Entradas: clipes já ampliados para 1080x1920 (scripts/acabamento-a7a.ts).
//
//   node scripts/montagem-venda1.ts [saida.mp4]
//
// Tudo em cenas/venda1/ (fora do Git). As escolhas (semente de cada pessoa, trilha) ficam em ESCOLHAS abaixo.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PASTA = 'cenas/venda1';
const COMPASSO = (4 * 60) / 130;
const SOLO = 2 * COMPASSO;
const FPS = 48;
const ESCOLHAS = {
  grupo: `${PASTA}/quadros/grupo.png`,
  musica: `${PASTA}/musica/funk_s9102.flac`,
  // Ordem da foto, da esquerda para a direita; passos alternados para vizinhos nunca repetirem.
  solos: ['p1_floss_s8101', 'p2_ombro_s8201', 'p3_passinho_s8301', process.env.VENDA1_P4 ?? 'p4_floss_s8402', 'p5_ombro_s8501', 'p6_passinho_s8601'],
};
const hd = (nome: string) => `${PASTA}/hd/${nome}_1080x1920_48fps.mp4`;

const ffmpeg = (args: string[]) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
const x264 = ['-c:v', 'libx264', '-crf', '15', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-an'];
const fundo = `scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=24:2,eq=brightness=-0.10`;

function main(): void {
  const saida = process.argv[2] ?? `${PASTA}/venda1_final.mp4`;
  const tmp = join(PASTA, 'montagem');
  mkdirSync(tmp, { recursive: true });
  for (const f of [ESCOLHAS.grupo, ESCOLHAS.musica, ...ESCOLHAS.solos.map(hd)]) if (!existsSync(f)) throw new Error(`falta ${f}`);

  // Abertura: foto inteira sobre o próprio fundo desfocado, aproximando 6% devagar.
  const quadros = Math.round(COMPASSO * FPS);
  ffmpeg(['-loop', '1', '-t', String(COMPASSO + 0.5), '-i', ESCOLHAS.grupo, '-filter_complex',
    `[0]split[a][b];[a]${fundo}[bg];[b]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,` +
    `zoompan=z='1+0.06*on/${quadros}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=${FPS}`,
    '-frames:v', String(quadros), ...x264, join(tmp, 'abertura.mp4')]);

  // Solos: os primeiros 2 compassos de cada clipe, sem o áudio provisório do LTX.
  ESCOLHAS.solos.forEach((nome, i) => ffmpeg(['-i', hd(nome), '-t', SOLO.toFixed(4), ...x264, join(tmp, `solo${i + 1}.mp4`)]));

  // Final: os seis juntos, grade 3x2 de 360x640 sobre a foto do grupo desfocada.
  const ent = ESCOLHAS.solos.flatMap((nome) => ['-ss', '0.3', '-t', SOLO.toFixed(4), '-i', hd(nome)]);
  const celulas = ESCOLHAS.solos.map((_, i) => `[${i}:v]scale=360:640,setsar=1,fps=${FPS}[c${i}]`).join(';');
  ffmpeg([...ent, '-loop', '1', '-t', SOLO.toFixed(4), '-i', ESCOLHAS.grupo, '-filter_complex',
    `${celulas};[c0][c1][c2][c3][c4][c5]xstack=inputs=6:layout=0_0|360_0|720_0|0_640|360_640|720_640[g];` +
    `[6:v]${fundo},fps=${FPS}[bg];[bg][g]overlay=0:320:shortest=1`, '-t', SOLO.toFixed(4), ...x264, join(tmp, 'final.mp4')]);

  const tomadas = [
    { id: 'abertura', arquivo: join(tmp, 'abertura.mp4') },
    ...ESCOLHAS.solos.map((_, i) => ({ id: `solo${i + 1}`, arquivo: join(tmp, `solo${i + 1}.mp4`) })),
    { id: 'final', arquivo: join(tmp, 'final.mp4') },
  ].map((t) => ({ ...t, arquivo: t.arquivo.replaceAll('\\', '/') }));
  const projeto = { fps: FPS, aviso: { ativo: true, texto: 'Feito com IA' }, tomadas, musica: { arquivo: ESCOLHAS.musica, volumeDb: 0, inicio: 0 }, efeitos: [] };
  const arqProjeto = join(tmp, 'projeto.json');
  writeFileSync(arqProjeto, JSON.stringify(projeto, null, 2));
  execFileSync('node', ['scripts/acabamento.ts', arqProjeto, saida], { stdio: 'inherit' });
  console.log(`${saida}: ${(COMPASSO + 7 * SOLO).toFixed(2)} s`);
}

main();
