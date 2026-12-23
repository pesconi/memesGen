// Rota B do teste de qualidade (2026-12-18): vídeo e voz em serviços pagos, com teto de gasto somando todos.
// Chaves só em .env.local (FAL_KEY, RUNWAY_API_KEY, GEMINI_API_KEY, ELEVENLABS_API_KEY); nunca impressas.
// Antes de cada chamada estima o custo pelo preço publicado e recusa se o total passar do teto.
// Cada chamada (feita ou falhada depois do envio) entra no livro de gastos da produção.
// Sem --producao vale o livro do teste de rotas; cada produção tem livro e teto próprios (PRODUCOES).
//
//   node scripts/video-pago.ts --producao prova imagem <modelo> <saida.png> "<prompt>" [ref1.jpg ref2.png ...]
//   node scripts/video-pago.ts --producao prova lote <pedidos.json>   ([{modelo, saida, prompt, refs}], pula o que já existe)
//   node scripts/video-pago.ts gerar <modelo> <imagem.png> <saida.mp4> <segundos> "<prompt>" [--sem-audio] [--guia <video.mp4>] [--final <imagem.png>]
//   node scripts/video-pago.ts transcrever <clipe.mp4> [idioma]   (confere a fala de personagem inventado)
//   node scripts/video-pago.ts voz <voice_id> <saida.mp3> "<texto>"
//   node scripts/video-pago.ts vozes [filtro]       (lista vozes da ElevenLabs)
//   node scripts/video-pago.ts gasto | precos | chaves
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { AuditoriaPendente, exigirAuditoria } from '../src/auditor.ts';

export const TETO_EUR = 20; // teto do dono
export const EUR_USD = 1.05; // câmbio conservador (o real em dez/2026 é maior), para o teto em US$ nunca passar de 20 €
export const TETO_USD = Math.floor(TETO_EUR * EUR_USD * 100) / 100;

export interface Producao {
  livro: string;
  /** Teto da produção inteira, em US$. */
  teto: number;
  /** Limite da etapa em curso; some ou aumenta quando o dono libera a etapa seguinte. */
  tetoEtapa?: number;
  /** Planos com vídeo liberado pelo dono (nome do arquivo de saída, sem extensão, em lista ou padrão); true = todos. */
  video: true | string[] | RegExp;
  /** Modelos de vídeo liberados na etapa; ausente = todos. */
  modelosVideo?: string[];
  /** Pedido e laudo do auditor (scripts/auditor.ts). Sem eles, nenhum vídeo desta produção é pago. */
  auditoria?: { pedido: string; laudo: string };
}

export const PRODUCOES: Record<string, Producao> = {
  qualidade: { livro: 'cenas/qualidade/gastos.jsonl', teto: TETO_USD, video: true },
  // Ano Novo com a família inventada. O dono liberou em 2026-12-23 até 0,80 para a cena dos fogos (0,928 gastos com a foto) e depois até 3,80 para as seis cenas que faltavam
  anonovo: { livro: 'cenas/ano-novo/gastos.jsonl', teto: 4.72, video: ['praia', 'avos', 'mae', 'pes', 'paimenina'], modelosVideo: ['kling4'], auditoria: { pedido: 'cenas/ano-novo/pedido-filme.json', laudo: 'cenas/ano-novo/auditoria-filme/laudo.json' } },
  // Presente personalizado em desenho animado, com duas crianças inventadas. O dono liberou até 3,00 em 2026-12-23
  presente: { livro: 'cenas/presente-teste/gastos.jsonl', teto: 3, video: ['a-estrela', 'a-ceu'], modelosVideo: ['kling4'], auditoria: { pedido: 'cenas/presente-teste/pedido.json', laudo: 'cenas/presente-teste/auditoria/laudo.json' } },
  // Só retratos de frente das duas crianças inventadas, em desenho (dono, 2026-12-23: "Aprovo até US$ 1,00"). Sem vídeo.
  retrato: { livro: 'cenas/retrato-teste/gastos.jsonl', teto: 1, video: [] },
  // Uma cena nova de cada criança em outro ângulo, só imagens (dono, 2026-12-23: "Aprovo até US$ 0,60").
  'retrato-cena': { livro: 'cenas/retrato-cena/gastos.jsonl', teto: 0.6, video: [] },
  // Vídeo-prova de Natal: o dono somou até 10 US$ aos 18,09 já gastos para as tomadas 2 a 4 no Kling 4 (2026-12-18).
  // Filme completo em 26,58. Conserto com cortes limpos (v3): o dono liberou até 7 US$ novos (2026-12-18); a etapa para em 6.
  prova: { livro: 'cenas/prova/gastos.jsonl', teto: 33.58, tetoEtapa: 32.58, video: ['entrada', 'delicia', 'noel-flagrado', 'susto', 'pra-mim', 'sentar', 'ceia'], modelosVideo: ['kling4voz', 'kling4'] },
  // Frágil: os vídeos saem só por scripts/fragil.ts, que exige o laudo; aqui, apenas a conferência da fala.
  fragil: { livro: 'cenas/fragil/gastos-video.jsonl', teto: 5, video: [] },
};

/** Lança erro se a chamada passar do teto da produção ou do limite da etapa. `reservado` = chamadas em curso. */
export function exigirVerba(p: Producao, usd: number, reservado = 0): number {
  const antes = gastoTotal(p.livro);
  const limite = Math.min(p.teto, p.tetoEtapa ?? p.teto);
  if (antes + reservado + usd > limite + 1e-9) {
    throw new Error(`recusado: gasto ${(antes + reservado).toFixed(2)} + ${usd} > limite ${limite} US$`);
  }
  return antes;
}

const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Servico = 'fal' | 'runway' | 'gemini';
const CHAVE: Record<Servico | 'eleven', string> = { fal: 'FAL_KEY', runway: 'RUNWAY_API_KEY', gemini: 'GEMINI_API_KEY', eleven: 'ELEVENLABS_API_KEY' };

/** Trava os clipes que o dono ainda não liberou e impede pagar de novo um clipe que já existe. */
export function exigirVideoLiberado(p: Producao, saida: string): void {
  const nome = basename(saida, '.mp4');
  if (p.video !== true && !(p.video instanceof RegExp ? p.video.test(nome) : p.video.includes(nome))) {
    throw new Error(`vídeo não liberado para "${basename(saida)}": primeiro o dono aprova`);
  }
  if (existsSync(saida)) throw new Error(`${saida} já existe; repetir um clipe é decisão à parte`);
}

/** Trava do auditor (docs/fabrica.md, 6.2): todas as imagens e o texto do clipe passaram por ele, sem defeito grave em aberto. */
export function exigirClipeAuditado(p: Producao, imagens: (string | undefined)[], prompt: string): void {
  if (!p.auditoria) throw new AuditoriaPendente('produção sem auditoria: preencha "auditoria" com o pedido e o laudo do auditor');
  exigirAuditoria(p.auditoria.pedido, p.auditoria.laudo, { imagens: imagens.filter((x) => x !== undefined), prompt });
}

interface Pedido { img: string; prompt: string; seg: number; audio: boolean; guia?: string; fim?: string; voz?: string; meio?: string[]; rosto?: string[]; cena?: Cena; quadroChave?: number }
/** Cena por referências, sem quadro inicial: a imagem do pedido é a @Image1, `refs` segue dali e o rosto é o @Element1. */
export interface Cena { refs: string[]; planos: { prompt: string; segundos: number }[] }
/** Letras por plano: limite do esquema oficial do modo de referência (2026-12-19); cada plano tem de 1 a 30 s, sem máximo de planos publicado. */
export const MAX_LETRAS_PLANO = 512;
interface Modelo {
  servico: Servico;
  endpoint: string;
  /** US$ por segundo de vídeo, com e sem áudio, do preço publicado (2026-12-18). */
  usdPorSeg: { audio: number; mudo: number };
  /** Preço fixo por vídeo, quando o modelo não cobra por segundo. */
  usdPorVideo?: number;
  /** Segundos que o modelo pode entregar e cobrar além do pedido. */
  sobraSeg?: number;
  /** Durações aceitas: lista fechada ou faixa contínua. */
  duracoes: number[] | { min: number; max: number };
  precisaGuia?: boolean;
  /** Exige voz criada com `criar-voz` (o prompt cita @Voice1). */
  precisaVoz?: boolean;
  /** Aceita quadro final fixo. */
  aceitaFim?: boolean;
  /** Quantos quadros intermediários aceita, em ordem; o modelo decide em que segundo passa por cada um. */
  maxMeio?: number;
  /** O modelo recusa vídeo embutido no pedido. */
  guiaPorEndereco?: boolean;
  /** Quantas imagens de reforço do rosto aceita: a primeira de frente e ao menos mais uma. */
  maxRosto?: number;
  /** Cena por referências, com vários planos na mesma geração: exige rosto e planos. */
  porReferencia?: boolean;
  corpo: (p: Pedido) => Record<string, unknown>;
}

const kling4ref = (resolution: '720p' | '1080p', usd: number): Modelo => ({
  // Rosto = 1 foto de frente e 1 a 3 ângulos. A página não publica semente: repetir o pedido dá outro vídeo, inclusive em 1080p
  servico: 'fal', endpoint: 'kling/v4/reference-to-video',
  usdPorSeg: { audio: usd, mudo: usd }, duracoes: Array.from({ length: 28 }, (_, i) => i + 3), maxRosto: 4, porReferencia: true,
  corpo: (p) => ({
    multi_prompt: p.cena!.planos.map((x) => ({ prompt: x.prompt, duration: x.segundos })), duration: p.seg, image_urls: [p.img, ...p.cena!.refs],
    elements: [{ frontal_image_url: p.rosto![0], reference_image_urls: p.rosto!.slice(1) }], resolution, aspect_ratio: '9:16',
  }),
});

export const MODELOS: Record<string, Modelo> = {
  kling4ref: kling4ref('720p', 0.157),
  kling4refhd: kling4ref('1080p', 0.235),
  kling3: {
    servico: 'fal', endpoint: 'fal-ai/kling-video/v3/pro/image-to-video',
    usdPorSeg: { audio: 0.168, mudo: 0.112 }, duracoes: [3, 4, 5, 6, 7, 8, 9, 10],
    corpo: (p) => ({ start_image_url: p.img, prompt: p.prompt, duration: String(p.seg), generate_audio: p.audio }),
  },
  kling4: {
    // 0,157 US$/s a 720p (0,235 a 1080p); o som vem sempre incluído, sem opção de desligar
    servico: 'fal', endpoint: 'kling/v4/image-to-video',
    usdPorSeg: { audio: 0.157, mudo: 0.157 }, duracoes: [3, 4, 5, 6, 7, 8, 9, 10], aceitaFim: true, maxMeio: 8,
    corpo: (p) => ({ start_image_url: p.img, ...(p.meio?.length && { middle_image_urls: p.meio }), ...(p.fim && { end_image_url: p.fim }), prompt: p.prompt, duration: p.seg, resolution: '720p' }),
  },
  kling4hd: {
    // O mesmo kling4 em 1080p, a 0,235 US$/s (som incluído, descartado na montagem)
    servico: 'fal', endpoint: 'kling/v4/image-to-video',
    usdPorSeg: { audio: 0.235, mudo: 0.235 }, duracoes: [3, 4, 5, 6, 7, 8, 9, 10], aceitaFim: true,
    corpo: (p) => ({ start_image_url: p.img, ...(p.fim && { end_image_url: p.fim }), prompt: p.prompt, duration: p.seg, resolution: '1080p' }),
  },
  kling3guia: {
    // Copia o movimento de um vídeo-guia de uma pessoa (3 a 30 s); pessoa, roupa e fundo vêm da imagem. O reforço de rosto
    // só vale com a orientação do guia. A página não diz como arredonda: a conta usa o segundo inteiro de cima
    servico: 'fal', endpoint: 'fal-ai/kling-video/v3/pro/motion-control',
    usdPorSeg: { audio: 0.168, mudo: 0.168 }, duracoes: { min: 3, max: 30 }, precisaGuia: true, guiaPorEndereco: true, maxRosto: 4,
    corpo: (p) => ({
      image_url: p.img, video_url: p.guia, character_orientation: 'video', keep_original_sound: false, prompt: p.prompt,
      ...(p.rosto?.length && { elements: [{ frontal_image_url: p.rosto[0], reference_image_urls: p.rosto.slice(1) }] }),
    }),
  },
  kling4troca: {
    // Troca a pessoa num vídeo pronto (fal, página lida em 2026-12-21): 0,094 US$/s a 720p sobre entrada + saída, ou seja 0,188 por
    // segundo de filme. Aceita de 3 a 30 s. A página não promete manter a câmera: conferir sempre com scripts/receita.ts
    servico: 'fal', endpoint: 'kling/v4/video-to-video/edit',
    usdPorSeg: { audio: 0.188, mudo: 0.188 }, duracoes: { min: 3, max: 30 }, precisaGuia: true, guiaPorEndereco: true, maxRosto: 4,
    corpo: (p) => ({
      video_url: p.guia, prompt: p.prompt, duration: p.seg, resolution: '720p', keep_audio: false,
      elements: [{ frontal_image_url: p.rosto![0], reference_image_urls: p.rosto!.slice(1) }],
    }),
  },
  kling4trocaRef: {
    // Igual ao kling4troca, mais um quadro do próprio vídeo já com a pessoa certa (@Image1). A página não promete como ele pesa
    servico: 'fal', endpoint: 'kling/v4/video-to-video/edit',
    usdPorSeg: { audio: 0.188, mudo: 0.188 }, duracoes: { min: 3, max: 30 }, precisaGuia: true, guiaPorEndereco: true, maxRosto: 4,
    corpo: (p) => ({
      video_url: p.guia, prompt: p.prompt, duration: p.seg, resolution: '720p', keep_audio: false, image_urls: [p.img],
      elements: [{ frontal_image_url: p.rosto![0], reference_image_urls: p.rosto!.slice(1) }],
    }),
  },
  kling4cena: {
    // Refaz objetos da cena num vídeo pronto, sem trocar pessoa: @Image1 mostra o material certo e o quadro final amarra a emenda.
    // A página aceita end_image_url nesta edição; ainda não promete quanto ele pesa
    servico: 'fal', endpoint: 'kling/v4/video-to-video/edit',
    usdPorSeg: { audio: 0.188, mudo: 0.188 }, duracoes: { min: 3, max: 30 }, precisaGuia: true, guiaPorEndereco: true, aceitaFim: true,
    corpo: (p) => ({
      video_url: p.guia, prompt: p.prompt, duration: p.seg, resolution: '720p', keep_audio: false, image_urls: [p.img],
      ...(p.fim && { end_image_url: p.fim }),
    }),
  },
  pixtroca: {
    // Troca a pessoa sem texto (fal, página lida em 2026-12-21): 0,20 US$ até 5 s a 720p, o dobro acima disso; por isso o limite de 5 s.
    // A imagem deve ser o quadro `quadroChave` (de 1 em diante, a 24 fps) já com a pessoa nova
    servico: 'fal', endpoint: 'fal-ai/pixverse/swap',
    usdPorSeg: { audio: 0, mudo: 0 }, usdPorVideo: 0.20, duracoes: { min: 1, max: 5 }, precisaGuia: true, guiaPorEndereco: true,
    corpo: (p) => ({ video_url: p.guia, image_url: p.img, mode: 'person', keyframe_id: p.quadroChave ?? 1, resolution: '720p', original_sound_switch: false }),
  },
  kling4voz: {
    // Mesmo preço do kling4 quando não há vídeo de referência; mantém a voz do personagem de um clipe para o outro.
    // Voz junto com quadros intermediários: o esquema publicado aceita, ainda não foi testado
    servico: 'fal', endpoint: 'kling/v4/reference-to-video',
    usdPorSeg: { audio: 0.157, mudo: 0.157 }, duracoes: Array.from({ length: 28 }, (_, i) => i + 3), aceitaFim: true, maxMeio: 8, precisaVoz: true,
    corpo: (p) => ({ start_image_url: p.img, ...(p.meio?.length && { middle_image_urls: p.meio }), ...(p.fim && { end_image_url: p.fim }), voice_ids: [p.voz], prompt: p.prompt, duration: p.seg, resolution: '720p', aspect_ratio: '9:16' }),
  },
  wan22turbo: {
    // Só ensaio de movimento: 0,05 US$ por vídeo a 480p, mudo e sem duração ajustável (sai com 5 s). A fal.ai desliga em 2027-01-04
    servico: 'fal', endpoint: 'fal-ai/wan/v2.2-a14b/image-to-video/turbo',
    usdPorSeg: { audio: 0, mudo: 0 }, usdPorVideo: 0.05, duracoes: [5], aceitaFim: true,
    corpo: (p) => ({ image_url: p.img, ...(p.fim && { end_image_url: p.fim }), prompt: p.prompt, resolution: '480p', aspect_ratio: '9:16' }),
  },
  h3turbo: {
    // Ensaio do plano-sequência: 0,025 US$/s a 480P, de 0,92 a 15 s, com primeiro e último quadro. O clipe pode sair até
    // 0,7 s mais longo, e a página cobra o vídeo entregue: a estimativa já conta essa sobra
    servico: 'fal', endpoint: 'minimax/h3-max-turbo/image-to-video',
    usdPorSeg: { audio: 0.025, mudo: 0.025 }, sobraSeg: 0.7, duracoes: { min: 1, max: 15 }, aceitaFim: true,
    corpo: (p) => ({ image_url: p.img, ...(p.fim && { end_image_url: p.fim }), prompt: p.prompt, duration: p.seg, resolution: '480P' }),
  },
  kling4arco: {
    // Plano que começa num quadro real (sem imagem de fim) e mantém o personagem pelas fotos de referência: rosto = foto de
    // frente e 1 a 3 outras. Feito para o arco de câmera do herói (2026-12-20): a imagem de partida mostra só as costas
    servico: 'fal', endpoint: 'kling/v4/reference-to-video',
    usdPorSeg: { audio: 0.157, mudo: 0.157 }, duracoes: Array.from({ length: 28 }, (_, i) => i + 3), maxRosto: 4,
    corpo: (p) => ({ start_image_url: p.img, elements: [{ frontal_image_url: p.rosto![0], reference_image_urls: p.rosto!.slice(1) }], prompt: p.prompt, duration: p.seg, resolution: '720p', aspect_ratio: '9:16' }),
  },
  h3turbo768: {
    // Mesmo modelo a 768P (0,04 US$/s): close de rosto do herói, plano 7, depois de o Kling recusar as imagens (2026-12-20)
    servico: 'fal', endpoint: 'minimax/h3-max-turbo/image-to-video',
    usdPorSeg: { audio: 0.04, mudo: 0.04 }, sobraSeg: 0.7, duracoes: { min: 1, max: 15 }, aceitaFim: true,
    corpo: (p) => ({ image_url: p.img, ...(p.fim && { end_image_url: p.fim }), prompt: p.prompt, duration: p.seg, resolution: '768P' }),
  },
  veo31fast: {
    servico: 'fal', endpoint: 'fal-ai/veo3.1/fast/image-to-video',
    usdPorSeg: { audio: 0.15, mudo: 0.1 }, duracoes: [4, 6, 8],
    corpo: (p) => ({ image_url: p.img, prompt: p.prompt, duration: `${p.seg}s`, aspect_ratio: '9:16', resolution: '720p', generate_audio: p.audio }),
  },
  veo31: {
    servico: 'fal', endpoint: 'fal-ai/veo3.1/image-to-video',
    usdPorSeg: { audio: 0.4, mudo: 0.2 }, duracoes: [4, 6, 8],
    corpo: (p) => ({ image_url: p.img, prompt: p.prompt, duration: `${p.seg}s`, aspect_ratio: '9:16', resolution: '720p', generate_audio: p.audio }),
  },
  seedance25: {
    // por tokens: 720x1280x24/1024 x US$0,0214/1000 ≈ 0,473 US$/s; sem preço mudo publicado
    servico: 'fal', endpoint: 'bytedance/seedance-2.5/image-to-video',
    usdPorSeg: { audio: 0.473, mudo: 0.473 }, duracoes: [4, 5, 6, 7, 8],
    corpo: (p) => ({ image_url: p.img, prompt: p.prompt, duration: String(p.seg), resolution: '720p', aspect_ratio: '9:16', generate_audio: p.audio }),
  },
  gen45: {
    servico: 'runway', endpoint: '/v1/image_to_video', // 12 créditos/s a 0,01 US$; sem áudio
    usdPorSeg: { audio: 0.12, mudo: 0.12 }, duracoes: [2, 3, 4, 5, 6, 7, 8, 9, 10],
    corpo: (p) => ({ model: 'gen4.5', promptImage: p.img, promptText: p.prompt, ratio: '720:1280', duration: p.seg }),
  },
  acttwo: {
    servico: 'runway', endpoint: '/v1/character_performance', // 5 créditos/s; duração = a do vídeo-guia
    usdPorSeg: { audio: 0.05, mudo: 0.05 }, duracoes: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], precisaGuia: true,
    corpo: (p) => ({ model: 'act_two', character: { type: 'image', uri: p.img }, reference: { type: 'video', uri: p.guia }, bodyControl: true, expressionIntensity: 3, ratio: '720:1280' }),
  },
  veo31fast_rw: {
    servico: 'runway', endpoint: '/v1/image_to_video', // Veo 3.1 Fast revendido pela Runway: 15 créditos/s com áudio
    usdPorSeg: { audio: 0.15, mudo: 0.1 }, duracoes: [4, 6, 8],
    corpo: (p) => ({ model: 'veo3.1_fast', promptImage: p.img, promptText: p.prompt, ratio: '720:1280', duration: p.seg, audio: p.audio }),
  },
  veo31_rw: {
    servico: 'runway', endpoint: '/v1/image_to_video', // Veo 3.1 pela Runway: 40 créditos/s com áudio
    usdPorSeg: { audio: 0.4, mudo: 0.2 }, duracoes: [4, 6, 8],
    corpo: (p) => ({ model: 'veo3.1', promptImage: p.img, promptText: p.prompt, ratio: '720:1280', duration: p.seg, audio: p.audio }),
  },
  // Outros modelos revendidos pela Runway (preços da página de preços da Runway, 0,01 US$ por crédito, 2026-12-18)
  kling3pro_rw: {
    servico: 'runway', endpoint: '/v1/image_to_video', usdPorSeg: { audio: 0.17, mudo: 0.12 }, duracoes: [3, 4, 5, 6, 7, 8, 9, 10],
    corpo: (p) => ({ model: 'kling3.0_pro', promptImage: p.img, promptText: p.prompt, ratio: '1080:1920', duration: p.seg, audio: p.audio }),
  },
  kling4_rw: {
    // 12,56 créditos/s com desconto até 30/11; preço cheio ~15,7: uso o cheio
    servico: 'runway', endpoint: '/v1/image_to_video', usdPorSeg: { audio: 0.157, mudo: 0.157 }, duracoes: [3, 4, 5, 6, 7, 8, 9, 10],
    corpo: (p) => ({ model: 'kling_4', promptImage: p.img, promptText: p.prompt, ratio: 'auto_720p', duration: p.seg }),
  },
  kling4guia_rw: {
    // com vídeo-guia: ~9,4 créditos/s de saída + 9,4/s do guia (preço cheio, sem o desconto de novembro); guia e saída de mesma duração
    servico: 'runway', endpoint: '/v1/image_to_video', usdPorSeg: { audio: 0.19, mudo: 0.19 }, duracoes: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], precisaGuia: true,
    corpo: (p) => ({ model: 'kling_4', promptImage: p.img, promptText: p.prompt, ratio: 'auto_720p', duration: p.seg, referenceVideos: [{ uri: p.guia }] }),
  },
  seedance25_rw: {
    servico: 'runway', endpoint: '/v1/image_to_video', usdPorSeg: { audio: 0.3, mudo: 0.3 }, duracoes: [4, 5, 6, 7, 8],
    corpo: (p) => ({ model: 'seedance2_5', promptImage: p.img, promptText: p.prompt, ratio: '720:1280', duration: p.seg, audio: p.audio }),
  },
  wan3_rw: {
    servico: 'runway', endpoint: '/v1/image_to_video', usdPorSeg: { audio: 0.1, mudo: 0.1 }, duracoes: [2, 3, 4, 5, 6, 7, 8, 9, 10],
    corpo: (p) => ({ model: 'wan3', promptImage: p.img, promptText: p.prompt, ratio: '720:1280', duration: p.seg, audio: p.audio }),
  },
  hailuo3_rw: {
    // 10 créditos/s + 2 pela imagem inicial
    servico: 'runway', endpoint: '/v1/image_to_video', usdPorSeg: { audio: 0.105, mudo: 0.105 }, duracoes: [5, 6, 7, 8, 9, 10],
    corpo: (p) => ({ model: 'hailuo3', promptImage: p.img, promptText: p.prompt, ratio: '9:16', resolution: '768p', duration: p.seg }),
  },
  omni: {
    // substituto do Veo na API do Gemini; preço oficial não confirmado (~0,07 US$/s a 720p); margem: 0,15
    servico: 'gemini', endpoint: 'gemini-omni-1.2-flash',
    usdPorSeg: { audio: 0.15, mudo: 0.15 }, duracoes: [3, 4, 5, 6, 7, 8, 9, 10],
    corpo: (p) => ({
      model: 'gemini-omni-1.2-flash',
      input: [{ type: 'image', data: p.img.split(',')[1], mime_type: p.img.slice(5, p.img.indexOf(';')) }, { type: 'text', text: p.prompt }],
      response_format: { type: 'video', aspect_ratio: '9:16', resolution: '720p', duration: `${p.seg}s` },
    }),
  },
};

/** ElevenLabs: estimativa conservadora (preço avulso varia por plano). */
export const USD_POR_CARACTERE_VOZ = 0.0003;

const aceitaDuracao = (m: Modelo, seg: number) => (Array.isArray(m.duracoes) ? m.duracoes.includes(seg) : seg >= m.duracoes.min && seg <= m.duracoes.max);
const textoDuracoes = (m: Modelo) => (Array.isArray(m.duracoes) ? m.duracoes.join('/') : `${m.duracoes.min} a ${m.duracoes.max}`);

export function custoEstimado(m: Modelo, seg: number, audio: boolean): number {
  if (m.usdPorVideo) return m.usdPorVideo;
  return Math.round(m.usdPorSeg[audio ? 'audio' : 'mudo'] * (seg + (m.sobraSeg ?? 0)) * 1000) / 1000;
}

export function gastoTotal(livro = PRODUCOES.qualidade.livro): number {
  if (!existsSync(livro)) return 0;
  return readFileSync(livro, 'utf8').split('\n').filter(Boolean)
    .map((l) => JSON.parse(l) as { usd?: number; cobrado?: boolean })
    .reduce((s, r) => s + (r.cobrado === false ? 0 : r.usd ?? 0), 0);
}

export function lerChave(nome: string, arq = '.env.local'): string | undefined {
  if (!existsSync(arq)) return undefined;
  const linha = readFileSync(arq, 'utf8').split(/\r?\n/).find((l) => new RegExp(`^\\s*${nome}\\s*=`).test(l));
  return linha?.split('=').slice(1).join('=').trim().replace(/^["']|["']$/g, '') || undefined;
}

export function chave(nome: string): string {
  const v = lerChave(nome);
  if (!v) throw new Error(`falta ${nome} em .env.local (o dono grava a chave lá)`);
  return v;
}

export function cabecalhos(s: Servico, key: string): Record<string, string> {
  if (s === 'fal') return { Authorization: `Key ${key}` };
  if (s === 'runway') return { Authorization: `Bearer ${key}`, 'X-Runway-Version': '2024-11-06' };
  return { 'x-goog-api-key': key };
}

export async function pedir(url: string, h: Record<string, string>, init: RequestInit = {}): Promise<any> {
  const r = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', ...h } });
  const txt = await r.text();
  // A fal diz na resposta quantas unidades cobrou; numa recusa de entrada vem 0
  if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status} em ${url.replace(/\?.*/, '')}: ${txt.slice(0, 400)}`), { unidades: r.headers.get('x-fal-billable-units') });
  return txt ? JSON.parse(txt) : {};
}

/** Tipo pelo conteúdo, não pelo nome: a fal.ai devolve JPEG mesmo quando o arquivo é gravado como .png. */
export function tipoMidia(b: Buffer): string {
  if (b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return 'image/png';
  if (b.subarray(0, 2).equals(Buffer.from([0xff, 0xd8]))) return 'image/jpeg';
  if (b.subarray(4, 8).toString('latin1') === 'ftyp') return 'video/mp4';
  throw new Error('arquivo não é PNG, JPEG nem MP4');
}

function dataUri(caminho: string): string {
  const b = readFileSync(caminho);
  return `data:${tipoMidia(b)};base64,${b.toString('base64')}`;
}

/** Sobe um vídeo-guia ao armazenamento da fal e devolve o endereço. Só guia: rosto de cliente vai embutido no pedido, sem endereço. */
async function subirGuiaFal(caminho: string): Promise<string> {
  const corpo = readFileSync(caminho), tipo = tipoMidia(corpo);
  if (tipo !== 'video/mp4') throw new Error(`${caminho}: só vídeo-guia sobe ao armazenamento`);
  const r = await pedir('https://rest.fal.ai/storage/upload/initiate?storage_type=fal-cdn-v3', cabecalhos('fal', chave(CHAVE.fal)), { method: 'POST', body: JSON.stringify({ content_type: tipo, file_name: 'guia.mp4' }) });
  const up = await fetch(r.upload_url, { method: 'PUT', headers: { 'Content-Type': tipo }, body: corpo });
  if (!up.ok) throw new Error(`envio do guia falhou: HTTP ${up.status}`);
  return r.file_url;
}

function duracaoVideo(caminho: string): number {
  return Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', caminho], { encoding: 'utf8' }).trim());
}

async function baixar(url: string, saida: string, h: Record<string, string> = {}) {
  const r = await fetch(url, { headers: h });
  if (!r.ok) throw new Error(`download falhou: HTTP ${r.status}`);
  mkdirSync(dirname(saida), { recursive: true });
  writeFileSync(saida, Buffer.from(await r.arrayBuffer()));
}

/** Envia, espera e grava o vídeo; devolve o id do pedido. */
async function executar(m: Modelo, p: Pedido, saida: string, aoEnviar: () => void): Promise<string> {
  const key = chave(CHAVE[m.servico]);
  const h = cabecalhos(m.servico, key);
  const inicio = Date.now();
  const prazo = () => { if (Date.now() - inicio > 20 * 60_000) throw new Error('demorou mais de 20 min'); };
  if (m.servico === 'fal') {
    const sub = await pedir(`https://queue.fal.run/${m.endpoint}`, h, { method: 'POST', body: JSON.stringify(m.corpo(p)) });
    aoEnviar();
    for (;;) { await dormir(5000); prazo(); if ((await pedir(sub.status_url, h)).status === 'COMPLETED') break; }
    const res = await pedir(sub.response_url, h);
    const url = res.video?.url ?? res.output?.video?.url;
    if (!url) throw new Error(`resposta sem vídeo: ${JSON.stringify(res).slice(0, 300)}`);
    await baixar(url, saida);
    return sub.request_id;
  }
  if (m.servico === 'runway') {
    const base = 'https://api.dev.runwayml.com';
    const sub = await pedir(base + m.endpoint, h, { method: 'POST', body: JSON.stringify(m.corpo(p)) });
    aoEnviar();
    for (;;) {
      await dormir(6000); prazo();
      const t = await pedir(`${base}/v1/tasks/${sub.id}`, h);
      if (t.status === 'SUCCEEDED') { await baixar(t.output[0], saida); return sub.id; }
      if (['FAILED', 'CANCELLED'].includes(t.status)) throw new Error(`Runway ${t.status}: ${t.failure ?? ''} ${t.failureCode ?? ''}`);
    }
  }
  // gemini: chamada síncrona; vídeo em base64 nos passos da resposta
  aoEnviar();
  const res = await pedir('https://generativelanguage.googleapis.com/v1beta/interactions', h, { method: 'POST', body: JSON.stringify(m.corpo(p)), signal: AbortSignal.timeout(20 * 60_000) });
  const vid = (res.steps ?? []).flatMap((s: any) => s.content ?? []).find((c: any) => c.type === 'video')?.data ?? res.output_video?.data;
  if (!vid) throw new Error(`resposta sem vídeo: ${JSON.stringify(res).slice(0, 300)}`);
  mkdirSync(dirname(saida), { recursive: true });
  writeFileSync(saida, Buffer.from(vid, 'base64'));
  return res.id ?? '';
}

/** Menor lado de um PNG, lido do cabeçalho. */
export function ladoMenorPng(arq: string): number {
  const b = readFileSync(arq);
  if (b.toString('latin1', 1, 4) !== 'PNG') throw new Error(`${arq}: não é PNG`);
  return Math.min(b.readUInt32BE(16), b.readUInt32BE(20));
}

export async function gerar(prod: Producao, nome: string, imagem: string, saida: string, seg: number, prompt: string, audio: boolean, guia?: string, fim?: string, voz?: string, meio: string[] = [], rosto: string[] = [], cena?: Cena, quadroChave?: number) {
  exigirVideoLiberado(prod, saida);
  // Na cena por referências, cada plano tem de ser um texto auditado
  for (const texto of cena ? cena.planos.map((x) => x.prompt) : [prompt]) exigirClipeAuditado(prod, [imagem, ...meio, fim, guia, ...rosto, ...(cena?.refs ?? [])], texto); // guia e rosto constam do pedido como anexos
  const m = MODELOS[nome];
  if (prod.modelosVideo && !prod.modelosVideo.includes(nome)) throw new Error(`${nome} não está liberado nesta etapa`);
  if (!m) throw new Error(`modelo desconhecido: ${nome} (use: ${Object.keys(MODELOS).join(', ')})`);
  if (!!m.porReferencia !== !!cena) throw new Error(`${nome} ${cena ? 'não aceita' : 'precisa de'} cena por referências`);
  if (cena) {
    if (!cena.planos.length || cena.planos.some((x) => !Number.isInteger(x.segundos) || x.segundos < 1)) throw new Error('cada plano precisa de segundos inteiros');
    const longo = cena.planos.find((x) => x.prompt.length > MAX_LETRAS_PLANO);
    if (longo) throw new Error(`plano com ${longo.prompt.length} letras; o máximo é ${MAX_LETRAS_PLANO}`);
    if (!rosto.length) throw new Error(`${nome} precisa das fotos do rosto`);
    seg = cena.planos.reduce((t, x) => t + x.segundos, 0); // a duração cobrada é a soma dos planos
    prompt = cena.planos.map((x) => x.prompt).join('\n');
  }
  if (fim && !m.aceitaFim) throw new Error(`${nome} não aceita quadro final`);
  if (meio.length > (m.maxMeio ?? 0)) throw new Error(`${nome} aceita até ${m.maxMeio ?? 0} quadros intermediários`);
  if (rosto.length && (rosto.length < 2 || rosto.length > (m.maxRosto ?? 0))) throw new Error(`${nome}: reforço de rosto leva de 2 a ${m.maxRosto ?? 0} imagens, se o modelo aceitar`);
  for (const r of rosto) if (ladoMenorPng(r) < 300) throw new Error(`${r}: o reforço de rosto precisa de 300 px de lado; o serviço recusa depois do envio`);
  if (m.precisaVoz && !voz) throw new Error(`${nome} precisa de uma voz criada com criar-voz`);
  if (m.precisaGuia) {
    if (!guia) throw new Error(`${nome} precisa de --guia <video.mp4>`);
    seg = Math.ceil(duracaoVideo(guia));
  }
  if (!aceitaDuracao(m, seg)) throw new Error(`${nome} aceita ${textoDuracoes(m)} s`);
  const usd = custoEstimado(m, seg, audio);
  const antes = exigirVerba(prod, usd);
  chave(CHAVE[m.servico]); // falha cedo, sem registrar gasto
  const inicio = Date.now();
  const registro = { quando: new Date().toISOString(), modelo: nome, endpoint: m.endpoint, imagem, guia, meio: meio.length ? meio : undefined, rosto: rosto.length ? rosto : undefined, fim, voz, cena, quadroChave, saida, seg, audio, usd, prompt };
  let enviado = false;
  try {
    const id = await executar(m, { img: dataUri(imagem), prompt, seg, audio, guia: guia && (m.guiaPorEndereco ? await subirGuiaFal(guia) : dataUri(guia)), fim: fim && dataUri(fim), voz, meio: meio.map(dataUri), rosto: rosto.map(dataUri), quadroChave, cena: cena && { ...cena, refs: cena.refs.map(dataUri) } }, saida, () => {
      enviado = true;
      console.log(`enviado ${nome} (${usd} US$ estimado)`);
    });
    const segundos = Math.round((Date.now() - inicio) / 1000);
    appendFileSync(prod.livro, JSON.stringify({ ...registro, request: id, segundos, cobrado: true }) + '\n');
    console.log(JSON.stringify({ saida, usd, segundos, total: Math.round((antes + usd) * 100) / 100 }));
  } catch (e) {
    // Erro antes do envio não é cobrado; depois do envio conta como cobrado (lado seguro do teto), salvo se a fal informar 0 unidades.
    appendFileSync(prod.livro, JSON.stringify({ ...registro, erro: (e as Error).message.slice(0, 300), cobrado: enviado && (e as { unidades?: string }).unidades !== '0' }) + '\n');
    throw e;
  }
}

/**
 * Cria no Kling uma voz fixa a partir de 5 a 30 s de fala limpa. Só para personagem inventado, com áudio gerado
 * pelo próprio modelo: nunca com a voz de pessoa real. A página não publica preço; o livro guarda 0,05 US$.
 */
export async function criarVoz(prod: Producao, audio: string): Promise<string> {
  const usd = 0.05;
  exigirVerba(prod, usd);
  const h = cabecalhos('fal', chave(CHAVE.fal));
  const voice_url = `data:audio/wav;base64,${readFileSync(audio).toString('base64')}`;
  const sub = await pedir('https://queue.fal.run/fal-ai/kling-video/create-voice', h, { method: 'POST', body: JSON.stringify({ voice_url }) });
  appendFileSync(prod.livro, JSON.stringify({ quando: new Date().toISOString(), modelo: 'kling-voz', audio, usd, request: sub.request_id, cobrado: true }) + '\n');
  for (const inicio = Date.now(); (await pedir(sub.status_url, h)).status !== 'COMPLETED';) {
    if (Date.now() - inicio > 5 * 60_000) throw new Error('a criação da voz passou de 5 min');
    await dormir(2000);
  }
  return (await pedir(sub.response_url, h)).voice_id as string;
}

async function voz(prod: Producao, voiceId: string, saida: string, texto: string) {
  const usd = Math.round(texto.length * USD_POR_CARACTERE_VOZ * 1000) / 1000;
  exigirVerba(prod, usd);
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
    method: 'POST', headers: { 'xi-api-key': chave(CHAVE.eleven), 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: texto, model_id: 'eleven_multilingual_v2' }),
  });
  const reg = { quando: new Date().toISOString(), modelo: 'elevenlabs', saida, usd, texto };
  if (!r.ok) {
    appendFileSync(prod.livro, JSON.stringify({ ...reg, erro: `HTTP ${r.status}`, cobrado: false }) + '\n');
    throw new Error(`ElevenLabs HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`);
  }
  mkdirSync(dirname(saida), { recursive: true });
  writeFileSync(saida, Buffer.from(await r.arrayBuffer()));
  appendFileSync(prod.livro, JSON.stringify({ ...reg, cobrado: true }) + '\n');
  console.log(JSON.stringify({ saida, usd }));
}

interface ModeloImagem {
  endpoint: string;
  /** Endpoint usado quando não há referência (os de edição recusam pedido sem imagem). */
  endpointTexto?: string;
  /** US$ por imagem 9:16, conforme o número de referências (página do modelo na fal.ai, 2026-12-18). */
  usd: (refs: number) => number;
  maxRefs: number;
  corpo: (prompt: string, refs: string[], seed?: number) => Record<string, unknown>;
}

/** Imagens na fal.ai: texto para imagem (esboço) e edição com referências, que mantém rosto, roupa e cenário. */
export const IMAGENS: Record<string, ModeloImagem> = {
  fluxultra: {
    endpoint: 'fal-ai/flux-pro/v1.1-ultra', usd: () => 0.06, maxRefs: 0,
    corpo: (prompt) => ({ prompt, aspect_ratio: '9:16', raw: true, num_images: 1, safety_tolerance: '2' }),
  },
  kontext: {
    endpoint: 'fal-ai/flux-pro/kontext', usd: () => 0.04, maxRefs: 1,
    corpo: (prompt, [ref]) => ({ prompt, image_url: ref, aspect_ratio: '9:16', num_images: 1, safety_tolerance: '2' }),
  },
  esboco: {
    // 0,008 US$ por megapixel; 576x1024 arredonda para 1
    endpoint: 'fal-ai/flux-2/turbo', usd: () => 0.008, maxRefs: 0,
    corpo: (prompt) => ({ prompt, image_size: { width: 576, height: 1024 }, num_images: 1 }),
  },
  nano2: {
    endpoint: 'fal-ai/nano-banana-2/edit', endpointTexto: 'fal-ai/nano-banana-2', usd: () => 0.08, maxRefs: 14,
    corpo: (prompt, refs) => ({ prompt, ...(refs.length && { image_urls: refs }), aspect_ratio: '9:16', resolution: '1K', num_images: 1, limit_generations: true }),
  },
  nano2rosto: {
    // Retoque de rosto: base quadrada e saída quadrada, para o modelo não inventar o que está fora do quadro
    endpoint: 'fal-ai/nano-banana-2/edit', usd: () => 0.08, maxRefs: 1,
    corpo: (prompt, refs) => ({ prompt, image_urls: refs, aspect_ratio: '1:1', resolution: '1K', num_images: 1, limit_generations: true }),
  },
  nanopro: {
    endpoint: 'fal-ai/nano-banana-pro/edit', endpointTexto: 'fal-ai/nano-banana-pro', usd: () => 0.15, maxRefs: 14,
    corpo: (prompt, refs) => ({ prompt, ...(refs.length && { image_urls: refs }), aspect_ratio: '9:16', resolution: '1K', num_images: 1, limit_generations: true }),
  },
  nanoproTv: {
    // O mesmo nanopro na horizontal, para filme visto na TV
    endpoint: 'fal-ai/nano-banana-pro/edit', endpointTexto: 'fal-ai/nano-banana-pro', usd: () => 0.15, maxRefs: 14,
    corpo: (prompt, refs) => ({ prompt, ...(refs.length && { image_urls: refs }), aspect_ratio: '16:9', resolution: '1K', num_images: 1, limit_generations: true }),
  },
  nanoproCena: {
    // Cena 16:9 em 2K (mesmo preço de 1K), para o rosto sair com detalhe
    endpoint: 'fal-ai/nano-banana-pro/edit', usd: () => 0.15, maxRefs: 14,
    corpo: (prompt, refs) => ({ prompt, image_urls: refs, aspect_ratio: '16:9', resolution: '2K', num_images: 1, limit_generations: true }),
  },
  nanoproRetrato: {
    // Retrato 3:4 a partir da foto, com o rosto grande: 2K custa o mesmo que 1K
    endpoint: 'fal-ai/nano-banana-pro/edit', usd: () => 0.15, maxRefs: 14,
    corpo: (prompt, refs) => ({ prompt, image_urls: refs, aspect_ratio: '3:4', resolution: '2K', num_images: 1, limit_generations: true }),
  },
  nanoproFoto: {
    // Foto horizontal só por texto (família inventada): 2K custa o mesmo que 1K
    endpoint: 'fal-ai/nano-banana-pro', usd: () => 0.15, maxRefs: 0,
    corpo: (prompt) => ({ prompt, aspect_ratio: '3:2', resolution: '2K', num_images: 1, limit_generations: true }),
  },
  nano3: {
    // Cobrado por uso (página de 2026-12-21: 0,041 US$ numa imagem 1K); aqui vai o teto estimado de uma 2K com 4 referências
    endpoint: 'google/nano-banana-3/edit', usd: () => 0.09, maxRefs: 14,
    corpo: (prompt, refs) => ({ prompt, image_urls: refs, aspect_ratio: '9:16', resolution: '2K', num_images: 1 }),
  },
  gpt26: {
    // Cobrado por uso (30 US$ por milhão de tokens de imagem na saída, 8 na entrada); aqui vai o teto estimado
    endpoint: 'openai/gpt-image-2.6/sunburst/edit', usd: () => 0.3, maxRefs: 16,
    corpo: (prompt, refs) => ({ prompt, image_urls: refs, image_size: { width: 1152, height: 2048 }, quality: 'high', num_images: 1 }),
  },
  seedream45: {
    endpoint: 'fal-ai/bytedance/seedream/v4.5/edit', usd: () => 0.04, maxRefs: 10,
    corpo: (prompt, refs, seed) => ({ prompt, image_urls: refs, image_size: { width: 1440, height: 2560 }, num_images: 1, max_images: 1, ...(seed !== undefined && { seed }) }),
  },
};

export interface PedidoImagem { modelo: string; saida: string; prompt: string; refs?: string[]; seed?: number }

let reservado = 0; // soma das imagens em curso neste processo, para o teto valer também no lote

async function imagem(prod: Producao, { modelo, saida, prompt, refs = [], seed }: PedidoImagem) {
  const m = IMAGENS[modelo];
  if (!m) throw new Error(`imagem: use ${Object.keys(IMAGENS).join(', ')}`);
  if (refs.length > m.maxRefs) throw new Error(`${modelo} aceita até ${m.maxRefs} referências`);
  const usd = m.usd(refs.length);
  exigirVerba(prod, usd, reservado);
  const h = cabecalhos('fal', chave(CHAVE.fal));
  const uris = refs.map(dataUri);
  const endpoint = (!refs.length && m.endpointTexto) || m.endpoint;
  reservado += usd;
  const reg = { quando: new Date().toISOString(), modelo, endpoint, refs, seed, saida, usd, prompt };
  let enviado = false;
  const inicio = Date.now();
  try {
    const sub = await pedir(`https://queue.fal.run/${endpoint}`, h, { method: 'POST', body: JSON.stringify(m.corpo(prompt, uris, seed)) });
    enviado = true;
    for (;;) { await dormir(3000); if ((await pedir(sub.status_url, h)).status === 'COMPLETED') break; if (Date.now() - inicio > 5 * 60_000) throw new Error('imagem passou de 5 min'); }
    const res = await pedir(sub.response_url, h);
    const url = res.images?.[0]?.url;
    if (!url) throw new Error(`resposta sem imagem: ${JSON.stringify(res).slice(0, 300)}`);
    await baixar(url, saida);
    appendFileSync(prod.livro, JSON.stringify({ ...reg, request: sub.request_id, segundos: Math.round((Date.now() - inicio) / 1000), cobrado: true }) + '\n');
    console.log(JSON.stringify({ saida, usd }));
  } catch (e) {
    // A fal.ai só cobra saída entregue; pedido recusado na validação (422) com certeza não gerou nada.
    const recusado = /^HTTP 422/.test((e as Error).message);
    appendFileSync(prod.livro, JSON.stringify({ ...reg, erro: (e as Error).message.slice(0, 300), cobrado: enviado && !recusado }) + '\n');
    throw e;
  } finally {
    reservado -= usd;
  }
}

/** Várias imagens, até 4 ao mesmo tempo; pula as que já existem, para poder repetir o comando sem pagar de novo. */
export async function lote(prod: Producao, pedidos: PedidoImagem[]) {
  const fila = pedidos.filter((p) => !existsSync(p.saida));
  let falhas = 0;
  const operario = async () => {
    for (let p = fila.shift(); p; p = fila.shift()) {
      try { await imagem(prod, p); } catch (e) { falhas++; console.error(`${p.saida}: ${(e as Error).message}`); }
    }
  };
  await Promise.all([1, 2, 3, 4].map(operario));
  console.log(`gasto: ${gastoTotal(prod.livro).toFixed(2)} US$; falhas: ${falhas}`);
  if (falhas) process.exitCode = 1;
}

/**
 * Transcreve a fala de um clipe (Whisper na fal.ai), com o tempo de cada palavra, para conferir se a frase saiu inteira.
 * A página do modelo dá preço zero por segundo de computação; o livro guarda 0,01 US$ por segurança.
 * Só para personagem inventado: o som vai para o serviço, o vídeo não.
 */
async function transcrever(prod: Producao, clipe: string, idioma = 'pt') {
  const usd = 0.01;
  exigirVerba(prod, usd);
  const wav = execFileSync('ffmpeg', ['-v', 'error', '-i', clipe, '-vn', '-ac', '1', '-ar', '16000', '-f', 'wav', '-'], { maxBuffer: 64 << 20 });
  const h = cabecalhos('fal', chave(CHAVE.fal));
  const sub = await pedir('https://queue.fal.run/fal-ai/whisper', h, { method: 'POST', body: JSON.stringify({ audio_url: `data:audio/wav;base64,${wav.toString('base64')}`, task: 'transcribe', language: idioma, chunk_level: 'word' }) });
  appendFileSync(prod.livro, JSON.stringify({ quando: new Date().toISOString(), modelo: 'whisper', clipe, usd, request: sub.request_id, cobrado: true }) + '\n');
  for (const inicio = Date.now(); (await pedir(sub.status_url, h)).status !== 'COMPLETED';) {
    if (Date.now() - inicio > 5 * 60_000) throw new Error('transcrição passou de 5 min');
    await dormir(2000);
  }
  const res = await pedir(sub.response_url, h);
  console.log(res.text);
  for (const k of res.chunks ?? []) console.log(k.timestamp, k.text);
}

async function vozes(filtro = '') {
  const r = await pedir('https://api.elevenlabs.io/v1/voices', { 'xi-api-key': chave(CHAVE.eleven) });
  for (const v of r.voices ?? []) {
    const linha = `${v.voice_id} ${v.name} ${JSON.stringify(v.labels ?? {})}`;
    if (linha.toLowerCase().includes(filtro.toLowerCase())) console.log(linha);
  }
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const pi = args.indexOf('--producao');
  const nomeProd = pi >= 0 ? args.splice(pi, 2)[1] : 'qualidade';
  const prod = PRODUCOES[nomeProd];
  if (!prod) throw new Error(`produção desconhecida: ${nomeProd} (use: ${Object.keys(PRODUCOES).join(', ')})`);
  const [cmd, ...a] = args;
  const opcao = (nome: string) => { const i = a.indexOf(nome); return i >= 0 ? a[i + 1] : undefined; };
  mkdirSync(dirname(prod.livro), { recursive: true });
  if (cmd === 'gerar') {
    const [nome, img, saida, seg, prompt] = a;
    await gerar(prod, nome, img, saida, Number(seg), prompt, !a.includes('--sem-audio'), opcao('--guia'), opcao('--final'));
  } else if (cmd === 'imagem') {
    const [modelo, saida, prompt, ...refs] = a;
    await imagem(prod, { modelo, saida, prompt, refs });
  } else if (cmd === 'lote') {
    await lote(prod, JSON.parse(readFileSync(a[0], 'utf8')) as PedidoImagem[]);
  } else if (cmd === 'voz') {
    await voz(prod, a[0], a[1], a[2]);
  } else if (cmd === 'transcrever') {
    await transcrever(prod, a[0], a[1]);
  } else if (cmd === 'vozes') {
    await vozes(a[0]);
  } else if (cmd === 'gasto') {
    console.log(`gasto (${nomeProd}): ${gastoTotal(prod.livro).toFixed(2)} US$ de ${prod.teto}${prod.tetoEtapa ? `; etapa para em ${prod.tetoEtapa}` : ''}`);
  } else if (cmd === 'precos') {
    for (const [n, m] of Object.entries(MODELOS)) console.log(n, m.servico, m.endpoint, m.usdPorSeg, 'durações', textoDuracoes(m));
  } else if (cmd === 'chaves') {
    for (const [s, n] of Object.entries(CHAVE)) console.log(s, n, lerChave(n) ? 'presente' : 'ausente');
  } else {
    console.log('uso: [--producao prova] gerar <modelo> <imagem> <saida.mp4> <seg> "<prompt>" [--sem-audio] [--guia v.mp4] [--final img] | imagem <modelo> <saida.png> "<prompt>" [refs...] | lote <pedidos.json> | voz <voice_id> <saida.mp3> "<texto>" | vozes [filtro] | gasto | precos | chaves');
  }
}
