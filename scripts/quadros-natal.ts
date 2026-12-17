// Monta os prompts dos quadros-chave do vídeo de Natal (entrega A2) a partir das frases fixas do roteiro.
// Uso: node scripts/quadros-natal.ts <saida.json>   (só escreve o JSON; quem gera é o ComfyUI)
import { writeFileSync } from 'node:fs';

const ESTILO = 'photorealistic candid photograph, 35mm lens, shallow depth of field, natural skin texture with pores, warm tungsten light mixed with soft fairy-light glow, subtle film grain, vertical 9:16 frame, no text, no letters, no logos, no watermark';
const CENARIO = 'a modest Brazilian middle-class living room at night on Christmas Eve, a dining table with a white tablecloth, a roast turkey on an oval white platter, bowls of farofa and white rice, a plate of rabanada, a string of warm white fairy lights along the wall, a small decorated artificial Christmas tree in the corner, a white standing fan, an open glass door to a small veranda';
const LURDES = 'Dona Lurdes, a 74-year-old Brazilian grandmother, short curly white hair, light-brown skin, round face with smile lines, small gold hoop earrings, sleeveless navy-blue dress with small white flowers';
const MARCIA = 'Márcia, a 46-year-old Brazilian woman, shoulder-length wavy dark-brown hair, tan skin, oval face, sleeveless plain red blouse, thin gold necklace';
const ROBERTO = 'Roberto, a 49-year-old Brazilian man, short black hair greying at the temples, neatly trimmed short beard, brown skin, plain light-green short-sleeve button-up shirt';
const NOEL = 'a stocky man with a round belly in a plain red velvet Santa suit with white fur trim, a wide black belt with a plain square silver buckle, white gloves, wearing a full-head latex Santa Claus mask with rosy rubber cheeks, a fixed painted smile, an attached fluffy white beard and an attached red hat with a white pompom; the mask looks slightly fake and rubbery';
const ZECA = 'Tio Zeca, a 52-year-old Brazilian man, stocky with a round belly, light-brown skin, short messy salt-and-pepper hair flattened by sweat, thick black eyebrows, clean-shaven, flushed red sweaty cheeks, wearing the same plain red velvet Santa suit with white fur trim, a wide black belt with a plain square silver buckle and white gloves';

const q: Record<string, string> = {
  q1: `Wide shot at eye level of ${CENARIO}. Seated at the table: ${LURDES} at the head of the table, ${MARCIA} on the left side, ${ROBERTO} on the right side, all with hands resting on the table, talking calmly. One empty chair with a clean plate in the foreground. ${ESTILO}`,
  q2: `Medium close-up of ${LURDES}, seated at the Christmas table, chest up, three-quarter view facing the camera, suspicious raised eyebrow, hands out of frame. Background softly blurred: fairy lights and part of ${CENARIO}. ${ESTILO}`,
  q3: `Medium shot from inside the living room toward the open glass door of the veranda at night: ${NOEL} stands still in the doorway, full body from the knees up, arms relaxed at his sides, dark veranda behind him with a few potted plants. Warm room light on the suit. ${ESTILO}`,
  q4: `Close-up of ${MARCIA} at the Christmas table, shoulders up, facing slightly off-camera toward a doorway, mouth half open in shock, eyes wide, hands out of frame. Blurred fairy lights behind her. ${ESTILO}`,
  q5: `Close-up of ${LURDES}, shoulders up, staring toward a doorway off-camera, astonished expression, hands out of frame. Blurred Christmas tree lights behind her. ${ESTILO}`,
  q6a: `Medium shot of ${NOEL} standing just inside the living room by the open veranda door, waist up, both gloved hands holding the bottom edge of the rubber mask under the white beard, about to pull it up. ${CENARIO} softly blurred behind. ${ESTILO}`,
  q6b: `Medium shot of ${ZECA} standing just inside the living room by the open veranda door, waist up, same framing, same light and same background as the masked shot, holding the empty rubber Santa mask with attached white beard and red hat low in his right gloved hand, panting, relieved grin. ${ESTILO}`,
  q7: `Medium close-up of ${ZECA}, chest up, facing the camera, panting with a big warm grin, sweat on his forehead, hands out of frame. Blurred fairy lights and Christmas tree behind. ${ESTILO}`,
  q8: `Medium shot across the Christmas table: ${LURDES} and ${MARCIA} seated side by side, facing the camera, starting to laugh, hands resting on the table; ${ROBERTO} slightly out of focus behind them, also smiling. ${CENARIO} around them. ${ESTILO}`,
};
writeFileSync(process.argv[2], JSON.stringify(q, null, 2));
console.log(Object.keys(q).join(' '));
