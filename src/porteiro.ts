import type { Db } from './db.ts';
import { agora as agoraIso } from './db.ts';
import type { ComfyClient } from './comfy.ts';
import type { Cena, Fila } from './fila.ts';
import type { Portao } from './trabalhador.ts';
import { dentroDaJanela, FormatoMudou, type FonteYoutubeGen, type SinaisYt } from './youtubegen.ts';

/**
 * Porteiro automático (entrega I1, antiga 2.3): as seis perguntas da regra de ouro (plano, seção 3).
 * Uma cena só começa com seis "sim". Na dúvida, não gera. Cada espera fica no histórico em linguagem simples.
 */

export interface Resposta { ok: boolean; motivo?: string }

export interface ConfigPorteiro {
  minRamGB: number;              // medido na 1.2: 12 GB
  minVramGB: number;             // medido na 1.2: 20 GB
  youtubeGenLivreMin: number;    // pergunta 3: minutos seguidos sem sinal do youtubeGen
  lacunaMs: number;              // observações mais espaçadas que isso não provam "livre o tempo todo"
  vigiaMs: number;               // intervalo mínimo entre leituras durante a geração
  /** Janela noturna do memesGen (horas locais); null = desligada (só liga depois da I3). */
  janelaNoturna: { inicio: number; fim: number } | null;
  piorTempoMinimoMin: number;    // pergunta 6: piso do pior tempo de uma cena, se ainda não houver medida maior
  agora: () => Date;
  /** Pergunta 1: toda foto do pedido tem autorização válida? Até a fase B, pedido não tem fotos. */
  pessoas: (pedidoId: number) => Resposta;
  /** Pergunta 5 à noite: o ComfyUI foi aberto pelo próprio memesGen? (2.4/I2). Sem isso, a noite não gera. */
  comfyProprio: () => boolean;
}

export const PADRAO_PORTEIRO: ConfigPorteiro = {
  minRamGB: 12, minVramGB: 20, youtubeGenLivreMin: 10, lacunaMs: 60_000, vigiaMs: 2000,
  janelaNoturna: null, piorTempoMinimoMin: 15,
  agora: () => new Date(),
  pessoas: () => ({ ok: true }),
  comfyProprio: () => false,
};

const ESQUEMA = `
CREATE TABLE IF NOT EXISTS autorizacoes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id),
  versao_roteiro TEXT NOT NULL,
  quando TEXT NOT NULL,
  UNIQUE (pedido_id, versao_roteiro)
);`;

/** Garante a tabela de autorizações (aditiva ao banco da fila). */
export function prepararAutorizacoes(db: Db): void { db.exec(ESQUEMA); }

/** O usuário autoriza o pedido na versão atual do roteiro. Mudou o roteiro, precisa autorizar de novo. */
export function autorizar(fila: Fila, pedidoId: number): void {
  prepararAutorizacoes(fila.db);
  const p = fila.pedido(pedidoId);
  if (!p) throw new Error('pedido não existe');
  fila.db.prepare('INSERT OR IGNORE INTO autorizacoes (pedido_id, versao_roteiro, quando) VALUES (?,?,?)')
    .run(pedidoId, p.versao_roteiro ?? '', agoraIso());
  fila.log('pedido_autorizado', pedidoId, null, { versao_roteiro: p.versao_roteiro ?? '' });
}

const plural = (n: number, s: string, p: string) => `${n} ${n === 1 ? s : p}`;

/** Descreve o que o youtubeGen está fazendo, em linguagem simples; null se está livre. */
export function ocupacaoYt(s: SinaisYt): string | null {
  const partes: string[] = [];
  if (s.travas > 0) partes.push(`está com ${plural(s.travas, 'trava', 'travas')} de render em uso`);
  if (s.trabalhando.length) partes.push('está renderizando (' + s.trabalhando.map((o) => o.tipo).join(', ') + ')');
  if (s.querendo.length) partes.push('tem render esperando a vez (' + [...new Set(s.querendo.map((o) => o.tipo))].join(', ') + ')');
  return partes.length ? 'o youtubeGen ' + partes.join(' e ') : null;
}

/** Fim da janela que contém `t` (atravessa a meia-noite quando início > fim). */
export function fimDaJanela(t: Date, inicio: number, fim: number): Date {
  const f = new Date(t); f.setHours(fim, 0, 0, 0);
  if (f <= t) f.setDate(f.getDate() + 1);
  if (inicio === fim) f.setDate(f.getDate() + 1); // janela do dia todo: sem fim próximo
  return f;
}

export class Porteiro {
  readonly c: ConfigPorteiro;
  private fila: Fila;
  private yt: FonteYoutubeGen;
  /** Desde quando o youtubeGen está livre sem interrupção (null = ocupado ou sem observação contínua). */
  private livreDesde: number | null = null;
  private ultimaObs = 0;
  private ultimoMotivo = '';
  private esquecidasAvisadas = new Set<string>();
  private ultimaVigia = 0;
  /** Mínimo de RAM livre em vigor no youtubeGen (padrão 7 GB), lido do banco dele. */
  minRamYoutubeGenGB = 7;

  constructor(fila: Fila, yt: FonteYoutubeGen, config: Partial<ConfigPorteiro> = {}) {
    this.fila = fila; this.yt = yt;
    this.c = { ...PADRAO_PORTEIRO, ...config };
    prepararAutorizacoes(fila.db);
  }

  /** Lê os sinais do youtubeGen e atualiza o relógio de "livre há N minutos". */
  async observar(): Promise<{ ocupado: string | null; erro?: string }> {
    const t = this.c.agora().getTime();
    let s: SinaisYt;
    try { s = await this.yt.ler(this.c.agora()); }
    catch (e) {
      this.livreDesde = null; this.ultimaObs = t;
      const formato = e instanceof FormatoMudou;
      const erro = formato
        ? `${(e as Error).message}; não gero até alguém conferir o porteiro`
        : 'o banco do youtubeGen não responde; banco desligado não prova PC livre, então espero';
      return { ocupado: erro, erro };
    }
    this.minRamYoutubeGenGB = s.minRamGB;
    for (const o of s.esquecidas) {
      const chave = `${o.tipo}:${o.id}:${o.estado}`;
      if (this.esquecidasAvisadas.has(chave)) continue;
      this.esquecidasAvisadas.add(chave);
      this.fila.log('porteiro_linha_esquecida', null, null,
        `${o.tipo} ${o.id} marcada como "${o.estado}" sem atualização há ${Math.round(o.idadeS / 60)} min: ignorada`);
    }
    const ocupado = ocupacaoYt(s);
    if (ocupado || t - this.ultimaObs > this.c.lacunaMs) this.livreDesde = ocupado ? null : t;
    else if (this.livreDesde === null) this.livreDesde = t;
    this.ultimaObs = t;
    return { ocupado };
  }

  /** As seis perguntas, na ordem do plano. Para no primeiro "não". */
  async perguntar(comfy: ComfyClient, cena?: Cena): Promise<Resposta> {
    const agora = this.c.agora();
    const j = this.c.janelaNoturna;
    const noite = !!j && dentroDaJanela(agora.getHours(), j.inicio, j.fim);
    // 1. Pessoas (a noite nunca dispensa).
    if (cena) {
      const p = this.c.pessoas(cena.pedido_id);
      if (!p.ok) return p;
    }
    // 2. Permissão: autorização do pedido na versão atual do roteiro, ou janela noturna.
    let autorizado = false;
    if (cena) {
      const r = this.fila.db.prepare(`SELECT 1 FROM autorizacoes a JOIN pedidos p ON p.id = a.pedido_id
        WHERE a.pedido_id = ? AND a.versao_roteiro = coalesce(p.versao_roteiro, '')`).get(cena.pedido_id);
      autorizado = !!r;
      if (!autorizado && !noite) return { ok: false, motivo: 'o pedido não foi autorizado nesta versão do roteiro e não é horário da janela noturna' };
    }
    // 3. youtubeGen livre há pelo menos N minutos.
    const obs = await this.observar();
    if (obs.ocupado) return { ok: false, motivo: obs.ocupado };
    const livreMs = this.livreDesde === null ? 0 : agora.getTime() - this.livreDesde;
    const precisa = this.c.youtubeGenLivreMin * 60_000;
    if (livreMs < precisa) {
      const falta = Math.ceil((precisa - livreMs) / 60_000);
      return { ok: false, motivo: `o youtubeGen está livre, mas preciso ver isso por ${this.c.youtubeGenLivreMin} minutos seguidos (faltam ${falta} min)` };
    }
    // 4 e 5. Memória e ComfyUI.
    const mem = await this.memoria(comfy);
    if (!mem.ok) return mem;
    try {
      const f = await comfy.fila();
      if (f.rodando + f.pendente > 0) return { ok: false, motivo: 'o ComfyUI está ocupado (fila não vazia, talvez uma geração manual)' };
    } catch { return { ok: false, motivo: 'não consegui ler a fila do ComfyUI' }; }
    const pelaNoite = cena ? !autorizado : noite;
    if (pelaNoite && !this.c.comfyProprio()) return { ok: false, motivo: 'à noite só uso o ComfyUI aberto pelo próprio memesGen, e este foi aberto pelo usuário' };
    // 6. Tempo: pela noite, a cena precisa terminar antes do fim da janela, pelo pior tempo medido.
    if (pelaNoite && j) {
      const pior = this.piorTempoMs();
      const fim = fimDaJanela(agora, j.inicio, j.fim);
      if (agora.getTime() + pior > fim.getTime()) {
        return { ok: false, motivo: `a cena pode levar até ${Math.round(pior / 60_000)} min e a janela noturna termina às ${String(j.fim).padStart(2, '0')}h` };
      }
    }
    return { ok: true };
  }

  /** Pergunta 4 (e o "responde" da 5): RAM acima do maior mínimo entre os dois projetos e memória de vídeo livre. */
  private async memoria(comfy: ComfyClient): Promise<Resposta> {
    let est;
    for (let i = 0; i < 3 && !est; i++) { try { est = await comfy.estado(); } catch { /* tenta de novo */ } }
    if (!est) return { ok: false, motivo: 'o ComfyUI não responde (3 tentativas)' };
    const minRam = Math.max(this.c.minRamGB, this.minRamYoutubeGenGB);
    if (est.ramLivreGB < minRam) return { ok: false, motivo: `a RAM livre (${est.ramLivreGB.toFixed(1)} GB) está abaixo do mínimo de ${minRam} GB` };
    if (est.vramLivreGB < this.c.minVramGB) return { ok: false, motivo: `a memória de vídeo livre (${est.vramLivreGB.toFixed(1)} GB) está abaixo do mínimo de ${this.c.minVramGB} GB` };
    return { ok: true };
  }

  /** Logo depois de enviar: as perguntas 3 e 4 valem de novo (um render do youtubeGen pode ter começado no intervalo). */
  async reconferir(comfy: ComfyClient): Promise<Resposta> {
    const obs = await this.observar();
    if (obs.ocupado) return { ok: false, motivo: obs.ocupado };
    return this.memoria(comfy);
  }

  /** Pior tempo medido de uma cena pronta (ou o piso configurado, se for maior). */
  piorTempoMs(): number {
    const r = this.fila.db.prepare(`SELECT max((julianday(fim) - julianday(inicio)) * 86400000) AS ms
      FROM tentativas WHERE resultado = 'pronta' AND fim IS NOT NULL`).get() as { ms: number | null };
    return Math.max(this.c.piorTempoMinimoMin * 60_000, Math.ceil(r?.ms ?? 0));
  }

  /**
   * Durante a geração (a cada ~2 s): o youtubeGen está trabalhando ou querendo trabalhar? Devolve o motivo para
   * ceder o PC, ou null. Banco do youtubeGen fora do ar durante a geração não faz ceder: sem o banco ele também não
   * renderiza (as travas dele moram lá); fica só o aviso no histórico.
   */
  async vigiar(): Promise<string | null> {
    const t = this.c.agora().getTime();
    if (t - this.ultimaVigia < this.c.vigiaMs) return null;
    this.ultimaVigia = t;
    const o = await this.observar();
    if (o.erro) { this.registrar(o.erro); return null; }
    return o.ocupado;
  }

  /** Registra o motivo da espera no histórico só quando ele muda (sem encher o banco a cada 10 s). */
  registrar(motivo: string): void {
    if (motivo === this.ultimoMotivo) return;
    this.ultimoMotivo = motivo;
    if (motivo) this.fila.log('porteiro_espera', null, null, motivo);
  }

  /** O portão que o trabalhador usa. */
  portao(): Portao {
    const fn = (async (comfy: ComfyClient, cena?: Cena) => {
      const r = await this.perguntar(comfy, cena);
      this.registrar(r.ok ? '' : r.motivo ?? 'bloqueado');
      return r;
    }) as Portao;
    fn.reconferir = (comfy: ComfyClient) => this.reconferir(comfy);
    fn.vigiar = () => this.vigiar();
    fn.minRamParaCeder = () => Math.max(this.c.minRamGB, this.minRamYoutubeGenGB);
    return fn;
  }

  fechar(): void { this.yt.fechar(); }
}
