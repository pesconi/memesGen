// Quadros do vídeo-prova de Natal (projetos/natal/roteiro-v3.md): tudo aprovado em imagem antes de pagar vídeo.
// Imagens, livro de gastos e fotos ficam em cenas/prova/ (fora do Git).
//
//   node scripts/quadros-prova.ts esbocos                 20 esboços baratos
//   node scripts/quadros-prova.ts folhas                  Papai Noel, cozinha e clientes inventadas
//   node scripts/quadros-prova.ts placas                  fundos recortados do quadro-mestre (sem custo)
//   node scripts/quadros-prova.ts espelho 3 5 7a          pose espelhada de um quadro descartado (sem custo)
//   node scripts/quadros-prova.ts recortar 4 12           fecha o quadro por corte (sem custo)
//   node scripts/quadros-prova.ts quadros 1 1F 2 ...      quadros iniciais e finais (F); sem lista = todos
//   node scripts/quadros-prova.ts animatic [esbocos|quadros]
//   node scripts/quadros-prova.ts clipes                  clipes que faltam e custo de cada um (não gera)
//   node scripts/quadros-prova.ts voz <fala.wav>          fixa a voz do Papai Noel a partir de um clipe aprovado
//   node scripts/quadros-prova.ts clipe 4                 gera UM clipe pago, se o dono já o liberou
//   node scripts/quadros-prova.ts contato                 folha de contato numerada
// Para refazer um quadro, mude o nome do antigo (ex.: 5.v1.png) e rode de novo: o que existe não é pago outra vez.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { MODELOS, PRODUCOES, criarVoz, custoEstimado, gerar, lote, type PedidoImagem } from './video-pago.ts';

const BASE = 'cenas/prova';
const Q = `${BASE}/quadros`;
const COZINHA_REF = `${Q}/cozinha.png`;
const NOEL_REF = `${Q}/noel.png`;
const CLIENTE = `${BASE}/cliente`;

const ESTILO = 'Photorealistic cinematic still from a high-end Christmas TV commercial, 35mm cinema camera, 40mm lens, shallow depth of field, natural skin texture with pores, soft warm practical lighting, gentle film grain, rich but natural colors. One single full-bleed vertical 9:16 photograph, no borders, no text, no letters, no logos, no watermark.';
const NOEL = 'a real-looking 68-year-old man as Santa Claus, heavyset with a round belly, weathered ruddy cheeks, kind tired grey-blue eyes with crow\'s feet, a natural full white beard and moustache with slightly wiry uneven hairs, bushy white eyebrows, forehead damp with sweat, wearing a deep burgundy-red wool coat unbuttoned at the collar with worn cream sheepskin trim, a brown leather belt with a plain brass buckle, a soft red wool cap with cream trim, the coat looks hand-made and well used, not a costume';
const SACO = 'a large worn dark-red burlap sack with a rope tie';
const COZINHA = 'a Brazilian middle-class family kitchen on a hot Christmas Eve night, plain white wall tiles, white cabinets, a table with a light floral tablecloth and four wooden chairs, the table top clear, on the counter behind: a plain unbranded terracotta clay water filter with no label, a platter of sliced roast turkey, a bowl of farofa, a bowl of rice with raisins, a plate of rabanadas and a caramel flan, an open window with warm night air and a string of warm fairy lights on the right, one warm ceiling lamp above the table, an open door to a dark hallway on the far left';
const LURDES = 'Dona Lurdes, a 72-year-old Brazilian woman, short curly white hair, light-brown skin, round face with soft smile lines, small gold hoop earrings, wearing a light lilac cotton robe over a short-sleeve floral cotton nightgown';
const MARCIA = 'Márcia, a 46-year-old Brazilian woman, shoulder-length wavy dark-brown hair slightly messy from sleep, tan skin, oval face, wearing a plain coral short-sleeve cotton pyjama top';

/** Fundos desfocados recortados do quadro-mestre, para o fundo do close ser o lado certo da cozinha. */
const PLACAS = { porta: 'crop=iw*0.40:ih*0.40:0:ih*0.28', janela: 'crop=iw*0.46:ih*0.46:iw*0.54:ih*0.20' };

/** Cortes feitos na montagem, sem passar o rosto por outro modelo: fecham o quadro e tiram sobras das bordas. */
const RECORTES: Record<string, string> = {
  4: 'crop=iw*0.86:ih*0.86:iw*0.10:ih*0.14',
  12: 'crop=iw*0.5417:ih*0.5417:iw*0.1806:ih*0.0859',
};

/**
 * Correção de cor dos planos do cliente 1 (Seedream) para combinarem com os outros (Nano Banana 2): um pouco mais
 * escuros e quentes. Só cor, na montagem: o rosto não passa por outro modelo.
 */
const COR_CLIENTE = ',eq=brightness=-0.05:contrast=1.06:saturation=0.92,colorbalance=rm=0.04:bm=-0.07:bh=-0.05';
export const corDe = (id: string) => (PLANOS.find((p) => p.id === id.replace(/F$/, ''))!.refs.includes('cliente') ? COR_CLIENTE : '');

type Ref = 'noel' | 'cozinha' | 'porta' | 'janela' | 'pano' | 'surpresa' | 'cetico' | 'serio' | 'cliente' | 'lurdes' | 'marcia';
/** Papel de cada referência, dito no prompt na mesma ordem em que os arquivos são enviados. */
const REFS: Record<Ref, { arquivos: string[]; papel: string }> = {
  cozinha: { arquivos: [COZINHA_REF], papel: 'the kitchen: keep exactly this room, furniture, objects, colors and light' },
  porta: { arquivos: [`${Q}/placa-porta.png`], papel: 'the out-of-focus background to use: the dark hallway doorway of the kitchen, same colors and light. Fill the frame behind the person with it' },
  janela: { arquivos: [`${Q}/placa-janela.png`], papel: 'the out-of-focus background to use: the counter, clay filter and open window side of the kitchen, same colors and light. Fill the frame behind the person with it' },
  noel: { arquivos: [NOEL_REF], papel: 'the Santa character sheet: keep exactly this man, face, beard, cap, coat and belt' },
  cliente: {
    arquivos: [`${CLIENTE}/sem-corrente/principal.jpg`, `${CLIENTE}/cliente1-sorriso.jpg`],
    papel: 'the same real man: keep exactly his face, head shape, proportions, age, hair, beard stubble, eyebrows, skin marks and build; do not beautify, slim, or make him younger. Ignore the clothes, background and lighting of these photos',
  },
  // Fotos de expressão dele, recortadas acima do pescoço.
  surpresa: { arquivos: [`${CLIENTE}/sem-corrente/sobrancelhas.jpg`], papel: 'the same man raising his eyebrows: use his own raised eyebrows and forehead creases, ignore the open mouth' },
  cetico: { arquivos: [`${CLIENTE}/sem-corrente/careta.jpg`], papel: 'the same man raising one eyebrow: use only this eyebrow expression, not the face proportions of this photo' },
  serio: { arquivos: [`${CLIENTE}/sem-corrente/careta.jpg`], papel: 'the same man with a stern closed mouth: use only this mouth, not the eyebrows nor the face proportions of this photo' },
  pano: { arquivos: [`${Q}/placa-pano.png`], papel: 'the dish towel: keep exactly this cream fabric with thin red checks' },
  lurdes: { arquivos: [`${Q}/lurdes.png`], papel: 'Dona Lurdes: keep exactly this woman, hair, robe and nightgown' },
  marcia: { arquivos: [`${Q}/marcia.png`], papel: 'Márcia: keep exactly this woman, hair and pyjama top' },
};

const CAMISETA = 'wearing a plain navy-blue cotton crew-neck t-shirt, bare neck with no necklace and no chain';
const PANO = `${CAMISETA}, a red-and-white checked dish towel hanging over his left shoulder, the one nearest the RIGHT edge of the frame`;
// As fotos dele são selfies: sem isto, o quadro sai com cara de selfie (lente aberta, braço esticado).
const CINEMA = 'Photographed by a film crew from three meters away with an 85mm cinema lens at eye level, not a selfie: natural head proportions, background strongly out of focus, warm lamp as key light from the right with soft shadows on the far side of the face.';

interface Plano {
  id: string;
  /** Segundos na linha do tempo da montagem. */
  ini: number; fim: number;
  fala?: string;
  esboco: string;
  refs: (Ref | `quadro:${string}` | `espelho:${string}`)[];
  quadro: string;
  /** Quadro final: edição do inicial, descrevendo só o que muda. */
  final?: string;
  /**
   * Quadro final do cliente: texto inteiro, gerado de novo a partir das fotos originais e com a mesma semente do inicial.
   * Nunca se edita um quadro gerado dele: cada geração em cima de outra afasta o rosto.
   */
  finalInteiro?: string;
}

const SO_MUDA = 'Edit image 1 minimally: same person, same clothes, same camera framing, same background, same light, same image style. Change only this: ';

export const PLANOS: Plano[] = [
  { id: '1', ini: 0, fim: 2.4, esboco: 'wide shot of a kitchen at night, Santa on tiptoe with a big sack on his back sneaking left toward a table, dark doorway at far left, window with string lights at right',
    refs: ['cozinha', 'noel'],
    quadro: `Edit image 1: do not move the camera. The room stays exactly as it is: door on the far left, table in the center, window on the right, one hanging lamp. Add Santa in the right foreground, in front of the table and the front chair, partly covering them, closer to the camera, his entire body visible from cap to boots. He walks toward the LEFT edge of the frame (his nose points left), on tiptoe in an exaggerated sneaking step with one heel raised, ${SACO} over his back entirely inside the frame, one arm stretched out for balance, looking down at his own feet.`,
    final: 'Santa has sneaked two steps to the left and is now in the center of the frame, frozen mid-step on one foot, sack still on his back, his face turned to the far left toward the open door, eyes wide, caught. The room does not change.' },
  { id: '2', ini: 2.4, fim: 3.8, esboco: 'chest-up shot of a man in a t-shirt standing in a dark doorway, eyes wide, eyebrows raised, surprised, looking right',
    refs: ['cliente', 'surpresa', 'porta'],
    quadro: `Close chest-up shot of the man, ${CAMISETA}, standing in the hallway doorway, his face large in the frame, clearly startled: both eyebrows raised high with forehead creases, eyes very wide open, lips closed, head and gaze turned slightly to the RIGHT edge of the frame, arms down and out of frame, wooden door frame and dark hallway behind him. ${CINEMA}` },
  { id: '3', ini: 3.8, fim: 5.6, fala: 'Ho… ho…?', esboco: 'close-up of Santa, nervous forced smile, head turning left',
    refs: ['noel', 'janela', 'espelho:3'],
    quadro: 'Close-up of Santa, head and shoulders only, his face filling the frame. He is on the right half of the frame and faces the LEFT edge of the frame: his nose points left. His head is turned down toward the lower left, mouth closed, only his eyes look up to the far left, caught in the act. Pose like image 3, but much closer.',
    final: 'he holds a weak, nervous, forced smile, eyebrows raised, lips slightly parted, looking at someone beyond the left edge of the frame.' },
  { id: '4', ini: 5.6, fim: 7.0, esboco: 'close-up of a serious man in a t-shirt, white tiled wall behind, chin slightly lifted, looking right',
    refs: ['cliente', 'serio'],
    quadro: `Tight close-up of the man, only head and shoulders, his face filling half of the frame height, ${CAMISETA}, inside a kitchen at night; directly behind him, filling the whole background, a plain wall of white ceramic tiles, no lamp and no window in the frame. Three-quarter view, looking to the RIGHT edge of the frame, serious and composed, eyebrows level, stern and strict like a father, the straight unsmiling mouth of image 3, lips closed, chin level, eyes at eye level. The warm ceiling lamp lights his whole face and the wall evenly: bright, golden, no dark shadows, no ceiling visible. ${CINEMA}` },
  { id: '5', ini: 7.0, fim: 9.2, fala: 'Eu só vim deixar um presentinho…', esboco: 'medium shot of Santa standing with a sack on his shoulder, hunched, apologetic, facing left',
    refs: ['noel', 'janela', 'espelho:5'],
    quadro: `Medium shot, waist up, of Santa standing in the kitchen. He is on the right half of the frame and faces the LEFT edge of the frame: his nose points left. ${SACO} over his shoulder behind him, shoulders slightly hunched, apologetic eyes, eyebrows raised in the middle, mouth closed, his free arm hanging at his side. Pose like image 3, but closer.` },
  { id: '6', ini: 9.2, fim: 10.4, esboco: 'top-down shot of a full plate of food with steam on a floral tablecloth, pulled-out chair at the bottom, checked dish towel at the left edge',
    refs: ['cozinha'],
    quadro: 'Top-down close shot of this kitchen\'s table with the same light floral tablecloth: the seat of a pulled-out wooden chair at the bottom edge of the frame, one deep white plate in the center with sliced roast turkey, farofa and rice with raisins, a little steam rising, a folded white cloth napkin beside it, a red-and-white checked dish towel lying at the left edge of the table. No people, no hands, no cutlery, nothing else on the table.' },
  { id: '7a', ini: 10.4, fim: 11.6, esboco: 'medium shot of Santa seated at a table, napkin in collar, cheeks full, eyes closed in bliss, plate in front',
    refs: ['noel', 'janela', 'espelho:7a'],
    quadro: 'Medium shot of Santa seated at the kitchen table. He is on the right half of the frame and faces the LEFT edge of the frame: his nose points left. The table with the light cream floral tablecloth is at the lower left of the frame in front of him. A white cloth napkin tucked into his collar, cheeks full of food, mouth closed, eyes closed in bliss, both hands resting flat and empty on the tablecloth, one white plate of turkey, farofa and rice in front of him, no cutlery. Pose like image 3. The counter and open window with fairy lights blurred behind him.' },
  { id: '7b', ini: 11.6, fim: 12.2, esboco: 'top-down shot of two empty stacked plates next to a platter of french toast on a floral tablecloth',
    refs: ['quadro:6'],
    quadro: 'Edit image 1: same top-down framing, same table, tablecloth, chair, napkin, checked dish towel at the left edge and light. Replace the full plate with two empty used white plates stacked on each other, and beside them a platter of Brazilian rabanadas (golden fried french toast slices) dusted with cinnamon sugar. A few crumbs on the tablecloth. No steam, no hands, no cutlery.' },
  { id: '8', ini: 12.2, fim: 14.6, fala: 'Filho, eu tenho o mundo inteiro…', esboco: 'medium shot of Santa half-rising from a chair, napkin in collar, hand on the sack beside him, awkward smile',
    refs: ['quadro:7a', 'noel'],
    quadro: `Same scene and camera side as image 1. Medium shot of Santa half-risen from his chair behind the table, leaning forward. He is on the right half of the frame and faces the LEFT edge of the frame: his nose points left. White cloth napkin still tucked into his collar, cheeks normal, eyes open, one hand resting on the top of ${SACO} that stands on the chair beside him at the right, an awkward polite closed-mouth smile. The table in front of him has only an empty plate.`, },
  { id: '9', ini: 14.6, fim: 15.8, esboco: 'chest-up shot of a man with arms crossed, checked dish towel on his shoulder, one eyebrow raised, looking right, fridge behind',
    refs: ['cliente', 'cetico', 'pano'],
    quadro: `Chest-up shot of the man standing in the kitchen, ${PANO}, arms crossed over his chest, his face large in the frame, three-quarter view looking to the RIGHT edge of the frame, lips closed, skeptical, one eyebrow raised clearly higher than the other; behind him a plain white refrigerator and white tiles. ${CINEMA}` },
  { id: '10', ini: 15.8, fim: 17.0, esboco: 'close-up of Santa seated, cheeks full, wide eyes, stack of four empty plates behind him',
    refs: ['quadro:7a', 'noel'],
    quadro: 'Same scene as image 1, closer: close-up of Santa seated at the table, head and shoulders. He is on the right half of the frame and faces the LEFT edge of the frame: his nose points left. Cheeks comically full of food, mouth closed, eyes wide open looking left like a scolded child, white cloth napkin tucked into his collar; on the table at the lower left, softly blurred, a stack of exactly four empty white plates. Same blurred window with fairy lights behind.' },
  { id: '11', ini: 17.0, fim: 19.8, fala: 'Nas outras casas, tá todo mundo dormindo.', esboco: 'close-up of Santa seated, looking down at the table, thoughtful, sad, napkin in collar',
    refs: ['quadro:10', 'noel'],
    quadro: 'Edit image 1: same man, same place, same framing, napkin, window and stack of plates. He is on the right half of the frame and faces the LEFT edge of the frame: his nose points left. Change his expression: his cheeks are normal, not full; he looks down at the table, eyelids lowered, mouth closed, quiet, thoughtful, a little sad. Slightly darker corners.' },
  { id: '12', ini: 19.8, fim: 21.0, esboco: 'tight close-up of a man listening, soft attentive eyes, three-quarter view, blurred string lights',
    refs: ['cliente', 'pano', 'janela'],
    quadro: `Tight close-up of only the man\'s face, filling most of the frame, three-quarter view turned to the RIGHT edge of the frame his eyes looking at someone seated just beyond the right edge of the frame, ${PANO} barely visible at the bottom, his whole head inside the frame, mouth flat and serious, corners of the mouth level, not smiling at all, brow relaxed, eyes soft and attentive, listening to someone. Behind him only the dark open window with small warm fairy lights, out of focus. ${CINEMA}` },
  { id: '13', ini: 21.0, fim: 24.4, fala: 'Ninguém nunca fez um prato pra mim.', esboco: 'tight close-up of Santa looking down with teary eyes',
    refs: ['quadro:11', 'noel'],
    quadro: 'Same scene as image 1 with the camera closer: his face fills most of the frame. He is on the right half of the frame and faces the LEFT edge of the frame: his nose points left. White napkin at his collar, looking down, eyes glistening with held-back tears, mouth closed, vulnerable. Warm lamp light, darker corners.',
    final: 'he has slowly raised his eyes and now looks to the left of frame, moist eyes, a fragile hopeful expression, mouth closed.' },
  { id: '14', ini: 24.4, fim: 25.8, esboco: 'close-up of a man with a small warm closed-lip smile, window with string lights behind',
    refs: ['cliente', 'pano', 'janela'],
    quadro: `Close-up of the man, head and shoulders, ${PANO}, almost frontal, head turned slightly to the RIGHT edge of the frame, lips closed, a small, warm, genuine closed-lip smile like in image 1, cheeks slightly lifted, eyes bright and moved; the open kitchen window with fairy lights behind him. ${CINEMA}` },
  { id: '15a', ini: 25.8, fim: 27.0, esboco: 'close-up of an elderly woman with curly white hair in a doorway, wide eyes, messy hair, looking right',
    refs: ['lurdes', 'porta'],
    quadro: 'Close-up of Dona Lurdes, head and shoulders, standing in the hallway doorway, her face large in the frame, hair a little messy from sleep, eyes wide in amazement, eyebrows raised, lips closed, looking to the RIGHT edge of the frame in disbelief, dark hallway blurred behind her. Warm lamp light on her face.' },
  { id: '15b', ini: 27.0, fim: 28.0, esboco: 'close-up of a middle-aged woman with wavy dark hair in a doorway, wide eyes, looking far right',
    refs: ['marcia', 'porta'],
    quadro: 'Close-up of Márcia, head and shoulders, alone in the hallway doorway, her face large in the frame, eyes wide in amazement, eyebrows raised, lips closed, looking to the RIGHT edge of the frame, dark hallway blurred behind her. Warm lamp light on her face.' },
  { id: '16', ini: 28.0, fim: 30.8, fala: 'Senta aí, que daqui ninguém sai sem comer.', esboco: 'medium shot of Santa seated at the table, relaxed, pointing with his chin to empty chairs, stack of plates',
    refs: ['quadro:7a', 'noel'],
    quadro: 'Same scene and camera side as image 1. Medium shot of Santa seated at the table. He is on the right half of the frame and faces the LEFT edge of the frame: his nose points left. White cloth napkin tucked into his collar, cheeks normal, eyes open, relaxed and content, warm closed-mouth smile, chin slightly lifted toward the left, both hands flat and empty on the tablecloth, a stack of exactly four empty white plates beside him on the table, one empty wooden chair at the far left.' },
  { id: '17', ini: 30.8, fim: 31.8, esboco: 'close-up of the middle-aged woman with wavy dark hair in the doorway, small amused smile, looking right',
    refs: ['quadro:15b', 'marcia'],
    quadro: `${SO_MUDA}a small amused closed-lip smile, relaxed eyebrows, eyes looking to the right of frame. No other person in the frame.` },
  { id: '18', ini: 31.8, fim: 34.6, esboco: 'man large in left foreground with dish towel on shoulder smiling, blurred background: Santa at a table with two women seen from behind',
    refs: ['cliente', 'pano', 'cozinha', 'noel'],
    quadro: `The man large in the left half of the foreground, chest up, three-quarter view, in sharp focus, ${PANO}, small warm closed-lip smile like in image 1, looking to the RIGHT edge of the frame toward the table, the dish towel on the shoulder closest to the table and to the center of the frame, his other shoulder bare. Far behind him on the right, small and heavily out of focus: the old Santa of the last image, with a completely different face from the man in front: long full white beard, burgundy-red wool cap with cream trim on his head, dark burgundy wool coat with cream sheepskin collar, NOT a bright red suit, seated at the kitchen table facing the camera, and two women seated with their backs to the camera, one with short curly white hair in a light lilac robe, one with wavy dark-brown hair in a coral top, plates on the table. Only these four people. The upper third of the frame is calm and empty. ${CINEMA}` },
];

function pedidoEsboco(p: Plano): PedidoImagem {
  return { modelo: 'esboco', saida: `${BASE}/esbocos/${p.id}.png`, prompt: `Loose storyboard pencil sketch with grey wash, ${/Santa/.test(p.esboco) ? 'the only color is muted red on Santa\'s coat' : 'black and white only'}, simple clean lines, vertical frame, no text: ${p.esboco}.` };
}

function montar(refs: Plano['refs'], texto: string): Pick<PedidoImagem, 'prompt' | 'refs'> {
  const arquivos: string[] = [];
  const papeis: string[] = [];
  for (const r of refs) {
    const { arquivos: a, papel } = r.startsWith('espelho:')
      ? { arquivos: [`${Q}/espelho-${r.slice(8)}.png`], papel: 'only a pose and direction reference; ignore its background' }
      : r.startsWith('quadro:')
      ? { arquivos: [`${Q}/${r.slice(7)}.png`], papel: 'a previous frame of the same film: match its place, light and continuity' }
      : REFS[r as Ref];
    const de = arquivos.length + 1;
    arquivos.push(...a);
    papeis.push(a.length > 1 ? `Images ${de} to ${arquivos.length} show ${papel}.` : `Image ${de} is ${papel}.`);
  }
  return { refs: arquivos, prompt: `${papeis.join(' ')}\n${texto} ${ESTILO}` };
}

/** Pedido do quadro inicial ("9") ou final ("9F") de um plano. O rosto do cliente 1 sai sempre no Seedream 4.5. */
export function pedidoQuadro(id: string, modelo?: string): PedidoImagem {
  const i = PLANOS.findIndex((x) => x.id === id.replace(/F$/, ''));
  const p = PLANOS[i];
  if (!p) throw new Error(`plano desconhecido: ${id}`);
  const saida = `${Q}/${id}.png`;
  const final = id.endsWith('F');
  if (p.refs.includes('cliente')) {
    const texto = final ? p.finalInteiro : p.quadro;
    if (!texto) throw new Error(`plano ${p.id} não tem quadro final`);
    return { modelo: modelo ?? 'seedream45', saida, seed: 1000 + i, ...montar(p.refs, texto) };
  }
  if (!final) return { modelo: modelo ?? 'nano2', saida, ...montar(p.refs, p.quadro) };
  if (!p.final) throw new Error(`plano ${p.id} não tem quadro final`);
  return { modelo: modelo ?? 'nano2', saida, ...montar([`quadro:${p.id}`], SO_MUDA + p.final) };
}

export const TODOS = PLANOS.flatMap((p) => (p.final || p.finalInteiro ? [p.id, `${p.id}F`] : [p.id]));

const FOLHAS: PedidoImagem[] = [
  { modelo: 'nano2', saida: NOEL_REF, prompt: `Character reference photograph: ${NOEL}. Two views of the same man on a plain neutral grey studio background: on top, a large close-up of his face, frontal, neutral expression; below, the same man full body in three-quarter view, arms relaxed. ${ESTILO.replace('One single full-bleed vertical 9:16 photograph, no borders, ', '')}` },
  { modelo: 'nano2', saida: COZINHA_REF, prompt: `Wide establishing shot at table height of ${COZINHA}. Empty room, no people. Everything in focus. ${ESTILO}` },
  { modelo: 'nano2', saida: `${Q}/lurdes.png`, prompt: `Reference photograph, chest up, frontal, neutral relaxed face, lips closed, plain neutral grey background: ${LURDES}. Ordinary natural-looking person, not a model. ${ESTILO}` },
  { modelo: 'nano2', saida: `${Q}/marcia.png`, prompt: `Reference photograph, chest up, frontal, neutral relaxed face, lips closed, plain neutral grey background: ${MARCIA}. Ordinary natural-looking person, not a model. ${ESTILO}` },
];

interface Clipe {
  seg: number;
  /** Quadro final: o mesmo id = laço (o rosto volta ao ponto de partida). */
  fim?: string;
  prompt: string;
}

// Receita aprovada no plano 14: Seedream das fotos originais, mesma imagem no início e no fim, um movimento pequeno.
const MUDO = (pron: 'He' | 'She', pos: 'His' | 'Her') => `${pron} does not speak. ${pos} lips do not move the whole time. No dialogue, no voice. ${pos} identity, age and facial features stay the same; only the described small movement happens, then ${pron.toLowerCase()} rests in the same position. The background does not change.`;
export const VOZ = 'Natural lip sync. He speaks with the voice of @Voice1: a deep, warm, slightly gravelly baritone of a man in his late sixties, soft-spoken and gentle. Voice only: no music, no background sound.';

/** Clipes do Kling 4 (pt-BR). Planos sem clipe (6, 7b, 10) são imagem com movimento na montagem; o 17 sai do fim do 15b. */
export const CLIPES: Record<string, Clipe> = {
  1: { seg: 3, fim: '1F', prompt: 'Static camera. Santa sneaks one slow exaggerated tiptoe step to the left, balancing the sack, then suddenly freezes mid-step, pulls his arm in and only his eyes turn to the far left. No speech, no music.' },
  2: { seg: 3, fim: '2', prompt: `Static camera. The man is frozen in silent surprise, staring to the right: only his eyes make a tiny movement and he breathes. His mouth keeps exactly the same slightly parted shape from the first to the last frame, jaw completely still. ${MUDO('He', 'His')}` },
  3: { seg: 3, fim: '3F', prompt: `Static camera. Santa slowly turns his eyes and head a little to the left, forces a weak nervous smile and lets out a hesitant, breathy Santa laugh, almost a question: "Ho… ho…?" ${VOZ}` },
  4: { seg: 3, fim: '4', prompt: `Static camera. Serious and unsmiling, the man gives one small firm nod of his chin toward the right, as if pointing at a chair. ${MUDO('He', 'His')}` },
  5: { seg: 4, prompt: `Static camera. Santa looks to the left and says softly in Brazilian Portuguese, apologetic: "Eu só vim deixar um presentinho…" His arms and the sack do not move. ${VOZ}` },
  '7a': { seg: 3, prompt: 'Static camera. Santa chews slowly with full cheeks, mouth closed and eyes closed, and gives a small happy nod. His hands stay flat on the table; the plate does not move. No speech, no music.' },
  8: { seg: 4, prompt: `Static camera. Santa straightens up a little and says politely in Brazilian Portuguese, a bit embarrassed: "Filho, eu tenho o mundo inteiro pra visitar." His hand stays on the sack; the stack of plates does not move. ${VOZ}` },
  9: { seg: 3, fim: '9', prompt: `Static camera. The man holds the skeptical stare to the right and lifts the raised eyebrow a little higher once. His arms stay crossed. ${MUDO('He', 'His')}` },
  11: { seg: 4, prompt: `Static camera. Santa swallows, keeps looking down and says quietly in Brazilian Portuguese: "Nas outras casas, tá todo mundo dormindo." Then he closes his mouth. No hand movement; the plates do not move. ${VOZ}` },
  12: { seg: 3, fim: '12', prompt: `Static camera. The man listens, completely still, breathes calmly and blinks once quickly. He does not smile. ${MUDO('He', 'His')}` },
  13: { seg: 5, fim: '13F', prompt: `Very slow push-in. Santa, looking down, says very quietly in Brazilian Portuguese: "Ninguém nunca fez um prato pra mim." Then he closes his mouth and slowly raises his eyes to the left. No hand movement. ${VOZ}` },
  14: { seg: 3, fim: '14', prompt: `Static camera. The man keeps the small warm closed-lip smile, breathes calmly, blinks once and gives one tiny nod. ${MUDO('He', 'His')}` },
  '15a': { seg: 3, fim: '15a', prompt: `Static camera. The woman stands frozen in disbelief, looking to the right, and blinks once quickly. ${MUDO('She', 'Her')}` },
  '15b': { seg: 3, fim: '17', prompt: 'Static camera. The woman stares to the right in amazement for one second, then her face slowly relaxes into a small amused closed-lip smile. She does not speak. Her lips stay closed the whole time. No dialogue, no voice. Her identity, age and facial features stay the same. The background does not change.' },
  16: { seg: 4, prompt: `Static camera. Santa looks to the left and, while nodding his chin toward the empty chair, says warmly in Brazilian Portuguese, like friendly advice: "Senta aí, que daquí ninguém sai sem comer." His hands stay flat on the table; the plates do not move. ${VOZ}` },
  18: { seg: 3, fim: '18', prompt: `Static camera. The man in the foreground keeps the small closed-lip smile, looking to the right, and blinks once slowly. In the blurred background, Santa and the two women barely move. ${MUDO('He', 'His')}` },
};

/** Lista o que falta gerar, com o custo de uma tentativa. Não gera nada. */
function listarClipes() {
  let total = 0;
  for (const [id, c] of Object.entries(CLIPES).sort(([a], [b]) => parseInt(a) - parseInt(b) || a.localeCompare(b))) {
    const feito = existsSync(`${BASE}/clipes/${id}.mp4`);
    const usd = custoEstimado(MODELOS.kling4, c.seg, true);
    if (!feito) total += usd;
    console.log(`${id}\t${c.seg} s\t${usd.toFixed(2)} US$\t${feito ? 'feito' : 'falta'}\t${c.fim === id ? 'laço' : c.fim ? `fim: ${c.fim}` : 'início fixo'}`);
  }
  console.log(`falta: ${total.toFixed(2)} US$ numa passagem`);
}

/** Textos do cartão final. O nome da família vem do pedido, fora do Git; "Silva" é só o exemplo. */
export function cartaoFinal(idioma: 'pt' | 'en' = 'pt', pedido = `${BASE}/pedido.json`): { texto: string; aviso: string; familia: string } {
  const lido = existsSync(pedido) ? (JSON.parse(readFileSync(pedido, 'utf8')) as { familia?: string }) : {};
  const familia = lido.familia?.trim() || 'Silva';
  return idioma === 'pt'
    ? { texto: `Sempre cabe mais um prato.\nFeliz Natal da família ${familia}`, aviso: 'Feito com IA', familia }
    : { texto: `There's always room for one more plate.\nMerry Christmas from the ${familia} family`, aviso: 'Made with AI', familia };
}

const FONTE = 'C\\:/Windows/Fonts/arialbd.ttf';

/** Monta os tempos do roteiro com um quadro por plano (final na segunda metade, quando existe) e as legendas. */
function animatic(fonte: 'esbocos' | 'quadros') {
  const pasta = `${BASE}/${fonte}`;
  const tmp = `${BASE}/tmp`;
  mkdirSync(tmp, { recursive: true });
  const cartao = cartaoFinal();
  const entradas: string[] = [];
  const filtros: string[] = [];
  let n = 0;
  for (const p of PLANOS) {
    const dur = p.fim - p.ini;
    const temFinal = fonte === 'quadros' && existsSync(`${pasta}/${p.id}F.png`);
    const partes = temFinal ? [[p.id, dur / 2], [`${p.id}F`, dur / 2]] as const : [[p.id, dur]] as const;
    for (const [id, d] of partes) {
      entradas.push('-loop', '1', '-framerate', '25', '-t', d.toFixed(3), '-i', `${pasta}/${id}.png`);
      let f = `[${n}:v]scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,setsar=1${fonte === 'quadros' ? corDe(p.id) : ''},drawtext=fontfile='${FONTE}':text='${p.id}':x=24:y=24:fontsize=34:fontcolor=white:box=1:boxcolor=black@0.5:boxborderw=8`;
      if (p.fala) {
        const arq = `${tmp}/legenda-${p.id}.txt`;
        const palavras = p.fala.split(' ');
        const meio = p.fala.length > 24 ? Math.ceil(palavras.length / 2) : palavras.length;
        writeFileSync(arq, [palavras.slice(0, meio).join(' '), palavras.slice(meio).join(' ')].filter(Boolean).join('\n'));
        f += `,drawtext=fontfile='${FONTE}':textfile='${arq}':x=(w-text_w)/2:y=h-230:fontsize=42:fontcolor=white:borderw=4:bordercolor=black:line_spacing=10:text_align=C`;
      }
      if (p.id === '18') {
        writeFileSync(`${tmp}/cartao.txt`, cartao.texto);
        f += `,drawtext=fontfile='${FONTE}':textfile='${tmp}/cartao.txt':enable='gte(t,1.4)':x=(w-text_w)/2:y=150:fontsize=42:fontcolor=white:borderw=4:bordercolor=black:line_spacing=12:text_align=C,drawtext=fontfile='${FONTE}':text='${cartao.aviso}':enable='gte(t,1.4)':x=(w-text_w)/2:y=h-70:fontsize=24:fontcolor=white:borderw=2:bordercolor=black`;
      }
      filtros.push(`${f},format=yuv420p[v${n}]`);
      n++;
    }
  }
  const total = PLANOS.at(-1)!.fim;
  const grafo = `${filtros.join(';')};${Array.from({ length: n }, (_, i) => `[v${i}]`).join('')}concat=n=${n}:v=1:a=0[v]`;
  const saida = `${BASE}/animatic-${fonte}.mp4`;
  // Clique do interruptor em 1,5 s e batida leve de 100 bpm de 9,2 a 17,0 s: dá para sentir os cortes da parte cômica.
  const som = `aevalsrc='0.5*sin(2*PI*1800*t)*exp(-90*(t-1.5))*between(t,1.5,1.6)+0.35*sin(2*PI*110*t)*exp(-9*mod(t-9.2,0.6))*between(t,9.2,17.0)':s=44100:d=${total}`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...entradas, '-f', 'lavfi', '-i', som, '-filter_complex', grafo, '-map', '[v]', '-map', `${n}:a`, '-r', '25', '-c:v', 'libx264', '-crf', '27', '-preset', 'medium', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', saida], { stdio: 'inherit' });
  console.log(saida);
}

/** Folha de contato com os quadros existentes, numerados. */
function contato(saida = `${BASE}/folha-de-contato.jpg`, ids = TODOS, colunas = 6) {
  const achados = ids.filter((id) => existsSync(`${Q}/${id}.png`));
  const linhas = Math.ceil(achados.length / colunas);
  const filtros = achados.map((id, i) => `[${i}:v]scale=360:640:force_original_aspect_ratio=increase,crop=360:640,setsar=1${corDe(id)},drawtext=fontfile='${FONTE}':text='${id.endsWith('F') ? `${id.slice(0, -1)} final` : id}':x=12:y=12:fontsize=34:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=8,pad=372:652:6:6:white[a${i}]`);
  const posicoes = achados.map((_, i) => `${(i % colunas) * 372}_${Math.floor(i / colunas) * 652}`).join('|');
  const grafo = achados.length === 1 ? `${filtros[0]};[a0]null[v]` : `${filtros.join(';')};${achados.map((_, i) => `[a${i}]`).join('')}xstack=inputs=${achados.length}:layout=${posicoes}:fill=white[v]`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...achados.flatMap((id) => ['-i', `${Q}/${id}.png`]), '-filter_complex', grafo, '-map', '[v]', '-frames:v', '1', '-q:v', '3', saida], { stdio: 'inherit' });
  console.log(`${saida}: ${achados.length} quadros, ${linhas} linhas`);
}

if (import.meta.main) {
  const [cmd, ...a] = process.argv.slice(2);
  mkdirSync(`${BASE}/esbocos`, { recursive: true });
  mkdirSync(Q, { recursive: true });
  const prod = PRODUCOES.prova;
  if (cmd === 'esbocos') await lote(prod, PLANOS.map(pedidoEsboco));
  else if (cmd === 'folhas') await lote(prod, FOLHAS);
  else if (cmd === 'placas') {
    // Pano de prato do plano 6, para a estampa ser a mesma no ombro dele.
    if (existsSync(`${Q}/6.png`)) execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', `${Q}/6.png`, '-vf', 'crop=iw*0.14:ih*0.30:0:ih*0.455,scale=512:-2:flags=lanczos', `${Q}/placa-pano.png`]);
    for (const [nome, corte] of Object.entries(PLACAS)) execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', COZINHA_REF, '-vf', `${corte},scale=768:1376,gblur=sigma=14`, `${Q}/placa-${nome}.png`]);
  } else if (cmd === 'recortar') {
    for (const id of a) {
      const inteiro = `${Q}/${id}.inteiro.png`;
      if (!existsSync(inteiro)) renameSync(`${Q}/${id}.png`, inteiro);
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', inteiro, '-vf', RECORTES[id]!, `${Q}/${id}.png`]);
    }
  } else if (cmd === 'espelho') {
    // Quadro com o personagem virado para o lado errado serve, espelhado, de referência de pose.
    for (const id of a) execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', `${BASE}/descartados/${id}.v1.png`, '-vf', 'hflip', `${Q}/espelho-${id}.png`]);
  }
  else if (cmd === 'quadros') {
    const mi = a.indexOf('--modelo');
    const modelo = mi >= 0 ? a.splice(mi, 2)[1] : undefined;
    const ids = a.length ? a : TODOS;
    // Cada rodada só pede o que já tem as referências prontas (um quadro pode depender de outro).
    for (let faltam = ids.map((id) => pedidoQuadro(id, modelo)).filter((p) => !existsSync(p.saida)); faltam.length;) {
      const prontos = faltam.filter((p) => p.refs!.every((r) => existsSync(r)));
      if (!prontos.length) throw new Error(`referência ausente: ${faltam.flatMap((p) => p.refs!).filter((r) => !existsSync(r)).join(', ')}`);
      await lote(prod, prontos);
      faltam = faltam.filter((p) => !prontos.includes(p));
    }
  } else if (cmd === 'animatic') animatic(a[0] === 'quadros' ? 'quadros' : 'esbocos');
  else if (cmd === 'clipes') listarClipes();
  else if (cmd === 'clipe') {
    const c = CLIPES[a[0]!];
    if (!c) throw new Error(`plano sem clipe: ${a[0]}`);
    const fala = c.prompt.includes('@Voice1');
    const voz = fala ? (JSON.parse(readFileSync(`${BASE}/voz-noel.json`, 'utf8')) as { id: string }).id : undefined;
    await gerar(prod, fala ? 'kling4voz' : 'kling4', `${Q}/${a[0]}.png`, `${BASE}/clipes/${a[0]}.mp4`, c.seg, c.prompt, true, undefined, c.fim && `${Q}/${c.fim}.png`, voz);
  } else if (cmd === 'voz') {
    // Voz do Papai Noel (inventada pelo Kling no plano 13, aprovada pelo dono), fixa para os outros planos com fala.
    if (existsSync(`${BASE}/voz-noel.json`)) throw new Error('a voz já foi criada');
    writeFileSync(`${BASE}/voz-noel.json`, JSON.stringify({ id: await criarVoz(prod, a[0]!) }));
  } else if (cmd === 'contato') contato(a[0], a.length > 1 ? a.slice(1) : undefined);
  else console.log('uso: esbocos | folhas | quadros [ids] [--modelo m] | animatic [esbocos|quadros] | contato [saida ids...]');
}
