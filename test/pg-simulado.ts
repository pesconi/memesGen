import { createServer, type Server, type Socket } from 'node:net';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { scram, type Linha } from '../src/pg.ts';

/**
 * Servidor Postgres de mentira, só o necessário para o porteiro: início de sessão com SCRAM-SHA-256 (lado do
 * servidor de verdade, conferindo a prova do cliente) e consultas simples respondidas por uma função.
 */
export interface OpcoesPg {
  usuario?: string; senha?: string;
  /** Pede outra autenticação no lugar do SCRAM (3 = texto puro, 5 = md5). */
  pedir?: 3 | 5;
  /** Resposta a cada consulta: linhas, ou um erro do banco. */
  responder: (sql: string) => Linha[] | Error;
}

const cstr = (s: string) => Buffer.concat([Buffer.from(s, 'utf8'), Buffer.from([0])]);
function msg(tipo: string, corpo: Buffer): Buffer {
  const len = Buffer.alloc(4); len.writeInt32BE(corpo.length + 4);
  return Buffer.concat([Buffer.from(tipo, 'ascii'), len, corpo]);
}
const int32 = (n: number) => { const b = Buffer.alloc(4); b.writeInt32BE(n); return b; };
const int16 = (n: number) => { const b = Buffer.alloc(2); b.writeInt16BE(n); return b; };
const erro = (m: string, codigo: string) => msg('E', Buffer.concat([cstr('SERROR'), cstr('C' + codigo), cstr('M' + m), Buffer.from([0])]));

export class PgSimulado {
  porta = 0;
  /** Parâmetros de início de sessão que o cliente mandou (o teste confere o modo só leitura). */
  inicio: Record<string, string>[] = [];
  consultas: string[] = [];
  private srv: Server;
  private socks = new Set<Socket>();
  private o: Required<Omit<OpcoesPg, 'pedir'>> & Pick<OpcoesPg, 'pedir'>;

  constructor(o: OpcoesPg) {
    this.o = { usuario: 'youtubegen', senha: 's3nh@ secreta', ...o };
    this.srv = createServer((s) => this.atender(s));
  }

  async iniciar(porta = 0): Promise<this> {
    await new Promise<void>((ok) => this.srv.listen(porta, '127.0.0.1', ok));
    this.porta = (this.srv.address() as { port: number }).port;
    return this;
  }

  url(senha = this.o.senha): string {
    return `postgres://${this.o.usuario}:${encodeURIComponent(senha)}@127.0.0.1:${this.porta}/youtubegen`;
  }

  /** Banco "desligado": fecha as conexões e para de ouvir. */
  async parar(): Promise<void> {
    for (const s of this.socks) s.destroy();
    await new Promise<void>((ok) => this.srv.close(() => ok()));
  }

  private atender(sock: Socket): void {
    this.socks.add(sock);
    sock.on('close', () => this.socks.delete(sock));
    sock.on('error', () => {});
    let buf = Buffer.alloc(0);
    let fase: 'inicio' | 'sasl1' | 'sasl2' | 'pronto' = 'inicio';
    let primeiraNua = '', servidorPrimeira = '', nonce = '';
    const sal = randomBytes(16), iter = 4096;
    const salgada = scram.salgar(this.o.senha, sal, iter);
    sock.on('data', (d: Buffer) => {
      buf = Buffer.concat([buf, d]);
      for (;;) {
        if (fase === 'inicio') {
          if (buf.length < 4) return;
          const len = buf.readInt32BE(0);
          if (buf.length < len) return;
          const partes = buf.toString('utf8', 8, len).split('\0');
          buf = buf.subarray(len);
          const p: Record<string, string> = {};
          for (let i = 0; i + 1 < partes.length && partes[i]; i += 2) p[partes[i]] = partes[i + 1];
          this.inicio.push(p);
          if (this.o.pedir === 3) sock.write(msg('R', int32(3)));
          else if (this.o.pedir === 5) sock.write(msg('R', Buffer.concat([int32(5), randomBytes(4)])));
          else sock.write(msg('R', Buffer.concat([int32(10), cstr('SCRAM-SHA-256'), Buffer.from([0])])));
          fase = 'sasl1';
          continue;
        }
        if (buf.length < 5) return;
        const len = buf.readInt32BE(1);
        if (buf.length < len + 1) return;
        const tipo = String.fromCharCode(buf[0]);
        const corpo = buf.subarray(5, len + 1);
        buf = buf.subarray(len + 1);
        if (tipo === 'X') { sock.end(); return; }
        if (fase === 'sasl1' && tipo === 'p') {
          const fimMec = corpo.indexOf(0);
          const dados = corpo.toString('utf8', fimMec + 5);
          primeiraNua = dados.replace(/^n,,/, '');
          nonce = primeiraNua.split(',').find((x) => x.startsWith('r='))!.slice(2) + randomBytes(12).toString('base64');
          servidorPrimeira = `r=${nonce},s=${sal.toString('base64')},i=${iter}`;
          sock.write(msg('R', Buffer.concat([int32(11), Buffer.from(servidorPrimeira)])));
          fase = 'sasl2';
        } else if (fase === 'sasl2' && tipo === 'p') {
          const final = corpo.toString('utf8');
          const semProva = final.replace(/,p=.*$/, '');
          const provaRecebida = Buffer.from(final.replace(/^.*,p=/, ''), 'base64');
          const authMsg = `${primeiraNua},${servidorPrimeira},${semProva}`;
          const chaveCliente = scram.hmac(salgada, 'Client Key');
          const guardada = createHash('sha256').update(chaveCliente).digest();
          const assin = scram.hmac(guardada, authMsg);
          const recuperada = Buffer.alloc(32);
          for (let i = 0; i < 32; i++) recuperada[i] = (provaRecebida[i] ?? 0) ^ assin[i];
          const ok = provaRecebida.length === 32 && timingSafeEqual(createHash('sha256').update(recuperada).digest(), guardada);
          if (!ok) { sock.end(erro('password authentication failed', '28P01')); return; }
          const v = scram.hmac(scram.hmac(salgada, 'Server Key'), authMsg).toString('base64');
          sock.write(Buffer.concat([
            msg('R', Buffer.concat([int32(12), Buffer.from('v=' + v)])),
            msg('R', int32(0)),
            msg('S', Buffer.concat([cstr('server_version'), cstr('17.0')])),
            msg('Z', Buffer.from('I')),
          ]));
          fase = 'pronto';
        } else if (fase === 'pronto' && tipo === 'Q') {
          const sql = corpo.toString('utf8', 0, corpo.length - 1);
          this.consultas.push(sql);
          const r = this.o.responder(sql);
          if (r instanceof Error) { sock.write(Buffer.concat([erro(r.message, 'XX000'), msg('Z', Buffer.from('I'))])); continue; }
          const nomes = [...new Set(r.flatMap((l) => Object.keys(l)))];
          const partes = [msg('T', Buffer.concat([int16(nomes.length), ...nomes.map((n) => Buffer.concat([cstr(n), Buffer.alloc(18)]))]))];
          for (const l of r) {
            partes.push(msg('D', Buffer.concat([int16(nomes.length), ...nomes.map((n) => {
              const v = l[n];
              if (v === null || v === undefined) return int32(-1);
              const b = Buffer.from(v, 'utf8');
              return Buffer.concat([int32(b.length), b]);
            })])));
          }
          partes.push(msg('C', cstr(`SELECT ${r.length}`)), msg('Z', Buffer.from('I')));
          sock.write(Buffer.concat(partes));
        } else {
          sock.end(erro('mensagem inesperada', '08P01'));
          return;
        }
      }
    });
  }
}
