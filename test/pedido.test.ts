import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conferirDados, type Conteudo } from '../src/pedido.ts';
import { TetoExcedido } from '../src/gastos.ts';
import { BASE, QUADROS, TOMADAS, exemplo, familiaSilva } from './pedido-ajuda.ts';

test('família Silva, do começo ao fim: troca de quadro e mudança de história', () => {
  const c = familiaSilva();
  c.fazer(...BASE, ...QUADROS);

  // 1. Troca de quadro antes do vídeo: nada pronto se perde e a pessoa escolhe por letra.
  const { chave, opcoes, escolha } = c.dados.trocaDeQuadro;
  const troca = c.p.prever(c.id, [{ chave, opcoes }]);
  assert.deepEqual(troca.refazer, []);
  assert.deepEqual(troca.ajustar, ['tomada:1', 'tomada:2', 'montagem']);
  assert.equal(troca.custoExtraUsd, 0.24);
  const original = c.p.peca(c.id, chave).vigente!;
  const variantes = c.p.propor(c.id, [{ chave, opcoes }], troca.assinatura, 'cliente');
  variantes.forEach(c.ateCliente);
  assert.equal(c.p.peca(c.id, chave).vigente!.id, original.id, 'a aprovada continua valendo até a escolha');
  assert.throws(() => c.p.iniciar(c.ultima('tomada:1').id), /espere a decisão/);
  const escolhida = variantes[escolha.charCodeAt(0) - 65];
  assert.deepEqual(c.p.aprovar(escolhida, 'cliente').venceram, ['tomada:1', 'tomada:2', 'montagem']);
  assert.equal(c.p.peca(c.id, chave).vigente!.id, escolhida);
  const guardada = c.p.peca(c.id, chave).versoes.find((v) => v.id === original.id)!;
  assert.deepEqual([guardada.estado, guardada.resultado, guardada.aprovadaPor, guardada.aprovadaEm], ['vencida', original.resultado, 'cliente', original.aprovadaEm]);

  // 2. O filme inteiro.
  c.mudar({ chave: 'tomada:1' }, { chave: 'tomada:2' });
  c.fazer(...TOMADAS);
  c.mudar({ chave: 'montagem' });
  c.fazer('montagem');
  assert.ok(c.p.ver(c.id).every((x) => x.estado === 'aprovada'));

  // 3. O final da história muda depois de tudo pronto: só o final é refeito.
  const { cena, ...novo } = c.dados.mudancaDeHistoria;
  const mudanca = [{ chave: 'historia', conteudo: c.historiaCom(cena, novo) }];
  const efeito = c.p.prever(c.id, mudanca);
  assert.deepEqual(efeito.refazer, ['quadro:3a', 'tomada:3', 'montagem']);
  assert.deepEqual(efeito.aproveitar, ['pessoa:pai', 'pessoa:mae', 'pessoa:noel', 'cenario', 'quadro:1a', 'quadro:1b', 'quadro:2a', 'tomada:1', 'tomada:2']);
  assert.equal(efeito.custoExtraUsd, 1.336); // 1 quadro (0,08) + 1 tomada de 8 s (1,256)
  assert.equal(efeito.frase, 'Isto refaz 1 quadro, 1 tomada, a montagem; o resto fica igual.');
  const [h2] = c.p.propor(c.id, mudanca, efeito.assinatura, 'cliente');
  assert.equal(c.estado('tomada:3'), 'aprovada', 'nada vence antes de a pessoa aprovar a história nova');
  c.ateCliente(h2);
  assert.deepEqual(c.p.aprovar(h2, 'cliente').venceram, efeito.refazer);
  for (const x of c.p.ver(c.id)) assert.equal(x.estado, efeito.refazer.includes(x.chave) ? 'vencida' : 'aprovada', x.chave);

  for (const x of efeito.refazer) { c.mudar({ chave: x }); c.fazer(x); }
  assert.ok(c.p.ver(c.id).every((x) => x.estado === 'aprovada'));
  // 3 rostos + 4 quadros + 3 variantes + 3 tomadas + 1 quadro e 1 tomada refeitos
  assert.ok(Math.abs(c.p.livro.saldo(c.id).cobrado - (0.72 + 0.32 + 0.24 + 4.082 + 1.336)) < 1e-9);
  c.limpar();
});

test('mudar só uma fala não atinge quadro nenhum', () => {
  const c = familiaSilva();
  c.fazer(...BASE, ...QUADROS, ...TOMADAS, 'montagem');
  const e = c.p.prever(c.id, [{ chave: 'historia', conteudo: c.historiaCom('c2', { fala: 'São suas?' }) }]);
  assert.deepEqual(e.refazer, ['tomada:2', 'montagem']);
  assert.equal(e.custoExtraUsd, 1.57);
  // Mais fotos da mesma pessoa, sem mudar o visual: nada vence.
  const pai = c.p.peca(c.id, 'pessoa:pai').vigente!.conteudo;
  assert.deepEqual(c.p.prever(c.id, [{ chave: 'pessoa:pai', conteudo: { ...pai, arquivos: [c.pessoas['pessoa:pai'].foto, 99] } }]).refazer, []);
  c.limpar();
});

test('prever não grava nada, e propor só aceita a previsão que a pessoa viu', () => {
  const c = familiaSilva();
  c.fazer(...BASE, ...QUADROS);
  const antes = JSON.stringify(c.p.ver(c.id));
  const m = [{ chave: 'quadro:1a' }];
  const e = c.p.prever(c.id, m);
  assert.equal(JSON.stringify(c.p.ver(c.id)), antes);
  assert.throws(() => c.p.propor(c.id, [{ chave: 'quadro:1a', opcoes: 5 }], e.assinatura, 'cliente'), /mostre o efeito de novo/);
  c.fazer('tomada:1');
  assert.throws(() => c.p.propor(c.id, m, e.assinatura, 'cliente'), /mostre o efeito de novo/);
  assert.throws(() => c.p.prever(c.id, [{ chave: 'historia' }, { chave: 'quadro:1a' }].map((x) => (x.chave === 'historia' ? { ...x, conteudo: c.historiaCom('c1', { imagem: 'outra' }) } : x))), /aprove a outra primeiro/);
  c.limpar();
});

test('versão gravada não muda: conteúdo, resultado e aprovação, nem por SQL direto', () => {
  const c = familiaSilva();
  c.fazer('historia');
  const { id } = c.ultima('historia');
  for (const campo of ["conteudo = '{}'", "resultado = 'x'", "aprovada_por = 'outro'", 'aprovada_em = NULL', 'custo = 9']) {
    assert.throws(() => c.db.exec(`UPDATE versoes SET ${campo} WHERE id = ${id}`), /não pode ser alterada/, campo);
  }
  assert.deepEqual([c.ultima('historia').aprovadaPor, c.ultima('historia').aprovadaEm], ['cliente', '2026-12-18T12:00:00.000Z']);
  c.limpar();
});

test('estados fora de ordem e etapa anterior sem aprovação são recusados', () => {
  const c = familiaSilva();
  const h = c.ultima('historia').id;
  assert.throws(() => c.p.aprovar(h, 'cliente'), /na_fila/);
  assert.throws(() => c.p.concluir(h, 'x'), /não está em geração/);
  assert.throws(() => c.p.iniciar(c.ultima('quadro:1a').id), /falta aprovar historia/);
  c.p.iniciar(h);
  assert.equal(c.estado('historia'), 'gerando');
  assert.throws(() => c.p.iniciar(h), /só de "na_fila"/);
  c.p.concluir(h, 'texto');
  assert.equal(c.estado('historia'), 'conferencia');
  assert.throws(() => c.p.aprovar(h, 'cliente'), /conferencia/, 'o cliente não aprova antes do estúdio');
  c.p.conferir(h, true, 'estúdio');
  assert.equal(c.estado('historia'), 'esperando_cliente');
  assert.throws(() => c.p.aprovar(h, ' '), /quem aprovou/);
  c.limpar();
});

test('nenhuma foto sai sem a autorização daquela pessoa, nem por caminho indireto', () => {
  const c = familiaSilva({ autorizar: ['pessoa:pai'] });
  c.fazer('historia', 'pessoa:pai', 'pessoa:noel', 'cenario');
  const mae = c.ultima('pessoa:mae').id;
  assert.throws(() => c.p.iniciar(mae), /pessoa:mae: envio a IA externa não autorizado/);
  assert.equal(c.estado('pessoa:mae'), 'na_fila');
  assert.equal(c.p.livro.saldo(c.id).reservado, 0, 'a recusa não deixa reserva');
  c.limpar();

  // Autorização retirada no meio: a tomada, que só tem a pessoa pelos quadros, também para.
  const d = familiaSilva();
  d.fazer(...BASE, ...QUADROS);
  assert.deepEqual(d.p.fotosAutorizadas(d.ultima('tomada:1').id), [d.pessoas['pessoa:pai'].foto, d.pessoas['pessoa:mae'].foto]);
  d.registro.revogar(d.pessoas['pessoa:mae'].id);
  assert.throws(() => d.p.iniciar(d.ultima('tomada:1').id), /pessoa:mae/);
  d.limpar();
});

test('pessoa real sem foto, menor e personagem com foto são recusados', () => {
  const com = (conteudo: Conteudo) => ({ titulo: 't', uso: 'privado' as const, pecas: [{ chave: 'pessoa:x', tipo: 'pessoa' as const, custoUsd: 0.24, conteudo }] });
  assert.throws(() => conferirDados(com({ papel: 'filho', real: true, adulto: false })), /só adultos/);
  assert.throws(() => conferirDados(com({ papel: 'filho', real: true })), /só adultos/);
  assert.throws(() => conferirDados(com({ papel: 'duende', real: false, arquivos: [1] })), /não tem foto/);
  assert.throws(() => conferirDados(com({ papel: 'pai' })), /pessoa real ou personagem/);
  const c = familiaSilva();
  c.mudar({ chave: 'pessoa:pai', conteudo: { papel: 'pai', real: true, adulto: true, arquivos: [], visual: 'camisa vermelha' } });
  assert.throws(() => c.p.iniciar(c.ultima('pessoa:pai').id), /sem foto registrada/);
  c.limpar();
});

test('teto: iniciar recusa antes da chamada e a versão continua na fila', () => {
  const c = familiaSilva({ teto: 2.3 }); // rostos 0,72 + quadros 0,32 + tomada 1 1,256 = 2,296
  c.fazer(...BASE, ...QUADROS, 'tomada:1');
  assert.throws(() => c.p.iniciar(c.ultima('tomada:2').id), TetoExcedido);
  assert.equal(c.estado('tomada:2'), 'na_fila');
  const e = c.p.prever(c.id, [{ chave: 'quadro:1a' }]);
  assert.equal(e.cabeNoTeto, false);
  assert.throws(() => c.p.propor(c.id, [{ chave: 'quadro:1a' }], e.assinatura, 'cliente'), /teto/);
  // Mudar a história na etapa do roteiro não encarece nada: passa, mesmo com o teto ainda pequeno.
  const r = familiaSilva({ teto: 0 });
  assert.equal(r.p.prever(r.id, [{ chave: 'historia', conteudo: r.historiaCom('c1', { imagem: 'outra' }) }]).cabeNoTeto, true);
  c.limpar(); r.limpar();
});

test('geração que falha, que vence no meio e que reprova na conferência', () => {
  const c = familiaSilva();
  c.fazer(...BASE);
  const q = c.ultima('quadro:1a').id;
  c.p.iniciar(q);
  c.p.falhar(q, 0); // certeza de que nada foi cobrado
  assert.equal(c.estado('quadro:1a'), 'na_fila');
  assert.equal(c.p.livro.saldo(c.id).cobrado, 0.72);
  c.p.iniciar(q);
  c.p.falhar(q); // não se sabe: conta como cobrado
  assert.equal(c.p.livro.saldo(c.id).cobrado, 0.8);

  // A história muda com o quadro em produção: o gasto entra no livro e o quadro continua vencido.
  const [h2] = c.mudar({ chave: 'historia', conteudo: c.historiaCom('c1', { imagem: 'outra' }) });
  assert.throws(() => c.p.iniciar(q), /espere a decisão/);
  const q2 = c.ultima('quadro:2a').id; // outra cena: pode continuar
  c.p.iniciar(q2);
  c.ateCliente(h2);
  c.p.aprovar(h2, 'cliente');
  assert.equal(c.estado('quadro:1a'), 'vencida');
  assert.equal(c.estado('quadro:2a'), 'gerando');
  const [cen] = c.mudar({ chave: 'cenario', conteudo: { lugar: 'varanda' } });
  c.ateCliente(cen);
  c.p.aprovar(cen, 'cliente');
  c.p.concluir(q2, 'pronto tarde', 0.07);
  assert.equal(c.estado('quadro:2a'), 'vencida');
  assert.ok(Math.abs(c.p.livro.saldo(c.id).cobrado - 0.87) < 1e-9);
  assert.equal(c.p.livro.saldo(c.id).reservado, 0);

  c.mudar({ chave: 'quadro:2a' });
  const q3 = c.ultima('quadro:2a').id;
  c.p.iniciar(q3); c.p.concluir(q3, 'mão a mais');
  c.p.conferir(q3, false, 'estúdio');
  assert.deepEqual([c.ultima('quadro:2a').estado, c.ultima('quadro:2a').motivo], ['vencida', 'reprovada na conferência']);
  c.limpar();
});

test('manter a anterior descarta as opções e não vence nada', () => {
  const c = familiaSilva();
  c.fazer(...BASE, ...QUADROS, 'tomada:1');
  c.mudar({ chave: 'quadro:1a', opcoes: 2 }).forEach(c.ateCliente);
  c.p.manter(c.id, 'quadro:1a', 'cliente');
  assert.equal(c.estado('quadro:1a'), 'aprovada');
  assert.equal(c.estado('tomada:1'), 'aprovada');
  assert.throws(() => c.p.manter(c.id, 'quadro:9z', 'cliente'), /não tem versão aprovada/);
  c.limpar();
});

test('arquivo de pedido malformado é recusado', () => {
  const estragar = (fn: (p: ReturnType<typeof exemplo>['pedido']) => void) => { const { pedido } = exemplo(); fn(pedido); return () => conferirDados(pedido); };
  const peca = (p: ReturnType<typeof exemplo>['pedido'], k: string) => p.pecas.find((x) => x.chave === k)!;
  assert.doesNotThrow(estragar(() => {}));
  assert.throws(estragar((p) => { peca(p, 'historia').depende = [{ de: 'montagem' }]; }), /círculo/);
  assert.throws(estragar((p) => { peca(p, 'quadro:1a').depende!.push({ de: 'quadro:9' }); }), /não existe/);
  assert.throws(estragar((p) => { peca(p, 'quadro:1a').depende![0].parte = 'cenas.c9.imagem'; }), /não existe/);
  assert.throws(estragar((p) => { const t = peca(p, 'tomada:3'); t.conteudo.quadros = ['quadro:1a', 'quadro:3a']; t.depende!.push({ de: 'quadro:1a' }); }), /cadeia quebrada/);
  assert.throws(estragar((p) => { peca(p, 'tomada:1').depende = []; }), /não depende dele/);
  assert.throws(estragar((p) => { peca(p, 'quadro:1a').custoUsd = NaN; }), /inválido/);
  assert.throws(estragar((p) => { p.pecas.push(p.pecas[0]); }), /repetida/);
});
