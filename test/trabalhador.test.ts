import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cenario, cenasFalsas, esperar } from './ajuda.ts';
import { Trabalhador } from '../src/trabalhador.ts';

test('pedido de 3 cenas gera todas, uma por vez, e libera a memória a cada cena', async () => {
  const c = await cenario();
  try {
    const id = c.fila.criarPedido('t', cenasFalsas(3)); c.fila.enviar(id);
    await esperar(() => c.fila.pedido(id)!.estado === 'pronta');
    assert.equal(c.sim.maxSimultaneos, 1);
    assert.equal(c.sim.envios.length, 3);
    assert.equal(new Set(c.sim.envios).size, 3);
    await esperar(() => c.sim.frees >= 3); // a última liberação vem logo depois de o pedido ficar pronto
    assert.ok(c.fila.cenas(id).every((x) => x.estado === 'pronta' && x.saida));
  } finally { await c.fim(); }
});

test('dois pedidos juntos nunca geram ao mesmo tempo', async () => {
  const c = await cenario();
  try {
    const a = c.fila.criarPedido('a', cenasFalsas(2)); const b = c.fila.criarPedido('b', cenasFalsas(2));
    c.fila.enviar(a); c.fila.enviar(b);
    await esperar(() => c.fila.pedido(a)!.estado === 'pronta' && c.fila.pedido(b)!.estado === 'pronta');
    assert.equal(c.sim.maxSimultaneos, 1);
    assert.equal(c.sim.envios.length, 4);
  } finally { await c.fim(); }
});

test('cena que falha é tentada 2 vezes e depois o pedido falha, sem gerar uma 3ª', async () => {
  const c = await cenario();
  try {
    c.sim.modo = 'erro';
    const id = c.fila.criarPedido('t', cenasFalsas(2)); c.fila.enviar(id);
    await esperar(() => c.fila.pedido(id)!.estado === 'falhou');
    assert.equal(c.sim.envios.length, 2);
    const [c1, c2] = c.fila.cenas(id);
    assert.equal(c1!.estado, 'falhou'); assert.equal(c1!.falhas, 2); assert.equal(c2!.estado, 'aguardando');
  } finally { await c.fim(); }
});

test('falha de consulta isolada não é servidor morto: a cena termina normalmente', async () => {
  const c = await cenario({ falhasParaMorto: 3 });
  try {
    const id = c.fila.criarPedido('t', cenasFalsas(1)); c.fila.enviar(id);
    await esperar(() => c.sim.consultas > 0);
    c.sim.falhasConsulta = 2; // menos que 3 seguidas
    await esperar(() => c.fila.pedido(id)!.estado === 'pronta');
    assert.equal(c.fila.tentativas(c.fila.cenas(id)[0]!.id).length, 1);
    assert.equal(c.sim.envios.length, 1);
  } finally { await c.fim(); }
});

test('várias falhas seguidas com a porta ABERTA também não matam a cena', async () => {
  const c = await cenario({ falhasParaMorto: 3 });
  try {
    c.sim.duracaoMs = 400;
    const id = c.fila.criarPedido('t', cenasFalsas(1)); c.fila.enviar(id);
    // Só depois da reconferência do portão, que também lê o servidor: aqui se testa a consulta da geração.
    await esperar(() => c.sim.consultas > 0);
    c.sim.falhasConsulta = 7;
    await esperar(() => c.fila.pedido(id)!.estado === 'pronta');
    assert.equal(c.sim.envios.length, 1);
  } finally { await c.fim(); }
});

test('servidor morto (porta fechada) devolve a cena à fila sem contar falha, e ela refaz quando volta', async () => {
  const c = await cenario();
  try {
    c.sim.duracaoMs = 5000;
    const id = c.fila.criarPedido('t', cenasFalsas(1)); c.fila.enviar(id);
    await esperar(() => c.sim.envios.length === 1);
    const porta = c.sim.porta;
    await c.sim.parar();
    const cena = c.fila.cenas(id)[0]!;
    await esperar(() => c.fila.cena(cena.id)!.estado === 'aguardando');
    assert.equal(c.fila.cena(cena.id)!.falhas, 0);
    assert.equal(c.fila.cena(cena.id)!.interrupcoes, 1);
    // ComfyUI volta (reiniciado, vazio) na mesma porta
    c.sim.jobs.clear(); c.sim.duracaoMs = 50;
    await c.sim.iniciar(porta);
    await esperar(() => c.fila.pedido(id)!.estado === 'pronta');
  } finally { await c.fim(); }
});

test('falha de GPU não é culpa da cena: interrompe, não gasta tentativa, e reinicia o ComfyUI se puder', async () => {
  const c = await cenario();
  let reinicios = 0;
  (c.comfy as any).reiniciar = async () => { reinicios++; };
  try {
    c.sim.modo = 'erro_gpu';
    const id = c.fila.criarPedido('t', cenasFalsas(1)); c.fila.enviar(id);
    const cena = c.fila.cenas(id)[0]!;
    await esperar(() => c.fila.cena(cena.id)!.interrupcoes >= 1);
    assert.equal(c.fila.cena(cena.id)!.falhas, 0);
    c.sim.modo = 'ok';
    await esperar(() => c.fila.pedido(id)!.estado === 'pronta');
    assert.ok(reinicios >= 1);
    assert.match(c.fila.tentativas(cena.id)[0]!.motivo!, /GPU/);
  } finally { await c.fim(); }
});

test('RAM abaixo do mínimo: o portão segura a cena; liberou, ela vai', async () => {
  const c = await cenario();
  try {
    c.sim.ramLivreGB = 5;
    const id = c.fila.criarPedido('t', cenasFalsas(1)); c.fila.enviar(id);
    await esperar(() => /RAM livre/.test(c.trab.ultimoMotivo));
    assert.equal(c.sim.envios.length, 0);
    c.sim.ramLivreGB = 14;
    await esperar(() => c.fila.pedido(id)!.estado === 'pronta');
  } finally { await c.fim(); }
});

test('fila do ComfyUI ocupada por geração manual do usuário: espera', async () => {
  const c = await cenario();
  try {
    c.sim.jobs.set('manual', { id: 'manual', fimEm: Date.now() + 400, modo: 'ok', interrompido: false });
    const id = c.fila.criarPedido('t', cenasFalsas(1)); c.fila.enviar(id);
    await esperar(() => /fila do ComfyUI/.test(c.trab.ultimoMotivo));
    assert.equal(c.sim.envios.length, 0);
    await esperar(() => c.fila.pedido(id)!.estado === 'pronta');
  } finally { await c.fim(); }
});

test('cancelar no meio da geração: interrompe, libera a memória e não gera as outras', async () => {
  const c = await cenario();
  try {
    c.sim.duracaoMs = 5000;
    const id = c.fila.criarPedido('t', cenasFalsas(3)); c.fila.enviar(id);
    await esperar(() => c.sim.envios.length === 1);
    const frees = c.sim.frees;
    c.fila.cancelar(id);
    await esperar(() => c.fila.cenas(id).every((x) => x.estado === 'cancelada'));
    assert.equal(c.sim.interrupts >= 1, true);
    assert.ok(c.sim.frees > frees);
    assert.equal(c.fila.pedido(id)!.estado, 'cancelada');
    assert.equal(c.sim.envios.length, 1);
  } finally { await c.fim(); }
});

test('ceder o PC: pausar com interrupção devolve a cena à fila; retomar refaz', async () => {
  const c = await cenario();
  try {
    c.sim.duracaoMs = 5000;
    const id = c.fila.criarPedido('t', cenasFalsas(1)); c.fila.enviar(id);
    await esperar(() => c.sim.envios.length === 1);
    c.fila.pausar(id, true);
    const cena = c.fila.cenas(id)[0]!;
    await esperar(() => c.fila.cena(cena.id)!.estado === 'aguardando');
    assert.equal(c.fila.cena(cena.id)!.falhas, 0);
    c.sim.duracaoMs = 50;
    c.fila.retomar(id);
    await esperar(() => c.fila.pedido(id)!.estado === 'pronta');
    assert.equal(c.sim.envios.length, 2);
  } finally { await c.fim(); }
});

test('ComfyUI que ignora o interrupt: encerra o processo (matar) no prazo', async () => {
  const c = await cenario({ tempoPararMs: 200 });
  let mortes = 0;
  (c.comfy as any).matar = async () => { mortes++; c.sim.ignorarInterrupt = false; await (c.comfy as any).interromper(); };
  try {
    c.sim.duracaoMs = 5000; c.sim.ignorarInterrupt = true;
    const id = c.fila.criarPedido('t', cenasFalsas(1)); c.fila.enviar(id);
    await esperar(() => c.sim.envios.length === 1);
    c.fila.cancelar(id);
    await esperar(() => c.fila.pedido(id)!.estado === 'cancelada' && c.fila.cenaGerando() === undefined);
    assert.equal(mortes, 1);
  } finally { await c.fim(); }
});

test('serviço reiniciado adota a cena em geração sem reenviar nem duplicar', async () => {
  const c = await cenario();
  try {
    c.trab.encerrar();
    await new Promise((r) => setTimeout(r, 60));
    c.sim.duracaoMs = 300;
    const id = c.fila.criarPedido('t', cenasFalsas(1)); c.fila.enviar(id);
    // "serviço antigo": reservou a cena e enviou, depois morreu
    const r = c.fila.iniciarTentativa()!;
    await c.comfy.enviar(JSON.parse(r.cena.workflow), r.tentativa.prompt_id);
    // serviço novo
    const novo = new Trabalhador(c.fila, c.comfy, { pollMs: 15, ociosoMs: 15 });
    const laco = novo.rodar();
    await esperar(() => c.fila.pedido(id)!.estado === 'pronta');
    novo.encerrar(); await laco;
    assert.equal(c.sim.envios.length, 1);
    assert.equal(c.fila.tentativas(r.cena.id).length, 1);
    assert.ok(c.fila.historico(id).some((h) => h.evento === 'cena_adotada'));
  } finally { await c.fim(); }
});

test('serviço morreu antes de enviar: a cena volta à fila e roda uma vez só', async () => {
  const c = await cenario();
  try {
    c.trab.encerrar();
    await new Promise((r) => setTimeout(r, 60));
    const id = c.fila.criarPedido('t', cenasFalsas(1)); c.fila.enviar(id);
    const r = c.fila.iniciarTentativa()!; // reservou, mas morreu antes de enviar
    const novo = new Trabalhador(c.fila, c.comfy, { pollMs: 15, ociosoMs: 15 });
    const laco = novo.rodar();
    await esperar(() => c.fila.pedido(id)!.estado === 'pronta');
    novo.encerrar(); await laco;
    assert.equal(c.sim.envios.length, 1);
    assert.equal(c.sim.maxSimultaneos, 1);
    assert.deepEqual(c.fila.tentativas(r.cena.id).map((t) => t.resultado), ['interrompida', 'pronta']);
  } finally { await c.fim(); }
});

test('serviço morreu e a cena já tinha terminado no ComfyUI: vira pronta sem regerar', async () => {
  const c = await cenario();
  try {
    c.trab.encerrar();
    await new Promise((r) => setTimeout(r, 60));
    c.sim.duracaoMs = 10;
    const id = c.fila.criarPedido('t', cenasFalsas(1)); c.fila.enviar(id);
    const r = c.fila.iniciarTentativa()!;
    await c.comfy.enviar(JSON.parse(r.cena.workflow), r.tentativa.prompt_id);
    await new Promise((res) => setTimeout(res, 50));
    const novo = new Trabalhador(c.fila, c.comfy, { pollMs: 15, ociosoMs: 15 });
    const laco = novo.rodar();
    await esperar(() => c.fila.pedido(id)!.estado === 'pronta');
    novo.encerrar(); await laco;
    assert.equal(c.sim.envios.length, 1);
  } finally { await c.fim(); }
});
