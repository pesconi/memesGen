# "Frágil", plano 9: põe o Papai Noel atrás do cliente, desfocado, com a tampa na mão. Só PC, sem custo.
# O cliente não é tocado: o recorte dele é marcado à mão em 8 quadros, interpolado e ajustado à borda de cada quadro.
# O Papai Noel e a tampa saem da imagem aprovada do plano 10, na mesma pose: braço direito dele erguido, à esquerda da tela.
#   python scripts/fragil_noel.py            grava cenas/fragil/clipes/p9-n.mp4
import math, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

B, W, H, FPS = 'cenas/fragil/', 1080, 1920, 24
N = 73
# Contorno do cliente, da manga esquerda à direita, numa grade de 1,8 px com origem em (60, 220)
CHAVES = {
    0: [(0,308),(48,312),(62,268),(80,232),(86,204),(130,182),(185,160),(178,118),(170,75),(188,42),(235,27),(280,45),(293,85),(290,130),(293,140),(350,165),(410,195),(420,245),(465,290),(500,335)],
    8: [(0,285),(45,312),(72,268),(80,235),(88,200),(135,180),(190,150),(180,118),(173,75),(190,38),(235,25),(275,42),(290,85),(290,125),(297,142),(355,170),(408,200),(422,245),(465,288),(500,330)],
    16: [(0,318),(50,312),(78,268),(85,225),(92,200),(130,185),(190,155),(182,115),(180,75),(192,42),(235,25),(275,40),(290,80),(285,125),(290,142),(350,172),(405,195),(415,240),(462,285),(500,325)],
    24: [(0,285),(62,300),(85,262),(88,230),(100,207),(140,182),(195,157),(183,115),(183,70),(200,40),(235,25),(268,38),(288,75),(283,115),(288,145),(340,165),(400,195),(412,240),(455,285),(500,325)],
    40: [(0,310),(45,292),(80,270),(88,235),(100,210),(140,185),(195,160),(190,125),(192,70),(205,47),(240,38),(275,50),(290,85),(285,130),(290,145),(350,175),(400,205),(415,245),(460,290),(500,335)],
    52: [(0,320),(50,305),(75,275),(85,235),(95,212),(140,188),(195,158),(180,115),(180,70),(195,38),(235,20),(275,35),(290,75),(288,120),(295,145),(350,170),(400,200),(415,245),(460,295),(500,330)],
    60: [(0,295),(50,302),(75,268),(85,232),(95,208),(140,185),(195,155),(182,110),(178,70),(195,35),(235,18),(270,30),(290,70),(287,115),(292,142),(350,168),(405,198),(418,240),(462,285),(500,325)],
    72: [(0,325),(40,315),(70,275),(82,240),(90,212),(140,188),(195,158),(178,110),(175,75),(192,48),(235,35),(275,45),(290,80),(288,120),(297,145),(350,170),(410,205),(422,245),(465,290),(500,330)],
}
NOEL = [(394,1180),(406,1146),(440,1140),(589,1137),(551,1188),(508,1223),(525,1291),(503,1368),(645,1373),(766,1360),(783,1274),(851,1248),(963,1223),(1066,1266),(1189,1360),(1237,1346),(1285,1394),(1254,1444),(1194,1428),(1110,1420),(1228,1463),(1223,1523),(1194,1591),(1130,1600),(1168,1680),(1290,1760),(1330,1900),(1330,2010),(560,2010),(520,1700),(534,1600),(414,1549),(298,1488),(286,1394),(263,1334),(286,1240),(329,1197)]
TAMPA = [(148,700),(170,535),(1300,465),(1335,612),(1175,1105),(375,1148)]
ESCALA, ROSTO, LUGAR = .58, (885, 1440), (335, 470)  # o rosto dele aparece por cima do ombro do cliente, à esquerda da tela


def quadros(arq):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', B + arq, '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, 'uint8').reshape(-1, H, W, 3)


def suaviza(v, eixo, n):
    k = np.hanning(n + 2)[1:-1]; k /= k.sum()
    p = [(0, 0)] * v.ndim; p[eixo] = (n // 2, n // 2)
    return np.apply_along_axis(lambda x: np.convolve(x, k, 'valid'), eixo, np.pad(v, p, 'edge'))


def contornos(video):
    """Contorno denso por quadro: interpola as marcas e encosta cada ponto na borda mais forte a até 12 px."""
    ks = sorted(CHAVES)
    pts = np.array([CHAVES[k] for k in ks], float) * 1.8 + (60, 220)
    u = np.linspace(0, pts.shape[1] - 1, 260)
    base = np.empty((N, 260, 2))
    for f in range(N):
        p = np.array([[np.interp(f, ks, pts[:, i, c]) for c in (0, 1)] for i in range(pts.shape[1])])
        base[f] = np.stack([np.interp(u, range(len(p)), p[:, c]) for c in (0, 1)], -1)
    base = suaviza(base, 1, 9)
    tg = np.gradient(base, axis=1); nm = np.stack([tg[..., 1], -tg[..., 0]], -1); nm /= np.linalg.norm(nm, axis=-1, keepdims=True) + 1e-6
    r = np.arange(-14, 15); des = np.zeros((N, 260))
    forca = np.empty((N, 260, len(r) - 4))
    for f in range(N):
        im = np.asarray(Image.fromarray(video[f]).filter(ImageFilter.GaussianBlur(2))).astype(float)
        q = base[f][:, None] + nm[f][:, None] * r[None, :, None]
        c = im[np.clip(q[..., 1], 0, H - 1).astype(int), np.clip(q[..., 0], 0, W - 1).astype(int)]
        forca[f] = np.abs(c[:, 4:] - c[:, :-4]).sum(-1)
    forca = suaviza(suaviza(forca, 1, 9), 0, 3)
    meio = r[2:-2]
    peso = np.exp(forca / (forca.max(-1, keepdims=True) + 12) * 5) * np.exp(-(meio / 11.0) ** 2)
    des = (peso * meio).sum(-1) / peso.sum(-1)
    des = suaviza(suaviza(des, 1, 11), 0, 3)
    return base + nm * des[..., None]


def mascara_cliente(c):
    m = Image.new('L', (W, H))
    p = [tuple(x) for x in c]
    ImageDraw.Draw(m).polygon([(0, p[0][1])] + p + [(W, p[-1][1] + 40), (W, H), (0, H)], fill=255)
    return m.filter(ImageFilter.GaussianBlur(1.6))


_q10 = None
def pecas():
    global _q10
    if _q10: return _q10
    q = Image.open(B + 'ref/q10.jpg').convert('RGB')
    def corta(pts, r):
        m = Image.new('L', q.size); ImageDraw.Draw(m).polygon(pts, fill=255)
        p = q.convert('RGBA'); p.putalpha(m.filter(ImageFilter.GaussianBlur(r))); return p
    _q10 = corta(NOEL, 2), corta(TAMPA, 2)
    return _q10


def onda(a, t):
    """Vento no gorro, no cabelo e na manga: deslocamento pequeno que cresce para as pontas."""
    h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w]
    ponta = np.clip((x - LUGAR[0] - 60) / 220, 0, 1) ** 1.3
    dy = 13 * ponta * np.sin(t * 17 - x / 45) + 2.5 * np.sin(t * 41)
    dx = 5 * ponta * np.sin(t * 23 - y / 40) + 1.5 * np.sin(t * 33 + 1)
    return a[np.clip(y + dy, 0, h - 1).round().astype(int), np.clip(x + dx, 0, w - 1).round().astype(int)]


def atras(t, giro=62, luz=1.0, desfoque=5.5, com_tampa=True):
    """Camada transparente de 1080 x 1920 com ele e a tampa. `giro`: 0 = tampa deitada sobre o cliente; 62 = de lado, na mão dele."""
    noel, tampa = pecas()
    e = ESCALA
    def leva(p, g=0, pivo=ROSTO, lugar=LUGAR, k=e):
        r = math.radians(g); c, s = math.cos(r), math.sin(r); x, y = lugar
        return p.transform((W, H), Image.AFFINE, (c / k, -s / k, pivo[0] - (c * x - s * y) / k, s / k, c / k, pivo[1] - (s * x + c * y) / k), Image.BICUBIC)
    mao = (LUGAR[0] + (490 - ROSTO[0]) * e, LUGAR[1] + (1146 - ROSTO[1]) * e)
    tela = Image.new('RGBA', (W, H))
    if com_tampa: tela.alpha_composite(leva(tampa, giro + 2 * math.sin(t * 15), (490, 1150), mao, .70))
    tela.alpha_composite(leva(noel, 0, ROSTO, LUGAR))
    a = np.asarray(tela).astype(float)
    a[..., :3] *= a[..., 3:] / 255  # desfoca com a cor já multiplicada, para não criar borda escura
    a = onda(a, t).clip(0, 255).astype('uint8')
    m = np.stack([np.asarray(Image.fromarray(a[..., i]).filter(ImageFilter.GaussianBlur(desfoque))) for i in range(4)], -1).astype(float)
    m[..., :3] = np.clip(m[..., :3] * luz, 0, 255)
    return m


def compoe(fundo, camada, masc):
    """Cliente por cima da camada, camada por cima do fundo."""
    f, k = fundo.astype(float), np.asarray(masc).astype(float)[..., None] / 255
    com = camada[..., :3] + f * (1 - camada[..., 3:] / 255)
    return (f * k + com * (1 - k)).clip(0, 255).astype('uint8')


def fase(t, a, b): x = min(1, max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x)
def giro9(t): return 62 - 34 * fase(t, 2.55, 3.04)  # no fim, a tampa começa a vir por cima do cliente: é dela a sombra


def ganhos(v):
    """A lâmpada que passa à esquerda também clareia o Papai Noel."""
    b = suaviza(v[:, 250:700, 0:330].astype(float).mean((1, 2, 3)), 0, 5)
    return .80 + .45 * (b - b.min()) / np.ptp(b)


def plano9():
    v = quadros('clipes/p9-l.mp4')[:N]
    c, g = contornos(v), ganhos(v)
    # no fim, um poste do fundo passa rente à luva e parece uma lanterna na mão dele: apaga-se só o brilho
    m = Image.new('L', (W, H)); ImageDraw.Draw(m).ellipse((30, 215, 330, 470), fill=255)
    m = np.asarray(m.filter(ImageFilter.GaussianBlur(35)))[..., None] / 255
    v = v.copy()
    for i in range(54, N):
        x = v[i].astype(float); f = m * min(1, (i - 53) / 8)
        v[i] = x * (1 - f) + np.minimum(x, np.array([34, 36, 44]) + .06 * x) * f
    return [compoe(v[i], atras(i / FPS, giro9(i / FPS), g[i]), mascara_cliente(c[i])) for i in range(N)]


if __name__ == '__main__':
    s = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '12', '-preset', 'slow', '-pix_fmt', 'yuv420p', B + 'clipes/p9-n.mp4'], stdin=subprocess.PIPE)
    for im in plano9(): s.stdin.write(im.tobytes())
    s.stdin.close()
    if s.wait(): raise SystemExit('falha ao gravar o p9-n')
    print(B + 'clipes/p9-n.mp4')
