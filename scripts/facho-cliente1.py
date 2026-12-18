"""Cliente 1: troca um poste de luz na borda direita pelo facho dourado solto das outras cenas, no PC e sem custo.
Uso, da raiz: python scripts/facho-cliente1.py <entrada.png> <saida.png> <x do espelho> <centro do facho> <topo da mureta> <quadro de referencia.png> <x0> <x1>
Tudo a direita de "x do espelho" e refeito com o reflexo do que esta a esquerda; o perfil e a cor do facho vem da referencia (colunas x0 a x1, acima da mureta)."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ent, sai, e, c, m, ref, x0, x1 = sys.argv[1:]
e, c, m, x0, x1 = map(int, (e, c, m, x0, x1))
im = np.asarray(Image.open(ent).convert("RGB")).astype(float) / 255
h, w = im.shape[:2]
novo = im.copy()
for x in range(e, w):
    novo[:, x] = im[:, 2 * e - x]
mistura = np.clip((np.arange(w) - e + 12) / 24, 0, 1)[None, :, None]
novo = im * (1 - mistura) + novo * mistura
r = np.asarray(Image.open(ref).convert("RGB").resize((w, h), Image.LANCZOS)).astype(float) / 255
perfil = np.median(r[:int(h * .12), x0:x1], 0)                       # so o facho, sem predio nem gente
perfil = np.clip(nd.gaussian_filter1d(perfil - np.minimum(perfil[:8].mean(0), perfil[-8:].mean(0)), 4, axis=0), 0, 1)
luz = np.zeros((h, w, 3))
a = c - (x1 - x0) // 2
for i in range(x1 - x0):
    if 0 <= a + i < w:
        luz[:, a + i] = perfil[i]
y = np.arange(h)[:, None, None]
luz *= np.clip((m + 6 - y) / 12, 0, 1)                                # nasce atras da mureta
halo = np.exp(-((np.arange(w)[None, :, None] - c) / 150) ** 2) * np.exp(-np.maximum(y - m, 0) / 190) * np.array([.20, .13, .05])
f = 1 - (1 - novo) * (1 - luz) * (1 - halo * mistura)
f[:, :e - 170] = im[:, :e - 170]
Image.fromarray((np.clip(f, 0, 1) * 255).astype("uint8")).save(sai)
