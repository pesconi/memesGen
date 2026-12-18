// Encenação do estúdio no pedido fictício: cartelas desenhadas (scripts/sala-cartelas.ts) no lugar do que seria gerado.
// Passa pelas mesmas portas do trabalho de verdade: tarefa, arquivo, laudo do auditor e liberação. Custo zero, sem rede.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fazerLaudo, sha, type Medida, type PedidoAuditoria } from './auditor.ts';
import { CONFERENCIA, type Pendencia, type Salas } from './sala.ts';

export const MODELO_DEMO = 'farol';
const CARTELAS = 'data/sala-cartelas';
const QUEM = 'estúdio (encenação)';

/** Laudo de verdade, sobre imagens de mentira: nenhum defeito, feito pelo mesmo programa do auditor. */
function laudo(salas: Salas, salaId: number, versoes: number[]): string {
  const quadros = versoes.map((v) => ({ id: `v${v}`, arquivo: salas.arquivoParaEstudio(salaId, v), pedido: 'cartela de teste', pessoas: [] }));
  const pedido: PedidoAuditoria = {
    pedido: 'pedido fictício', historia: 'encenação', comum: '', pessoas: {}, alturaVideo: 1280, quadros,
    planos: quadros.map((q) => ({ id: `p${q.id}`, segundos: 1, acao: 'cartela parada', movimento: '', saida: 'corte', quadros: [q.id], parado: true })),
  };
  const medidas: Medida[] = quadros.map((q) => ({ quadro: q.id, alturaImagem: 1280, caixas: [] }));
  const l = fazerLaudo({
    pedido, medidas, imagens: Object.fromEntries(quadros.map((q) => [q.id, sha(readFileSync(q.arquivo))])),
    respostas: (['roteiro', 'quadros', 'movimento'] as const).map((parte) => ({ parte, descricoes: [], achados: [] })), agora: new Date().toISOString(),
  });
  writeFileSync(join(salas.pastaDeTrabalho(salaId), 'laudo.json'), JSON.stringify(l));
  return 'laudo.json';
}
/** Põe uma cartela na pasta de trabalho do pedido, como se o estúdio a tivesse produzido. */
export function cartela(salas: Salas, salaId: number, nome: string): string {
  copyFileSync(join(salas.raiz, CARTELAS, nome), join(salas.pastaDeTrabalho(salaId), nome));
  return nome;
}

function fazer(salas: Salas, salaId: number, p: Pendencia): void {
  const versoes = (estado: string): number[] => salas.verEstudio(salaId).pecas.find((x) => x.chave === p.chave)?.versoes.filter((v) => v.estado === estado).map((v) => v.id) ?? [];
  if (p.acao === 'registrar' || p.acao === 'refazer') { salas.registrarTarefa(salaId, p.chave, QUEM); return; }
  if (p.acao === 'anexar') {
    const nome = p.chave.replace(/^\w+:/, '').replace(/-\d+$/, '');
    versoes('gerando').forEach((v, i) => salas.anexar(salaId, v, cartela(salas, salaId, p.tipo === 'montagem' ? 'filme.mp4' : p.tipo === 'tomada' ? `${nome}.mp4` : `${nome}-${'abc'[i % 3]}.jpg`), 0));
    return;
  }
  if (p.acao === 'liberar') { if (p.tipo === 'previa') salas.liberarPrevia(salaId, QUEM); else salas.liberarEntrega(salaId, QUEM); return; }
  const prontas = versoes('conferencia');
  if (p.tipo === 'tomada' || p.tipo === 'montagem') for (const v of prontas) salas.conferirVideo(salaId, v, QUEM, [...CONFERENCIA[p.tipo]]);
  else if (p.tipo !== 'historia') salas.ligarLaudo(salaId, laudo(salas, salaId, prontas));
  salas.liberar(salaId, p.chave, QUEM);
}

/** Faz a parte do estúdio até ser a vez do cliente. Devolve quantos passos deu. */
export function encenar(salas: Salas, salaId: number): number {
  if (salas.verEstudio(salaId).modelo !== MODELO_DEMO) throw new Error('a encenação só existe para o pedido fictício');
  for (let passos = 0; passos < 200; passos++) {
    const p = salas.pendencias(salaId)[0];
    if (!p) return passos;
    fazer(salas, salaId, p);
  }
  throw new Error('a encenação não terminou');
}
