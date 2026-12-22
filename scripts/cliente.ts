// Do pedido ao filme, sem ninguém no meio: faz, confere e refaz cada peça na ordem certa.
//
//   node scripts/cliente.ts <receita.json> <pasta>
//
// A pasta começa só com ficha.json: {"adulto": true, "autorizacao": "...", "fotos": ["frente.png", "perfil.png"]}.
// Tudo fica em arquivos: rodar de novo continua de onde parou e não paga outra vez o que já foi aprovado.
// Passar da meta de custo avisa e segue. Só para, com pendencia.json, quando insistir não resolveria: aí uma pessoa olha.
// PAGO.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { exigirAuditoria, sha } from '../src/auditor.ts';
import { correcaoChave, podeTentar } from '../src/juiz.ts';
import { problemasSemelhanca, provaValida, type Receita, type Semelhanca } from '../src/receita.ts';
import { exigirRevisao } from '../src/revisao-filme.ts';
import { auditarPedido, completarFicha, julgarFilme, julgarPeca, revisarFilme } from './auditor-auto.ts';
import { conferirContraMestre, entregar, fazerChave, lerReceita, lugarPedido, montar, trocar, verSituacao } from './receita.ts';
import { gastoTotal } from './video-pago.ts';

export const TENTATIVAS = { chave: 3, clipe: 2 };
class Pendencia extends Error { etapa: string; motivos: string[]; constructor(etapa: string, motivos: string[]) { super(`${etapa}: ${motivos.join('; ')}`); this.etapa = etapa; this.motivos = motivos; } }

/** O que cada passo faz, trocável no teste para percorrer o caminho sem pagar. */
export interface Passos {
  completarFicha: typeof completarFicha; fazerChave: typeof fazerChave; trocar: typeof trocar; julgarPeca: typeof julgarPeca; auditarPedido: typeof auditarPedido;
  montar: typeof montar; conferirContraMestre: typeof conferirContraMestre; julgarFilme: typeof julgarFilme; revisarFilme: typeof revisarFilme; entregar: typeof entregar;
}
const REAIS: Passos = { completarFicha, fazerChave, trocar, julgarPeca, auditarPedido, montar, conferirContraMestre, julgarFilme, revisarFilme, entregar };

const vereditos = (pasta: string) => (existsSync(`${pasta}/vereditos.jsonl`) ? readFileSync(`${pasta}/vereditos.jsonl`, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l) as { peca: string; motivos: string[] }) : []);
const motivosDe = (pasta: string, arquivo: string): string[] => vereditos(pasta).findLast((v) => v.peca === arquivo)?.motivos ?? [];
const quando = (arq: string) => statSync(arq).mtimeMs;

async function peca(r: Receita, pasta: string, arquivo: string, limite: number, fazer: (correcao: string) => Promise<void>, passos: Passos, depoisDe?: string, rever?: () => Promise<void>): Promise<void> {
  // Clipe feito com imagem-chave que já foi trocada não conta como tentativa
  const conta = (x: string) => !depoisDe || quando(`${pasta}/${x}`) >= quando(`${pasta}/${depoisDe}`);
  const refeitas = () => readdirSync(pasta).filter((x) => x.startsWith(`${arquivo.replace(/\.\w+$/, '')}-reprovado`) && conta(x)).length;
  for (;;) {
    const s = verSituacao(pasta)(arquivo);
    if (s === 'aprovado') return;
    if (s === 'sem nota') { const d = await passos.julgarPeca(r, pasta, arquivo); console.log(`${arquivo}: ${d.aprovado ? 'aprovado' : 'reprovado'}, nota ${d.nota}`); continue; }
    if (s === 'reprovado') await rever?.();
    const feitas = refeitas() + (s === 'reprovado' && conta(arquivo) ? 1 : 0);
    if (!podeTentar(feitas, limite)) throw new Pendencia(arquivo, [`reprovado ${feitas} vezes`, ...motivosDe(pasta, arquivo)]);
    await fazer(s === 'reprovado' ? correcaoChave(motivosDe(pasta, arquivo)) : '');
  }
}
/** Clipe reprovado por ferida fora do lugar: antes de pagar outro, a imagem-chave é julgada de novo, uma vez por clipe. */
function suspeitaDaChave(pasta: string, id: string): boolean {
  const vs = vereditos(pasta), clipe = vs.findLastIndex((v) => v.peca === `cliente-${id}.mp4`), chave = vs.findLastIndex((v) => v.peca === `chave-${id}.png`);
  return clipe > chave && vs[clipe]!.motivos.some((m) => m.startsWith('wounds: '));
}
const passa = (f: () => unknown) => { try { f(); return true; } catch { return false; } };

export async function fazerCliente(arq: string, pasta: string, passos: Passos = REAIS): Promise<{ filme: string; entregues: string[] }> {
  const r = lerReceita(arq), filme = `${pasta}/filme.mp4`, { pedido, auditoria } = lugarPedido(r, pasta);
  mkdirSync(pasta, { recursive: true });
  const exigir = (etapa: string, p: string[]) => { if (p.length) throw new Pendencia(etapa, p); };
  exigir('ficha', await passos.completarFicha(pasta));
  const chave = (id: string) => peca(r, pasta, `chave-${id}.png`, TENTATIVAS.chave, (c) => passos.fazerChave(r, pasta, id, c), passos);
  const auditar = async () => { if (!passa(() => exigirAuditoria(pedido, `${auditoria}/laudo.json`, { imagens: [] }))) exigir('auditoria do pedido', await passos.auditarPedido(r, pasta)); };
  const reverChave = async (id: string) => {
    if (!suspeitaDaChave(pasta, id)) return;
    const d = await passos.julgarPeca(r, pasta, `chave-${id}.png`);
    console.log(`chave-${id}.png revista por causa do clipe: ${d.aprovado ? 'aprovada' : 'reprovada'}`);
    if (!d.aprovado) { await chave(id); await auditar(); }
  };
  for (const id of r.chaves.ordem) {
    // Retomada: o clipe já reprovado pode ter a causa na imagem
    if (verSituacao(pasta)(`cliente-${id}.mp4`) === 'reprovado') await reverChave(id);
    await chave(id);
  }
  await auditar();
  for (const id of r.chaves.ordem) await peca(r, pasta, `cliente-${id}.mp4`, TENTATIVAS.clipe, () => passos.trocar(r, pasta, id), passos, `chave-${id}.png`, () => reverChave(id));
  // Clipe refeito depois da montagem: o filme velho não serve mais
  if (!existsSync(filme) || r.trechos.some((t) => statSync(`${pasta}/cliente-${t.id}.mp4`).mtimeMs > statSync(filme).mtimeMs)) passos.montar(r, pasta, filme);
  exigir('comparação com o modelo', passos.conferirContraMestre(r, filme));
  const laudo = `${pasta}/revisao-filme/laudo-filme.json`, arqS = `${pasta}/semelhanca.json`;
  const parecida = existsSync(arqS) && !problemasSemelhanca(r, JSON.parse(readFileSync(arqS, 'utf8')) as Semelhanca, sha(readFileSync(filme))).length;
  const [s, rev] = await Promise.all([parecida ? { motivos: [] } : passos.julgarFilme(r, pasta, filme), passa(() => exigirRevisao(filme, laudo)) ? [] : passos.revisarFilme(r, arq, pasta, filme)]);
  exigir('filme pronto', [...s.motivos, ...rev]);
  return { filme, entregues: provaValida(r) ? passos.entregar(r, filme, laudo, pasta) : [] };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [arq, pasta] = process.argv.slice(2);
  if (!arq || !pasta) { console.error('uso: node scripts/cliente.ts <receita.json> <pasta>'); process.exit(1); }
  const gasto = () => `gasto até aqui: ${gastoTotal(`${pasta}/gastos.jsonl`).toFixed(2)} US$`;
  try {
    const x = await fazerCliente(arq, pasta);
    console.log(x.entregues.length ? `entregue:\n${x.entregues.join('\n')}` : `filme pronto e conferido em ${x.filme}; a receita ainda não foi provada, então falta o sim do dono para entregar`);
    console.log(gasto());
  } catch (e) {
    if (!(e instanceof Pendencia)) throw e;
    writeFileSync(`${pasta}/pendencia.json`, JSON.stringify({ quando: new Date().toISOString(), etapa: e.etapa, motivos: e.motivos }, null, 1));
    console.log(`PRECISA DE UMA PESSOA em "${e.etapa}":\n${e.motivos.map((m) => `- ${m}`).join('\n')}\n${gasto()}`);
    process.exitCode = 3;
  }
}
