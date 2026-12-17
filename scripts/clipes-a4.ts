// Entrega A4: tomada realista estável com fala (cena 2 do vídeo de Natal), LTX-2.5 imagem para vídeo.
// Uma geração por vez, com trava entre sessões, porteiro antes e memória liberada depois. Mede tempo e RAM livre mínima.
//
//   node scripts/clipes-a4.ts <variação>:<seed> [<variação>:<seed> ...]      (sem argumento lista as variações)
//
// Entrada em projetos/natal/quadros/a3/, saída em cenas/a4/ (as duas fora do Git). Medidas em cenas/a4/medidas.jsonl.
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { HttpComfy } from '../src/comfy.ts';
import { comTrava } from './trava-gpu.ts';

const comfy = new HttpComfy();
const QUADROS = 'projetos/natal/quadros/a3';
const SAIDA = 'cenas/a4';
const RAM_MINIMA_GB = 0.8; // abaixo disto interrompe para não travar o PC
const PRAZO_MS = 25 * 60_000;

const INICIO = 'Use the provided start image as the first frame. Medium close-up of the elderly Brazilian woman at the Christmas table.';
const INICIO_CLOSE = INICIO.replace('Medium close-up', 'Close-up');
const CONTIDA = 'She speaks quietly in a low, dry voice, with small mouth movements. Her frown, eyebrows, wrinkles and half-closed suspicious eyes stay the same as in the first frame; her head stays still. Natural lip sync, no hand movement.';
const FALA = 'says clearly in Brazilian Portuguese: "Cadê o Zeca? Vai perder a ceia de novo!"';
const FIM = 'Realistic lighting, no music, only her voice and quiet room ambience. No text, no subtitles, no black frames.';
const DENTES = 'When she speaks, a few small, even, natural off-white upper teeth show slightly and stay the same.';
const FIM_SEM_TEXTO = 'Realistic lighting, only her voice and quiet room ambience.';

type Variacao = { quadro: string; mp: number; segundos: number; prompt: string };
const BASE: Variacao = {
  quadro: 'q2.png', mp: 0.3, segundos: 4,
  prompt: `${INICIO} Static camera. She glances sideways at an empty chair, then looks back at the camera and ${FALA} Natural lip sync, small head movements, no hand movement. ${FIM}`,
};
const VARIACOES: Record<string, Variacao> = {
  base: BASE,
  // (a) só a resolução muda
  a: { ...BASE, mp: 0.6 },
  // (b) só o ritmo do movimento muda
  b: { ...BASE, prompt: `${INICIO} Static camera, one continuous shot. Very slowly, only her eyes move to the side toward an empty chair and slowly return to the camera; her head stays almost still. Then, calmly, she ${FALA} Natural lip sync, slow and minimal movement, shoulders still, no hand movement. ${FIM}` },
  // (c) o olhar vira outro quadro-chave: corte seco entre c1 (olha a cadeira, sem fala) e c2 (já olhando para a câmera, só fala)
  c1: { quadro: 'q2olhar.png', mp: 0.3, segundos: 2, prompt: `${INICIO} Static camera. She keeps looking sideways at an empty chair, silent, mouth closed, suspicious; she only blinks and breathes. No hand movement. Realistic lighting, no music, nobody speaks, only quiet room ambience. No text, no subtitles, no black frames.` },
  c2: { ...BASE, prompt: `${INICIO} Static camera. She looks straight at the camera the whole time and ${FALA} Natural lip sync, small head movements, no hand movement. ${FIM}` },
  // (c) com a fala refeita, porque em c2 a expressão forte mudava o rosto: c3 contém a atuação, c4 fecha o quadro no rosto, c5 junta as duas
  c3: { ...BASE, prompt: `${INICIO} Static camera. She looks straight at the camera the whole time and, deadpan and restrained, ${FALA} ${CONTIDA} ${FIM}` },
  c4: { ...BASE, quadro: 'q2close.png', prompt: `${INICIO_CLOSE} Static camera. She looks straight at the camera the whole time and ${FALA} Natural lip sync, small head movements, no hand movement. ${FIM}` },
  c5: { ...BASE, quadro: 'q2close.png', prompt: `${INICIO_CLOSE} Static camera. She looks straight at the camera the whole time and, deadpan and restrained, ${FALA} ${CONTIDA} ${FIM}` },
  // (c) sem citar texto nem legenda (em c5 e b a menção trouxe legenda falsa) e com os dentes descritos (o quadro inicial tem a boca fechada)
  c6: { ...BASE, quadro: 'q2close.png', prompt: `${INICIO_CLOSE} Locked-off static camera on a tripod. She looks straight at the camera the whole time and, deadpan and restrained, ${FALA} ${CONTIDA} ${DENTES} ${FIM_SEM_TEXTO}` },
  // (a)+(c) 0,6 MP em tomadas de 2 s, uma frase por tomada: metade da duração para compensar o dobro de pixels na memória
  c7: { quadro: 'q2close.png', mp: 0.6, segundos: 2, prompt: `${INICIO_CLOSE} Locked-off static camera on a tripod. She looks straight at the camera the whole time and, deadpan and restrained, says clearly in Brazilian Portuguese: "Cadê o Zeca?" ${CONTIDA} ${DENTES} ${FIM_SEM_TEXTO}` },
  // c3 com uma frase só em 2 s: testa se o defeito vem da segunda frase
  c8: { ...BASE, segundos: 2, prompt: `${INICIO} Static camera. She looks straight at the camera the whole time and, deadpan and restrained, says clearly in Brazilian Portuguese: "Cadê o Zeca?" ${CONTIDA} ${FIM}` },
};

const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Motivo para não gerar, ou null. Banco desligado = youtubeGen não renderiza (docs/porteiro.md). */
function youtubeGenOcupado(): string | null {
  const t = execFileSync('node', ['--disable-warning=ExperimentalWarning', 'scripts/porteiro-vigia.ts', '--uma-vez'], { encoding: 'utf8', timeout: 30_000 });
  return /youtubeGen livre/.test(t) || /ECONNREFUSED/.test(t) ? null : t.trim();
}
function porteiro(): void {
  const yt = youtubeGenOcupado();
  if (yt) throw new Error(`porteiro (youtubeGen): ${yt}`);
  try { console.log(execFileSync('powershell', ['-NoProfile', '-File', 'scripts/porteiro.ps1'], { encoding: 'utf8' }).trim()); }
  catch (e) { throw new Error(`porteiro: ${(e as { stdout?: string }).stdout ?? e}`); }
}

async function enviarImagem(caminho: string): Promise<string> {
  const fd = new FormData();
  fd.append('image', new Blob([readFileSync(caminho)], { type: 'image/png' }), `a4_${basename(caminho)}`);
  fd.append('overwrite', 'true');
  const r = await fetch(new URL('/upload/image', comfy.base), { method: 'POST', body: fd });
  if (!r.ok) throw new Error(`upload ${caminho}: ${r.status}`);
  return ((await r.json()) as { name: string }).name;
}

function grafo(v: Variacao, imagem: string, seed: number, prefixo: string) {
  const g = JSON.parse(readFileSync('workflows/ltx_i2v_api.json', 'utf8'));
  g['395'].inputs.image = imagem;
  g['403'].inputs.megapixels = v.mp;
  g['398:376'].inputs.value = v.prompt;
  g['398:362'].inputs.value = v.segundos;
  g['398:339'].inputs.noise_seed = seed;
  g['75'].inputs.filename_prefix = prefixo;
  return g;
}

async function gerar(nome: string, seed: number): Promise<void> {
  const v = VARIACOES[nome];
  porteiro();
  const imagem = await enviarImagem(join(QUADROS, v.quadro));
  const ramInicial = (await comfy.estado()).ramLivreGB;
  let ramMinima = ramInicial;
  const inicio = Date.now();
  const id = await comfy.enviar(grafo(v, imagem, seed, `natal_a4/${nome}_s${seed}`), randomUUID());
  try {
    let video: { filename: string; subfolder: string; type: string } | undefined;
    let ultimoVigia = Date.now();
    while (!video) {
      await dormir(2000);
      if (Date.now() - inicio > PRAZO_MS) throw new Error('passou do prazo');
      // Consulta isolada pode falhar durante a carga do modelo: tenta de novo na volta seguinte.
      const livre = await comfy.estado().then((e) => e.ramLivreGB, () => null);
      if (livre !== null) ramMinima = Math.min(ramMinima, livre);
      if (livre !== null && livre < RAM_MINIMA_GB) throw new Error(`RAM livre ${livre.toFixed(1)} GB`);
      if (Date.now() - ultimoVigia > 30_000) {
        ultimoVigia = Date.now();
        const yt = youtubeGenOcupado();
        if (yt) throw new Error(`cedeu o PC: ${yt}`);
      }
      const c = await comfy.consultar(id).catch(() => null);
      if (c?.situacao === 'erro') throw new Error(c.erro);
      if (c?.situacao === 'pronta') {
        const s = (c.saida as Record<string, { images?: typeof video[]; videos?: typeof video[] }>)['75'];
        video = s?.images?.[0] ?? s?.videos?.[0];
        if (!video) throw new Error(`sem vídeo na saída: ${JSON.stringify(c.saida).slice(0, 300)}`);
      }
    }
    const segundos = Math.round((Date.now() - inicio) / 1000);
    const r = await fetch(new URL(`/view?${new URLSearchParams(video)}`, comfy.base));
    if (!r.ok) throw new Error(`baixar: ${r.status}`);
    const arquivo = join(SAIDA, `${nome}_s${seed}.mp4`);
    writeFileSync(arquivo, Buffer.from(await r.arrayBuffer()));
    const medida = { arquivo, mp: v.mp, duracao: v.segundos, seed, segundos, ramInicial: +ramInicial.toFixed(1), ramMinima: +ramMinima.toFixed(1), quando: new Date().toISOString() };
    appendFileSync(join(SAIDA, 'medidas.jsonl'), `${JSON.stringify(medida)}\n`);
    console.log(JSON.stringify(medida));
  } catch (e) {
    const s = await comfy.consultar(id).catch(() => null);
    if (s?.situacao === 'rodando') await comfy.interromper();
    throw e;
  } finally {
    await comfy.liberar().catch(() => {});
    await dormir(6000);
  }
}

async function main(): Promise<void> {
  const pedidos = process.argv.slice(2).map((p) => p.split(':'));
  if (!pedidos.length) { console.log(`variações: ${Object.keys(VARIACOES).join(' ')}`); return; }
  for (const [nome, seed] of pedidos) if (!VARIACOES[nome] || !/^\d+$/.test(seed ?? '')) throw new Error(`pedido inválido: ${nome}:${seed}`);
  mkdirSync(SAIDA, { recursive: true });
  for (const [nome, seed] of pedidos) {
    for (let tentativa = 1; ; tentativa++) {
      try { await comTrava('A4', () => gerar(nome, Number(seed))); break; } catch (e) {
        // Porteiro fechado (memória ainda não devolvida, PC ocupado): solta a trava, espera e tenta de novo.
        if (tentativa >= 15 || !(e instanceof Error) || !e.message.startsWith('porteiro')) throw e;
        console.log(`${e.message.slice(0, 200)}; nova tentativa em 1 min`);
        await dormir(60_000);
      }
    }
    await dormir(12_000); // dá a vez à outra sessão
  }
}

main().catch((e) => { console.error(String(e instanceof Error ? e.message : e)); process.exit(1); });
