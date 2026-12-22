import assert from 'node:assert/strict';
import { appendFileSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fazerCliente, TENTATIVAS, type Passos } from '../scripts/cliente.ts';
import { aposentarChave, darNota, lerReceita } from '../scripts/receita.ts';
import { sha } from '../src/auditor.ts';
import { lerSinais } from '../src/juiz.ts';
import { shaTexto, textoChave } from '../src/receita.ts';

const RECEITA = 'projetos/heroi-modelo/receita.json';
const base = lerReceita(RECEITA);
process.env.AUDITOR_HISTORICO = join(mkdtempSync(join(tmpdir(), 'historico-')), 'auditor.jsonl');
/** Passos de mentira: gravam arquivos como os de verdade e anotam a ordem. `ruim` diz quantas vezes cada peça é reprovada. */
function mundo(ruim: Record<string, number> = {}, muda: Partial<Passos> = {}, motivo = 'nose too wide') {
  const pasta = mkdtempSync(join(tmpdir(), 'cliente-')).replaceAll('\\', '/'), ordem: string[] = [], correcoes: string[] = [], correcoesClipe: string[] = [];
  let n = 0;
  const criar = (arquivo: string) => {
    const nome = arquivo.replace(/\.\w+$/, '');
    if (readdirSync(pasta).includes(arquivo)) renameSync(`${pasta}/${arquivo}`, `${pasta}/${nome}-reprovado${n}${arquivo.slice(nome.length)}`);
    writeFileSync(`${pasta}/${arquivo}`, `${arquivo} ${n++}`); ordem.push(arquivo);
  };
  const passos: Passos = {
    completarFicha: async () => [], auditarPedido: async () => { ordem.push('auditoria'); return []; },
    fazerChave: async (_r, _p, id, c = '') => { correcoes.push(c); criar(`chave-${id}.png`); }, trocar: async (_r, _p, id, c = '') => { correcoesClipe.push(c); criar(`cliente-${id}.mp4`); },
    julgarPeca: async (r, p, a) => {
      const aprovado = (ruim[a] ?? 0) <= 0, d = { aprovado, nota: aprovado ? 8 : 4, motivos: aprovado ? [] : [motivo] };
      ruim[a] = (ruim[a] ?? 0) - 1; darNota(r, p, a, d.nota, 'teste');
      appendFileSync(`${p}/vereditos.jsonl`, `${JSON.stringify({ peca: a, sha: sha(readFileSync(`${p}/${a}`)), ...d })}\n`);
      return d;
    },
    conferirClipe: () => [], montar: (_r, _p, saida) => { ordem.push('montar'); writeFileSync(saida, 'filme'); }, conferirContraMestre: () => [],
    julgarFilme: async () => { ordem.push('semelhanca'); return { aprovado: true, nota: 8, motivos: [] }; }, revisarFilme: async () => { ordem.push('revisao'); return []; },
    entregar: () => { ordem.push('entregar'); return ['x.mp4']; }, ...muda,
  };
  return { pasta, ordem, correcoes, correcoesClipe, passos, fim: () => rmSync(pasta, { recursive: true }) };
}

test('do pedido ao filme: barato primeiro, auditoria antes do vídeo, e sem o sim do dono nada é entregue', async () => {
  const m = mundo();
  const x = await fazerCliente(RECEITA, m.pasta, m.passos);
  assert.deepEqual(m.ordem, ['chave-b.png', 'chave-a1.png', 'chave-a2.png', 'auditoria', 'cliente-b.mp4', 'cliente-a1.mp4', 'cliente-a2.mp4', 'montar', 'semelhanca', 'revisao']);
  assert.deepEqual(x.entregues, []);
  m.ordem.length = 0;
  await fazerCliente(RECEITA, m.pasta, m.passos);
  assert.ok(!m.ordem.some((o) => /^(chave|cliente)-|montar/.test(o)), 'rodar de novo não paga outra vez');
  m.fim();
});
test('com a receita provada o filme conferido é entregue sozinho', async () => {
  const m = mundo(), arq = `${m.pasta}/receita.json`;
  writeFileSync(arq, JSON.stringify({ ...base, provada: { texto: shaTexto(base), quem: 'dono', palavras: 'aprovado', quando: 'hoje' } }));
  assert.deepEqual((await fazerCliente(arq, m.pasta, m.passos)).entregues, ['x.mp4']);
  m.fim();
});
test('imagem reprovada é refeita com o motivo no texto', async () => {
  const m = mundo({ 'chave-b.png': 1 });
  await fazerCliente(RECEITA, m.pasta, m.passos);
  assert.equal(m.correcoes[0], ''); assert.match(m.correcoes[1]!, /nose too wide/);
  m.fim();
});
test('insistir tem fim: para e chama uma pessoa, sem pagar o passo seguinte', async () => {
  const m = mundo({ 'cliente-b.mp4': 9 });
  await assert.rejects(fazerCliente(RECEITA, m.pasta, m.passos), /cliente-b\.mp4: reprovado 2 vezes/);
  assert.equal(m.ordem.filter((o) => o === 'cliente-b.mp4').length, TENTATIVAS.clipe);
  assert.ok(!m.ordem.includes('cliente-a1.mp4'));
  m.fim();
});
test('ferida fora do lugar no clipe: a imagem-chave é revista, refeita se for a culpada, e o clipe só tem mais uma tentativa', async () => {
  const visto: Record<string, number> = {}, fazer = (reprova: (a: string, vez: number) => boolean) => {
    const m = mundo({}, {}, 'wounds: cut near the eye'), julgar = m.passos.julgarPeca;
    m.passos.julgarPeca = async (r, p, a) => {
      const vez = visto[a] = (visto[a] ?? 0) + 1;
      if (!reprova(a, vez)) return julgar(r, p, a);
      darNota(r, p, a, 6, 'teste'); const d = { aprovado: false, nota: 6, motivos: ['wounds: cut near the eye'] };
      appendFileSync(`${p}/vereditos.jsonl`, `${JSON.stringify({ peca: a, ...d })}\n`); m.ordem.push(`reprova ${a}`);
      return d;
    };
    return m;
  };
  const m = fazer((a, vez) => (a === 'cliente-a1.mp4' && vez === 1) || (a === 'chave-a1.png' && vez === 2));
  await fazerCliente(RECEITA, m.pasta, m.passos);
  const i = m.ordem.indexOf('reprova cliente-a1.mp4');
  assert.deepEqual(m.ordem.slice(i, i + 5), ['reprova cliente-a1.mp4', 'reprova chave-a1.png', 'chave-a1.png', 'auditoria', 'cliente-a1.mp4']);
  assert.match(m.correcoes.at(-1)!, /cut near the eye/);
  m.fim();
  for (const k of Object.keys(visto)) delete visto[k];
  const n = fazer((a) => a === 'cliente-a1.mp4');
  await assert.rejects(fazerCliente(RECEITA, n.pasta, n.passos), /cliente-a1\.mp4: reprovado 2 vezes/);
  assert.equal(n.ordem.filter((o) => o === 'chave-a1.png').length, 1, 'imagem boa não é refeita');
  n.fim();
});
test('ficha, auditoria, comparação e revisão seguram o filme', async () => {
  for (const [muda, etapa, proibido] of [
    [{ completarFicha: async () => ['falta perfil'] }, /ficha: falta perfil/, 'chave-b.png'],
    [{ auditarPedido: async () => ['[grave] x'] }, /auditoria do pedido/, 'cliente-b.mp4'],
    [{ conferirContraMestre: () => ['voo mudou'] }, /comparação com o modelo/, 'semelhanca'],
    [{ revisarFilme: async () => ['pedra no ar'] }, /filme pronto: pedra no ar/, 'entregar'],
  ] as [Partial<Passos>, RegExp, string][]) {
    const m = mundo({}, muda);
    await assert.rejects(fazerCliente(RECEITA, m.pasta, m.passos), etapa);
    assert.ok(!m.ordem.includes(proibido), proibido);
    m.fim();
  }
});
test('clipe que não encaixa no modelo volta sem pagar o juiz, antes do clipe seguinte', async () => {
  let vez = 0; const julgadas: string[] = [], m = mundo({}, { conferirClipe: (_r, _p, id) => (id === 'b' && vez++ === 0 ? ['scene: keep the framing'] : []) }), julgar = m.passos.julgarPeca;
  m.passos.julgarPeca = async (r, p, a) => { julgadas.push(a); return julgar(r, p, a); };
  await fazerCliente(RECEITA, m.pasta, m.passos);
  assert.deepEqual(m.ordem.filter((o) => o.startsWith('cliente-')), ['cliente-b.mp4', 'cliente-b.mp4', 'cliente-a1.mp4', 'cliente-a2.mp4']);
  assert.equal(julgadas.filter((a) => a === 'cliente-b.mp4').length, 1);
  assert.match(m.correcoesClipe[1]!, /Scene: keep the framing/); assert.doesNotMatch(m.correcoesClipe[1]!, /reference photos/);
  m.fim();
});
test('retomada: clipe antigo que não encaixa e já esgotou as tentativas para o pedido antes de pagar os outros', async () => {
  const m = mundo({ 'cliente-a2.mp4': 1 });
  await fazerCliente(RECEITA, m.pasta, m.passos);
  m.ordem.length = 0; m.passos.conferirClipe = () => ['scene: keep the framing'];
  await assert.rejects(fazerCliente(RECEITA, m.pasta, m.passos), /cliente-a2\.mp4: reprovado 2 vezes/);
  assert.deepEqual(m.ordem, []);
  m.fim();
});
test('clipe reprovado é refeito com o motivo no texto', async () => {
  const m = mundo({ 'cliente-b.mp4': 1 }, {}, 'cape is missing');
  await fazerCliente(RECEITA, m.pasta, m.passos);
  assert.equal(m.correcoesClipe[0], ''); assert.match(m.correcoesClipe[1]!, /cape is missing/); assert.equal(m.correcoesClipe[2], '');
  m.fim();
});
test('o teto do pedido não recomeça: rodar de novo depois de esgotado não gera nem julga nada', async () => {
  const m = mundo({ 'cliente-a1.mp4': 9 }, {}, 'wounds: cut near the eye');
  await assert.rejects(fazerCliente(RECEITA, m.pasta, m.passos), /cliente-a1\.mp4: reprovado 2 vezes/);
  m.ordem.length = 0; let julgadas = 0; const julgar = m.passos.julgarPeca;
  m.passos.julgarPeca = async (r, p, a) => { julgadas++; return julgar(r, p, a); };
  await assert.rejects(fazerCliente(RECEITA, m.pasta, m.passos), /cliente-a1\.mp4: reprovado 2 vezes/);
  assert.equal(julgadas, 0); assert.ok(!m.ordem.some((o) => /^(chave|cliente)-/.test(o)), m.ordem.join());
  m.fim();
});
test('filme já reprovado na semelhança não é julgado de novo', async () => {
  const m = mundo(); let vezes = 0;
  m.passos.julgarFilme = async (_r, p, filme) => {
    vezes++; writeFileSync(`${p}/semelhanca.json`, JSON.stringify({ filmeSha: sha(readFileSync(filme)), quem: 'x', reconheceriaASiMesmo: false, notas: {}, obs: 'outro nariz' }));
    return { aprovado: false, nota: 5, motivos: ['outro nariz'] };
  };
  await assert.rejects(fazerCliente(RECEITA, m.pasta, m.passos), /outro nariz/);
  await assert.rejects(fazerCliente(RECEITA, m.pasta, m.passos), /outro nariz/);
  assert.equal(vezes, 1);
  m.fim();
});

test('imagem-chave feita com texto antigo é refeita e não conta como reprovada', () => {
  const m = mundo(), t = base.trechos.find((x) => x.id === 'b')!;
  const fotos = base.trechos.slice(0, 2).map((_, i) => `${m.pasta}/foto${i}.png`);
  const png = Buffer.alloc(24); png.write('\x89PNG\r\n\x1a\n', 0, 'latin1'); png.write('IHDR', 12, 'latin1'); png.writeUInt32BE(800, 16); png.writeUInt32BE(800, 20);
  for (const f of fotos) writeFileSync(f, png);
  const ficha = { adulto: true, autorizacao: 'sim', fotos, cabelo: 'short dark hair', barba: 'short beard', olhos: 'brown', sinais: 'mole on the right temple', rosto: 'oval' };
  const gravar = (sinais: string) => writeFileSync(`${m.pasta}/ficha.json`, JSON.stringify({ ...ficha, sinais }));
  gravar(ficha.sinais); writeFileSync(`${m.pasta}/chave-b.png`, 'imagem');
  writeFileSync(`${m.pasta}/textos.json`, JSON.stringify({ 'chave-b.png': { sha: sha(Buffer.from('imagem')), texto: sha(textoChave(base, ficha, t)) } }));
  assert.equal(aposentarChave(base, m.pasta, 'b'), false);
  gravar('mole on the left temple');
  assert.equal(aposentarChave(base, m.pasta, 'b'), true);
  assert.ok(readdirSync(m.pasta).includes('chave-b-textoantigo1.png') && !readdirSync(m.pasta).some((x) => x.includes('reprovado')));
  m.fim();
});

test('lado das marcas: a correção do segundo modelo precisa vir inteira e sem negação', () => {
  assert.equal(lerSinais({ certo: false, sinais: 'mole on the right temple' }).sinais, 'mole on the right temple');
  assert.throws(() => lerSinais({ certo: false, sinais: '' }));
  assert.throws(() => lerSinais({ certo: true, sinais: 'no marks' }));
});

test('defeito de imagem achado na auditoria do pedido refaz só aquela imagem; defeito do texto para', async () => {
  let vezes = 0;
  const m = mundo({}, { auditarPedido: async () => (vezes++ ? [] : ['media em chave-a2: falta o risco (ferida some)']) });
  await fazerCliente(RECEITA, m.pasta, m.passos);
  assert.equal(vezes, 2);
  assert.equal(m.ordem.filter((x) => x === 'chave-a2.png').length, 2);
  assert.equal(m.ordem.filter((x) => x === 'chave-b.png').length, 1);
  assert.match(m.correcoes.at(-1)!, /falta o risco/);
  m.fim();
  const sempre = mundo({}, { auditarPedido: async () => ['media em chave-a2: falta o risco (ferida some)'] });
  await assert.rejects(fazerCliente(RECEITA, sempre.pasta, sempre.passos), /reprovado 3 vezes/);
  assert.ok(!sempre.ordem.some((x) => x.startsWith('cliente-')));
  sempre.fim();
  const misto = mundo({}, { auditarPedido: async () => ['media em a2: texto (contradição)', 'media em chave-a2: falta o risco (ferida some)'] });
  await assert.rejects(fazerCliente(RECEITA, misto.pasta, misto.passos), /auditoria do pedido/);
  assert.equal(misto.ordem.filter((x) => x === 'chave-a2.png').length, 1);
  misto.fim();
});
