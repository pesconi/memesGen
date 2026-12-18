"""Cliente 1: mede, só no PC, se cada cabeça tem cabelo. Não grava nem mostra imagem.

Compara a faixa do topo da cabeça com a cor do próprio rosto: 'pele' alto = careca ou testa enorme.
Entrada: JSON {"nome": {"arquivo": ..., "rostos": [[x, y, w, h], ...]}} em pixels da imagem (caixas do detector).
Uso: python scripts/cabelo-cliente1.py entrada.json
"""
import json
import sys

import numpy as np
from PIL import Image


def medir(im, x, y, w, h):
    lab = np.asarray(im.convert("LAB"), "f4")
    face = lab[int(y + .45 * h):int(y + .75 * h), int(x + .25 * w):int(x + .75 * w)].reshape(-1, 3)
    cor = np.median(face, 0)
    topo = lab[max(0, int(y - .22 * h)):max(1, int(y + .02 * h)), int(x + .2 * w):int(x + .8 * w)].reshape(-1, 3)
    if not len(topo):
        return None
    d = topo - cor
    pele = (np.hypot(d[:, 1], d[:, 2]) < 14) & (np.abs(d[:, 0]) < 60)
    return round(float(pele.mean()), 2), round(float((topo[:, 0] < cor[0] - 45).mean()), 2)


if __name__ == "__main__":
    for nome, e in json.load(open(sys.argv[1], encoding="utf8")).items():
        im = Image.open(e["arquivo"]).convert("RGB")
        print(nome, " ".join(f"pele={r[0]} escuro={r[1]}" if (r := medir(im, *b)) else "cortado" for b in e["rostos"]))
