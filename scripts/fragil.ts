// "Frágil", filme de Natal: imagens paradas primeiro, segundos de prova depois (projetos/natal/fragil.md).
//
//   node scripts/fragil.ts                           mostra etapas, pedidos e custo; não envia nada
//   node scripts/fragil.ts roteiro                   pacote da porta 1 do auditor (só texto)
//   node scripts/fragil.ts conferir                  valida as respostas da porta 1 e lista graves e médios
//   node scripts/fragil.ts continuidade              grava a tabela corte a corte em projetos/natal/fragil-continuidade.md
//   node scripts/fragil.ts quadros                   tira dos clipes pagos os quadros reais em que a prova de continuidade se apoia
//   node scripts/fragil.ts auditar [continuidade|filme|1,2,6]  grava o pedido das portas 2 e 3 para scripts/auditor.ts
//   node scripts/fragil.ts enviar <etapa...>         gera; só com o ok do dono anotado em cenas/fragil/teto.json
//   node scripts/fragil.ts escolher <papel> <img>    grava a imagem escolhida como referência das etapas seguintes
//   node scripts/fragil.ts video [plano...]          sem plano, mostra o custo; com plano, gera (exige laudo e aprovação)
//
// teto.json (fora do Git): { "imagens": { "usd": 1.5, "frase": "<palavras do dono>" },
//                            "video": { "usd": 5, "frase": "<...>", "aprovou": "<palavras dele ao aprovar as imagens>" },
//                            "continuidade-imagens": { ... }, "continuidade-video": { ... } }
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { alvos, conferirPedido, lerResposta, type PedidoAuditoria } from '../src/auditor.ts';
import { AUDITAR_CORTES, AUDITAR_ROTEIRO, textoPedido } from '../src/auditor-perguntas.ts';
import { custoEstimado, gerar, IMAGENS, lote, MODELOS, type PedidoImagem, type Producao } from './video-pago.ts';

interface Etapa { modelo: 'nano2' | 'seedream'; papel: string; versoes: number; refs: string[]; prompt: string }
interface Filme extends Pick<PedidoAuditoria, 'historia' | 'comum' | 'pessoas' | 'planos'> {
  quadros: { id: string; pessoas: string[]; pedido: string; caixas?: number[][] }[];
  cliente: { refs: string[]; sorriso: string; texto: string };
  textos: Record<string, string>;
  etapas: Record<string, Etapa>;
}

export const BASE = 'cenas/fragil';
const TETO = `${BASE}/teto.json`;
const AUDITORIA = `${BASE}/auditoria`;
const PORTA1 = `${BASE}/porta1`;
/** Imagens: 1,50 pedidos ao dono mais 1,50 para refazer (ele liberou sem valor; o limite é nosso). Um teto.json maior não vale. */
export const MAXIMO = { imagens: 3, video: 5, 'continuidade-imagens': 0.5, 'continuidade-video': 2.6, 'resto-imagens': 3.5 } as const;
type Parte = keyof typeof MAXIMO;
/** Planos dos segundos de prova; nenhum outro vídeo é liberado. */
export const PROVA = ['1', '2', '4', '9', '10'];
/** Prova de continuidade: 7 > 9 > 9b > 10 seguidos; só o 7 e o 9b são novos. */
export const CONTINUIDADE = ['7', '9b'];
/** De que verba sai cada etapa; as do resto do filme começam com r. */
export const verba = (etapa: string): Parte => (['q7a', 'q7b', 'q9v'].includes(etapa) ? 'continuidade-imagens' : etapa.startsWith('r') ? 'resto-imagens' : 'imagens');
/** Feitas no computador, sem etapa que as gere: quadros reais do clipe 9 e o esboço do 7 (scripts/fragil-previa.py). */
export const DO_PC = ['q3', 'q9i', 'q9b', 'guia7', 'morro', 'tampa', 'r12', 'esb13', 'esb19', 'chita', 'r17', 'rua'];

export const filme = (): Filme => JSON.parse(readFileSync('projetos/natal/fragil.json', 'utf8'));
export const referencia = (papel: string) => `${BASE}/ref/${papel}.jpg`;

// 9:16 em 8 megapixels: o quadro de parede e o do filme são a mesma imagem
const { seedream45 } = IMAGENS;
IMAGENS.fragil = {
  ...seedream45,
  corpo: (prompt, refs, seed) => ({ ...seedream45.corpo(prompt, refs, seed), image_size: { width: 2160, height: 3840 } }),
};

export function pedidos(f: Filme, nomes = Object.keys(f.etapas)): PedidoImagem[] {
  return nomes.flatMap((nome) => {
    const e = f.etapas[nome];
    if (!e) throw new Error(`etapa ${nome}: use ${Object.keys(f.etapas).join(', ')}`);
    const prompt = e.prompt.replace(/\{(\w+)\}/g, (_, k: string) => {
      // rindo, só vale a parte do texto sobre rosto e roupa
      const t = k === 'cliente' ? (e.refs.includes('sorriso') ? f.cliente.texto.replace(' Mouth closed, no teeth.', '') : f.cliente.texto) : f.textos[k];
      if (!t) throw new Error(`etapa ${nome}: texto {${k}} não existe`);
      return t;
    });
    const refs = e.refs.flatMap((r) => (r === 'cliente' ? f.cliente.refs : r === 'sorriso' ? [f.cliente.sorriso] : [referencia(r)]));
    return Array.from({ length: e.versoes }, (_, i) => ({
      modelo: e.modelo === 'nano2' ? 'nano2' : 'fragil', saida: `${BASE}/${nome}-${i + 1}.png`, prompt, refs, seed: 9100 + i,
    }));
  });
}

export const custo = (lista: PedidoImagem[]) => lista.reduce((s, p) => s + IMAGENS[p.modelo].usd(p.refs?.length ?? 0), 0);

type Ok = { usd?: unknown; frase?: unknown; aprovou?: unknown };
const dito = (v: unknown) => typeof v === 'string' && v.trim().length > 0;

/** Produção liberada pelo dono. Imagens e vídeo têm livro, frase e valor separados; vídeo ainda exige imagens aprovadas e o laudo. */
export function producao(teto: Partial<Record<Parte, Ok>> | null, parte: Parte): Producao {
  const ok = teto?.[parte];
  if (!ok || typeof ok.usd !== 'number' || !(ok.usd > 0 && ok.usd <= MAXIMO[parte]) || !dito(ok.frase)) {
    throw new Error(`envio não liberado: falta o ok do dono para ${parte} em ${TETO}`);
  }
  const livro = `${BASE}/gastos-${parte}.jsonl`;
  if (parte.endsWith('imagens')) return { livro, teto: ok.usd, video: [] };
  if (!dito(ok.aprovou)) throw new Error('envio não liberado: o dono ainda não aprovou as imagens');
  return {
    livro, teto: ok.usd, video: (parte === 'video' ? PROVA : CONTINUIDADE).map((x) => `p${x}`),
    auditoria: { pedido: `${AUDITORIA}/pedido.json`, laudo: `${AUDITORIA}/laudo.json` },
  };
}

/** Pedido de auditoria; sem lista de planos, o filme inteiro. */
export function pedidoAuditoria(f: Filme, planos?: string[]): PedidoAuditoria {
  const usados = f.planos.filter((p) => !planos || planos.includes(p.id));
  const ids = new Set(usados.flatMap((p) => [...p.quadros, ...(p.ultimo ? [p.ultimo] : [])]));
  const p: PedidoAuditoria = {
    pedido: 'fragil', historia: f.historia, comum: f.comum, pessoas: f.pessoas, alturaVideo: 1920, planos: usados, cortes: true,
    quadros: f.quadros.filter((q) => ids.has(q.id)).map((q) => ({ ...q, ficticias: q.pessoas.filter((n) => n !== 'Cliente').length, arquivo: referencia(q.id) })),
  };
  conferirPedido(p);
  return p;
}

function roteiro() {
  const p = pedidoAuditoria(filme()), dir = `${PORTA1}/revisor`;
  mkdirSync(dir, { recursive: true });
  mkdirSync(`${PORTA1}/respostas`, { recursive: true });
  writeFileSync(`${dir}/pedido.md`, textoPedido(p));
  writeFileSync(`${dir}/1-auditar.md`, `${AUDITAR_ROTEIRO}\n\n${AUDITAR_CORTES}\n\nAlvos a descrever: ${alvos(p).roteiro.join(', ')}\n`);
  console.log(`pacote em ${dir}: ${p.planos.length} planos, ${p.planos.reduce((s, x) => s + (x.noFilme ?? x.segundos), 0).toFixed(1)} s`);
}

function conferir() {
  const p = pedidoAuditoria(filme()), dir = `${PORTA1}/respostas`;
  for (const arq of readdirSync(dir).sort()) {
    const r = lerResposta(JSON.parse(readFileSync(join(dir, arq), 'utf8')), 'roteiro', p);
    const n = (g: string) => r.achados.filter((a) => a.gravidade === g).length;
    console.log(`\n${arq}: ${n('grave')} graves, ${n('media')} médios, ${n('leve')} leves`);
    for (const a of r.achados.filter((x) => x.gravidade !== 'leve')) console.log(`- [${a.gravidade}] ${a.alvo}: ${a.vejo} | ${a.problema} | ${a.conserto.como}`);
  }
}

/** A tabela corte a corte, para gente ler; a fonte é o fragil.json. */
export function tabela(f: Filme): string {
  let t = 0;
  return [
    '# "Frágil": continuidade, corte a corte', '', 'Gerado por `node scripts/fragil.ts continuidade` a partir de `fragil.json`; não edite aqui. ★ = já filmado e aprovado: é a referência.', '',
    ...f.planos.flatMap((p) => {
      const de = t; t += p.noFilme!;
      const s = (x: number) => x.toFixed(1).replace('.', ',');
      return [`## ${p.id}${PROVA.includes(p.id) ? ' ★' : ''} (${s(de)} a ${s(t)} s)`, '', '| | |', '|---|---|', `| Começa | ${p.comeca} |`,
        ...Object.entries(p.continuidade!).map(([k, v]) => `| ${k} | ${v} |`), `| Termina | ${p.saida} |`, `| **Corte** | ${p.corte} |`, ''];
    }),
  ].join('\n');
}

/** Quadros reais do clipe 9 já pago, com o Papai Noel posto atrás (scripts/fragil_noel.py): o 7 chega ao primeiro e o 9b nasce do último. */
function quadros() {
  mkdirSync(`${BASE}/ref`, { recursive: true });
  for (const [papel, n] of [['q9i', 0], ['q9b', 72]] as const) {
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', `${BASE}/clipes/p9-n.mp4`, '-vf', `select=eq(n\\,${n})`, '-frames:v', '1', '-q:v', '1', referencia(papel)]);
  }
}

function auditar(etapa?: string) {
  mkdirSync(AUDITORIA, { recursive: true });
  const f = filme();
  // O 9 já está pronto: compara-se o primeiro quadro real dele, não a foto que lhe deu origem
  if (etapa) f.planos = f.planos.map((p) => (p.id === '9' ? { ...p, quadros: ['q9i'] } : p));
  writeFileSync(`${AUDITORIA}/pedido.json`, JSON.stringify(pedidoAuditoria(f, etapa === 'continuidade' ? ['7', '9', '9b', '10'] : etapa === 'filme' ? undefined : etapa ? etapa.split(',') : [...PROVA, '16']), null, 1));
  console.log(`${AUDITORIA}/pedido.json`);
}

/** Cópia única em JPEG: é ela que segue como referência, é auditada e vira o primeiro quadro do vídeo, byte a byte. */
function escolher(papel: string, img: string) {
  if (!Object.values(filme().etapas).some((e) => e.papel === papel)) throw new Error(`papel ${papel} não existe`);
  mkdirSync(`${BASE}/ref`, { recursive: true });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', img, '-vf', "scale='min(1440,iw)':-2:flags=lanczos", '-frames:v', '1', '-q:v', '2', referencia(papel)]);
  console.log(`${papel} = ${img}`);
}

async function enviar(nomes: string[]) {
  if (!nomes.length) throw new Error('diga as etapas a enviar');
  const partes = [...new Set(nomes.map(verba))];
  if (partes.length > 1) throw new Error('etapas de verbas diferentes: envie em separado');
  const prod = producao(existsSync(TETO) ? JSON.parse(readFileSync(TETO, 'utf8')) : null, partes[0]);
  const lista = pedidos(filme(), nomes);
  const faltam = [...new Set(lista.flatMap((p) => p.refs ?? []))].filter((r) => !existsSync(r));
  if (faltam.length) throw new Error(`faltam referências: ${faltam.join(', ')}`);
  mkdirSync(BASE, { recursive: true });
  await lote(prod, lista);
}

const FILME = 'Photorealistic live-action film footage with natural motion and real weight. Faces, hands and objects keep their shape; nothing appears or disappears. No cut, no slow motion, no writing. Sound: only the real sounds of the scene, no music.';
const VOZ = 'Natural lip sync. He speaks with the voice of @Voice1: very deep, rough, low and commanding, unhurried.';
export interface Clipe { id: string; modelo: string; imagem: string; /** Imagem de chegada. */ fim?: string; seg: number; prompt: string; saida: string; voz?: string }

/** Clipes da prova: o texto leva o movimento auditado, palavra por palavra, mais o estilo comum. */
export function clipes(f: Filme, ids = PROVA): Clipe[] {
  return ids.map((id) => {
    const p = f.planos.find((x) => x.id === id);
    if (!p?.movimento) throw new Error(`plano ${id} sem texto de movimento`);
    const fala = /Soss[eé]ga/.test(p.movimento);
    return {
      id, modelo: fala ? 'kling4voz' : 'kling4hd', imagem: referencia(p.quadros[0]), ...(p.quadros[1] && { fim: referencia(p.quadros[1]) }), seg: p.segundos, saida: `${BASE}/clipes/p${id}.mp4`,
      prompt: [p.movimento, ...(fala ? [VOZ] : []), FILME].join(' '), ...(fala && { voz: JSON.parse(readFileSync('cenas/prova/voz-noel.json', 'utf8')).id as string }),
    };
  });
}
export const custoClipes = (l: Clipe[]) => l.reduce((s, c) => s + custoEstimado(MODELOS[c.modelo], c.seg, true), 0);

async function video(ids: string[]) {
  const l = clipes(filme(), ids.length ? ids : CONTINUIDADE);
  if (!ids.length) {
    for (const c of l) console.log(`p${c.id.padEnd(3)} ${c.modelo.padEnd(12)} ${c.seg} s  ${custoClipes([c]).toFixed(3)} US$`);
    return console.log(`total ${custoClipes(l).toFixed(2)} de ${MAXIMO['continuidade-video'].toFixed(2)} US$. Nada foi enviado; para enviar, diga os planos.`);
  }
  const prod = producao(existsSync(TETO) ? JSON.parse(readFileSync(TETO, 'utf8')) : null, ids.every((x) => CONTINUIDADE.includes(x)) ? 'continuidade-video' : 'video');
  mkdirSync(`${BASE}/clipes`, { recursive: true });
  // Um de cada vez: o teto é conferido no livro, que só cresce quando o clipe termina
  for (const c of l) await gerar(prod, c.modelo, c.imagem, c.saida, c.seg, c.prompt, true, undefined, c.fim, c.voz);
}

function mostrar() {
  const f = filme();
  for (const [nome, e] of Object.entries(f.etapas)) {
    const l = pedidos(f, [nome]);
    console.log(`${nome.padEnd(9)} ${l.length} x ${e.modelo.padEnd(8)} ${custo(l).toFixed(2)} US$  refs: ${e.refs.join(', ') || 'nenhuma'}  (${l[0].prompt.length} letras)`);
  }
  console.log(`total ${custo(pedidos(f)).toFixed(2)} de ${MAXIMO.imagens.toFixed(2)} US$. Nada foi enviado.`);
}

if (import.meta.main) {
  const [cmd, ...a] = process.argv.slice(2);
  if (cmd === 'roteiro') roteiro();
  else if (cmd === 'conferir') conferir();
  else if (cmd === 'continuidade') writeFileSync('projetos/natal/fragil-continuidade.md', tabela(filme()));
  else if (cmd === 'quadros') quadros();
  else if (cmd === 'auditar') auditar(a[0]);
  else if (cmd === 'escolher' && a.length === 2) escolher(a[0], a[1]);
  else if (cmd === 'enviar') await enviar(a);
  else if (cmd === 'video') await video(a);
  else mostrar();
}
