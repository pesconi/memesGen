// Encaixe do clipe do cliente no filme aprovado, medido no próprio clipe. O serviço de vídeo muda o enquadramento e a luz a cada geração:
// uma fusão simples mostra duas pessoas ao mesmo tempo, e um clarão que o modelo não tem some de um quadro para o outro.
// Tudo aqui é conta sobre quadros já pagos, sem serviço nenhum.

/** Quadro em três planos do mesmo tamanho: luz (16 a 235) e duas de cor (128 = neutro). */
export interface Imagem { l: number; a: number; y: Float32Array; u: Float32Array; v: Float32Array }
/** Ponto (x, y) de A fica em B em `s*(x-meio)+meio+dx`, `s*y+dy`. */
export interface Ajuste { s: number; dx: number; dy: number; erro: number }
export interface Encaixe {
  /** Quadro do filme em que entra o primeiro quadro do clipe. */ quadro: number;
  /** Em quantos quadros o enquadramento do clipe volta ao natural. */ suave: number;
  /** Quadros de fusão com o mestre, já alinhados. */ funde: number;
  /** Quadro do mestre que completa a faixa de baixo no começo. */ referencia: number;
  /** Área da pessoa em que se mede: esquerda, direita, topo, base, em 720x1280. */ caixa: [number, number, number, number];
  /** Quadros do filme em que o clipe pula um, para recuperar o atraso da entrada. */ pula: number[];
  /** O que passa na frente da pessoa: recortes do modelo (6 por linha, 360x640, um por quadro a partir de `quadro`), último quadro e quando começa a deslizar para o lugar que tem no clipe. `dx` (pontos) e `dy` (parte do deslocamento da pessoa) valem quando ela não é achada no clipe. */
  frente?: { recorte: string; ate: number; desliza: number; dx: number; dy: number };
}
/** Deslocamentos de partida da medida da entrada. */
export const CHUTES = [0, 60, 120, 160];
const preso = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
const suave = (x: number) => { const t = preso(x, 0, 1); return t * t * (3 - 2 * t); };

/** Ponto entre pixels; fora do quadro vale a borda. */
function ponto(p: Float32Array, l: number, a: number, x: number, y: number): number {
  const X = preso(x, 0, l - 1), Y = preso(y, 0, a - 1), i = Math.min(X | 0, l - 2), j = Math.min(Y | 0, a - 2), fx = X - i, fy = Y - j, k = j * l + i;
  return (p[k]! * (1 - fx) + p[k + 1]! * fx) * (1 - fy) + (p[k + l]! * (1 - fx) + p[k + l + 1]! * fx) * fy;
}
/** Desfoca e reduz `q` vezes. */
export function reduzir(p: Float32Array, l: number, a: number, q: number, sigma = q / 2): { p: Float32Array; l: number; a: number } {
  const raio = Math.ceil(sigma * 3), g = Array.from({ length: 2 * raio + 1 }, (_, i) => Math.exp(-((i - raio) ** 2) / (2 * sigma * sigma))), soma = g.reduce((s, v) => s + v, 0);
  const L = Math.ceil(l / q), A = Math.ceil(a / q), h = new Float32Array(L * a), o = new Float32Array(L * A);
  for (let y = 0; y < a; y++) for (let x = 0; x < L; x++) { let s = 0; for (let i = -raio; i <= raio; i++) s += g[i + raio]! * p[y * l + preso(x * q + i, 0, l - 1)]!; h[y * L + x] = s / soma; }
  for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) { let s = 0; for (let i = -raio; i <= raio; i++) s += g[i + raio]! * h[preso(y * q + i, 0, a - 1) * L + x]!; o[y * L + x] = s / soma; }
  return { p: o, l: L, a: A };
}
const mediana = (r: Float64Array) => { const o = r.slice().sort(), m = o.length >> 1; return o.length % 2 ? o[m]! : (o[m - 1]! + o[m]!) / 2; };

/** Acha o deslocamento e a escala entre dois quadros, por mínimos quadrados que não se deixam levar pelo que mudou (outra pessoa, pedra, capa). `chutes`: deslocamentos verticais de partida. */
export function registrar(A: Imagem, B: Imagem, caixa: Encaixe['caixa'], chutes: number[], q = 8): Ajuste {
  const a = reduzir(A.y, A.l, A.a, q), b = reduzir(B.y, B.l, B.a, q), [x0, x1, y0, y1] = caixa.map((v) => Math.floor(v / q)) as Encaixe['caixa'], n = (x1 - x0) * (y1 - y0), meio = A.l / 2;
  const residuo = (p: number[]) => {
    const r = new Float64Array(n);
    for (let y = y0, i = 0; y < y1; y++) for (let x = x0; x < x1; x++, i++) r[i] = ponto(b.p, b.l, b.a, (p[0]! * (x * q - meio) + meio + p[1]!) / q, (p[0]! * y * q + p[2]!) / q) - a.p[y * a.l + x]!;
    const m = mediana(r); for (let i = 0; i < n; i++) r[i] = (r[i]! - m) / 20;
    return r;
  };
  const custo = (r: Float64Array) => { let s = 0; for (const v of r) s += Math.sqrt(1 + v * v) - 1; return s / n; };
  const passos = [0.002, 0.5, 0.5], escala = [0.02, 5, 5];
  let melhor: Ajuste | undefined;
  for (const dy of chutes) {
    let p = [1, 0, dy], r = residuo(p), c = custo(r), freio = 0.01;
    for (let volta = 0; volta < 60 && freio < 1e6; volta++) {
      const J = passos.map((h, j) => { const m = residuo(p.map((v, i) => v + (i === j ? h : 0))), o = residuo(p.map((v, i) => v - (i === j ? h : 0))); return m.map((v, i) => ((v - o[i]!) / (2 * h)) * escala[j]!); });
      const H = [0, 1, 2].map((i) => [0, 1, 2].map((j) => { let s = 0; for (let k = 0; k < n; k++) s += J[i]![k]! * J[j]![k]! / Math.sqrt(1 + r[k]! ** 2); return s; }));
      const g = J.map((x) => { let s = 0; for (let k = 0; k < n; k++) s += x[k]! * r[k]! / Math.sqrt(1 + r[k]! ** 2); return s; });
      let andou = 0;
      for (; freio < 1e6; freio *= 4) {
        const d = resolver3(H.map((l, i) => l.map((v, j) => v + (i === j ? freio * (v + 1e-9) : 0))), g), novo = p.map((v, i) => v - d[i]! * escala[i]!), rn = residuo(novo), cn = custo(rn);
        if (cn < c) { andou = Math.max(...d.map(Math.abs)); p = novo; r = rn; c = cn; freio = Math.max(freio / 8, 1e-6); break; }
      }
      if (andou < 1e-3) break;
    }
    if (!melhor || c < melhor.erro) melhor = { s: p[0]!, dx: p[1]!, dy: p[2]!, erro: c };
  }
  return melhor!;
}
function resolver3(H: number[][], g: number[]): number[] {
  const det = (m: number[][]) => m[0]![0]! * (m[1]![1]! * m[2]![2]! - m[1]![2]! * m[2]![1]!) - m[0]![1]! * (m[1]![0]! * m[2]![2]! - m[1]![2]! * m[2]![0]!) + m[0]![2]! * (m[1]![0]! * m[2]![1]! - m[1]![1]! * m[2]![0]!), D = det(H);
  return D ? [0, 1, 2].map((c) => det(H.map((l, i) => l.map((v, j) => (j === c ? g[i]! : v)))) / D) : [0, 0, 0];
}

/** Medidos nos clipes de quatro pessoas: o quadro certo dá erro até 0,29 e um quadro errado de propósito, 0,66 ou mais. Fora disto não é a mesma pose, e remendar só esconderia o defeito. */
export const ENCAIXE_ACEITO = { erro: 0.5, escala: 0.06, lado: 24, abaixo: 200 };
/** Até aqui a fusão simples não mostra duas pessoas. Três dos quatro clipes medidos ficam entre 1 e 5 pontos; o que falhou, 172. `erro`: na pose certa os bons dão 0,01 e 0,05; o de 0,29 trazia pedras que surgiam no ar durante a fusão. */
export const ENCAIXE_NATURAL = { erro: 0.15, escala: 0.02, lado: 8, altura: 12 };
/** Compara o começo do clipe com o quadro do mestre em que ele deveria entrar (`de`) e diz o que fazer. */
export function julgarEntrada(m: Ajuste): 'natural' | 'encaixar' | 'recusar' {
  const L = ENCAIXE_ACEITO, N = ENCAIXE_NATURAL;
  if (m.erro > L.erro || Math.abs(m.s - 1) > L.escala || Math.abs(m.dx) > L.lado || m.dy > L.abaixo) return 'recusar';
  if (Math.abs(m.s - 1) <= N.escala && Math.abs(m.dx) <= N.lado && Math.abs(m.dy) <= N.altura) return m.erro <= N.erro ? 'natural' : 'recusar'; // pose certa com outra imagem: há na tela o que o mestre não tem
  return m.dy > 0 ? 'encaixar' : 'recusar'; // clipe mais baixo que o mestre: faltaria imagem em cima, e nada do que já passou a completa
}

/** Quadro do clipe para cada quadro do trecho, com a entrada atrasada: `null` onde ainda é o mestre. `base` é a escolha normal. */
export function quadrosDoEncaixe(e: Pick<Encaixe, 'quadro' | 'pula'>, de: number, base: number[]): (number | null)[] {
  const atraso = e.quadro - de;
  return base.map((q, i) => { const f = de + i, falta = atraso - e.pula.filter((x) => x <= f).length; return f < e.quadro ? null : falta > 0 ? i - falta : q; });
}

/** Os quadros da entrada: o clipe começa no enquadramento do mestre e volta devagar ao dele. `clipe` a partir do quadro 0; `mestre(f)` e `recorte(f)` por quadro do filme. */
export function encaixar(e: Encaixe, clipe: Imagem[], mestre: (f: number) => Imagem, recorte: (f: number) => Float32Array): { quadros: Imagem[]; desvio: number } {
  const alto = clipe[0]!.a, larg = clipe[0]!.l, meio = larg / 2, ref = mestre(e.referencia), entrada = mestre(e.quadro);
  const D = registrar(entrada, clipe[0]!, e.caixa, CHUTES).dy, base = registrar(entrada, ref, e.caixa, [0, 24]), total = e.suave + e.funde, cadeia = [{ s: 1, v: 0 }];
  // Onde cada ponto do clipe estava no quadro 0: a câmera sobe sem parar, e a faixa que falta embaixo já foi vista antes
  for (let k = 1; k < total; k++) { const p = registrar(clipe[k]!, clipe[k - 1]!, e.caixa, [0, -14]), c = cadeia[k - 1]!; cadeia.push({ s: c.s * p.s, v: c.s * p.dy + c.v }); }
  const desloca = (k: number) => D * (1 - suave(k / e.suave));
  const anterior = (k: number) => { const { s, v } = cadeia[k]!; for (let j = k - 1; j >= 0; j--) if ((s * (alto - 1 + desloca(k)) + v - cadeia[j]!.v) / cadeia[j]!.s <= alto - 125) return j; return -1; };
  const comeca = clipe.slice(0, total).findIndex((_, k) => k > 0 && anterior(k) >= 0);
  const F = e.frente, alvo = F && lugarDaFrente(e, clipe, mestre, recorte, D, desloca);
  const quadros = Array.from({ length: total }, (_, k) => {
    const c = clipe[k]!, d = desloca(k), { s, v } = cadeia[k]!, j = anterior(k), u = comeca > 0 && j >= 0 ? preso((k - comeca) / 6, 0, 1) : 0, f = e.quadro + k, o = vazia(larg, alto);
    const fim = alto - Math.max(d, 0), pena = preso(12 + 2.5 * d, 12, 110), w = Math.min(1, (k + 1) / (e.funde + 1)), M = w < 1 || (F && f < F.ate) ? mestre(f) : null;
    const fora = (p: 'y' | 'u' | 'v', x: number, y: number) => {
      const Y = s * (y + d) + v, X = s * (x - meio) + meio;
      const doMestre = u < 1 ? ponto(ref[p], larg, alto, base.s * (X - meio) + meio + base.dx, base.s * (Y - D) + base.dy) : 0, q = u > 0 ? cadeia[j]! : null;
      return doMestre * (1 - u) + (q ? ponto(clipe[j]![p], larg, alto, (s / q.s) * (x - meio) + meio, (Y - q.v) / q.s) * u : 0);
    };
    // Cor da faixa igual à do clipe logo acima dela
    const cor = { y: 1, u: 0, v: 0 };
    if (d > 0.5) {
      const t = { y: [0, 0], u: [0, 0], v: [0, 0] };
      for (let y = Math.floor(fim) - 130; y < Math.floor(fim) - 5; y += 3) for (let x = 0; x < larg; x += 3) for (const p of ['y', 'u', 'v'] as const) { t[p][0]! += ponto(c[p], larg, alto, x, y + d); t[p][1]! += fora(p, x, y); }
      const n = Math.ceil(125 / 3) * Math.ceil(larg / 3);
      cor.y = preso((t.y[0]! / n - 15) / (t.y[1]! / n - 15), 0.8, 1.25); cor.u = preso((t.u[0]! - t.u[1]!) / n, -10, 10); cor.v = preso((t.v[0]! - t.v[1]!) / n, -10, 10);
    }
    for (let y = 0, i = 0; y < alto; y++) {
      const al = d > 0.5 ? suave((fim - y) / pena) : 1;
      for (let x = 0; x < larg; x++, i++) for (const p of ['y', 'u', 'v'] as const) {
        let r = al > 0 ? ponto(c[p], larg, alto, x, y + d) * al : 0;
        if (al < 1) r += (p === 'y' ? (fora(p, x, y) - 16) * cor.y + 16 : fora(p, x, y) + cor[p]) * (1 - al);
        o[p][i] = w < 1 ? M![p][i]! * (1 - w) + r * w : r;
      }
    }
    if (F && f < F.ate) {
      const t = suave((f - F.desliza) / (F.ate - 2 - F.desliza)), ox = alvo!.dx * t, oy = alvo!.dy * t, some = preso((F.ate - f) / 4, 0, 1), rec = recorte(f);
      for (let y = 0, i = 0; y < alto; y++) for (let x = 0; x < larg; x++, i++) {
        const q = y - oy < 0 ? 0 : ponto(rec, larg / 2, alto / 2, (x - ox) / 2, (y - oy) / 2) * some;
        if (q > 0) for (const p of ['y', 'u', 'v'] as const) o[p][i] = o[p][i]! * (1 - q) + ponto(M![p], larg, alto, x - ox, y - oy) * q;
      }
    }
    return o;
  });
  return { quadros, desvio: D };
}
export const vazia = (l: number, a: number): Imagem => ({ l, a, y: new Float32Array(l * a), u: new Float32Array(l * a), v: new Float32Array(l * a) });

/** Onde a mesma pedra está no clipe, para a do mestre chegar lá antes de sumir. Sem semelhança clara, vale o deslocamento do modelo. */
function lugarDaFrente(e: Encaixe, clipe: Imagem[], mestre: (f: number) => Imagem, recorte: (f: number) => Float32Array, D: number, desloca: (k: number) => number): { dx: number; dy: number; nota: number } {
  const F = e.frente!, f = F.ate - 2, k = f - e.quadro, q = 4, M = mestre(f), a = reduzir(M.y, M.l, M.a, q), b = reduzir(clipe[k]!.y, M.l, M.a, q), rec = recorte(f), padrao = { dx: F.dx, dy: F.dy * D, nota: 0 };
  const pts: [number, number, number][] = [];
  for (let y = 0; y < a.a; y++) for (let x = 0; x < a.l; x++) if (ponto(rec, M.l / 2, M.a / 2, x * q / 2, y * q / 2) > 0.5) pts.push([x, y, a.p[y * a.l + x]!]);
  let m = padrao;
  for (let dy = Math.round(-20 / q); dy <= 220 / q; dy++) for (let dx = -Math.round(80 / q); dx <= 80 / q; dx++) {
    let n = 0, sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0;
    for (const [x, y, v] of pts) { const X = x + dx, Y = y + dy; if (X < 0 || X >= b.l || Y >= b.a || Y < 0) continue; const w = b.p[Y * b.l + X]!; n++; sa += v; sb += w; saa += v * v; sbb += w * w; sab += v * w; }
    if (n < pts.length * 0.8) continue;
    const c = (sab - sa * sb / n) / Math.sqrt(Math.max(1e-6, (saa - sa * sa / n) * (sbb - sb * sb / n)));
    if (c > m.nota) m = { dx: dx * q, dy: dy * q - desloca(k), nota: c };
  }
  return m.nota >= 0.6 ? m : padrao;
}

/** No modelo a maior queda de um quadro para o outro é 38; nos dois clipes em que o clarão some de uma vez, 53 e 63. */
export const QUEDA_BRILHO = 45;
export const PESOS_BRILHO = [0.75, 0.5, 0.28, 0.1];
/** O clarão do sol que some de um quadro para o outro passa a apagar em quatro. `luz`: quadros da janela da receita. Devolve o primeiro quadro mudado e os novos, ou null se a luz já cai devagar. */
export function apagarBrilho(luz: Imagem[]): { de: number; quadros: Imagem[] } | null {
  const q = 4, manchas = luz.map((c) => reduzir(c.y, c.l, c.a, q, 44).p);
  // Com sinal: o que só se mexe escurece de um lado e clareia do outro, e na mancha larga se anula; o clarão que some, não
  const perda = manchas.slice(1).map((m, i) => m.reduce((x, v, k) => Math.max(x, manchas[i]![k]! - v), 0)), i = perda.indexOf(Math.max(...perda));
  if (!(perda[i]! > QUEDA_BRILHO && perda[i]! > 2 * Math.max(perda[i - 1] ?? 0, perda[i + 1] ?? 0))) return null;
  // Só a mancha que apagou: somar cada diferença, textura do chão inclusive, clareava o quadro inteiro
  const a = luz[i]!, b = luz[i + 1]!, dif = (c: 'u' | 'v') => reduzir(a[c].map((v, k) => v - b[c][k]!), a.l, a.a, q, 44).p;
  const p = { ...reduzir(a.y, a.l, a.a, q, 44), p: manchas[i]!.map((v, k) => Math.max(0, v - manchas[i + 1]![k]!)) }, cor = [dif('u'), dif('v')].map((m) => m.map((v, k) => v * p.p[k]! / (p.p[k]! + 8)));
  return { de: i + 1, quadros: PESOS_BRILHO.slice(0, luz.length - i - 1).map((w, n) => {
    const c = luz[i + 1 + n]!, o = vazia(c.l, c.a);
    for (let y = 0, k = 0; y < c.a; y++) for (let x = 0; x < c.l; x++, k++) {
      const g = ponto(p.p, p.l, p.a, x / q, y / q) * w / 219, v = (c.y[k]! - 16) / 219;
      o.y[k] = 16 + 219 * (1 - (1 - v) * (1 - g)); o.u[k] = c.u[k]! + w * ponto(cor[0]!, p.l, p.a, x / q, y / q); o.v[k] = c.v[k]! + w * ponto(cor[1]!, p.l, p.a, x / q, y / q);
    }
    return o;
  }) };
}
