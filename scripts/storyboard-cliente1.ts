// Cliente 1: imagens do storyboard (Seedream 4.5, 0,04 US$ cada). Nenhum vídeo. Pula o que já existe; a versão muda a semente.
// `quadros` ENVIA à fal.ai retratos aprovados e recortes de rosto; `cenarios` e `figurino` não levam rosto. Nunca a foto do grupo.
// Só com o ok do dono e o valor em cenas/cliente1/teto.json.
//   node scripts/storyboard-cliente1.ts cenarios|figurino|quadros [versao] [id ...]
//   node scripts/storyboard-cliente1.ts usar quadros B1 2     (a versão 2 passa a ser a B1 do filme)
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { conferir, textoDoQuadro, type Plano } from './cliente1.ts';
import { lote, type Producao } from './video-pago.ts';

const PASTA = 'cenas/cliente1';
const DESTINO: Record<string, string> = { cenarios: 'cenario', figurino: 'figurino', quadros: 'quadros' };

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

if (import.meta.main) {
  const [cmd = '', ...a] = process.argv.slice(2);
  const pasta = DESTINO[(cmd === 'usar' ? a.shift() : cmd) ?? ''];
  if (!pasta) throw new Error('uso: cenarios|figurino|quadros [versao] [id ...] | usar <etapa> <id> <versao>');
  const arquivo = (id: string, v: string) => `${PASTA}/${pasta}/versoes/${id.toLowerCase()}-v${v}.png`;
  // Os quadros citam cenario/ e figurino/ em minúsculas; a primeira versão vira a do filme até outra ser escolhida
  const final = (id: string) => `${PASTA}/${pasta}/${id.toLowerCase()}.png`;
  mkdirSync(`${PASTA}/${pasta}/versoes`, { recursive: true });
  if (cmd === 'usar') {
    copyFileSync(arquivo(a[0]!, a[1]!), final(a[0]!));
  } else {
    const plano = JSON.parse(readFileSync('projetos/cliente1-danca/quadros.json', 'utf8')) as Plano;
    const erros = conferir(plano);
    if (erros.length) throw new Error(erros.join('\n'));
    const { teto } = JSON.parse(readFileSync(`${PASTA}/teto.json`, 'utf8')) as { teto: number };
    const prod: Producao = { livro: `${PASTA}/gastos.jsonl`, teto, video: [] }; // nenhum vídeo liberado
    const v = a[0] ?? '1';
    const pedido: Record<string, (id: string) => { prompt: string; refs: string[] }> = {
      cenarios: (id) => ({ prompt: CENARIOS[id]!, refs: ['cenario/terraco.png'] }),
      figurino: (id) => ({ prompt: textoFigurino(plano, id), refs: [`roupa/${id.toLowerCase()}-roupa.png`] }),
      quadros: (id) => { const q = plano.quadros.find((x) => x.id === id)!; return { prompt: textoDoQuadro(plano, q), refs: q.refs }; },
    };
    const todos = cmd === 'cenarios' ? Object.keys(CENARIOS) : cmd === 'figurino' ? Object.keys(plano.pessoas) : plano.quadros.map((x) => x.id);
    const ids = a.length > 1 ? a.slice(1) : todos;
    const errado = ids.find((id) => !todos.includes(id));
    if (errado) throw new Error(`id desconhecido: ${errado}`);
    await lote(prod, ids.map((id) => {
      const { prompt, refs } = pedido[cmd]!(id);
      return { modelo: 'seedream45', saida: arquivo(id, v), seed: 200 + Number(v), prompt, refs: refs.map((r) => `${PASTA}/${r}`) };
    }));
    for (const id of ids) if (!existsSync(final(id)) && existsSync(arquivo(id, v))) copyFileSync(arquivo(id, v), final(id));
  }
}
