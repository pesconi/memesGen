// O juiz automático: as perguntas que substituem o olho de quem desenvolve, e a conferência das respostas.
// Aqui não há rede nem arquivo; quem pergunta é scripts/olhar.ts.

export const NOTA_JUIZ = 7;
export const TRACOS = ['face_shape', 'jaw_chin', 'nose', 'eyes_brows', 'mouth', 'hairline_hair', 'beard'] as const;
export const VEREDITOS = ['same', 'close', 'different', 'hidden'] as const;

export interface Parecer {
  tracos: Record<(typeof TRACOS)[number], (typeof VEREDITOS)[number]>;
  diferencas: string[]; defeitos: { onde: string; que: string; grave: boolean; /** O defeito é só o lugar de um machucado. */ lugarFerida?: boolean }[]; semelhanca: number;
  /** Só quando a receita diz onde ficam os machucados. */ feridas?: { mudaDeLugar: boolean; lugarErrado: boolean; porque: string };
}

/** O modelo às vezes embrulha o JSON em texto ou em ```; vale do primeiro { ao último }. */
export function extrairJson(texto: string): unknown {
  const i = texto?.indexOf('{') ?? -1, f = texto?.lastIndexOf('}') ?? -1;
  if (i < 0 || f < i) throw new Error('não veio JSON');
  try { return JSON.parse(texto.slice(i, f + 1)); } catch (e) { throw new Error(`JSON quebrado: ${(e as Error).message}`); }
}

export const SISTEMA_JUIZ = 'You are a strict quality inspector for a studio that puts consenting adult customers in a short film. The customer pays only if they recognise themselves. Never name or guess who anyone is, and never comment on attractiveness, ethnicity or health. Be skeptical: generated images usually look plausible at first glance and still show a different face. Answer with JSON only.';

export function perguntaSemelhanca(fotos: number, quadros: number, roupa = '', feridas = '', apoio = false): string {
  return `The first ${fotos} image(s) are real reference photos of the customer. The next ${quadros} image(s) are frames of the generated film, in order (frame 1 to ${quadros}).${apoio ? ' The last image is an already approved close-up of the same film: use it only to compare where the wounds are, never to judge likeness.' : ''}
Would this customer's own family recognise the customer in the frames? Compare only permanent traits. Ignore light, dirt, wounds, costume, glasses, expression, sweat and hair moved by wind.
Work in this order:
1. For each trait compare photo and frames at the same head angle: "same", "close", "different", or "hidden" when no frame shows it.
2. List every concrete difference you can see (empty list only if there is truly none).
3. List defects in the frames that a customer would complain about: crossed or misaligned eyes, melted or doubled features, a wound or mark that changes place between frames, a face that changes identity between frames, broken hands, invented objects. ${roupa}Use "grave": true only when it is clearly visible at normal viewing size.${feridas ? ' Add "lugarFerida": true to a defect that is only about where a wound sits on the face.' : ''}
4. Only then give the likeness: 0-3 another person, 4-6 same type of person but not them, 7-8 recognisable, 9-10 unmistakable.
${feridas ? `5. The story gives him exactly these wounds: ${feridas}. Dirt, soot and sweat are fine. "mudaDeLugar": true only if between frames a wound moves to another part or side of the face, or plainly becomes a different cut (a long line turned into a short one). Small variation of angle or outline from head turn, light or sharpness is false. "lugarErrado": true if a wound is clearly on another part of the face than described, or if there is an extra wound.${apoio ? ' Compare with the approved close-up, allowing for the head angle: measure each cut against the outer eye corner, the ear and the nose; "lugarErrado" is also true if a cut sits clearly nearer the eye or the middle of the cheek than there.' : ''} A wound hidden by the angle, the hair or a blurred frame is not an error.\n` : ''}JSON: {"tracos":{${TRACOS.map((t) => `"${t}":"..."`).join(',')}},"diferencas":["..."],"defeitos":[{"onde":"frame 2","que":"...","grave":false}],"semelhanca":0${feridas ? ',"feridas":{"mudaDeLugar":false,"lugarErrado":false,"porque":"..."}' : ''}}`;
}

export function lerParecer(b: unknown, comFeridas = false): Parecer {
  const p = b as Parecer;
  if (!p || typeof p !== 'object') throw new Error('parecer vazio');
  for (const t of TRACOS) if (!VEREDITOS.includes(p.tracos?.[t])) throw new Error(`"tracos.${t}" precisa ser um de ${VEREDITOS.join(', ')}`);
  if (!Array.isArray(p.diferencas) || p.diferencas.some((d) => typeof d !== 'string')) throw new Error('"diferencas" precisa ser lista de textos');
  if (!Array.isArray(p.defeitos) || p.defeitos.some((d) => typeof d?.que !== 'string' || typeof d.onde !== 'string' || typeof d.grave !== 'boolean')) throw new Error('"defeitos" precisa ser lista de {onde, que, grave}');
  if (typeof p.semelhanca !== 'number' || !(p.semelhanca >= 0 && p.semelhanca <= 10)) throw new Error('"semelhanca" precisa ser um número de 0 a 10');
  if (comFeridas && (typeof p.feridas?.mudaDeLugar !== 'boolean' || typeof p.feridas.lugarErrado !== 'boolean' || typeof p.feridas.porque !== 'string')) throw new Error('"feridas" precisa de mudaDeLugar, lugarErrado e porque');
  return p;
}
export interface Decisao { aprovado: boolean; /** A que vai para notas.json: reprovado nunca passa de 6. */ nota: number; motivos: string[] }
/** Basta um dos pareceres reprovar. A nota sozinha não separa quem é parecido de quem é a pessoa; por isso defeito grave e ferida fora do lugar também reprovam.
 * `lugarPor`: de perfil, só este parecer decide o lugar da ferida (o outro modelo reprovou até o filme nota 10).
 * Vale também quando ele repete o lugar da ferida na lista de defeitos (aconteceu em 2026-12-22 e reprovou um clipe bom).
 * Exceção: ferida que "anda" é o apontamento que mais se confunde com giro de cabeça; com dois juízes nas mesmas imagens, só vale se os dois virem. */
export function decidir(ps: Parecer[], lugarPor?: number): Decisao {
  if (!ps.length) throw new Error('sem parecer não há decisão');
  const anda = ps.every((p) => p.feridas?.mudaDeLugar);
  const motivos = ps.flatMap((p, i) => [
    ...(p.semelhanca >= NOTA_JUIZ ? [] : [`likeness ${p.semelhanca}: ${p.diferencas.slice(0, 4).join('; ')}`]),
    ...p.defeitos.filter((d) => d.grave && !(d.lugarFerida && lugarPor !== undefined && i !== lugarPor)).map((d) => `${d.onde}: ${d.que}`),
    ...(p.feridas && (anda || (p.feridas.lugarErrado && (lugarPor === undefined || i === lugarPor))) ? [`wounds: ${p.feridas.porque}`] : []),
  ]);
  const nota = Math.min(...ps.map((p) => p.semelhanca));
  return { aprovado: !motivos.length, nota: motivos.length ? Math.min(nota, 6) : nota, motivos };
}

/** O juiz do rosto não olha a roupa: em 2026-12-22 um filme passou com a capa aberta nas costas. Aqui cada quadro novo é visto ao lado do mesmo quadro do modelo. */
export interface Roupa { diferencas: { par: number; que: string; grave: boolean }[] }
export const perguntaRoupa = (pares: number) => `The ${pares * 2} images are ${pares} pairs: first a frame of the approved master film, then the same moment of a new film in which only the person was replaced. Pair 1 is images 1 and 2, and so on.
Compare only costume and props: cape, armour plates, collar, belt, skirt, straps. Ignore the face, head, hair, skin, wounds, background, light, sharpness, small shifts in pose or timing, and how the wind folds the cloth.
For each pair, say first to yourself what part of the shoulders and back the cape covers in the master, then in the new frame. "grave": true only when a viewer comparing the two at normal size would plainly notice that a piece is missing, added, or built differently, such as a cape that covers the back in one and leaves the back plates bare in the other. Fold, angle or motion blur is never grave.
JSON: {"diferencas":[{"par":1,"que":"what the master shows and what the new frame shows","grave":false}]}, with an empty list when there is nothing.`;
export function lerRoupa(b: unknown, pares: number): Roupa {
  const r = b as Roupa;
  if (!Array.isArray(r?.diferencas) || r.diferencas.some((d) => !Number.isInteger(d?.par) || d.par < 1 || d.par > pares || typeof d.que !== 'string' || typeof d.grave !== 'boolean')) throw new Error(`"diferencas" precisa ser lista de {par de 1 a ${pares}, que, grave}`);
  return r;
}
export function decidirRoupa(r: Roupa): Decisao {
  const motivos = r.diferencas.filter((d) => d.grave).map((d) => `costume, pair ${d.par}: ${d.que}`);
  return { aprovado: !motivos.length, nota: motivos.length ? 6 : 10, motivos };
}

/** O filme só passa se cada parte passar. */
export function juntar(ds: Decisao[]): Decisao {
  if (!ds.length) throw new Error('sem parecer não há decisão');
  return { aprovado: ds.every((d) => d.aprovado), nota: Math.min(...ds.map((d) => d.nota)), motivos: ds.flatMap((d) => d.motivos) };
}
/** Quase passou só na semelhança, sem defeito nenhum: é a faixa em que o próprio juiz muda de ideia de uma leitura para outra. */
export const soLimite = (d: Decisao) => !d.aprovado && d.motivos.length > 0 && d.motivos.every((m) => m.startsWith(`likeness ${NOTA_JUIZ - 1}: `));
/** Várias leituras da mesma peça viram uma decisão: vale o lado com mais votos. Empate reprova. */
export function maioria(ds: Decisao[]): Decisao {
  if (!ds.length) throw new Error('sem parecer não há decisão');
  const aprovado = ds.filter((d) => d.aprovado).length * 2 > ds.length, lado = ds.filter((d) => d.aprovado === aprovado);
  return { aprovado, nota: Math.min(...lado.map((d) => d.nota)), motivos: aprovado ? [] : lado.flatMap((d) => d.motivos) };
}
/** O que falta na ficha do cliente sai das próprias fotos. Autorização e idade nunca: essas são do cliente. */
export interface FichaVista { mesmaPessoa: boolean; nitidas: boolean; primeiraDeFrente: boolean; perfil: number; adultoClaro: boolean; porque: string; cabelo: string; barba: string; olhos: string; sinais: string; rosto: string }
export const perguntaFicha = (fotos: number) => `These ${fotos} photos were sent by one consenting customer, in order. First check them, then describe the person for an image generator.
Checks: "mesmaPessoa": all photos show the same person. "nitidas": in every photo the shape of the eyes, nose, mouth and jaw can be made out clearly; soft shadow or a bright background is fine, false only for blur, darkness, a tiny face or something covering it. "primeiraDeFrente": photo 1 shows the face from the front. "perfil": number of the photo that best shows the side of the face, 0 if there is none. "adultoClaro": true only if the person is clearly over 21; false when in doubt. "porque": one sentence on whatever failed, or "ok".
Descriptions, in English, concrete, visible facts only (shape, length, colour, place), never opinions, ethnicity, health or names. Describe what is there; never use the words "no", "not" or "without". Leave glasses and clothes out.
"cabelo": length, colour, hairline, forehead, temples and sides. "barba": length, density, where it covers and its edges, or "clean-shaven smooth skin". "olhos": iris colour only, never the word "black" (use "very dark brown"). "sinais": lines, moles, scars and where, or "smooth even skin"; left and right are always the person's own (in a front photo the person's right side is on the left of the image), and a mark seen in two photos must be on the same side in both. "rosto": shapes of nose, forehead, jaw, cheeks and neck.
JSON: {"mesmaPessoa":true,"nitidas":true,"primeiraDeFrente":true,"perfil":2,"adultoClaro":true,"porque":"ok","cabelo":"...","barba":"...","olhos":"...","sinais":"...","rosto":"..."}`;
/** Lado trocado de uma pinta estraga todas as imagens: outro modelo confere antes da primeira. */
export const perguntaSinais = (sinais: string) => `The photos show one consenting customer. Someone described the skin marks as: "${sinais}".
Check every mark against all the photos: does it exist, and is it at that place and side? Left and right are always the person's own: in a front photo the person's right side is on the left of the image; when the face is turned towards the right of the image, the visible side is the person's right.
"imagem": for each mark, which photo and on which side of the image it is seen, and which side of the person that is. "certo": true if every mark and side is right. "sinais": the description, in English, corrected only where it is wrong; describe what is there and never use the words "no", "not" or "without".
JSON: {"imagem":"...","certo":true,"sinais":"..."}`;
export function lerSinais(b: unknown): { certo: boolean; sinais: string } {
  const f = b as { certo: boolean; sinais: string };
  if (typeof f?.certo !== 'boolean') throw new Error('"certo" precisa ser true ou false');
  if (typeof f.sinais !== 'string' || !f.sinais.trim()) throw new Error('"sinais" precisa de texto');
  if (/\b(no|not|without)\b/i.test(f.sinais)) throw new Error('"sinais" sem negação');
  return f;
}
export function lerFichaVista(b: unknown, fotos: number): FichaVista {
  const f = b as FichaVista;
  for (const k of ['mesmaPessoa', 'nitidas', 'primeiraDeFrente', 'adultoClaro'] as const) if (typeof f?.[k] !== 'boolean') throw new Error(`"${k}" precisa ser true ou false`);
  for (const k of ['porque', 'cabelo', 'barba', 'olhos', 'sinais', 'rosto'] as const) if (typeof f[k] !== 'string' || !f[k].trim()) throw new Error(`"${k}" precisa de texto`);
  if (!Number.isInteger(f.perfil) || f.perfil < 0 || f.perfil > fotos) throw new Error('"perfil" precisa ser o número de uma foto, ou 0');
  return f;
}
/** Fotos que não servem param antes de gastar; idade em dúvida vai para uma pessoa. */
export const problemasFicha = (f: FichaVista): string[] => [
  ...(f.mesmaPessoa ? [] : ['as fotos não parecem ser da mesma pessoa']), ...(f.nitidas ? [] : ['há foto sem nitidez ou escura']),
  ...(f.primeiraDeFrente ? [] : ['a primeira foto precisa ser de frente']), ...(f.perfil > 1 ? [] : ['falta uma foto de perfil']),
  ...(f.adultoClaro ? [] : ['a idade precisa ser conferida por uma pessoa']),
];

/** Segunda opinião sobre apontamentos médios: o que não existe, ou já está no filme que o dono aprovou, não segura o filme. */
export interface Opiniao { id: string; real: boolean; herdado: boolean; motivo: string }
export const perguntaOpiniao = (achados: { id: string; vejo: string; problema: string }[], imagens: string) => `A first inspector raised the findings below about a film. The film copies an already approved master shot by shot; only the person was replaced by the customer. Judge each finding yourself, looking at the images. Do not trust the first inspector, and do not excuse a true defect.
${imagens}
"real": the defect is truly visible or the text problem truly exists. "herdado": the same thing is already in the approved master (same framing, light, action, text about the scene), so it is not caused by the replacement; what a frame of the master itself shows is always "herdado". Anything about the person's face, hair, beard, eyes or wounds is never "herdado".
Findings:
${achados.map((a) => `- id ${JSON.stringify(a.id)}: sees: ${a.vejo} | problem: ${a.problema}`).join('\n')}
JSON: {"opinioes":[{"id":"...","real":true,"herdado":false,"motivo":"one sentence in Portuguese"}]}`;
export function lerOpinioes(b: unknown, ids: string[]): Opiniao[] {
  const os = (b as { opinioes?: Opiniao[] })?.opinioes;
  if (!Array.isArray(os)) throw new Error('"opinioes" precisa ser uma lista');
  for (const id of ids) {
    const o = os.filter((x) => x.id === id);
    if (o.length !== 1 || typeof o[0]!.real !== 'boolean' || typeof o[0]!.herdado !== 'boolean' || !o[0]!.motivo?.trim()) throw new Error(`falta uma opinião completa para "${id}"`);
  }
  return os.filter((o) => ids.includes(o.id));
}

/** Insistir muitas vezes na mesma peça só gasta: o defeito que volta é da receita ou da foto, e isso uma pessoa resolve. */
export const podeTentar = (feitas: number, limite: number) => feitas < limite;
/** O que o juiz viu de errado entra no texto da próxima tentativa, imagem-chave ou clipe. */
/** Começo do motivo que fala da cena, e não da pessoa: compara-se com o vídeo, não com as fotos. */
export const CENA = 'scene: ';
export const correcaoChave = (motivos: string[]) => {
  if (!motivos.length) return '';
  const cena = motivos.filter((m) => m.startsWith(CENA)).map((m) => m.slice(CENA.length)), pessoa = motivos.filter((m) => !m.startsWith(CENA));
  return `\nThe previous attempt was rejected.${pessoa.length ? ` Match the reference photos exactly on these points: ${pessoa.join('; ').slice(0, 600)}.` : ''}${cena.length ? ` Scene: ${cena.join('; ').slice(0, 600)}.` : ''}`;
};
