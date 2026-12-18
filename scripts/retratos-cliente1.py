"""Cliente 1: os seis retratos na mesma noite azul, no PC e sem custo. P2 e P4 vieram com por do sol; P5, com vapor saindo da cabeca.
Uso, da raiz: python scripts/retratos-cliente1.py <pasta de saida>   (parte das copias `versoes/<quadro>-antes-cor.png`)"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

Q = "cenas/cliente1/quadros-v2/versoes/"
abrir = lambda n: np.asarray(Image.open(Q + n.replace(".png", "-antes-cor.png")).convert("RGB")).astype(float) / 255
gravar = lambda a, n: Image.fromarray((np.clip(a, 0, 1) * 255).astype("uint8")).save(f"{sys.argv[1]}/{n}")
degrau = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1)


def noite(a, y0, regiao):
    """Ceu quente vira noite: so onde a imagem e lisa, quente e ligada a borda dentro da regiao (roupa, pele e cabelo ficam)."""
    lum = a.mean(2)
    liso = nd.gaussian_filter(np.hypot(nd.sobel(lum, 0), nd.sobel(lum, 1)), 2) < .05
    ceu = liso & (a[..., 0] > a[..., 2] - .12) & (lum > .12) & regiao
    ceu[:y0] = 0
    rot, _ = nd.label(ceu)
    tam = np.bincount(rot.ravel()); tam[0] = 0
    ceu = np.isin(rot, np.flatnonzero(tam > 5000))
    ceu = nd.binary_dilation(nd.binary_closing(ceu, iterations=6), iterations=5) & regiao
    # filete laranja que sobra no contorno
    ceu |= nd.binary_dilation(ceu, iterations=16) & (a[..., 0] - a[..., 2] > .10) & (a[..., 0] > .25) & regiao
    m = nd.gaussian_filter(ceu.astype(float), 3) * degrau(np.arange(a.shape[0])[:, None], y0, y0 + 260)
    alvo = lum[..., None] * np.array([.30, .42, .80]) * .62
    return a * (1 - m[..., None]) + alvo * m[..., None]


H, L = 2560, 1440
yy, xx = np.mgrid[0:H, 0:L]
p2 = abrir("p2-parede.png")
gravar(noite(p2, 900, (xx < 350) | (xx > 930) & (yy > 2250) | (xx > 1010)), "p2-parede.png")
p4 = abrir("p4-parede.png")
p4 = noite(p4, 700, (xx > 1180) & (yy < 1700) | (xx > 1135) & (yy > 1000) & (yy < 1400) | (xx > 1122) & (yy > 1150) & (yy < 1400) | (xx > 1090) & (yy > 1350) & (yy < 1400) | (xx > 975) & (yy > 1380) & (yy < 1700) | (xx < 430) & (yy < 1620))
lum = p4.mean(2)                                                              # contorno laranja das arvores
m = ((p4[..., 0] - p4[..., 2] > .03) & (xx > 1110) & (yy > 1380) & (yy < 1640)).astype(float)
m = nd.gaussian_filter(nd.binary_dilation(m, iterations=3).astype(float), 3)[..., None]
p4 = p4 * (1 - m) + np.minimum(lum, .12)[..., None] * np.array([.35, .5, 1.]) * m
gravar(p4, "p4-parede.png")

p5 = abrir("p5-parede.png")
x0, x1, y0, y1 = 690, 1290, 400, 760
esq, dir_ = (nd.gaussian_filter1d(p5[y0:y1, c - 12:c + 12].mean(1), 25, axis=0) for c in (x0, x1))
t = np.linspace(0, 1, x1 - x0)[None, :, None]
limpo = esq[:, None] * (1 - t) + dir_[:, None] * t
r = p5[y0:y1, x0:x1]
clareou = nd.gaussian_filter(np.clip((r - limpo).mean(2), 0, 1), 6)
escuro = nd.binary_dilation(nd.gaussian_filter(r[..., 2], 2) < limpo[..., 2] * .72, iterations=5)      # cabelo
m = degrau(clareou, .004, .02) * ~escuro
m = nd.gaussian_filter(m, 5) * ~nd.binary_erosion(escuro, iterations=4)
m *= np.minimum(1, np.minimum(np.arange(x1 - x0), np.arange(x1 - x0)[::-1]) / 40)[None] * np.minimum(1, np.arange(y1 - y0) / 220)[:, None]
m *= np.minimum(1, np.arange(y1 - y0)[::-1] / 170)[:, None]
m *= (np.abs(xx[y0:y1, x0:x1] - 990) < 420)
p5[y0:y1, x0:x1] = r * (1 - m[..., None]) + limpo * m[..., None]
gravar(p5, "p5-parede.png")

# Mesma roupa em todas as cenas: placas vermelhas de P3 viram douradas, luvas de P5 voltam ao azul
conv = lambda a, de, para: np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype("uint8"), de).convert(para)).astype(float) / 255


def recolorir(a, caixa, de, para, sat, fora=()):
    x0, y0, x1, y1 = caixa
    r = a[y0:y1, x0:x1]
    h = conv(r, "RGB", "HSV").copy()
    m = (((h[..., 0] - de[0]) % 1) < (de[1] - de[0]) % 1) & (h[..., 1] > .30) & (h[..., 2] > .06)
    for x, y, w, l in fora:                                                                          # rosto
        m[max(0, y - y0):max(0, y + l - y0), max(0, x - x0):max(0, x + w - x0)] = False
    m = nd.gaussian_filter(nd.binary_closing(m, iterations=2).astype(float), 1.5)[..., None]
    h[..., 0], h[..., 1] = para, h[..., 1] * sat
    a[y0:y1, x0:x1] = r * (1 - m) + conv(h, "HSV", "RGB") * m
    return a


OURO, AZUL = ((.94, .035), .105, .85), ((.70, .98), .62, .9)
gravar(recolorir(abrir("h1e.png"), (820, 1120, 1440, 2200), *OURO, [(960, 1120, 230, 320)]), "h1e.png")
gravar(recolorir(abrir("h2e.png"), (900, 1120, 1440, 2200), *OURO, [(930, 1120, 250, 330)]), "h2e.png")
# Foto final: o grupo sobe na tela (menos ceu vazio, piso escuro embaixo para o titulo) e as cores batem com as dos trios
j = np.asarray(Image.open(Q + "j-v3.png").convert("RGB").resize((L, H), Image.LANCZOS)).astype(float) / 255
SOBE = 380
piso = j[-SOBE:][::-1] * np.linspace(.9, .12, SOBE)[:, None, None]
j = np.concatenate([j[SOBE:], piso])
j = recolorir(j, (480, 1000, 760, 1300), *OURO)
j = recolorir(j, (975, 1180, 1225, 1300), *AZUL)


def alisar_ceu(j, x0, x1, y0, y1):
    """Remendo quadrado no ceu atras de uma cabeca: volta a cor dos dois lados; cabelo e pele ficam."""
    r = j[y0:y1, x0:x1]
    lados = [nd.gaussian_filter1d(j[y0:y1, a:b].mean(1), 8, axis=0)[:, None] for a, b in ((x0 - 8, x0), (x1, x1 + 8))]
    t = np.linspace(0, 1, x1 - x0)[None, :, None]
    alvo = lados[0] * (1 - t) + lados[1] * t
    v = nd.gaussian_filter(r, (1.5, 1.5, 0))
    perto = (np.abs(v - alvo).max(2) < .085) | ((v[..., 2] > v[..., 0] - .01) & (v.mean(2) > .11) & (v.mean(2) < .4))
    rot, _ = nd.label(perto)
    tam = np.bincount(rot.ravel()); tam[0] = 0
    m = nd.gaussian_filter(nd.binary_closing(np.isin(rot, np.flatnonzero(tam > 400)), iterations=2).astype(float), 1.5)
    m *= np.minimum(1, np.minimum(np.arange(y1 - y0), np.arange(y1 - y0)[::-1]) / 12)[:, None]
    j[y0:y1, x0:x1] = r * (1 - m[..., None]) + (alvo + np.random.default_rng(2).normal(0, .006, r.shape[:2])[..., None]) * m[..., None]


alisar_ceu(j, 808, 960, 815, 957)
alisar_ceu(j, 892, 962, 935, 996)
gravar(j, "j.png")
