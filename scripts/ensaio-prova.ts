// Ensaio em movimento da história contínua (projetos/natal/roteiro-v4.md): quadros-chave, trechos no modelo barato
// e a montagem com legendas, música e som contínuo. Mídia só em cenas/prova/ (fora do Git).
// O filme é um plano-sequência: cada trecho começa no mesmo arquivo em que o anterior terminou.
//
//   node scripts/ensaio-prova.ts quadros [ids]     quadros-chave que faltam (pago)
//   node scripts/ensaio-prova.ts contato           folha numerada dos quadros (sem custo)
//   node scripts/ensaio-prova.ts trecho s01 [...]  trechos do plano-sequência no H3 Max Turbo (0,025 US$ por segundo)
// Limite visto em 2026-12-18: em 10 de 12 trechos o Wan 2.2 turbo ignorou o quadro inicial e já abriu no final.
// Trocar o tamanho das imagens não resolveu; causa desconhecida. Os 10 tinham o cliente no quadro inicial, os 2 que deram
// certo não. Os trechos s01... usariam outro modelo, mas não foram liberados: o teste será a tomada 1 no Kling 4.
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
  susto: { arquivos: [`${CLIENTE}/sem-corrente/sobrancelhas.jpg`], papel: 'the same real man raising his eyebrows: use his own raised eyebrows and forehead creases, ignore the open mouth' },
  surpreso: { arquivos: [`${CLIENTE}/sem-corrente/surpreso.jpg`], papel: 'the photo of surprise, the same real man: use his own wide eyes, raised eyebrows and creased forehead' },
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
  // Edição do 1a: ele ainda está entrando, com o presente na mão
  '0a': { refs: ['pose:1a', 'noel'], texto: 'Edit image 1: same room, same camera position, every object in its place. Three seconds earlier: SANTA is only now entering the kitchen at the far RIGHT edge of the frame, half of his body still out of the frame, body turned to the LEFT, on exaggerated tiptoe with one knee raised, the dark-red burlap sack over his back, carrying the small green gift box with a red ribbon in his outstretched hand. The counter has no gift box yet.' },
  '1b': { seed: 4100, refs: ['eu', 'susto', 'pose:1a', 'noel'], texto: `${EU}, stands large in the LEFT foreground, waist up, close to the camera, his head about one third of the frame height, three-quarter view turned to the RIGHT, one hand on a light switch on the wall at the left edge of the frame, startled: both eyebrows raised high, eyes wide open, lips closed, his head and eyes turned to Santa at the right, not looking at the camera. Behind him, in the middle distance at the right, full body, in focus: SANTA standing beside the right end of the table, exactly the same pose as in the previous frame but one step further to the left, now beside the table, hand off the gift, seen from the side in profile, his nose pointing to the LEFT edge of the frame, on exaggerated tiptoe with one knee raised, sneaking to the left, the big dark-red burlap sack slung over one shoulder, held by its rope in his fist (not a backpack, no straps), looking down at his own feet, has not noticed anyone. Between them the table with the plate of food and the small white folded card standing just behind the plate, to its left, whose front, facing the camera, says in dark red handwriting "Para o Papai Noel". ${LADOS} ${CINEMA}` },
  '1c': { seed: 4100, refs: ['eu', 'pose:1b', 'noel'], texto: `${EU}, stands large in the LEFT foreground, waist up, close to the camera, same place and size as in the previous frame, three-quarter view turned to the RIGHT, one hand on a light switch on the wall at the left edge of the frame, lips closed, still startled, eyebrows raised, looking at Santa. Behind him, in the middle distance at the right, full body, in focus: SANTA, beside the right end of the table, has jumped in fright, frozen on one foot, the big dark-red burlap sack slung over one shoulder, held by its rope in his fist (not a backpack, no straps), his face turned to the host with very wide eyes, raised eyebrows and an awkward nervous open smile, one open hand raised. Between them the table with the plate of food and the small white folded card standing just behind the plate, to its left, whose front, facing the camera, says in dark red handwriting "Para o Papai Noel". ${LADOS} ${CINEMA}` },
  '1d': { seed: 4100, refs: ['eu', 'pose:1b', 'noel'], texto: `${EU}, stands large in the LEFT foreground, waist up, close to the camera, same place and size as in the previous frame, three-quarter view turned to the RIGHT, arms down, stepping toward the table, holding back a laugh with lips closed, cheeks lifted, eyes smiling, looking down to the right at the plate of food on the table. Behind him, in the middle distance at the right, full body, in focus: SANTA stands normally beside the right end of the table, the big dark-red burlap sack slung over one shoulder, held by its rope in his fist (not a backpack, no straps), his head turned down toward the plate of food on the table, curious. Between them the table with the plate of food and the small white folded card standing just behind the plate, to its left, whose front, facing the camera, says in dark red handwriting "Para o Papai Noel". ${LADOS} ${CINEMA}` },
  '2a': { refs: ['cozinha', 'noel'], texto: 'New camera angle of the same kitchen, from the same side of the table: low close shot at table height. In sharp focus in the lower half of the frame, the white plate full of sliced roast turkey, farofa and rice with raisins, a fork on a white napkin beside it, light steam rising, and next to the plate the small folded white card, large and perfectly legible, handwritten in dark red exactly: "Para o Papai Noel". Behind the table at the right, softly out of focus, the belly, belt and beard of SANTA who has just arrived and bends down toward the card. The clay filter and the window with fairy lights blurred behind.' },
  '2b': { seed: 4224, refs: ['eu', 'pose:2c', 'noel', 'cozinha'], texto: `A few seconds BEFORE the previous frame: exactly the same camera distance, zoom, room, table, lamp, plate of food and white card. The BACKGROUND is unchanged, object by object: the dark doorway with its wooden frame behind the head of the host, the white cabinet in the middle, the orange clay filter in front of it, the window with fairy lights at the right, the small lamp high above the middle of the table; never a plain empty wall. On the LEFT, ${EU}, SEATED at the left end of the table in exactly the same place and size as in the previous frame, body in side view facing RIGHT, forearms on the table, head tilted up, warm closed-lip smile, looking up at Santa. On the RIGHT, at the right end of the table, SANTA has not sat down yet: he is STANDING, his head higher than the head of the host, just below the height of the lamp, three-quarter view turned to the LEFT, leaning a little over the table, one hand flat on his own chest, the other arm down, eyebrows raised, touched and incredulous, lips closed, looking at the host. Nobody touches the food: the fork lies on a white napkin on the right side of the plate, no food on it. The white card still says in dark red handwriting "Para o Papai Noel". ${LADOS} ${CINEMA}` },
  '2c': { seed: 4211, refs: ['eu', 'cozinha', 'noel'], texto: `Medium two-shot at the kitchen table, camera at eye level of seated people, both men SEATED ON CHAIRS at the same height, their eyes on the same horizontal line, both faces large and in sharp focus. On the LEFT, ${EU}, three-quarter view turned to the RIGHT, forearms resting on the table, small closed-lip smile, watching Santa. On the RIGHT, SANTA, sitting down, the table edge at his belly, three-quarter view turned to the LEFT, lifting a fork with a piece of turkey from the plate, halfway up to his mouth, mouth closed, eyes on the food. In front of Santa on the floral tablecloth, the same plate as in the kitchen image: three thin slices of roast turkey, a mound of golden farofa and rice with raisins (no whole bird, no vegetables), and the small white folded card standing just behind the plate, to its left, whose front, facing the camera, says in dark red handwriting "Para o Papai Noel". White cabinet and clay filter blurred between them. ${LADOS} ${CINEMA}` },
  '3a': { seed: 4300, refs: ['eu', 'pose:3a', 'noel'], texto: `Tight two-shot, from the chest up, the heads are big: each head is almost one third of the frame height, the lamp is out of the frame, both men SEATED at opposite ends of the kitchen table, both faces large and in sharp focus, about the same size. On the LEFT, ${EU}, three-quarter view turned to the RIGHT, small closed-lip smile, watching Santa. On the RIGHT, SANTA, three-quarter view turned to the LEFT, the fork in his mouth, lips closed around it, eyes closed in bliss. At the bottom of the frame, the plate of food; the white card is out of the frame. White cabinet and clay filter blurred between them. ${LADOS} ${CINEMA}` },
  '3b': { seed: 4302, refs: ['eu', 'pose:3c', 'noel'], texto: `Edit the previous frame: exactly the same framing, zoom, head sizes and positions, the lamp hanging at the same place, the same plate, cabinet and ORANGE clay filter. Only the expressions change. On the LEFT, ${EU}, three-quarter view turned to the RIGHT, lips closed, attentive and serious, listening. On the RIGHT, SANTA, three-quarter view turned to the LEFT, looking down at his plate, eyes glistening with held-back tears, mouth closed, vulnerable, hands resting on the table, no fork in hand. No white card, no paper. ${LADOS} ${CINEMA}` },
  '3c': { seed: 4300, refs: ['eu', 'pose:3a', 'noel'], texto: `Tight two-shot, from the chest up, the heads are big: each head is almost one third of the frame height, the lamp is out of the frame, both men SEATED at opposite ends of the kitchen table, both faces large and in sharp focus, about the same size. On the LEFT, ${EU}, three-quarter view turned to the RIGHT, warm moved closed-lip smile, looking at Santa. On the RIGHT, SANTA, three-quarter view turned to the LEFT, looking straight at the host with wet eyes and a grateful closed-mouth smile, hands resting on the table, no fork in hand. At the bottom of the frame, the plate of food; the white card is out of the frame. White cabinet and clay filter blurred between them. ${LADOS} ${CINEMA}` },
  '4b': { seed: 4402, refs: ['eu', 'pose:4b', 'noel', 'lurdes', 'marcia'], texto: `Edit the previous frame: exactly the same framing, zoom, room, positions and sizes, nobody moves. On the LEFT in the foreground, SEATED, ${EU}: his face is in clear side profile, nose pointing to the RIGHT edge of the frame, forehead, eye, nose, lips and chin all visible, not seen from behind, not looking at the camera, eyebrows raised, lips closed. On the RIGHT, SEATED behind the table, SANTA (burgundy wool cap with cream trim, no pompom), head turned to the doorway, eyebrows raised, caught by surprise. In the dark doorway at the back, LURDES with one hand on her chest and MARCIA behind her shoulder, startled wide eyes, lips closed. On the table only the half-eaten plate and a knife, no card, no paper. ${LADOS} ${CINEMA}` },
  '4c': { seed: 4412, refs: ['eu', 'pose:4c', 'noel', 'lurdes', 'marcia'], texto: `Edit the previous frame: exactly the same framing, zoom, room, positions and sizes. On the LEFT in the foreground, SEATED, ${EU}: three-quarter view turned to the RIGHT, eyes, nose and mouth visible, not seen from behind, not looking at the camera, warm closed-lip smile, looking at Santa. On the RIGHT, SEATED behind the table, SANTA (burgundy wool cap with cream trim, no pompom), both arms open in a welcoming gesture toward the women, joyful open smile. LURDES and MARCIA have taken one step out of the dark doorway into the kitchen, side by side, relieved, warm closed-lip smiles, mouths shut. On the table only the half-eaten plate and a knife, no card, no paper. ${LADOS} ${CINEMA}` },
  '4d': { seed: 4431, refs: ['eu', 'pose:4d', 'noel', 'lurdes', 'marcia', 'cozinha'], texto: `Candid family Christmas supper, caught in the middle of a conversation, nobody poses, NOBODY looks at the camera. Same camera, framing, room, lamp, seats and sizes as in the previous frame. On the LEFT, SEATED at the left end of the table, ${EU}, three-quarter view turned to the RIGHT, looking across the table at Santa, warm proud closed-lip smile. Behind the table, side by side: LURDES, her head turned in three-quarter view to the LEFT, looking at the host with a tender closed-lip smile; MARCIA, her head turned in three-quarter view to the RIGHT, looking at Santa, amused closed-lip smile. On the RIGHT, SEATED at the right end of the table, SANTA (burgundy wool cap with cream trim, no pompom), three-quarter view turned to the LEFT, joyful closed-mouth smile, looking at the host. On the floral tablecloth: one white dinner plate with sliced turkey, golden farofa and rice with raisins in front of each of the four people, and in the middle the same platters as in the kitchen image: the clay dish of SLICED roast turkey and the bowl of creamy salad with raisins, and the small white folded card that says in dark red handwriting "Para o Papai Noel". No whole bird. ${LADOS} ${CINEMA}` },
  // Versão 3, proposta B: planos de corte limpo. O flagrante não mostra interruptor nem mão do cliente
  '1e': { refs: ['pose:1a', 'noel'], texto: 'Edit image 1: same room, same camera position, every object in its place, the green gift box stays on the counter. Only SANTA changes: he stands on both feet at exactly the same spot and size beside the counter, caught red-handed: his body and face are now turned toward the LEFT foreground, three-quarter view, very wide eyes, raised eyebrows, awkward nervous smile with closed lips, looking at someone outside the frame at the left, not at the camera. His right hand is raised, open palm, at chest height, with the whole arm visible; his left hand holds the rope of the dark-red burlap sack slung over his left shoulder. Exactly two arms and two hands. His coat is the one of the character sheet: dark burgundy knitted wool, a cream fleece trim running down the front opening, dark buttons, brown belt with a square buckle, cream cuffs and hem; burgundy knitted cap with cream fleece trim, no pompom. Nobody else in the room.' },
  '1f': { seed: 4520, refs: ['eu', 'surpreso'], texto: `Comedy reaction close-up, shoulders and head only, the head fills almost half of the frame height. ${EU}, absolutely no chain, no cord, no necklace around the neck, standing upright, three-quarter view turned to the RIGHT, caught in the very instant of a big fright: exactly his own surprised expression of the photo of surprise, eyebrows shot up, deep creases across the whole forehead, eyes popping wide open with white visible above and below the iris, mouth a little open in a silent gasp, chin pulled back, shoulders up. He stares at something outside the frame at the right, at his own eye level, not looking at the camera. Hands out of the frame. Background very simple and out of focus: only a warm wall of plain white ceramic tiles and the dark wooden frame of an open doorway into the dark. The lamp is outside the frame at the upper right, only its warm light is seen on his face. No window, no table, no food, no tree, no light switch. Only one person. ${CINEMA}` },
  '1g': { seed: 4500, refs: ['eu', 'pose:1f'], texto: `Edit the previous frame: exactly the same framing, head size and position, background, light and clothes. Only the expression changes. ${EU}, three-quarter view turned to the RIGHT, holding back a laugh: lips firmly closed, no teeth, corners of the mouth up, cheeks lifted, eyes narrowed and amused, eyebrows relaxed, looking down to the right at something outside the frame, not looking at the camera. Both arms down, hands out of the frame. Only one person. ${CINEMA}` },
  '2e': { seed: 4211, refs: ['eu', 'pose:2c', 'noel'], texto: `Edit the previous frame, a few seconds EARLIER: exactly the same camera, framing, zoom, room, lamp, table, plate of food and white card, object by object. On the LEFT, ${EU}, SEATED in exactly the same place, pose and size, forearms on the table, three-quarter view turned to the RIGHT, small closed-lip smile, eyes raised to the face of Santa. On the RIGHT, SANTA has not sat down yet: he is beginning to lower himself onto his chair, body bent forward, knees bending, his head clearly higher than the head of the host, at the height of the window, whole cap inside the frame, three-quarter view turned to the LEFT, lips closed, happy, one hand leaning on the table edge, the other hand on the back of his wooden chair behind him. The only fork lies on a small white napkin on the table, right beside the plate at its right side; nobody holds a fork and there is no food outside the plate. Each man has exactly two arms and two hands. ${LADOS} ${CINEMA}` },
};

/**
 * Composição de um quadro já feito, com o rosto do cliente borrado: a referência guarda o enquadramento, nunca o rosto.
 * `rosto` = caixa a borrar, em fração do quadro (x, y, largura, altura); sem ele, o quadro não tem o cliente.
 * `apaga` = objeto errado a borrar, para não voltar.
 */
type Caixa = [x: number, y: number, largura: number, altura: number];
export const POSES: Record<string, { de: string; rosto?: Caixa; apaga?: Caixa }> = {
  '1a': { de: '1a' },
  '1b': { de: '1b', rosto: [0.08, 0.32, 0.42, 0.25] },
  '1f': { de: '1f', rosto: [0.3, 0.18, 0.58, 0.42] },
  '2c': { de: '2c', rosto: [0, 0.34, 0.28, 0.21] },
  '4d': { de: '4d.v3', rosto: [0, 0.37, 0.25, 0.16] },
  '3a': { de: '3a.v2', rosto: [0, 0.3, 0.41, 0.33] },
  '3c': { de: '3c', rosto: [0, 0.3, 0.41, 0.33] },
  '4b': { de: '4b-limpo', rosto: [0.02, 0.5, 0.31, 0.17] },
  '4c': { de: '4c-limpo', rosto: [0.02, 0.5, 0.3, 0.17] },
};
const pose = (id: string) => `${V4}/pose-${id}.png`;
function fazerPose(id: string) {
  const { de, rosto, apaga } = POSES[id]!;
  if (!existsSync(`${V4}/${de}.png`)) return;
  const borra = [rosto, apaga].filter((c) => c !== undefined).map(([x, y, w, h]) => `split[a][b];[b]crop=iw*${w}:ih*${h}:iw*${x}:ih*${y},gblur=sigma=70[c];[a][c]overlay=W*${x}:H*${y}`);
  ff(['-i', `${V4}/${de}.png`, '-vf', borra.join(',') || 'null', '-frames:v', '1', pose(id)]);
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

const FICA = 'One continuous handheld-free tracking shot, as if filmed in a single take: the camera moves at constant slow speed from the first to the last frame, never stops, never speeds up, no cut, no dissolve. The man in the navy t-shirt keeps his lips closed the whole time and never speaks.';
/** Trecho do plano-sequência. Começa no quadro `de` e termina no primeiro quadro do trecho seguinte: o mesmo arquivo. */
interface Elo { de: string; seg: number; acao: string; conexao?: true }
/** A cadeia inteira, na ordem (tabela do roteiro v4). O último quadro do filme é FIM. */
export const CADEIA: Elo[] = [
  { de: '0a', seg: 4, acao: 'Santa enters from the right on tiptoe and quietly puts the green gift on the counter. The camera glides slowly to the left with him.' },
  { de: '1a', seg: 2.5, conexao: true, acao: 'The camera keeps gliding to the left and back while Santa sneaks on, until it reveals a startled man in a navy t-shirt in the left foreground, his hand on the light switch.' },
  { de: '1b', seg: 2.5, acao: 'Santa jumps in fright, turns his face to the man, raises one open hand and gives an awkward smile.' },
  { de: '1c', seg: 2, acao: 'The startled face of the man melts into a silent laugh with closed lips, his shoulders shaking; he looks at the plate on the table. Santa follows his look.' },
  { de: '1d', seg: 2.5, conexao: true, acao: 'The camera follows their look: it glides forward and down past the man to the plate of food and the white card on the table, while Santa steps closer behind the table.' },
  { de: '2a', seg: 4, acao: 'Santa bends down and reads the card. The camera glides up from the plate to both men: Santa puts his hand on his chest, the man sitting at the left end of the table nods yes.' },
  { de: '2b', seg: 4.5, acao: 'Santa sits down at the table, picks up the fork and lifts the first piece of turkey from the plate. The seated man watches with a small smile.' },
  { de: '2c', seg: 2, conexao: true, acao: 'The camera glides closer to both men while the fork goes from the plate into the mouth of Santa.' },
  { de: '3a', seg: 5, acao: 'Santa takes the fork out of his mouth, chews slowly with closed eyes in delight, puts the fork down, then looks at his plate and becomes quiet.' },
  { de: '3b', seg: 5, acao: 'Santa, with wet eyes, speaks softly looking at his plate, then slowly raises his eyes to the man with a grateful smile. The man answers with a warm closed-lip smile.' },
  { de: '3c', seg: 3, conexao: true, acao: 'Both men turn their heads toward the back of the room while the camera glides back and reveals the doorway, where two startled women in nightclothes stare at Santa.' },
  { de: '4b', seg: 3.5, acao: 'Santa opens his arms and warmly invites the two women. They relax, smile and walk from the doorway to the table.' },
  { de: '4c', seg: 4.5, acao: 'The two women sit down behind the table, everybody settles around the supper, and the man in the left foreground looks across the table with a warm closed-lip smile. The camera glides back.' },
];
export const FIM = '4d';
/** Tomadas do vídeo final: conexões dentro, emendas só em quadros do cliente feitos das fotos. */
export const TOMADAS: [de: string, ate: string][] = [['0a', '1d'], ['1d', '2c'], ['2c', '3c'], ['3c', '4d']];

export interface Trecho { de: string; ate: string; seg: number; prompt: string }
/** s01, s02... na ordem do filme. */
export const TRECHOS: Record<string, Trecho> = Object.fromEntries(CADEIA.map((e, i) => [`s${String(i + 1).padStart(2, '0')}`, { de: e.de, ate: CADEIA[i + 1]?.de ?? FIM, seg: e.seg, prompt: `${e.acao} ${FICA}` }]));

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
      await gerar(prod, 'h3turbo', `${V4}/${t.de}.png`, `${V4}/${id}.mp4`, t.seg, t.prompt, false, undefined, `${V4}/${t.ate}.png`);
    }
  }
}
