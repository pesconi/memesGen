// Tomadas do vídeo final em plano-sequência (projetos/natal/roteiro-v4.md), no Kling 4 com voz fixa e quadros intermediários.
// Uma tomada por vez: gerar, conferir e só então liberar a seguinte em PRODUCOES.
//
//   node scripts/tomadas-prova.ts 1            mostra quadros, duração, custo e prompt; grava os quadros no tamanho de envio
//   node scripts/tomadas-prova.ts 1 --gerar    gera (pago; só o que PRODUCOES libera)
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { CADEIA, FIM, TOMADAS, V4 } from './ensaio-prova.ts';
import { VOZ } from './quadros-prova.ts';
import { MODELOS, PRODUCOES, custoEstimado, gastoTotal, gerar } from './video-pago.ts';

const VOZ_NOEL = 'cenas/prova/voz-noel.json';
/** A cozinha é gerada acesa do começo ao fim: a noite e o clique da lâmpada entram na montagem. */
const PLANO = `One single continuous shot in a warm Brazilian kitchen at night, filmed in one take by a camera on a smooth slider: slow constant speed, the camera never stops, no cut, no dissolve, no zoom jump, no shake. The hanging lamp is on and the light never changes.`;
const FIXO = `The man in the navy t-shirt always stays on the left; he keeps his lips closed the whole time, never speaks, and his face, hair, beard stubble, build and clothes stay exactly the same in the whole shot. Every person has exactly two arms and two hands.`;
const PROMPTS: Record<number, string> = {
  1: `One single continuous shot in a warm Brazilian kitchen at night, filmed in one take by a camera on a smooth slider: slow constant speed, no cut, no dissolve, no zoom jump, no shake. The hanging lamp is on and the light never changes.
The camera starts close on the counter at the right side of the kitchen and glides steadily to the left and backward during the whole shot, slowly widening the view. First, Santa enters from the right edge on exaggerated tiptoe, carrying a small green gift box, and quietly puts it on the counter next to the window. He keeps sneaking to the left, looking down at his own feet, the sack over his shoulder.
The same glide reveals in the left foreground a man in a navy-blue t-shirt with one hand on the light switch, who has just caught Santa; he watches him with raised eyebrows.
Santa notices him and jumps in fright, frozen on one foot, turns his face to the man with wide eyes, raises one open hand, gives an awkward nervous smile and says in Brazilian Portuguese, hesitating: "Ho... ho... ho...?" Then he closes his mouth.
The man holds back a laugh with closed lips, cheeks lifted, shoulders shaking once, takes his hand off the switch and looks down at the plate of food on the table. Santa lowers his hand and foot, and follows his look to the plate.
The man in the navy t-shirt never opens his mouth and never speaks. His face, hair, beard stubble and build stay exactly the same in the whole shot. The plate, the small white card, the dishes and the furniture never move. Only these two people are in the kitchen.
${VOZ}`,
  2: `${PLANO}
The camera follows the look of the two men: it glides forward and down past the man in the navy t-shirt, who walks out of the frame at the left, to the plate of food and the white card on the table, while Santa steps closer to the right end of the table, quietly lowers his sack to the floor out of the frame and bends down to read the card.
The camera glides up from the plate and reveals both men at the two ends of the table: the man in the navy t-shirt already seated at the left end, forearms on the table, and Santa standing at the right end. Santa puts one hand on his own chest, looks at the man, touched and incredulous, and asks softly in Brazilian Portuguese: "Pra mim?" Then he closes his mouth. The seated man slowly nods yes with a warm closed-lip smile.
Santa sits down on the chair at the right end, picks up the fork from the napkin, takes one piece of turkey from the plate and lifts it to his mouth. The man watches him, smiling with closed lips.
The plate, its food, the white card and the furniture never move or change. Only these two people are in the kitchen. ${FIXO}
${VOZ}`,
  3: `${PLANO}
The camera glides very slowly closer to the two men seated at the two ends of the table. Santa puts the piece of turkey into his mouth, closes his eyes in bliss, chews slowly, swallows and says in Brazilian Portuguese, delighted: "Hmm... que delícia!" He rests the fork on the plate.
Then he becomes quiet, looks down at his plate, his eyes fill with tears, and he says softly: "É sempre leite com biscoito..." A short pause. With a breaking voice, slowly raising his eyes to the man: "Ninguém nunca fez um prato pra mim." Then he closes his mouth in a grateful smile, one tear on his cheek.
The man in the navy t-shirt listens, attentive and moved, and answers only with a warm closed-lip smile.
The plate, its food, the white card and the furniture never move or change. Only these two people are in the kitchen. ${FIXO}
${VOZ}`,
  4: `${PLANO}
Both seated men turn their heads to the dark doorway at the back left, while the camera glides back and reveals two women in nightclothes standing in the doorway, an older one in a lilac robe and a younger one in a coral top, startled, staring at Santa with closed lips.
Santa opens both arms to them, joyful, and says warmly in Brazilian Portuguese: "Senta aí, que daqui ninguém sai sem comer!" Then he closes his mouth, smiling.
The two women relax, smile with closed lips, walk to the table and sit down side by side behind it. The man in the navy t-shirt looks across the table at Santa and the women with a warm closed-lip smile. The camera keeps gliding back until the whole table is in view and gently settles. Nobody looks at the camera.
Only these four people are in the kitchen. The two women never speak. ${FIXO}
${VOZ}`,
};

export interface Tomada { de: string; meio: string[]; ate: string; seg: number; prompt: string }
export function tomada(n: number): Tomada {
  const limites = TOMADAS[n - 1], prompt = PROMPTS[n];
  if (!limites || !prompt) throw new Error(`tomada ${n}: sem prompt pronto`);
  const ordem = [...CADEIA.map((e) => e.de), FIM], [de, ate] = limites, [a, b] = [ordem.indexOf(de), ordem.indexOf(ate)];
  return { de, meio: ordem.slice(a + 1, b), ate, seg: CADEIA.slice(a, b).reduce((s, e) => s + e.seg, 0), prompt };
}

/**
 * Janela da câmera em cada quadro (centro em fração do quadro e aproximação). Os originais têm a mesma câmera parada;
 * o recorte põe o deslize nos próprios quadros. A tomada 1 foi gerada com o 1d inteiro; a janela dele entrou depois, na montagem
 * e no começo da tomada 2, porque deixa de fora uma mão a mais no interruptor.
 */
export const JANELAS: Record<string, [x: number, y: number, z: number]> = { '0a': [0.714, 0.6, 1.75], '1a': [0.667, 0.59, 1.5], '1b': [0.5, 0.53, 1.07], '1c': [0.5, 0.515, 1.03], '1d': [0.553, 0.5, 1.12] };

/** Todos os quadros no mesmo tamanho: os originais vêm em 768x1376 ou 1440x2560, conforme o modelo de imagem. */
function preparar(id: string) {
  const [x, y, z] = JANELAS[id] ?? [0.5, 0.5, 1], m = 0.5 / z;
  const recorte = `crop=iw/${z}:ih/${z}:iw*${Math.max(0, Math.min(1 - 2 * m, x - m)).toFixed(4)}:ih*${Math.max(0, Math.min(1 - 2 * m, y - m)).toFixed(4)}`;
  mkdirSync(`${V4}/envio`, { recursive: true });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', `${V4}/${id}.png`, '-vf', `${recorte},scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,setsar=1`, '-frames:v', '1', '-q:v', '2', `${V4}/envio/${id}.jpg`], { stdio: ['ignore', 'inherit', 'inherit'] });
}

if (import.meta.main) {
  const n = Number(process.argv[2]), t = tomada(n), prod = PRODUCOES.prova!, ids = [t.de, ...t.meio, t.ate];
  ids.forEach(preparar);
  console.log(`tomada ${n}: ${ids.join(' -> ')}, ${t.seg} s, ${custoEstimado(MODELOS.kling4voz!, t.seg, true).toFixed(2)} US$ (livro em ${gastoTotal(prod.livro).toFixed(2)} de ${prod.teto})\n\n${t.prompt}`);
  if (process.argv[3] === '--gerar') {
    const { id: voz } = JSON.parse(readFileSync(VOZ_NOEL, 'utf8')) as { id: string }, envio = (id: string) => `${V4}/envio/${id}.jpg`;
    await gerar(prod, 'kling4voz', envio(t.de), `${V4}/tomada${n}.mp4`, t.seg, t.prompt, true, undefined, envio(t.ate), voz, t.meio.map(envio));
  }
}
