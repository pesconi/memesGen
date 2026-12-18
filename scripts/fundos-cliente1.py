"""Cliente 1: fundos verticais do terraço, só no PC. O modelo põe as pessoas onde o fundo permite:
com a mureta no pé do quadro e sem chão, ele as pôs atrás dela (storyboard reprovado em 2026-12-18).

  inteiro (centro, seis-esq, seis-dir): chão em metade do quadro, mureta atrás das pernas
  perto (perto-dir, perto-esq):         só céu e cidade, sem mureta nem chão para cortar o corpo

Uso: python scripts/fundos-cliente1.py [terraço com chão]   (padrão terraco-chao.png, 1232x720 ou múltiplo)
"""
import sys

import numpy as np
from PIL import Image

P = "cenas/cliente1/cenario/"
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
    tela.crop((x, 0, x + larg, alt)).resize((1440, 2560), Image.LANCZOS).save(f"{P}{nome}.png")
for nome, x in (("perto-dir", 838), ("perto-esq", 80)):
    h = 540
    grande.crop((round(x * k), round(14 * k), round((x + h * 9 / 16) * k), round((14 + h) * k))).resize((1440, 2560), Image.LANCZOS).save(f"{P}{nome}.png")
print("fundos:", tela.size, "largura de cada metade", larg)
