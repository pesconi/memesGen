import assert from 'node:assert/strict';
import test from 'node:test';
import { acharCortes, avisoMeta, cenaReenquadrada, comparar, conferirFicha, conferirReceita, engasgos, escolherQuadros, exigirLimite, exigirVez, pedidosChave, problemasSemelhanca, refsChave, rostoDoTrecho, saltosNovos, SemVerba, situacao, textoChave, textoTroca, type Ficha, type Receita } from '../src/receita.ts';
import { custoCliente, custoPessoa, entregar, lerReceita, pedidoTroca } from '../scripts/receita.ts';
import { MODELOS } from '../scripts/video-pago.ts';

const r = lerReceita('projetos/heroi-modelo/receita.json');
const mini: Receita = { ...r, quadros: 240, trechos: [{ id: 'a', de: 0, ate: 120, entra: 0, sai: 6, oQue: '', mantem: 'x', chave: { quadro: 60, vista: 'x', lado: 'frente' } }], chaves: { ...r.chaves, ordem: ['a'] } };
// Um ponto claro que anda: cada quadro difere do vizinho, como numa cena com movimento
const cena = (n: number, em = (k: number) => k, base = 0) => Array.from({ length: n }, (_, k) => Array.from({ length: 60 }, (_, i) => base + 120 * Math.exp(-(((i - (em(k) % 60)) / 6) ** 2))));

test('a receita do herói fecha com o filme aprovado e com o preço do serviço', () => {
  assert.equal(r.quadros, 809);
  assert.equal(custoPessoa(r).toFixed(2), '4.70');
  assert.throws(() => conferirReceita({ ...r, trechos: [{ ...r.trechos[0]!, ate: 130 }] }), /segundos inteiros/);
  assert.throws(() => conferirReceita({ ...r, trechos: [r.trechos[0]!, { ...r.trechos[1]!, de: 90, ate: 450 }] }), /por cima/);
});
test('receita com encaixe ou janela do clarão fora do lugar não roda', () => {
  const com = (id: string, m: object) => ({ ...r, trechos: r.trechos.map((t) => (t.id === id ? { ...t, ...m } : t)) }) as Receita, e = r.trechos.find((t) => t.id === 'b')!.encaixe!;
  conferirReceita(r);
  for (const m of [{ pula: [666] }, { pula: [670, 666] }, { quadro: 566 }, { referencia: 600 }, { suave: 300 }]) assert.throws(() => conferirReceita(com('b', { encaixe: { ...e, ...m } })), JSON.stringify(m));
  for (const brilho of [[190, 193], [50, 80], [450, 470]]) assert.throws(() => conferirReceita(com('a2', { brilho })), String(brilho));
});
test('ficha incompleta não chega ao serviço, e o texto leva os traços da pessoa', () => {
  const f: Ficha = { adulto: true, autorizacao: 'a1', fotos: ['f', 'p'], cabelo: 'short red hair', barba: 'clean-shaven', olhos: 'light green', sinais: 'freckles on the nose', rosto: 'round face' };
  conferirFicha(f, () => 800);
  assert.throws(() => conferirFicha({ ...f, adulto: false }, () => 800), /adulto/);
  assert.throws(() => conferirFicha({ ...f, olhos: '' }, () => 800), /olhos/);
  assert.throws(() => conferirFicha({ ...f, olhos: 'very dark brown, almost black' }, () => 800), /íris/);
  assert.throws(() => conferirFicha({ ...f, fotos: ['f'] }, () => 800), /fotos/);
  assert.throws(() => conferirFicha({ ...f, sinais: 'no glasses' }, () => 800), /negação/);
  assert.throws(() => conferirFicha(f, () => 200), /300 px/);
  const t = textoTroca(r, f, r.trechos[0]!);
  assert.ok(t.includes('light green') && !/[{}]/.test(t));
});
test('igual ao mestre passa; cena trocada, fixo mexido, ritmo e tamanho errados são barrados', () => {
  const m = cena(240);
  assert.deepEqual(comparar(m, m, mini, 60).flatMap((j) => j.problemas), []);
  const outro = m.map((q, k) => (k >= 150 ? q.map((v) => v + 10) : q));
  assert.ok(comparar(m, outro, mini, 60).some((j) => !j.trocado && j.problemas.length));
  const estranho = m.map((q, k) => (k < 120 ? q.map((v) => 200 - v) : q));
  assert.ok(comparar(m, estranho, mini, 60).some((j) => j.trocado && j.problemas.includes('a cena não é a do modelo')));
  const parado = m.map((q, k) => (k >= 48 && k < 72 ? m[48]! : q));
  assert.ok(comparar(m, parado, mini, 60).some((j) => j.de === 48 && j.problemas.some((p) => p.includes('travado'))));
  assert.throws(() => comparar(m, m.slice(1), mini, 60), /quadros/);
});
test('mudança brusca que o mestre não tem é apontada no quadro certo', () => {
  const m = cena(240);
  assert.deepEqual(saltosNovos(m, m, 60), []);
  assert.deepEqual(saltosNovos(m, m.map((q, k) => (k >= 60 ? q.map((v, i) => (i < 10 ? v + 60 : v)) : q)), 60), [60]);
});
// Um cenário com manchas grandes, visto com aproximação e deslocamento; outra semente é outro lugar
const lugar = (semente: number, s = 1, dx = 0, dy = 0) => Array.from({ length: 90 * 160 }, (_, i) => {
  const x = ((i % 90) - 45) * s + 45 + dx, y = (Math.floor(i / 90) - 80) * s + 80 + dy;
  return 128 + 50 * Math.sin(x / (5 + semente) + semente * 2) + 50 * Math.cos(y / (7 - semente) + (x * semente) / 40);
});
test('mesmo cenário filmado mais de perto passa; outro lugar continua barrado', () => {
  const m = lugar(1), perto = lugar(1, 1 / 1.2, 3, 5);
  assert.ok(cenaReenquadrada(m, [perto], 90) < r.limites.troca);
  assert.ok(cenaReenquadrada(m, [lugar(3)], 90) > r.limites.troca);
  const curta: Receita = { ...mini, quadros: 24, trechos: [{ ...mini.trechos[0]!, ate: 24 }] }, filme = (q: number[]) => Array.from({ length: 24 }, () => q);
  const cenaErrada = (q: number[]) => comparar(filme(m), filme(q), curta, 90).some((j) => j.problemas.includes('a cena não é a do modelo'));
  assert.equal(cenaErrada(perto), false); assert.equal(cenaErrada(lugar(3)), true);
});
test('capa que entra pela borda em dois quadros passa; no meio, num quadro só ou piscando, é apontado', () => {
  const m = Array.from({ length: 80 }, () => Array.from({ length: 90 * 160 }, () => 100));
  const com = (coluna: number, quanto: (k: number) => number) => m.map((q, k) => q.map((v, i) => (Math.floor((i % 90) / 15) === coluna && i >= 90 * 80 && i < 90 * 96 ? v + 50 * quanto(k) : v)));
  const entra = (k: number) => Math.min(2, Math.max(0, k - 39)), deUmaVez = (k: number) => Number(k >= 40), pisca = (k: number) => Number(k === 40);
  assert.deepEqual(saltosNovos(m, com(0, entra), 90), []);
  assert.deepEqual(saltosNovos(m, com(2, entra), 90), [40, 41]);
  assert.deepEqual(saltosNovos(m, com(0, deUmaVez), 90), [40]);
  assert.deepEqual(saltosNovos(m, com(0, pisca), 90), [40, 41]);
});
test('troca de pessoa: cobra entrada e saída, e manda o vídeo, o rosto e a duração', () => {
  const c = MODELOS.kling4trocaRef!.corpo({ img: 'i', prompt: 't', seg: 5, audio: false, guia: 'v', rosto: ['f', 'p'] }) as Record<string, any>;
  assert.equal(c.video_url, 'v'); assert.equal(c.duration, 5); assert.equal(c.keep_audio, false); assert.equal(c.elements[0].frontal_image_url, 'f'); assert.deepEqual(c.image_urls, ['i']);
});
test('cada trecho leva a imagem-chave da pessoa, e o auditor vê tudo que vai ao serviço', () => {
  const f: Ficha = { adulto: true, autorizacao: 'a1', fotos: ['frente', 'perfil'], cabelo: 'c', barba: 'b', olhos: 'green', sinais: 's', rosto: 'r' }, a2 = r.trechos.find((t) => t.id === 'a2')!;
  assert.deepEqual(rostoDoTrecho(a2, f, 'p'), ['p/chave-a2.png', 'p/chave-a1.png', 'perfil', 'frente']);
  assert.ok(r.trechos.every((t) => rostoDoTrecho(t, f, 'p').length <= MODELOS[r.servico]!.maxRosto!));
  const p = pedidoTroca(r, f, 'p', () => 'x');
  for (const x of p.planos) for (const id of x.rosto!) assert.ok(p.quadros.some((q) => q.id === id), id);
  assert.throws(() => conferirReceita({ ...r, trechos: [{ ...r.trechos[0]!, chave: { quadro: 500, vista: 'x', lado: 'frente' } }] }), /imagem-chave/);
});
test('filme com outra pessoa, sem nota ou medido em outro arquivo não passa', () => {
  const s = { filmeSha: 'h', quem: 'revisor', reconheceriaASiMesmo: true, notas: Object.fromEntries(r.trechos.map((t) => [t.id, 7])) };
  assert.deepEqual(problemasSemelhanca(r, s, 'h'), []);
  assert.equal(problemasSemelhanca(r, s, 'outro').length, 1);
  assert.equal(problemasSemelhanca(r, { ...s, reconheceriaASiMesmo: false }, 'h').length, 1);
  assert.equal(problemasSemelhanca(r, { ...s, notas: { ...s.notas, a1: 6 } }, 'h').length, 1);
  assert.equal(problemasSemelhanca(r, { ...s, notas: {} }, 'h').length, r.trechos.length);
});
test('quadro repetido no giro é apontado; movimento contínuo não', () => {
  const m = cena(80);
  assert.deepEqual(engasgos(m), []);
  assert.equal(engasgos(m.map((_, k) => m[k % 4 === 3 ? k - 1 : k]!)).length, 19); // o último quadro não tem vizinho dos dois lados
});
test('receita não provada não entrega nada a cliente', () => {
  assert.throws(() => entregar({ ...r, provada: false }, 'x.mp4', 'l.json', 'p'), /não provada/);
});
test('clipe atrasado no arranque alcança o mestre pulando quadros, sem repetir', () => {
  const m = cena(40), atrasado = cena(44, (k) => (k < 10 ? k : k - 2)), t = { ...mini.trechos[0]!, de: 0, ate: 40, usa: 30, acerto: 10 };
  const q = escolherQuadros(t, m, atrasado);
  assert.deepEqual(q.slice(0, 10), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal(q[15], 17); assert.equal(q.length, 30);
  assert.ok(q.every((v, i) => !i || v > q[i - 1]!));
});
test('a primeira tentativa de um cliente fica perto da meta', () => {
  assert.equal(r.tetoCliente, 5);
  // A meta é "perto de 5": os dois pedidos do machucado (0,18) evitam refazer um clipe de 0,94
  assert.ok(custoCliente(r) <= r.tetoCliente * 1.05, String(custoCliente(r)));
  assert.throws(() => conferirReceita({ ...r, chaves: { ...r.chaves, ordem: ['b', 'a1'] } }));
});
test('só paga o próximo depois da nota, e passar da meta avisa sem parar', () => {
  const notas = [{ arquivo: 'c', sha: '1', quem: 'x', nota: 8 }, { arquivo: 'd', sha: '1', quem: 'x', nota: 5 }];
  assert.deepEqual([situacao(notas, 'c', '1'), situacao(notas, 'd', '1'), situacao(notas, 'c', '2'), situacao(notas, 'z', undefined)], ['aprovado', 'reprovado', 'sem nota', 'falta']);
  const de = (a: string) => situacao(notas, a, a === 'novo' ? undefined : '1');
  exigirVez('novo', ['c'], de); exigirVez('d', ['c'], de); // reprovado pode ser refeito
  assert.throws(() => exigirVez('novo', ['c', 'd'], de), /d está reprovado/);
  assert.throws(() => exigirVez('c', [], de), /já está aprovado/);
  assert.equal(avisoMeta(0.3, 0.94, 3.76, 5), null);
  assert.match(avisoMeta(0.4, 0.94, 3.76, 5)!, /5\.10 US\$, acima da meta/);
});
test('teto do pedido: barra a peça que não cabe com a reserva das conferências', () => {
  exigirLimite(50, 3);
  exigirLimite(8.18, 2.82, 12);
  assert.throws(() => exigirLimite(8.19, 2.82, 12), SemVerba);
  assert.throws(() => exigirLimite(0, 1, 0), /valor em US\$/);
});
test('imagem-chave: a foto do mesmo lado manda, e a primeira aprovada guia as outras', () => {
  const f: Ficha = { adulto: true, autorizacao: 'a1', fotos: ['frente', 'perfil'], cabelo: 'c', barba: 'b', olhos: 'green', sinais: 's', rosto: 'wide jaw' };
  const de = (id: string) => r.trechos.find((t) => t.id === id)!;
  assert.deepEqual(refsChave(r, de('a1'), f, 'p'), ['p/base-a1.png', 'perfil', 'frente', 'p/chave-b.png']);
  assert.deepEqual(refsChave(r, de('b'), f, 'p'), ['p/base-b.png', 'frente', 'perfil']);
  for (const t of r.trechos) { const x = textoChave(r, f, t); assert.ok(x.includes('wide jaw') && !/[{}]/.test(x)); }
});
test('corte que veio atrasado no clipe volta ao quadro do mestre', () => {
  const m = [...cena(20), ...cena(40, (k) => k + 25, 80)], clipe = [...cena(22), ...cena(40, (k) => k + 25, 80)];
  const t = { ...mini.trechos[0]!, de: 0, ate: 60, usa: 50, cortes: [20] };
  assert.deepEqual(acharCortes(t, clipe), [22]);
  assert.deepEqual(escolherQuadros(t, m, clipe), Array.from({ length: 50 }, (_, k) => (k < 20 ? k : k + 2)));
  // Filme do dono: o corte veio 11 quadros depois e o plano seguinte começa nele
  assert.deepEqual(acharCortes(t, [...cena(31), ...cena(40, (k) => k + 25, 80)]), [31]);
  assert.throws(() => acharCortes(t, cena(62)), /não tem o corte/);
});
test('disparo atrasado com pouca sobra usa a melhor sequência inteira', () => {
  const m = cena(30), clipe = cena(31, (k) => (k < 20 ? k : k - 1)), t = { ...mini.trechos[0]!, de: 0, ate: 30, usa: 30, acerto: 10 };
  const q = escolherQuadros(t, m, clipe);
  assert.equal(q.length, 30); assert.equal(q.at(-1), 30);
});
test('imagem de lado: o machucado é apagado e refeito em pedidos à parte; de frente sai em um só', () => {
  const ficha: Ficha = { adulto: true, autorizacao: 'a1', fotos: ['frente', 'perfil'], cabelo: 'c', barba: 'b', olhos: 'green', sinais: 's', rosto: 'r' };
  const de = (id: string, c = '') => pedidosChave(r, r.trechos.find((t) => t.id === id)!, ficha, 'p', c);
  assert.equal(de('b').length, 1); assert.equal(de('a2').length, 1);
  const p = de('a1', ' wounds: cut too far forward');
  assert.deepEqual(p.map((x) => x.saida), ['p/passo-a1-rosto.png', 'p/passo-a1-limpa.png', 'p/chave-a1.png']);
  assert.deepEqual(p[2]!.refs, ['p/passo-a1-limpa.png', 'p/chave-b.png']);
  assert.match(p[2]!.prompt, /too far forward/); assert.doesNotMatch(p[1]!.prompt, /too far forward/);
});
