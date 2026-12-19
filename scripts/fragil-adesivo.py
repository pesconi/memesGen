# Apaga, quadro a quadro, o adesivo FRÁGIL da caixa no plano 1 já filmado (nas cenas seguintes ele não aparece). Só no PC, sem gasto.
#   python scripts/fragil-adesivo.py        lê cenas/fragil/clipes/p1.mp4 e grava clipes/p1-s.mp4 (fora do Git)
import subprocess, sys
import numpy as np
from PIL import Image, ImageFilter
import fragil_noel

ENTRA, SAI = 'cenas/fragil/clipes/p1.mp4', 'cenas/fragil/clipes/p1-s.mp4'
quadros = fragil_noel.quadros('clipes/p1.mp4')
H, W = quadros[0].shape[:2]
L = lambda v: Image.fromarray((v * 255).astype('uint8'))


def mascara(q, centro):
    """O adesivo é o que não é vermelho na face da caixa, perto de onde estava no quadro anterior."""
    x = q.astype(float)
    cx, cy = centro
    jx, jy = round(.085 * W), round(.048 * H)
    x0, x1, y0, y1 = int(cx - jx), int(cx + jx), int(cy - jy), int(cy + jy)
    c = x[y0:y1, x0:x1]
    claro = (c[..., 2] > 70) & (c[..., 0] - c[..., 2] < 95) & (c[..., 1] > .62 * c[..., 0])
    claro = np.asarray(L(claro).filter(ImageFilter.MedianFilter(5))) > 0
    m = np.zeros((H, W), bool)
    m[y0:y1, x0:x1] = claro
    ys, xs = np.nonzero(m)
    if len(xs) < 200: return None, centro
    # fecha os buracos das letras e abre uma folga em volta
    f = L(m).filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.MinFilter(21)).filter(ImageFilter.MaxFilter(13))
    return np.asarray(f) > 0, (np.median(xs), np.median(ys))


def preenche(q, m):
    """Cobre com o papel da própria face, logo abaixo do adesivo, seguindo a inclinação da caixa."""
    x, (ys, xs) = q.astype(float), np.nonzero(m)
    val, vet = np.linalg.eigh(np.cov(np.stack([xs, ys])))
    n = vet[:, 0] * (1 if vet[1, 0] > 0 else -1)  # o lado curto do adesivo, apontando para baixo
    alt = np.ptp(n[0] * xs + n[1] * ys) * 1.12
    dx, dy = round(n[0] * alt), round(n[1] * alt)
    y0, y1, x0, x1 = ys.min() - 14, ys.max() + 14, xs.min() - 14, xs.max() + 14
    c, p, k = x[y0:y1, x0:x1], x[y0 + dy:y1 + dy, x0 + dx:x1 + dx], m[y0:y1, x0:x1]
    verm = lambda v: (v[..., 0] > 1.9 * v[..., 1]) & (v[..., 0] > 90)
    larga = np.asarray(L(k).filter(ImageFilter.MaxFilter(15))) > 0
    anel = larga & ~k & verm(c) & verm(p)
    ganho = np.median(c[anel], 0) / np.median(p[anel], 0) if anel.sum() > 50 else 1
    f = np.asarray(L(k).filter(ImageFilter.GaussianBlur(2.5))).astype(float)[..., None] / 255
    x[y0:y1, x0:x1] = c * (1 - f) + p * ganho * f
    return x.clip(0, 255).astype('uint8')


if __name__ == '__main__':
    ini = int(sys.argv[1]) if len(sys.argv) > 1 else 8
    centro, sai, perdidos = (.537 * W, .512 * H), list(quadros), 0
    ordem = [*range(ini, min(len(quadros), ini + 28))]  # só o trecho usado no filme
    for i in ordem:
        m, centro = mascara(quadros[i], centro)
        if m is None: perdidos += 1
        else: sai[i] = preenche(quadros[i], m)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '24', '-i', '-', '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', SAI], stdin=subprocess.PIPE)
    for q in sai: p.stdin.write(q.tobytes())
    p.stdin.close()
    if p.wait(): raise SystemExit('falha ao gravar')
    print(f'{len(ordem)} quadros, {perdidos} sem adesivo achado')
