// Monta um filme a partir de dados: modelo do estúdio + arquivo do pedido. Não gera imagem nem vídeo e não custa nada.
//
//   node scripts/montar.ts <modelo.json> <pedido.json> <saida>   grava <saida>-celular.mp4 e <saida>-1080x1920.mp4
//   node scripts/montar.ts tempos <modelo.json>                  mostra onde cada plano cai
//   node scripts/montar.ts selar <modelo.json>                   grava no modelo a impressão digital dos arquivos do estúdio
//
// pedido.json (fora do Git): { "idioma": "pt", "textos": { "familia": "Silva" }, "clipes": { "susto": "cenas/..." } }
// Todos os caminhos são relativos à raiz do projeto e não podem sair dela.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { dentroDaRaiz } from '../src/acabamento.ts';
import { linha } from '../src/montagem.ts';
import { montar } from '../src/montador.ts';
import { arquivosDoEstudio, conferirArquivos, conferirModelo, impressao, resolverFilme, type Modelo } from '../src/modelo.ts';
import { volume } from '../src/som.ts';

const RAIZ = resolve(import.meta.dirname, '..');
process.chdir(RAIZ);
const json = <T>(arq: string): T => JSON.parse(readFileSync(arq, 'utf8')) as T;
const [a, b, c] = process.argv.slice(2);

if (a === 'selar' && b) {
  const m = json<Modelo>(b);
  m.arquivos = {};
  for (const x of arquivosDoEstudio(m)) m.arquivos[x] = await impressao(dentroDaRaiz(RAIZ, x));
  conferirModelo(m);
  // Troca só o bloco de impressões, para não mexer na diagramação do arquivo.
  writeFileSync(b, readFileSync(b, 'utf8').replace(/"arquivos": \{[^}]*\}/, () => `"arquivos": ${JSON.stringify(m.arquivos, null, 4).replace(/\}$/, '  }')}`));
  console.log(`${Object.keys(m.arquivos).length} arquivos selados`);
} else if (a === 'tempos' && b) {
  const m = json<Modelo>(b), { fps } = m.montagem;
  for (const { p, em, n } of linha(m.montagem.planos)) console.log(`${(em / fps).toFixed(2)} s  ${p.id}  ${(n / fps).toFixed(2)} s  ${m.clipes[p.clipe]!.origem}`);
} else if (a && b && c) {
  const m = json<Modelo>(a), saida = dentroDaRaiz(RAIZ, c);
  const saidas = [{ largura: 720, arquivo: `${saida}-celular.mp4` }, { largura: 1080, arquivo: `${saida}-1080x1920.mp4` }];
  for (const s of saidas) if (existsSync(s.arquivo)) throw new Error(`${basename(s.arquivo)} já existe: escolha outro nome`);
  await conferirArquivos(m, RAIZ);
  montar(resolverFilme(m, json(b), RAIZ), saidas, `cenas/fabrica/tmp/${process.pid}`);
  for (const s of saidas) console.log(JSON.stringify({ saida: basename(s.arquivo), ...volume(s.arquivo) }));
} else {
  console.error('uso: node scripts/montar.ts <modelo.json> <pedido.json> <saida> | tempos <modelo.json> | selar <modelo.json>');
  process.exitCode = 1;
}
