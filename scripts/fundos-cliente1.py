"""Cliente 1: fundos verticais do terraço, só no PC. O modelo põe as pessoas onde o fundo permite:
com a mureta no pé do quadro e sem chão, ele as pôs atrás dela (storyboard reprovado em 2026-12-18).

  centro, seis-esq, seis-dir, perto-dir, perto-esq: recortes do terraço, com a luz original
  noite-*:   os mesmos, escuros e frios, com a coluna de luz acesa: usados na dança e no grupo
  parede-*:  rua, laje e varanda escuras e desfocadas, para os seis quadros de parede
  faiscas-azul, faiscas-verde: fim do plano de quem some em faíscas

Uso: python scripts/fundos-cliente1.py [terraço com chão]   (padrão terraco-chao.png, 1232x720 ou múltiplo)
"""
import sys

import numpy as np
from PIL import Image, ImageFilter

P = "cenas/cliente1/cenario/"
T = (1440, 2560)
grande = Image.open(P + "terraco-grande.png").convert("RGB")  # 4864x2688: 4x o terraço original
chao = Image.open(P + (sys.argv[1] if len(sys.argv) > 1 else "terraco-chao.png")).convert("RGB")
k = 4864 / 1216
W = 4864
H = round(720 * W / 1232)
chao = chao.resize((W, H), Image.LANCZOS)
alto = round(170 * k)  # o terraço com chão começa 170 px abaixo do topo do original
tela = Image.new("RGB", (W, alto + H))
tela.paste(grande.crop((0, 0, W, alto + 200)), (0, 0))
m = np.zeros((H, W), "uint8") + 255
m[:200] = np.linspace(0, 255, 200, dtype="uint8")[:, None]  # emenda suave no céu
tela.paste(chao, (0, alto), Image.fromarray(m))
alt = tela.height
larg = round(alt * 9 / 16)
meio = round(619 * k)
for nome, x in (("centro", meio - larg // 2), ("seis-esq", meio - larg), ("seis-dir", meio)):
    tela.crop((x, 0, x + larg, alt)).resize(T, Image.LANCZOS).save(f"{P}{nome}.png")
for nome, x in (("perto-dir", 838), ("perto-esq", 80)):
    h = 540
    grande.crop((round(x * k), round(14 * k), round((x + h * 9 / 16) * k), round((14 + h) * k))).resize(T, Image.LANCZOS).save(f"{P}{nome}.png")


def noite(im, forca=1.0):
    """Escurece e esfria; as janelas acesas e a faixa do horizonte continuam quentes."""
    a = np.asarray(im, "float32") / 255
    luz = a.max(axis=2, keepdims=True)
    frio = np.array([0.50, 0.72, 1.12], "float32")
    quente = np.array([1.0, 0.86, 0.72], "float32")
    mistura = np.clip((luz - 0.55) / 0.4, 0, 1)
    return (a ** 1.75) * (frio * (1 - mistura) + quente * mistura) * 0.62 * forca


def coluna(a, centro, base):
    """Coluna de luz dourada no piso, na fração `centro` da largura e até a fração `base` da altura."""
    h, w = a.shape[:2]
    x = np.arange(w, dtype="float32") / w - centro
    y = np.arange(h, dtype="float32") / h
    feixe = 1.1 * np.exp(-(x / 0.035) ** 2) + 0.35 * np.exp(-(x / 0.16) ** 2)
    corte = 1 / (1 + np.exp((y - base) / 0.006))
    poca = 0.5 * np.exp(-(x[None, :] / 0.30) ** 2 - ((y[:, None] - base) / 0.035) ** 2)
    return a + (feixe[None, :] * corte[:, None] + poca)[..., None] * np.array([1.0, 0.70, 0.30], "float32")


def gravar(nome, a):
    Image.fromarray((np.clip(a, 0, 1) * 255).astype("uint8")).resize(T, Image.LANCZOS).save(f"{P}{nome}.png")


abrir = lambda n: Image.open(f"{P}{n}.png").convert("RGB")
# A coluna fica sempre no mesmo ponto do terraço: no meio da fila dos seis, atrás de todos
for nome, centro, base in (("centro", 0.5, 0.66), ("seis-esq", 1.0, 0.66), ("seis-dir", 0.0, 0.66), ("perto-esq", 0.97, 2), ("perto-dir", 0.03, 2)):
    gravar(f"noite-{nome}", coluna(noite(abrir(nome)), centro, base))
# Pouso e trios: os mesmos fundos, mais perto do chão. Com pouco piso, o modelo pôs uma pessoa em cima da mureta
for fonte, nome, x in (("centro", "pouso", 0.15), ("seis-esq", "trio-esq", 0.30), ("seis-dir", "trio-dir", 0.0)):
    c = abrir(f"noite-{fonte}")
    c.crop((round(x * T[0]), round(0.30 * T[1]), round((x + 0.7) * T[0]), T[1])).resize(T, Image.LANCZOS).save(f"{P}noite-{nome}.png")
# (x, y, largura) do recorte em fração da imagem; sem paredes, teto ou grade perto da cabeça
for nome, x, y, l in (("rua", 0.0, 0.05, 0.9), ("laje", 0.05, 0.0, 0.8), ("varanda", 0.18, 0.12, 0.6)):
    im = abrir(nome)
    c = im.crop((round(x * T[0]), round(y * T[1]), round((x + l) * T[0]), round((y + l) * T[1]))).resize(T, Image.LANCZOS)
    gravar(f"parede-{nome}", noite(c.filter(ImageFilter.GaussianBlur(14)), 0.8))
# Faíscas: pontos de três profundidades (fundo miúdo, meio, frente grande e desfocada) sobre um clarão da mesma cor
sorte = np.random.default_rng(7)
pontos = np.zeros((1280, 720), "float32")
for n, raio, brilho in ((1500, 1, 5), (420, 4, 60), (90, 16, 500), (26, 44, 2600)):
    c = np.zeros_like(pontos)
    np.add.at(c, (sorte.integers(0, 1280, n), sorte.integers(0, 720, n)), sorte.uniform(0.4, 1, n))
    fy, fx = np.fft.fftfreq(1280)[:, None], np.fft.rfftfreq(720)[None, :]
    pontos += np.fft.irfft2(np.fft.rfft2(c) * np.exp(-2 * (np.pi * raio) ** 2 * (fx ** 2 + fy ** 2)), c.shape) * brilho
for nome, cor in (("azul", (0.10, 0.42, 1.0)), ("verde", (0.14, 0.95, 0.38))):
    gravar(f"faiscas-{nome}", (1.9 * pontos[..., None] + 0.12) * np.array(cor, "float32") + np.clip(1.9 * pontos - 0.9, 0, 1)[..., None] * 0.6)
print("fundos:", tela.size, "largura de cada metade", larg)

# Terraco com a coluna ja apagada (plano S): o fundo limpo com a mesma luz de noite-centro, para a cor nao pular no corte
import numpy as np
from scipy import ndimage as nd
limpo, aceso = (np.asarray(abrir(n)).astype(float) / 255 for n in ("centro", "noite-centro"))
h, w = limpo.shape[:2]
a, b = round(0.36 * w), round(0.62 * w)
t = np.linspace(0, 1, b - a)[None, :, None]
aceso[:, a:b] = aceso[:, a - 60:a].mean(1)[:, None] * (1 - t) + aceso[:, b:b + 60].mean(1)[:, None] * t
baixa = lambda x: nd.gaussian_filter(x, (w / 30, w / 14, 0))
vazio = limpo * baixa(aceso) / (baixa(limpo) + 0.01)
Image.fromarray((np.clip(vazio, 0, 1) * 255).astype("uint8")).save(f"{P}noite-vazio.png")
