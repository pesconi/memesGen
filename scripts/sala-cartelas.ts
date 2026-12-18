// Desenha as imagens do pedido fictício da Sala do Filme e monta um filme de teste com elas. Tudo é desenho próprio
// feito por este programa: não há foto, pessoa real nem geração por IA. Usa o Edge do Windows e o ffmpeg.
//   node scripts/sala-cartelas.ts            → dados/sala/farol/*.jpg e data/sala-cartelas/*
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const L = 720, A = 1280;
const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const publico = 'dados/sala/farol', privado = 'data/sala-cartelas';

/** Sorteio sempre igual para a mesma semente: redesenhar dá o mesmo arquivo. */
function sorteio(semente: number): () => number {
  let s = semente;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}
const estrelas = (n: number, ate: number, semente: number): string => { const r = sorteio(semente); return Array.from({ length: n }, () => `<circle cx="${(r() * L).toFixed(0)}" cy="${(r() * ate).toFixed(0)}" r="${(0.5 + r() * 1.4).toFixed(1)}" fill="#fff" opacity="${(0.25 + r() * 0.6).toFixed(2)}"/>`).join(''); };
const serra = (y: number, alt: number, cor: string, semente: number, passo = 60): string => {
  const r = sorteio(semente);
  let d = `M0 ${A} L0 ${y}`;
  for (let x = 0; x <= L + passo; x += passo) d += ` Q ${x + passo / 2} ${(y - r() * alt).toFixed(0)} ${x + passo} ${(y - r() * alt * 0.4).toFixed(0)}`;
  return `<path d="${d} L${L} ${A} Z" fill="${cor}"/>`;
};
const ondas = (y: number, n: number, cor: string, luz: string): string => Array.from({ length: n }, (_, i) => {
  const yy = y + i * i * 2.6 + i * 8, o = 0.12 + i * 0.03, amp = 4 + i * 1.4;
  let d = `M-40 ${yy}`;
  for (let x = -40; x < L + 80; x += 90 + i * 6) d += ` q ${22 + i} ${-amp * 2} ${45 + i * 3} 0 t ${45 + i * 3} 0`;
  return `<path d="${d} L${L + 80} ${A} L-40 ${A} Z" fill="${cor}" fill-opacity="${(0.35 + i * 0.03).toFixed(2)}"/><path d="${d}" fill="none" stroke="${luz}" stroke-opacity="${o.toFixed(2)}" stroke-width="${1 + i * 0.2}"/>`;
}).join('');
/** Farol com a base em (x, y). `aceso`: lado do feixe. */
const farol = (x: number, y: number, h: number, corpo: string, faixa: string, aceso: -1 | 0 | 1 = 0): string => {
  const b = h * 0.13, t = h * 0.075, topo = y - h;
  const faixas = [0.2, 0.5, 0.8].map((p) => { const w1 = b + (t - b) * p, w2 = b + (t - b) * (p + 0.13); return `<path d="M${x - w1} ${y - h * p} L${x + w1} ${y - h * p} L${x + w2} ${y - h * (p + 0.13)} L${x - w2} ${y - h * (p + 0.13)} Z" fill="${faixa}"/>`; }).join('');
  const raio = aceso ? `<path d="M${x} ${topo - h * 0.07} L${x + aceso * 900} ${topo - h * 0.07 - 150} L${x + aceso * 900} ${topo - h * 0.07 + 190} Z" fill="url(#feixe${aceso > 0 ? 'D' : 'E'})"/><circle cx="${x}" cy="${topo - h * 0.07}" r="${h * 0.55}" fill="url(#halo)"/>` : '';
  return `<path d="M${x - b} ${y} L${x + b} ${y} L${x + t} ${topo} L${x - t} ${topo} Z" fill="${corpo}"/>${faixas}<path d="M${x - b} ${y} L${x - b * 0.2} ${y} L${x - t * 0.2} ${topo} L${x - t} ${topo} Z" fill="#000" opacity=".35"/>
  <rect x="${x - t * 1.5}" y="${topo - h * 0.02}" width="${t * 3}" height="${h * 0.022}" fill="${corpo}"/><rect x="${x - t * 0.8}" y="${topo - h * 0.12}" width="${t * 1.6}" height="${h * 0.1}" fill="${aceso ? '#ffe9b0' : '#10151d'}" stroke="${corpo}" stroke-width="3"/>
  <path d="M${x - t * 1.05} ${topo - h * 0.12} Q${x} ${topo - h * 0.21} ${x + t * 1.05} ${topo - h * 0.12} Z" fill="${faixa}"/>${raio}`;
};
/** Pessoa de costas, em silhueta: gorro e casaco, sem rosto. (x, y) = chão. */
const pessoa = (x: number, y: number, h: number, casaco: string, gorro: string, o: { cachecol?: string; lanterna?: -1 | 1; passo?: number } = {}): string => {
  const u = h / 100, p = o.passo ?? 4, lado = o.lanterna ?? 1;
  const mao = [x + lado * 25 * u, y - 45 * u];
  return `<ellipse cx="${x}" cy="${y}" rx="${26 * u}" ry="${4 * u}" fill="#000" opacity=".45"/>
  <path d="M${x - 9 * u} ${y - 38 * u} L${x - (6 + p) * u} ${y} L${x + (2 - p) * u} ${y} L${x} ${y - 30 * u} L${x + (p - 1) * u} ${y} L${x + (7 + p) * u} ${y} L${x + 9 * u} ${y - 38 * u} Z" fill="#0a0d13"/>
  <path d="M${x - 11 * u} ${y - 74 * u} Q${x} ${y - 82 * u} ${x + 11 * u} ${y - 74 * u} L${x + 15 * u} ${y - 30 * u} Q${x} ${y - 25 * u} ${x - 15 * u} ${y - 30 * u} Z" fill="${casaco}"/>
  <path d="M${x + lado * 9 * u} ${y - 72 * u} Q${x + lado * 19 * u} ${y - 60 * u} ${o.lanterna ? `${mao[0]} ${mao[1]}` : `${x + lado * 17 * u} ${y - 38 * u}`}" fill="none" stroke="${casaco}" stroke-width="${7 * u}" stroke-linecap="round"/>
  <path d="M${x - lado * 9 * u} ${y - 72 * u} Q${x - lado * 17 * u} ${y - 56 * u} ${x - lado * 15 * u} ${y - 38 * u}" fill="none" stroke="${casaco}" stroke-width="${7 * u}" stroke-linecap="round"/>
  ${o.cachecol ? `<path d="M${x - 8 * u} ${y - 78 * u} Q${x} ${y - 71 * u} ${x + 8 * u} ${y - 78 * u} L${x + 8 * u} ${y - 73 * u} Q${x} ${y - 66 * u} ${x - 8 * u} ${y - 73 * u} Z" fill="${o.cachecol}"/><path d="M${x - 5 * u} ${y - 72 * u} q ${-12 * u} ${8 * u} ${-20 * u} ${4 * u} l ${2 * u} ${7 * u} q ${12 * u} ${2 * u} ${22 * u} ${-6 * u} Z" fill="${o.cachecol}"/>` : ''}
  <circle cx="${x}" cy="${y - 86 * u}" r="${8.5 * u}" fill="#1a130f"/><path d="M${x - 9.5 * u} ${y - 86 * u} Q${x - 9 * u} ${y - 99 * u} ${x} ${y - 99 * u} Q${x + 9 * u} ${y - 99 * u} ${x + 9.5 * u} ${y - 86 * u} Z" fill="${gorro}"/><circle cx="${x}" cy="${y - 100 * u}" r="${3 * u}" fill="${gorro}"/>
  ${o.lanterna ? `<circle cx="${mao[0]}" cy="${mao[1] + 9 * u}" r="${60 * u}" fill="url(#brasa)"/><rect x="${mao[0] - 4 * u}" y="${mao[1] + 3 * u}" width="${8 * u}" height="${12 * u}" rx="${2 * u}" fill="#ffdf9a"/><path d="M${mao[0] - 4 * u} ${mao[1] + 3 * u} q ${4 * u} ${-7 * u} ${8 * u} 0" fill="none" stroke="#2a1c10" stroke-width="${1.4 * u}"/>` : ''}`;
};
const DEFS = `<defs><radialGradient id="halo"><stop offset="0" stop-color="#fff3cf" stop-opacity=".95"/><stop offset=".18" stop-color="#ffd98a" stop-opacity=".5"/><stop offset="1" stop-color="#ffc35c" stop-opacity="0"/></radialGradient>
<radialGradient id="brasa"><stop offset="0" stop-color="#ffd68a" stop-opacity=".75"/><stop offset=".4" stop-color="#ff9d45" stop-opacity=".22"/><stop offset="1" stop-color="#ff8a30" stop-opacity="0"/></radialGradient>
<linearGradient id="feixeD" x1="0" x2="1"><stop offset="0" stop-color="#ffeebc" stop-opacity=".85"/><stop offset="1" stop-color="#ffeebc" stop-opacity="0"/></linearGradient><linearGradient id="feixeE" x1="1" x2="0"><stop offset="0" stop-color="#ffeebc" stop-opacity=".85"/><stop offset="1" stop-color="#ffeebc" stop-opacity="0"/></linearGradient>
<radialGradient id="vinheta" cx=".5" cy=".45" r=".8"><stop offset=".5" stop-opacity="0"/><stop offset="1" stop-opacity=".7"/></radialGradient>
<filter id="grao"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .5 -.18"/></filter><filter id="nevoa"><feGaussianBlur stdDeviation="26"/></filter></defs>`;
interface Ceu { alto: string; meio: string; baixo: string }
const NOITE: Ceu = { alto: '#070b18', meio: '#14233f', baixo: '#3a5570' }, VIOLETA: Ceu = { alto: '#0b0818', meio: '#2a1d45', baixo: '#7a4a5e' }, TEAL: Ceu = { alto: '#04100f', meio: '#0d302f', baixo: '#3f7468' };
const quadro = (c: Ceu, corpo: string): string => `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${A}" viewBox="0 0 ${L} ${A}">${DEFS}<linearGradient id="ceu" x2="0" y2="1"><stop offset="0" stop-color="${c.alto}"/><stop offset=".45" stop-color="${c.meio}"/><stop offset=".72" stop-color="${c.baixo}"/></linearGradient><rect width="${L}" height="${A}" fill="url(#ceu)"/>${corpo}<rect width="${L}" height="${A}" fill="url(#vinheta)"/><rect width="${L}" height="${A}" filter="url(#grao)" opacity=".13"/></svg>`;
const nevoa = (y: number, cor: string, o = 0.3): string => `<ellipse cx="200" cy="${y}" rx="420" ry="46" fill="${cor}" opacity="${o}" filter="url(#nevoa)"/><ellipse cx="620" cy="${y + 40}" rx="340" ry="34" fill="${cor}" opacity="${o * 0.8}" filter="url(#nevoa)"/>`;
const lua = (x: number, y: number, r: number): string => `<circle cx="${x}" cy="${y}" r="${r * 5}" fill="url(#halo)" opacity=".28"/><circle cx="${x}" cy="${y}" r="${r}" fill="#f2ead2"/>`;
const casaco = '#20304d', claro = '#b9a68a', vermelho = '#c8462f', areia = '#141a24';

const dupla = (c: Ceu, x: number, h: number, o: { farolX: number; farolH: number; luaX?: number; invertido?: boolean }): string => quadro(c, `${estrelas(130, 620, 7)}${o.luaX ? lua(o.luaX, 230, 34) : ''}${serra(800, 70, '#0d1626', 3)}${nevoa(780, c.baixo)}${farol(o.farolX, 860, o.farolH, '#a9adb3', '#7a2a22')}${ondas(850, 7, '#0b1626', '#b8cfe0')}<path d="M0 1010 Q360 950 720 1030 L720 1280 L0 1280 Z" fill="${areia}"/>${pessoa(x, 1150, h, casaco, '#33507c', { lanterna: o.invertido ? -1 : 1, passo: 6 })}${pessoa(x + (o.invertido ? 150 : -150), 1135, h * 0.93, claro, '#6b3b32', { cachecol: vermelho, passo: -5 })}`);
/** A porta do faroleiro; `bengala` e `gato` mudam de uma opção para outra. */
const porta = (c: Ceu, o: { x: number; gato?: boolean; barba?: string }): string => quadro(c, `<rect width="720" height="1280" fill="#151a22"/>${Array.from({ length: 15 }, (_, i) => Array.from({ length: 6 }, (_, j) => `<rect x="${j * 140 - (i % 2) * 70}" y="${i * 86}" width="134" height="80" rx="8" fill="#1e2530" opacity="${0.55 + ((i * 7 + j * 5) % 5) * 0.08}"/>`).join('')).join('')}
  <path d="M190 1280 L190 470 Q360 270 530 470 L530 1280 Z" fill="#ffc878"/><path d="M190 1280 L190 470 Q360 270 530 470 L530 1280 Z" fill="url(#halo)" opacity=".8"/><path d="M0 1280 L190 1130 L530 1130 L720 1280 Z" fill="#ffb55a" opacity=".35"/>
  <path d="M${o.x - 100} 1140 Q${o.x - 110} 800 ${o.x - 58} 720 L${o.x + 58} 720 Q${o.x + 110} 800 ${o.x + 100} 1140 Z" fill="#27394f"/><path d="M${o.x} 730 L${o.x} 1130" stroke="#16222f" stroke-width="5"/>${[800, 880, 960].map((y) => `<circle cx="${o.x + 14}" cy="${y}" r="6" fill="#e6b95f"/>`).join('')}
  <circle cx="${o.x}" cy="640" r="62" fill="#b98768"/><path d="M${o.x - 62} 640 Q${o.x - 66} 770 ${o.x} 790 Q${o.x + 66} 770 ${o.x + 62} 640 Q${o.x} 690 ${o.x - 62} 640 Z" fill="${o.barba ?? '#e9e4d8'}"/><path d="M${o.x - 70} 612 Q${o.x} 590 ${o.x + 70} 612 L${o.x + 60} 566 Q${o.x} 536 ${o.x - 60} 566 Z" fill="#1c2b3d"/><rect x="${o.x - 76}" y="606" width="152" height="14" rx="7" fill="#0f1a26"/><circle cx="${o.x - 22}" cy="640" r="5" fill="#1a130f"/><circle cx="${o.x + 22}" cy="640" r="5" fill="#1a130f"/>
  <path d="M${o.x - 60} 740 Q${o.x - 150} 800 ${o.x - 168} 700" fill="none" stroke="#27394f" stroke-width="42" stroke-linecap="round"/><circle cx="${o.x - 169}" cy="682" r="24" fill="#b98768"/>
  ${o.gato ? '<path d="M470 1140 q-6 -80 34 -92 l-6 -34 22 16 24 -16 -2 36 q20 20 10 90 Z" fill="#0c0f14"/><path d="M552 1136 q50 -10 34 -70" fill="none" stroke="#0c0f14" stroke-width="12" stroke-linecap="round"/>' : ''}
  ${pessoa(118, 1290, 520, casaco, '#33507c', {})}`);
const topo = (c: Ceu, lado: -1 | 1, perto: boolean): string => quadro(c, `${estrelas(160, 900, 11)}${serra(1010, 60, '#0b1422', 5)}${Array.from({ length: 26 }, (_, i) => `<rect x="${20 + ((i * 83) % 690)}" y="${1000 + ((i * 37) % 70)}" width="5" height="7" fill="#ffc46b" opacity=".75"/>`).join('')}
  <path d="M360 560 L${360 + lado * 1000} 330 L${360 + lado * 1000} 800 Z" fill="url(#feixe${lado > 0 ? 'D' : 'E'})"/><circle cx="360" cy="560" r="420" fill="url(#halo)"/>
  <path d="M150 330 Q360 130 570 330 Z" fill="#6a241d"/><rect x="170" y="330" width="380" height="18" fill="#2b3442"/>${[180, 300, 420, 540].map((x) => `<rect x="${x - 5}" y="345" width="10" height="520" fill="#2b3442"/>`).join('')}<ellipse cx="360" cy="565" rx="70" ry="96" fill="#fff6dc"/><ellipse cx="360" cy="565" rx="70" ry="96" fill="none" stroke="#e7b866" stroke-width="5"/>${[500, 535, 595, 630].map((y) => `<path d="M296 ${y} Q360 ${y + 12} 424 ${y}" stroke="#e7b866" stroke-width="3" fill="none"/>`).join('')}<rect x="330" y="660" width="60" height="210" fill="#39475a"/>
  <rect x="60" y="1080" width="600" height="22" fill="#222b38"/><path d="M60 1102 L660 1102 L640 1280 L80 1280 Z" fill="#171e29"/>${pessoa(perto ? 250 : 215, 1090, perto ? 360 : 320, casaco, '#33507c', { passo: 3 })}${pessoa(perto ? 480 : 520, 1090, perto ? 335 : 300, claro, '#6b3b32', { cachecol: vermelho, passo: -3 })}`);

const mar = quadro(NOITE, `${estrelas(160, 640, 2)}${lua(560, 210, 30)}${serra(760, 50, '#0c1524', 9)}${nevoa(740, '#51708c')}${farol(250, 800, 430, '#9aa0a8', '#70271f')}<path d="M60 900 Q150 770 260 790 Q390 800 440 910 Z" fill="#0a0f18"/>${ondas(820, 13, '#0a1a2c', '#c4dbea')}`);
const subida = quadro(VIOLETA, `<rect width="720" height="1280" fill="#0c0a12"/>${Array.from({ length: 46 }, (_, i) => { const a = i * 0.42, r = 620 - i * 12.4, x = 360 + Math.cos(a) * r, y = 620 + Math.sin(a) * r * 1.05, x2 = 360 + Math.cos(a + 0.4) * r, y2 = 620 + Math.sin(a + 0.4) * r * 1.05, f = Math.max(0.16, r / 620), q = i / 46; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} L${x2.toFixed(0)} ${y2.toFixed(0)} L${(360 + (x2 - 360) * (0.72 - 0.1 * (1 - f))).toFixed(0)} ${(620 + (y2 - 620) * 0.68).toFixed(0)} L${(360 + (x - 360) * 0.66).toFixed(0)} ${(620 + (y - 620) * 0.68).toFixed(0)} Z" fill="rgb(${(40 + q * 190).toFixed(0)},${(30 + q * 120).toFixed(0)},${(44 + q * 50).toFixed(0)})" stroke="#0a0810" stroke-width="3"/>`; }).join('')}<circle cx="360" cy="620" r="170" fill="url(#brasa)"/><circle cx="360" cy="620" r="30" fill="#ffe2a6"/>`);
const casas = Array.from({ length: 17 }, (_, i) => { const x = (i * 97) % 700 - 10, y = 900 + ((i * 53) % 190), w = 88 + (i % 3) * 18, h = 74 + (i % 4) * 14; return { x, y, w, h, i }; }).sort((a, b) => a.y - b.y)
  .map(({ x, y, w, h, i }) => `<path d="M${x - 10} ${y - h} L${x + w / 2} ${y - h - 52} L${x + w + 10} ${y - h} Z" fill="${i % 2 ? '#31202a' : '#1b2533'}"/><rect x="${x}" y="${y - h}" width="${w}" height="${h + 260}" fill="${i % 2 ? '#141c28' : '#1a2332'}"/>${[0.18, 0.6].map((p) => `<circle cx="${x + w * p + 10}" cy="${y - h + 34}" r="34" fill="url(#brasa)"/><rect x="${x + w * p}" y="${y - h + 20}" width="20" height="27" rx="2" fill="#ffd183"/>`).join('')}`).join('');
const vila = quadro(NOITE, `${estrelas(170, 620, 13)}${serra(790, 80, '#0d1728', 21)}${farol(520, 770, 330, '#c9c6bd', '#8a2f25', -1)}${nevoa(800, '#58748f', 0.25)}${casas}`);
const capa = quadro(NOITE, `${estrelas(190, 700, 17)}${serra(820, 60, '#0c1524', 9)}${farol(430, 850, 560, '#c3c5c6', '#8a2f25', -1)}${nevoa(830, '#5c7f9c')}<path d="M220 1000 Q330 820 440 835 Q600 845 700 1000 Z" fill="#0a0f18"/>${ondas(890, 12, '#0a1a2c', '#e6dcb8')}`);

const PUBLICAS: Record<string, string> = { capa, mar, subida, vila };
/** Três opções por imagem do cliente: A, B e C. */
export const OPCOES: Record<string, string[]> = {
  heroi: [dupla(NOITE, 420, 400, { farolX: 190, farolH: 520, luaX: 560 }), dupla(VIOLETA, 300, 430, { farolX: 560, farolH: 560, invertido: true }), dupla(TEAL, 440, 360, { farolX: 250, farolH: 640, luaX: 590 })],
  chegada: [dupla(NOITE, 470, 250, { farolX: 170, farolH: 420, luaX: 590 }), dupla(TEAL, 270, 250, { farolX: 560, farolH: 470, invertido: true }), dupla(VIOLETA, 430, 300, { farolX: 360, farolH: 560 })],
  faroleiro: [porta(NOITE, { x: 390 }), porta(NOITE, { x: 400, gato: true }), porta(NOITE, { x: 380, barba: '#8f4f2c' })],
  luz: [topo(NOITE, 1, false), topo(VIOLETA, -1, false), topo(TEAL, 1, true)],
};

const ff = (...a: string[]): void => { execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a]); };
function desenhar(svg: string, destino: string): void {
  const html = join(privado, 'cartela.html').replaceAll('\\', '/'), png = join(privado, 'cartela.png');
  writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:#000;overflow:hidden}svg{display:block}</style>${svg}`);
  execFileSync(EDGE!, ['--headless', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--window-size=${L},${A}`, `--screenshot=${process.cwd().replaceAll('\\', '/')}/${png.replaceAll('\\', '/')}`, `file:///${process.cwd().replaceAll('\\', '/')}/${html}`], { stdio: 'ignore' });
  ff('-i', png, '-q:v', '4', destino);
}

/** Filme de teste: cada cartela com um avanço lento e um som de mar feito na hora. */
function filme(destino: string, cenas: [string, number][]): void {
  const partes = cenas.map(([, s], i) => `[${i}:v]scale=1440:2560,zoompan=z='1+0.0006*on':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=${s * 24}:s=${L}x${A}:fps=24,setsar=1[v${i}]`);
  const total = cenas.reduce((n, [, s]) => n + s, 0);
  ff(...cenas.flatMap(([a]) => ['-i', a]), '-f', 'lavfi', '-t', String(total), '-i', 'anoisesrc=color=brown:amplitude=0.5:seed=3',
    '-filter_complex', `${partes.join(';')};${cenas.map((_, i) => `[v${i}]`).join('')}concat=n=${cenas.length},format=yuv420p[v];[${cenas.length}:a]lowpass=f=700,tremolo=f=0.14:d=0.7,volume=0.5,afade=t=in:d=1,afade=t=out:st=${total - 2}:d=2[a]`,
    '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '24', '-preset', 'medium', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', destino);
}

if (!EDGE) throw new Error('não achei o Edge para desenhar');
mkdirSync(publico, { recursive: true }); mkdirSync(privado, { recursive: true });
for (const [k, svg] of Object.entries(PUBLICAS)) desenhar(svg, join(publico, `${k}.jpg`));
for (const [k, svgs] of Object.entries(OPCOES)) svgs.forEach((svg, i) => desenhar(svg, join(privado, `${k}-${'abc'[i]}.jpg`)));
const p = (n: string): string => join(publico, `${n}.jpg`), q = (n: string): string => join(privado, `${n}-a.jpg`);
for (const c of ['chegada', 'faroleiro', 'luz']) filme(join(privado, `${c}.mp4`), [[q(c), 3]]);
filme(join(privado, 'filme.mp4'), [[p('mar'), 4], [q('chegada'), 4], [p('subida'), 3], [q('faroleiro'), 6], [q('luz'), 5], [p('vila'), 4]]);
for (const f of ['cartela.html', 'cartela.png']) rmSync(join(privado, f), { force: true });
console.log('pronto: cartelas em', publico, 'e', privado);
