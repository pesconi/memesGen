import { abrirBanco } from '../src/db.ts';
import { Fila } from '../src/fila.ts';
import { HttpComfy } from '../src/comfy.ts';
import { Trabalhador, type Opcoes } from '../src/trabalhador.ts';
import { ComfySimulado } from './comfy-simulado.ts';

export const RAPIDO: Partial<Opcoes> = { pollMs: 15, ociosoMs: 15, tempoPararMs: 600, tempoLiberarMs: 150, falhasParaMorto: 3, reiniciarACada: 99 };

export async function esperar(cond: () => boolean, ms = 8000): Promise<void> {
  const fim = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > fim) throw new Error('tempo esgotado esperando a condição');
    await new Promise((r) => setTimeout(r, 10));
  }
}

export async function cenario(opcoes: Partial<Opcoes> = {}) {
  const sim = await new ComfySimulado().iniciar();
  const fila = new Fila(abrirBanco(':memory:'));
  const comfy = new HttpComfy(sim.url, 1000);
  const trab = new Trabalhador(fila, comfy, { ...RAPIDO, ...opcoes });
  const laco = trab.rodar();
  return { sim, fila, comfy, trab, async fim() { trab.encerrar(); await laco; await sim.parar(); } };
}

export const cenasFalsas = (n: number) => Array.from({ length: n }, (_, i) => ({ texto: `cena ${i + 1}`, workflow: { '1': { class_type: 'Falso', inputs: { n: i } } } }));
