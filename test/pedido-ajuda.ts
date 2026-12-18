import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrirRegistro, Registro } from '../src/consentimento.ts';
import { abrirPedidos, Pedidos, type Conteudo, type DadosPedido } from '../src/pedido.ts';

export interface Exemplo {
  pedido: DadosPedido;
  trocaDeQuadro: { chave: string; opcoes: number; escolha: string };
  mudancaDeHistoria: { cena: string; imagem: string; fala: string };
}
export const exemplo = (): Exemplo => JSON.parse(readFileSync(new URL('../dados/exemplos/pedido-silva.json', import.meta.url), 'utf8')) as Exemplo;

/** Pedido da família Silva com fotos falsas registradas. `autorizar`: quem aceitou o envio a IA externa. */
export function familiaSilva(opcoes: { autorizar?: string[]; teto?: number } = {}) {
  const raiz = mkdtempSync(join(tmpdir(), 'pedido-'));
  const relogio = () => new Date('2026-12-18T12:00:00Z');
  const registro = new Registro(abrirRegistro(':memory:'), raiz, relogio);
  const dados = exemplo();
  const pessoas: Record<string, { id: number; foto: number }> = {};
  for (const chave of ['pessoa:pai', 'pessoa:mae']) {
    const nome = chave.split(':')[1];
    writeFileSync(join(raiz, `${nome}.jpg`), `foto falsa ${nome}`);
    const id = registro.cadastrarPessoa({ apelido: nome, adulto: true });
    const foto = registro.registrarArquivo(id, 'imagem', `${nome}.jpg`);
    registro.conceder({
      pessoaId: id, tipo: 'imagem', finalidade: 'filme de Natal', usos: ['privado'], versaoTermo: 't1', prova: 'teste',
      iaExterna: (opcoes.autorizar ?? ['pessoa:pai', 'pessoa:mae']).includes(chave),
    });
    pessoas[chave] = { id, foto };
    dados.pedido.pecas.find((p) => p.chave === chave)!.conteudo.arquivos = [foto];
  }
  const db = abrirPedidos(':memory:');
  const p = new Pedidos(db, registro, relogio);
  const id = p.criar(dados.pedido);
  p.livro.definirTeto(id, opcoes.teto ?? 12, 'estúdio', 'filme pago');

  const estado = (chave: string) => p.peca(id, chave).estado;
  const ultima = (chave: string) => p.peca(id, chave).versoes.at(-1)!;
  const ateCliente = (versao: number): void => {
    p.iniciar(versao);
    p.concluir(versao, `arquivo-${versao}`);
    p.conferir(versao, true, 'estúdio');
  };
  const fazer = (...chaves: string[]): void => {
    for (const c of chaves) { const v = ultima(c).id; ateCliente(v); p.aprovar(v, 'cliente'); }
  };
  const mudar = (...m: Parameters<Pedidos['prever']>[1]): number[] => p.propor(id, m, p.prever(id, m).assinatura, 'cliente');
  const historiaCom = (cena: string, parte: Conteudo): Conteudo => {
    const c = structuredClone(p.peca(id, 'historia').versoes.at(-1)!.conteudo) as { cenas: Record<string, Conteudo> };
    Object.assign(c.cenas[cena], parte);
    return c as unknown as Conteudo;
  };
  return { p, db, id, dados, registro, pessoas, estado, ultima, ateCliente, fazer, mudar, historiaCom, limpar: () => rmSync(raiz, { recursive: true, force: true }) };
}

export const BASE = ['historia', 'pessoa:pai', 'pessoa:mae', 'pessoa:noel', 'cenario'];
export const QUADROS = ['quadro:1a', 'quadro:1b', 'quadro:2a', 'quadro:3a'];
export const TOMADAS = ['tomada:1', 'tomada:2', 'tomada:3'];
