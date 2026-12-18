// Cliente 1: imagens do storyboard (Seedream 4.5, 0,04 US$ cada). Nenhum vídeo. Pula o que já existe; a versão muda a semente.
// `quadros` ENVIA à fal.ai retratos aprovados e recortes de rosto; `cenarios` e `figurino` não levam rosto. Nunca a foto do grupo.
// Só com o ok do dono e o valor em cenas/cliente1/teto.json.
//   node scripts/storyboard-cliente1.ts cenarios|figurino|quadros [versao] [id ...]
//   node scripts/storyboard-cliente1.ts usar quadros E1 2     (a versão 2 passa a ser a E1 do filme)
//   node scripts/storyboard-cliente1.ts final [versao]          (a foto dos seis: uma passada por cima da montagem de final-cliente1.py)
// O quadro nasce em 2304x4096 (versoes/, para a parede e os detalhes). O do filme é a redução para 1440x2560, feita uma vez só,
// em `usar` ou na primeira versão: é esse arquivo que o auditor vê e que vai ao vídeo, byte a byte.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { conferir, lerPlano, LIMITE_DONO, refsDo, textoDoQuadro, type Plano } from './cliente1.ts';
import { IMAGENS, lote, type Producao } from './video-pago.ts';

const PASTA = 'cenas/cliente1';
const DESTINO: Record<string, string> = { cenarios: 'cenario', figurino: 'figurino', quadros: 'quadros-v2' };

const LUZ = 'Use picture 1 only for the light, the sky colors and the style of the invented city: dusk, deep violet-blue sky with a thin warm band on the horizon, soft light from the front right. Photorealistic film still, vertical 9:16, 50 mm lens, camera at chest height and level. Completely empty: no people, no animals, no text, no signs, no logos, no recognizable building.';
export const CENARIOS: Record<string, string> = {
  rua: `A quiet clean city street between low buildings, seen straight along the street, wide dry sidewalk in front, no moving cars. ${LUZ}`,
  laje: `Standing on the flat roof of a two-story building: bare concrete roof floor fills the whole lower part of the picture up to the bottom edge, a low parapet across the back, the tops of other low buildings behind it, plenty of open sky in the upper half. No street, no road, no lane markings. ${LUZ}`,
  varanda: `Standing outdoors on a wide open balcony high on a building, light stone floor up to the bottom edge, a simple metal railing across the whole back, city far below and open sky behind, the floor and railing evenly lit by soft dusk light. No door, no window, no walls, no ceiling, not seen from inside a room. ${LUZ}`,
};

export const textoFigurino = (p: Plano, n: string) => [
  'Costume reference photo: one complete empty suit standing upright on an invisible mannequin, front view, the whole suit from collar to boots small enough to fit entirely in the picture, empty space above the open empty collar, arms slightly away from the body, gloves and boots included. No head, no neck, no face, no hair, no person.',
  `Picture 1 shows the suit: keep its design, materials and colors. The wearer is described only so you know the colors and the emblem; draw nothing but the clothes: ${p.pessoas[n]}.`,
  'Replace the chest emblem of picture 1 with exactly the plain one described: one simple flat shape, with no letter, star, heart, symbol or drawing inside or around it.',
  'Plain light gray background, even soft light, photorealistic, vertical. No text, no logos, no weapons.',
].join(' ');

/** Foto dos seis: a montagem dá lugar, ordem e pose; a passada só junta as duas metades numa fotografia. */
export const refsFinal = (p: Plano) => ['quadros-v2/versoes/j-montada.png', ...Object.keys(p.pessoas).map((n) => `rosto-mestre/aprovado/${n.toLowerCase()}.png`), 'quadros-v2/h2e.png', 'quadros-v2/h2d.png'];
export const textoFinal = (p: Plano) => [
  'Picture 1 is a rough montage of two halves. Turn it into one single seamless real photograph: same camera, same framing, same six people in the same order, places, sizes and poses, full bodies from hair to boots, same empty dark area at the bottom. Do not zoom in: there is an empty margin of background at the left of the first person and at the right of the last person, and the whole body of all six, both arms included, is inside the picture.',
  'One continuous low stone parapet wall and one continuous stone-tile floor run behind and under all six, without a step or a seam in the middle. One single column of golden light stands exactly in the center, behind the parapet wall, between and behind the two middle people; it has the same width from the top of the picture down to the top of the wall.',
  'The sky is the one of pictures 8 and 9: deep navy night clouds above, a thin, dim, dark ember band just over the city skyline; it is night, not sunset. Clouds fade softly into the band, without any bright line across the sky. It is smooth around every head, with no boxes or halos.',
  ...Object.keys(p.pessoas).map((n, i) => `Person ${i + 1} from the left is ${n}: ${p.pessoas[n]}; face and hair exactly as in picture ${i + 2}; suit and gloves as in picture ${i < 3 ? 8 : 9}.`),
  'Hands, seen in pictures 8 and 9 too: person 1 stands with BOTH gloved hands on his own hips, elbows out; person 6 has one gloved hand on her hip and the other arm down with the green glow; person 4 has his arms crossed; the others have their arms down.',
  'Person 4 keeps his full, voluminous, dark curly hair. All gloves are dark and cover every finger. Each chest emblem glows warm gold. Exactly six people, nobody else, no moon, no text.',
  p.identidade, p.comum,
].join(' ');

if (import.meta.main) {
  const [cmd = '', ...a] = process.argv.slice(2);
  const pasta = DESTINO[(cmd === 'usar' ? a.shift() : cmd === 'final' ? 'quadros' : cmd) ?? ''];
  if (!pasta) throw new Error('uso: cenarios|figurino|quadros [versao] [id ...] | usar <etapa> <id> <versao>');
  const arquivo = (id: string, v: string) => `${PASTA}/${pasta}/versoes/${id.toLowerCase()}-v${v}.png`;
  // Os quadros citam cenario/ e figurino/ em minúsculas; a primeira versão vira a do filme até outra ser escolhida
  const final = (id: string) => `${PASTA}/${pasta}/${id.toLowerCase()}.png`;
  mkdirSync(`${PASTA}/${pasta}/versoes`, { recursive: true });
  const adotar = (id: string, v: string) => (pasta === DESTINO.quadros
    ? execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', arquivo(id, v), '-vf', 'scale=1440:2560:flags=lanczos', '-frames:v', '1', final(id)])
    : copyFileSync(arquivo(id, v), final(id)));
  if (cmd === 'final') {
    const plano = lerPlano(), v = a[0] ?? '1', { teto } = JSON.parse(readFileSync(`${PASTA}/teto.json`, 'utf8')) as { teto: number };
    const { seedream45 } = IMAGENS;
    IMAGENS.seedream45g = { ...seedream45!, corpo: (...x) => ({ ...(seedream45!.corpo(...x) as object), image_size: { width: 2304, height: 4096 } }) };
    await lote({ livro: `${PASTA}/gastos.jsonl`, teto: Math.min(teto, LIMITE_DONO), video: [] }, [{ modelo: 'seedream45g', saida: arquivo('J', v), seed: 200 + Number(v), prompt: textoFinal(plano), refs: refsFinal(plano).map((r) => `${PASTA}/${r}`) }]);
  } else if (cmd === 'usar') {
    adotar(a[0]!, a[1]!);
  } else {
    const plano = lerPlano();
    const erros = conferir(plano);
    if (erros.length) throw new Error(erros.join('\n'));
    const { teto } = JSON.parse(readFileSync(`${PASTA}/teto.json`, 'utf8')) as { teto: number };
    const prod: Producao = { livro: `${PASTA}/gastos.jsonl`, teto: Math.min(teto, LIMITE_DONO), video: [] }; // nenhum vídeo liberado
    const { seedream45 } = IMAGENS;
    IMAGENS.seedream45g = { ...seedream45!, corpo: (...x) => ({ ...(seedream45!.corpo(...x) as object), image_size: { width: 2304, height: 4096 } }) };
    const v = a[0] ?? '1';
    const pedido: Record<string, (id: string) => { prompt: string; refs: string[] }> = {
      cenarios: (id) => ({ prompt: CENARIOS[id]!, refs: ['cenario/terraco.png'] }),
      figurino: (id) => ({ prompt: textoFigurino(plano, id), refs: [`roupa/${id.toLowerCase()}-roupa.png`] }),
      quadros: (id) => { const q = plano.quadros.find((x) => x.id === id)!; return { prompt: textoDoQuadro(plano, q), refs: refsDo(q) }; },
    };
    const todos = cmd === 'cenarios' ? Object.keys(CENARIOS) : cmd === 'figurino' ? Object.keys(plano.pessoas) : plano.quadros.map((x) => x.id);
    const ids = a.length > 1 ? a.slice(1) : todos;
    const errado = ids.find((id) => !todos.includes(id));
    if (errado) throw new Error(`id desconhecido: ${errado}`);
    await lote(prod, ids.map((id) => {
      const { prompt, refs } = pedido[cmd]!(id);
      return { modelo: cmd === 'quadros' ? 'seedream45g' : 'seedream45', saida: arquivo(id, v), seed: 200 + Number(v), prompt, refs: refs.map((r) => `${PASTA}/${r}`) };
    }));
    for (const id of ids) if (!existsSync(final(id)) && existsSync(arquivo(id, v))) adotar(id, v);
  }
}
