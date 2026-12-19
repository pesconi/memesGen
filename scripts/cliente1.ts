// Cliente 1 (dança, ~30 s): confere o plano dos clipes e dos cortes e calcula o custo. Não chama serviço nenhum nem gasta.
//   node scripts/cliente1.ts            custo, cortes e quantos clipes ainda dá para repetir dentro do limite do dono
//   node scripts/cliente1.ts pedidos    texto completo de cada quadro e de cada clipe
//   node scripts/cliente1.ts auditoria  grava cenas/cliente1/auditoria/pedido.json, o pedido do auditor
// Livro e teto próprios, fora do Git: cenas/cliente1/gastos.jsonl e cenas/cliente1/teto.json.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { sha, type PedidoAuditoria } from '../src/auditor.ts';
import { gastoTotal } from './video-pago.ts';

export const BASE = 'cenas/cliente1';
/** Quadros do storyboard 2. O reprovado continua em quadros/, com os mesmos nomes: não misturar. */
export const QUADROS = `${BASE}/quadros-v2`;
export const PEDIDO_AUDITOR = `${BASE}/auditoria/pedido.json`;

export interface Quadro { id: string; pessoas: string[]; prompt: string;
  /** Fundo, em cenario/, sem extensão. */
  lugar: string;
  /** Mãos que têm de aparecer; as outras saem pela borda de baixo. */
  maos: number;
  enquadramento: 'parede' | 'medio' | 'trio' | 'impacto' | 'corrida' | 'grupo' | 'solo';
  /** Quadro pronto que serve de imagem 1 no lugar do fundo: mesmas pessoas e mesma câmera, só a pose muda. */
  base?: string;
  /** Pose final: a única em que ninguém precisa estar em movimento. */
  parado?: boolean }
/** O que se gera. Onde cada pedaço entra no filme está em `cortes`. */
export interface Clipe {
  id: string; acao: string; primeiro: string | null; ultimo: string | null; segundosPagos: number;
  /** Como o plano termina e por que o corte funciona. */
  saida: string;
  movimento?: string;
  /** Por que este plano dispensa o último quadro; sem isso, os dois são obrigatórios. */
  fimLivre?: string;
  /** Feito na montagem, sem geração. */
  noPC?: boolean;
  /** Vídeo-guia de onde vêm os passos (em cenas/cliente1/, uma pessoa, um só plano, 3 s ou mais). */
  guia?: string;
  /** De que vídeo livre e de que segundo sai o guia; licença e passo em projetos/cliente1-danca/guias.md. */
  guiaDe?: { pagina: string; inicio: number; segundos: number };
  /** Quanto a montagem acelera o clipe para cair nas 130 batidas (1 = não mexe). */
  ritmo?: number;
  /** Clipe de dança: uma pessoa, com vídeo-guia, em 1 a 3 cortes. */
  danca?: boolean;
}
/** Um pedaço do filme, em batidas da música (número inteiro: todo corte cai na batida). */
export interface Corte {
  /** Clipe, ou quadro parado do qual a montagem tira um detalhe sem rosto. */
  fonte: string;
  de: number;
  /** null = até o fim do filme. */
  ate: number | null;
  /** geral = o quadro inteiro do clipe; medio = uma pessoa, da cintura para cima, com os braços; rosto = o quadro de parede. */
  tamanho: 'geral' | 'medio' | 'rosto' | 'detalhe';
  /** Segundo do clipe em que o pedaço começa (previsto; a montagem acerta com o clipe pronto). */
  trecho?: number;
  /** Uma das sete ligações de docs/direcao.md, seção 3. */
  liga: string;
  /** Quem o recorte mais fechado segue. */
  foco?: string;
}
export interface Plano {
  bpm: number; batidaDoGrave: number; fim: number; historia: string;
  precos: Record<string, number>; comum: string; identidade: string; pessoas: Record<string, string>;
  clipes: Clipe[]; cortes: Corte[]; quadros: Quadro[];
}

export const LIMITE_DONO = 13; // US$ no filme inteiro, contando o que já foi gasto ("Pode, até US$ 13", 2026-12-18)
const MAX_REFS = 10; // Seedream 4.5
/** Segundo do filme em que cai a batida; null = o fim. */
export const segundo = (p: Plano, batida: number | null) => (batida === null ? p.fim : batida * 60 / p.bpm);
export const duracao = (p: Plano, c: Corte) => segundo(p, c.ate) - segundo(p, c.de);

/** O fundo e, por pessoa, retrato aprovado, recorte original e figurino: sempre os mesmos arquivos. */
export const refsDo = (x: Quadro) => [x.base ? `quadros-v2/${x.base.toLowerCase()}.png` : `cenario/${x.lugar}.png`, ...x.pessoas.flatMap((n) => {
  const i = n.toLowerCase();
  return [`rosto-mestre/aprovado/${i}.png`, `recortes/${i}-rosto.png`, `figurino/${i}.png`];
})];

/**
 * Menor tempo de cada pedaço, em batidas (0,46 s): "segura" até o grave, "explode" depois (docs/direcao.md, seção 4).
 * Substitui a regra antiga, que recusava qualquer plano abaixo de 2,5 s.
 */
const MINIMO = { segura: { geral: 2, medio: 3, rosto: 3, detalhe: 1 }, explode: { geral: 2, medio: 2, rosto: 2, detalhe: 1 } };

/** Problemas do plano pela lista 5.1 de docs/fabrica.md e por docs/direcao.md; vazio = pronto para o storyboard. */
export function conferir(p: Plano): string[] {
  const erros: string[] = [];
  const q = new Map(p.quadros.map((x) => [x.id, x]));
  const clipe = new Map(p.clipes.map((x) => [x.id, x]));
  const usados = new Set<string>();
  for (const x of p.quadros) {
    const refs = refsDo(x).length;
    if (refs > MAX_REFS) erros.push(`${x.id}: ${refs} referências (máximo ${MAX_REFS})`);
    if (x.base && p.quadros.find((y) => y.id === x.base)?.pessoas.join() !== x.pessoas.join()) erros.push(`${x.id}: a base tem outras pessoas`);
    if (!(x.maos >= 0 && x.maos <= 2 * x.pessoas.length)) erros.push(`${x.id}: número de mãos visíveis impossível`);
    for (const n of x.pessoas) if (!x.prompt.includes(n)) erros.push(`${x.id}: ${n} não aparece no texto`);
    if (/photo smile|smiling at the camera|open hand/i.test(x.prompt)) erros.push(`${x.id}: sorriso de foto ou mão aberta`);
  }
  for (const c of p.clipes) {
    if (!c.saida) erros.push(`${c.id}: corte sem motivo`);
    if (c.noPC) { for (const id of [c.primeiro, c.ultimo]) if (id) usados.add(id); continue; }
    if (!c.movimento) erros.push(`${c.id}: sem texto de movimento`);
    for (const id of [c.primeiro, c.ultimo]) {
      if (id === null && c.fimLivre && c.primeiro) continue;
      if (id && q.has(id)) usados.add(id);
      else if (!id?.startsWith('cenario/')) erros.push(`${c.id}: quadro ${id} não existe`);
    }
  }
  p.cortes.forEach((c, i) => {
    const nome = `corte ${i + 1} (${c.fonte})`, antes = p.cortes[i - 1], origem = clipe.get(c.fonte);
    const explode = c.de >= p.batidaDoGrave;
    if (c.de !== (antes ? antes.ate : 0)) erros.push(`${nome}: buraco de tempo antes dele`);
    if (!Number.isInteger(c.de) || (c.ate === null ? i !== p.cortes.length - 1 : !Number.isInteger(c.ate))) erros.push(`${nome}: fora da batida`);
    // A primeira imagem é só um olhar parado: 2 batidas bastam
    if (duracao(p, c) * p.bpm / 60 < (i === 0 ? 2 : 0) || i > 0 && duracao(p, c) * p.bpm / 60 < MINIMO[explode ? 'explode' : 'segura'][c.tamanho] - 1e-6) erros.push(`${nome}: ${duracao(p, c).toFixed(2)} s, curto demais`);
    if (!c.liga) erros.push(`${nome}: corte sem ligação`);
    if (antes && antes.fonte === c.fonte && antes.tamanho === c.tamanho) erros.push(`${nome}: mesmo clipe e mesmo tamanho do anterior, vira pulo`);
    if (c.tamanho === 'detalhe' ? !q.has(c.fonte) : !origem) erros.push(`${nome}: fonte não existe`);
    if (origem && !origem.noPC) {
      const seg = origem.segundosPagos, fim = (c.trecho ?? 0) + duracao(p, c) * (origem.ritmo ?? 1);
      if (fim > seg + 0.01) erros.push(`${nome}: usa até ${fim.toFixed(2)} s de um clipe de ${seg}`);
    }
  });
  if (p.cortes.at(-1)?.ate !== null) erros.push('o último corte não vai até o fim do filme');
  for (const c of p.clipes) {
    const meus = p.cortes.filter((x) => x.fonte === c.id).sort((a, b) => (a.trecho ?? 0) - (b.trecho ?? 0));
    if (!meus.length) erros.push(`${c.id}: clipe que nenhum corte usa`);
    if (c.danca && meus.length > 3) erros.push(`${c.id}: clipe de dança rende ${meus.length} cortes; o plano pede no máximo 3`);
    // Só com texto a dança saiu como trote (clipe E, 2026-12-18); e a documentação do modelo recomenda um vídeo-guia com uma só pessoa
    if (c.danca && !c.guia) erros.push(`${c.id}: dança sem vídeo-guia`);
    if (c.danca && q.get(c.primeiro ?? '')?.pessoas.length !== 1) erros.push(`${c.id}: dança com mais de uma pessoa`);
    meus.slice(1).forEach((x, i) => { if ((meus[i]!.trecho ?? 0) + duracao(p, meus[i]!) * (c.ritmo ?? 1) > (x.trecho ?? 0) + 0.01) erros.push(`${c.id}: o mesmo instante aparece duas vezes`); });
  }
  // Rede social: quem passa o dedo decide no primeiro segundo
  const abre = clipe.get(p.cortes[0]?.fonte ?? '');
  if (!q.get(abre?.primeiro ?? '')?.pessoas.length) erros.push('ninguém aparece no primeiro segundo');
  const pausa = p.cortes.find((c) => c.ate === p.batidaDoGrave);
  if (!pausa || !clipe.get(pausa.fonte)?.noPC) erros.push('falta a pausa antes do grave');
  for (const n of Object.keys(p.pessoas)) {
    const parede = p.quadros.find((x) => x.enquadramento === 'parede' && x.pessoas.join() === n);
    if (!parede) erros.push(`${n}: sem quadro de parede`);
    else if (!p.cortes.some((c) => c.tamanho === 'rosto' && clipe.get(c.fonte)?.primeiro === parede.id && duracao(p, c) >= 1)) erros.push(`${n}: quadro de parede por menos de 1 s`);
  }
  for (const n of Object.keys(p.pessoas)) if (!p.clipes.some((c) => c.danca && q.get(c.primeiro ?? '')?.pessoas.join() === n)) erros.push(`${n}: sem dança própria`);
  for (const x of p.quadros) if (!usados.has(x.id)) erros.push(`${x.id}: quadro que nenhum clipe usa`);
  return erros;
}

export type Resolucao = 'kling4_720p' | 'kling4_1080p';
export const custoClipe = (p: Plano, c: Clipe, r: Resolucao) => (c.noPC ? 0 : c.segundosPagos * p.precos[c.guia ? 'kling3_guia_pro' : r]!);

export function custo(p: Plano, r: Resolucao) {
  const quadros = p.quadros.length * p.precos.seedream45!;
  const video = p.clipes.reduce((s, c) => s + custoClipe(p, c, r), 0);
  return { quadros, video, total: quadros + video };
}

/** A foto final dos seis, montada por scripts/final-cliente1.py; o detector não acha rostos desse tamanho, então vão marcados. */
export const FOTO_FINAL = { id: 'J', arquivo: `${QUADROS}/j.png`, partes: ['Je', 'Jd'], caixas: [[113, 846, 71, 100], [335, 924, 66, 87], [574, 847, 64, 94], [831, 867, 67, 86], [1063, 857, 63, 93], [1262, 898, 72, 90]] };

/** O detector toma o joelho de P4 por um rosto: vai coberto também, senão o pacote não sai. Some se o quadro mudar. */
const ENGANOS: Record<string, number[][]> = { E1: [[1166, 1346, 104, 150]] };

const LUGAR: Record<string, string> = {
  'parede-rua': 'Lugar: rua vazia, escura e desfocada ao fundo', 'parede-laje': 'Lugar: laje de um prédio baixo, escura e desfocada ao fundo', 'parede-varanda': 'Lugar: varanda alta, com grade, escura e desfocada ao fundo',
  ...Object.fromEntries(['centro', 'pouso', 'perto-esq', 'perto-dir', 'trio-esq', 'trio-dir', 'solo-esq', 'solo-dir'].map((x) => [`noite-${x}`, 'Lugar: o terraço, com a coluna de luz acesa'])),
};

/** O que o auditor recebe. Os caminhos são os mesmos arquivos que vão ao vídeo: a trava compara byte a byte. */
export function pedidoAuditor(p: Plano): PedidoAuditoria {
  const idDe = (x: string) => x.split('/').at(-1)!.replace(/\.png$/, '');
  const cenarios = [...new Set(p.clipes.flatMap((x) => [x.primeiro, x.ultimo]).filter((x): x is string => !!x?.startsWith('cenario/')))];
  const f = (x: number) => x.toFixed(2).replace('.', ',');
  const uso = (c: Clipe) => p.cortes.filter((x) => x.fonte === c.id).map((x) => `${f(segundo(p, x.de))} a ${f(segundo(p, x.ate))} s, ${x.tamanho}${x.foco ? ` de ${x.foco}` : ''}${c.noPC ? '' : ` (de ${f(x.trecho ?? 0)} a ${f((x.trecho ?? 0) + duracao(p, x) * (c.ritmo ?? 1))} s do clipe${c.ritmo ? `, acelerado ${f(c.ritmo)} vez na montagem` : ''})`}`).join('; ');
  const planos = p.clipes.map((c) => {
    const usado = p.cortes.filter((y) => y.fonte === c.id).reduce((s, y) => s + duracao(p, y), 0), segundos = c.segundosPagos || Math.round(usado * 100) / 100;
    return {
      id: c.id, segundos, ...(usado < segundos - 0.01 && { noFilme: Math.round(usado * 100) / 100 }), acao: c.acao, movimento: c.movimento ?? '',
      saida: `${c.saida}. No filme: ${uso(c)}`,
      quadros: c.id === FOTO_FINAL.id ? [FOTO_FINAL.id] : [c.primeiro, c.ultimo].filter((y): y is string => !!y).map(idDe), ...(p.quadros.find((y) => y.id === c.ultimo)?.parado && { parado: true }),
    };
  });
  const montagem = p.cortes.map((c, i) => `${i + 1}. ${f(segundo(p, c.de))} s: ${c.tamanho === 'detalhe' ? `detalhe parado tirado do quadro ${c.fonte}, que começa escuro e acende na batida, com luz e poeira da montagem` : `plano ${c.fonte}, ${c.tamanho}${c.foco ? ` de ${c.foco}` : ''}`} (${c.liga})`).join('\n');
  return {
    pedido: 'cliente1-danca-v2', comum: p.comum, pessoas: p.pessoas, alturaVideo: 1920, planos,
    historia: `${p.historia}\n\nMontagem, corte a corte. O grave entra aos ${f(segundo(p, p.batidaDoGrave))} s. Cada dança (D1 a D6) tem uma pessoa só e copia os passos de um vídeo-guia; os tempos de cada plano são os do clipe gerado:\n${montagem}`,
    quadros: [
      ...p.quadros.filter((x) => !FOTO_FINAL.partes.includes(x.id)).map((x) => ({ id: x.id, arquivo: `${QUADROS}/${x.id.toLowerCase()}.png`, pessoas: x.pessoas, pedido: `${LUGAR[x.lugar]!}. ${x.prompt}`, ...(ENGANOS[x.id] && { caixas: ENGANOS[x.id] }) })),
      { id: FOTO_FINAL.id, arquivo: FOTO_FINAL.arquivo, caixas: FOTO_FINAL.caixas, pessoas: Object.keys(p.pessoas), pedido: `${LUGAR['noite-centro']}. ${p.clipes.find((c) => c.id === FOTO_FINAL.id)!.acao}` },
      ...cenarios.map((x) => ({ id: idDe(x), arquivo: `${BASE}/${x}`, pessoas: [], pedido: 'só faíscas de luz enchendo a tela, ninguém em cena' })),
    ],
  };
}

/** Reforço do rosto de quem dança: o retrato que o dono aprovou e o recorte da foto original, ampliado 4 vezes (o serviço exige 300 px de lado). */
export const rostoDe = (n: string) => [`${BASE}/rosto-mestre/aprovado/${n.toLowerCase()}.png`, `${BASE}/recortes/${n.toLowerCase()}-rosto-4x.png`];

/** Pedido só de uma dança, para testá-la antes de fazer as imagens das outras: o plano, o anterior e tudo o que vai ao modelo. */
export function pedidoDaDanca(p: Plano, id: string, fimDoAnterior: string): PedidoAuditoria {
  const todo = pedidoAuditor(p), i = todo.planos.findIndex((x) => x.id === id), c = p.clipes.find((x) => x.id === id)!;
  if (i < 1 || !c.guia) throw new Error(`${id} não é dança com vídeo-guia`);
  const antes = { ...todo.planos[i - 1]!, ultimo: 'fim-anterior' }, planos = [antes, todo.planos[i]!];
  const usados = planos.flatMap((x) => x.quadros), pessoas = todo.quadros.find((q) => q.id === antes.quadros[0])!.pessoas;
  return {
    ...todo, pedido: `cliente1-danca-${id}`, planos,
    quadros: [...todo.quadros.filter((q) => usados.includes(q.id)), { id: 'fim-anterior', arquivo: fimDoAnterior, pessoas, pedido: `quadro em que termina o pedaço usado do plano ${antes.id}; é imagem parada com efeito quando o plano é feito no PC` }],
    anexos: [[`${BASE}/${c.guia}`, 'passos vistos quadro a quadro na sessão'], ...rostoDe(id.replace('D', 'P')).map((x) => [x, 'rosto aprovado pelo dono'])].map(([arquivo, conferido]) => ({ arquivo: arquivo!, sha: sha(readFileSync(arquivo!)), conferido: conferido! })),
  };
}

/**
 * Todo quadro é uma edição do mesmo fundo, para o céu e os prédios não mudarem entre o começo e o fim do plano.
 * Mas corpo certo vale mais que fundo igual: só com "mantenha o lugar", o modelo pôs as pessoas atrás da mureta.
 */
const SEM_CORTE = 'The people are in the foreground, in front of everything in it; their bodies go on down and are cut only by the bottom edge of the picture. No wall, floor or building covers any part of a body.';
const NO_CHAO = 'Picture 1 is the place: same camera, same sky, same buildings, same column of light, same low stone wall, same paved floor. The people are on the paved rooftop floor, well in FRONT of the low stone wall, between the wall and the camera: the wall is seen behind them, never over them, and nobody is on the wall or beyond it. Both boots of each person are fully visible and flat on the paving, in the lowest tenth of the picture, with dark contact shadows.';
const FUNDO: Record<Quadro['enquadramento'], string> = {
  parede: `Picture 1 is the dark blurred place far behind the person: same sky, same dark shapes. Keep it dark, out of focus and immense. ${SEM_CORTE}`,
  medio: `Picture 1 is the view far behind the people: same camera, same sky, same buildings, same column of light. ${SEM_CORTE}`,
  trio: `Picture 1 is the view far behind the people: same camera, same sky, same buildings, same column of light. ${SEM_CORTE}`,
  corrida: `Picture 1 is the view far behind the people: same camera, same sky, same buildings, same column of light. ${SEM_CORTE}`, impacto: NO_CHAO, grupo: NO_CHAO, solo: NO_CHAO,
};
const CABECA = 'Every head is complete and bare inside the picture, with all of its hair, same hairline, length, texture and color as in that person\'s portrait.';
const LUZ = 'The strongest light on each person comes from that person\'s own chest emblem, which glows warm gold whatever its metal or color: gold from below on chin, cheeks and collar, one side of the face brighter than the other, both eyes readable. The emblem is a soft warm lamp, its shape and metal still readable, not blown out to white. The very faint cool glow of a cloudy night sky, as soft as in a real night photograph, separates hair and shoulders from the dark background. The suit has no other lights: no neon, no glowing lines or edges on collar, beard, hair or armor. Skin color stays natural.';
const UMA = 'One single continuous photograph, not a collage, no panels, no dividing lines, no black bars: the scene reaches all four edges.';
const QUADRO: Record<Quadro['enquadramento'], string> = {
  parede: 'Movie poster close-up of one single person, who appears only once. Camera at chest height looking slightly up. Tight framing: head and upper chest only. The head, hair included, is 40 percent of the picture height, with the eyes one third of the way down from the top; shoulders are cut by the left and right edges. The bottom edge of the picture cuts the chest right below the glowing emblem, which is complete and clearly visible; stomach, belt and forearms are out of the picture.',
  medio: `${UMA} Two people standing close together, the one on the right half a step behind, camera at waist height looking slightly up. Each head, hair included, is one sixth of the picture height, tops of the heads at about one eighth from the top, faces and raised arms complete inside the picture. The bottom edge of the picture cuts the legs at mid-thigh; knees and boots are out of the picture.`,
  impacto: `${UMA} Full bodies, from the hair to the boots, camera low, at knee height, close to them. The two are big: together they fill the whole width and the lower two thirds of the picture, shoulders overlapping a little, the one on the right half a step behind. Each head, hair included, is one sixth of the picture height; the tops of the heads are one third of the way down from the top, with the sky and the column of light above them. The low wall is several meters behind both of them, small, and crosses the picture behind their hips. The boots almost touch the bottom edge: hardly any empty floor in front of them.`,
  trio: `${UMA} Three people from mid-thigh up, filling the whole width of the picture, shoulders overlapping, camera at waist height looking slightly up. Each head, hair included, is one seventh of the picture height; the tops of the heads are one third of the way down from the top, with sky above them. The bottom edge of the picture cuts the legs at mid-thigh; knees and boots are out of the picture.`,
  corrida: `${UMA} Full bodies, from the hair to the boots, camera low, at knee height, close to them. The two fill the whole width and the whole height of the picture and overlap a little, the one on the right half a step behind. Each head, hair included, is one seventh of the picture height. Dust hides the ground around the boots.`,
  solo: `${UMA} Full body of one single person, from the hair to the boots, in the center of the picture, camera at waist height. The body, hair to boots, takes 70 percent of the picture height: there is a wide band of empty sky above the hair, one fifth of the picture, and the boots stand in the lowest tenth. Clear space at both sides. The low wall behind is knee-high: its top edge crosses behind the knees, exactly as in picture 1, and the city is seen behind the hips.`,
  grupo: `${UMA} Full bodies, from the hair to the boots, camera at waist height. The three stand side by side on the same floor, shoulders almost touching, the one in the middle at the center of the picture; nobody touches the left or right edge. All three heads have the same size and height, the bodies fill the width of the picture.`,
};

export function textoDoQuadro(p: Plano, x: Quadro): string {
  const n = x.pessoas.length, refs = refsDo(x);
  // Dizer de quem é cada imagem: sem isso, o modelo trocou lados e cabeças entre pessoas (storyboard v1)
  const numero = (arq: string) => refs.indexOf(arq) + 1;
  const quem = x.pessoas.map((i) => {
    const m = i.toLowerCase();
    // No quadro de parede, cinto e calça ficam de fora: citá-los fez o modelo abrir o enquadramento
    const ficha = x.enquadramento === 'parede' ? p.pessoas[i]!.split(', ').filter((y) => !/belt|trousers/.test(y)).join(', ') : p.pessoas[i];
    return `${i} is ${ficha}; face and hair of ${i} come only from pictures ${numero(`rosto-mestre/aprovado/${m}.png`)} and ${numero(`recortes/${m}-rosto.png`)}, suit of ${i} only from picture ${numero(`figurino/${m}.png`)}.`;
  }).join(' ');
  const conta = `Exactly ${n} ${n > 1 ? 'people' : 'person'} and exactly ${x.maos || 'no'} ${x.maos === 1 ? 'hand' : 'hands'} visible in the whole picture.`;
  const quadro = x.enquadramento === 'parede' && x.maos ? QUADRO.parede.replace('stomach, belt and forearms are out of the picture', 'stomach and belt are out of the picture; one raised gloved hand is inside it, beside the shoulder') : QUADRO[x.enquadramento];
  const vivo = x.parado ? '' : x.enquadramento === 'solo' ? 'About to start moving, weight on the front of the feet, never a posed smile.' : 'Caught in the middle of a movement, never standing still like a statue, never a posed smile.';
  const fundo = x.base ? 'Picture 1 is this same photograph one second earlier. Keep the camera, the framing, the sky, the city and the column of light, and keep every person in the same place, at the same size and height, with the same suit, face and hair. Change only the arms and the look.' : FUNDO[x.enquadramento];
  return [fundo, quadro, x.prompt, LUZ, vivo, quem, conta, `${p.identidade} ${CABECA}`, p.comum].filter(Boolean).join(' ');
}

export const lerPlano = () => JSON.parse(readFileSync('projetos/cliente1-danca/quadros.json', 'utf8')) as Plano;

if (import.meta.main) {
  const p = lerPlano();
  const erros = conferir(p);
  if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
  if (process.argv[2] === 'pedidos') {
    for (const x of p.quadros) console.log(`\n## ${x.id}\nrefs: ${refsDo(x).join(', ')}\n${textoDoQuadro(p, x)}`);
    for (const c of p.clipes) if (!c.noPC) console.log(`\n## clipe ${c.id}: ${c.primeiro} → ${c.ultimo}, ${c.segundosPagos} s\n${c.movimento}`);
  } else if (process.argv[2] === 'auditoria') {
    const id = process.argv[3], fim = process.argv[4]; // com id e o quadro real do fim do plano anterior: só aquela dança
    if (id && !fim) throw new Error('uso: auditoria [D3 fim-do-plano-anterior.png]');
    const pasta = id ? `${BASE}/auditoria-${id}` : `${BASE}/auditoria`;
    mkdirSync(pasta, { recursive: true });
    writeFileSync(`${pasta}/pedido.json`, JSON.stringify(id ? pedidoDaDanca(p, id, fim!) : pedidoAuditor(p), null, 1));
    console.log(`${pasta}/pedido.json`);
  } else {
    const livro = `${BASE}/gastos.jsonl`, gasto = existsSync(livro) ? gastoTotal(livro) : 0;
    for (const r of ['kling4_1080p', 'kling4_720p'] as const) {
      // Quadro pronto já está no gasto: só entra aqui o que falta gerar
      const falta = p.quadros.filter((x) => !existsSync(`${QUADROS}/${x.id.toLowerCase()}.png`)).length * p.precos.seedream45!, video = p.clipes.filter((x) => !x.noPC && !existsSync(`${BASE}/clipes/${x.id}.mp4`)).reduce((s, x) => s + custoClipe(p, x, r), 0), c = { quadros: falta, video, total: falta + video };
      console.log(`${r}: quadros que faltam ${c.quadros.toFixed(2)} + vídeos que faltam ${c.video.toFixed(2)} = ${c.total.toFixed(2)} US$; já gasto ${gasto.toFixed(2)}; sobra para refazer ${(LIMITE_DONO - gasto - c.total).toFixed(2)} dos ${LIMITE_DONO}`);
    }
    console.log(p.clipes.filter((c) => !c.noPC).map((c) => `  ${c.id} ${custoClipe(p, c, 'kling4_1080p').toFixed(2)}`).join(''));
    const tempos = (a: Corte[]) => `${a.length} cortes, média ${(a.reduce((s, c) => s + duracao(p, c), 0) / a.length).toFixed(2)} s`;
    console.log(`antes do grave: ${tempos(p.cortes.filter((c) => c.de < p.batidaDoGrave))}; depois: ${tempos(p.cortes.filter((c) => c.de >= p.batidaDoGrave && c.ate))}`);
    console.log(`plano conferido: ${p.quadros.length} quadros, ${p.clipes.length} clipes, ${p.cortes.length} cortes`);
  }
}
