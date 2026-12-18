// Entrega A8: as cenas novas do vídeo de Natal (roteiro em projetos/natal/roteiro.md), LTX-2.5 imagem para vídeo a
// partir dos quadros da A3. As cenas 2 e 6 vêm prontas da A4 e da A5. Uma geração por vez, trava de placa entre
// sessões, porteiro antes, RAM vigiada, codificação de texto separada do vídeo e memória liberada depois.
//
//   node scripts/cenas-a8.ts <cena>:<seed> [<cena>:<seed> ...]      (sem argumento lista as cenas)
//
// Saída em cenas/a8/<cena>_s<seed>.mp4 (fora do Git); medidas em cenas/a8/medidas.jsonl.
// Com MEMESGEN_PRIORIDADE=1 o youtubeGen não barra (prioridade do PC, usuário, 2026-12-18); os limites de RAM valem sempre.
import { execFileSync } from 'node:child_process';
import { appendFileSync, copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { HttpComfy } from '../src/comfy.ts';
import { comTrava } from './trava-gpu.ts';

const comfy = new HttpComfy();
const QUADROS = 'projetos/natal/quadros/a3';
const SAIDA = 'cenas/a8';
const MODELOS = 'C:/Users/pesco/AppData/Local/Comfy-Desktop/ComfyUI-Shared';
// Limites aprovados pelo maestro (2026-12-18). Texto: cancela abaixo de 1,5 GB. Vídeo: o modelo fica estacionado na RAM
// (carregamento dinâmico do ComfyUI 0.49) e a RAM livre estabiliza em ~2,6 GB; cancela abaixo de 2,0 GB por 10 s ou 1,0 GB na hora.
const RAM_TEXTO_CRITICA = 1.5;
const RAM_VIDEO = { minima: 2.0, critica: 1.0 };
const RAM_INICIAL_GB = 12;
const PRAZO_MS = 25 * 60_000;

const INICIO = 'Use the provided start image as the first frame.';
const TRIPE = 'Locked-off static camera on a tripod.';
const DENTES = 'When speaking, a few small, even, natural off-white upper teeth show slightly and stay the same.';
// Receita da A4 (c3/c6): atuação contida, cabeça quase parada, sem citar texto nem legenda no prompt.
type Cena = { quadro: string; segundos: number; prompt: string };
export const CENAS: Record<string, Cena> = {
  // Plano geral calado (a tomada calada passou em 3 de 3 na A4). Sem aproximação: um movimento a menos para derivar.
  cena1: { quadro: 'q1.png', segundos: 3, prompt: `${INICIO} Wide shot of a Brazilian family seated at a Christmas Eve dinner table at night. ${TRIPE} The grandmother, the woman in the red blouse and the man in the green shirt talk quietly among themselves and smile, with small natural head movements only; their hands rest still on the table. The empty chair stays empty. The roast turkey and the dishes on the table stay exactly the same. Fairy lights glow steadily. Quiet murmur of family conversation, soft clinking of cutlery and the hum of a standing fan. No music.` },
  // A máscara não mexe a boca: a voz vem abafada de dentro dela.
  cena3: { quadro: 'q3.png', segundos: 3, prompt: `${INICIO} Medium shot of a stocky man in a red velvet Santa suit wearing a full-head rubber Santa Claus mask, standing still in an open glass veranda doorway at night. ${TRIPE} Two knocks on the door frame are heard, then he laughs in a deep, muffled, booming voice from inside the mask: "Ho, ho, ho!" His shoulders and round belly bounce with each laugh. The rubber mask stays completely rigid with its fixed painted smile and attached white beard; the mask never changes shape. His arms stay relaxed at his sides, gloved hands still. Crickets chirping outside. No music.` },
  // Variante da cena 3 (revisão da A8: na 1ª semente a boca da máscara articulava): a máscara é um objeto sem rosto vivo.
  cena3b: { quadro: 'q3.png', segundos: 3, prompt: `${INICIO} Medium shot of a stocky man in a red velvet Santa suit wearing a full-head rubber Halloween-style Santa Claus mask, standing still in an open glass veranda doorway at night. ${TRIPE} The mask is a lifeless rubber object: its painted eyes, cheeks and closed painted mouth never move, no facial animation at all. Two knocks on the door frame are heard, then a deep, muffled "Ho, ho, ho!" laugh comes from behind the rubber mask while only his shoulders and round belly bounce. His arms stay relaxed at his sides, gloved hands still. Crickets chirping outside. No music.` },
  // Variante da cena 4 (revisão da A8: careta, dentes à mostra e rosto envelhecendo): espanto contido, sem aproximação.
  cena4b: { quadro: 'q4.png', segundos: 4, prompt: `${INICIO} Close-up of the Brazilian woman with shoulder-length wavy dark-brown hair and a red sleeveless blouse at the Christmas table. ${TRIPE} The framing never changes. Subtle, natural surprise: her eyebrows stay slightly raised as in the first frame, no grimace, no frown lines added. Quietly and incredulously she says clearly in Brazilian Portuguese: "Gente, quem contratou um Papai Noel?" She speaks softly with small mouth movements; her face, smooth skin, hair and thin gold necklace stay exactly the same as in the first frame; her head stays still. Natural lip sync, no hand movement. ${DENTES} The blurred fairy lights behind her stay the same. Realistic lighting, only her voice and the quiet hum of a standing fan. No music.` },
  cena4: { quadro: 'q4.png', segundos: 4, prompt: `${INICIO} Close-up of the Brazilian woman with shoulder-length wavy dark-brown hair and a red sleeveless blouse at the Christmas table. ${TRIPE} She stays frozen in shock with wide eyes, glances at the doorway off-camera, and, restrained and incredulous, says clearly in Brazilian Portuguese: "Gente, quem contratou um Papai Noel?" She speaks quietly with small mouth movements; her face, hair and thin gold necklace stay the same as in the first frame; her head stays almost still. Natural lip sync, no hand movement. ${DENTES} Realistic lighting, only her voice and the quiet hum of a standing fan. No music.` },
  cena5: { quadro: 'q5.png', segundos: 3, prompt: `${INICIO} Close-up of the elderly Brazilian grandmother with short curly white hair, staring at a doorway off-camera. ${TRIPE} Her eyes slowly widen in astonishment and she whispers clearly in Brazilian Portuguese: "Meu Deus do céu..." She whispers with small mouth movements; her face, curly white hair and small gold earrings stay the same as in the first frame; her head stays still. Natural lip sync, no hand movement. ${DENTES} Realistic lighting, only her whisper and the quiet hum of a standing fan. No music.` },
  cena7: { quadro: 'q7.png', segundos: 4, prompt: `${INICIO} Medium close-up of the stocky Brazilian man with short salt-and-pepper hair in an open red velvet Santa suit, sweaty and flushed, in a living room with Christmas lights. ${TRIPE} He catches his breath, grins warmly at the camera and says cheerfully and clearly in Brazilian Portuguese: "Feliz Natal, família! Sobrou rabanada?" He speaks with small natural mouth movements; his face, hair and suit stay the same as in the first frame; small head movements only, no hand movement. Natural lip sync. ${DENTES} Realistic lighting, his voice, his panting breath and family laughter starting off-camera. No music.` },
  cena8: { quadro: 'q8.png', segundos: 3, prompt: `${INICIO} Medium shot across a Christmas dinner table: the elderly grandmother with curly white hair and the woman in the red blouse seated side by side, the man in the green shirt behind them. ${TRIPE} Both women burst into warm laughter with small head movements; the grandmother says clearly in Brazilian Portuguese: "Zeca, seu doido!" Natural lip sync. Their faces stay the same as in the first frame; their hands stay still on the table; the food on the table stays the same. Sound of warm family laughter. No music.` },
};

const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));
type No = { class_type: string; inputs: Record<string, unknown>; _meta: { title: string } };
type Arquivo = { filename: string; subfolder: string; type: string };

function porteiro(): void {
  if (process.env.MEMESGEN_PRIORIDADE !== '1') {
    const yt = execFileSync('node', ['--disable-warning=ExperimentalWarning', 'scripts/porteiro-vigia.ts', '--uma-vez'], { encoding: 'utf8', timeout: 30_000 });
    if (!/youtubeGen livre/.test(yt) && !/ECONNREFUSED/.test(yt)) throw new Error(`porteiro (youtubeGen): ${yt.trim()}`);
  }
  try { console.log(execFileSync('powershell', ['-NoProfile', '-File', 'scripts/porteiro.ps1'], { encoding: 'utf8' }).trim()); }
  catch (e) { throw new Error(`porteiro: ${(e as { stdout?: string }).stdout ?? e}`); }
}

async function enviarImagem(caminho: string): Promise<string> {
  const fd = new FormData();
  fd.append('image', new Blob([readFileSync(caminho)], { type: 'image/png' }), `a8_${basename(caminho)}`);
  fd.append('overwrite', 'true');
  const r = await fetch(new URL('/upload/image', comfy.base), { method: 'POST', body: fd });
  if (!r.ok) throw new Error(`upload ${caminho}: ${r.status}`);
  return ((await r.json()) as { name: string }).name;
}

const no = (class_type: string, title: string, inputs: Record<string, unknown>): No => ({ class_type, inputs, _meta: { title } });
function grafoTexto(prompt: string, negativo: string, tag: string): Record<string, No> {
  return {
    clip: no('CLIPLoader', 'Codificador de texto do LTX', { clip_name: 'gemma4-12b-with-proj-ltx-2.5-comfy-int8-convrot.safetensors', type: 'ltxv', device: 'default' }),
    pos: no('CLIPTextEncode', 'Pedido', { text: prompt, clip: ['clip', 0] }),
    neg: no('CLIPTextEncode', 'Negativo', { text: negativo, clip: ['clip', 0] }),
    spos: no('SaveConditioning', 'Salvar pedido', { conditioning: ['pos', 0], filename_prefix: `a8_cond/${tag}_pos` }),
    sneg: no('SaveConditioning', 'Salvar negativo', { conditioning: ['neg', 0], filename_prefix: `a8_cond/${tag}_neg` }),
  };
}
/** Copia as codificações salvas para models/embeddings, onde o ConditioningLoader as acha. */
function moverCodificacoes(tag: string): { pos: string; neg: string } {
  const origem = join(MODELOS, 'output', 'a8_cond');
  const destino = join(MODELOS, 'models', 'embeddings');
  mkdirSync(destino, { recursive: true });
  const achar = (lado: string) => {
    const f = readdirSync(origem).filter((x) => x.startsWith(`${tag}_${lado}`) && x.endsWith('.safetensors')).sort().pop();
    if (!f) throw new Error(`codificação ${tag}_${lado} não encontrada em ${origem}`);
    copyFileSync(join(origem, f), join(destino, f));
    return f;
  };
  return { pos: achar('pos'), neg: achar('neg') };
}
function grafoClipe(imagem: string, cond: { pos: string; neg: string }, seed: number, segundos: number, prefixo: string) {
  const g = JSON.parse(readFileSync('workflows/ltx_i2v_api.json', 'utf8'));
  g['398:364'] = no('ConditioningLoader', 'Pedido codificado', { conditioning_name: cond.pos });
  g['398:373'] = no('ConditioningLoader', 'Negativo codificado', { conditioning_name: cond.neg });
  g['395'].inputs.image = imagem;
  g['403'].inputs.megapixels = 0.3;
  g['398:362'].inputs.value = segundos;
  g['398:339'].inputs.noise_seed = seed;
  g['75'].inputs.filename_prefix = prefixo;
  return g;
}

/** Espera o pedido terminar vigiando a RAM; devolve o arquivo do nó `saida` (ou nada) e a RAM mínima vista. */
async function acompanhar(id: string, limites: { minima: number; critica: number }, prazo: number, saida?: string): Promise<{ arq?: Arquivo; ramMinima: number }> {
  const inicio = Date.now();
  let ramMinima = Infinity;
  let baixaDesde: number | null = null;
  try {
    for (;;) {
      await dormir(2000);
      if (Date.now() - inicio > prazo) throw new Error('passou do prazo');
      const livre = await comfy.estado().then((e) => e.ramLivreGB, () => null);
      if (livre !== null) {
        ramMinima = Math.min(ramMinima, livre);
        if (livre < limites.minima) baixaDesde ??= Date.now(); else baixaDesde = null;
        if (livre < limites.critica || (baixaDesde !== null && Date.now() - baixaDesde > 10_000)) throw new Error(`RAM livre ${livre.toFixed(1)} GB`);
      }
      const c = await comfy.consultar(id).catch(() => null);
      if (c?.situacao === 'erro') throw new Error(c.erro);
      if (c?.situacao === 'pronta') {
        if (!saida) return { ramMinima };
        const s = (c.saida as Record<string, { images?: Arquivo[]; videos?: Arquivo[] }>)[saida];
        const arq = s?.images?.[0] ?? s?.videos?.[0];
        if (!arq) throw new Error(`sem vídeo na saída: ${JSON.stringify(c.saida).slice(0, 300)}`);
        return { arq, ramMinima };
      }
    }
  } catch (e) {
    const s = await comfy.consultar(id).catch(() => null);
    if (s?.situacao === 'rodando' || s?.situacao === 'pendente') await comfy.interromper().catch(() => {});
    throw e;
  } finally {
    await comfy.liberar().catch(() => {});
    await dormir(6000);
  }
}

async function esperarRam(): Promise<number> {
  await comfy.liberar();
  let livre = 0;
  for (let i = 0; i < 15; i++) {
    livre = (await comfy.estado()).ramLivreGB;
    if (livre >= RAM_INICIAL_GB) return livre;
    await dormir(2000);
  }
  throw new Error(`porteiro: RAM livre ${livre.toFixed(1)} GB antes de começar`);
}

async function gerar(nome: string, seed: number): Promise<void> {
  const cena = CENAS[nome];
  porteiro();
  const inicio = Date.now();
  const tag = `${nome}_s${seed}_${Date.now()}`;
  const negativo = JSON.parse(readFileSync('workflows/ltx_i2v_api.json', 'utf8'))['398:373'].inputs.text as string;
  await esperarRam();
  await acompanhar(await comfy.enviar(grafoTexto(cena.prompt, negativo, tag) as never, randomUUID()), { minima: 0, critica: RAM_TEXTO_CRITICA }, 5 * 60_000);
  const cond = moverCodificacoes(tag);
  const imagem = await enviarImagem(join(QUADROS, cena.quadro));
  const ramInicial = await esperarRam();
  const id = await comfy.enviar(grafoClipe(imagem, cond, seed, cena.segundos, `natal_a8/${nome}_s${seed}`) as never, randomUUID());
  const { arq, ramMinima } = await acompanhar(id, RAM_VIDEO, PRAZO_MS, '75');
  const r = await fetch(new URL(`/view?${new URLSearchParams(arq!)}`, comfy.base));
  if (!r.ok) throw new Error(`baixar: ${r.status}`);
  const arquivo = join(SAIDA, `${nome}_s${seed}.mp4`);
  writeFileSync(arquivo, Buffer.from(await r.arrayBuffer()));
  const medida = { arquivo, quadro: cena.quadro, duracao: cena.segundos, seed, segundos: Math.round((Date.now() - inicio) / 1000), ramInicial: +ramInicial.toFixed(1), ramMinima: +ramMinima.toFixed(1), quando: new Date().toISOString() };
  appendFileSync(join(SAIDA, 'medidas.jsonl'), `${JSON.stringify(medida)}\n`);
  console.log(JSON.stringify(medida));
}

async function main(): Promise<void> {
  const pedidos = process.argv.slice(2).map((p) => p.split(':'));
  if (!pedidos.length) { console.log(`cenas: ${Object.keys(CENAS).join(' ')}`); return; }
  for (const [nome, seed] of pedidos) if (!CENAS[nome] || !/^\d+$/.test(seed ?? '')) throw new Error(`pedido inválido: ${nome}:${seed}`);
  mkdirSync(SAIDA, { recursive: true });
  for (const [nome, seed] of pedidos) {
    for (let tentativa = 1; ; tentativa++) {
      try { await comTrava('A8', () => gerar(nome, Number(seed)), 240); break; } catch (e) {
        // Porteiro fechado (memória ainda não devolvida): solta a trava, espera e tenta de novo.
        if (tentativa >= 15 || !(e instanceof Error) || !e.message.startsWith('porteiro')) throw e;
        console.log(`${e.message.slice(0, 200)}; nova tentativa em 1 min`);
        await dormir(60_000);
      }
    }
  }
}

main().catch((e) => { console.error(String(e instanceof Error ? e.message : e)); process.exit(1); });
