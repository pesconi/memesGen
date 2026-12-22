// Auditor integral: três portas (roteiro, storyboard, leitura da IA de vídeo) que um pedido atravessa antes de pagar vídeo.
// Aqui ficam as regras e os dados: o que auditar, a validação das respostas, o laudo e a trava. As perguntas estão em auditor-perguntas.ts.
// Quem olha é um revisor que não criou o pedido, só com cópias de rosto coberto (scripts/cobrir-rostos.ps1, scripts/auditor.ts).
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { faltaNasLicoes, lerLicoes, shaLicoes, type Licao, type Lugar, type RespostaLicao } from './licoes.ts';

export const PORTAS = ['roteiro', 'storyboard', 'leitura'] as const;
export type Porta = (typeof PORTAS)[number];
export const GRAVIDADES = ['grave', 'media', 'leve'] as const;
export type Gravidade = (typeof GRAVIDADES)[number];
export const CONSERTOS = ['pc', 'roteiro', 'imagem'] as const;
export type TipoConserto = (typeof CONSERTOS)[number];
export const CATEGORIAS = ['anatomia', 'apoio', 'corte', 'cabelo', 'roupa', 'emblema', 'objeto', 'intruso', 'cenario', 'luz', 'enquadramento', 'rosto_pequeno', 'acao', 'continuidade', 'camera', 'historia', 'duracao', 'outro'] as const;
export type Categoria = (typeof CATEGORIAS)[number];

export interface Quadro {
  id: string; arquivo: string; pedido: string;
  /** Gente no quadro; vazio = só cenário. */
  pessoas: string[];
  /** Quantas não são gente real: podem ficar sem cobrir. */
  ficticias?: number;
  /** Rostos marcados à mão, em pixels, quando o detector não acha todos. */
  caixas?: number[][];
  /** Todos de costas: a cabeça é coberta, mas não há rosto a reconhecer nem a medir. */
  costas?: boolean;
  /** Quadro de filme já aprovado, só para situar: o tamanho do rosto nele não se mede. */
  aprovado?: boolean;
}
export const RITMOS = ['camera', 'ar', 'corpo', 'soltos'] as const;
/** Velocidade e direção da câmera; vento, poeira, capa e cabelo; respiração e gesto; pedras, brasas e outras coisas soltas. */
export type Ritmo = Record<(typeof RITMOS)[number], string>;
export interface Plano {
  id: string; segundos: number; acao: string; movimento: string; saida: string;
  /** Quadros na ordem em que o modelo os recebe; vazio = plano feito no PC. */
  quadros: string[];
  /** Fotos de referência do personagem (rosto de frente primeiro), enviadas junto com o quadro inicial e auditadas como os quadros. */
  rosto?: string[];
  /** Segundos que ficam no filme, quando o clipe é gerado mais longo e aparado na montagem. */
  noFilme?: number;
  /** Pessoas quase imóveis: rosto pequeno pesa menos. */
  parado?: boolean;
  /** Como o plano começa, para a comparação com o fim do anterior. */
  comeca?: string;
  /** Estado de cada pessoa e objeto (pose, mãos, roupa, luz, direção). */
  continuidade?: Record<string, string>;
  /** O que liga o plano ao seguinte e se o seguinte nasce do último quadro real dele. */
  corte?: string;
  /** O que se mexe no primeiro e no último quadro usados. Obrigatório nos dois lados de uma emenda em corrente: a imagem parada não mostra isso. */
  entra?: Ritmo; sai?: Ritmo;
  /** Quadro real em que o trecho usado termina, quando o clipe já existe; é ele que se compara com o plano seguinte. */
  ultimo?: string;
}
export interface PedidoAuditoria {
  pedido: string; historia: string; comum: string; pessoas: Record<string, string>;
  /** Altura do vídeo gerado, em pixels. */
  alturaVideo: number;
  quadros: Quadro[]; planos: Plano[];
  /** Arquivos que vão ao modelo e o revisor não vê (vídeo-guia, retrato já aprovado pelo dono): entram na trava, byte a byte. */
  anexos?: { arquivo: string; sha: string; conferido: string }[];
  /** Só quando alguém pede. O padrão é o revisor ver e conferir os rostos: a autorização da pessoa já cobre isso (dono, 2026-12-20). */
  cobrirRostos?: boolean;
  /** Porta 1 também descreve cada corte, um a um: fim de um plano contra o começo do seguinte. */
  cortes?: boolean;
}

export interface Descricao { alvo: string; texto: string }
export interface Achado { alvo: string; porta: Porta; categoria: Categoria; vejo: string; problema: string; gravidade: Gravidade; conserto: { tipo: TipoConserto; como: string }; /** Lição que apontou o defeito. */ licao?: string }
export const PARTES = ['roteiro', 'quadros', 'movimento'] as const;
export type Parte = (typeof PARTES)[number];
/** O que um revisor devolve. */
export interface Resposta { parte: Parte; descricoes: Descricao[]; achados: Achado[]; licoes?: RespostaLicao[] }

export const sha = (b: string | Buffer) => createHash('sha256').update(b).digest('hex');
export const shaPedido = (p: PedidoAuditoria) => sha(JSON.stringify(p));

const quadrosDe = (x: Plano) => (x.ultimo ? [...x.quadros, x.ultimo] : x.quadros);

/** Acha erros de digitação no pedido antes de gastar revisão. */
export function conferirPedido(p: PedidoAuditoria): void {
  const ids = new Set(p.quadros.map((q) => q.id)), usados = new Set(p.planos.flatMap((x) => [...quadrosDe(x), ...(x.rosto ?? [])]));
  if (ids.size !== p.quadros.length || new Set(p.planos.map((x) => x.id)).size !== p.planos.length) throw new Error('pedido: id repetido');
  if (!p.planos.length) throw new Error('pedido: sem planos');
  for (const x of p.planos) for (const q of [...quadrosDe(x), ...(x.rosto ?? [])]) if (!ids.has(q)) throw new Error(`plano ${x.id}: quadro ${q} não existe`);
  for (const q of p.quadros) for (const n of q.pessoas) if (!p.pessoas[n]) throw new Error(`quadro ${q.id}: pessoa ${n} não existe`);
  for (const id of ids) if (!usados.has(id)) throw new Error(`quadro ${id}: nenhum plano usa`);
}

export interface Par { alvo: string; de: string; ate: string }
/** Quadros vizinhos do mesmo clipe: a pessoa tem de conseguir ir de um ao outro. */
export const pares = (p: PedidoAuditoria): Par[] => p.planos.flatMap((x) => x.quadros.slice(1).map((ate, i) => ({ alvo: `${x.id}: ${x.quadros[i]}>${ate}`, de: x.quadros[i]!, ate })));
/** Fim de um plano e começo do seguinte. Plano sem quadros é feito no PC; o mesmo quadro dos dois lados não tem emenda a olhar. */
export const emendas = (p: PedidoAuditoria): Par[] => p.planos.slice(1).flatMap((b, i) => {
  const a = p.planos[i]!, de = a.ultimo ?? a.quadros.at(-1), ate = b.quadros[0];
  return de && ate && de !== ate ? [{ alvo: `${a.id}|${b.id}`, de, ate }] : [];
});
/** Cada corte do filme, com ou sem imagem: a porta 1 os lê um a um quando o pedido manda. */
export const cortes = (p: PedidoAuditoria): string[] => p.planos.slice(1).map((b, i) => `${p.planos[i]!.id}|${b.id}`);
/** Tudo o que cada parte tem de descrever. Faltou um, a porta não abre. */
export const alvos = (p: PedidoAuditoria): Record<Parte, string[]> => ({
  roteiro: [...p.planos.map((x) => x.id), ...(p.cortes ? cortes(p) : [])],
  quadros: p.quadros.map((q) => q.id),
  movimento: [...pares(p), ...emendas(p)].map((x) => x.alvo),
});

// ---------- As respostas ----------

const texto = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const um = <T extends string>(lista: readonly T[], v: unknown): v is T => lista.includes(v as T);
const PORTAS_DA_PARTE: Record<Parte, readonly Porta[]> = { roteiro: ['roteiro'], quadros: ['storyboard'], movimento: ['storyboard', 'leitura'] };

export interface Regras<P extends string> { nome: Lugar; exigidos: string[]; validos: string[]; portas: readonly P[]; licoes: Licao[] }
/** Recusa resposta malformada, que pulou algum alvo ou que não respondeu às lições: auditoria por amostra não abre porta. */
export function conferirResposta<P extends string>(bruto: unknown, x: Regras<P>): { descricoes: Descricao[]; achados: (Omit<Achado, 'porta'> & { porta: P })[]; licoes: RespostaLicao[] } {
  const r = bruto as { descricoes?: Descricao[]; achados?: (Omit<Achado, 'porta'> & { porta: P })[]; licoes?: RespostaLicao[] } | null, erros: string[] = [];
  if (!Array.isArray(r?.descricoes) || !Array.isArray(r.achados)) throw new Error(`${x.nome}: faltam descricoes ou achados`);
  const vistos = new Set(r.descricoes.filter((d) => texto(d?.texto)).map((d) => d.alvo)), faltam = x.exigidos.filter((a) => !vistos.has(a)), validos = new Set(x.validos);
  if (faltam.length) erros.push(`sem descrição: ${faltam.join(', ')}`);
  r.achados.forEach((a, i) => {
    const erro = (m: string) => erros.push(`achado ${i + 1}: ${m}`);
    if (!validos.has(a?.alvo)) erro(`alvo ${a?.alvo} não existe`);
    if (!um(x.portas, a?.porta)) erro(`porta ${a?.porta}`);
    if (!um(CATEGORIAS, a?.categoria)) erro(`categoria ${a?.categoria}`);
    if (!um(GRAVIDADES, a?.gravidade)) erro(`gravidade ${a?.gravidade}`);
    if (!um(CONSERTOS, a?.conserto?.tipo) || !texto(a?.conserto?.como)) erro('conserto');
    if (!texto(a?.vejo) || !texto(a?.problema)) erro('falta o que se vê ou o problema');
  });
  erros.push(...faltaNasLicoes(x.licoes, x.nome, r.licoes, r.achados));
  if (erros.length) throw new Error(`${x.nome}: ${erros.join('; ')}`);
  return { descricoes: r.descricoes, achados: r.achados, licoes: r.licoes ?? [] };
}
export function lerResposta(bruto: unknown, parte: Parte, p: PedidoAuditoria, licoes: Licao[] = []): Resposta {
  const t = alvos(p);
  return { parte, ...conferirResposta<Porta>(bruto, { nome: parte, exigidos: t[parte], validos: parte === 'movimento' ? [...t.movimento, ...t.roteiro] : t[parte], portas: PORTAS_DA_PARTE[parte], licoes }) };
}

export interface Medida { quadro: string; alturaImagem: number; caixas: number[][]; aviso?: string | null }
export const ROSTO_MINIMO = 250; // docs/fabrica.md 5.2
/** Faixa em que o rosto do cliente se desfez no vídeo de Natal v2 (auditoria, defeito 10). */
export const ROSTO_PERDIDO = 170;
/** O que o programa mede sozinho, sem opinião: o tamanho dos rostos no vídeo. */
export function medir(p: PedidoAuditoria, medidas: Medida[]): Achado[] {
  return medidas.flatMap((m): Achado[] => {
    const q = p.quadros.find((x) => x.id === m.quadro)!, parado = p.planos.filter((x) => x.quadros.includes(q.id)).every((x) => x.parado);
    if (q.costas || q.aprovado) return [];
    // Caixa a mais é engano do detector: valem as maiores, uma por pessoa
    const menor = m.caixas.map((c) => Math.round(c[3]! * p.alturaVideo / m.alturaImagem)).sort((a, b) => b - a).slice(0, q.pessoas.length).at(-1);
    if (menor === undefined || menor >= ROSTO_MINIMO) return [];
    return [{
      alvo: q.id, porta: 'leitura', categoria: 'rosto_pequeno', gravidade: menor <= ROSTO_PERDIDO && !parado ? 'grave' : 'media',
      vejo: `O menor rosto tem ${menor} pixels de altura no vídeo de ${p.alturaVideo}.`,
      problema: `Abaixo de ${ROSTO_MINIMO} a IA de vídeo redesenha o rosto; até ${ROSTO_PERDIDO} o cliente já deixou de parecer ele mesmo.`,
      conserto: { tipo: 'pc', como: 'aproximar o enquadramento, ou repor o rosto original por cima se a pessoa quase não se mexe' },
    }];
  });
}

/** Líquido caindo vira fio na mão da IA (lição liquido-tem-peso). Só o caso certo: substantivo e queda na mesma frase. */
const LIQUIDO_CAINDO = /\b(?:drops?|droplets?|beads?|trickles?) of (?:sweat|blood|water|saliva|tears)\b[^.]{0,60}\b(?:falls?|falling|drips?|dripping|hangs?)\b|\b(?:sweat|blood|saliva|drool|teardrops?)\b[^.]{0,30}\b(?:drips?|dripping|falls)\b/i;
/** O que o programa lê sozinho no texto que vai à IA de vídeo. */
export function lerTexto(p: PedidoAuditoria): Achado[] {
  return p.planos.flatMap((x): Achado[] => {
    const m = LIQUIDO_CAINDO.exec(x.movimento);
    return m ? [{ alvo: x.id, porta: 'roteiro', categoria: 'acao', gravidade: 'grave', vejo: `O texto pede: "${m[0]}".`, problema: 'A IA estica a gota num fio comprido saindo do rosto.', conserto: { tipo: 'roteiro', como: 'tirar o líquido que cai; suor fica parado na pele' }, licao: 'liquido-tem-peso' }] : [];
  });
}

/** Plano que nasce do último quadro do anterior: o movimento tem de atravessar a emenda, e os dois lados declaram o mesmo (lição movimento-atravessa-a-emenda). */
export function lerRitmo(p: PedidoAuditoria): Achado[] {
  return p.planos.slice(1).flatMap((b, i): Achado[] => {
    const a = p.planos[i]!;
    if (!/^corrente\b/i.test(a.corte ?? '')) return [];
    const difere = RITMOS.filter((r) => !a.sai?.[r]?.trim() || a.sai[r] !== b.entra?.[r]);
    return difere.length ? [{ alvo: `${a.id}|${b.id}`, porta: 'roteiro', categoria: 'continuidade', gravidade: 'grave', vejo: `Não declarado, ou diferente dos dois lados da emenda: ${difere.join(', ')}.`, problema: 'A IA começa cada clipe do zero: o que não foi pedido igual nos dois lados para, nasce ou muda de ritmo na emenda.', conserto: { tipo: 'roteiro', como: `preencher "sai" em ${a.id} e "entra" em ${b.id} com o mesmo estado, e pedir esse estado nos dois textos` }, licao: 'movimento-atravessa-a-emenda' }] : [];
  });
}

// ---------- O laudo e a trava ----------

/** Quem conduz pode aceitar um defeito médio, por escrito; um grave, não. */
export const CONDUTOR = 'maestro';
/** O auditor automático também só aceita apontamento médio, e com segunda opinião. */
export const AUTOMATICO = 'auditor';
/** Um defeito grave só sai por imagem ou texto novo (nova auditoria) ou porque uma pessoa, com nome e motivo, disse que é engano. */
export interface Baixa { achado: string; quem: string; motivo: string }
export interface AchadoNumerado extends Achado { id: string; vezes: number; baixa?: Baixa }
export interface EstadoPorta { aberta: boolean; graves: number; motivo: string | null }
export interface Laudo {
  versao: 1; pedido: string; pedidoSha: string; /** Impressão digital de cada imagem, por quadro. */ imagens: Record<string, string>; auditadoEm: string;
  partes: Parte[]; /** Perguntas das lições que valiam no dia. */ licoesSha?: string; achados: AchadoNumerado[]; portas: Record<Porta, EstadoPorta>; liberado: boolean; pessoaConfere: string[];
}
const PARTES_DA_PORTA: Record<Porta, Parte[]> = { roteiro: ['roteiro'], storyboard: ['quadros', 'movimento'], leitura: ['movimento'] };
export const SO_PESSOA = ['semelhança de cada rosto com a pessoa real', 'se a história agrada'];
export const SO_PESSOA_COBERTO = ['semelhança de cada rosto', 'expressão, olhos, boca e dentes (os rostos foram cobertos para o auditor)', 'se a história agrada'];
const peso = (g: Gravidade) => GRAVIDADES.indexOf(g);
/** Médio não passa calado: ou some numa nova auditoria, ou alguém o aceita com motivo, que vai escrito ao dono. */
export const mediosAbertos = (achados: AchadoNumerado[], porta: Porta) => achados.filter((a) => a.porta === porta && a.gravidade === 'media' && !a.baixa).length;
export function darBaixas<T extends { id: string; gravidade: Gravidade; baixa?: Baixa }>(achados: T[], baixas: Baixa[]): void {
  for (const b of baixas) {
    const a = achados.find((x) => x.id === b.achado);
    if (!a) throw new Error(`baixa de achado que não existe: ${b.achado}`);
    if (!texto(b.quem) || !texto(b.motivo)) throw new Error(`baixa de ${b.achado} sem quem ou motivo`);
    if (a.gravidade === 'grave' && [CONDUTOR, AUTOMATICO].includes(b.quem.trim().toLowerCase())) throw new Error(`${b.achado} é grave: só uma pessoa pode aceitar`);
    a.baixa = b;
  }
}
export const gravesAbertos = (achados: AchadoNumerado[], porta: Porta) => achados.filter((a) => a.porta === porta && a.gravidade === 'grave' && !a.baixa).length;

/** Achados iguais de rodadas diferentes (mesma porta, alvo e categoria) viram um, com a gravidade maior. */
export function juntar(achados: Achado[]): AchadoNumerado[] {
  const m = new Map<string, AchadoNumerado>();
  for (const a of achados) {
    const id = `${a.porta}/${a.alvo}/${a.categoria}`, v = m.get(id);
    if (!v) { m.set(id, { ...a, id, vezes: 1 }); continue; }
    const [forte, outro] = peso(v.gravidade) <= peso(a.gravidade) ? [v, a] : [a, v];
    m.set(id, { ...forte, id, vezes: v.vezes + 1, vejo: `${forte.vejo} / ${outro.vejo}` });
  }
  const ordem = (a: Achado) => peso(a.gravidade) * 10 + PORTAS.indexOf(a.porta);
  return [...m.values()].sort((a, b) => ordem(a) - ordem(b));
}

export interface DadosLaudo { pedido: PedidoAuditoria; imagens: Record<string, string>; respostas: Resposta[]; medidas: Medida[]; baixas?: Baixa[]; licoes?: Licao[]; agora: string }
export function fazerLaudo({ pedido, imagens, respostas, medidas, baixas = [], licoes = [], agora }: DadosLaudo): Laudo {
  const achados = juntar([...respostas.flatMap((r) => r.achados), ...medir(pedido, medidas), ...lerTexto(pedido), ...lerRitmo(pedido)]), partes = PARTES.filter((x) => respostas.some((r) => r.parte === x));
  darBaixas(achados, baixas);
  const semMedida = pedido.quadros.some((q) => !medidas.some((m) => m.quadro === q.id));
  const portas = Object.fromEntries(PORTAS.map((porta): [Porta, EstadoPorta] => {
    const graves = gravesAbertos(achados, porta), medios = mediosAbertos(achados, porta), falta: string[] = PARTES_DA_PORTA[porta].filter((x) => !partes.includes(x));
    if (porta === 'leitura' && semMedida) falta.push('medida dos rostos');
    const motivo = falta.length ? `falta auditar: ${falta.join(', ')}` : graves ? `${graves} defeito(s) grave(s) em aberto` : medios ? `${medios} defeito(s) médio(s) sem conserto nem aceite escrito` : null;
    return [porta, { aberta: !motivo, graves, motivo }];
  })) as Record<Porta, EstadoPorta>;
  return { versao: 1, pedido: pedido.pedido, pedidoSha: shaPedido(pedido), imagens, auditadoEm: agora, partes, licoesSha: shaLicoes(licoes, PARTES), achados, portas, liberado: PORTAS.every((x) => portas[x].aberta), pessoaConfere: pedido.cobrirRostos ? SO_PESSOA_COBERTO : SO_PESSOA };
}

const NOME_PORTA: Record<Porta, string> = { roteiro: 'Roteiro', storyboard: 'Storyboard', leitura: 'Leitura da IA de vídeo' };
const NOME_CONSERTO: Record<TipoConserto, string> = { pc: 'no computador, sem custo', roteiro: 'mudar o roteiro, sem custo', imagem: 'imagem nova, centavos' };
/** O laudo para uma pessoa ler. */
export function textoLaudo(l: Laudo): string {
  const abertos = l.achados.filter((a) => !a.baixa), baixados = l.achados.filter((a) => a.baixa), de = (g: Gravidade) => abertos.filter((a) => a.gravidade === g);
  const bloco = (g: Gravidade, titulo: string) => (de(g).length ? ['', `## ${titulo}`, '', ...de(g).map((a) => `- **${a.alvo}** (${NOME_PORTA[a.porta].toLowerCase()}): ${a.vejo} *Por que importa:* ${a.problema} *Conserto, ${NOME_CONSERTO[a.conserto.tipo]}:* ${a.conserto.como}`)] : []);
  return [
    `# Auditoria: ${l.pedido}`, '', l.liberado ? '**LIBERADO para vídeo**, depois da conferência da pessoa.' : '**TRAVADO: nenhum vídeo pode ser gerado.**',
    `${de('grave').length} grave(s), ${de('media').length} médio(s), ${de('leve').length} leve(s). Auditado em ${l.auditadoEm}.`, '',
    ...PORTAS.map((p) => `- ${NOME_PORTA[p]}: ${l.portas[p].aberta ? 'aberta' : `fechada (${l.portas[p].motivo})`}`),
    ...bloco('grave', 'Graves: consertar antes de tudo'), ...bloco('media', 'Médios'), ...bloco('leve', 'Leves'),
    ...(baixados.length ? ['', '## Aceitos sem conserto', '', ...baixados.map((a) => `- **${a.alvo}**: ${a.vejo} Aceito por ${a.baixa!.quem}: ${a.baixa!.motivo}`)] : []),
    '', '## Só uma pessoa pode conferir', '', ...l.pessoaConfere.map((x) => `- ${x}`), '',
  ].join('\n');
}

export class AuditoriaPendente extends Error {}
export interface Envio { /** Arquivos das imagens que vão ao modelo. */ imagens: string[]; /** Texto que vai ao modelo. */ prompt?: string }
/**
 * Trava da etapa de vídeo, para chamar logo antes de pagar. Lança se não há laudo, se ele é de outro texto ou de outras imagens,
 * se alguma porta está fechada ou se o clipe leva um quadro ou um texto que o auditor não viu.
 */
export function exigirAuditoria(arqPedido: string, arqLaudo: string, envio: Envio, licoes: Licao[] = lerLicoes()): Laudo {
  if (!existsSync(arqPedido) || !existsSync(arqLaudo)) throw new AuditoriaPendente(`sem laudo do auditor em ${arqLaudo}`);
  const pedido = JSON.parse(readFileSync(arqPedido, 'utf8')) as PedidoAuditoria, laudo = JSON.parse(readFileSync(arqLaudo, 'utf8')) as Laudo;
  if (laudo.pedidoSha !== shaPedido(pedido)) throw new AuditoriaPendente('o pedido mudou depois da auditoria');
  for (const q of pedido.quadros) if (!existsSync(q.arquivo) || laudo.imagens[q.id] !== sha(readFileSync(q.arquivo))) throw new AuditoriaPendente(`o quadro ${q.id} mudou depois da auditoria`);
  if (laudo.licoesSha !== shaLicoes(licoes, PARTES)) throw new AuditoriaPendente('há lição nova depois da auditoria: o revisor precisa responder a ela');
  // Os graves são recontados: um "liberado" escrito à mão não basta
  for (const porta of PORTAS) {
    const graves = gravesAbertos(laudo.achados, porta), e = laudo.portas[porta];
    if (graves || mediosAbertos(laudo.achados, porta) || !e?.aberta) throw new AuditoriaPendente(`porta ${porta} fechada: ${e?.motivo ?? `${graves} grave(s) ou médio(s) em aberto`}`);
  }
  const vistos = new Set([...Object.values(laudo.imagens), ...(pedido.anexos ?? []).map((a) => a.sha)]);
  for (const i of envio.imagens) if (!vistos.has(sha(readFileSync(i)))) throw new AuditoriaPendente(`${i} não passou pelo auditor`);
  const { prompt } = envio;
  if (prompt !== undefined && !pedido.planos.some((x) => x.movimento && prompt.includes(x.movimento))) throw new AuditoriaPendente('o texto do clipe não é o auditado');
  return laudo;
}

// ---------- De um pedido existente ----------

interface Clipe { id: string; de: number; ate: number; acao: string; saida: string; movimento?: string; primeiro?: string | null; ultimo?: string | null; segundosPagos?: number; metades?: { primeiro: string; ultimo: string; segundosPagos: number }[] }
export interface QuadrosJson { comum: string; pessoas: Record<string, string>; clipes: Clipe[]; quadros: { id: string; pessoas: string[]; prompt: string; parado?: boolean }[] }
export interface Origem { pedido: string; historia: string; /** Pasta dos quadros e dos cenários vazios. */ pasta: string; cenarios: string; alturaVideo: number; /** O que é cada cenário vazio. */ lugares?: Record<string, string> }
/** Converte um `quadros.json` (formato do cliente 1) em pedido de auditoria. Plano em metades vira um plano por metade. */
export function deQuadrosJson(j: QuadrosJson, o: Origem): PedidoAuditoria {
  const quadros: Quadro[] = j.quadros.map((q) => ({ id: q.id, arquivo: `${o.pasta}/${q.id.toLowerCase()}.png`, pessoas: q.pessoas, pedido: q.prompt }));
  const idDe = (x: string) => {
    if (!/\.(png|jpg)$/.test(x)) return x;
    const nome = x.split('/').at(-1)!.replace(/\.\w+$/, '');
    if (!quadros.some((q) => q.id === nome)) quadros.push({ id: nome, arquivo: `${o.cenarios}/${nome}.png`, pessoas: [], pedido: o.lugares?.[nome] ?? `cenário vazio: ${nome}` });
    return nome;
  };
  const plano = (c: Clipe, id: string, segundos: number, qs: (string | null | undefined)[], saida = c.saida): Plano => {
    const ids = qs.filter((x): x is string => !!x).map(idDe), parado = !!j.quadros.find((q) => q.id === ids.at(-1))?.parado, noFilme = Math.round((c.ate - c.de) * 100) / 100;
    return { id, segundos, ...(noFilme < segundos ? { noFilme } : {}), acao: c.acao, movimento: c.movimento ?? '', saida, quadros: ids, ...(parado ? { parado } : {}) };
  };
  const planos = j.clipes.flatMap((c) => (c.metades
    ? c.metades.map((m, i) => plano(c, `${c.id}${i + 1}`, m.segundosPagos, [m.primeiro, m.ultimo], i < c.metades!.length - 1 ? 'esta metade e a seguinte aparecem juntas, lado a lado na mesma tela: não há corte entre elas' : c.saida))
    : [plano(c, c.id, c.segundosPagos || Math.round((c.ate - c.de) * 100) / 100, [c.primeiro, c.ultimo])]));
  return { pedido: o.pedido, historia: o.historia, comum: j.comum, pessoas: j.pessoas, alturaVideo: o.alturaVideo, quadros, planos };
}
