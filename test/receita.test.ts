import assert from 'node:assert/strict';
import test from 'node:test';
import { comparar, conferirFicha, conferirReceita, engasgos, escolherQuadros, problemasSemelhanca, rostoDoTrecho, saltosNovos, textoTroca, type Ficha, type Receita } from '../src/receita.ts';
import { custoPessoa, entregar, lerReceita, pedidoTroca } from '../scripts/receita.ts';
import { MODELOS } from '../scripts/video-pago.ts';

const r = lerReceita('projetos/heroi-modelo/receita.json');
const mini: Receita = { ...r, quadros: 240, trechos: [{ id: 'a', de: 0, ate: 120, entra: 0, sai: 6, oQue: '', mantem: 'x', chave: { quadro: 60, vista: 'x' } }] };
// Um ponto claro que anda: cada quadro difere do vizinho, como numa cena com movimento
const cena = (n: number, em = (k: number) => k, base = 0) => Array.from({ length: n }, (_, k) => Array.from({ length: 60 }, (_, i) => base + 120 * Math.exp(-(((i - (em(k) % 60)) / 6) ** 2))));

test('a receita do herói fecha com o filme aprovado e com o preço do serviço', () => {
  assert.equal(r.quadros, 809);
  assert.equal(custoPessoa(r).toFixed(2), '4.70');
  assert.throws(() => conferirReceita({ ...r, trechos: [{ ...r.trechos[0]!, ate: 130 }] }), /segundos inteiros/);
  assert.throws(() => conferirReceita({ ...r, trechos: [r.trechos[0]!, { ...r.trechos[1]!, de: 90, ate: 450 }] }), /por cima/);
});
test('ficha incompleta não chega ao serviço, e o texto leva os traços da pessoa', () => {
  const f: Ficha = { adulto: true, autorizacao: 'a1', fotos: ['f', 'p'], cabelo: 'short red hair', barba: 'clean-shaven', olhos: 'light green', sinais: 'freckles on the nose' };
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
test('troca de pessoa: cobra entrada e saída, e manda o vídeo, o rosto e a duração', () => {
  const c = MODELOS.kling4trocaRef!.corpo({ img: 'i', prompt: 't', seg: 5, audio: false, guia: 'v', rosto: ['f', 'p'] }) as Record<string, any>;
  assert.equal(c.video_url, 'v'); assert.equal(c.duration, 5); assert.equal(c.keep_audio, false); assert.equal(c.elements[0].frontal_image_url, 'f'); assert.deepEqual(c.image_urls, ['i']);
});
test('cada trecho leva a imagem-chave da pessoa, e o auditor vê tudo que vai ao serviço', () => {
  const f: Ficha = { adulto: true, autorizacao: 'a1', fotos: ['frente', 'perfil'], cabelo: 'c', barba: 'b', olhos: 'green', sinais: 's' }, a2 = r.trechos.find((t) => t.id === 'a2')!;
  assert.deepEqual(rostoDoTrecho(a2, f, 'p'), ['p/chave-a2.png', 'p/chave-a1.png', 'perfil', 'frente']);
  assert.ok(r.trechos.every((t) => rostoDoTrecho(t, f, 'p').length <= MODELOS[r.servico]!.maxRosto!));
  const p = pedidoTroca(r, f, 'p', () => 'x');
  for (const x of p.planos) for (const id of x.rosto!) assert.ok(p.quadros.some((q) => q.id === id), id);
  assert.throws(() => conferirReceita({ ...r, trechos: [{ ...r.trechos[0]!, chave: { quadro: 500, vista: 'x' } }] }), /imagem-chave/);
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
