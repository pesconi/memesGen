"""Cliente 1: a foto final dos seis (plano J), montada no PC com Je e Jd, sem custo.
Tira a coluna de luz de cada metade e poe uma so, entre P3 e P4, como nos dois trios que vem antes (H1 a tem na direita, H2 na esquerda).
Uso, da raiz: python scripts/final-cliente1.py   (grava versoes/j-montada.png, a base de `storyboard-cliente1.ts final`)
As medidas valem para estas duas imagens (je-v5 e jd-v7), em pixels de 2304x4096: imagem nova, medida nova."""
import json
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

sys.path.insert(0, "scripts")
from importlib import import_module
ceu = import_module("ceu-cliente1")

P = "cenas/cliente1/quadros-v2/"
W, H = 1440, 2560
abre = lambda n: np.asarray(Image.open(f"{P}versoes/{n}.png").convert("RGB")).astype(float) / 255
e, d = abre("je-v5"), abre("jd-v7")


def sem_coluna(im, x0, x1, livre, fim, rosto):
    """Troca a coluna pelo ceu dos dois lados. Ate `livre` nada esta na frente dela; dali ate `fim`, so os pontos acesos fora do rosto."""
    esq, dir_ = (nd.gaussian_filter(im[:, a:b].mean(1), (25, 0)) for a, b in ((x0 - 40, x0), (x1, x1 + 40)))
    t = np.linspace(0, 1, x1 - x0)[None, :, None]
    novo = esq[:, None] * (1 - t) + dir_[:, None] * t
    novo += np.random.default_rng(1).normal(0, .008, novo.shape)
    y = np.arange(im.shape[0])[:, None]
    faixa = im[:, x0:x1]
    janela = (y >= livre - 60) & (y < fim)
    acesos, n = nd.label((faixa.min(2) > .50) & janela)
    grandes = np.isin(acesos, 1 + np.flatnonzero(nd.sum(acesos > 0, acesos, range(1, n + 1)) > 250)) if n else acesos > 0
    protege = ceu.mascara(im, [[v / 1.6 for v in rosto]])[:, x0:x1]
    perto = nd.binary_dilation(grandes, iterations=34) & (faixa.max(2) > novo.max(2) + .05) & (y >= livre - 60)   # o halo; cabelo escuro fica
    chave = nd.gaussian_filter((nd.binary_dilation(grandes, iterations=7) | nd.binary_dilation(perto, iterations=2)).astype(float), 2.5) * protege
    m = np.maximum(np.clip((livre - y) / 12, 0, 1), chave)
    beira = np.clip(np.minimum(np.arange(x1 - x0), np.arange(x1 - x0)[::-1]) / 12, 0, 1)
    m = (m * beira)[..., None]
    im[:, x0:x1] = faixa * (1 - m) + novo * m


sem_coluna(e, 1640, 2120, 1195, 1700, [1760, 1288, 192, 256])
sem_coluna(d, 270, 900, 1630, 2075, [400, 1704, 208, 240])

ED = 1.10                     # P5 e P3 com a mesma altura
K = W / (2304 + 2180 * ED - 160) * 1.0
CORTE = 160                   # sobra a esquerda de Jd
BOTAS_E, BOTAS_D = 3604, 3779
TOPO = 900
reduz = lambda im, s: np.asarray(Image.fromarray((np.clip(im, 0, 1) * 255).astype("uint8")).resize((round(im.shape[1] * s), round(im.shape[0] * s)), Image.LANCZOS)).astype(float) / 255
e, d = reduz(e, K), reduz(d[:, CORTE:], K * ED)
EMENDA = e.shape[1]
desce = round((BOTAS_E - BOTAS_D * ED) * K)
print("K", K, "emenda", EMENDA, "desce", desce, e.shape, d.shape)


def tela(im, x, y):
    t = np.zeros((H, W, 3))
    h, w = im.shape[:2]
    xs, ys = np.clip(np.arange(W) - x, 0, w - 1), np.arange(H) - y
    suave = np.stack([nd.gaussian_filter(im[..., c], (30, 12)) for c in range(3)], 2)
    dentro = (ys >= 0) & (ys < h)
    t[dentro] = im[ys[dentro]][:, xs]
    t[ys < 0], t[ys >= h] = suave[5][xs], suave[h - 6][xs]
    return t


te, td = tela(e, 0, TOPO), tela(d, EMENDA, TOPO + desce)
rostos = [[x * 1.6 * K, TOPO + y * 1.6 * K, a * 1.6 * K, b * 1.6 * K] for x, y, a, b in ([220, 815, 125, 160], [675, 940, 120, 150], [1100, 805, 120, 160])]
rostos += [[EMENDA + (x - CORTE) * ED * K, TOPO + desce + y * ED * K, a * ED * K, b * ED * K] for x, y, a, b in ([400, 1704, 208, 240], [1072, 1688, 184, 248], [1688, 1768, 192, 240])]
json.dump([[round(v) for v in r] for r in rostos], open(P + "versoes/j-montada-rostos.json", "w"))

# O mesmo azul nas duas metades e a brasa no horizonte; corpos e rostos ficam de fora
yy, xx = np.mgrid[0:H, 0:W]
gente = np.zeros((H, W))
for x0, x1 in ((0, 268), (272, 478), (486, 735), (745, 958), (962, 1210), (1216, 1440)):
    gente[:, x0:x1] = ceu.degrau(np.arange(H), 1330, 1520)[:, None]
livre = (1 - nd.gaussian_filter(gente, 10)) * ceu.mascara(te, rostos)
azul = lambda t: nd.gaussian_filter(ceu.degrau(t[..., 2] - t[..., 0], .015, .06) * (1 - ceu.degrau(t[..., 1] - .8 * t[..., 2], 0, .05)) * (1 - ceu.degrau(t.max(2), .55, .75)), 2)
ate = 1 - ceu.degrau(yy, 1560, 1640)
linha = lambda t, a, b: nd.gaussian_filter(np.median(t[:, a:b], 1), (40, 0))[:, None]
ganho = np.clip((linha(te, 280, 480) + .01) / (linha(td, 960, 1200) + .01), .45, 1.15)
ganho[1300:] = ganho[1300]
m = (azul(td) * ate * ceu.mascara(td, rostos))[..., None]
td = td * (1 - m) + td * ganho * m
# A mureta de Jd sobe em rampa ate a de Je, so na fresta entre P3 e P4
for x in range(EMENDA, EMENDA + 22):
    onde = np.arange(H) + 34 * (1 - (x - EMENDA) / 22) * np.interp(np.arange(H), [1700, 1740, 1900, 2000], [0, 1, 1, 0])
    for c in range(3):
        td[:, x, c] = np.interp(onde, np.arange(H), td[:, x, c].copy())
macio = np.interp(np.arange(H), [1960, 2060], [1.5, 60])[:, None]
m = np.clip((xx - EMENDA) / macio + .5, 0, 1)[..., None]
f = te * (1 - m) + td * m
b = (azul(f) * livre * np.where(yy < 1580, np.exp(-((1580 - yy) / 300) ** 2), np.exp(-((yy - 1580) / 50) ** 2)))[..., None] * .75
f = f * (1 - .5 * b) + np.array([.40, .22, .12]) * .85 * b
# Uma coluna so, atras dos dois do meio, do ceu ate a mureta. Contornos de P3 e P4 lidos na imagem
p3 = np.interp(np.arange(H), [1300, 1380, 1405, 1430, 1470, 1530, 1600, 1700, 1760], [600, 625, 660, 690, 708, 722, 728, 728, 722])
p4 = np.interp(np.arange(H), [1300, 1415, 1425, 1450, 1490, 1530, 1555, 1600, 1660, 1740, 1800], [810, 805, 770, 752, 748, 760, 775, 785, 770, 755, 750])
atras = np.clip((xx - p3[:, None]) / 3, 0, 1) * np.clip((p4[:, None] - xx) / 3, 0, 1)
atras = np.where(yy < 1290, 1, atras) * (1 - ceu.degrau(yy, 1735, 1752))
centro = (EMENDA + 2) + 0 * xx
halo = np.exp(-np.abs(xx - centro) / 55)[..., None] * np.array([.60, .36, .12]) * (atras * np.where(yy < 1290, 1, 1))[..., None]
f = 1 - (1 - f) * (1 - np.clip(halo, 0, 1))
n = (np.exp(-(np.abs(xx - centro) / 34) ** 6) * atras)[..., None]
f = f * (1 - n) + np.array([1, .90, .62]) * n
# Chao e topo apagam nas pontas: o olho fica nos seis e sobra lugar para o titulo
f *= np.interp(np.arange(H), [0, 500, 2070, 2150, 2260], [.6, 1, 1, .22, .05])[:, None, None]
# Margem dos lados: sem ela, a passada do Seedream aproximou e cortou P1 e P6
M = 0.80
menor = reduz(f, M)
x0, y0 = (W - menor.shape[1]) // 2, round(H * (1 - M) * .62)
f = tela(menor, x0, y0)
rostos = [[x * M + x0, y * M + y0, a * M, b * M] for x, y, a, b in rostos]
json.dump([[round(v) for v in r] for r in rostos], open(P + "versoes/j-montada-rostos.json", "w"))
Image.fromarray((np.clip(f, 0, 1) * 255).astype("uint8")).save(P + "versoes/j-montada.png")
