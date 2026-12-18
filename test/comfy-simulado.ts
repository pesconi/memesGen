import { createServer, type Server } from 'node:http';

const GB = 1024 ** 3;
interface Job { id: string; saida?: Record<string, unknown>; fimEm: number; modo: 'ok' | 'erro' | 'erro_gpu'; interrompido: boolean }

/** ComfyUI de mentira: mesma forma de resposta que o real, sem GPU, sem modelos, sem vídeo. */
export class ComfySimulado {
  server!: Server;
  porta = 0;
  duracaoMs = 150;
  modo: 'ok' | 'erro' | 'erro_gpu' = 'ok';
  ramLivreGB = 14;
  vramLivreGB = 23.9;
  falhasConsulta = 0;          // próximas N consultas /history e /system_stats falham (500)
  consultas = 0;               // consultas /history recebidas (> 0 = o trabalhador já está vigiando a geração)
  ignorarInterrupt = false;
  jobs = new Map<string, Job>();
  envios: string[] = [];       // todo prompt_id recebido (para provar que não há duplicata)
  maxSimultaneos = 0;
  saidas?: (workflow: any) => Record<string, unknown>; // saída própria por fluxo (conferência)
  interrupts = 0;
  frees = 0;

  async iniciar(porta = 0): Promise<this> {
    this.server = createServer((req, res) => {
      const chunks: Buffer[] = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => this.tratar(req.method ?? 'GET', req.url ?? '/', Buffer.concat(chunks).toString(), res));
    });
    await new Promise<void>((ok) => this.server.listen(porta, '127.0.0.1', ok));
    this.porta = (this.server.address() as { port: number }).port;
    return this;
  }
  get url() { return `http://127.0.0.1:${this.porta}`; }
  async parar() { this.server.closeAllConnections(); await new Promise((ok) => this.server.close(ok)); }
  /** Esquece tudo, como um ComfyUI reiniciado. */
  reiniciar() { this.jobs.clear(); }

  private rodando(): Job[] { return [...this.jobs.values()].filter((j) => !j.interrompido && Date.now() < j.fimEm); }
  private tratar(metodo: string, url: string, corpo: string, res: import('node:http').ServerResponse) {
    const j = (c: number, o: unknown) => { res.writeHead(c, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
    const caminho = url.split('?')[0]!;
    const falha = () => this.falhasConsulta > 0 && (this.falhasConsulta--, true);
    if (caminho === '/system_stats') {
      if (falha()) return j(500, {});
      return j(200, { system: { ram_free: this.ramLivreGB * GB }, devices: [{ vram_free: this.vramLivreGB * GB }] });
    }
    if (caminho === '/queue') {
      return j(200, { queue_running: this.rodando().map((x) => [0, x.id, {}]), queue_pending: [] });
    }
    if (caminho === '/prompt' && metodo === 'POST') {
      const b = JSON.parse(corpo);
      const id: string = b.prompt_id;
      this.envios.push(id);
      const tinha = this.rodando().length;
      this.jobs.set(id, { id, saida: this.saidas?.(b.prompt), fimEm: Date.now() + this.duracaoMs, modo: this.modo, interrompido: false });
      this.maxSimultaneos = Math.max(this.maxSimultaneos, tinha + 1);
      return j(200, { prompt_id: id });
    }
    if (caminho.startsWith('/history/')) {
      this.consultas++;
      if (falha()) return j(500, {});
      const id = decodeURIComponent(caminho.slice(9));
      const job = this.jobs.get(id);
      if (!job || Date.now() < job.fimEm && !job.interrompido) return j(200, {});
      if (job.interrompido) return j(200, {});
      if (job.modo === 'ok') return j(200, { [id]: { status: { status_str: 'success', completed: true }, outputs: job.saida ?? { 75: { video: [{ filename: `${id}.mp4` }] } } } });
      const msg = job.modo === 'erro_gpu' ? 'HIP error: unspecified launch failure' : 'erro de teste';
      return j(200, { [id]: { status: { status_str: 'error', completed: false, messages: [['execution_error', { exception_message: msg }]] }, outputs: {} } });
    }
    if (caminho === '/interrupt') { this.interrupts++; if (!this.ignorarInterrupt) this.rodando().forEach((x) => (x.interrompido = true)); return j(200, {}); }
    if (caminho === '/free') { this.frees++; return j(200, {}); }
    j(404, {});
  }
}
