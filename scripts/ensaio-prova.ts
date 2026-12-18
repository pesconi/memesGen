// Ensaio em movimento da história contínua (projetos/natal/roteiro-v4.md): quadros-chave, trechos no modelo barato
// e a montagem com legendas, música e som contínuo. Mídia só em cenas/prova/ (fora do Git).
// Cada tomada é uma corrente de quadros-chave: o trecho seguinte começa no mesmo quadro em que o anterior terminou.
//
//   node scripts/ensaio-prova.ts quadros [ids]     quadros-chave que faltam (pago)
//   node scripts/ensaio-prova.ts contato           folha numerada dos quadros (sem custo)
//   node scripts/ensaio-prova.ts trecho t1a [...]  trechos do ensaio no Wan 2.2 turbo (0,05 US$ cada)
// Limite visto em 2026-12-18: em 10 de 12 trechos o Wan 2.2 turbo ignorou o quadro inicial e já abriu no final.
// Trocar o tamanho das imagens não resolveu; causa desconhecida. A montagem (scripts/montagem-ensaio.ts) funde esses pontos.
// Para refazer, mude o nome do antigo (ex.: 1b.v1.png): o que existe não é pago outra vez.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { PRODUCOES, gerar, lote, type PedidoImagem } from './video-pago.ts';

const BASE = 'cenas/prova';
export const V4 = `${BASE}/v4`;
const CLIENTE = `${BASE}/cliente`;
const ESTILO = 'Photorealistic cinematic still from a high-end Christmas TV commercial, 35mm cinema camera, natural skin texture with pores, soft warm practical lighting from one hanging lamp, gentle film grain, rich but natural colors. One single full-bleed vertical 9:16 photograph, no borders, no watermark, no added text.';

const ARQ = {
  eu: { arquivos: [`${CLIENTE}/sem-corrente/principal.jpg`, `${CLIENTE}/cliente1-sorriso.jpg`], papel: 'THE HOST, one real man: keep exactly his face, head shape, proportions, age, short dark hair, beard stubble, eyebrows, skin marks and build; do not beautify, slim, or make him younger. Ignore the clothes, background and lighting of these photos' },
  noel: { arquivos: [`${BASE}/quadros/noel.png`], papel: 'SANTA, character sheet: keep exactly this old man, face, white beard, burgundy wool cap with cream trim, dark burgundy coat with cream trim, brown belt' },
  cozinha: { arquivos: [`${V4}/cozinha.png`], papel: 'THE KITCHEN: keep exactly this room: dark doorway at the back left, white cabinet, orange clay filter, counter with food, window with fairy lights at the right, hanging lamp, table with floral tablecloth, on it the plate of food, the white card, the platters and three empty stacked plates' },
  lurdes: { arquivos: [`${BASE}/quadros/lurdes.png`], papel: 'LURDES: keep exactly this woman, white curly hair, lilac robe and floral nightgown' },
  marcia: { arquivos: [`${BASE}/quadros/marcia.png`], papel: 'MARCIA: keep exactly this woman, wavy dark hair and coral top' },
} as const;
type Ref = keyof typeof ARQ | `pose:${string}`;

const EU = 'THE HOST, wearing a plain navy-blue cotton crew-neck t-shirt, bare neck with no necklace';
const CINEMA = 'Photographed by a film crew from three meters away with a 50mm cinema lens at eye level, not a selfie: natural head proportions.';
const LADOS = 'THE HOST is always on the LEFT side of the frame, SANTA always on the RIGHT side. They are two different men with completely different faces.';

interface Quadro { refs: Ref[]; texto: string; seed?: number }
/** Quadros-chave, na ordem do filme. Os do cliente saem sempre das fotos originais, no Seedream 4.5. */
export const QUADROS: Record<string, Quadro> = {
  '1a': { refs: ['cozinha', 'noel'], texto: 'Edit image 1: same room, same camera position, every object in its place. Add SANTA at the right, beside the counter, his entire body visible from cap to boots, his body turned to the LEFT edge of the frame, one knee raised on exaggerated tiptoe, a large worn dark-red burlap sack with a rope tie over his back, one arm stretched back with his hand still touching a small gift box in green paper with a red ribbon that he has just put down on the counter, lips pressed, eyes looking down at his own feet. He does not hide the plate nor the white card.' },
  '1b': { seed: 4100, refs: ['eu', 'pose:1a', 'noel'], texto: `${EU}, stands large in the LEFT foreground, waist up, close to the camera, his head about one third of the frame height, three-quarter view turned to the RIGHT, one hand on a light switch on the wall at the left edge of the frame, lips closed, one amused raised eyebrow, his head and eyes turned to Santa at the right, not looking at the camera. Behind him, in the middle distance at the right, full body, in focus: SANTA standing beside the right end of the table, exactly the same pose as in image 3 but one step further to the left, now beside the table, hand off the gift, seen from the side in profile, his nose pointing to the LEFT edge of the frame, on exaggerated tiptoe with one knee raised, sneaking to the left, the big dark-red burlap sack slung over one shoulder, held by its rope in his fist (not a backpack, no straps), looking down at his own feet, has not noticed anyone. Between them the table with the plate of food and the small white folded card standing just behind the plate, to its left, whose front, facing the camera, says in dark red handwriting "Para o Papai Noel". ${LADOS} ${CINEMA}` },
  '1c': { seed: 4100, refs: ['eu', 'pose:1b', 'noel'], texto: `${EU}, stands large in the LEFT foreground, waist up, close to the camera, same place and size as in the previous frame, three-quarter view turned to the RIGHT, one hand on a light switch on the wall at the left edge of the frame, lips closed, eyebrows raised, looking at Santa. Behind him, in the middle distance at the right, full body, in focus: SANTA, beside the right end of the table, has jumped in fright, frozen on one foot, the big dark-red burlap sack slung over one shoulder, held by its rope in his fist (not a backpack, no straps), his face turned to the host with very wide eyes, raised eyebrows and an awkward nervous open smile, one open hand raised. Between them the table with the plate of food and the small white folded card standing just behind the plate, to its left, whose front, facing the camera, says in dark red handwriting "Para o Papai Noel". ${LADOS} ${CINEMA}` },
  '1d': { seed: 4100, refs: ['eu', 'pose:1b', 'noel'], texto: `${EU}, stands large in the LEFT foreground, waist up, close to the camera, same place and size as in the previous frame, three-quarter view turned to the RIGHT, arms down, stepping toward the table, holding back a laugh with lips closed, cheeks lifted, eyes smiling, looking down to the right at the plate of food on the table. Behind him, in the middle distance at the right, full body, in focus: SANTA stands normally beside the right end of the table, the big dark-red burlap sack slung over one shoulder, held by its rope in his fist (not a backpack, no straps), his head turned down toward the plate of food on the table, curious. Between them the table with the plate of food and the small white folded card standing just behind the plate, to its left, whose front, facing the camera, says in dark red handwriting "Para o Papai Noel". ${LADOS} ${CINEMA}` },
  '2a': { refs: ['cozinha', 'noel'], texto: 'New camera angle of the same kitchen, from the same side of the table: low close shot at table height. In sharp focus in the lower half of the frame, the white plate full of sliced roast turkey, farofa and rice with raisins, a fork on a white napkin beside it, light steam rising, and next to the plate the small folded white card, large and perfectly legible, handwritten in dark red exactly: "Para o Papai Noel". Behind the table at the right, softly out of focus, the belly, belt and beard of SANTA who has just arrived and bends down toward the card. The clay filter and the window with fairy lights blurred behind.' },
  '2b': { seed: 4200, refs: ['eu', 'cozinha', 'noel'], texto: `Two-shot, waist up, the two men at opposite ends of a small kitchen table, both faces large and in sharp focus. On the LEFT, ${EU}, SEATED on a wooden chair, three-quarter view turned to the RIGHT, nodding with a warm closed-lip smile, looking at Santa. On the RIGHT, SANTA, still STANDING, three-quarter view turned to the LEFT, leaning down over the table, no sack on his back, one hand on his own chest, eyebrows raised, touched and incredulous, looking at the host. In front of them at the bottom of the frame, on the floral tablecloth, the plate of food and the small white folded card standing just behind the plate, to its left, whose front, facing the camera, says in dark red handwriting "Para o Papai Noel". White cabinet and clay filter blurred between them. ${LADOS} ${CINEMA}` },
  '2c': { seed: 4210, refs: ['eu', 'cozinha', 'noel'], texto: `Medium two-shot at the kitchen table, camera at eye level of seated people, both men SEATED ON CHAIRS at the same height, their eyes on the same horizontal line, both faces large and in sharp focus. On the LEFT, ${EU}, three-quarter view turned to the RIGHT, forearms resting on the table, small closed-lip smile, watching Santa. On the RIGHT, SANTA, sitting down, the table edge at his belly, three-quarter view turned to the LEFT, lifting a fork with a piece of turkey from the plate, halfway up to his mouth, mouth closed, eyes on the food. In front of Santa on the floral tablecloth, the plate of food and the small white folded card standing just behind the plate, to its left, whose front, facing the camera, says in dark red handwriting "Para o Papai Noel". White cabinet and clay filter blurred between them. ${LADOS} ${CINEMA}` },
  '3a': { seed: 4300, refs: ['eu', 'pose:3a', 'noel'], texto: `Tight two-shot, from the chest up, the heads are big: each head is almost one third of the frame height, the lamp is out of the frame, both men SEATED at opposite ends of the kitchen table, both faces large and in sharp focus, about the same size. On the LEFT, ${EU}, three-quarter view turned to the RIGHT, small closed-lip smile, watching Santa. On the RIGHT, SANTA, three-quarter view turned to the LEFT, the fork in his mouth, lips closed around it, eyes closed in bliss. At the bottom of the frame, the plate of food; the white card is out of the frame. White cabinet and clay filter blurred between them. ${LADOS} ${CINEMA}` },
  '3b': { seed: 4300, refs: ['eu', 'pose:3a', 'noel'], texto: `Tight two-shot, from the chest up, the heads are big: each head is almost one third of the frame height, the lamp is out of the frame, both men SEATED at opposite ends of the kitchen table, both faces large and in sharp focus, about the same size. On the LEFT, ${EU}, three-quarter view turned to the RIGHT, lips closed, attentive and serious, listening. On the RIGHT, SANTA, three-quarter view turned to the LEFT, looking down at his plate, eyes glistening with held-back tears, mouth closed, vulnerable, hands resting on the table, no fork in hand. At the bottom of the frame, the plate of food; the white card is out of the frame. White cabinet and clay filter blurred between them. ${LADOS} ${CINEMA}` },
  '3c': { seed: 4300, refs: ['eu', 'pose:3a', 'noel'], texto: `Tight two-shot, from the chest up, the heads are big: each head is almost one third of the frame height, the lamp is out of the frame, both men SEATED at opposite ends of the kitchen table, both faces large and in sharp focus, about the same size. On the LEFT, ${EU}, three-quarter view turned to the RIGHT, warm moved closed-lip smile, looking at Santa. On the RIGHT, SANTA, three-quarter view turned to the LEFT, looking straight at the host with wet eyes and a grateful closed-mouth smile, hands resting on the table, no fork in hand. At the bottom of the frame, the plate of food; the white card is out of the frame. White cabinet and clay filter blurred between them. ${LADOS} ${CINEMA}` },
  '4b': { seed: 4400, refs: ['eu', 'pose:4b', 'noel', 'lurdes', 'marcia'], texto: `Medium shot, camera close to the table, no floor visible, four people. In the foreground, seen from the waist up, each head about one fifth of the frame height, SEATED at opposite ends of the table: on the LEFT, large, ${EU}, he glances over toward the dark doorway, his head turned only to full side profile, nose, eye and mouth clearly visible, never the back of his head, eyebrows raised, lips closed; on the RIGHT, large, SANTA (plain cap with no pompom), looking at the doorway, eyebrows raised, caught by surprise. In the background at the back left, standing close together in the dark doorway, waist up visible and in focus: LURDES with one hand on her chest and MARCIA behind her shoulder, both with very wide startled eyes, lips closed. On the table the half-eaten plate of food and the white card. ${LADOS} ${CINEMA}` },
  '4c': { seed: 4410, refs: ['eu', 'pose:4b', 'noel', 'lurdes', 'marcia'], texto: `Same camera, room and light as the previous frame, two seconds later: the dark doorway is now EMPTY. LURDES and MARCIA have walked into the kitchen and stand side by side in the middle of the frame, right behind the table, between the two men, amused closed-lip smiles, looking at Santa. In the LEFT foreground, seated, large, ${EU}, his head now turned back to the RIGHT, three-quarter view, whole face visible, closed-lip smile, looking at Santa. In the RIGHT foreground, seated, large, SANTA (plain cap with no pompom), both arms open in a welcoming gesture toward the women, joyful open smile. There is no white card anywhere. ${LADOS} ${CINEMA}` },
  '4d': { seed: 4420, refs: ['eu', 'cozinha', 'noel', 'lurdes', 'marcia'], texto: `Family Christmas supper in exactly this kitchen, with the dark doorway at the back left, the white cabinet, the clay filter, the window with fairy lights and the hanging lamp all visible behind. Four people SEATED around the table, all heads at about the same height, all faces visible and in focus, camera close at the front side of the table, upper third of the frame calm. At the left end of the table, closest to the camera and largest, ${EU}, turned almost frontal to the camera, warm proud closed-lip smile. Behind the table, side by side, facing the camera: LURDES and MARCIA, warm closed-lip smiles. At the right end of the table, SITTING on a chair, the table edge at his belly: SANTA, joyful closed-mouth smile, looking at the host. On the floral tablecloth, four plates with food and the platters of roast turkey, farofa and rice; no white card, no chair in front of the table. ${LADOS} ${CINEMA}` },
};

/**
 * Composição de um quadro já feito, com o rosto do cliente borrado: a referência guarda o enquadramento, nunca o rosto.
 * `rosto` = caixa a borrar, em fração do quadro (x, y, largura, altura); sem ele, o quadro não tem o cliente.
 */
export const POSES: Record<string, { de: string; rosto?: [number, number, number, number] }> = {
  '1a': { de: '1a' },
  '1b': { de: '1b', rosto: [0.08, 0.32, 0.42, 0.25] },
  '2b': { de: '2b', rosto: [0.14, 0.26, 0.31, 0.21] },
  '3a': { de: '3a.v2', rosto: [0, 0.3, 0.41, 0.33] },
  '4b': { de: '4b.v1', rosto: [0, 0.24, 0.35, 0.2] },
};
const pose = (id: string) => `${V4}/pose-${id}.png`;
function fazerPose(id: string) {
  const { de, rosto } = POSES[id]!;
  if (!existsSync(`${V4}/${de}.png`)) return;
  const [x, y, w, h] = rosto ?? [0, 0, 0, 0];
  ff(['-i', `${V4}/${de}.png`, '-vf', rosto ? `split[a][b];[b]crop=iw*${w}:ih*${h}:iw*${x}:ih*${y},gblur=sigma=70[c];[a][c]overlay=W*${x}:H*${y}` : 'null', '-frames:v', '1', pose(id)]);
}

export function pedido(id: string): PedidoImagem {
  const q = QUADROS[id];
  if (!q) throw new Error(`quadro desconhecido: ${id}`);
  for (const r of q.refs) if (r.startsWith('pose:')) fazerPose(r.slice(5));
  const refs: string[] = [], papeis: string[] = [];
  for (const r of q.refs) {
    const { arquivos, papel } = r.startsWith('pose:')
      ? { arquivos: [pose(r.slice(5))], papel: `the previous frame of this same shot${POSES[r.slice(5)]!.rosto ? ', with the face of THE HOST blurred on purpose' : ', before THE HOST appears'}: keep exactly its camera, framing, sizes, positions, background, objects and light; take the face of THE HOST only from images 1 and 2, sharp and in focus` }
      : ARQ[r as keyof typeof ARQ];
    const de = refs.length + 1;
    refs.push(...arquivos);
    papeis.push(arquivos.length > 1 ? `Images ${de} to ${refs.length} show ${papel}.` : `Image ${de} is ${papel}.`);
  }
  return { modelo: q.refs.includes('eu') ? 'seedream45' : 'nano2', saida: `${V4}/${id}.png`, seed: q.seed, refs, prompt: `${papeis.join(' ')}\n${q.texto} ${ESTILO}` };
}

const FICA = 'Continuous single shot, smooth natural movement, no cut, no scene change. The man in the navy t-shirt keeps his lips closed the whole time and never speaks.';
interface Trecho {
  de: string; ate: string;
  prompt: string;
}
/** Trechos do ensaio, na ordem. Dentro de uma tomada, cada um começa no quadro em que o anterior terminou. */
export const TRECHOS: Record<string, Trecho> = {
  t1a: { de: '1a', ate: '1b', prompt: 'Santa lets go of the gift on the counter and sneaks on tiptoe to the left with the sack on his back. The camera slowly pulls back and reveals a man in a navy t-shirt in the left foreground, his hand on the light switch, watching Santa.' },
  t1b: { de: '1b', ate: '1c', prompt: 'Santa jumps in fright, turns his face to the man, eyes wide, raises one open hand and gives an awkward smile. The man watches him, amused.' },
  t1c: { de: '1c', ate: '1d', prompt: 'The man laughs silently with closed lips, his shoulders shaking, then looks down at the plate on the table and steps toward it. Santa follows his look to the plate.' },
  t2a: { de: '2a', ate: '2b', prompt: 'Santa bends over the plate, reads the card, then the camera gently rises and pulls back: he puts his hand on his chest and looks at the man in the navy t-shirt who is sitting at the table and nods yes.' },
  t2b: { de: '2b', ate: '2c', prompt: 'Santa sits down at the table, picks up the fork and lifts a piece of turkey from the plate toward his mouth. The seated man watches him with a small smile.' },
  t3a: { de: '3a', ate: '3b', prompt: 'Santa takes the fork out of his mouth, chews slowly with closed eyes in delight, puts the fork down, then looks at his plate and becomes quiet and emotional. The man watches him and his smile fades into attention.' },
  t3b: { de: '3b', ate: '3c', prompt: 'Santa, moved, with wet eyes, speaks softly looking at his plate, then slowly raises his eyes to the man with a grateful smile. The man answers with a warm closed-lip smile.' },
  t4a: { de: '3c', ate: '4b', prompt: 'Both men turn their heads toward the back of the room while the camera smoothly pulls back and reveals the doorway, where two startled women in nightclothes have just arrived and stare at Santa.' },
  t4b: { de: '4b', ate: '4c', prompt: 'Santa opens his arms and warmly invites the two women. The women relax, smile and walk from the doorway to the table.' },
  t4c: { de: '4c', ate: '4d', prompt: 'The two women sit down behind the table, everybody settles around the Christmas supper, and the man in the left foreground turns to the camera with a warm closed-lip smile. The camera eases back.' },
};

const ff = (a: string[]) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });

function contato(saida = `${V4}/folha.jpg`) {
  const ids = Object.keys(QUADROS).filter((id) => existsSync(`${V4}/${id}.png`)), col = 5;
  const f = ids.map((id, i) => `[${i}:v]scale=432:768:force_original_aspect_ratio=increase,crop=432:768,setsar=1,drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='${id}':x=12:y=12:fontsize=36:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=8[a${i}]`);
  ff([...ids.flatMap((id) => ['-i', `${V4}/${id}.png`]), '-filter_complex', `${f.join(';')};${ids.map((_, i) => `[a${i}]`).join('')}xstack=inputs=${ids.length}:layout=${ids.map((_, i) => `${(i % col) * 436}_${Math.floor(i / col) * 772}`).join('|')}:fill=white`, '-frames:v', '1', '-q:v', '3', saida]);
  console.log(saida);
}

if (import.meta.main) {
  const [cmd, ...a] = process.argv.slice(2);
  mkdirSync(V4, { recursive: true });
  const prod = PRODUCOES.prova!;
  if (cmd === 'quadros') await lote(prod, (a.length ? a : Object.keys(QUADROS)).map(pedido));
  else if (cmd === 'contato') contato(a[0]);
  else if (cmd === 'trecho') {
    for (const id of a) {
      const t = TRECHOS[id];
      if (!t) throw new Error(`trecho desconhecido: ${id}`);
      await gerar(prod, 'wan22turbo', `${V4}/${t.de}.png`, `${V4}/${id}.mp4`, 5, `${t.prompt} ${FICA}`, false, undefined, `${V4}/${t.ate}.png`);
    }
  }
}
