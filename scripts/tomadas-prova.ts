// Tomadas do vídeo final em plano-sequência (projetos/natal/roteiro-v4.md), no Kling 4 com voz fixa e quadros intermediários.
// Uma tomada por vez: gerar, conferir e só então liberar a seguinte em PRODUCOES.
//
//   node scripts/tomadas-prova.ts 1            mostra quadros, duração, custo e prompt; grava os quadros no tamanho de envio
//   node scripts/tomadas-prova.ts 1 --gerar    gera (pago; só o que PRODUCOES libera)
//   node scripts/tomadas-prova.ts ponte2a [--gerar]    clipe curto que liga os dois lados de um corte
//   node scripts/tomadas-prova.ts entrada [--gerar]    plano de corte limpo da versão 3 (PLANOS_V3)
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { CADEIA, FIM, TOMADAS, V4 } from './ensaio-prova.ts';
import { VOZ } from './quadros-prova.ts';
import { MODELOS, PRODUCOES, custoEstimado, gastoTotal, gerar } from './video-pago.ts';

const VOZ_NOEL = 'cenas/prova/voz-noel.json';
/** A cozinha é gerada acesa do começo ao fim: a noite e o clique da lâmpada entram na montagem. */
const PLANO = `One single continuous shot in a warm Brazilian kitchen at night, filmed in one take by a camera on a smooth slider: slow constant speed, the camera never stops, absolutely no cut and no change of shot: every new framing is reached by moving the camera, no dissolve, no zoom jump, no shake. The hanging lamp is on and the light never changes.`;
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
function preparar(id: string, inteiro = false): string {
  const [x, y, z] = (!inteiro && JANELAS[id]) || [0.5, 0.5, 1], m = 0.5 / z, saida = `${V4}/envio/${id}${inteiro ? '-inteiro' : ''}.jpg`;
  const recorte = `crop=iw/${z}:ih/${z}:iw*${Math.max(0, Math.min(1 - 2 * m, x - m)).toFixed(4)}:ih*${Math.max(0, Math.min(1 - 2 * m, y - m)).toFixed(4)}`;
  mkdirSync(`${V4}/envio`, { recursive: true });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', `${V4}/${id}.png`, '-vf', `${recorte},scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,setsar=1`, '-frames:v', '1', '-q:v', '2', saida], { stdio: ['ignore', 'inherit', 'inherit'] });
  return saida;
}

/**
 * Pontes: quando o modelo corta no meio de uma tomada, um clipe curto liga o quadro de antes ao de depois do corte.
 * Custa menos do que repetir a tomada e guarda a parte boa dela.
 */
export interface Ponte { tomada: number; de: number; /** Tomada do quadro final, quando não é a mesma. */ tomadaFim?: number; ate: number; seg: number; prompt: string }
export const PONTES: Record<string, Ponte> = {
  ponte2a: { tomada: 2, de: 4.1, ate: 4.7, seg: 3, prompt: `${PLANO}
The camera glides backward and to the left in one fluid movement, the plate and the white card staying in view, and gradually reveals at the left end of the table the man in the navy t-shirt, who has been sitting there all the time, forearms on the table, looking up at Santa with a closed-lip smile. Santa stays standing at the right end of the table and turns his eyes from the card to the man. Nobody speaks. The food, the card and the furniture never move. ${FIXO}` },
  ponte2b: { tomada: 2, de: 7.4, ate: 9.2, seg: 3, prompt: `${PLANO}
In one fluid movement the camera drifts backward while Santa, at the right end of the table, takes the fork from the napkin, sits down on his chair and brings the fork to the food on the plate. The man in the navy t-shirt stays seated at the left end, forearms on the table, following him with a closed-lip smile. Nobody speaks. The plate, its food, the card and the furniture never move. ${FIXO}` },
  ponte34: { tomada: 3, de: 11.9, tomadaFim: 4, ate: 0, seg: 3, prompt: `${PLANO}
The two men seated at the table hear the door and both turn their heads toward the back of the kitchen. In one fluid movement the camera glides backward and to the left, past the shoulder of the man in the navy t-shirt, and the dark doorway at the back left comes into view, where two startled women in nightclothes stand still: an older one with white curly hair in a lilac robe, hand on her chest, and a younger one with dark wavy hair behind her. Nobody speaks, all lips closed. The plate of food and the white card stay on the table. ${FIXO}` },
  // A primeira versão (6,9 a 9,3 s, 3 s) cortou: o Papai Noel muda de lado na tela e o prompt não dizia que é a câmera que gira
  ponte4b: { tomada: 4, de: 4.2, ate: 9.1, seg: 5, prompt: `${PLANO}
The camera travels in one fluid curve: it glides backward and to the right around the near corner of the table, turning slightly to the left, until it looks along the table from its near end. Because of this curve Santa, who never leaves his chair, slides gradually from the middle to the right side of the frame, lowering his arms, and the man in the navy t-shirt, who never leaves his chair, stays at the left side; the table with the supper gradually fills the foreground. Meanwhile the two women walk out of the doorway at the back left, go behind the table and sit down side by side between the two men, the older one in the lilac robe on the left, the younger one in the coral top on the right. Everybody smiles with closed lips, nobody speaks, nobody looks at the camera. Only one white card on the table. Only these four people. ${FIXO}` },
};
/**
 * Planos da versão 3 (cortes limpos, projetos/natal/auditoria-v2.md): câmera parada, uma ação só, quadros inteiros
 * (sem janela: recortar um quadro parado para imitar câmera foi o que deixou o Papai Noel parado na versão 2).
 * Sem fala, o plano vai no Kling 4 comum; com fala, no de voz fixa.
 */
export interface PlanoV3 { de: string; /** Sem quadro final, o clipe termina livre. */ ate?: string; seg: number; fala?: true; prompt: string }
const PARADA = 'Locked-off static camera on a tripod: the framing never changes, no zoom, no pan, no cut. Warm Brazilian kitchen at night, the hanging lamp is on and the light never changes.';
export const PLANOS_V3: Record<string, PlanoV3> = {
  // Começa na cozinha vazia: quem entra em cena começa fora do quadro (docs/fabrica.md 5.1)
  entrada: { de: 'cozinha-entrada', ate: '1a', seg: 5, prompt: `${PARADA}
The kitchen is empty and still. Then Santa Claus walks in from the right edge of the frame, sneaking on exaggerated tiptoe with slow careful steps, a sack over his shoulder, holding a small green gift box with a red ribbon in one hand. He stops at the counter and quietly puts the gift box down on the granite counter next to the glass casserole. He never looks at the camera and never speaks, lips closed. He has exactly two arms and two hands. Nothing on the table or on the counter moves or changes. Only one person in the kitchen. Quiet room, soft footsteps only, no music, no voice.` },
  // O 3a e o 3b têm a mesma câmera e o rosto das fotos: o clipe termina onde a tomada 3 já está estável
  delicia: { de: '3a', ate: '3b', seg: 5, fala: true, prompt: `${PARADA}
Two men sit at the table with a plate of food between them. The shot opens already in motion: Santa, at the right, is pulling the fork out of his mouth, chewing with pleasure, eyes closed in bliss. He swallows, opens his eyes and says in Brazilian Portuguese, delighted: "Hmm... que delícia!" Then he closes his mouth, lowers the fork and lays it down on the table beyond the right edge of the frame, rests his hands on the table and slowly becomes quiet, looking down at his plate. The man at the left breathes, blinks and watches him with closed lips; his small smile slowly fades into attention. The plate, its food and the white card never move or change. Only these two people. ${FIXO}
${VOZ}` },
  // Flagrante em planos limpos: começa no 1a, onde a entrada termina, para o clique da luz ligar os dois lados
  'noel-flagrado': { de: '1a', ate: '1e', seg: 5, fala: true, prompt: `${PARADA}
Santa, alone beside the counter, has just let go of the small green gift box. Immediately, in the first half second, the light catches him: he jumps in fright, both shoulders jerk up, he spins his head and body toward the left foreground, eyes very wide, and raises one open hand. He freezes for a moment, then gives an awkward nervous smile and says in Brazilian Portuguese, hesitating, guilty, with pauses: "Ho... ho... ho...?" Then he closes his mouth and waits, smiling nervously. He keeps holding the rope of the sack on his shoulder with his other hand. He looks at someone outside the frame at the left, never at the camera. He stays at the same spot. The gift box, the food and the furniture never move. Only one person in the kitchen. He has exactly two arms and two hands.
${VOZ}` },
  susto: { de: '1f', ate: '1g', seg: 4, prompt: `${PARADA.replace('the hanging lamp is on and ', '')}
Close shot of one man in a navy t-shirt. The shot opens in the middle of his fright: he flinches and pulls his head back, blinks twice, staring wide-eyed at something outside the frame at the right. His mouth closes. After one second the fright melts: his shoulders drop, his eyebrows relax, the corners of his mouth rise, and he holds back a laugh with firmly closed lips, a small laugh through the nose that shakes his shoulders once, while his eyes lower to something at the lower right. His lips stay closed, no teeth, he never speaks. His face, hair, beard stubble, build and clothes stay exactly the same in the whole shot. He never looks at the camera. Only one person. Silent room, no music, no voice.` },
  'pra-mim': { de: '2b', seg: 3, fala: true, prompt: `${PARADA}
Santa, standing at the right end of the table, pats his own chest with his open hand, leans a little closer to the seated man and asks immediately, touched and incredulous, softly, in Brazilian Portuguese: "Pra mim?" Then he closes his mouth. The seated man looks up at him and slowly nods yes twice with a warm closed-lip smile. Santa's eyes light up and he looks down at the plate. The plate, its food, the white card, the fork, the napkin and the furniture never move or change. Only these two people. ${FIXO}
${VOZ}` },
  sentar: { de: '2e', ate: '2c', seg: 4, prompt: `${PARADA}
Santa, at the right, sits down on his chair in one continuous movement, settles, picks up the fork together with the white napkin, the napkin goes down to his lap, he takes one piece of turkey from the plate with the fork and lifts it toward his mouth, eyes on the food, happy. There is only one fork. The man at the left stays seated, forearms on the table, following him with his eyes, small closed-lip smile. The plate and the white card never move. Nobody speaks, all lips closed. Only these two people. ${FIXO} Quiet room, the wooden chair creaks, no music, no voice.` },
  ceia: { de: '4d', ate: '4d', seg: 5, prompt: `${PARADA}
A family Christmas supper in full swing, the shot opens already in motion, nobody poses. Santa, at the right, shakes with a quiet belly laugh and nods to the man at the left; the man at the left laughs through his nose with closed lips, breathes and nods back; the older woman in the lilac robe turns her head to the man and then back, smiling; the younger woman in the coral top tilts her head toward Santa, amused. Small natural movements of heads, shoulders and breathing, steam rising from the food. Everybody stays seated in the same place the whole time, all lips closed, nobody speaks, nobody looks at the camera. The four plates, the clay dish, the white card and the forks never move, appear or disappear. Only these four people, each with exactly two arms and two hands. ${FIXO} No music, no voice.` },
};

/** Quadro de um clipe, no tamanho de envio. */
function tirar(clipe: string, t: number, saida: string) {
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(t), '-i', clipe, '-frames:v', '1', '-vf', 'scale=1080:1920:flags=lanczos', '-q:v', '2', saida], { stdio: ['ignore', 'inherit', 'inherit'] });
}

if (import.meta.main && PLANOS_V3[process.argv[2]!]) {
  const nome = process.argv[2]!, p = PLANOS_V3[nome]!, prod = PRODUCOES.prova!, modelo = p.fala ? 'kling4voz' : 'kling4';
  const de = preparar(p.de, true), ate = p.ate && preparar(p.ate, true);
  console.log(`${nome}: ${p.de} -> ${p.ate ?? 'livre'}, ${p.seg} s, ${modelo}, ${custoEstimado(MODELOS[modelo]!, p.seg, true).toFixed(2)} US$ (livro em ${gastoTotal(prod.livro).toFixed(2)} de ${prod.teto})\n\n${p.prompt}`);
  if (process.argv[3] === '--gerar') await gerar(prod, modelo, de, `${V4}/${nome}.mp4`, p.seg, p.prompt, true, undefined, ate, p.fala ? (JSON.parse(readFileSync(VOZ_NOEL, 'utf8')) as { id: string }).id : undefined);
} else if (import.meta.main && PONTES[process.argv[2]!]) {
  const nome = process.argv[2]!, p = PONTES[nome]!, [a, b] = ['a', 'b'].map((x) => `${V4}/envio/${nome}-${x}.jpg`) as [string, string], clipe = (n: number) => `${V4}/tomada${n}.mp4`;
  tirar(clipe(p.tomada), p.de, a); tirar(clipe(p.tomadaFim ?? p.tomada), p.ate, b);
  console.log(`${nome}: ${custoEstimado(MODELOS.kling4voz!, p.seg, true).toFixed(2)} US$`);
  if (process.argv[3] === '--gerar') await gerar(PRODUCOES.prova!, 'kling4voz', a, `${V4}/${nome}.mp4`, p.seg, p.prompt, true, undefined, b, (JSON.parse(readFileSync(VOZ_NOEL, 'utf8')) as { id: string }).id);
} else if (import.meta.main) {
  const n = Number(process.argv[2]), t = tomada(n), prod = PRODUCOES.prova!, ids = [t.de, ...t.meio, t.ate];
  ids.forEach(preparar);
  console.log(`tomada ${n}: ${ids.join(' -> ')}, ${t.seg} s, ${custoEstimado(MODELOS.kling4voz!, t.seg, true).toFixed(2)} US$ (livro em ${gastoTotal(prod.livro).toFixed(2)} de ${prod.teto})\n\n${t.prompt}`);
  if (process.argv[3] === '--gerar') {
    const { id: voz } = JSON.parse(readFileSync(VOZ_NOEL, 'utf8')) as { id: string }, envio = (id: string) => `${V4}/envio/${id}.jpg`;
    await gerar(prod, 'kling4voz', envio(t.de), `${V4}/tomada${n}.mp4`, t.seg, t.prompt, true, undefined, envio(t.ate), voz, t.meio.map(envio));
  }
}
