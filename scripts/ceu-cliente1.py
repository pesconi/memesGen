"""Cliente 1: o mesmo ceu em todas as cenas do terraco (noite azul em cima, brasa no horizonte), no PC e sem custo.
Uso, da raiz: python scripts/ceu-cliente1.py <noite|brasa> <entrada.png> <saida.png> <horizonte 0..1> [x,y,w,h de cada rosto, em 1440x2560]
noite = o ceu veio todo laranja e escurece; brasa = veio todo azul e ganha o calor do horizonte."""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd


def degrau(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def mascara(im, rostos):
    """1 = pode mudar; 0 = rosto. A borda e larga, para nao marcar."""
    h, w = im.shape[:2]
    k = w / 1440
    f = Image.new("L", (w, h))
    d = ImageDraw.Draw(f)
    for x, y, a, b in rostos:
        d.ellipse([v * k for v in (x - .05 * a, y - .22 * b, x + 1.05 * a, y + 1.08 * b)], fill=255)
    return 1 - nd.gaussian_filter(np.asarray(f) / 255.0, 5 * k)


def noite(im, hz, rostos):
    h, w = im.shape[:2]
    y = np.arange(h)[:, None] / h
    alto = np.clip((hz - y) / hz, 0, 1)                                # 1 no topo, 0 no horizonte
    ganho = np.stack([np.interp(alto, [0, .35, 1], g) for g in ([.80, .42, .12], [.80, .52, .26], [.95, .85, .80])], 2)
    lum = nd.gaussian_filter(im.max(2), 7 * w / 1440)
    luz = degrau(lum, .80, .95) * degrau(im[..., 1], .55, .72)        # a coluna nao escurece
    quente = degrau(im[..., 0] - im[..., 2], .03, .14)                # so o laranja muda: cabelo e predio escuro ficam
    m = (1 - luz) * quente * mascara(im, rostos) * (1 - degrau(y, hz * .95, hz * 1.35))
    return im * (1 - m[..., None] * (1 - ganho))


def brasa(im, hz, rostos, forca=0.7, ate=None):
    h, w = im.shape[:2]
    y = np.arange(h)[:, None] / h
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    azul = degrau(nd.gaussian_filter(b - r, 2), .015, .06) * (1 - degrau(g - .8 * b, .0, .05)) * (1 - degrau(im.max(2), .45, .7))
    azul = nd.gaussian_filter(nd.median_filter(azul[::4, ::4], 9).repeat(4, 0).repeat(4, 1)[:h, :w], 7 * w / 1440)
    faixa = np.where(y < hz, np.exp(-((hz - y) / .10) ** 2), np.exp(-((y - hz) / .03) ** 2))
    if ate:
        faixa = faixa * (1 - degrau(y, ate - .02, ate))
    m = (azul * faixa * mascara(im, rostos) * forca)[..., None]
    return im * (1 - .55 * m) + np.array([.40, .22, .12]) * .85 * m


if __name__ == "__main__":
    modo, ent, sai, hz, *r = sys.argv[1:]
    im = np.asarray(Image.open(ent).convert("RGB")).astype(float) / 255
    f = {"noite": noite, "brasa": brasa}[modo](im, float(hz), [list(map(float, x.split(","))) for x in r])
    Image.fromarray((np.clip(f, 0, 1) * 255).astype("uint8")).save(sai)
