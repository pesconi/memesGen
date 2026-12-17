import type { ComfyClient } from './comfy.ts';
import type { Cena, Fila, Tentativa } from './fila.ts';

export interface RespostaPortao { ok: boolean; motivo?: string }
/**
 * Decide se a próxima cena pode começar. `cena` é a que vai começar (o porteiro da I1 usa para a autorização).
 * Opcionais: `reconferir` (logo depois de enviar), `vigiar` (a cada consulta durante a geração: devolve o motivo
 * para ceder o PC, ou null) e `minRamParaCeder` (RAM livre que o ceder espera devolver).
 */
export interface Portao {
  (comfy: ComfyClient, cena?: Cena): Promise<RespostaPortao>;
  reconferir?: (comfy: ComfyClient) => Promise<RespostaPortao>;
  vigiar?: () => Promise<string | null>;
  minRamParaCeder?: () => number;
}

export interface Opcoes {
  pollMs: number;            // intervalo da consulta durante a geração
  ociosoMs: number;          // espera quando não há o que fazer ou o portão bloqueia
  minRamGB: number;          // viabilidade 3.1: 12 GB
  minVramGB: number;         // viabilidade 3.1: 20 GB
  tempoPararMs: number;      // viabilidade 3.1: 30 s para o ComfyUI parar ao cancelar
  tempoLiberarMs: number;    // + 5 s para devolver a RAM (reserva total de 35 s)
  falhasParaMorto: number;   // consultas seguidas que falham antes de olhar a porta
  consultasSemPedido: number;// consultas seguidas "não conheço este pedido" antes de desistir
  reiniciarACada: number;    // cenas seguidas antes de reiniciar o ComfyUI (se houver reiniciar())
  dormir: (ms: number) => Promise<void>;
}

export const PADRAO: Opcoes = {
  pollMs: 2000, ociosoMs: 10_000, minRamGB: 12, minVramGB: 20,
  tempoPararMs: 30_000, tempoLiberarMs: 5000, falhasParaMorto: 3, consultasSemPedido: 3, reiniciarACada: 2,
  dormir: (ms) => new Promise((r) => setTimeout(r, ms)),
};

const ERRO_GPU = /HIP|unspecified launch failure|out of memory|CUDA|Aborted/i;

/** Portão mínimo da 2.1 (RAM, memória de vídeo, fila do ComfyUI vazia). O porteiro completo é src/porteiro.ts (I1). */
export function portaoBasico(o: Pick<Opcoes, 'minRamGB' | 'minVramGB' | 'dormir'>): Portao {
  return async (comfy) => {
    let est;
    for (let i = 0; i < 3 && !est; i++) {
      try { est = await comfy.estado(); } catch { if (i < 2) await o.dormir(500); }
    }
    if (!est) return { ok: false, motivo: 'ComfyUI não responde (3 tentativas)' };
    if (est.ramLivreGB < o.minRamGB) return { ok: false, motivo: `RAM livre ${est.ramLivreGB.toFixed(1)} GB abaixo de ${o.minRamGB} GB` };
    if (est.vramLivreGB < o.minVramGB) return { ok: false, motivo: `memória de vídeo livre ${est.vramLivreGB.toFixed(1)} GB abaixo de ${o.minVramGB} GB` };
    try {
      const f = await comfy.fila();
      if (f.rodando + f.pendente > 0) return { ok: false, motivo: 'fila do ComfyUI não está vazia' };
    } catch { return { ok: false, motivo: 'não consegui ler a fila do ComfyUI' }; }
    return { ok: true };
  };
}

export class Trabalhador {
  readonly o: Opcoes;
  private portao: Portao;
  private parar = false;
  private cenasDesdeReinicio = 0;
  ultimoMotivo = '';
  /** Quantas cenas este processo tem em geração agora (nunca passa de 1). */
  ativas = 0;

  private fila: Fila;
  private comfy: ComfyClient;
  constructor(fila: Fila, comfy: ComfyClient, opcoes: Partial<Opcoes> = {}, portao?: Portao) {
    this.fila = fila; this.comfy = comfy;
    this.o = { ...PADRAO, ...opcoes };
    this.portao = portao ?? portaoBasico(this.o);
  }

  encerrar(): void { this.parar = true; }

  async rodar(): Promise<void> {
    while (!this.parar) {
      let r: string;
      try { r = await this.passo(); } catch (e) { this.ultimoMotivo = 'erro interno: ' + String(e); r = 'bloqueado'; }
      if (r === 'ocioso' || r === 'bloqueado') await this.o.dormir(this.o.ociosoMs);
    }
  }

  /** Um ciclo: retoma a cena que o serviço deixou em geração, ou começa a próxima. */
  async passo(): Promise<'ocioso' | 'bloqueado' | 'executou'> {
    const orfa = this.fila.cenaGerando();
    if (orfa) {
      const t = this.fila.tentativaAtiva(orfa.id);
      if (!t) { this.fila.concluirTentativa(orfa.id, 'interrompida', 'sem tentativa aberta'); return 'executou'; }
      this.fila.log('cena_adotada', orfa.pedido_id, orfa.id, { prompt_id: t.prompt_id });
      await this.executar(orfa, t, true);
      return 'executou';
    }
    const proxima = this.fila.proximaCena();
    if (!proxima) { this.ultimoMotivo = ''; return 'ocioso'; }
    const p = await this.portao(this.comfy, proxima);
    if (!p.ok) { this.ultimoMotivo = p.motivo ?? 'bloqueado'; return 'bloqueado'; }
    const r = this.fila.iniciarTentativa();
    if (!r) return 'ocioso';
    await this.executar(r.cena, r.tentativa, false);
    return 'executou';
  }

  private async executar(cena: Cena, tent: Tentativa, jaEnviada: boolean): Promise<void> {
    this.ativas++;
    try {
      const fim = await this.geracao(cena, tent, jaEnviada);
      await this.depois(fim);
    } finally { this.ativas--; }
  }

  private async geracao(cena: Cena, tent: Tentativa, jaEnviada: boolean): Promise<'pronta' | 'falhou' | 'interrompida' | 'caiu'> {
    const fila = this.fila;
    if (!jaEnviada) {
      try {
        const id = await this.comfy.enviar(JSON.parse(cena.workflow), tent.prompt_id);
        if (id !== tent.prompt_id) { fila.ajustarPromptId(tent.id, id); tent = { ...tent, prompt_id: id }; }
      } catch (e) {
        // Não sabemos se o ComfyUI recebeu o pedido: a tentativa fica aberta e a consulta abaixo decide
        // (se ele nunca o viu, 'desconhecida' devolve a cena à fila sem duplicar nada).
        fila.log('envio_incerto', cena.pedido_id, cena.id, String(e));
      }
      // As perguntas de RAM e vídeo valem de novo logo depois de enviar (um render pode ter começado nesse intervalo).
      const reconferir = this.portao.reconferir ?? ((c: ComfyClient) => this.portao(c, cena));
      const p = await reconferir(this.comfy).catch(() => ({ ok: false, motivo: 'portão falhou' }));
      if (!p.ok && !/fila do ComfyUI/.test(p.motivo ?? '')) {
        await this.ceder();
        fila.concluirTentativa(cena.id, 'interrompida', 'cedeu o PC: ' + p.motivo);
        return 'interrompida';
      }
    }
    let falhasSeguidas = 0;
    let semPedido = 0;
    for (;;) {
      const ped = fila.pedido(cena.pedido_id)!;
      if (ped.estado === 'cancelada' || (ped.estado === 'pausada' && ped.interromper)) {
        await this.ceder();
        fila.concluirTentativa(cena.id, 'interrompida', ped.estado === 'cancelada' ? 'pedido cancelado' : 'pedido pausado com interrupção');
        return 'interrompida';
      }
      if (this.portao.vigiar) {
        const motivo = await this.portao.vigiar().catch(() => null);
        if (motivo) {
          await this.ceder();
          fila.concluirTentativa(cena.id, 'interrompida', 'cedeu o PC: ' + motivo);
          return 'interrompida';
        }
      }
      let c;
      try { c = await this.comfy.consultar(tent.prompt_id); falhasSeguidas = 0; }
      catch {
        // Falha de consulta isolada não é servidor morto (viabilidade 3.1): só várias seguidas, e com a porta fechada.
        if (++falhasSeguidas >= this.o.falhasParaMorto) {
          if (!(await this.comfy.portaAberta())) {
            fila.concluirTentativa(cena.id, 'interrompida', 'ComfyUI parou de responder e a porta está fechada');
            return 'caiu';
          }
          falhasSeguidas = 0;
        }
        await this.o.dormir(this.o.pollMs);
        continue;
      }
      if (c.situacao === 'pronta') {
        fila.concluirTentativa(cena.id, 'pronta', undefined, c.saida);
        return 'pronta';
      }
      if (c.situacao === 'erro') {
        const gpu = ERRO_GPU.test(c.erro ?? '');
        fila.concluirTentativa(cena.id, gpu ? 'interrompida' : 'falhou', (gpu ? 'falha de GPU: ' : '') + (c.erro ?? 'erro'));
        return gpu ? 'caiu' : 'falhou';
      }
      if (c.situacao === 'desconhecida') {
        if (++semPedido >= this.o.consultasSemPedido) {
          fila.concluirTentativa(cena.id, 'interrompida', 'o ComfyUI não conhece este pedido (reiniciou ou nunca o recebeu)');
          return 'interrompida';
        }
      } else semPedido = 0;
      await this.o.dormir(this.o.pollMs);
    }
  }

  /** Pede ao ComfyUI que pare e solte a memória; encerra o processo se ele não obedecer no prazo. */
  async ceder(): Promise<void> {
    await this.comfy.interromper().catch(() => {});
    const limite = Date.now() + this.o.tempoPararMs;
    let parou = false;
    while (Date.now() < limite && !parou) {
      try { const f = await this.comfy.fila(); parou = f.rodando === 0; } catch { /* tenta de novo */ }
      if (!parou) await this.o.dormir(Math.min(this.o.pollMs, 250));
    }
    if (!parou && this.comfy.matar) { this.fila.log('comfy_morto_por_nao_obedecer', null, null); await this.comfy.matar().catch(() => {}); }
    await this.comfy.liberar().catch(() => {});
    const lim2 = Date.now() + this.o.tempoLiberarMs;
    while (Date.now() < lim2) {
      const minRam = this.portao.minRamParaCeder?.() ?? this.o.minRamGB;
      try { if ((await this.comfy.estado()).ramLivreGB >= minRam) break; } catch { /* ignora */ }
      await this.o.dormir(Math.min(this.o.pollMs, 250));
    }
  }

  /** Depois de cada cena: soltar a memória; reiniciar o ComfyUI a cada N cenas ou depois de queda de GPU. */
  private async depois(fim: 'pronta' | 'falhou' | 'interrompida' | 'caiu'): Promise<void> {
    if (fim !== 'caiu') await this.comfy.liberar().catch(() => {});
    this.cenasDesdeReinicio++;
    const devia = fim === 'caiu' || this.cenasDesdeReinicio >= this.o.reiniciarACada;
    if (devia) {
      if (this.comfy.reiniciar) { await this.comfy.reiniciar().catch((e) => this.fila.log('reinicio_falhou', null, null, String(e))); this.cenasDesdeReinicio = 0; }
      else if (fim === 'caiu') this.fila.log('comfy_caiu_sem_reinicio_automatico', null, null);
    }
  }
}
