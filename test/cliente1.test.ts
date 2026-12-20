import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { conferirPedido, exigirAuditoria, PARTES, PORTAS, sha, shaPedido } from '../src/auditor.ts';
import { lerLicoes, shaLicoes } from '../src/licoes.ts';
import { conferir, custo, lerPlano as ler, LIMITE_DONO, pedidoAuditor, refsDo, segundo, textoDoQuadro } from '../scripts/cliente1.ts';
import { envios, ORDEM, producao } from '../scripts/filme-cliente1.ts';
import { passos, quadrosDoCorte, RITMO } from '../scripts/previa-cliente1.ts';
import { custoEstimado, MODELOS } from '../scripts/video-pago.ts';

const texto = (id: string) => { const p = ler(); return textoDoQuadro(p, p.quadros.find((x) => x.id === id)!); };

test('cliente 1: o plano passa na conferência e, com o já gasto, cabe no limite do dono', () => {
  const p = ler();
  assert.deepEqual(conferir(p), []);
  assert.ok(3.09 + custo(p, 'kling4_1080p').total < LIMITE_DONO);
});

test('cliente 1: recusa corte curto demais, sem ligação, fora da batida, repetido e filme sem pausa', () => {
  const p = ler();
  const c = p.cortes;
  c[0]!.liga = '';
  c[3]!.ate = 8; // rosto de 1 batida antes do grave
  c[16]!.de = 33.5;
  c[24]!.tamanho = 'geral';
  c[25]!.tamanho = 'geral';
  c[25]!.trecho = 0.5;
  p.clipes.find((x) => x.id === 'S')!.noPC = false;
  const erros = conferir(p).join('\n');
  assert.match(erros, /corte 1 \(O\): corte sem ligação/);
  assert.match(erros, /corte 4 \(P1\): 0\.46 s, curto demais/);
  assert.match(erros, /corte 5 \(P3-parede\): buraco de tempo/);
  assert.match(erros, /corte 17 \(E\): fora da batida/);
  assert.match(erros, /corte 26 \(D6\): mesmo clipe e mesmo tamanho/);
  assert.match(erros, /D6: o mesmo instante aparece duas vezes/);
  assert.match(erros, /falta a pausa antes do grave/);
});

test('cliente 1: um herói aparece no primeiro segundo, sem quadro novo', () => {
  const p = ler();
  assert.equal(p.quadros.length, 21);
  p.cortes.shift();
  assert.match(conferir(p).join('\n'), /ninguém aparece no primeiro segundo/);
});

test('cliente 1: segura antes do grave e explode depois; cada um dos seis dança sozinho, com vídeo-guia', () => {
  const p = ler();
  assert.ok(Math.abs(segundo(p, p.batidaDoGrave) - 14.77) < 0.01);
  assert.equal(p.clipes.filter((x) => x.danca).length, 6);
  assert.ok(p.clipes.filter((x) => x.danca).every((x) => x.guiaDe && x.guiaDe.segundos === x.segundosPagos));
  delete p.clipes.find((x) => x.id === 'D3')!.guia;
  p.clipes.find((x) => x.id === 'D5')!.danca = false;
  const erros = conferir(p).join('\n');
  assert.match(erros, /D3: dança sem vídeo-guia/);
  assert.match(erros, /P5: sem dança própria/);
});

test('cliente 1: o clipe pronto enche o corte inteiro, sem voltar no tempo', () => {
  const p = ler();
  for (const [id, cortes] of Object.entries(RITMO)) for (const [de, trechos] of Object.entries(cortes)) {
    const c = p.cortes.find((x) => x.fonte === id && x.de === Number(de));
    assert.ok(c, `${id}: nenhum corte na batida ${de}`);
    const n = quadrosDoCorte(p, c), q = passos(trechos, n);
    assert.equal(q.length, n);
    assert.ok(q.every((x, i) => x >= 0 && (!i || x > q[i - 1]!)));
  }
});

test('cliente 1: cada um dos seis tem o seu quadro de parede, com luz do emblema e câmera baixa', () => {
  const p = ler();
  for (const n of Object.keys(p.pessoas)) {
    const t = texto(`${n}-parede`);
    assert.match(t, /Camera at chest height looking slightly up/);
    assert.match(t, /own chest emblem, which glows/);
    assert.match(t, /mouth|lips/);
  }
  p.quadros = p.quadros.filter((x) => x.id !== 'P6-parede');
  assert.match(conferir(p).join('\n'), /P6: sem quadro de parede/);
});

test('cliente 1: pés na frente da mureta, mãos contadas, e só a pose final fica parada', () => {
  for (const id of ['E1', 'Je', 'Jd', 'D3']) assert.match(texto(id), /in FRONT of the low stone wall/, id);
  for (const id of ['P1-parede', 'F1', 'H1e', 'H1d']) assert.match(texto(id), /cut only by the bottom edge/, id);
  for (const id of ['G1', 'H2e', 'H2d']) assert.match(texto(id), /Change only the arms/, id);
  assert.match(texto('E1'), /Exactly 2 people and exactly 4 hands visible/);
  assert.match(texto('P1-parede'), /Exactly 1 person and exactly no hands visible/);
  assert.match(texto('H1e'), /never standing still/);
  assert.doesNotMatch(texto('H2e'), /never standing still/);
});

test('cliente 1: o texto liga cada pessoa às suas próprias imagens', () => {
  const q = ler().quadros.find((x) => x.id === 'H2e')!;
  assert.equal(refsDo(q)[7], 'rosto-mestre/aprovado/p3.png');
  assert.match(texto('H2e'), /face and hair of P3 come only from pictures 8 and 9, suit of P3 only from picture 10\./);
});

test('cliente 1: na prévia, todo corte cai a menos de um quadro da batida', () => {
  const p = ler();
  let soma = 0;
  for (const c of p.cortes) {
    soma += quadrosDoCorte(p, c) / 30;
    assert.ok(Math.abs(soma - segundo(p, c.ate)) < 1 / 30, c.fonte);
  }
});

test('cliente 1: o envio em 1080p cobra o mesmo preço do plano', () => {
  const m = MODELOS.kling4hd!;
  assert.equal(custoEstimado(m, 1, false), ler().precos.kling4_1080p);
  assert.deepEqual(m.corpo({ img: 'a', fim: 'b', prompt: 'x', seg: 5, audio: false }), { start_image_url: 'a', end_image_url: 'b', prompt: 'x', duration: 5, resolution: '1080p' });
  assert.ok(Math.abs(envios(ler()).reduce((s, e) => s + e.usd, 0) - custo(ler(), 'kling4_1080p').video) < 1e-9);
});

test('cliente 1: o que vai ao vídeo é exatamente o que o auditor recebe', () => {
  const p = ler(), pedido = pedidoAuditor(p);
  conferirPedido(pedido);
  const arquivos = new Map(pedido.quadros.map((q) => [q.id, q.arquivo]));
  assert.deepEqual(envios(p).map((e) => e.id).sort(), [...ORDEM].sort());
  for (const e of envios(p)) {
    const plano = pedido.planos.find((x) => x.id === e.id)!;
    assert.deepEqual([e.imagem, e.fim].filter(Boolean), plano.quadros.map((q) => arquivos.get(q)), e.id);
    assert.ok(e.guia ? e.prompt.includes('@Element1') && e.prompt.endsWith(plano.movimento) : e.prompt === plano.movimento);
    assert.equal(e.seg, plano.segundos);
  }
});

test('cliente 1: a trava recusa um quadro trocado depois da auditoria', () => {
  const dir = mkdtempSync(join(tmpdir(), 'c1-')), p = pedidoAuditor(ler());
  p.quadros.forEach((q, i) => { q.arquivo = join(dir, `${i}.png`); writeFileSync(q.arquivo, q.id); });
  const aberta = { aberta: true, motivo: 'ok' }, [pedido, laudo] = [join(dir, 'pedido.json'), join(dir, 'laudo.json')];
  writeFileSync(pedido, JSON.stringify(p));
  writeFileSync(laudo, JSON.stringify({ pedidoSha: shaPedido(p), licoesSha: shaLicoes(lerLicoes(), PARTES), imagens: Object.fromEntries(p.quadros.map((q) => [q.id, sha(q.id)])), achados: [], portas: Object.fromEntries(PORTAS.map((x) => [x, aberta])) }));
  const envio = { imagens: [p.quadros[0]!.arquivo], prompt: p.planos.find((x) => x.movimento)!.movimento };
  assert.doesNotThrow(() => exigirAuditoria(pedido, laudo, envio));
  writeFileSync(p.quadros[0]!.arquivo, 'reduzida no envio');
  assert.throws(() => exigirAuditoria(pedido, laudo, envio), /mudou depois da auditoria/);
});

test('cliente 1: sem a frase do dono nenhum vídeo é liberado, e o teto nunca passa do limite', () => {
  assert.deepEqual(producao({ teto: 99, videos: ['E'] }).video, []);
  assert.equal(producao({ teto: 99, videos: ['E'], frase: 'pode' }).teto, LIMITE_DONO);
  assert.equal(producao(null).teto, 0);
  assert.ok(producao(null).auditoria?.laudo);
});

test('cliente 1: a dança leva guia, rosto em dobro e som desligado, e a trava confere cada um', () => {
  const m = MODELOS.kling3guia!, d3 = envios(ler()).find((e) => e.id === 'D3')!;
  assert.equal(custoEstimado(m, 1, false), ler().precos.kling3_guia_pro);
  assert.deepEqual(d3.rosto!.length, 2);
  assert.ok(d3.rosto!.every((x) => x.includes('/p3')));
  assert.deepEqual(m.corpo({ img: 'a', guia: 'g', rosto: ['r', 's'], prompt: 'x', seg: 3, audio: false }), {
    image_url: 'a', video_url: 'g', character_orientation: 'video', keep_original_sound: false, prompt: 'x', elements: [{ frontal_image_url: 'r', reference_image_urls: ['s'] }],
  });
  const dir = mkdtempSync(join(tmpdir(), 'c1-')), arq = (n: string) => join(dir, n);
  for (const n of ['q', 'guia', 'rosto']) writeFileSync(arq(n), n);
  const p = { ...pedidoAuditor(ler()), quadros: [{ id: 'q', arquivo: arq('q'), pessoas: [], pedido: '' }], anexos: [{ arquivo: arq('guia'), sha: sha('guia'), conferido: 'visto' }] };
  const aberta = { aberta: true, motivo: 'ok' };
  writeFileSync(arq('p.json'), JSON.stringify(p));
  writeFileSync(arq('l.json'), JSON.stringify({ pedidoSha: shaPedido(p), licoesSha: shaLicoes(lerLicoes(), PARTES), imagens: { q: sha('q') }, achados: [], portas: Object.fromEntries(PORTAS.map((x) => [x, aberta])) }));
  const exigir = (...n: string[]) => exigirAuditoria(arq('p.json'), arq('l.json'), { imagens: n.map(arq) });
  assert.doesNotThrow(() => exigir('q', 'guia'));
  assert.throws(() => exigir('q', 'guia', 'rosto'), /não passou pelo auditor/);
  writeFileSync(arq('guia'), 'outro');
  assert.throws(() => exigir('q', 'guia'), /não passou pelo auditor/);
});
