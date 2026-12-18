// Sobe a Sala do Filme e o painel do estúdio, só neste PC. Nada é publicado, gerado ou cobrado.
//   node scripts/sala.ts --demo                       → pedido fictício, em data/sala-demo
//   node scripts/sala.ts                              → pedidos de verdade, em data/sala
//   node scripts/sala.ts publicar <modelo.json> [--demo]   → publica um modelo para os pedidos novos
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Modelo } from '../src/modelo.ts';
import { conferirApresentacao } from '../src/sala-apresentacao.ts';
import { MODELO_DEMO } from '../src/sala-demo.ts';
import { ouvir, servidorCliente, servidorPainel } from '../src/sala-web.ts';
import { Salas } from '../src/sala.ts';

const args = process.argv.slice(2), demo = args.includes('--demo'), raiz = resolve(import.meta.dirname, '..');
const salas = new Salas({ pasta: process.env.SALA_DIR ?? resolve(raiz, demo ? 'data/sala-demo' : 'data/sala'), raiz });
const publicar = (arquivo: string): void => {
  const m = JSON.parse(readFileSync(resolve(raiz, arquivo), 'utf8')) as Modelo;
  conferirApresentacao(salas.apresentacao(m.id), m);
  console.log(`modelo ${m.id}, versão ${salas.modelos.publicar(m, 'estúdio').numero}`);
};

if (args[0] === 'publicar') { publicar(args[1]!); salas.fechar(); process.exit(0); }

const cliente = servidorCliente(salas), portaCliente = await ouvir(cliente, Number(process.env.SALA_PORTA ?? 8795));
const endereco = `http://127.0.0.1:${portaCliente}`;
const painel = servidorPainel(salas, { enderecoCliente: () => endereco, encenacao: demo });
console.log(`painel do estúdio: http://127.0.0.1:${await ouvir(painel, Number(process.env.SALA_PAINEL ?? 8796))}`);

if (demo) {
  if (!existsSync(resolve(raiz, 'data/sala-cartelas/filme.mp4'))) console.log('faltam as cartelas de teste: node scripts/sala-cartelas.ts');
  if (!salas.modelos.listar().some((m) => m.id === MODELO_DEMO)) publicar(`dados/modelos/${MODELO_DEMO}.json`);
  if (!salas.listar().length) {
    const r = salas.abrir({ modelo: MODELO_DEMO, titulo: 'Família Andrade (fictícia)', idioma: 'pt', uso: 'privado', tetoUsd: 15 });
    console.log(`sala do cliente: ${endereco}/s/${r.codigo}`);
  } else console.log('já há pedidos: crie um link novo no painel');
}
const apagar = (): void => { const n = salas.apagarVencidos(); if (n) console.log(`${n} pedido(s) apagado(s) pelo prazo de 30 dias`); };
apagar();
const rotina = setInterval(apagar, 3_600_000);
const sair = (): void => { clearInterval(rotina); for (const s of [cliente, painel]) { s.close(); s.closeAllConnections(); } salas.fechar(); process.exit(0); };
process.on('SIGINT', sair); process.on('SIGTERM', sair);
