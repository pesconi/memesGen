// Modelo aprovado com a pessoa de cada cliente. Só `chave` e `trocar` gastam, na ordem da receita, e o gasto seguinte espera a nota do anterior.
//
//   node scripts/receita.ts plano <receita.json>                                   o que troca, o que fica e quanto custa
//   node scripts/receita.ts preparar <receita.json> <pasta>                        corta do mestre os trechos que vão ao serviço e os quadros em que se fazem as imagens-chave (base-<trecho>.png)
//   node scripts/receita.ts chave <receita.json> <pasta> <trecho>                   PAGO: imagem-chave do trecho, das fotos da ficha
//   node scripts/receita.ts nota <receita.json> <pasta> <arquivo> <0-10> <quem>     semelhança com as fotos de chave-<trecho>.png ou cliente-<trecho>.mp4, por quem não fez; abaixo de 7 não segue
//   node scripts/receita.ts pedido <receita.json> <pasta>                          da <pasta>/ficha.json e das <pasta>/chave-<trecho>.png sai o pedido para o auditor; ficha incompleta para aqui
//   node scripts/receita.ts trocar <receita.json> <pasta> <trecho>                  PAGO: exige o laudo do auditor
//   node scripts/receita.ts montar <receita.json> <pasta> <saida.mp4>              põe os trechos do cliente (<pasta>/cliente-<id>.mp4) no mestre; o som é o do mestre
//   node scripts/receita.ts conferir <receita.json> <filme.mp4>                    contra o mestre, quadro a quadro; sai com 2 se não puder ser entregue
//   node scripts/receita.ts entregar <receita.json> <filme.mp4> <laudo.json> <pasta>   as cópias do cliente; só depois de todas as travas; exige <pasta>/semelhanca.json
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { conferirPedido, sha, type PedidoAuditoria } from '../src/auditor.ts';
import { exigirRevisao } from '../src/revisao-filme.ts';
import { avisoMeta, ClipeSemEncaixe, comparar, conferirFicha, conferirReceita, corteSeparado, engasgos, escolherQuadros, exigirLimite, exigirVez, mesmoQuadro, NOTA_SEMELHANCA, problemasSemelhanca, provaValida, pedidosChave, rostoDoTrecho, saltosNovos, segundosTrocados, situacao, textoChave, textoTroca, type Ficha, type Nota, type Receita, type Semelhanca, type Trecho } from '../src/receita.ts';
import { apagarBrilho, CHUTES, encaixar, julgarEntrada, quadrosDoEncaixe, registrar, type Imagem } from '../src/encaixe.ts';
import { CENA } from '../src/juiz.ts';
import { IMAGENS, MODELOS, custoEstimado, exigirClipeAuditado, gastoTotal, gerar, ladoMenorPng, lote } from './video-pago.ts';

const LADO = 90, ALTO = 160;
export function lerReceita(arq: string): Receita {
  const r = conferirReceita(JSON.parse(readFileSync(arq, 'utf8')) as Receita);
  if (!MODELOS[r.servico]) throw new Error(`serviço ${r.servico} não existe`);
  if (!IMAGENS[r.chaves.modelo]) throw new Error(`serviço de imagem ${r.chaves.modelo} não existe`);
  return r;
}
/** O mestre é o arquivo que o dono aprovou; outro arquivo com o mesmo nome não serve. */
export function exigirMestre(r: Receita): void {
  if (sha(readFileSync(r.mestre)) !== r.sha) throw new Error(`${r.mestre} não é o filme aprovado`);
}
const ff = (args: string[]) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { maxBuffer: 1 << 30 });
function lerQuadros(arq: string, fps: number, L = LADO, A = ALTO): Uint8Array[] {
  const b = ff(['-i', arq, '-vf', `fps=${fps},scale=${L}:${A}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'gray', '-']), n = L * A;
  return Array.from({ length: Math.floor(b.length / n) }, (_, i) => b.subarray(i * n, (i + 1) * n));
}
export const custoTrecho = (r: Receita, id: string) => { const t = r.trechos.find((x) => x.id === id)!; return custoEstimado(MODELOS[r.servico]!, (t.ate - t.de) / r.fps, false); };
export const custoPessoa = (r: Receita) => r.trechos.reduce((s, t) => s + custoTrecho(r, t.id), 0);
const custoChave = (r: Receita, t: Trecho) => IMAGENS[r.chaves.modelo]!.usd(4) + (corteSeparado(r, t) ? IMAGENS[r.chaves.modelo]!.usd(1) + IMAGENS[r.chaves.modelo]!.usd(2) : 0);
/** Tudo o que um cliente paga ao serviço se nada for refeito. */
export const custoCliente = (r: Receita) => custoPessoa(r) + r.trechos.reduce((s, t) => s + custoChave(r, t), 0);

export function preparar(r: Receita, pasta: string): void {
  exigirMestre(r); mkdirSync(pasta, { recursive: true });
  for (const t of r.trechos) {
    ff(['-i', r.mestre, '-an', '-vf', `trim=start_frame=${t.de}:end_frame=${t.ate},setpts=PTS-STARTPTS,scale=720:1280:flags=lanczos`, '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', `${pasta}/mestre-${t.id}.mp4`]);
    ff(['-i', r.mestre, '-vf', `select=eq(n\\,${t.chave.quadro})`, '-frames:v', '1', `${pasta}/base-${t.id}.png`]);
  }
}
export function lerFicha(pasta: string): Ficha {
  const f = JSON.parse(readFileSync(`${pasta}/ficha.json`, 'utf8')) as Ficha;
  conferirFicha(f, ladoMenorPng);
  return f;
}
const lerNotas = (pasta: string): Nota[] => (existsSync(`${pasta}/notas.json`) ? JSON.parse(readFileSync(`${pasta}/notas.json`, 'utf8')) as Nota[] : []);
const shaDe = (arq: string) => (existsSync(arq) ? sha(readFileSync(arq)) : undefined);
/** Última nota do arquivo como ele está agora. */
export const notaDe = (pasta: string, arquivo: string) => { const s = shaDe(`${pasta}/${arquivo}`); return s && lerNotas(pasta).findLast((n) => n.arquivo === arquivo && n.sha === s)?.nota; };
export const verSituacao = (pasta: string) => { const n = lerNotas(pasta); return (a: string) => situacao(n, a, shaDe(`${pasta}/${a}`)); };
export function darNota(r: Receita, pasta: string, arquivo: string, nota: number, quem: string): void {
  if (!r.trechos.some((t) => arquivo === `chave-${t.id}.png` || arquivo === `cliente-${t.id}.mp4`)) throw new Error(`${arquivo} não é imagem-chave nem clipe da receita`);
  if (!(nota >= 0 && nota <= 10) || !quem.trim()) throw new Error('nota de 0 a 10 e quem comparou');
  const s = shaDe(`${pasta}/${arquivo}`);
  if (!s) throw new Error(`${pasta}/${arquivo} não existe`);
  writeFileSync(`${pasta}/notas.json`, JSON.stringify([...lerNotas(pasta), { arquivo, sha: s, quem, nota }], null, 1));
  console.log(nota >= NOTA_SEMELHANCA ? `${arquivo}: aprovado` : `${arquivo}: reprovado; a próxima tentativa guarda este e faz outro`);
}
/** Confere a vez e avisa se passar da meta; o arquivo reprovado muda de nome, nunca é apagado. */
function liberarGasto(r: Receita, pasta: string, arquivo: string, antes: string[], usd: number): void {
  const de = verSituacao(pasta);
  exigirVez(arquivo, antes, de);
  exigirLimite(gastoTotal(`${pasta}/gastos.jsonl`), usd, lerFicha(pasta).limite);
  const faltam = r.trechos.filter((t) => arquivo !== `cliente-${t.id}.mp4` && de(`cliente-${t.id}.mp4`) !== 'aprovado');
  const aviso = avisoMeta(gastoTotal(`${pasta}/gastos.jsonl`), usd, faltam.reduce((s, t) => s + custoTrecho(r, t.id), 0), r.tetoCliente);
  if (aviso) console.log(aviso);
  guardarVelho(`${pasta}/${arquivo}`);
}
function guardarVelho(arq: string): void {
  if (!existsSync(arq)) return;
  let n = 1; const nome = () => arq.replace(/(\.\w+)$/, `-reprovado${n}$1`);
  while (existsSync(nome())) n++;
  renameSync(arq, nome());
}
const anteriores = (r: Receita, id: string) => r.chaves.ordem.slice(0, r.chaves.ordem.indexOf(id));
export async function fazerChave(r: Receita, pasta: string, id: string, correcao = ''): Promise<void> {
  const f = lerFicha(pasta), t = r.trechos.find((x) => x.id === id);
  if (!t) throw new Error(`trecho ${id} não existe`);
  if (!existsSync(`${pasta}/base-${id}.png`)) preparar(r, pasta);
  liberarGasto(r, pasta, `chave-${id}.png`, anteriores(r, id).map((x) => `chave-${x}.png`), custoChave(r, t));
  const pedidos = pedidosChave(r, t, f, pasta, correcao);
  for (const p of pedidos.slice(0, -1)) guardarVelho(p.saida);
  for (const p of pedidos) await lote({ livro: `${pasta}/gastos.jsonl`, teto: Infinity, video: [] }, [{ modelo: r.chaves.modelo, ...p }]);
  const arquivo = `chave-${id}.png`;
  writeFileSync(`${pasta}/textos.json`, JSON.stringify({ ...lerTextos(pasta), [arquivo]: { sha: shaDe(`${pasta}/${arquivo}`), texto: sha(textoChave(r, f, t)) } }, null, 1));
}
const lerTextos = (pasta: string): Record<string, { sha?: string; texto: string }> => (existsSync(`${pasta}/textos.json`) ? JSON.parse(readFileSync(`${pasta}/textos.json`, 'utf8')) : {});
/** Imagem-chave feita com outra ficha ou outra receita sai do caminho, sem contar como reprovada. Com o clipe já aprovado, fica: o vídeo pago vale. */
export function aposentarChave(r: Receita, pasta: string, id: string): boolean {
  const arquivo = `chave-${id}.png`, x = lerTextos(pasta)[arquivo], t = r.trechos.find((y) => y.id === id)!;
  if (!x || x.sha !== shaDe(`${pasta}/${arquivo}`) || verSituacao(pasta)(`cliente-${id}.mp4`) === 'aprovado' || x.texto === sha(textoChave(r, lerFicha(pasta), t))) return false;
  let n = 1; const nome = () => `${pasta}/chave-${id}-textoantigo${n}.png`;
  while (existsSync(nome())) n++;
  renameSync(`${pasta}/${arquivo}`, nome());
  return true;
}
/** Que imagem é cada nome usado no texto que vai ao serviço. */
const estadoTroca = (t: Trecho, ids: string[]) => ({ '@Video1': `o trecho ${t.id} inteiro do filme aprovado; mestre-${t.id} é o primeiro quadro dele`, '@Image1': ids[0]!, '@Element1': ids.slice(1).map((x) => (x.startsWith('chave-') ? `${x} (a mesma pessoa, vista de lado)` : x)).join(', ') });
/** Como um trecho trocado passa ao seguinte no filme montado. */
function passagem(r: Receita, i: number): string {
  const t = r.trechos[i]!, n = r.trechos[i + 1];
  if (!n) return 'último trecho trocado: depois dele o filme aprovado segue como está';
  if (n.de < t.ate && t.trocaNoCorte) return `corte visível do próprio filme aprovado no quadro ${n.de}: ali entra o trecho ${n.id}; o que este tem depois disso é sobra e não entra no filme`;
  if (n.de < t.ate) return `o trecho ${n.id} continua o mesmo plano a partir do quadro ${n.de}; o que este tem depois disso é sobra e não entra no filme`;
  return `entre este e o trecho ${n.id} o filme aprovado segue como está, sem rosto à vista`;
}
/** O que o revisor vê antes de pagar: as fotos, o começo e o fim de cada trecho do mestre e o texto que vai ao serviço. */
export function pedidoTroca(r: Receita, f: Ficha, pasta: string, shaDe: (arq: string) => string): PedidoAuditoria {
  const fotos = f.fotos.map((arquivo, i) => ({ id: `foto${i + 1}`, arquivo, pedido: 'Foto da pessoa que entra no filme: é dela o rosto, o cabelo e a barba', pessoas: ['cliente'] }));
  const chaves = r.trechos.map((t) => ({ id: `chave-${t.id}`, arquivo: `${pasta}/chave-${t.id}.png`, pedido: `Quadro ${t.chave.quadro} do filme aprovado já com a pessoa das fotos no traje: mesma pessoa, mesma cena, só os dois machucados do modelo`, pessoas: ['cliente'] }));
  const idDe = new Map([...fotos, ...chaves].map((x) => [x.arquivo, x.id]));
  return {
    pedido: `Trocar só a pessoa no filme aprovado (${r.modelo}). O vídeo do mestre vai inteiro ao serviço; as fotos dizem quem entra.`,
    historia: 'O filme já está aprovado pelo dono: câmera, tempo, luz, lugar, traje e ação não mudam. Muda só quem é o herói.',
    comum: 'Cada trecho é uma edição de vídeo: o serviço recebe o trecho inteiro do filme aprovado (@Video1), e dele vêm ação, câmera, expressão, pálpebras, luz e cortes. Aqui você vê só o primeiro quadro desse trecho (mestre-…), que não é o que se envia sozinho. @Image1 e @Element1 dizem apenas como é a pessoa que entra; em cada plano, "Estado" diz que imagem é cada um. Ação com vários momentos não é defeito: ela já existe pronta no vídeo. Não se corrige aqui a cena do mestre. Confira se as fotos são da mesma pessoa e nítidas, se o texto descreve essa pessoa e se algo no texto pode mudar a cena. A foto não precisa parecer com o quadro do mestre: a troca é o pedido.',
    pessoas: { cliente: `Adulto que autorizou o uso. Cabelo: ${f.cabelo}. Barba: ${f.barba}. Olhos: ${f.olhos}. Marcas: ${f.sinais}`, heroi_que_sai: 'Quem está no filme aprovado e vai ser trocado pelo cliente. Não precisa parecer com as fotos.' },
    alturaVideo: 1280,
    quadros: [...fotos, ...chaves, ...r.trechos.map((t) => ({ id: `mestre-${t.id}`, arquivo: `${pasta}/mestre-${t.id}.png`, pedido: `Primeiro quadro do trecho ${t.id} do filme aprovado, ainda com o herói que sai. O trecho todo: ${t.oQue}`, pessoas: ['heroi_que_sai'], aprovado: true }))],
    planos: r.trechos.map((t, i) => ({ id: t.id, segundos: (t.ate - t.de) / r.fps, acao: t.oQue, movimento: textoTroca(r, f, t), saida: 'Igual ao fim do trecho do mestre, com a pessoa nova', quadros: [`mestre-${t.id}`], rosto: rostoDoTrecho(t, f, pasta).map((a) => idDe.get(a)!), continuidade: estadoTroca(t, rostoDoTrecho(t, f, pasta).map((a) => idDe.get(a)!)), corte: passagem(r, i) })),
    anexos: r.trechos.map((t) => ({ arquivo: `${pasta}/mestre-${t.id}.mp4`, sha: shaDe(`${pasta}/mestre-${t.id}.mp4`), conferido: 'trecho do filme aprovado pelo dono, cortado pelo programa' })),
  };
}
/** Onde ficam o pedido ao auditor e o laudo dele. */
export const lugarPedido = (r: Receita, pasta: string) => { const ids = r.trechos.map((t) => t.id).join('-'); return { pedido: `${pasta}/pedido-${ids}.json`, auditoria: `${pasta}/auditoria-${ids}` }; };
export function fazerPedido(r: Receita, pasta: string): string {
  const f = lerFicha(pasta); preparar(r, pasta);
  const de = verSituacao(pasta), faltam = r.trechos.map((t) => `chave-${t.id}.png`).filter((a) => de(a) !== 'aprovado');
  if (faltam.length) throw new Error(`faltam imagens-chave aprovadas: ${faltam.map((a) => `${a} (${de(a)})`).join(', ')}`);
  for (const t of r.trechos) ff(['-i', `${pasta}/mestre-${t.id}.mp4`, '-frames:v', '1', `${pasta}/mestre-${t.id}.png`]);
  const p = pedidoTroca(r, f, pasta, (a) => sha(readFileSync(a))), saida = lugarPedido(r, pasta).pedido;
  conferirPedido(p); writeFileSync(saida, JSON.stringify(p, null, 1));
  return saida;
}
export async function trocar(r: Receita, pasta: string, id: string, correcao = ''): Promise<void> {
  const f = lerFicha(pasta), t = r.trechos.find((x) => x.id === id);
  if (!t) throw new Error(`trecho ${id} não existe`);
  const prod = { livro: `${pasta}/gastos.jsonl`, teto: Infinity, video: r.trechos.map((x) => `cliente-${x.id}`), modelosVideo: [r.servico], auditoria: { pedido: lugarPedido(r, pasta).pedido, laudo: `${lugarPedido(r, pasta).auditoria}/laudo.json` } };
  // O serviço de vídeo não garante texto acima de 2500 letras: a correção cede, a receita não
  const base = textoTroca(r, f, t), texto = base + correcao.slice(0, Math.max(0, 2500 - base.length));
  exigirClipeAuditado(prod, [`${pasta}/chave-${id}.png`, ...rostoDoTrecho(t, f, pasta)], texto);
  liberarGasto(r, pasta, `cliente-${id}.mp4`, [...r.trechos.map((x) => `chave-${x.id}.png`), ...anteriores(r, id).map((x) => `cliente-${x}.mp4`)], custoTrecho(r, id));
  await gerar(prod, r.servico, `${pasta}/chave-${id}.png`, `${pasta}/cliente-${id}.mp4`, (t.ate - t.de) / r.fps, texto, false, `${pasta}/mestre-${id}.mp4`, undefined, undefined, [], rostoDoTrecho(t, f, pasta));
}
const CL = 720, CA = 1280;
/** Quadros `de` a `ate` (fora) em cor, no tamanho do clipe. Sem passar por RGB: o clipe traz etiqueta de cor e o mestre não, e a conversão mudaria um deles. */
function lerCor(arq: string, fps: number, de: number, ate: number): Imagem[] {
  const b = ff(['-i', arq, '-vf', `fps=${fps},trim=start_frame=${de}:end_frame=${ate},setpts=PTS-STARTPTS,scale=${CL}:${CA}:flags=lanczos,format=yuv444p`, '-f', 'rawvideo', '-']), n = CL * CA;
  if (b.length !== (ate - de) * 3 * n) throw new Error(`${arq}: não tem os quadros ${de} a ${ate - 1}`);
  return Array.from({ length: ate - de }, (_, i) => { const p = (k: number) => Float32Array.from(b.subarray((i * 3 + k) * n, (i * 3 + k + 1) * n)); return { l: CL, a: CA, y: p(0), u: p(1), v: p(2) }; });
}
/** Quadros calculados pela montagem, a pôr no filme a partir de `de`. */
interface Remendo { de: number; quadros: Imagem[] }
/** Só mede e corrige o que a receita manda medir. Devolve também os quadros do clipe que entram depois do remendo. */
function remendar(r: Receita, t: Trecho, arq: string, q: number[]): { remendos: Remendo[]; inicio: number; q: number[]; entra: number } {
  const remendos: Remendo[] = [], n = t.usa ?? t.ate - t.de;
  let inicio = 0, entra = t.entra;
  if (t.brilho) {
    const b = apagarBrilho(lerCor(arq, r.fps, t.brilho[0] - t.de, t.brilho[1] - t.de));
    if (b) { remendos.push({ de: t.brilho[0] + b.de, quadros: b.quadros }); console.log(`trecho ${t.id}: o clarão some de uma vez no quadro ${t.brilho[0] + b.de}; passa a apagar aos poucos`); }
  }
  if (t.encaixe) {
    const e = t.encaixe, total = e.suave + e.funde, clipe = lerCor(arq, r.fps, 0, total), fim = Math.max(e.quadro + e.funde + 1, e.frente?.ate ?? 0), m = lerCor(r.mestre, r.fps, t.de, fim), mestre = (f: number) => m[f - t.de]!;
    const a = registrar(mestre(t.de), clipe[0]!, e.caixa, CHUTES), medida = `escala ${a.s.toFixed(3)}, lado ${a.dx.toFixed(0)}, altura ${a.dy.toFixed(0)}, erro ${a.erro.toFixed(2)}`, o = julgarEntrada(a);
    console.log(`trecho ${t.id}: entrada ${o} (${medida})`);
    if (o === 'recusar') throw new ClipeSemEncaixe(`trecho ${t.id}: na entrada, a pessoa está em outro lugar ou tamanho, ou há na tela coisas que o modelo não tem (${medida})`);
    if (o === 'encaixar') {
      const folha = e.frente ? ff(['-i', e.frente.recorte, '-f', 'rawvideo', '-pix_fmt', 'gray', '-']) : null, l = CL / 2, h = CA / 2;
      const recorte = (f: number) => { const k = f - e.quadro, x0 = (k % 6) * l, y0 = Math.floor(k / 6) * h, p = new Float32Array(l * h); for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) p[y * l + x] = folha![(y0 + y) * 6 * l + x0 + x]! / 255; return p; };
      remendos.push({ de: e.quadro, quadros: encaixar(e, clipe, mestre, recorte).quadros });
      inicio = e.quadro + total - t.de; entra = 0;
      q = quadrosDoEncaixe(e, t.de, q.length ? q : Array.from({ length: n }, (_, k) => k)).slice(inicio) as number[];
    }
  }
  return { remendos, inicio, q, entra };
}
export function montar(r: Receita, pasta: string, saida: string): void {
  exigirMestre(r);
  const f = r.fps, mestre = r.trechos.some((t) => t.acerto !== undefined) ? lerQuadros(r.mestre, f) : [], filtros: string[] = [], entradas: string[] = [], temp = mkdtempSync(`${tmpdir()}/montar-`);
  let camadas = 0;
  const camada = (entrada: string[], filtro: string, de: number) => {
    const i = ++camadas;
    entradas.push(...entrada);
    filtros.push(`[${i}:v]${filtro},setpts=PTS-STARTPTS+${de}/${f}/TB[t${i}];[m${i - 1}][t${i}]overlay=eof_action=pass:format=yuv420[m${i}]`);
  };
  try {
    for (const t of r.trechos) {
      const n = t.usa ?? t.ate - t.de, arq = `${pasta}/cliente-${t.id}.mp4`, x = remendar(r, t, arq, t.acerto === undefined && !t.cortes ? [] : escolherQuadros(t, mestre, lerQuadros(arq, f))), resta = n - x.inicio;
      const blocos: [number, number][] = [];
      for (const k of x.q) if (blocos.length && blocos.at(-1)![1] === k - 1) blocos.at(-1)![1] = k; else blocos.push([k, k]);
      if (x.q.length) console.log(`trecho ${t.id}: entram os quadros ${blocos.map(([a, b]) => (a === b ? a : `${a}-${b}`)).join(', ')} do clipe${x.inicio ? `, a partir do ${t.de + x.inicio} do filme` : ''}`);
      const escolha = x.q.length ? `,select='${blocos.map(([a, b]) => `between(n\,${a}\,${b})`).join('+')}',setpts=N/${f}/TB` : '';
      const fusao = `${x.entra ? `,fade=t=in:s=0:n=${x.entra}:alpha=1` : ''}${t.sai ? `,fade=t=out:s=${resta - t.sai}:n=${t.sai}:alpha=1` : ''}`, tamanho = `scale=${r.largura}:${r.altura}:flags=lanczos,format=yuva420p`;
      camada(['-i', arq], `fps=${f}${escolha},trim=end_frame=${resta},${tamanho}${fusao}`, t.de + x.inicio);
      for (const p of x.remendos) {
        const bruto = `${temp}/${camadas}.yuv`;
        writeFileSync(bruto, Buffer.concat(p.quadros.flatMap((o) => [o.y, o.u, o.v].map((c) => Buffer.from(Uint8ClampedArray.from(c).buffer)))));
        camada(['-f', 'rawvideo', '-pix_fmt', 'yuv444p', '-s', `${CL}x${CA}`, '-r', String(f), '-i', bruto], tamanho, p.de);
      }
    }
    ff(['-i', r.mestre, ...entradas, '-filter_complex', `[0:v]null[m0];${filtros.join(';')}`, '-map', `[m${camadas}]`, '-map', '0:a', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', saida]);
  } finally { rmSync(temp, { recursive: true, force: true }); }
}
/** Quadros do filme do cliente que são os do filme aprovado, medidos um a um: o que não mudou não se julga de novo. */
export const quadrosDoMestre = (r: Receita, arq: string): boolean[] => {
  const l = LADO * 2, a = ALTO * 2, m = lerQuadros(r.mestre, r.fps, l, a), f = lerQuadros(arq, r.fps, l, a);
  return f.map((q, i) => m.length === f.length && mesmoQuadro(m[i]!, q, l));
};
/** Trava da entrega de todo filme feito por receita. Vale junto com a revisão do filme (scripts/revisao-filme.ts). */
export function conferirContraMestre(r: Receita, arq: string): string[] {
  exigirMestre(r);
  const m = lerQuadros(r.mestre, r.fps), f = lerQuadros(arq, r.fps), t = (k: number) => `${(k / r.fps).toFixed(1)} s (quadro ${k})`;
  if (f.length !== r.quadros) return [`o filme tem ${f.length} quadros; o modelo tem ${r.quadros}`];
  return [...comparar(m, f, r, LADO).flatMap((j) => j.problemas.map((p) => `${t(j.de)}: ${p} (diferença ${j.diferenca.toFixed(1)}, ritmo ${j.ritmo.toFixed(2)})`)), ...saltosNovos(m, f, LADO).map((k) => `${t(k)}: algo muda de repente, e no modelo não`), ...engasgos(f).map((k) => `${t(k)}: quadro repetido no meio do movimento`)];
}

/** Confere um clipe sozinho sobre o filme aprovado, de graça, antes de pagar o juiz e o clipe seguinte. Os motivos vão em inglês: voltam no texto do gerador. */
export function conferirClipe(r: Receita, pasta: string, id: string): string[] {
  const so = { ...r, trechos: r.trechos.filter((t) => t.id === id) }, prova = `${pasta}/prova-${id}.mp4`;
  let p: string[];
  try { montar(so, pasta, prova); p = conferirContraMestre(so, prova); } catch (e) {
    if (!(e instanceof ClipeSemEncaixe)) throw e;
    p = [e.message];
  }
  if (p.length) console.log(`cliente-${id}.mp4 não encaixa no modelo:\n${p.map((x) => `- ${x}`).join('\n')}`);
  return p.length ? [`${CENA}keep the framing, camera distance, background, cape and speed of movement identical to @Video1, frame by frame`] : [];
}

/** O que o cliente recebe: Full HD para guardar e publicar, e uma cópia leve para mandar por mensagem. */
export function exportar(filme: string, pasta: string): string[] {
  mkdirSync(pasta, { recursive: true });
  const fim = ['-pix_fmt', 'yuv420p', '-map_metadata', '-1', '-movflags', '+faststart'], hd = `${pasta}/filme-full-hd.mp4`, leve = `${pasta}/filme-para-mensagem.mp4`;
  ff(['-i', filme, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-c:a', 'copy', ...fim, hd]);
  ff(['-i', filme, '-vf', 'scale=720:1280:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-maxrate', '3400k', '-bufsize', '6800k', '-c:a', 'aac', '-b:a', '128k', ...fim, leve]);
  return [hd, leve];
}
function exigirSemelhanca(r: Receita, filme: string, arq: string): void {
  if (!existsSync(arq)) throw new Error(`falta comparar a pessoa com as fotos: ${arq}`);
  const p = problemasSemelhanca(r, JSON.parse(readFileSync(arq, 'utf8')) as Semelhanca, sha(readFileSync(filme)));
  if (p.length) throw new Error(`não é a pessoa das fotos: ${p.join('; ')}`);
}
export function entregar(r: Receita, filme: string, laudo: string, pasta: string): string[] {
  if (!provaValida(r)) throw new Error('receita ainda não provada: nada feito por ela vai a cliente');
  exigirSemelhanca(r, filme, `${pasta}/semelhanca.json`);
  exigirRevisao(filme, laudo);
  const p = conferirContraMestre(r, filme);
  if (p.length) throw new Error(`filme diferente do modelo: ${p.slice(0, 3).join('; ')}`);
  return exportar(filme, pasta);
}

if (import.meta.main) {
  const [cmd, arq, x, y, z, w] = process.argv.slice(2);
  if (!cmd || !arq) throw new Error('uso: node scripts/receita.ts plano|preparar|chave|nota|pedido|trocar|montar|conferir|entregar <receita.json> ...');
  const r = lerReceita(arq);
  if (cmd === 'plano') {
    const s = segundosTrocados(r);
    console.log(`${r.modelo}: ${(r.quadros / r.fps).toFixed(1)} s; ${s} s trocam a pessoa, ${(r.quadros / r.fps - s).toFixed(1)} s e todo o som ficam. Por cliente: ${custoCliente(r).toFixed(2)} US$ se nada for refeito (${custoPessoa(r).toFixed(2)} de vídeo e ${(custoCliente(r) - custoPessoa(r)).toFixed(2)} de imagens); meta ${r.tetoCliente.toFixed(2)}. ${r.provada ? 'Receita provada.' : 'RECEITA AINDA NÃO PROVADA: não vender.'}`);
    for (const t of r.chaves.ordem.map((id) => r.trechos.find((q) => q.id === id)!)) console.log(`- ${t.id} (${custoTrecho(r, t.id).toFixed(2)} US$ a cada tentativa): quadros ${t.de} a ${t.ate - 1}: ${t.oQue}`);
  } else if (cmd === 'preparar' && x) preparar(r, x);
  else if (cmd === 'chave' && x && y) await fazerChave(r, x, y);
  else if (cmd === 'nota' && x && y && z && w) darNota(r, x, y, Number(z), w);
  else if (cmd === 'pedido' && x) console.log(fazerPedido(r, x));
  else if (cmd === 'trocar' && x && y) await trocar(r, x, y);
  else if (cmd === 'montar' && x && y) montar(r, x, y);
  else if (cmd === 'entregar' && x && y && z) console.log(entregar(r, x, y, z).join('\n'));
  else if (cmd === 'conferir' && x) {
    const p = conferirContraMestre(r, x);
    console.log(p.length ? `NÃO ENTREGAR:\n${p.map((l) => `- ${l}`).join('\n')}` : 'igual ao modelo aprovado, fora a pessoa');
    if (p.length) process.exitCode = 2;
  } else throw new Error('comando ou parâmetro faltando');
}
