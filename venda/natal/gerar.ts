// Gera os textos finais a partir de fontes/*.md + parametros.json (e, opcionalmente, dados.json fora do Git).
// Uso:  node venda/natal/gerar.ts                      -> escreve venda/natal/saida/ (com [campos em branco])
//       node venda/natal/gerar.ts --verificar          -> só confere, não escreve
//       node venda/natal/gerar.ts --dados X.json --saida PASTA   -> preenche os campos; PASTA tem de ficar FORA do repositório
// Também confere as páginas de landing/ (mesmos números, nenhuma promessa proibida).
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs'
import { join, resolve, dirname, relative, isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'

const aqui = dirname(fileURLToPath(import.meta.url))
const raiz = resolve(aqui, '..', '..')
const args = process.argv.slice(2)
const val = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined }
const soVerificar = args.includes('--verificar')
const dadosArq = val('--dados')
const saidaArg = val('--saida')

type Mercado = 'br' | 'us'
type Precos = { simples: number | null; moderado: number | null; freedom: number | null; rosto_extra: number | null }
const P = JSON.parse(readFileSync(join(aqui, 'parametros.json'), 'utf8')) as {
  precos: Record<Mercado, Precos>; vagas: number; horas_entrega: number; max_rostos: number; duracao_max_segundos: number
  apagar_fotos_dias: number; validade_autorizacao_meses: number; dias_arrependimento: number; dias_resposta: number
}
const NIVEIS = ['simples', 'moderado', 'freedom', 'rosto_extra'] as const
function dinheiro(m: Mercado, n: number | null): string {
  if (n == null) return m === 'br' ? '[PREÇO EM REAIS: FICHA BR1]' : '[PRICE IN US DOLLARS: BR1]'
  return new Intl.NumberFormat(m === 'br' ? 'pt-BR' : 'en-US', {
    style: 'currency', currency: m === 'br' ? 'BRL' : 'USD', minimumFractionDigits: n % 1 ? 2 : 0,
  }).format(n).replace(/\u00a0/g, ' ')
}

const brancos: Record<string, string> = {
  EMPRESA: '[NOME DA EMPRESA]', NIF: '[NIF DA EMPRESA]', ENDERECO: '[ENDEREÇO DA EMPRESA]', EMAIL: '[E-MAIL DE CONTATO]',
  WHATSAPP: '[WHATSAPP DE CONTATO]', SEU_NOME: '[SEU NOME]', FORNECEDORES: '[LISTA DOS SERVIÇOS EXTERNOS DE IA E PAÍSES]',
  PROVIDERS_EN: '[LIST OF OUTSIDE AI SERVICES AND COUNTRIES]', PAGAMENTO_BR: '[FORMAS DE PAGAMENTO]', PAYMENT_US: '[PAYMENT METHODS]',
}
const dados = { ...brancos }
if (dadosArq) {
  if (!saidaArg) throw new Error('--dados exige --saida (pasta fora do repositório).')
  const rel = relative(raiz, resolve(saidaArg))
  if (!rel.startsWith('..') && !isAbsolute(rel)) throw new Error('Recuso: com dados reais a saída tem de ficar fora do repositório.')
  const d = JSON.parse(readFileSync(dadosArq, 'utf8'))
  for (const k of Object.keys(brancos)) if (typeof d[k] === 'string' && d[k].trim()) dados[k] = d[k].trim()
}

const T: Record<string, string> = {
  ...dados,
  VAGAS: String(P.vagas), HORAS_ENTREGA: String(P.horas_entrega), MAX_ROSTOS: String(P.max_rostos), SEGUNDOS: String(P.duracao_max_segundos),
  APAGAR_DIAS: String(P.apagar_fotos_dias), VALIDADE_MESES: String(P.validade_autorizacao_meses),
  DIAS_ARREPENDIMENTO: String(P.dias_arrependimento), DIAS_RESPOSTA: String(P.dias_resposta),
}
for (const m of ['br', 'us'] as const) for (const n of NIVEIS) T[`${n.toUpperCase()}_${m.toUpperCase()}`] = dinheiro(m, P.precos[m][n])

const erros: string[] = []
const fontes = readdirSync(join(aqui, 'fontes')).filter(f => f.endsWith('.md')).sort()
const saidas: Record<string, string> = {}

function render(txt: string, nome: string): string {
  return txt.replace(/\{\{([A-Z_]+)\}\}/g, (_, k: string) => {
    if (!(k in T)) { erros.push(`${nome}: campo desconhecido {{${k}}}`); return `{{${k}}}` }
    return T[k]
  })
}

// ---- verificações das FONTES: preços só vêm dos parâmetros ----
for (const f of fontes) {
  const s = readFileSync(join(aqui, 'fontes', f), 'utf8')
  if (/(R\$|US\$|\$|€)\s*\d|\d\s*€/.test(s)) erros.push(`${f}: valor em dinheiro escrito à mão; use {{SIMPLES_BR}}, {{SIMPLES_US}} etc.`)
  if (/\b\d{9}\b|\b\d{14}\b/.test(s)) erros.push(`${f}: sequência de dígitos que parece número fiscal`)
  const nome = f.replace(/\.md$/, '')
  saidas[nome + '.md'] = render(s, f)
  if (nome.startsWith('03-')) saidas[nome + '.html'] = paraHtml(saidas[nome + '.md'], nome.includes('en-US') ? 'en-US' : 'pt-BR')
}

// ---- promessas proibidas, nos textos e nas páginas ----
const proibidas: [RegExp, string][] = [
  [/nunca saem do nosso computador|never leave our computer/i, 'promete que as fotos nunca saem do computador'],
  [/garantimos o resultado|resultado garantido|garantido a 100|guaranteed (result|likeness)/i, 'promete resultado garantido'],
  // Desde 2026-12-18 a produção usa serviços externos de IA: estas promessas não são verdade.
  [/n(ã|a)o (é|são|sao) enviad[oa]s? a serviços (externos )?de (inteligência artificial|IA)/i, 'promete que as fotos não vão a IA externa'],
  [/n(ã|a)o v(ão|ai) para serviços (externos )?de IA/i, 'promete que as fotos não vão a IA externa'],
  [/processad[oa]s? (só )?n(o|um) (meu |nosso )?computador/i, 'promete processamento local'],
  // Resposta do dono à ficha M2: não se promete o que os serviços externos não garantem.
  [/n(ã|a)o as us(ar|arem|am) para treinar|sem uso para treinar|nem para treinar|(never|not) (used|use them) (to|for) train/i, 'promete que os serviços de IA não treinam com as imagens'],
  // Regra da voz (dono, 2026-12-18): quem vem de uma foto não fala.
  [/(sua|a) família (vai falar|fala|falando|conversa)|apareç[oa] a falar|aparece(m)? falando|com a (sua|minha) voz|voz da sua família/i, 'promete que a pessoa da foto vai falar'],
  [/your family (talks|speaks|talking|speaking|says)|in your (own )?voice|hear your family/i, 'promises that the person in the photo will speak'],
  [/(a|sua|minha) (avó|mãe|família|esposa) (diz|fala|conta|canta)\b|(avó|mãe|pai|avô|família) falando/i, 'promete que a pessoa da foto vai falar'],
  [/your (mom|dad|grandma|grandpa|family|wife|husband) (says|talks|speaks|sings)/i, 'promises that the person in the photo will speak'],
  // Mercado (dono, 2026-12-18): Brasil primeiro.
  [/só atendemos quem mora em Portugal|atendemos quem mora em Portugal/i, 'limita a venda a quem mora em Portugal'],
]
const confere = (nome: string, s: string) => { for (const [re, porque] of proibidas) if (re.test(s)) erros.push(`${nome}: ${porque}`) }
for (const [nome, s] of Object.entries(saidas)) {
  confere(nome, s)
  if (!dadosArq && /\b\d{9}\b|\b\d{14}\b/.test(s)) erros.push(`${nome}: sequência de dígitos que parece número fiscal`)
}

// ---- landing: mesmos números dos parâmetros ----
const pasta = join(aqui, 'landing')
const CONFIG = new Function(readFileSync(join(pasta, 'config.js'), 'utf8') + '\nreturn CONFIG')() as {
  precos: Record<Mercado, Precos>; vagas: { livres: number }; apagar_dias: number; nif: string; empresa: string
}
for (const m of ['br', 'us'] as const) for (const n of NIVEIS) {
  if (CONFIG.precos[m][n] !== P.precos[m][n]) erros.push(`landing/config.js: preço ${m}.${n} diferente de parametros.json`)
}
if (CONFIG.apagar_dias !== P.apagar_fotos_dias) erros.push('landing/config.js: apagar_dias diferente de parametros.json')
if (CONFIG.vagas.livres > P.vagas) erros.push('landing/config.js: mais vagas do que em parametros.json')
// Os dados da empresa só entram na cópia do dono, fora do repositório.
for (const k of ['nif', 'empresa'] as const) if (!CONFIG[k].startsWith('[')) erros.push(`landing/config.js: ${k} preenchido dentro do repositório`)
const diasOk = new Set([P.apagar_fotos_dias, P.dias_arrependimento, P.dias_resposta])
for (const f of readdirSync(pasta).filter(f => f.endsWith('.html'))) {
  const s = readFileSync(join(pasta, f), 'utf8')
  for (const m of s.matchAll(/(\d+) (horas|hours|dias|days|segundos|seconds)\b/g)) {
    const n = Number(m[1]), u = m[2]
    const ok = /^(horas|hours)$/.test(u) ? n === P.horas_entrega : /^(dias|days)$/.test(u) ? diasOk.has(n) : n === P.duracao_max_segundos
    if (!ok) erros.push(`landing/${f}: "${m[0]}" diferente de parametros.json`)
  }
  confere(`landing/${f}`, s)
  if (/(R\$|US\$|\$|€)\s*\d|\d\s*€/.test(s)) erros.push(`landing/${f}: preço escrito à mão; use data-preco`)
  if (!s.includes('name="robots" content="noindex"')) erros.push(`landing/${f}: falta o noindex do rascunho`)
}

function esc(s: string) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') }
function inline(s: string) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>') }
function paraHtml(md: string, lingua: string): string {
  const out: string[] = []; let lista = false, ordenada = false
  const fecha = () => { if (lista) { out.push(ordenada ? '</ol>' : '</ul>'); lista = false } }
  for (const l of md.split('\n')) {
    let m
    if ((m = l.match(/^(#{1,3}) (.*)/))) { fecha(); out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`) }
    else if ((m = l.match(/^[-*] (.*)/))) { if (!lista || ordenada) { fecha(); out.push('<ul>'); lista = true; ordenada = false } out.push(`<li>${inline(m[1])}</li>`) }
    else if ((m = l.match(/^\d+\. (.*)/))) { if (!lista || !ordenada) { fecha(); out.push('<ol>'); lista = true; ordenada = true } out.push(`<li>${inline(m[1])}</li>`) }
    else if ((m = l.match(/^> ?(.*)/))) { fecha(); out.push(`<blockquote>${inline(m[1])}</blockquote>`) }
    else if (l.trim() === '') fecha()
    else { fecha(); out.push(`<p>${inline(l)}</p>`) }
  }
  fecha()
  const titulo = (md.match(/^# (.*)/m) ?? [, 'Condições'])[1]
  return `<!doctype html><html lang="${lingua}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(String(titulo))}</title><style>body{font:17px/1.55 system-ui,sans-serif;max-width:42rem;margin:1.5rem auto;padding:0 1rem;color:#222}h1{font-size:1.5rem}h2{font-size:1.2rem;margin-top:2rem}blockquote{margin:1rem 0;padding:.6rem 1rem;background:#f3f6fb;border-left:4px solid #3b6ea8}</style></head><body>\n${out.join('\n')}\n</body></html>\n`
}

if (erros.length) { console.error('ERROS:\n' + erros.map(e => ' - ' + e).join('\n')); process.exit(1) }
if (soVerificar) { console.log(`ok: ${fontes.length} fontes, ${Object.keys(saidas).length} saídas e as páginas conferidas`); process.exit(0) }
const destino = saidaArg ? resolve(saidaArg) : join(aqui, 'saida')
if (!existsSync(destino)) mkdirSync(destino, { recursive: true })
for (const [n, s] of Object.entries(saidas)) writeFileSync(join(destino, n), s)
console.log(`escrito em ${destino}: ${Object.keys(saidas).length} arquivos`)
