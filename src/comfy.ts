import { connect } from 'node:net';

export interface EstadoComfy { ramLivreGB: number; vramLivreGB: number }
export type Situacao = 'pendente' | 'rodando' | 'pronta' | 'erro' | 'desconhecida';
export interface Consulta { situacao: Situacao; saida?: unknown; erro?: string }

/** O que a fila precisa do ComfyUI. A implementação real é HttpComfy; os testes usam um servidor simulado. */
export interface ComfyClient {
  estado(): Promise<EstadoComfy>;
  fila(): Promise<{ rodando: number; pendente: number }>;
  enviar(workflow: object, promptId: string): Promise<string>;
  consultar(promptId: string): Promise<Consulta>;
  interromper(): Promise<void>;
  liberar(): Promise<void>;
  portaAberta(): Promise<boolean>;
  /** Opcionais: só valem com o ComfyUI aberto pelo próprio memesGen (entrega 2.4). */
  reiniciar?(): Promise<void>;
  matar?(): Promise<void>;
}

const GB = 1024 ** 3;

export class HttpComfy implements ComfyClient {
  readonly base: URL;
  private timeoutMs: number;
  constructor(base = 'http://127.0.0.1:8188', timeoutMs = 5000) {
    this.timeoutMs = timeoutMs;
    this.base = new URL(base);
    if (!['127.0.0.1', 'localhost', '[::1]'].includes(this.base.hostname)) throw new Error('só ComfyUI local');
  }
  private async req(caminho: string, init?: RequestInit): Promise<any> {
    const r = await fetch(new URL(caminho, this.base), { ...init, signal: AbortSignal.timeout(this.timeoutMs) });
    if (!r.ok) throw new Error(`${caminho} respondeu ${r.status}`);
    const t = await r.text();
    return t ? JSON.parse(t) : {};
  }
  async estado(): Promise<EstadoComfy> {
    const s = await this.req('/system_stats');
    const ram = s?.system?.ram_free;
    const vram = s?.devices?.[0]?.vram_free;
    if (typeof ram !== 'number' || typeof vram !== 'number') throw new Error('system_stats vazio');
    return { ramLivreGB: ram / GB, vramLivreGB: vram / GB };
  }
  async fila() {
    const q = await this.req('/queue');
    return { rodando: q.queue_running?.length ?? 0, pendente: q.queue_pending?.length ?? 0 };
  }
  async enviar(workflow: object, promptId: string): Promise<string> {
    const r = await this.req('/prompt', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prompt: workflow, prompt_id: promptId, client_id: 'memesgen-fila' }),
    });
    return typeof r.prompt_id === 'string' ? r.prompt_id : promptId;
  }
  async consultar(promptId: string): Promise<Consulta> {
    const h = await this.req('/history/' + encodeURIComponent(promptId));
    const e = h?.[promptId];
    if (e) {
      const st = e.status?.status_str;
      if (st === 'error') {
        const msg = (e.status?.messages ?? []).find((m: any) => m?.[0] === 'execution_error')?.[1];
        return { situacao: 'erro', erro: String(msg?.exception_message ?? 'erro na execução') + (msg?.exception_type ? ` (${msg.exception_type})` : '') };
      }
      if (e.status?.completed || st === 'success') return { situacao: 'pronta', saida: e.outputs };
    }
    const q = await this.req('/queue');
    const tem = (l: any[] | undefined) => (l ?? []).some((i) => i?.[1] === promptId);
    if (tem(q.queue_running)) return { situacao: 'rodando' };
    if (tem(q.queue_pending)) return { situacao: 'pendente' };
    return { situacao: 'desconhecida' };
  }
  async interromper() { await this.req('/interrupt', { method: 'POST' }); }
  async liberar() {
    await this.req('/free', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ unload_models: true, free_memory: true }) });
  }
  portaAberta(): Promise<boolean> {
    return new Promise((res) => {
      const s = connect({ host: this.base.hostname === 'localhost' ? '127.0.0.1' : this.base.hostname, port: Number(this.base.port) || 80 });
      s.setTimeout(2000);
      s.once('connect', () => { s.destroy(); res(true); });
      s.once('error', () => res(false));
      s.once('timeout', () => { s.destroy(); res(false); });
    });
  }
}
