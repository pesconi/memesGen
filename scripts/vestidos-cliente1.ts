// Cliente 1: teste dos seis rostos já vestidos, no terraço e com a luz do filme (Seedream 4.5). Só imagem, uma por pessoa.
// ENVIA à fal.ai o rosto-mestre aprovado, o recorte e a roupa de cada pessoa (nunca a foto do grupo) e GASTA 0,04 US$ por imagem.
// Só com o ok do dono e o valor em cenas/cliente1/teto.json.
//   node scripts/vestidos-cliente1.ts gerar [versao] [P1 P4 ...]    (versao muda a semente; pula o que já existe)
//   node scripts/vestidos-cliente1.ts folha 1 1 2 1 1 1             (versão escolhida de P1 a P6; só no PC)
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import type { Plano } from './cliente1.ts';
import { lote, type Producao } from './video-pago.ts';

const PASTA = 'cenas/cliente1';

/** Começo do passo de cada um: já em movimento, com cada mão ligada a um braço visível. */
export const PASSOS: Record<string, string> = {
  P1: 'popping his left shoulder forward, knees bent, both hands gripping his belt, elbows out, closed-mouth confident smile',
  P2: 'in the middle of a wave with both arms at shoulder height, elbows bent, cape swinging, closed-mouth smile, faint soft blue glow on her hands',
  P3: 'mid-step, one knee crossing in front of the other, both arms loose and slightly open at his sides, big open smile as in the photo',
  P4: 'bouncing on bent knees, forearms crossed high on his chest, both hands visible, curls in motion, open smile as in the photo',
  P5: 'in a sharp robot-style move, right forearm up at a right angle, left forearm down at a right angle, smile as in the photo',
  P6: 'swaying to one side, one hand on her hip, the other arm bent with the hand at shoulder height, closed-mouth smile, faint soft green glow on her hands',
};

export function textoVestido(p: Plano, n: string): string {
  return [
    `Vertical photo of one person dancing on the rooftop terrace of picture 4, framed from the thighs up, body and face toward the camera. The person is ${p.pessoas[n]}, ${PASSOS[n]}.`,
    'Pictures 1 and 2 are the same real person: picture 1 is the sharp portrait, picture 2 the original photo. Keep exactly this face: same facial features, face shape, age, weight, skin tone, hair, beard and glasses if present. Do not beautify, do not make younger, do not slim.',
    'Picture 3 gives only the suit; replace its chest emblem with the plain one described. Both arms are fully visible from shoulder to hand.',
    'Only one person in the picture.', p.comum,
  ].join(' ');
}

const arquivo = (n: string, v: string) => `${PASTA}/vestidos/${n.toLowerCase()}-v${v}.png`;

/** Folha para celular: duas pessoas por linha, retrato aprovado à esquerda e rosto do resultado à direita; e outra com as imagens inteiras. */
function folha(versoes: string[]): void {
  const [w, h] = [480, 620];
  const args = ['-v', 'error', '-y'];
  const filtros: string[] = [];
  const posicoes: string[] = [];
  versoes.forEach((v, k) => {
    const n = `P${k + 1}`;
    const celulas = [[`${PASTA}/rosto-mestre/aprovado/p${k + 1}.png`, `${n} retrato`, ''], [arquivo(n, v), `${n} no filme`, 'crop=iw*0.53:iw*0.63:iw*0.245:iw*0.125,']] as const;
    celulas.forEach(([arq, nome, corte], c) => {
      const i = filtros.length;
      args.push('-i', arq);
      filtros.push(`[${i}:v]${corte}scale=${w - 8}:${h - 60}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${w}:${h}:(ow-iw)/2:54:color=white,drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='${nome}':fontsize=36:fontcolor=black:x=(w-tw)/2:y=8,format=rgb24[c${i}]`);
      posicoes.push(`${((k % 2) * 2 + c) * w}_${Math.floor(k / 2) * h}`);
    });
  });
  const saida = `${PASTA}/para-ver/vestidos.jpg`;
  execFileSync('ffmpeg', [...args, '-filter_complex', `${filtros.join(';')};${filtros.map((_, i) => `[c${i}]`).join('')}xstack=inputs=${filtros.length}:layout=${posicoes.join('|')}`, '-frames:v', '1', '-q:v', '2', saida]);
  const inteiras = `${PASTA}/para-ver/vestidos-inteiras.jpg`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...versoes.flatMap((v, k) => ['-i', arquivo(`P${k + 1}`, v)]), '-filter_complex',
    `${versoes.map((_, k) => `[${k}:v]scale=640:-2,format=rgb24[c${k}]`).join(';')};${versoes.map((_, k) => `[c${k}]`).join('')}xstack=inputs=6:layout=0_0|w0_0|w0+w1_0|0_h0|w0_h0|w0+w1_h0`, '-frames:v', '1', '-q:v', '3', inteiras]);
  console.log(saida, inteiras);
}

if (import.meta.main) {
  const [cmd, ...a] = process.argv.slice(2);
  mkdirSync(`${PASTA}/vestidos`, { recursive: true });
  if (cmd === 'gerar') {
    const plano = JSON.parse(readFileSync('projetos/cliente1-danca/quadros.json', 'utf8')) as Plano;
    const { teto } = JSON.parse(readFileSync(`${PASTA}/teto.json`, 'utf8')) as { teto: number };
    const prod: Producao = { livro: `${PASTA}/gastos.jsonl`, teto, video: [] }; // nenhum vídeo liberado
    const versao = a[0] ?? '1';
    const quem = a.length > 1 ? a.slice(1) : Object.keys(PASSOS);
    await lote(prod, quem.map((n) => {
      const i = n.toLowerCase();
      return {
        modelo: 'seedream45', saida: arquivo(n, versao), seed: 100 + Number(versao), prompt: textoVestido(plano, n),
        refs: [`${PASTA}/rosto-mestre/aprovado/${i}.png`, `${PASTA}/recortes/${i}-rosto.png`, `${PASTA}/roupa/${i}-roupa.png`, `${PASTA}/cenario/terraco.png`],
      };
    }));
  } else if (cmd === 'folha' && a.length === 6) folha(a);
  else console.log('uso: gerar [versao] [P1 ...] | folha <6 versões>');
}
