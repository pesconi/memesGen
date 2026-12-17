// Trava de placa entre sessões: o PC gera uma coisa por vez. mkdir é atômico: quem cria a pasta gera.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const TRAVA = '.claude/retomada/gpu.lock';
const DONO = join(TRAVA, 'dono.txt');

/** Espera a trava, roda a tarefa e solta no fim, mesmo com erro ou Ctrl+C. Nunca toma a trava de outra sessão. */
export async function comTrava<T>(entrega: string, tarefa: () => Promise<T>, prazoMin = 120): Promise<T> {
  const marca = `${entrega} ${new Date().toISOString()} pid ${process.pid}`;
  const limite = Date.now() + prazoMin * 60_000;
  let avisou = false;
  for (;;) {
    try { mkdirSync(TRAVA); break; } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e;
      if (Date.now() > limite) throw new Error(`trava ocupada há mais de ${prazoMin} min`);
      if (!avisou) { console.log('trava ocupada por outra sessão; esperando'); avisou = true; }
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
  const soltar = () => {
    try { if (readFileSync(DONO, 'utf8') === marca) rmSync(TRAVA, { recursive: true }); } catch { /* já solta */ }
  };
  const aoSair = () => { soltar(); process.exit(130); };
  process.once('SIGINT', aoSair);
  process.once('SIGTERM', aoSair);
  try {
    writeFileSync(DONO, marca);
    return await tarefa();
  } finally {
    soltar();
    process.off('SIGINT', aoSair);
    process.off('SIGTERM', aoSair);
  }
}
