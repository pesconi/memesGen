// Vídeo-prova de Natal, versão 3: cortes limpos no lugar do plano-sequência (projetos/natal/auditoria-v2.md, proposta B).
// Sem deformação entre imagens, sem fusão e sem ponte sobre corte do modelo. A duração sai do material, não do roteiro. Só CPU, sem custo. Mídia em cenas/prova/ (fora do Git).
//
//   node scripts/montagem-filme-v3.ts [nome]     gera <nome>-celular.mp4 (720x1280) e <nome>-1080x1920.mp4; nome padrão: video-prova-v3
//   node scripts/montagem-filme-v3.ts tempos     mostra onde cada plano cai na linha do tempo
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { LUFS_ALVO } from '../src/acabamento.ts';
import { V4 } from './ensaio-prova.ts';
import { quebrar, volume } from './montagem-prova.ts';
import { FONTE, NOITE, TRILHA, ambiente, curva, passo } from './montagem-sequencia.ts';
import { cartaoFinal } from './quadros-prova.ts';
import { Faixa, TAU, acaso, arrasto, onda, parciais, trilha } from './som-prova.ts';

const TMP = 'cenas/prova/tmp/filme-v3', SAIDA = 'cenas/prova/para-ver', FPS = 24;
/** A lâmpada apagada antes do clique, no quadro inteiro da cozinha (câmera parada): centro e raios do vidro. */
const vidro = (k: number) => `exp(-pow(pow((${k}*X-377)/36,2)+pow((${k}*Y-424)/43,2),3))`;
const ESCURO = [`geq=lum='lum(X,Y)*(1-0.3*${vidro(1)})':cb='128+(cb(X,Y)-128)*(1-0.6*${vidro(2)})':cr='128+(cr(X,Y)-128)*(1-0.6*${vidro(2)})'`, ...NOITE].join(',');
/** O modelo clareou demais o Papai Noel no flagrante: aquece só ele, numa máscara suave sobre a câmera parada. */
const ALVO = "255*exp(-pow(pow((X/W-0.82)/0.23,2)+pow((Y/H-0.60)/0.30,2),3))";
const NOEL_QUENTE = `format=gbrp,split=3[a][b][m];[b]colorchannelmixer=rr=0.90:gg=0.80:bb=0.68[g];[m]geq=r='${ALVO}':g='${ALVO}':b='${ALVO}'[k];[a][g][k]maskedmerge`;
/** Aproximação no corte: cobre o ponto em que o modelo fez o garfo surgir na mão (2,67 s do clipe). */
const GARFO = 'crop=iw/1.4:ih/1.4:iw-iw/1.4:ih*0.2';
/** Só o Papai Noel no começo da confissão: a tomada 3 ainda está mais aberta que o plano anterior até 7 s. */
const PERTO = 'crop=iw/1.75:ih/1.75:iw-iw/1.75:ih*0.12';
/** Quem entra é o assunto: deixa fora do quadro a travessa e os pratos que só fazem sentido na ceia. */
const ENTRAM = 'crop=iw/1.35:ih/1.35:iw*0.08:0';

/**
 * Plano do filme: quadros `de` até antes de `ate` do clipe. `v` = velocidade (nunca acima de 1,15 fora das entradas
 * sem fala; docs/fabrica.md 5.4). `novo` = clipe da proposta B, que só entra se existir e tiver sido aprovado lado a lado.
 */
export interface Plano { id: string; arq: string; de: number; ate: number; v?: number; filtro?: string }
export const PLANOS: Plano[] = [
  { id: 'e1', arq: `${V4}/entrada.mp4`, de: 6, ate: 100, filtro: ESCURO }, // entra no escuro e pousa o presente; corta no clique
  { id: 'n1', arq: `${V4}/noel-flagrado.mp4`, de: 8, ate: 36, filtro: NOEL_QUENTE }, // luz: ele pula, no mesmo lugar em que a entrada acabou
  { id: 's1', arq: `${V4}/susto.mp4`, de: 0, ate: 15 }, // quem acendeu: o susto do dono da casa
  { id: 'n2', arq: `${V4}/noel-flagrado.mp4`, de: 36, ate: 90, filtro: NOEL_QUENTE }, // "Ho… ho…"; sai antes de o modelo mudar a luz
  { id: 's2', arq: `${V4}/susto.mp4`, de: 43, ate: 70 }, // risadinha de boca fechada, com o último "ho…?" por cima; corta no olhar
  { id: 't2a', arq: `${V4}/tomada2.mp4`, de: 66, ate: 98 }, // o prato e o bilhete
  { id: 'pm', arq: `${V4}/pra-mim.mp4`, de: 2, ate: 72 }, // "Pra mim?"; corta quando ele olha para o prato
  { id: 'st1', arq: `${V4}/sentar.mp4`, de: 0, ate: 62 }, // senta e alcança o garfo
  { id: 'st2', arq: `${V4}/sentar.mp4`, de: 65, ate: 94, filtro: GARFO }, // a garfada
  { id: 'd', arq: `${V4}/delicia.mp4`, de: 0, ate: 120 }, // come, "Hmm… que delícia!"
  { id: 't3p', arq: `${V4}/tomada3.mp4`, de: 127, ate: 211, filtro: PERTO }, // "É sempre leite com biscoito…", de perto
  { id: 't3b', arq: `${V4}/tomada3.mp4`, de: 211, ate: 286 }, // "Ninguém nunca fez um prato pra mim."; a porta range e corta
  { id: 't4a', arq: `${V4}/tomada4.mp4`, de: 1, ate: 101 }, // a família na porta, "Senta aí…"
  { id: 'p4a', arq: `${V4}/ponte4b.mp4`, de: 0, ate: 56, v: 1.15, filtro: ENTRAM }, // elas entram
  { id: 'c', arq: `${V4}/ceia.mp4`, de: 0, ate: 121 }, // mais tarde, todos à mesa; cartão
];

/** Onde cada plano cai, em quadros do filme. */
export function linha(planos = PLANOS): { p: Plano; em: number; n: number }[] {
  let em = 0;
  return planos.map((p) => { const n = Math.round((p.ate - p.de) / (p.v ?? 1)); const r = { p, em, n }; em += n; return r; });
}
const LINHA = linha(), FIM = LINHA.at(-1)!;
/** Segundos do filme: o cartão entra com a ceia já em andamento, sem quadro parado. */
export const CARTAO = FIM.em / FPS + 1.6, TOTAL = (FIM.em + FIM.n) / FPS;
/** Segundo do filme em que cai o segundo `t` do clipe, contado pelo plano `id` (vale além dele se o vizinho continua o clipe). */
export function noFilme(id: string, t: number): number {
  const x = LINHA.find(({ p }) => p.id === id)!;
  return (x.em + (t * FPS - x.p.de) * x.n / (x.p.ate - x.p.de)) / FPS;
}
const inicio = (id: string) => LINHA.find(({ p }) => p.id === id)!.em / FPS;

/** Falas: trecho do som do clipe, o plano em que ele toca (velocidade normal) e a legenda. Só o Papai Noel fala. */
const FALAS: { id: string; clipe: string; som: readonly [number, number]; texto: string; legenda: [number, number] }[] = [
  { id: 'n1', clipe: `${V4}/noel-flagrado.mp4`, som: [0.5, 1.05], texto: '', legenda: [0, 0] },
  { id: 'n2', clipe: `${V4}/noel-flagrado.mp4`, som: [1.95, 4.4], texto: 'Ho… ho… ho…?', legenda: [2.05, 4.45] },
  { id: 'pm', clipe: `${V4}/pra-mim.mp4`, som: [0.3, 1.1], texto: 'Pra mim?', legenda: [0.35, 1.9] },
  { id: 'd', clipe: `${V4}/delicia.mp4`, som: [1.1, 4.35], texto: 'Hmm… que delícia!', legenda: [1.2, 4.5] },
  { id: 't3p', clipe: `${V4}/tomada3.mp4`, som: [5.55, 8.6], texto: 'É sempre leite com biscoito…', legenda: [5.65, 8.7] },
  { id: 't3b', clipe: `${V4}/tomada3.mp4`, som: [9.1, 11.85], texto: 'Ninguém nunca fez um prato pra mim.', legenda: [9.2, 11.85] },
  { id: 't4a', clipe: `${V4}/tomada4.mp4`, som: [0.4, 3.7], texto: 'Senta aí, que daqui ninguém sai sem comer!', legenda: [0.5, 4] },
];

const ff = (a: string[]) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });

function base(saida: string) {
  const arqs = LINHA.map(({ p, n }, i) => {
    const arq = `${TMP}/p-${String(i).padStart(2, '0')}.mp4`, v = (p.ate - p.de) / n;
    ff(['-i', p.arq, '-vf', `${p.filtro ? `${p.filtro},` : ''}select='between(n,${p.de},${p.ate - 1})',setpts=(N/${v.toFixed(5)})/${FPS}/TB,fps=${FPS}:round=near,scale=720:1280:flags=lanczos,setsar=1,tpad=stop_mode=clone:stop_duration=3,format=yuv420p`, '-an', '-frames:v', String(n), '-r', String(FPS), '-c:v', 'libx264', '-crf', '8', '-preset', 'veryfast', arq]);
    return arq;
  });
  writeFileSync(`${TMP}/lista.txt`, arqs.map((a) => `file '${a.split('/').at(-1)}'`).join('\n'));
  ff(['-f', 'concat', '-safe', '0', '-i', `${TMP}/lista.txt`, '-c', 'copy', saida]);
}

/** Legendas e cartão escritos no tamanho final, para a letra sair nítida nas duas versões. */
function acabar(entrada: string, som: string, largura: number, saida: string) {
  const k = largura / 720, pos: string[] = largura === 720 ? [] : [`scale=${largura}:${largura * 16 / 9}:flags=lanczos`, 'unsharp=5:5:0.45:5:5:0'];
  const texto = (nome: string, t: string, quando: string, y: number, tam: number) => t.split('\n').forEach((s, i) => {
    const arq = `${TMP}/${nome}-${i}.txt`;
    writeFileSync(arq, s);
    pos.push(`drawtext=fontfile='${FONTE}':textfile='${arq}':expansion=none:${quando}:x=(w-text_w)/2:y=${Math.round((y + i * tam * 1.28) * k)}:fontsize=${Math.round(tam * k)}:fontcolor=white:borderw=${Math.round(4 * k)}:bordercolor=black@0.85`);
  });
  FALAS.forEach((f, i) => { if (!f.texto) return; const [a, b] = f.legenda.map((t) => noFilme(f.id, t).toFixed(2)); texto(`fala${i}`, quebrar(f.texto), `enable='between(t,${a},${b})'`, 1030, 44); });
  const { familia, aviso } = cartaoFinal(), surge = `enable='gte(t,${CARTAO})':alpha='min(1,(t-${CARTAO})/0.4)'`;
  texto('cartao', `Feliz Natal e\nmuitas felicidades!\nFamília ${familia}`, surge, 70, 46);
  texto('aviso', aviso, surge, 1220, 24);
  ff(['-i', entrada, '-i', som, '-vf', `${pos.join(',')},format=yuv420p`, '-map', '0:v', '-map', '1:a', '-t', TOTAL.toFixed(3), '-c:v', 'libx264', '-crf', largura === 720 ? '21' : '18', '-preset', 'medium', '-c:a', 'aac', '-b:a', largura === 720 ? '128k' : '192k', '-movflags', '+faststart', saida]);
  console.log(JSON.stringify({ saida, ...volume(saida) }));
}

/** Passos do Papai Noel na entrada e o presente no balcão, em segundos do clipe da entrada. */
const PASSOS_ENTRADA = [1.45, 1.8, 2.15, 2.5], PRESENTE = 3.2;

/** Uma camada só do começo ao fim: ambiente e música atravessam todos os cortes; só a voz vem dos clipes. */
function som(saida: string) {
  const f = new Faixa(TOTAL), rnd = acaso(21), clique = inicio('n1');
  ambiente(f, rnd, TOTAL, clique);
  for (const t of PASSOS_ENTRADA) passo(f, rnd, noFilme('e1', t));
  f.somar(noFilme('e1', PRESENTE), onda(0.12, (x) => ((rnd() * 2 - 1) * 0.4 + Math.sin(TAU * 150 * x)) * Math.exp(-45 * x)), 0.2, 0.4);
  f.somar(noFilme('st1', 0.35), arrasto(0.5, rnd), 0.35, 0.3); // a cadeira
  const louca = parciais(0.4, [[1240, 0.5, 22], [2780, 0.5, 18], [4330, 0.3, 22], [6100, 0.15, 30]]);
  for (const [id, t, g] of [['st2', 2.8, 0.12], ['d', 1.7, 0.08]] as const) f.somar(noFilme(id, t), louca, g, 0.3);
  // A porta range no fim da confissão: o som puxa o corte para a família
  { let fase = 0; f.somar(inicio('t4a') - 1.15, onda(1.1, (x) => { fase += (300 + 190 * Math.sin(2.6 * x) + 25 * Math.sin(TAU * 11 * x)) / 48000; const d = fase % 1; return (d * 2 - 1) * Math.sin(Math.PI * x / 1.1) ** 0.7 * (0.6 + 0.4 * Math.sin(TAU * 23 * x)); }), 0.05, -0.6); }
  for (const t of [0.7, 1.3, 1.9]) passo(f, rnd, noFilme('p4a', t), 0.12);
  f.somar(inicio('c') - 0.45, arrasto(0.4, rnd), 0.16, 0); f.somar(inicio('c') + 0.5, louca, 0.07, -0.2); // cadeiras e louça levam à ceia
  for (let k = 0; k < 4; k++) f.somar(CARTAO + 0.4 + k * 0.08, parciais(1.8, [[[1175, 1568, 1976, 3136][k]! / 2, 0.6, 3], [[1175, 1568, 1976, 3136][k]! * 1.38, 0.3, 5]]), 0.05, k * 0.2 - 0.3);
  f.sala(0.4);
  f.gravar(`${TMP}/efeitos.wav`);
  // Uma música só, com duas voltas de 4 compassos (9,6 s) que não se notam; o ponto de partida no arquivo é escolhido
  // para o acorde final (28,2 s) cair junto com o cartão
  const volta = 9.6, e1 = 14.302, e2 = 19.102, x = 0.03, desvio = 28.2 + 2 * volta - (CARTAO + 0.4);
  trilha(TRILHA, [
    { em: 0, de: desvio, dur: e1 - desvio + x, entra: 0.8, sai: x },
    { em: e1 - desvio, de: e1 - volta, dur: e2 - e1 + volta + x, entra: x, sai: x },
    { em: e2 - desvio + volta, de: e2 - volta, dur: 30 - e2 + volta, entra: x, sai: 0.8 },
  ], TOTAL, `${TMP}/musica.wav`);

  const vozes = FALAS.map(({ id, clipe, som: [a, b] }, i) => {
    const arq = `${TMP}/voz-${i}.wav`, d = b - a;
    const corte = `atrim=${a}:${b},asetpts=PTS-STARTPTS,highpass=f=65,acompressor=threshold=0.08:ratio=2.5:attack=5:release=120,afade=t=in:d=0.04,afade=t=out:st=${(d - 0.12).toFixed(3)}:d=0.12`;
    const alvo = i === 4 || i === 5 ? -18 : -16; // a confissão é mais baixa
    ff(['-i', clipe, '-vn', '-af', `aresample=48000,${corte},volume=${(alvo - volume(clipe, `aresample=48000,${corte},aloop=loop=5:size=${Math.round(d * 48000)},`).lufs).toFixed(2)}dB,alimiter=limit=0.7:level=0`, '-ac', '2', '-ar', '48000', arq]);
    return { arq, em: noFilme(id, a) };
  });
  // Música baixinha no escuro, abre no prato, recolhe na confissão, cresce no convite e no cartão
  const nivel = curva([[0, -24], [clique, -22], [inicio('t2a'), -16], [inicio('st1'), -16], [noFilme('d', 1.2), -18], [noFilme('t3b', 6), -20], [inicio('t4a') - 0.5, -19], [noFilme('t4a', 3.8), -16], [CARTAO - 0.4, -9], [TOTAL, -9]]).replaceAll('T', 't');
  const grafo = [`[1:a]volume='pow(10,(${nivel})/20)':eval=frame[m]`, ...vozes.map((v, i) => `[${i + 2}:a]adelay=${Math.round(v.em * 1000)}:all=1[f${i}]`), `[0:a][m]${vozes.map((_, i) => `[f${i}]`).join('')}amix=inputs=${vozes.length + 2}:normalize=0:duration=first[a]`].join(';');
  ff(['-i', `${TMP}/efeitos.wav`, '-i', `${TMP}/musica.wav`, ...vozes.flatMap((v) => ['-i', v.arq]), '-filter_complex', grafo, '-map', '[a]', '-ar', '48000', `${TMP}/mistura.wav`]);
  ff(['-i', `${TMP}/mistura.wav`, '-af', `volume=${(LUFS_ALVO - volume(`${TMP}/mistura.wav`).lufs).toFixed(2)}dB,alimiter=limit=0.7:level=0`, '-ar', '48000', saida]);
}

if (import.meta.main) {
  if (process.argv[2] === 'tempos') {
    for (const { p, em, n } of LINHA) console.log(`${(em / FPS).toFixed(2)} s  ${p.id}  ${(n / FPS).toFixed(2)} s  x${((p.ate - p.de) / n).toFixed(2)}`);
    console.log(`cartão em ${CARTAO.toFixed(2)} s; total ${TOTAL.toFixed(2)} s`);
  } else {
    const nome = process.argv[2] ?? 'video-prova-v3';
    for (const l of ['celular', '1080x1920']) if (existsSync(`${SAIDA}/${nome}-${l}.mp4`) && !process.argv.includes('--refazer')) throw new Error(`${SAIDA}/${nome}-${l}.mp4 já existe (use --refazer)`);
    mkdirSync(TMP, { recursive: true });
    base(`${TMP}/base.mp4`);
    som(`${TMP}/som.wav`);
    acabar(`${TMP}/base.mp4`, `${TMP}/som.wav`, 720, `${SAIDA}/${nome}-celular.mp4`);
    acabar(`${TMP}/base.mp4`, `${TMP}/som.wav`, 1080, `${SAIDA}/${nome}-1080x1920.mp4`);
  }
}
