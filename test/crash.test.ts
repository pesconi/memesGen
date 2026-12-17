import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { abrirBanco } from '../src/db.ts';
import { Fila } from '../src/fila.ts';
import { ComfySimulado } from './comfy-simulado.ts';
import { esperar, cenasFalsas } from './ajuda.ts';

const SERVICO = resolve(import.meta.dirname, '../src/servico.ts');

function subir(banco: string, comfyUrl: string, porta: number): ChildProcess {
  return spawn(process.execPath, ['--disable-warning=ExperimentalWarning', SERVICO], {
    env: { ...process.env, FILA_DB: banco, FILA_PORTA: String(porta), COMFY_URL: comfyUrl, FILA_POLL_MS: '20', FILA_PORTEIRO: 'basico' },
    stdio: 'ignore',
  });
}
const morreu = (p: ChildProcess) => new Promise<void>((ok) => (p.exitCode !== null || p.signalCode !== null ? ok() : p.once('exit', () => ok())));
async function matar(p: ChildProcess) { p.kill('SIGKILL'); await morreu(p); } // SIGKILL = sem chance de limpar nada

async function api(porta: number, caminho: string, corpo?: unknown): Promise<any> {
  const r = await fetch(`http://127.0.0.1:${porta}${caminho}`, corpo === undefined ? {} : { method: 'POST', body: JSON.stringify(corpo) });
  return r.json();
}
async function esperarApi(porta: number) {
  const fim = Date.now() + 10_000;
  for (;;) { try { await api(porta, '/estado'); return; } catch { if (Date.now() > fim) throw new Error('serviço não subiu'); await new Promise((r) => setTimeout(r, 50)); } }
}

test('matar o serviço no meio da geração e reabrir não perde nem duplica a cena', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'memesgen-'));
  const banco = join(dir, 'fila.db');
  const sim = await new ComfySimulado().iniciar();
  sim.duracaoMs = 1500;
  let s1: ChildProcess | undefined, s2: ChildProcess | undefined;
  try {
    s1 = subir(banco, sim.url, 18791);
    await esperarApi(18791);
    const { id } = await api(18791, '/pedidos', { titulo: 'crash', cenas: cenasFalsas(2), enviar: true });
    await esperar(() => sim.envios.length === 1);       // cena 1 em geração
    await matar(s1);                                    // serviço morre no meio

    const lido = new Fila(abrirBanco(banco));
    assert.equal(lido.cenaGerando()?.ordem, 1, 'o banco guardou a cena em geração');
    lido.db.close();

    s2 = subir(banco, sim.url, 18792);                  // reabre
    await esperarApi(18792);
    const fim = Date.now() + 20_000;
    let p: any;
    do { p = await api(18792, `/pedidos/${id}`); await new Promise((r) => setTimeout(r, 100)); } while (p.estado !== 'pronta' && Date.now() < fim);
    assert.equal(p.estado, 'pronta');
    assert.equal(sim.envios.length, 2, 'uma geração por cena: nada perdido, nada duplicado');
    assert.equal(new Set(sim.envios).size, 2);
    assert.equal(sim.maxSimultaneos, 1);
    assert.deepEqual(p.cenas.map((c: any) => c.tentativas.length), [1, 1]);
  } finally {
    for (const p of [s1, s2]) if (p) await matar(p);
    await sim.parar();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('dois serviços no mesmo banco: o segundo recusa', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'memesgen-'));
  const banco = join(dir, 'fila.db');
  const sim = await new ComfySimulado().iniciar();
  let a: ChildProcess | undefined, b: ChildProcess | undefined;
  try {
    a = subir(banco, sim.url, 18793);
    await esperarApi(18793);
    b = subir(banco, sim.url, 18794);
    await morreu(b);
    assert.notEqual(b.exitCode, 0);
  } finally {
    for (const p of [a, b]) if (p) await matar(p);
    await sim.parar();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('o serviço recusa pedidos vindos de páginas da web (Origin) e Host estranho', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'memesgen-'));
  const sim = await new ComfySimulado().iniciar();
  const s = subir(join(dir, 'fila.db'), sim.url, 18795);
  try {
    await esperarApi(18795);
    const r = await fetch('http://127.0.0.1:18795/estado', { headers: { origin: 'http://evil.example' } });
    assert.equal(r.status, 403);
    assert.equal((await fetch('http://127.0.0.1:18795/estado')).status, 200);
  } finally {
    await matar(s);
    await sim.parar();
    rmSync(dir, { recursive: true, force: true });
  }
});
