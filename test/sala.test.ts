import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { sha } from '../src/auditor.ts';
import { conferirApresentacao } from '../src/sala-apresentacao.ts';
import { FotoRecusada, limparFoto } from '../src/sala-arquivos.ts';
import { cartela, encenar } from '../src/sala-demo.ts';
import { CONFERENCIA, ErroSala, type Alvo } from '../src/sala.ts';
// @ts-expect-error: a página é JavaScript puro, sem tipos
import { TEXTOS as PAGINA } from '../web/sala/textos.js';
import { valores } from '../src/orcamento.ts';
import { estudio, farol, jpeg, TEXTOS } from './sala-ajuda.ts';

const impressao = (arquivo: string): string => sha(readFileSync(arquivo));
const codigo = (c: string) => (e: unknown): boolean => { assert.ok(e instanceof ErroSala, String(e)); assert.equal(e.codigo, c); return true; };
const com = (f: (e: ReturnType<typeof estudio>) => void) => () => { const e = estudio(); try { f(e); } finally { e.fim(); } };

test('um pedido fictício vai do começo à entrega, e nada foi cobrado', com(({ salas, abrir, preencher, etapa, aprovar }) => {
  const { salaId: id } = abrir(), caminho = [etapa(id)];
  salas.salvarHistoria(id, TEXTOS); caminho.push(etapa(id));
  salas.salvarHistoria(id, { ...TEXTOS, familia: 'Quintela' });
  preencher(id); caminho.push(etapa(id));
  for (let i = 0; i < 12 && etapa(id) !== 'pronto'; i++) { if (etapa(id).endsWith('estudio')) encenar(salas, id); else aprovar(id); caminho.push(etapa(id)); }
  assert.deepEqual(caminho, ['historia:cliente', 'pessoas:cliente', 'heroi:estudio', 'heroi:cliente', 'storyboard:estudio', 'storyboard:cliente', 'previa:estudio', 'previa:cliente', 'filme:estudio', 'filme:cliente', 'entrega:estudio', 'pronto']);
  // Entregue: reabrir é conversa com o estúdio, não um toque na página.
  assert.throws(() => salas.preverMudanca(id, { tipo: 'textos', textos: TEXTOS }), codigo('ja_entregue'));
  const { saldo } = salas.verEstudio(id);
  assert.deepEqual([saldo.cobrado, saldo.reservado], [0, 0]);
  assert.ok(salas.verCliente(id).entregue);
  assert.equal(salas.etapas(id).find((e) => e.nome === 'pagamento')!.estado, 'desligada');
}));

test('o cliente escolhe por letra entre três opções, que custam o mesmo que o modelo previa', com(({ salas, abrir, preencher, ate }) => {
  const { salaId: id } = abrir();
  preencher(id);
  const antes = salas.pendencias(id);
  assert.deepEqual(antes.map((p) => [p.chave, p.acao, p.custoUsd]), [['heroi', 'registrar', 0.12]]);
  const t = salas.registrarTarefa(id, 'heroi', 'Ana');
  assert.equal(t.versoes.length, 3);
  assert.equal(t.fotos, 2);
  assert.equal(salas.verEstudio(id).saldo.reservado, 0.12);
  ate(id, 'heroi:cliente');
  const { opcoes } = salas.verCliente(id).heroi!;
  assert.equal(opcoes.length, 3);
  salas.aprovar(id, [opcoes[1]!.versao]);
  assert.deepEqual(salas.verCliente(id).heroi!.opcoes, [{ versao: opcoes[1]!.versao, nova: false }]);
  assert.throws(() => salas.aprovar(id, [opcoes[0]!.versao]), codigo('nao_existe'));
}));

test('nada chega ao cliente sem laudo aprovado do arquivo exato e sem a liberação', com(({ raiz, salas, abrir, preencher, ate }) => {
  const { salaId: id } = abrir();
  preencher(id);
  const { versoes } = salas.registrarTarefa(id, 'heroi', 'Ana');
  assert.throws(() => salas.anexar(id, versoes[0]!, '../fora.jpg'), /fora d/);
  // Só da pasta de trabalho do pedido: é ela que some quando o pedido é apagado.
  assert.throws(() => salas.anexar(id, versoes[0]!, join(raiz, 'data/sala-cartelas/heroi-a.jpg')), /fora d|absolut/);
  assert.throws(() => salas.anexar(id, versoes[0]!, cartela(salas, id, 'filme.mp4')), codigo('arquivo'));
  versoes.forEach((v, i) => salas.anexar(id, v, cartela(salas, id, `heroi-${'abc'[i]}.jpg`), 0));
  assert.equal(salas.verCliente(id).heroi, null);
  for (const v of versoes) assert.throws(() => salas.arquivoParaCliente(id, v), codigo('nao_existe'));
  assert.throws(() => salas.liberar(id, 'heroi', 'Ana'), codigo('laudo'));
  assert.throws(() => salas.conferirVideo(id, versoes[0]!, 'Ana', [...CONFERENCIA.montagem]), codigo('laudo'));

  // Um laudo com defeito grave liga, mas não abre a porta, mesmo que alguém escreva "liberado".
  encenar(salas, id);
  const laudo = JSON.parse(readFileSync(join(raiz, 'data/sala/pedidos', String(id), 'trabalho/laudo.json'), 'utf8')) as { achados: unknown[] };
  ate(id, 'storyboard:estudio');
  const q = salas.registrarTarefa(id, 'quadro:luz-1', 'Ana').versoes;
  q.forEach((v, i) => salas.anexar(id, v, cartela(salas, id, `luz-${'abc'[i]}.jpg`), 0));
  writeFileSync(join(salas.pastaDeTrabalho(id), 'grave.json'), JSON.stringify({ ...laudo, liberado: true, imagens: Object.fromEntries(q.map((v) => [v, impressao(salas.arquivoParaEstudio(id, v))])), achados: [{ alvo: 'x', porta: 'storyboard', categoria: 'anatomia', gravidade: 'grave', vejo: 'três mãos', problema: 'p', conserto: { tipo: 'imagem', como: 'c' } }] }));
  assert.deepEqual(salas.ligarLaudo(id, 'grave.json').ok, false);
  assert.throws(() => salas.liberar(id, 'quadro:luz-1', 'Ana'), codigo('laudo'));
  assert.deepEqual(salas.verCliente(id).quadros, [], 'o cliente só recebe as imagens todas juntas');

  // Trocar o arquivo no disco depois do laudo também fecha a porta.
  writeFileSync(join(salas.pastaDeTrabalho(id), 'bom.json'), JSON.stringify({ ...laudo, imagens: Object.fromEntries(q.map((v) => [v, impressao(salas.arquivoParaEstudio(id, v))])) }));
  assert.ok(salas.ligarLaudo(id, 'bom.json').ok);
  writeFileSync(salas.arquivoParaEstudio(id, q[0]!), jpeg('trocada'));
  assert.throws(() => salas.liberar(id, 'quadro:luz-1', 'Ana'), codigo('laudo'));
}));

test('toda mudança diz antes o que refaz e se tem custo, e só vale se a pessoa viu isso', com(({ salas, abrir, preencher, ate, etapa }) => {
  const { salaId: id } = abrir();
  preencher(id);
  ate(id, 'storyboard:cliente');
  const luz = (): number => salas.verCliente(id).quadros.find((q) => q.chave === 'quadro:luz-1')!.opcoes.at(-1)!.versao;
  const alvo: Alvo = { tipo: 'imagem', versao: luz(), x: 0.4, y: 0.7, motivo: 'o casaco é verde' };
  const e = salas.preverMudanca(id, alvo);
  assert.deepEqual([e.imagens, e.cenas, e.filme, e.custo, e.decidir], [1, 0, false, 'estudio', false]);
  assert.throws(() => salas.pedirMudanca(id, alvo, 'outra'), codigo('mudou'));
  // A assinatura do pedido é feita com os custos e dá para adivinhar; a página recebe só um selo com segredo.
  const interna = salas.pedidos.prever(1, [{ chave: 'quadro:luz-1', opcoes: farol().producao.variantes, custoUsd: valores().imagemClienteUsd }]).assinatura;
  assert.notEqual(e.assinatura, interna);
  assert.throws(() => salas.pedirMudanca(id, alvo, interna), codigo('mudou'));
  salas.pedirMudanca(id, alvo, e.assinatura);
  assert.throws(() => salas.preverMudanca(id, alvo), codigo('em_ajuste'));
  // O estúdio recebe o motivo, o ponto e em qual das opções a pessoa tocou.
  const m = salas.verEstudio(id).mudancas[0]!;
  assert.deepEqual([m.motivo, m.versao, m.x, m.y], ['o casaco é verde', alvo.versao, 0.4, 0.7]);
  assert.equal(salas.verCliente(id).mudancaRecebida, true);

  ate(id, 'filme:cliente');
  // Uma imagem com o filme pronto refaz a cena e o filme; a fala com a mania refaz só a cena dela.
  const depois = salas.preverMudanca(id, { ...alvo, versao: luz() });
  assert.deepEqual([depois.imagens, depois.cenas, depois.filme], [1, 1, true]);
  const fala = salas.preverMudanca(id, { tipo: 'textos', textos: { ...TEXTOS, mania: 'perde a chave' } });
  assert.deepEqual([fala.imagens, fala.cenas, fala.filme, fala.custo], [0, 1, true, 'estudio']);
  const nome = salas.preverMudanca(id, { tipo: 'textos', textos: { ...TEXTOS, familia: 'Souza' } });
  assert.deepEqual([nome.imagens, nome.cenas, nome.filme, nome.custo], [0, 0, true, 'nenhum']);
  assert.equal(etapa(id), 'filme:cliente', 'prever não grava nada');
}));

test('apontar um segundo do filme acha a cena certa; cena do estúdio vai para uma pessoa decidir', com(({ salas, abrir, preencher, ate, etapa }) => {
  const { salaId: id } = abrir();
  preencher(id);
  ate(id, 'filme:cliente');
  const no = (segundo: number, que: 'cena' | 'resto' = 'cena'): Alvo => ({ tipo: 'filme', segundo, que, motivo: 'ele sumiu' });
  assert.deepEqual([salas.preverMudanca(id, no(5)).cenas, salas.preverMudanca(id, no(5)).custo], [1, 'estudio']);
  assert.deepEqual([salas.preverMudanca(id, no(5, 'resto')).cenas, salas.preverMudanca(id, no(5, 'resto')).custo], [0, 'nenhum']);
  assert.equal(salas.preverMudanca(id, no(1)).decidir, true);
  salas.pedirMudanca(id, no(1), 'decidir');
  assert.equal(salas.listar()[0]!.decidir, 1);
  assert.ok(salas.verCliente(id).emAnalise);

  salas.pedirMudanca(id, no(5), salas.preverMudanca(id, no(5)).assinatura);
  assert.equal(salas.mudancas(id)[0]!.chave, 'tomada:chegada');
  assert.equal(etapa(id), 'filme:estudio');
  const antigo = salas.verCliente(id).filme!.opcoes[0]!.versao;
  ate(id, 'filme:cliente');
  assert.notEqual(salas.verCliente(id).filme!.opcoes[0]!.versao, antigo, 'a cena nova refez o filme');
  ate(id, 'pronto');
}));

test('texto novo passa pela leitura do estúdio e pela aprovação do cliente; recusado, o antigo continua', com(({ salas, abrir, preencher, ate, etapa }) => {
  const { salaId: id } = abrir();
  preencher(id);
  ate(id, 'heroi:cliente');
  const pedir = (familia: string): void => { const a: Alvo = { tipo: 'textos', textos: { ...TEXTOS, familia } }; salas.pedirMudanca(id, a, salas.preverMudanca(id, a).assinatura); };
  pedir('Feio');
  assert.equal(etapa(id), 'historia:estudio');
  const v = salas.verEstudio(id).pecas.find((p) => p.chave === 'historia')!.versoes.at(-1)!;
  salas.reprovar(id, v.id, 'Ana');
  assert.equal(etapa(id), 'heroi:cliente');
  assert.equal(salas.verCliente(id).textoRecusado, true);
  pedir('Souza');
  salas.liberar(id, 'historia', 'Ana');
  assert.equal(salas.verCliente(id).campos[0]!.valor, 'Quintela');
  assert.equal(salas.verCliente(id).textoNovo!.textos.familia, 'Souza');
  salas.aprovar(id, [salas.verCliente(id).textoNovo!.versao]);
  assert.equal(salas.verCliente(id).campos[0]!.valor, 'Souza');
  pedir('Lima');
  salas.liberar(id, 'historia', 'Ana');
  salas.manterTexto(id);
  assert.equal(salas.verCliente(id).campos[0]!.valor, 'Souza');
  ate(id, 'pronto');
}));

test('sem dinheiro no teto, a tarefa é recusada e a mudança do cliente vira pergunta ao estúdio', com(({ salas, abrir, preencher, ate }) => {
  const { salaId: id } = abrir(0.1);
  preencher(id);
  assert.throws(() => salas.registrarTarefa(id, 'heroi', 'Ana'), /teto/);
  salas.definirTeto(id, 0.5, 'Ana');
  salas.registrarTarefa(id, 'heroi', 'Ana').versoes.forEach((v, i) => salas.anexar(id, v, cartela(salas, id, `heroi-${'abc'[i]}.jpg`), 0.04));
  ate(id, 'heroi:cliente');
  const a: Alvo = { tipo: 'imagem', versao: salas.verCliente(id).heroi!.opcoes[0]!.versao, motivo: 'outra luz' }, e = salas.preverMudanca(id, a);
  assert.equal(e.decidir, true);
  salas.pedirMudanca(id, a, e.assinatura);
  assert.equal(salas.mudancas(id)[0]!.estado, 'decidir');
  assert.equal(salas.verCliente(id).heroi!.emAjuste, false);
  salas.resolverMudanca(id, salas.mudancas(id)[0]!.id);
  assert.equal(salas.verCliente(id).emAnalise, false);
}));

test('vídeo só vira tarefa depois da prévia aprovada', com(({ salas, abrir, preencher, ate }) => {
  const { salaId: id } = abrir();
  preencher(id);
  ate(id, 'previa:cliente');
  assert.throws(() => salas.registrarTarefa(id, 'tomada:luz', 'Ana'), codigo('cedo'));
  assert.throws(() => salas.aprovarPrevia(id, 'x'), codigo('mudou'));
  ate(id, 'filme:estudio');
  assert.doesNotThrow(() => salas.registrarTarefa(id, 'tomada:luz', 'Ana'));
}));

test('pessoa: só adulto, com autorização antes da primeira foto', com(({ salas, abrir, raiz }) => {
  const { salaId: id } = abrir();
  assert.throws(() => salas.autorizar(id, 'guia', { apelido: 'Bia', adulto: true, aceitou: true }), codigo('cedo'));
  salas.salvarHistoria(id, TEXTOS);
  assert.throws(() => salas.receberFoto(id, 'guia', jpeg()), codigo('falta_autorizacao'));
  assert.throws(() => salas.autorizar(id, 'guia', { apelido: 'Bia', adulto: false, aceitou: true }), codigo('so_adultos'));
  assert.throws(() => salas.autorizar(id, 'guia', { apelido: 'Bia', adulto: true, aceitou: false }), codigo('falta_autorizacao'));
  assert.throws(() => salas.autorizar(id, '__proto__', { apelido: 'Bia', adulto: true, aceitou: true }), codigo('nao_existe'));
  assert.throws(() => salas.autorizar(id, 'guia', { apelido: '<b>', adulto: true, aceitou: true }), codigo('nome_invalido'));
  salas.autorizar(id, 'guia', { apelido: 'Bia', adulto: true, aceitou: true });
  for (let i = 0; i < 6; i++) salas.receberFoto(id, 'guia', jpeg());
  assert.throws(() => salas.receberFoto(id, 'guia', jpeg()), codigo('fotos_demais'));
  assert.throws(() => salas.fecharPessoas(id), codigo('faltam_fotos'));
  const pasta = join(raiz, 'data/sala/pedidos', String(id), 'fotos');
  salas.tirarFoto(id, salas.verCliente(id).pessoas[0]!.fotos[0]!);
  assert.equal(readdirSync(pasta).length, 5);
  salas.tirarPessoa(id, 'guia');
  assert.equal(readdirSync(pasta).length, 0);
  assert.equal(salas.verCliente(id).pessoas[0]!.autorizada, false);
}));

test('foto: só JPEG inteiro, no tamanho certo, e sai sem metadados nem carona', () => {
  const boa = jpeg(), exif = Buffer.concat([Buffer.from([0xff, 0xe1, 0, 12]), Buffer.from('GPS-aqui!!')]);
  const suja = Buffer.concat([boa.subarray(0, 2), exif, boa.subarray(2), Buffer.from('<script>carona</script>')]);
  const limpa = limparFoto(suja);
  assert.ok(!limpa.includes('GPS-aqui') && !limpa.includes('carona'));
  assert.deepEqual(limpa, limparFoto(boa));
  // Dados escondidos nos blocos que costumam trazer cor também saem.
  const bloco = (m: number, s: string): Buffer => { const c = Buffer.from(s, 'latin1'), h = Buffer.from([0xff, m, 0, 0]); h.writeUInt16BE(c.length + 2, 2); return Buffer.concat([h, c]); };
  const escondida = limparFoto(Buffer.concat([boa.subarray(0, 2), bloco(0xe0, 'JFXX\0segredo-a'), bloco(0xe0, 'JFIF\0\x01\x01\0\0\x01\0\x01\x05\x05segredo-b'), bloco(0xe2, 'MPF\0segredo-c'), bloco(0xee, 'segredo-d'), boa.subarray(2)]));
  assert.ok(!escondida.includes('segredo'));
  const recusa = (b: Buffer, c: string): void => { assert.throws(() => limparFoto(b), (e) => e instanceof FotoRecusada && e.codigo === c); };
  recusa(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>'.padEnd(200)), 'foto_tipo');
  recusa(boa.subarray(0, 600), 'foto_tipo');
  recusa(Buffer.concat([Buffer.from([0xff, 0xd8]), Buffer.alloc(500, 0xff)]), 'foto_tipo');
  recusa(Buffer.alloc(12_000_001, 0xff), 'foto_grande');
  const tamanho = (l: number): Buffer => { const b = Buffer.from(boa); const i = b.findIndex((x, n) => x === 0xff && [0xc0, 0xc2].includes(b[n + 1]!) && b.readUInt16BE(n + 7) === 720); b.writeUInt16BE(l, i + 7); return b; };
  recusa(tamanho(100), 'foto_pequena');
  recusa(tamanho(20_000), 'foto_dimensao');
});

test('em 30 dias some tudo: fotos, imagens, filme, nomes, textos e link', com(({ raiz, salas, abrir, preencher, ate, avancar }) => {
  const { salaId: id, codigo: c } = abrir(), outro = abrir();
  preencher(id);
  ate(id, 'pronto');
  avancar(20);
  salas.salvarHistoria(outro.salaId, TEXTOS);
  assert.equal(salas.apagarVencidos(), 0);
  avancar(11);
  assert.equal(salas.apagarVencidos(), 1);
  assert.equal(existsSync(join(raiz, 'data/sala/pedidos', String(id))), false);
  assert.equal(salas.links.abrir(c), undefined);
  assert.throws(() => salas.verCliente(id), codigo('nao_existe'));
  assert.throws(() => salas.verEstudio(id), codigo('nao_existe'));
  assert.equal(salas.listar().length, 1, 'o outro pedido continua');
  salas.apagar(outro.salaId);
  // Nem nos bancos: o nome, a mania e o apelido não aparecem em byte nenhum.
  for (const f of readdirSync(join(raiz, 'data/sala')).filter((x) => x.includes('.db'))) {
    const b = readFileSync(join(raiz, 'data/sala', f));
    for (const s of ['Quintela', 'esquece', 'Filomena']) assert.ok(!b.includes(s), `${s} ficou em ${f}`);
  }
}));

test('link: código longo, que o banco não guarda, com validade e cancelamento', com(({ raiz, salas, abrir, avancar }) => {
  const a = abrir(), b = abrir();
  assert.match(a.codigo, /^[A-Za-z0-9_-]{43}$/);
  assert.notEqual(a.codigo, b.codigo);
  assert.equal(salas.links.abrir(a.codigo), a.salaId);
  for (const f of readdirSync(join(raiz, 'data/sala')).filter((x) => x.includes('.db'))) assert.ok(!readFileSync(join(raiz, 'data/sala', f)).includes(a.codigo));
  const novo = salas.novoLink(a.salaId, 5);
  salas.links.cancelar(a.salaId, salas.links.listar(a.salaId).at(-1)!.id);
  assert.equal(salas.links.abrir(a.codigo), undefined);
  assert.equal(salas.links.abrir(novo.codigo), a.salaId);
  avancar(5);
  assert.equal(salas.links.abrir(novo.codigo), undefined);
  assert.equal(salas.links.abrir(b.codigo), b.salaId);
  assert.deepEqual(salas.links.listar(a.salaId).map((l) => l.estado), ['vencido', 'cancelado']);
  for (const ruim of ['', 'x', `${b.codigo}x`, "' OR 1=1 --"]) assert.equal(salas.links.abrir(ruim), undefined);
  assert.throws(() => salas.novoLink(a.salaId, 91), /1 a 90/);
}));

test('textos da página e do filme existem inteiros em português e em inglês', () => {
  const formas = (o: object, antes = ''): string[] => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? formas(v as object, `${antes}${k}.`) : [`${antes}${k}:${typeof v}`])).sort();
  assert.deepEqual(formas(PAGINA.en), formas(PAGINA.pt));
  const tecnicos = /\b(storyboard|prompt|workflow|render|token|upload|frame|montagem|tomada|quadro-chave|laudo)\b/i;
  const frases = (o: object): string[] => Object.values(o).flatMap((v) => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? frases(v as object) : []));
  assert.deepEqual(frases(PAGINA).filter((f) => tecnicos.test(f)), []);
  const a = JSON.parse(readFileSync(new URL('../dados/sala/farol/apresentacao.json', import.meta.url), 'utf8'));
  assert.doesNotThrow(() => conferirApresentacao(a, farol()));
  delete a.idiomas.en.momentos.luz;
  assert.throws(() => conferirApresentacao(a, farol()), /en incompleto/);
});
