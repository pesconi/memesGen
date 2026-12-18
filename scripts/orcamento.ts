// Mostra o orçamento por duração. Só contas: não chama nenhum serviço.
// Uso: node scripts/orcamento.ts [pessoas=3] [idiomas=1] [BR|US] [cartao|pix]
import { readFileSync } from 'node:fs';
import { cargas, type Modelo } from '../src/modelo.ts';
import { contaDoFilme, lerParametros, liquido, orcar, valores, type Encomenda } from '../src/orcamento.ts';

const [pessoas = '3', idiomas = '1', pais = 'BR', pagamento = 'cartao'] = process.argv.slice(2);
if (!['BR', 'US'].includes(pais) || !['cartao', 'pix'].includes(pagamento)) throw new Error('use BR ou US, e cartao ou pix');
const parametros = lerParametros();
const v = valores(parametros);
const base = { pessoas: Number(pessoas), idiomas: Number(idiomas), pais, pagamento } as Omit<Encomenda, 'segundos'>;
const n = (x: number, casas = 2): string => x.toFixed(casas).replace('.', ',');

console.log(`${pessoas} pessoa(s), ${idiomas} idioma(s), cliente em ${pais}, ${pagamento}. Valores em US$, preço também em R$.\n`);
console.log('| Filme | Tomadas | Geração | Custo | Preço (custo × 2) | Em R$ | Taxas | Impostos | Sobra | Preço de empate | Preço com sobra = custo |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|');
for (const [nome, segundos] of [['15 s', 15], ['30 s', 30], ['45 s', 45], ['60 s', 60], ['90 s', 90], ['5 min', 300], ['2 h', 7200]] as const) {
  const o = orcar({ ...base, segundos }, v);
  const tempo = o.horasDeGeracao < 1 ? `${Math.round(o.horasDeGeracao * 60)} min` : `${n(o.horasDeGeracao, 1)} h`;
  console.log(`| ${[nome, o.tomadas, tempo, n(o.custoUsd.total), n(o.precoUsd), n(o.precoBrl), n(o.taxasUsd), n(o.impostosUsd), n(o.sobraUsd), n(o.precoEmpateUsd), n(o.precoSobraIgualCustoUsd)].join(' | ')} |`);
}

console.log(`\nAuditor antes do vídeo, por filme (estimativa, fora do custo e do preço acima): ${[15, 30, 45, 60].map((s) => `${s} s, ${n(orcar({ ...base, segundos: s }, v).auditorUsd)} US$`).join('; ')}.`);

console.log('\nCobrança pequena (antes do custo do roteiro):');
for (const [nome, usd] of [['2 US$', 2], ['R$ 19,90', 19.9 * v.usdPorEur / v.brlPorEur]] as const) {
  for (const [p, f] of [['BR', 'cartao'], ['BR', 'pix'], ['US', 'cartao']] as const) {
    const l = liquido(usd, p, f, v);
    console.log(`- ${nome}, ${p}, ${f}: taxas ${n(l.taxas)} (${n(l.taxas / usd * 100, 0)} %), impostos ${n(l.impostos)}, ficam ${n(l.liquido)} US$`);
  }
}

console.log('\nFalta confirmar ou medir:');
for (const [nome, p] of Object.entries(parametros)) {
  if (p.origem === 'suposto' || p.confirmar || p.valor === null) console.log(`- ${nome}: ${p.valor ?? 'em aberto'} (${p.confirmar ?? p.fonte})`);
}

console.log('\nFilme em duas camadas: o estúdio paga o modelo uma vez, e cada venda paga só os planos com o cliente. Custo esperado, com repetição:\n');
console.log('| Filme | Modelo (uma vez) | Por cliente | Médio em 1 venda | Em 10 | Em 50 | Auditor do modelo (à parte) | Auditor por cliente (à parte) |');
console.log('|---|---|---|---|---|---|---|---|');
const ler = <T>(arq: string): T => JSON.parse(readFileSync(new URL(`../dados/${arq}`, import.meta.url), 'utf8')) as T;
const pilotos = ler<Record<'A' | 'B', Parameters<typeof contaDoFilme>[0]>>('exemplos/conta-piloto.json');
for (const [nome, carga] of [['Piloto A', pilotos.A], ['Piloto B', pilotos.B], ['Natal v3b, refeito', cargas(ler<Modelo>('modelos/natal-prato.json'), v)]] as const) {
  const c = contaDoFilme(carga, v);
  console.log(`| ${[nome, ...[c.estudio.esperadoUsd, c.cliente.esperadoUsd, c.medioUsd(1), c.medioUsd(10), c.medioUsd(50), c.estudio.auditorUsd, c.cliente.auditorUsd].map((x) => n(x))].join(' | ')} |`);
}
