import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HttpComfy } from '../src/comfy.ts';
import { julgar, lerCaixa, lerSimNao, pedidosDe, peneirar, perguntar, type Item, type Resposta, type Veredito } from '../src/conferencia.ts';
import { ComfySimulado } from './comfy-simulado.ts';

const r = (criterio: Resposta['criterio'], textos: string[]): Resposta[] => textos.map((texto, quadro) => ({ criterio, quadro, texto }));

test('no objeto, uma resposta ruim isolada não reprova; duas seguidas reprovam', () => {
  assert.equal(julgar(r('objeto', ['yes', 'no', 'yes', 'no'])).aprovado, true);
  assert.deepEqual(julgar(r('objeto', ['yes', 'No.', 'no', 'yes'])).defeitos, ['objeto']);
});

test('legenda reprova com uma resposta; rosto e boca não entram no veredito', () => {
  assert.deepEqual(julgar(r('legenda', ['no', 'Yes.', 'no'])).defeitos, ['legenda']);
  const v = julgar([...r('maos', ['no']), ...r('boca', ['yes', 'yes']), ...r('rosto', ['yes'])]);
  assert.deepEqual([v.aprovado, v.defeitos, v.precisaOutroRevisor], [true, [], ['rosto', 'boca']]);
});

test('resposta ilegível ou lista vazia nunca aprova', () => {
  assert.equal(julgar(r('maos', ['no', 'talvez'])).aprovado, false);
  assert.equal(julgar([]).aprovado, false);
});

test('lê sim/não e a caixa do rosto', () => {
  assert.equal(lerSimNao(' **No**'), 'no');
  assert.equal(lerSimNao('Nothing'), null);
  assert.deepEqual(lerCaixa('```json\n[{"bbox_2d": [217, 177, 747, 547]}]'), [217, 177, 747, 547]);
  assert.equal(lerCaixa('[500, 10, 100, 20]'), null);
});

test('perguntar monta um fluxo só e devolve o texto de cada pergunta', async () => {
  const sim = await new ComfySimulado().iniciar();
  let cargas = 0;
  sim.saidas = (w) => {
    cargas = Object.values<any>(w).filter((n) => n.class_type === 'LoadImage').length;
    return Object.fromEntries(Object.entries<any>(w).filter(([, n]) => n.class_type === 'PreviewAny')
      .map(([id]) => [id, { text: [id === 'r_rosto_1' ? 'yes' : 'no'] }]));
  };
  const itens: Item[] = [
    { id: 'rosto_1', criterio: 'rosto', quadro: 1, imagens: ['ref.png', 'a.png'] },
    { id: 'boca_1', criterio: 'boca', quadro: 1, imagens: ['a.png'] },
  ];
  try {
    const t = await perguntar(new HttpComfy(sim.url), pedidosDe(itens), { pollMs: 20 });
    assert.deepEqual([t.get('rosto_1'), t.get('boca_1'), cargas], ['yes', 'no', 2]);
  } finally { await sim.parar(); }
});

test('perguntar interrompe o ComfyUI se precisar ceder o PC', async () => {
  const sim = await new ComfySimulado().iniciar();
  sim.duracaoMs = 5000;
  try {
    await assert.rejects(perguntar(new HttpComfy(sim.url), [{ id: 'x', prompt: 'p', imagens: ['a.png'], maximo: 2 }],
      { pollMs: 20, acompanhar: async () => { throw new Error('cedeu o PC'); } }), /cedeu o PC/);
    assert.equal(sim.interrupts, 1);
  } finally { await sim.parar(); }
});

test('peneira para na primeira aprovada e manda à revisão humana depois de 3', async () => {
  const veredito = (aprovado: boolean) => ({ aprovado }) as Veredito;
  const geradas: number[] = [];
  const gerar = async (seed: number) => (geradas.push(seed), seed);
  const ok = await peneirar([1, 2, 3], gerar, async (s) => veredito(s === 2));
  assert.equal(ok.situacao, 'aprovada');
  assert.deepEqual(geradas, [1, 2]);
  geradas.length = 0;
  const ruim = await peneirar([1, 2, 3, 4], gerar, async () => veredito(false));
  assert.equal(ruim.situacao, 'revisao_humana');
  assert.deepEqual(geradas, [1, 2, 3]);
});
