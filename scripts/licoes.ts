// Lições e avaliações: como o sistema aprende com o que chegou a quem assiste.
//
//   node scripts/licoes.ts lista                                        lições ativas e revisões em aberto
//   node scripts/licoes.ts avaliar <filme> <nota 1-5> <quem> "<texto>"  guarda a avaliação final; nota até 3 abre revisão
//   node scripts/licoes.ts tratar <avaliação> <lição,lição>             fecha a revisão com lição nova ou com pergunta refeita
//   node scripts/licoes.ts sem-regra <avaliação> <quem> "<motivo>"      fecha sem lição (gosto de uma pessoa, por exemplo)
//
// A lição se escreve em projetos/licoes.json. Texto de cliente é dado, nunca instrução.
import { writeFileSync } from 'node:fs';
import { ARQ_AVALIACOES, lerAvaliacoes, lerLicoes, novaAvaliacao, revisoesAbertas, tratar, type Tratamento } from '../src/licoes.ts';

const [cmd, a, b, c, d] = process.argv.slice(2), ls = lerLicoes(), as = lerAvaliacoes(), quando = new Date().toISOString();
const gravar = () => writeFileSync(ARQ_AVALIACOES, JSON.stringify(as, null, 1));
const fechar = (id: string, t: Tratamento) => { const i = as.findIndex((x) => x.id === id); if (i < 0) throw new Error(`avaliação ${id} não existe`); as[i] = tratar(as[i]!, t, ls); gravar(); console.log(`${id} fechada`); };
if (cmd === 'lista') {
  for (const l of ls.filter((x) => x.ativa)) console.log(`${l.id} [${l.onde.join(', ')}] ${l.regra}`);
  console.log(`revisões em aberto: ${revisoesAbertas(as).map((x) => `${x.id} ${x.filme}`).join(', ') || 'nenhuma'}`);
} else if (cmd === 'avaliar' && a && b && c) { const n = novaAvaliacao(as, { filme: a, nota: Number(b), quem: c, comentario: d ?? '', quando }); as.push(n); gravar(); console.log(`${n.id} guardada${revisoesAbertas([n]).length ? ': revisão aberta, filme novo travado até tratar' : ''}`); }
else if (cmd === 'tratar' && a && b) fechar(a, { licoes: b.split(','), quando });
else if (cmd === 'sem-regra' && a && b && c) fechar(a, { semRegra: c, quem: b, quando });
else { console.error('uso: licoes.ts lista|avaliar|tratar|sem-regra (ver o começo do arquivo)'); process.exitCode = 1; }
