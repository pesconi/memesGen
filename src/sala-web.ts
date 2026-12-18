// Os dois servidores da Sala do Filme. São separados de propósito: se um dia a sala do cliente for para a internet, o
// painel continua sem caminho até lá.
// - Cliente: tudo fica atrás do código do link (/s/<código>/…). Sem código válido, a resposta é sempre a mesma.
// - Painel: só 127.0.0.1, e recusa página de outro endereço que tente usá-lo pelo navegador.
import { createReadStream, readFileSync, statSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { extname } from 'node:path';
import { TetoExcedido } from './gastos.ts';
import { FOTO_MAX_BYTES, FotoRecusada, TIPO_HTTP, type Midia } from './sala-arquivos.ts';
import { encenar } from './sala-demo.ts';
import { ErroSala, type Alvo, type Salas } from './sala.ts';

const PAGINAS = new URL('../web/sala/', import.meta.url);
const ESTATICOS: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
const CORPO_MAX = 20_000;
const SEGURANCA = {
  'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; media-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'cross-origin-resource-policy': 'same-origin', 'cross-origin-opener-policy': 'same-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()', 'x-robots-tag': 'noindex, nofollow', 'cache-control': 'private, no-store',
};

class ErroHttp extends Error { status: number; constructor(status: number, codigo: string) { super(codigo); this.status = status; } }

function json(res: ServerResponse, status: number, o: unknown): void {
  res.writeHead(status, { ...SEGURANCA, 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(o));
}
function estatico(res: ServerResponse, nome: string, status = 200): void {
  res.writeHead(status, { ...SEGURANCA, 'content-type': ESTATICOS[extname(nome)]! });
  res.end(readFileSync(new URL(nome, PAGINAS)));
}
async function ler(req: IncomingMessage, max: number): Promise<Buffer> {
  if (Number(req.headers['content-length'] ?? 0) > max) throw new ErroHttp(413, 'grande');
  const partes: Buffer[] = [];
  let n = 0;
  for await (const b of req) { n += (b as Buffer).length; if (n > max) throw new ErroHttp(413, 'grande'); partes.push(b as Buffer); }
  return Buffer.concat(partes);
}
/** Exige `application/json`: um formulário de outra página não consegue mandar isto sem o navegador perguntar antes. */
async function lerJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  if (!/^application\/json\b/.test(req.headers['content-type'] ?? '')) throw new ErroHttp(415, 'tipo');
  try {
    const o = JSON.parse((await ler(req, CORPO_MAX)).toString('utf8')) as unknown;
    if (o && typeof o === 'object' && !Array.isArray(o)) return o as Record<string, unknown>;
  } catch (e) { if (e instanceof ErroHttp) throw e; }
  throw new ErroHttp(400, 'json');
}
/** Manda imagem ou vídeo, com suporte a trecho: sem ele o iPhone não toca o filme. */
function midia(req: IncomingMessage, res: ServerResponse, arquivo: string, baixar?: string): void {
  const total = statSync(arquivo).size, tipo = TIPO_HTTP[extname(arquivo).slice(1) as Midia];
  if (!tipo) throw new ErroHttp(404, 'nao_existe');
  const cab = { ...SEGURANCA, 'content-type': tipo, 'accept-ranges': 'bytes', ...(baixar && { 'content-disposition': `attachment; filename="${baixar}"` }) };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
  let de = 0, ate = total - 1;
  if (m && (m[1] || m[2])) {
    if (m[1]) { de = Number(m[1]); if (m[2]) ate = Math.min(ate, Number(m[2])); } else de = Math.max(0, total - Number(m[2]));
    if (de > ate) { res.writeHead(416, { ...SEGURANCA, 'content-range': `bytes */${total}` }); res.end(); return; }
    res.writeHead(206, { ...cab, 'content-range': `bytes ${de}-${ate}/${total}`, 'content-length': ate - de + 1 });
  } else res.writeHead(200, { ...cab, 'content-length': total });
  const s = createReadStream(arquivo, { start: de, end: ate });
  s.on('error', () => res.destroy());
  res.on('close', () => s.destroy());
  s.pipe(res);
}
const inteiro = (v: unknown): number => { const n = typeof v === 'string' && /^\d{1,12}$/.test(v) ? Number(v) : v; if (!Number.isSafeInteger(n)) throw new ErroHttp(404, 'nao_existe'); return n as number; };

/** Recusa esperada vira código curto; o resto vai para o registro do PC, sem dados da pessoa, e sai como "erro". */
function responderErro(res: ServerResponse, e: unknown, painel: boolean): void {
  if (res.headersSent) { res.destroy(); return; }
  if (e instanceof ErroHttp) return json(res, e.status, { erro: e.message });
  if (e instanceof FotoRecusada) return json(res, 400, { erro: e.codigo });
  if (e instanceof ErroSala) return json(res, e.codigo === 'nao_existe' ? 404 : 409, { erro: e.codigo, ...(painel && { mensagem: e.message }) });
  if (painel) return json(res, e instanceof TetoExcedido ? 409 : 400, { erro: 'recusado', mensagem: String((e as Error).message ?? e) });
  console.error('sala:', (e as Error).stack?.split('\n').slice(0, 3).join(' | ') ?? 'erro');
  json(res, 500, { erro: 'erro' });
}

// ---------- cliente ----------

const JANELA_MS = 10 * 60_000, ERRADOS_MAX = 30;
/** Freia quem tenta códigos ao acaso. Código certo passa sempre, para ninguém trancar o cliente por fora. */
class Freio {
  private erros = new Map<string, { n: number; ate: number }>();
  errou(ip: string): boolean {
    const agora = Date.now();
    if (this.erros.size > 5000) for (const [k, v] of this.erros) if (v.ate <= agora) this.erros.delete(k);
    const e = this.erros.get(ip);
    if (!e || e.ate <= agora) { this.erros.set(ip, { n: 1, ate: agora + JANELA_MS }); return false; }
    return ++e.n > ERRADOS_MAX;
  }
}

export function servidorCliente(salas: Salas): Server {
  const freio = new Freio();
  const s = createServer(async (req, res) => {
    try {
      const p = new URL(req.url ?? '/', 'http://sala').pathname.split('/').filter(Boolean), metodo = req.method ?? '';
      if (metodo === 'GET' && p[0] === 'pagina' && p.length === 2 && ['sala.css', 'sala.js', 'textos.js'].includes(p[1]!)) return estatico(res, p[1]!);
      const id = p[0] === 's' && p[1] ? salas.links.abrir(p[1]) : undefined;
      if (id === undefined) {
        if (freio.errou(req.socket.remoteAddress ?? '')) return json(res, 429, { erro: 'muitas_tentativas' });
        return metodo === 'GET' && p.length <= 2 ? estatico(res, 'fechado.html', 404) : json(res, 404, { erro: 'link' });
      }
      const [, , area, a, b, c] = p;
      if (metodo === 'GET') {
        if (p.length === 2) return estatico(res, 'sala.html');
        if (area === 'estado' && p.length === 3) return json(res, 200, salas.verCliente(id));
        if (area === 'arquivo' && p.length === 4) return midia(req, res, salas.arquivoParaCliente(id, inteiro(a)));
        if (area === 'baixar' && p.length === 3) {
          const { entregue } = salas.verCliente(id);
          if (!entregue) throw new ErroHttp(404, 'nao_existe');
          return midia(req, res, salas.arquivoParaCliente(id, entregue), 'filme.mp4');
        }
        if (area === 'foto' && p.length === 4) return midia(req, res, salas.fotoParaCliente(id, inteiro(a)));
        if (area === 'cena' && p.length === 4) return midia(req, res, salas.imagemDoModelo(id, a!));
        throw new ErroHttp(404, 'nao_existe');
      }
      if (metodo !== 'POST') throw new ErroHttp(405, 'metodo');
      if (area === 'pessoas' && b === 'fotos' && p.length === 5) {
        if (req.headers['content-type'] !== 'image/jpeg') throw new FotoRecusada('foto_tipo');
        salas.receberFoto(id, a!, await ler(req, FOTO_MAX_BYTES));
        return json(res, 201, salas.verCliente(id));
      }
      const d = await lerJson(req), rota = p.slice(2).join('/');
      if (rota === 'historia') salas.salvarHistoria(id, d.textos as Record<string, string>);
      else if (rota === 'pessoas/fechar') salas.fecharPessoas(id);
      else if (area === 'pessoas' && b === 'autorizar' && p.length === 5) salas.autorizar(id, a!, d as { apelido: string; adulto: boolean; aceitou: boolean });
      else if (area === 'pessoas' && b === 'tirar' && p.length === 5) salas.tirarPessoa(id, a!);
      else if (area === 'fotos' && b === 'tirar' && p.length === 5) salas.tirarFoto(id, inteiro(a));
      else if (rota === 'aprovar') salas.aprovar(id, d.versoes as number[]);
      else if (rota === 'texto/manter') salas.manterTexto(id);
      else if (rota === 'previa/aprovar') salas.aprovarPrevia(id, d.base as string);
      else if (rota === 'mudanca/prever') return json(res, 200, salas.preverMudanca(id, d.alvo as Alvo));
      else if (rota === 'mudanca/pedir') salas.pedirMudanca(id, d.alvo as Alvo, String(d.assinatura));
      else if (rota === 'apagar' && d.confirmo === true) { salas.apagar(id); return json(res, 200, { apagado: true }); }
      else throw new ErroHttp(404, 'nao_existe');
      json(res, 200, salas.verCliente(id));
    } catch (e) { responderErro(res, e, false); }
  });
  s.requestTimeout = 120_000;
  return s;
}

// ---------- painel do estúdio ----------

const LOCAL = /^(127\.0\.0\.1|localhost)(:\d+)?$/;

/** `encenacao`: só no modo de demonstração, em que cartelas de teste fazem o papel do que o estúdio produziria. */
export function servidorPainel(salas: Salas, o: { enderecoCliente: () => string; encenacao: boolean }): Server {
  return createServer(async (req, res) => {
    try {
      const host = req.headers.host ?? '', origem = req.headers.origin;
      if (!LOCAL.test(host) || (origem !== undefined && origem !== `http://${host}`)) throw new ErroHttp(403, 'recusado');
      const p = new URL(req.url ?? '/', 'http://painel').pathname.split('/').filter(Boolean), metodo = req.method ?? '';
      const link = (codigo: string): string => `${o.enderecoCliente()}/s/${codigo}`;
      if (metodo === 'GET') {
        if (p.length === 0) return estatico(res, 'painel.html');
        if (p[0] === 'pagina' && p.length === 2 && ['painel.css', 'painel.js'].includes(p[1]!)) return estatico(res, p[1]!);
        if (p[0] === 'pedidos' && p.length === 1) return json(res, 200, { pedidos: salas.listar(), modelos: salas.modelos.listar(), encenacao: o.encenacao });
        if (p[0] === 'pedidos' && p.length === 2) return json(res, 200, salas.verEstudio(inteiro(p[1])));
        if (p[0] === 'pedidos' && p[2] === 'arquivo' && p.length === 4) return midia(req, res, salas.arquivoParaEstudio(inteiro(p[1]), inteiro(p[3])));
        throw new ErroHttp(404, 'nao_existe');
      }
      if (metodo !== 'POST' || p[0] !== 'pedidos') throw new ErroHttp(405, 'metodo');
      const d = await lerJson(req), quem = String(d.quem ?? ''), usd = d.usd === undefined ? undefined : Number(d.usd);
      if (p.length === 1) {
        const r = salas.abrir({ modelo: String(d.modelo), titulo: String(d.titulo ?? ''), idioma: String(d.idioma), uso: d.uso as 'privado', tetoUsd: Number(d.tetoUsd), dias: Number(d.dias) });
        return json(res, 201, { id: r.salaId, link: link(r.codigo), expiraEm: r.expiraEm });
      }
      const id = inteiro(p[1]), acao = p[2];
      if (p.length !== 3) throw new ErroHttp(404, 'nao_existe');
      let extra: object = {};
      if (acao === 'link') { const r = salas.novoLink(id, Number(d.dias)); extra = { link: link(r.codigo), expiraEm: r.expiraEm }; }
      else if (acao === 'cancelar-link') salas.links.cancelar(id, inteiro(d.linkId));
      else if (acao === 'teto') salas.definirTeto(id, Number(d.tetoUsd), quem);
      else if (acao === 'registrar') extra = { tarefa: salas.registrarTarefa(id, String(d.chave), quem) };
      else if (acao === 'anexar') salas.anexar(id, inteiro(d.versao), String(d.arquivo ?? ''), usd);
      else if (acao === 'falhou') salas.falhou(id, inteiro(d.versao), usd);
      else if (acao === 'laudo') extra = { laudo: salas.ligarLaudo(id, String(d.arquivo ?? '')) };
      else if (acao === 'conferir') salas.conferirVideo(id, inteiro(d.versao), quem, d.itens as string[]);
      else if (acao === 'liberar' && d.chave === 'previa') salas.liberarPrevia(id, quem);
      else if (acao === 'liberar' && d.chave === 'entrega') salas.liberarEntrega(id, quem);
      else if (acao === 'liberar') salas.liberar(id, String(d.chave), quem);
      else if (acao === 'reprovar') salas.reprovar(id, inteiro(d.versao), quem);
      else if (acao === 'resolver') salas.resolverMudanca(id, inteiro(d.mudanca));
      else if (acao === 'apagar' && d.confirmo === true) { salas.apagar(id); return json(res, 200, { apagado: true }); }
      else if (acao === 'encenar' && o.encenacao) extra = { feitos: encenar(salas, id) };
      else throw new ErroHttp(404, 'nao_existe');
      json(res, 200, { ...extra, pedido: salas.verEstudio(id) });
    } catch (e) { responderErro(res, e, true); }
  });
}

/** Sobe um servidor só neste PC e devolve a porta. */
export async function ouvir(s: Server, porta: number): Promise<number> {
  await new Promise<void>((ok, erro) => { s.once('error', erro); s.listen(porta, '127.0.0.1', ok); });
  return (s.address() as { port: number }).port;
}
