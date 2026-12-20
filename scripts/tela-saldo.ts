// Monta a demonstração da tela do saldo num arquivo só, para abrir no celular: node scripts/tela-saldo.ts <filme.mp4> <saída.html> <t1,t2,…>
// As regras da página são as de src/saldo.ts e os preços os de dados/saldo.json. A saída leva imagens do filme: fica fora do Git.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const [filme, saida, tempos] = process.argv.slice(2);
if (!filme || !saida || !tempos) throw new Error('uso: tela-saldo.ts <filme.mp4> <saída.html> <t1,t2,…>');
const ler = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const uri = (tipo: string, b: Buffer) => `data:${tipo};base64,${b.toString('base64')}`;
const cenas = tempos.split(',').map((t) => uri('image/jpeg', execFileSync('ffmpeg', ['-v', 'error', '-ss', t, '-i', filme, '-frames:v', '1', '-vf', 'scale=360:-2', '-q:v', '4', '-f', 'mjpeg', '-'], { maxBuffer: 1e8 })));
const dados = JSON.stringify({ plano: JSON.parse(ler('dados/saldo.json')).plano, cenas, filme: uri('video/mp4', readFileSync(filme)) });
const regras = stripTypeScriptTypes(ler('src/saldo.ts')).replace(/^export /gm, '');
writeFileSync(saida, `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><title>Saldo do filme</title><style>${ler('web/sala/sala.css')}\n${ler('web/saldo/saldo.css')}</style></head><body><header class="conta"></header><main></main><footer class="demo"></footer><script type="module">const DADOS = ${dados};\n${regras}\n${ler('web/saldo/tela.js')}</script></body></html>`);
console.log(`${saida}: ${(readFileSync(saida).length / 1e6).toFixed(1)} MB`);
