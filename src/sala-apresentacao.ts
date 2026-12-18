// O que o cliente lê sobre um modelo, por idioma e sem termo técnico. Fica em dados/sala/<modelo>/apresentacao.json.
import type { Modelo } from './modelo.ts';
import { campos, type Idioma } from './montagem.ts';

export interface Apresentacao {
  modelo: string;
  /** Imagens ao lado do arquivo, iguais para todos: a capa e uma por cena do estúdio. */
  capa: string;
  cenas: Record<string, string>;
  idiomas: Record<Idioma, {
    titulo: string; sinopse: string;
    textos: Record<string, { pergunta: string; ajuda: string; exemplo: string }>;
    papeis: Record<string, { nome: string; dica: string }>;
    /** Uma por clipe, na ordem da história. `{nome}` é trocado pelo texto do cliente. */
    momentos: Record<string, { titulo: string; texto: string }>;
    heroi?: string;
  }>;
}

/** Recusa apresentação que não acompanha o modelo: o cliente leria uma história diferente da que será feita. */
export function conferirApresentacao(a: Apresentacao, m: Modelo): void {
  const exigir = (ok: unknown, msg: string): void => { if (!ok) throw new Error(`apresentação de ${m.id}: ${msg}`); };
  const iguais = (x: object | undefined, y: object): boolean => Object.keys(x ?? {}).sort().join() === Object.keys(y).sort().join();
  exigir(a.modelo === m.id, `é de ${a.modelo}`);
  for (const i of m.idiomas) {
    const t = a.idiomas[i];
    exigir(t?.titulo && t.sinopse && iguais(t.textos, m.textos) && iguais(t.papeis, m.papeis) && iguais(t.momentos, m.clipes) && !t.heroi === !m.heroi, `${i} incompleto`);
    for (const c of Object.values(t!.momentos).flatMap((x) => campos(x.texto))) exigir(Object.hasOwn(m.textos, c), `{${c}} não existe`);
  }
  for (const [k, c] of Object.entries(m.clipes)) exigir(c.origem !== 'comum' || a.cenas[k], `falta a imagem de ${k}`);
}
