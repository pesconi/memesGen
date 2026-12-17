import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { escaparAss, filtroDeAudio, gammasDeLuz, ganhoDaFaixa, lerEbur128, lerProjeto, montarAss, tempoAss } from '../src/acabamento.ts';
import { acabar } from '../scripts/acabamento.ts';

const RAIZ = resolve(fileURLToPath(new URL('..', import.meta.url)));
const tomada = (mais: object = {}): object => ({ id: 'a', arquivo: 'cenas/a.mp4', ...mais });

test('projeto: padrões, aviso ligado e caminho preso à raiz', () => {
  const p = lerProjeto({ tomadas: [tomada()] }, RAIZ);
  assert.equal(p.fps, 48);
  assert.deepEqual(p.aviso, { ativo: true, texto: 'Feito com IA' });
  assert.match(p.tomadas[0].arquivo, /cenas\/a\.mp4$/);
  assert.throws(() => lerProjeto({ tomadas: [tomada({ arquivo: '../fora.mp4' })] }, RAIZ), /fora do projeto/);
  assert.throws(() => lerProjeto({ tomadas: [] }, RAIZ), /nenhuma tomada/);
  assert.throws(() => lerProjeto({ tomadas: [tomada()], efeitos: [{ tomada: 'x', arquivo: 'musicas/e.wav' }] }, RAIZ), /tomada desconhecida/);
  const legendas = [{ inicio: 0, fim: 2, texto: 'um' }, { inicio: 1, fim: 3, texto: 'dois' }];
  assert.throws(() => lerProjeto({ tomadas: [tomada({ legendas })] }, RAIZ), /sobrepostas/);
});

test('legendas: texto escapado e tempos somados por tomada', () => {
  assert.equal(escaparAss('a{\\pos(0,0)}b\nc\\N'), 'a(/pos(0,0))b c/N');
  assert.equal(tempoAss(61.257), '0:01:01.26');
  const p = lerProjeto({ tomadas: [tomada(), tomada({ id: 'b', legendas: [{ inicio: 1, fim: 9, texto: 'oi, {x}' }] })] }, RAIZ);
  const ass = montarAss(p, [5, 4]);
  assert.match(ass, /Dialogue: 0,0:00:06\.00,0:00:09\.00,Baixo,,0,0,0,,oi, \(x\)/);
  assert.match(ass, /Dialogue: 1,0:00:00\.00,0:00:09\.00,Aviso,,0,0,0,,Feito com IA/);
  assert.throws(() => montarAss(p, [5, 0.5]), /depois do fim/);
  p.tomadas[1].legendas[0].texto = 'uma\ndois';
  assert.match(montarAss(p, [5, 4]), /,,uma\\Ndois/);
});

test('cor: só corrige o salto no corte, pouco, e ignora diferença pequena', () => {
  const luz = (inicio: number, fim = inicio): { inicio: number; fim: number } => ({ inicio, fim });
  assert.deepEqual(gammasDeLuz([luz(120, 104), luz(103, 88)]), [1, 1]);
  assert.ok(gammasDeLuz([luz(100), luz(90)])[1] > 1);
  assert.ok(gammasDeLuz([luz(100), luz(112)])[1] < 1);
  assert.deepEqual(gammasDeLuz([luz(230), luz(20)]), [1, 1.07]);
});

test('áudio: faixa quase muda fica de fora e a música é baixada pela fala', () => {
  assert.equal(ganhoDaFaixa({ lufs: -38, picoDb: -26 }, -16), null);
  assert.equal(ganhoDaFaixa({ lufs: -38, picoDb: -26 }, -16, true), 0);
  assert.equal(ganhoDaFaixa({ lufs: -20, picoDb: -2 }, -16), 1);
  const g = filtroDeAudio({ falas: [{ indice: 0, ganhoDb: 1 }, null], duracoes: [2, 1], musica: { indice: 1, ganhoDb: -3, inicio: 0 }, efeitos: [] });
  assert.match(g, /sidechaincompress/);
  assert.match(g, /anullsrc.*\[f1\]/);
  assert.equal(lerEbur128('x\nSummary:\n  I:  -14.2 LUFS\n  Peak:  -1.9 dBFS').lufs, -14.2);
});

const semFfmpeg = spawnSync('ffmpeg', ['-version']).status !== 0;
test('render de ponta a ponta: 1080x1920, H.264 e AAC a -14 LUFS', { skip: semFfmpeg && 'sem ffmpeg' }, () => {
  // Dentro de data/ (fora do Git): a linha de comando do ffmpeg cita memesGen e o porteiro não bloqueia os outros.
  mkdirSync(join(RAIZ, 'data'), { recursive: true });
  const d = mkdtempSync(join(RAIZ, 'data', 'teste-acabamento-'));
  try {
    const gerar = (nome: string, ...args: string[]): void => { execFileSync('ffmpeg', ['-v', 'error', '-y', ...args, '-threads', '4', join(d, nome)]); };
    gerar('clipe.mp4', '-f', 'lavfi', '-i', 'testsrc2=s=216x384:r=24:d=1', '-f', 'lavfi', '-i', 'sine=f=300:d=1', '-shortest');
    // Segunda tomada de cor lisa e marcada bt709, ao lado de uma sem marcação: a cor não pode mudar.
    gerar('lisa.mp4', '-f', 'lavfi', '-i', 'color=c=0xc08060:s=216x384:r=24:d=1,format=yuv420p', '-colorspace', 'bt709');
    gerar('musica.wav', '-f', 'lavfi', '-i', 'sine=f=880:d=2');
    writeFileSync(join(d, 'p.json'), JSON.stringify({
      fps: 24,
      tomadas: [
        { id: 'a', arquivo: join(d, 'clipe.mp4'), legendas: [{ inicio: 0, fim: 1, texto: "d'água: 100% {ok}" }] },
        { id: 'b', arquivo: join(d, 'lisa.mp4') },
      ],
      musica: { arquivo: join(d, 'musica.wav') },
      efeitos: [{ tomada: 'a', arquivo: join(d, 'musica.wav'), inicio: 0.5, volumeDb: -12 }],
    }));
    const { volume } = acabar(join(d, 'p.json'), join(d, 'saida.mp4'));
    assert.ok(Math.abs(volume.lufs + 14) <= 1, `volume ${volume.lufs}`);
    assert.ok(volume.picoDb <= -1, `pico ${volume.picoDb}`);
    const info = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,width,height', '-of', 'csv=p=0', join(d, 'saida.mp4')], { encoding: 'utf8' });
    assert.match(info, /h264,1080,1920/);
    assert.match(info, /aac/);
    const cor = (arquivo: string, de: number): number[] => {
      const r = spawnSync('ffmpeg', ['-hide_banner', '-ss', String(de), '-i', join(d, arquivo), '-frames:v', '1', '-vf', 'signalstats,metadata=print', '-f', 'null', '-'], { encoding: 'utf8' });
      return ['UAVG', 'VAVG'].map((k) => Number(new RegExp(`${k}=([\\d.]+)`).exec(r.stderr)?.[1]));
    };
    const [antes, depois] = [cor('lisa.mp4', 0.5), cor('saida.mp4', 1.5)];
    antes.forEach((v, i) => assert.ok(Math.abs(v - depois[i]) <= 1, `cor mudou: ${antes} -> ${depois}`));
    assert.throws(() => acabar(join(d, 'p.json'), join(d, 'clipe.mp4')), /sobrescrever/);
  } finally {
    rmSync(d, { recursive: true, force: true });
  }
});
