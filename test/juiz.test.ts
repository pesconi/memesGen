import assert from 'node:assert/strict';
import test from 'node:test';
import { fazerLaudo } from '../src/auditor.ts';
import { correcaoChave, decidir, decidirRoupa, extrairJson, juntar, lerOpinioes, lerParecer, lerRoupa, maioria, perguntaSemelhanca, podeTentar, problemasFicha, soLimite, TRACOS, type FichaVista, type Parecer } from '../src/juiz.ts';
import { aceitosNaReceita, mesmoQuadro, provaValida, shaTexto, type Receita } from '../src/receita.ts';
import { alvosFilme, alvosHerdados, type PedidoFilme } from '../src/revisao-filme.ts';
import { entregar, lerReceita } from '../scripts/receita.ts';

const parecer = (x: Partial<Parecer> = {}): Parecer => ({ tracos: Object.fromEntries(TRACOS.map((t) => [t, 'same'])) as Parecer['tracos'], diferencas: [], defeitos: [], semelhanca: 8, ...x });
const r = lerReceita('projetos/heroi-modelo/receita.json');
const provar = (x: Receita): Receita => ({ ...x, provada: { texto: shaTexto(x), quem: 'dono', palavras: 'Nota 10', quando: '2026-12-22' } });

test('o juiz: uma opinião ruim basta para reprovar, e reprovado nunca passa de 6', () => {
  assert.deepEqual(decidir([parecer(), parecer({ semelhanca: 9 })]), { aprovado: true, nota: 8, motivos: [] });
  assert.equal(decidir([parecer(), parecer({ semelhanca: 4, diferencas: ['nariz'] })]).aprovado, false);
  const d = decidir([parecer({ semelhanca: 9, defeitos: [{ onde: 'q1', que: 'vesgo', grave: true }] })]);
  assert.equal(d.aprovado, false); assert.equal(d.nota, 6);
  assert.throws(() => decidir([]), /sem parecer/);
});
test('ferida que anda só reprova quando todos veem; no lugar errado, basta um', () => {
  const f = (mudaDeLugar: boolean, lugarErrado = false) => parecer({ feridas: { mudaDeLugar, lugarErrado, porque: 'x' } });
  assert.equal(decidir([f(true), f(false)]).aprovado, true);
  assert.equal(decidir([f(true), f(true)]).aprovado, false);
  assert.equal(decidir([f(false), f(false, true)]).aprovado, false);
});
test('resposta torta do serviço nunca vira aprovação', () => {
  assert.throws(() => lerParecer({}), /tracos/);
  assert.throws(() => lerParecer(parecer({ semelhanca: 11 })), /0 a 10/);
  assert.throws(() => lerParecer(parecer(), true), /feridas/);
  assert.throws(() => extrairJson('sem nada'));
  assert.throws(() => lerOpinioes({ opinioes: [{ id: 'a', real: true, herdado: false, motivo: 'm' }] }, ['a', 'b']), /"b"/);
});
test('um trecho reprovado reprova o filme, e as tentativas têm fim', () => {
  assert.equal(juntar([decidir([parecer()]), decidir([parecer({ semelhanca: 3 })])]).aprovado, false);
  assert.deepEqual([0, 1, 2].map((n) => podeTentar(n, 2)), [true, true, false]);
  assert.equal(correcaoChave([]), '');
});
test('a ficha para quando as fotos não servem ou a idade é duvidosa', () => {
  const f: FichaVista = { mesmaPessoa: true, nitidas: true, primeiraDeFrente: true, perfil: 2, adultoClaro: true, porque: '', cabelo: '', barba: '', olhos: '', sinais: '', rosto: '' };
  assert.deepEqual(problemasFicha(f), []);
  assert.equal(problemasFicha({ ...f, adultoClaro: false, mesmaPessoa: false }).length, 2);
});
test('o sim do dono vale só para o texto que ele aprovou', () => {
  assert.equal(provaValida(r), null);
  const p = provar(r);
  assert.ok(provaValida(p));
  assert.equal(provaValida({ ...p, prompt: `${p.prompt} x` }), null);
  assert.throws(() => entregar({ ...p, prompt: 'outro' }, 'x.mp4', 'l.json', 'p'), /não provada/);
});
test('receita provada aceita só o roteiro fixo dos trechos; imagem e leitura do cliente continuam segurando', () => {
  const a = (porta: string, alvo: string) => ({ id: `${porta}/${alvo}/acao`, porta, alvo });
  const todos = [a('roteiro', 'a2'), a('roteiro', 'chave-a2'), a('storyboard', 'a2'), a('leitura', 'b')];
  assert.deepEqual(aceitosNaReceita(r, todos), []);
  const b = aceitosNaReceita(provar(r), todos);
  assert.deepEqual(b.map((x) => x.achado), ['roteiro/a2/acao']);
  assert.match(b[0]!.motivo, /Nota 10/);
});
test('o auditor automático não solta achado grave', () => {
  const pedido = { pedido: 'T', historia: 'h', comum: 'c', pessoas: {}, alturaVideo: 1280, quadros: [], planos: [{ id: 'A', segundos: 3, acao: 'a', movimento: '', quadros: [], saida: 'f' }] };
  const respostas = [{ parte: 'roteiro', descricoes: [{ alvo: 'A', texto: 'visto' }], achados: [{ alvo: 'A', porta: 'roteiro', categoria: 'acao', vejo: 'v', problema: 'p', gravidade: 'grave', conserto: { tipo: 'texto', como: 'c' } }] }, { parte: 'quadros', descricoes: [], achados: [] }, { parte: 'movimento', descricoes: [], achados: [] }];
  const laudo = (quem?: string) => fazerLaudo({ pedido, imagens: {}, respostas, medidas: [], licoes: [], agora: 'hoje', baixas: quem ? [{ achado: 'roteiro/A/acao', quem, motivo: 'm' }] : [] } as unknown as Parameters<typeof fazerLaudo>[0]);
  assert.equal(laudo().liberado, false);
  assert.throws(() => laudo('auditor'), /grave/);
  assert.equal(laudo('dono').liberado, true);
});
test('só o que é idêntico ao filme aprovado fica fora do julgamento', () => {
  const q = Array.from({ length: 64 }, (_, i) => i);
  assert.equal(mesmoQuadro(q, q, 8), true);
  assert.equal(mesmoQuadro(q, q.map((v) => v + 20), 8), false);
  const p = { fps: 1, planos: [{ id: '1', de: 0, ate: 4 }, { id: '2', de: 4, ate: 8 }, { id: '3', de: 8, ate: 12 }] } as unknown as PedidoFilme;
  const iguais = Array.from({ length: 12 }, (_, i) => i >= 4);
  const h = alvosHerdados(p, iguais);
  assert.ok(h.includes('2') && h.includes('3') && h.includes('2|3') && !h.includes('1') && !h.includes('1|2'), h.join());
  assert.ok(!alvosFilme({ ...p, herdados: h }).includes('3'));
});
test('com imagem já aprovada, o lugar da ferida é comparado com ela e a semelhança não', () => {
  assert.match(perguntaSemelhanca(2, 1, '', 'one cut', true), /last image is an already approved[\s\S]*nearer the eye/);
  assert.doesNotMatch(perguntaSemelhanca(2, 1, '', 'one cut'), /approved/);
});

test('de perfil, o lugar da ferida é de um parecer só; o rosto continua valendo pelos dois', () => {
  const f = (lugarErrado: boolean, semelhanca = 8) => parecer({ semelhanca, feridas: { mudaDeLugar: false, lugarErrado, porque: 'corte' } });
  assert.equal(decidir([f(true), f(false)]).aprovado, false);
  assert.equal(decidir([f(true), f(false)], 1).aprovado, true);
  assert.equal(decidir([f(false), f(true)], 1).aprovado, false);
  assert.equal(decidir([f(false, 5), f(false)], 1).aprovado, false);
  const d = (lugarFerida: boolean) => ({ ...f(true), defeitos: [{ onde: 'q1', que: 'corte à frente', grave: true, lugarFerida }] });
  assert.equal(decidir([d(true), f(false)], 1).aprovado, true, 'o lugar repetido como defeito não reprova');
  assert.equal(decidir([d(false), f(false)], 1).aprovado, false, 'outro defeito grave reprova');
  assert.equal(decidir([f(false), d(true)], 1).aprovado, false, 'o juiz do lugar continua valendo');
  assert.equal(decidir([d(true), f(false)]).aprovado, false, 'de frente valem os dois');
});

test('roupa diferente do modelo reprova o clipe, mesmo com o rosto certo', () => {
  const x = (grave: boolean) => lerRoupa({ diferencas: [{ par: 2, que: 'capa aberta', grave }] }, 3);
  assert.equal(decidirRoupa(x(false)).aprovado, true);
  const d = juntar([decidir([parecer()]), decidirRoupa(x(true))]);
  assert.equal(d.aprovado, false); assert.equal(d.nota, 6); assert.match(d.motivos[0]!, /pair 2: capa aberta/);
  assert.throws(() => lerRoupa({ diferencas: [{ par: 4, que: 'x', grave: true }] }, 3), /par de 1 a 3/);
  assert.ok(r.trechos.find((t) => t.id === 'a2')!.roupa!.some((q) => q < 235), 'as costas também são olhadas');
});
test('nota na linha de corte sem defeito pede desempate; defeito visto ou nota baixa, não', () => {
  const d = (aprovado: boolean, nota: number, ...motivos: string[]) => ({ aprovado, nota, motivos });
  assert.ok(soLimite(d(false, 6, 'likeness 6: chin')));
  assert.ok(!soLimite(d(false, 6, 'likeness 6: chin', 'wounds: moved')));
  assert.ok(!soLimite(d(false, 5, 'likeness 5: chin'))); assert.ok(!soLimite(d(true, 7)));
  const nao = d(false, 6, 'likeness 6: chin'), sim = d(true, 7);
  assert.deepEqual(maioria([nao, sim, d(true, 8)]), sim);
  assert.deepEqual(maioria([nao, sim, nao]), d(false, 6, 'likeness 6: chin', 'likeness 6: chin'));
  assert.equal(maioria([nao, sim]).aprovado, false, 'empate reprova');
});
