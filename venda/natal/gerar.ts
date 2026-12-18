// Gera os textos finais a partir de fontes/*.md + parametros.json (e, opcionalmente, dados.json fora do Git).
// Uso:  node venda/natal/gerar.ts                      -> escreve venda/natal/saida/ (com [campos em branco])
//       node venda/natal/gerar.ts --verificar          -> só confere, não escreve
//       node venda/natal/gerar.ts --dados X.json --saida PASTA   -> preenche os campos; PASTA tem de ficar FORA do repositório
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

const P = JSON.parse(readFileSync(join(aqui, 'parametros.json'), 'utf8'))
const eur = (n: number) => n.toFixed(2).replace('.', ',')
const semIva = Math.round((P.preco_total_eur / (1 + P.iva_pct / 100)) * 100) / 100
const ivaValor = Math.round((P.preco_total_eur - semIva) * 100) / 100
const plural = (n: number, s: string, p: string) => `${n} ${n === 1 ? s : p}`

const brancos: Record<string, string> = {
  EMPRESA: '[NOME DA EMPRESA]', NIF: '[NIF DA EMPRESA]', MORADA: '[MORADA DA EMPRESA]', EMAIL: '[E-MAIL DE CONTATO]',
  TELEMOVEL: '[TELEMÓVEL DE CONTATO]', IBAN: '[IBAN DA EMPRESA]', ENTIDADE_RAL: '[ENTIDADE DE RESOLUÇÃO DE LITÍGIOS DE CONSUMO]',
  LINK_LIVRO_RECLAMACOES: '[LINK DO LIVRO DE RECLAMAÇÕES ELETRÓNICO]', SEU_NOME: '[SEU NOME]',
  FORNECEDORES: '[LISTA DOS FORNECEDORES DE IA E PAÍSES]',
}
let dados = { ...brancos }
if (dadosArq) {
  if (!saidaArg) throw new Error('--dados exige --saida (pasta fora do repositório).')
  const rel = relative(raiz, resolve(saidaArg))
  if (!rel.startsWith('..') && !isAbsolute(rel)) throw new Error('Recuso: com dados reais a saída tem de ficar fora do repositório.')
  const d = JSON.parse(readFileSync(dadosArq, 'utf8'))
  for (const k of Object.keys(brancos)) if (typeof d[k] === 'string' && d[k].trim()) dados[k] = d[k].trim()
}

const T: Record<string, string> = {
  ...dados,
  PRECO: String(P.preco_total_eur), PRECO_SEM_IVA: eur(semIva), IVA_VALOR: eur(ivaValor), IVA_PCT: String(P.iva_pct),
  VAGAS_FIRMES: String(P.vagas_firmes), VAGAS_FIRMES_TXT: plural(P.vagas_firmes, 'vaga', 'vagas'),
  VAGAS_COND: String(P.vagas_condicionais), VAGAS_COND_TXT: plural(P.vagas_condicionais, 'vaga', 'vagas'),
  RESERVA_MAX: String(P.reserva_max),
  ENTRADA_FECHA: P.entrada_fecha, PORTAO: P.portao_da_oferta, PARADA: P.regra_de_parada, ENTREGA_ATE: P.entrega_ate,
  HORAS_PREVIA: String(P.horas_para_responder_previa), AJUSTES_TXT: plural(P.rodadas_de_ajuste, 'rodada de ajustes', 'rodadas de ajustes'),
  APAGAR_DIAS: String(P.apagar_fotos_dias), DESCONTO_ATRASO: String(P.desconto_atraso_pct),
  VALIDADE_AUTORIZACAO: `${P.validade_autorizacao_meses} meses`, DURACAO: P.duracao_video, MAX_PESSOAS: String(P.max_pessoas),
  DIAS_DESISTENCIA: String(P.dias_desistencia), DIAS_UTEIS_FATURA: String(P.dias_uteis_fatura),
  PRECO_ATRASO: eur(Math.round(P.preco_total_eur * (1 - P.desconto_atraso_pct / 100) * 100) / 100),
}

const fontes = readdirSync(join(aqui, 'fontes')).filter(f => f.endsWith('.md')).sort()
const erros: string[] = []
const saidas: Record<string, string> = {}

function render(txt: string, nome: string): string {
  return txt.replace(/\{\{([A-Z_]+)\}\}/g, (_, k) => {
    if (!(k in T)) { erros.push(`${nome}: campo desconhecido {{${k}}}`); return `{{${k}}}` }
    return T[k]
  })
}

// ---- verificações das FONTES: números só vêm dos parâmetros ----
for (const f of fontes) {
  const s = readFileSync(join(aqui, 'fontes', f), 'utf8')
  if (/dezembro/i.test(s)) erros.push(`${f}: data escrita à mão ("dezembro"); use {{ENTRADA_FECHA}}, {{PARADA}} ou {{ENTREGA_ATE}}`)
  if (/\b\d{1,2}h(\d\d)?\b/.test(s)) erros.push(`${f}: hora escrita à mão; use os campos de prazo`)
  if (/€/.test(s.replace(/\{\{[A-Z_]+\}\}\s*€/g, ''))) erros.push(`${f}: valor em € escrito à mão; use {{PRECO}}, {{PRECO_SEM_IVA}}, {{IVA_VALOR}} ou {{PRECO_ATRASO}}`)
  if (/\b\d{9}\b/.test(s)) erros.push(`${f}: sequência de 9 dígitos (parece NIF)`)
}

for (const f of fontes) {
  const nome = f.replace(/\.md$/, '')
  const s = render(readFileSync(join(aqui, 'fontes', f), 'utf8'), f)
  saidas[nome + '.md'] = s
  if (nome === '03-condicoes') saidas['03-condicoes.html'] = paraHtml(s)
}

// ---- verificações das SAÍDAS ----
const proibidas: [RegExp, string][] = [
  [/nunca saem do nosso computador/i, 'promete que as fotos nunca saem do computador'],
  [/garantimos o resultado|resultado garantido|garantido a 100/i, 'promete resultado garantido'],
  [/nunca (é|sai|saem) .*(IA externa|serviço externo)/i, 'promessa absoluta sobre IA externa'],
  // Desde 2026-12-18 a produção usa fornecedores de IA: estas promessas deixaram de ser verdade.
  [/n(ã|a)o (é|são) enviad[oa]s? a serviços de (inteligência artificial|IA) de terceiros/i, 'promete que as fotos não vão a IA de terceiros'],
  [/n(ã|a)o v(ão|ai) para serviços de IA de terceiros/i, 'promete que as fotos não vão a IA de terceiros'],
  [/processad[oa]s? n(o|um) computador do (prestador|responsável)/i, 'promete processamento local'],
  [/n(ã|a)o autorizo\*{0,2} o envio da minha foto/i, 'autorização antiga (sem IA externa)'],
  [/processadas só no meu computador/i, 'promete processamento local'],
  // Resposta do dono à ficha M2: não se promete o que os serviços externos não garantem.
  [/n(ã|a)o as us(ar|arem|am) para treinar|sem uso para treinar|nem para treinar/i, 'promete que os serviços de IA não treinam com as imagens'],
  [/n(ã|a)o autorizo\*{0,2} que a minha imagem seja usada para treinar/i, 'autorização promete controlo sobre treino'],
]
const eurosOk = new Set([String(P.preco_total_eur), eur(semIva), eur(ivaValor), T.PRECO_ATRASO])
for (const [nome, s] of Object.entries(saidas)) {
  for (const [re, porque] of proibidas) if (re.test(s)) erros.push(`${nome}: ${porque}`)
  for (const m of s.matchAll(/(\d+(?:,\d+)?)\s*€/g)) if (!eurosOk.has(m[1])) erros.push(`${nome}: valor ${m[0]} fora dos parâmetros`)
  if (!dadosArq && /\b\d{9}\b/.test(s)) erros.push(`${nome}: sequência de 9 dígitos`)
}

function esc(s: string) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') }
function inline(s: string) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>') }
function paraHtml(md: string): string {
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
  return `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(String(titulo))}</title><style>body{font:17px/1.55 system-ui,sans-serif;max-width:42rem;margin:1.5rem auto;padding:0 1rem;color:#222}h1{font-size:1.5rem}h2{font-size:1.2rem;margin-top:2rem}blockquote{margin:1rem 0;padding:.6rem 1rem;background:#f3f6fb;border-left:4px solid #3b6ea8}</style></head><body>\n${out.join('\n')}\n</body></html>\n`
}

if (erros.length) { console.error('ERROS:\n' + erros.map(e => ' - ' + e).join('\n')); process.exit(1) }
if (soVerificar) { console.log(`ok: ${fontes.length} fontes, ${Object.keys(saidas).length} saídas conferidas`); process.exit(0) }
const destino = saidaArg ? resolve(saidaArg) : join(aqui, 'saida')
if (!existsSync(destino)) mkdirSync(destino, { recursive: true })
for (const [n, s] of Object.entries(saidas)) writeFileSync(join(destino, n), s)
console.log(`escrito em ${destino}: ${Object.keys(saidas).length} arquivos`)
