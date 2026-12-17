import { connect, type Socket } from 'node:net';
import { createHash, createHmac, pbkdf2Sync, randomBytes, timingSafeEqual } from 'node:crypto';

/**
 * Cliente Postgres mínimo, só leitura, sem dependências (entrega I1).
 * Serve para o porteiro ler o banco do youtubeGen. Garantias:
 * - só conecta em 127.0.0.1/localhost/::1 (a senha nunca sai do PC);
 * - a sessão nasce com `default_transaction_read_only=on`, e o cliente ainda recusa qualquer SQL que não seja
 *   uma única consulta SELECT/WITH/SHOW (sem `;` no meio);
 * - autenticação só SCRAM-SHA-256 (padrão do Postgres 14+), com a prova do servidor conferida; sem SSL (local);
 * - cada operação tem prazo: passou dele, a conexão é destruída e a chamada falha.
 */

export interface DestinoPg { host: string; porta: number; usuario: string; senha: string; banco: string }
export type Linha = Record<string, string | null>;

const LOCAIS = new Set(['127.0.0.1', 'localhost', '::1', '[::1]']);

/** Lê `postgres://usuario:senha@host:porta/banco`. Recusa host que não seja o próprio PC. */
export function lerUrlPg(url: string): DestinoPg {
  const u = new URL(url);
  if (u.protocol !== 'postgres:' && u.protocol !== 'postgresql:') throw new Error('endereço do banco não é postgres://');
  if (!LOCAIS.has(u.hostname)) throw new Error('o banco do youtubeGen precisa estar no próprio PC');
  const ssl = u.searchParams.get('sslmode');
  if (ssl && !['disable', 'prefer', 'allow'].includes(ssl)) throw new Error(`sslmode=${ssl} não é suportado`);
  return {
    host: u.hostname.replace(/^\[|\]$/g, ''),
    porta: Number(u.port || 5432),
    usuario: decodeURIComponent(u.username),
    senha: decodeURIComponent(u.password),
    banco: decodeURIComponent(u.pathname.replace(/^\//, '')) || decodeURIComponent(u.username),
  };
}

/** Só uma consulta de leitura por chamada. */
export function consultaDeLeitura(sql: string): boolean {
  const s = sql.trim().replace(/;\s*$/, '');
  return /^(select|with|show)\b/i.test(s) && !s.includes(';');
}

const cstr = (s: string) => Buffer.concat([Buffer.from(s, 'utf8'), Buffer.from([0])]);
function msg(tipo: string | null, corpo: Buffer): Buffer {
  const len = Buffer.alloc(4); len.writeInt32BE(corpo.length + 4);
  return tipo ? Buffer.concat([Buffer.from(tipo, 'ascii'), len, corpo]) : Buffer.concat([len, corpo]);
}

/** Cálculos do SCRAM-SHA-256 (RFC 5802/7677), separados para teste. */
export const scram = {
  salgar: (senha: string, sal: Buffer, iter: number) => pbkdf2Sync(senha.normalize('NFKC'), sal, iter, 32, 'sha256'),
  hmac: (k: Buffer, s: string) => createHmac('sha256', k).update(s).digest(),
  prova(salgada: Buffer, authMsg: string): { prova: string; assinaturaServidor: string } {
    const chaveCliente = scram.hmac(salgada, 'Client Key');
    const guardada = createHash('sha256').update(chaveCliente).digest();
    const assin = scram.hmac(guardada, authMsg);
    const p = Buffer.alloc(32);
    for (let i = 0; i < 32; i++) p[i] = chaveCliente[i] ^ assin[i];
    const servidor = scram.hmac(scram.hmac(salgada, 'Server Key'), authMsg);
    return { prova: p.toString('base64'), assinaturaServidor: servidor.toString('base64') };
  },
};

export class ErroPg extends Error {
  readonly codigo: string;
  constructor(m: string, codigo = '') { super(m); this.name = 'ErroPg'; this.codigo = codigo; }
}

export class ConexaoPg {
  private sock: Socket;
  private buf = Buffer.alloc(0);
  private espera: ((m: { tipo: string; corpo: Buffer } | Error) => void) | null = null;
  private fila: ({ tipo: string; corpo: Buffer } | Error)[] = [];
  private fechada = false;
  private prazoMs: number;

  private constructor(sock: Socket, prazoMs: number) {
    this.sock = sock; this.prazoMs = prazoMs;
    sock.on('data', (d: Buffer) => { this.buf = Buffer.concat([this.buf, d]); this.separar(); });
    const fim = (e: Error) => { this.fechada = true; this.entregar(e); };
    sock.on('error', fim);
    sock.on('close', () => fim(new ErroPg('a conexão com o banco foi fechada')));
  }

  static async abrir(d: DestinoPg, prazoMs = 3000): Promise<ConexaoPg> {
    if (!LOCAIS.has(d.host)) throw new Error('o banco do youtubeGen precisa estar no próprio PC');
    const sock = await new Promise<Socket>((ok, erro) => {
      const s = connect({ host: d.host, port: d.porta });
      const t = setTimeout(() => { s.destroy(); erro(new ErroPg('o banco não respondeu a tempo')); }, prazoMs);
      s.once('connect', () => { clearTimeout(t); ok(s); });
      s.once('error', (e) => { clearTimeout(t); erro(new ErroPg('banco indisponível: ' + e.message)); });
    });
    sock.setNoDelay(true);
    const c = new ConexaoPg(sock, prazoMs);
    try { await c.autenticar(d); } catch (e) { c.fechar(); throw e; }
    return c;
  }

  private separar(): void {
    while (this.buf.length >= 5) {
      const len = this.buf.readInt32BE(1);
      if (this.buf.length < len + 1) break;
      const m = { tipo: String.fromCharCode(this.buf[0]), corpo: this.buf.subarray(5, len + 1) };
      this.buf = this.buf.subarray(len + 1);
      this.entregar(m);
    }
  }
  private entregar(m: { tipo: string; corpo: Buffer } | Error): void {
    if (this.espera) { const e = this.espera; this.espera = null; e(m); } else this.fila.push(m);
  }
  private proxima(): Promise<{ tipo: string; corpo: Buffer }> {
    const m = this.fila.shift();
    if (m) return m instanceof Error ? Promise.reject(m) : Promise.resolve(m);
    if (this.fechada) return Promise.reject(new ErroPg('a conexão com o banco foi fechada'));
    return new Promise((ok, erro) => {
      const t = setTimeout(() => { this.espera = null; this.fechar(); erro(new ErroPg('o banco não respondeu a tempo')); }, this.prazoMs);
      this.espera = (r) => { clearTimeout(t); r instanceof Error ? erro(r) : ok(r); };
    });
  }

  private erroDe(corpo: Buffer): ErroPg {
    const campos: Record<string, string> = {};
    let i = 0;
    while (i < corpo.length && corpo[i] !== 0) {
      const tipo = String.fromCharCode(corpo[i]);
      const fim = corpo.indexOf(0, i + 1);
      campos[tipo] = corpo.toString('utf8', i + 1, fim);
      i = fim + 1;
    }
    return new ErroPg(campos.M ?? 'erro do banco', campos.C ?? '');
  }

  private async autenticar(d: DestinoPg): Promise<void> {
    const params = Buffer.concat([
      cstr('user'), cstr(d.usuario), cstr('database'), cstr(d.banco),
      cstr('application_name'), cstr('memesGen-porteiro'),
      cstr('options'), cstr('-c default_transaction_read_only=on'),
      Buffer.from([0]),
    ]);
    const versao = Buffer.alloc(4); versao.writeInt32BE(196608);
    this.sock.write(msg(null, Buffer.concat([versao, params])));
    let nonce = '', primeiraNua = '', assinaturaEsperada = '';
    for (;;) {
      const m = await this.proxima();
      if (m.tipo === 'E') throw this.erroDe(m.corpo);
      if (m.tipo === 'Z') return;
      if (m.tipo !== 'R') continue; // S (parâmetros), K (chave de cancelamento), N (aviso)
      const cod = m.corpo.readInt32BE(0);
      if (cod === 0) continue;
      // Senha em texto puro (3) ou md5 (5) entregaria a senha, ou o equivalente dela, a quem estivesse na porta: recusa.
      if (cod === 3 || cod === 5) throw new ErroPg('o banco pediu a senha sem SCRAM; o porteiro só aceita SCRAM-SHA-256');
      if (cod === 10) {
        const mecs = m.corpo.toString('utf8', 4).split('\0');
        if (!mecs.includes('SCRAM-SHA-256')) throw new ErroPg('o banco pede uma autenticação que o porteiro não conhece');
        nonce = randomBytes(18).toString('base64');
        primeiraNua = `n=,r=${nonce}`;
        const dados = Buffer.from('n,,' + primeiraNua);
        const n = Buffer.alloc(4); n.writeInt32BE(dados.length);
        this.sock.write(msg('p', Buffer.concat([cstr('SCRAM-SHA-256'), n, dados])));
        continue;
      }
      if (cod === 11) {
        const servidorPrimeira = m.corpo.toString('utf8', 4);
        const kv = Object.fromEntries(servidorPrimeira.split(',').map((p) => [p[0], p.slice(2)]));
        if (!kv.r?.startsWith(nonce) || !kv.s || !kv.i) throw new ErroPg('resposta SCRAM inválida do banco');
        const salgada = scram.salgar(d.senha, Buffer.from(kv.s, 'base64'), Number(kv.i));
        const semProva = `c=biws,r=${kv.r}`;
        const r = scram.prova(salgada, `${primeiraNua},${servidorPrimeira},${semProva}`);
        assinaturaEsperada = r.assinaturaServidor;
        this.sock.write(msg('p', Buffer.from(`${semProva},p=${r.prova}`)));
        continue;
      }
      if (cod === 12) {
        const v = m.corpo.toString('utf8', 4).replace(/^v=/, '').split(',')[0];
        const a = Buffer.from(v, 'base64'), b = Buffer.from(assinaturaEsperada, 'base64');
        if (a.length !== b.length || !timingSafeEqual(a, b)) throw new ErroPg('o banco não provou a identidade (SCRAM)');
        continue;
      }
      throw new ErroPg(`autenticação ${cod} não suportada`);
    }
  }

  /** Uma consulta de leitura; valores em texto (null para NULL). */
  async consultar(sql: string): Promise<Linha[]> {
    if (!consultaDeLeitura(sql)) throw new Error('o porteiro só faz consultas de leitura');
    if (this.fechada) throw new ErroPg('a conexão com o banco foi fechada');
    this.sock.write(msg('Q', cstr(sql)));
    let nomes: string[] = [];
    const linhas: Linha[] = [];
    let erro: ErroPg | null = null;
    for (;;) {
      const m = await this.proxima();
      if (m.tipo === 'T') {
        nomes = [];
        let i = 2;
        for (let k = 0, n = m.corpo.readInt16BE(0); k < n; k++) {
          const fim = m.corpo.indexOf(0, i);
          nomes.push(m.corpo.toString('utf8', i, fim));
          i = fim + 1 + 18;
        }
      } else if (m.tipo === 'D') {
        const l: Linha = {};
        let i = 2;
        for (let k = 0, n = m.corpo.readInt16BE(0); k < n; k++) {
          const len = m.corpo.readInt32BE(i); i += 4;
          if (len < 0) l[nomes[k]] = null;
          else { l[nomes[k]] = m.corpo.toString('utf8', i, i + len); i += len; }
        }
        linhas.push(l);
      } else if (m.tipo === 'E') erro = this.erroDe(m.corpo);
      else if (m.tipo === 'Z') { if (erro) throw erro; return linhas; }
    }
  }

  get aberta(): boolean { return !this.fechada; }

  fechar(): void {
    if (this.fechada) return;
    this.fechada = true;
    try { this.sock.end(msg('X', Buffer.alloc(0))); } catch { /* já caiu */ }
    this.sock.destroy();
  }
}
