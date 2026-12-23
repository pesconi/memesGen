// Do pedido ao filme, sem ninguém no meio: faz, confere e refaz cada peça na ordem certa.
//
//   node scripts/cliente.ts <receita.json> <pasta>
//
// A pasta começa só com ficha.json: {"adulto": true, "autorizacao": "...", "fotos": ["frente.png", "perfil.png"]}.
// Tudo fica em arquivos: rodar de novo continua de onde parou e não paga outra vez o que já foi aprovado.
// Com "limite": 12 na ficha, nada que passe desse teto em US$ é pago. Passar da meta de custo só avisa e segue. Só para, com pendencia.json, quando insistir não resolveria: aí uma pessoa olha.
// PAGO.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { exigirAuditoria, sha } from '../src/auditor.ts';
import { correcaoChave, podeTentar } from '../src/juiz.ts';
import { problemasSemelhanca, provaValida, SemVerba, type Receita, type Semelhanca } from '../src/receita.ts';
import { exigirRevisao } from '../src/revisao-filme.ts';
import { auditarPedido, completarFicha, devolverChave, devolverClipe, julgarFilme, julgarPeca, revisarFilme } from './auditor-auto.ts';
import { aposentarChave, conferirClipe, conferirContraMestre, entregar, fazerChave, lerReceita, lugarPedido, montar, trocar, verSituacao } from './receita.ts';
import { gastoTotal } from './video-pago.ts';

export const TENTATIVAS = { chave: 3, clipe: 2 };
class Pendencia extends Error { etapa: string; motivos: string[]; constructor(etapa: string, motivos: string[]) { super(`${etapa}: ${motivos.join('; ')}`); this.etapa = etapa; this.motivos = motivos; } }

/** O que cada passo faz, trocável no teste para percorrer o caminho sem pagar. */
export interface Passos {
  completarFicha: typeof completarFicha; fazerChave: typeof fazerChave; trocar: typeof trocar; julgarPeca: typeof julgarPeca; auditarPedido: typeof auditarPedido;
  conferirClipe: typeof conferirClipe; montar: typeof montar; conferirContraMestre: typeof conferirContraMestre; julgarFilme: typeof julgarFilme; revisarFilme: typeof revisarFilme; entregar: typeof entregar;
}
const REAIS: Passos = { completarFicha, fazerChave, trocar, julgarPeca, auditarPedido, conferirClipe, montar, conferirContraMestre, julgarFilme: (r, pasta, filme) => julgarFilme(r, pasta, filme, true), revisarFilme, entregar };

const vereditos = (pasta: string) => (existsSync(`${pasta}/vereditos.jsonl`) ? readFileSync(`${pasta}/vereditos.jsonl`, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l) as { peca: string; motivos: string[] }) : []);
const motivosDe = (pasta: string, arquivo: string): string[] => vereditos(pasta).findLast((v) => v.peca === arquivo)?.motivos ?? [];
/** Quantas vezes a peça já foi reprovada, contando a que está na pasta. Nunca recomeça: é o que segura o gasto do pedido. */
const reprovacoes = (pasta: string, arquivo: string): number =>
  readdirSync(pasta).filter((x) => x.startsWith(`${arquivo.replace(/\.\w+$/, '')}-reprovado`)).length + (verSituacao(pasta)(arquivo) === 'reprovado' ? 1 : 0);

async function peca(r: Receita, pasta: string, arquivo: string, limite: number, fazer: (correcao: string) => Promise<void>, passos: Passos, rever?: () => Promise<void>, encaixa: () => boolean = () => true): Promise<void> {
  for (;;) {
    const s = verSituacao(pasta)(arquivo);
    if (s === 'aprovado') return;
    // De graça e antes do juiz pago: clipe que não encaixa no modelo nem chega a ser julgado
    if (s === 'sem nota' && !encaixa()) continue;
    if (s === 'sem nota') { const d = await passos.julgarPeca(r, pasta, arquivo); console.log(`${arquivo}: ${d.aprovado ? 'aprovado' : 'reprovado'}, nota ${d.nota}`); continue; }
    const feitas = reprovacoes(pasta, arquivo), motivos = motivosDe(pasta, arquivo);
    // Sem tentativa sobrando nada mais é pago, nem a revisão da imagem-chave
    if (!podeTentar(feitas, limite)) throw new Pendencia(arquivo, [`reprovado ${feitas} vezes`, ...motivos]);
    if (s === 'reprovado') await rever?.();
    try { await fazer(s === 'reprovado' ? correcaoChave(motivos) : ''); } catch (e) { throw e instanceof SemVerba ? new Pendencia(arquivo, [e.message, ...motivos]) : e; }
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
  const auditar = async () => {
    if (passa(() => exigirAuditoria(pedido, `${auditoria}/laudo.json`, { imagens: [] }))) return;
    for (;;) {
      const p = await passos.auditarPedido(r, pasta), daChave = (id: string) => p.filter((x) => /^\w+ em ([\w-]+):/.exec(x)?.[1] === `chave-${id}`);
      const ids = r.chaves.ordem.filter((id) => daChave(id).length);
      // Defeito só de imagem o sistema refaz, dentro das tentativas dela; defeito do texto é da receita e para
      if (!p.length || ids.flatMap(daChave).length < p.length) return exigir('auditoria do pedido', p);
      for (const id of ids) { console.log(`chave-${id}.png devolvida pela auditoria do pedido`); devolverChave(r, pasta, id, daChave(id)); await chave(id); }
    }
  };
  const reverChave = async (id: string) => {
    if (!suspeitaDaChave(pasta, id)) return;
    const d = await passos.julgarPeca(r, pasta, `chave-${id}.png`);
    console.log(`chave-${id}.png revista por causa do clipe: ${d.aprovado ? 'aprovada' : 'reprovada'}`);
    if (!d.aprovado) { await chave(id); await auditar(); }
  };
  const encaixa = (id: string): boolean => {
    const p = passos.conferirClipe(r, pasta, id);
    if (p.length) devolverClipe(r, pasta, id, p);
    return !p.length;
  };
  // Retomada: antes de pagar qualquer coisa, os clipes que já existem são conferidos, e o que esgotou as tentativas para o pedido aqui
  for (const id of r.chaves.ordem) {
    const arquivo = `cliente-${id}.mp4`;
    if (existsSync(`${pasta}/${arquivo}`) && verSituacao(pasta)(arquivo) === 'aprovado') encaixa(id);
    const feitas = reprovacoes(pasta, arquivo);
    if (verSituacao(pasta)(arquivo) === 'reprovado' && !podeTentar(feitas, TENTATIVAS.clipe)) throw new Pendencia(arquivo, [`reprovado ${feitas} vezes`, ...motivosDe(pasta, arquivo)]);
  }
  for (const id of r.chaves.ordem) {
    if (aposentarChave(r, pasta, id)) console.log(`chave-${id}.png era de um texto antigo: será refeita`);
    // Retomada: o clipe já reprovado pode ter a causa na imagem
    if (verSituacao(pasta)(`cliente-${id}.mp4`) === 'reprovado' && podeTentar(reprovacoes(pasta, `cliente-${id}.mp4`), TENTATIVAS.clipe)) await reverChave(id);
    await chave(id);
  }
  await auditar();
  for (const id of r.chaves.ordem) await peca(r, pasta, `cliente-${id}.mp4`, TENTATIVAS.clipe, (c) => passos.trocar(r, pasta, id, c), passos, () => reverChave(id), () => encaixa(id));
  // Clipe refeito depois da montagem: o filme velho não serve mais
  if (!existsSync(filme) || r.trechos.some((t) => statSync(`${pasta}/cliente-${t.id}.mp4`).mtimeMs > statSync(filme).mtimeMs)) passos.montar(r, pasta, filme);
  exigir('comparação com o modelo', passos.conferirContraMestre(r, filme));
  const laudo = `${pasta}/revisao-filme/laudo-filme.json`, arqS = `${pasta}/semelhanca.json`;
  const shaFilme = sha(readFileSync(filme)), antes = existsSync(arqS) ? JSON.parse(readFileSync(arqS, 'utf8')) as Semelhanca : undefined;
  // Filme já reprovado não é julgado de novo: repetir a pergunta até passar não vale
  if (antes?.filmeSha === shaFilme && !antes.reconheceriaASiMesmo) throw new Pendencia('filme pronto', [antes.obs || 'reprovado na semelhança']);
  const parecida = !!antes && !problemasSemelhanca(r, antes, shaFilme).length;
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
  } catch (erro) {
    const e = erro instanceof SemVerba ? new Pendencia('teto do pedido', [erro.message]) : erro;
    if (!(e instanceof Pendencia)) throw e;
    writeFileSync(`${pasta}/pendencia.json`, JSON.stringify({ quando: new Date().toISOString(), etapa: e.etapa, motivos: e.motivos }, null, 1));
    console.log(`PRECISA DE UMA PESSOA em "${e.etapa}":\n${e.motivos.map((m) => `- ${m}`).join('\n')}\n${gasto()}`);
    process.exitCode = 3;
  }
}
