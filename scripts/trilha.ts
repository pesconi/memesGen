// Trilha original na ElevenLabs Music, composta nos tempos do filme (seções com duração exata). Sem letra.
//   node scripts/trilha.ts <plano.json> <saida.mp3>     (pago; mede o custo pelos créditos gastos)
// Aprovado pelo dono em 2026-12-21: "Aprovo, chave colocada" (até US$ 2,00 para 3 versões da trilha do filme do cliente).
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { chave } from './video-pago.ts';

export const TRILHA = { livro: 'cenas/heroi-cliente-teste/gastos-trilha.jsonl', teto: 2.0 };
/** Plano Creator da ElevenLabs: US$ 22 por 100 mil créditos. */
export const USD_POR_CREDITO = 22 / 100_000;
/** Reserva por versão antes de gerar (uma faixa de até 30 s). */
export const RESERVA_USD = 0.6;

export interface Secao { nome: string; ms: number; estilos: string[]; evitar?: string[] }
export interface PlanoTrilha { estilos: string[]; evitar: string[]; secoes: Secao[] }

export function gastoTrilha(livro = TRILHA.livro): number {
  if (!existsSync(livro)) return 0;
  return readFileSync(livro, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)).reduce((s, x) => s + (x.usd ?? 0), 0);
}

export function corpo(p: PlanoTrilha) {
  for (const s of p.secoes) if (s.ms < 3000 || s.ms > 120000) throw new Error(`seção ${s.nome}: ${s.ms} ms fora de 3000 a 120000`);
  return {
    model_id: 'music_v1',
    composition_plan: {
      positive_global_styles: p.estilos, negative_global_styles: p.evitar,
      sections: p.secoes.map((s) => ({ section_name: s.nome, positive_local_styles: s.estilos, negative_local_styles: s.evitar ?? [], duration_ms: s.ms, lines: [] })),
    },
  };
}

async function creditos(key: string): Promise<number> {
  const r = await fetch('https://api.elevenlabs.io/v1/user/subscription', { headers: { 'xi-api-key': key } });
  if (!r.ok) throw new Error(`ElevenLabs HTTP ${r.status}`);
  return (await r.json()).character_count;
}

if (import.meta.main) {
  const [arq, saida] = process.argv.slice(2);
  if (!arq || !saida) throw new Error('uso: node scripts/trilha.ts <plano.json> <saida.mp3>');
  if (existsSync(saida)) throw new Error(`${saida} já existe`);
  const antes = gastoTrilha();
  if (antes + RESERVA_USD > TRILHA.teto + 1e-9) throw new Error(`recusado: gasto ${antes.toFixed(2)} + reserva ${RESERVA_USD} > teto ${TRILHA.teto} US$`);
  const key = chave('ELEVENLABS_API_KEY'), c0 = await creditos(key);
  const r = await fetch('https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192', {
    method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json' }, body: JSON.stringify(corpo(JSON.parse(readFileSync(arq, 'utf8')))),
  });
  // Os créditos da música não aparecem na hora na assinatura: sem medida, conta a reserva inteira (estimativa conservadora).
  const c1 = await creditos(key), usd = c1 > c0 ? (c1 - c0) * USD_POR_CREDITO : RESERVA_USD;
  const reg = { quando: new Date().toISOString(), modelo: 'elevenlabs-music', plano: arq, saida, creditos: c1 - c0, usd, estimado: c1 <= c0 };
  if (!r.ok) { appendFileSync(TRILHA.livro, JSON.stringify({ ...reg, erro: `HTTP ${r.status}` }) + '\n'); throw new Error(`ElevenLabs HTTP ${r.status}: ${(await r.text()).slice(0, 400)}`); }
  writeFileSync(saida, Buffer.from(await r.arrayBuffer()));
  appendFileSync(TRILHA.livro, JSON.stringify(reg) + '\n');
  console.log(JSON.stringify({ saida, creditos: c1 - c0, usd: +usd.toFixed(3), total: +gastoTrilha().toFixed(2) }));
}
