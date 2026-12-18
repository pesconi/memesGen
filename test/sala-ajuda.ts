import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Modelo } from '../src/modelo.ts';
import { encenar } from '../src/sala-demo.ts';
import { Salas } from '../src/sala.ts';

export const farol = (): Modelo => JSON.parse(readFileSync(new URL('../dados/modelos/farol.json', import.meta.url), 'utf8')) as Modelo;
/** Um JPEG de verdade (desenho do projeto), com outra impressão digital a cada `marca`. */
export const jpeg = (marca = ''): Buffer => Buffer.concat([readFileSync(new URL('../dados/sala/farol/mar.jpg', import.meta.url)), Buffer.from(marca)]);
export const TEXTOS = { familia: 'Quintela', mania: 'esquece as chaves' };
const DIA = 86_400_000;

/** Um estúdio inteiro numa pasta temporária, com relógio de mentira. */
export function estudio() {
  const raiz = mkdtempSync(join(tmpdir(), 'sala-'));
  cpSync(new URL('../dados/sala', import.meta.url), join(raiz, 'dados/sala'), { recursive: true });
  const cartelas = join(raiz, 'data/sala-cartelas');
  mkdirSync(cartelas, { recursive: true });
  for (const n of ['heroi', 'chegada', 'faroleiro', 'luz']) for (const l of 'abc') writeFileSync(join(cartelas, `${n}-${l}.jpg`), jpeg(n + l));
  for (const n of ['chegada', 'faroleiro', 'luz', 'filme']) writeFileSync(join(cartelas, `${n}.mp4`), Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from(`ftypisom${n}`), Buffer.alloc(900, 7)]));
  let agora = Date.parse('2026-12-18T12:00:00Z');
  const salas = new Salas({ pasta: join(raiz, 'data/sala'), raiz, relogio: () => new Date(agora) });
  salas.modelos.publicar(farol(), 'estúdio');
  const abrir = (tetoUsd = 15) => salas.abrir({ modelo: 'farol', titulo: 'Família Quintela', idioma: 'pt', uso: 'privado', tetoUsd });
  /** O cliente conta a história, autoriza as pessoas e manda as fotos. */
  const preencher = (id: number): void => {
    salas.salvarHistoria(id, TEXTOS);
    for (const papel of ['guia', 'companhia']) { salas.autorizar(id, papel, { apelido: 'Filomena', adulto: true, aceitou: true }); salas.receberFoto(id, papel, jpeg()); }
    salas.fecharPessoas(id);
  };
  const etapa = (id: number): string => { const e = salas.etapas(id).find((x) => x.estado === 'atual'); return e ? `${e.nome}:${e.vez}` : 'pronto'; };
  /** O cliente aprova a primeira opção de tudo o que está com ele. */
  const aprovar = (id: number): void => {
    const c = salas.verCliente(id), etapaAtual = etapa(id).split(':')[0];
    if (etapaAtual === 'historia') salas.aprovar(id, [c.textoNovo!.versao]);
    else if (etapaAtual === 'previa') salas.aprovarPrevia(id, c.previa!.base);
    else salas.aprovar(id, (etapaAtual === 'heroi' ? [c.heroi!] : etapaAtual === 'storyboard' ? c.quadros : [c.filme!]).map((q) => q.opcoes.find((o) => o.nova)?.versao).filter((v) => v !== undefined));
  };
  const ate = (id: number, alvo: string): void => {
    for (let i = 0; i < 20 && etapa(id) !== alvo; i++) if (etapa(id).endsWith('estudio')) encenar(salas, id); else aprovar(id);
    if (etapa(id) !== alvo) throw new Error(`parou em ${etapa(id)}, queria ${alvo}`);
  };
  return { raiz, salas, abrir, preencher, etapa, aprovar, ate, avancar: (dias: number) => { agora += dias * DIA; }, fim: () => { salas.fechar(); rmSync(raiz, { recursive: true, force: true }); } };
}
