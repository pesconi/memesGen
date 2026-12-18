// Cliente 1 (dança, 30 s): confere o plano dos quadros e calcula o custo. Não chama serviço nenhum nem gasta.
//   node scripts/cliente1.ts            custo por etapa, numa passagem e com metade repetida
//   node scripts/cliente1.ts pedidos    texto completo de cada quadro, pronto para o storyboard
//   ... --folgada                       o mesmo, com a tomada 2 de chegadas espaçadas
// Livro e teto próprios, fora do Git: cenas/cliente1/gastos.jsonl e cenas/cliente1/teto.json ({"teto": 0} até o dono autorizar).
import { existsSync, readFileSync } from 'node:fs';

export interface Quadro { id: string; s: number; pessoas: string[]; fundo?: string[]; refs: string[]; emenda?: string; prompt: string }
export interface Tomada { id: string; de: number; ate: number; segundosPagos: number; quadros: string[] }
export interface Plano {
  duracao: number; bpm: number; precos: Record<string, number>; comum: string; identidade: string; pessoas: Record<string, string>;
  preparo: { id: string; modelo: string; imagens: number; etapa: 'rosto' | 'storyboard' }[]; tomadas: Tomada[]; quadros: Quadro[];
  /** Outra versão de uma tomada: lista nova de quadros e os que mudam; os que saem da cadeia não são gerados. */
  folgada?: { tomada: string; quadros: string[]; novos: Quadro[] };
}

const MAX_REFS = 10; // Seedream 4.5
const MAX_MEIO = 8; // quadros intermediários do Kling 4

/** Problemas do plano; vazio = pronto para o storyboard. */
export function conferir(p: Plano): string[] {
  const erros: string[] = [];
  const q = new Map(p.quadros.map((x) => [x.id, x]));
  const batida = 60 / p.bpm;
  for (const x of p.quadros) {
    if (x.refs.length > MAX_REFS) erros.push(`${x.id}: ${x.refs.length} referências (máximo ${MAX_REFS})`);
    const naBatida = Math.abs(x.s / batida - Math.round(x.s / batida)) * batida;
    if (naBatida > 0.24) erros.push(`${x.id}: ${x.s} s fora do tempo da música`);
    for (const n of x.pessoas) {
      if (!x.prompt.includes(n)) erros.push(`${x.id}: ${n} não aparece no texto`);
      if (!x.refs.some((r) => r.includes(`${n.toLowerCase()}-rosto`))) erros.push(`${x.id}: falta o rosto original de ${n}`);
    }
  }
  p.tomadas.forEach((t, i) => {
    const lista = t.quadros.map((id) => q.get(id));
    if (lista.some((x) => !x)) { erros.push(`${t.id}: quadro que não existe`); return; }
    if (lista.length - 2 > MAX_MEIO) erros.push(`${t.id}: quadros intermediários demais`);
    if (lista.some((x, k) => k > 0 && x!.s <= lista[k - 1]!.s)) erros.push(`${t.id}: quadros fora de ordem`);
    const antes = p.tomadas[i - 1];
    if (antes && (antes.ate !== t.de || antes.quadros.at(-1) !== t.quadros[0])) erros.push(`${t.id}: não começa no último quadro da anterior`);
  });
  return erros;
}

export function comFolga(p: Plano): Plano {
  const f = p.folgada;
  if (!f) throw new Error('o plano não tem versão folgada');
  const tomadas = p.tomadas.map((t) => (t.id === f.tomada ? { ...t, quadros: f.quadros } : t));
  const usados = new Set(tomadas.flatMap((t) => t.quadros));
  const novos = new Map(f.novos.map((x) => [x.id, x]));
  return { ...p, tomadas, quadros: p.quadros.filter((x) => usados.has(x.id)).map((x) => novos.get(x.id) ?? x) };
}

export function custo(p: Plano, modeloVideo: 'kling4_720p' | 'kling4_1080p') {
  const soma = (etapa: string) => p.preparo.filter((x) => x.etapa === etapa).reduce((s, x) => s + x.imagens * p.precos[x.modelo]!, 0);
  const video = (t: Tomada) => t.segundosPagos * p.precos[modeloVideo]!;
  const primeira = video(p.tomadas.at(-1)!); // a tomada 3 é gerada primeiro: tem dupla, grupo e a pose final
  const etapas = { rosto: soma('rosto'), storyboard: soma('storyboard') + p.quadros.length * p.precos.seedream45!, primeira, filme: p.tomadas.slice(0, -1).reduce((s, t) => s + video(t), 0) };
  return { ...etapas, total: Object.values(etapas).reduce((a, b) => a + b, 0) };
}

export function textoDoQuadro(p: Plano, x: Quadro): string {
  const quem = [...x.pessoas, ...(x.fundo ?? [])].map((n) => `${n} is ${p.pessoas[n]}.`).join(' ');
  return [x.prompt, quem, x.pessoas.length ? p.identidade : '', p.comum].filter(Boolean).join(' ');
}

if (import.meta.main) {
  const base = JSON.parse(readFileSync('projetos/cliente1-danca/quadros.json', 'utf8')) as Plano;
  const p = process.argv.includes('--folgada') ? comFolga(base) : base;
  const erros = conferir(p);
  if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
  if (process.argv[2] === 'pedidos') {
    for (const x of p.quadros) console.log(`\n## ${x.id} (${x.s} s)\nrefs: ${x.refs.join(', ')}\n${textoDoQuadro(p, x)}`);
  } else {
    for (const m of ['kling4_1080p', 'kling4_720p'] as const) {
      console.log(`\n${m}: uma passagem | com metade repetida (US$)`);
      for (const [k, v] of Object.entries(custo(p, m))) console.log(`  ${k.padEnd(11)} ${v.toFixed(2).padStart(6)} | ${(v * 1.5).toFixed(2).padStart(6)}`);
    }
    const teto = existsSync('cenas/cliente1/teto.json') ? (JSON.parse(readFileSync('cenas/cliente1/teto.json', 'utf8')) as { teto: number }).teto : 0;
    console.log(`\nplano conferido: ${p.quadros.length} quadros, ${p.tomadas.length} tomadas. Teto autorizado: ${teto} US$`);
  }
}
