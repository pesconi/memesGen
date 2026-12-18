# Prévia animada do "Frágil" inteiro, só no PC e sem gasto: os cinco trechos filmados mais esboços com recortes de imagens que já existem.
#   python scripts/fragil-previa.py          grava cenas/fragil/para-ver/previa-filme.mp4 (fora do Git)
#   python scripts/fragil-previa.py 7 13     refaz só esses planos e monta de novo
# Tempos e ordem vêm de projetos/natal/fragil.json. Esboço mostra pose, lugar e tempo, não a atuação.
import json, math, os, random, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import fragil_noel

B, W, H, FPS = 'cenas/fragil/', 1080, 1920, 24
TMP = B + 'para-ver/tmp-previa/'
CLIPES = {'1': ('p1', .35), '2': ('p2-l', .2), '4': ('p4', .9), '9': ('p9-n', .04), '10': ('p10', 1.5)}  # arquivo, início
LEGENDA = {'6': 'Frágil. Ronca.', '7': 'Chega atrasado.', '12': 'Dona Lúcia?', '13': 'Entrega.', '17': 'Assina aqui. Sem devolução.'}
PLANOS = json.load(open('projetos/natal/fragil.json', encoding='utf8'))['planos']


# ---------- ferramentas ----------
def ff(*a): subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)
def abre(n): return Image.open(B + n).convert('RGB')
def fase(t, a, b): x = min(1, max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x)
def claro(im, k): return im.point(lambda v: int(v * k))
def borra(im, r): return im.filter(ImageFilter.GaussianBlur(r))
def fonte(n, t): return ImageFont.truetype(f'C:/Windows/Fonts/{n}.ttf', t)
def treme(t, f=1): return f * 5 * math.sin(t * 47), f * 6 * math.sin(t * 61 + 1)


def recorta(im, x0, y0, x1, y1, tam=None):
    im = im.crop((round(x0 * im.width), round(y0 * im.height), round(x1 * im.width), round(y1 * im.height)))
    return im.resize(tam, Image.LANCZOS) if tam else im


def mascara(im, pts, r=6):
    m = Image.new('L', im.size)
    ImageDraw.Draw(m).polygon([(x * im.width, y * im.height) for x, y in pts], fill=255)
    return borra(m, r)


def com_alfa(im, m): r = im.convert('RGBA'); r.putalpha(m); return r


def peca(im, pts, r=3):
    """Recorta um polígono (frações da imagem) com transparência."""
    p = com_alfa(im, mascara(im, pts, r)); return p.crop(p.getbbox())


def poe(tela, p, cx, cy, larg=None, giro=0, luz=1.0):
    """Cola a peça com o centro em (cx, cy), na largura pedida."""
    if larg: p = p.resize((max(1, round(larg)), max(1, round(p.height * larg / p.width))), Image.LANCZOS)
    if giro: p = p.rotate(giro, expand=True, resample=Image.BICUBIC)
    if luz != 1: p = com_alfa(claro(p.convert('RGB'), luz), p.getchannel('A'))
    tela.paste(p, (round(cx - p.width / 2), round(cy - p.height / 2)), p)


def camera(im, zoom=1, cx=.5, cy=.5, dx=0, dy=0):
    w, h = im.width / zoom, im.height / zoom
    x = min(max(cx * im.width - w / 2, 0), im.width - w) + dx
    y = min(max(cy * im.height - h / 2, 0), im.height - h) + dy
    return im.transform((W, H), Image.EXTENT, (x, y, x + w, y + h), Image.BICUBIC)


def tapa(im, m, desce=0):
    """Tira uma pessoa do fundo: cada linha do buraco repete, espelhada, a vizinhança."""
    a, b = np.asarray(im).copy(), np.asarray(m) > 20
    for y in range(a.shape[0]):
        xs = np.flatnonzero(b[y])
        if not len(xs): continue
        e, d = xs[0], xs[-1]
        for x in range(e, d + 1):
            esq = (x < (e + d) / 2 and e > 40) or d > a.shape[1] - 40
            a[y, x] = a[y, min(max(2 * e - x - 1 if esq else 2 * d - x + 1, 0), a.shape[1] - 1)]
    if desce:  # perto do chão a vizinhança é coberta por roupa e caixa: repete o que está acima
        ys = np.arange(desce, min(2 * desce, a.shape[0]))
        a[ys] = np.where(b[ys][..., None], a[2 * desce - ys - 1], a[ys])
        ys = np.arange(1060, 1235)
        a[ys] = np.where(b[ys][..., None], np.array([74, 50, 32]) * np.linspace(1, .5, len(ys))[:, None, None], a[ys]).astype('uint8')  # papelão por dentro
    r = Image.fromarray(a)
    r.paste(borra(r, 9), (0, 0), borra(m, 8))
    return r


def amarelo(im):
    a = np.asarray(im).astype(int)
    k = (a[..., 1] > 75) & (a[..., 0] - a[..., 2] > 60) & (a[..., 1] > .52 * a[..., 0])
    return borra(Image.fromarray((k * 255).astype('uint8')).filter(ImageFilter.MedianFilter(7)), 1.5)


def papeis(tela, t, n=45, semente=3, escala=1.0):
    r, d = random.Random(semente), ImageDraw.Draw(tela)
    for _ in range(n):
        x, y, v, s, g = r.random() * W, r.random() * H, 250 + r.random() * 300, (10 + r.random() * 26) * escala, r.random() * 6
        c = r.choice([(226, 170, 60), (250, 212, 120), (170, 118, 36)])
        y = (y + v * t) % (H + 80) - 40
        x += 25 * math.sin(t * 4 + g)
        a = g + t * 5
        d.polygon([(x + s * math.cos(a + k) * (1 if i % 2 else .7), y + s * math.sin(a + k) * .8) for i, k in enumerate((0, 1.3, 3.14, 4.44))], fill=c)


def escala(pts): return [(x / 450, y / 800) for x, y in pts]


# ---------- peças, marcadas à mão numa grade de 450 x 800 ----------
P9 = escala([(160,170),(156,140),(175,116),(200,110),(230,116),(247,140),(248,185),(242,213),(290,228),(325,262),(345,300),(390,330),(410,370),(434,405),(432,440),(405,449),(385,440),(378,428),(356,428),(352,482),(310,492),(300,512),(140,512),(142,470),(100,440),(62,430),(42,452),(3,457),(8,410),(38,372),(0,354),(0,324),(45,320),(60,285),(90,245),(130,210),(163,208)])
NOEL = escala([(245,92),(205,108),(170,140),(168,165),(172,190),(160,230),(120,250),(113,290),(115,310),(85,360),(60,430),(45,490),(48,555),(90,570),(100,610),(110,640),(130,655),(125,700),(130,800),(345,800),(345,700),(365,600),(395,580),(420,555),(422,490),(400,470),(395,400),(375,320),(352,290),(350,250),(345,240),(340,225),(325,190),(310,140),(275,100)])
NOEL4 = [(.52,.148),(.63,.155),(.72,.195),(.84,.245),(.84,.275),(.77,.285),(.80,.31),(.93,.39),(.975,.45),(.975,.50),(.86,.52),(.86,1),(.17,1),(.17,.54),(.28,.50),(.29,.47),(.33,.40),(.44,.335),(.43,.29),(.36,.265),(.37,.235),(.46,.20)]
TRICICLO = [(.52,.205),(.62,.215),(.69,.29),(.66,.34),(.73,.375),(.76,.41),(.86,.395),(1,.405),(1,.60),(.80,.62),(.79,.70),(.72,.735),(.30,.735),(.20,.725),(.20,.56),(.28,.545),(.28,.44),(.35,.41),(.37,.36),(.42,.28)]
CAIXA = [(.178,.545),(.36,.532),(.36,.50),(.67,.50),(.70,.532),(.84,.54),(.85,.605),(.825,.615),(.82,.85),(.63,.868),(.20,.858),(.20,.615),(.178,.61)]
LUVA = [(.02,.64),(.05,.60),(.18,.585),(.27,.61),(.28,.635),(.33,.67),(.40,.705),(.37,.72),(.33,.715),(.30,.745),(.11,.74),(.10,.675),(.03,.665)]
LUVA14 = [(0,.24),(.05,.15),(.30,.12),(.45,.18),(.47,.24),(.55,.30),(.66,.38),(.62,.42),(.55,.41),(.50,.48),(.17,.47),(.15,.33),(0,.31)]
_v = fragil_noel.quadros('clipes/p9-l.mp4')
i9, f9, LUZ = Image.fromarray(_v[0]), Image.fromarray(_v[72]), fragil_noel.ganhos(_v[:73])[[0, 72]]  # sem o Papai Noel, para recortar o cliente
del _v
I9, F9 = abre('ref/q9i.jpg'), abre('ref/q9b.jpg')  # com ele atrás: os quadros de verdade do filme
q2, q4, q4n, n2, q16, perfil = (abre(x) for x in ('ref/q2.jpg', 'ref/q4.jpg', 'q4n-1.png', 'noel-2.png', 'ref/q16.jpg', 'perfil-1.png'))
noel, caixa, luva, tri = peca(n2, NOEL, 2), peca(q4, CAIXA, 2), peca(q2, LUVA, 3), peca(q4n, TRICICLO, 2)


def fita_verde(c):
    a, m = np.asarray(c).copy(), np.asarray(amarelo(c.convert('RGB')))[..., None] / 255
    v = a[..., :3].mean(-1, keepdims=True) * np.array([.25, .85, .5])
    a[..., :3] = a[..., :3] * (1 - m) + v * m
    return Image.fromarray(a)


def faz_chita():
    """Forro florido, da folha de personagem antiga, repetido em espelho."""
    c = recorta(abre('gesto-1.png'), .148, .518, .210, .600)
    r = Image.new('RGB', (c.width * 4, c.height * 4))
    for i in range(4):
        for j in range(4):
            q = c.transpose(Image.FLIP_LEFT_RIGHT) if i % 2 else c
            r.paste(q.transpose(Image.FLIP_TOP_BOTTOM) if j % 2 else q, (i * c.width, j * c.height))
    return r


caixa2, chita = fita_verde(caixa), faz_chita()
laco = recorta(q2, .22, .70, .90, .84)
laco = com_alfa(laco, amarelo(laco))
h0, h72 = com_alfa(i9, mascara(i9, P9, 2)), com_alfa(f9, mascara(f9, P9, 2))
vazio0 = tapa(i9, mascara(i9, P9, 1).filter(ImageFilter.MaxFilter(15)), 560)
vazio72 = tapa(f9, mascara(f9, P9, 1).filter(ImageFilter.MaxFilter(31)), 560)
FRENTE = mascara(i9, [(0, .6375), (1, .621), (1, 1), (0, 1)], 1)  # parede vermelha, na frente do cliente
CASA = (255, 232, 180)


def faz_rua():
    """Rua da entrega: a mesma cidade da descida, desfocada, com calçada molhada."""
    t = Image.new('RGB', (W, H))
    t.paste(claro(borra(vazio72.crop((0, 0, W, 1060)).resize((W, 1300)), 9), .75), (0, 0))
    chao = claro(recorta(q4n, 0, .72, .30, .98, (W, 760)), .8)
    t.paste(chao, (0, 1180), mascara(chao, [(0, .06), (1, .06), (1, 1), (0, 1)], 30))
    return t


def etiqueta(texto=True):
    e = Image.new('RGBA', (430, 620))
    d = ImageDraw.Draw(e)
    d.polygon([(110, 60), (320, 60), (415, 170), (415, 600), (15, 600), (15, 170)], fill=(176, 130, 82), outline=(110, 76, 42))
    d.ellipse((192, 90, 238, 136), fill=(60, 40, 26))
    for i, s in enumerate(('FRÁGIL', 'RONCA', 'CHEGA', 'ATRASADO') if texto else ()):
        d.text((215, 225 + i * 92), s, font=fonte('courbd', 74 if i < 3 else 66), fill=(58, 34, 22), anchor='mm')
    return e


def faz_tampa(larg=1180):
    r = Image.new('RGBA', (larg, 520))
    r.paste(i9.crop((0, 1250, W, 1480)).resize((larg, 225)), (0, 295))
    d = ImageDraw.Draw(r)
    d.rectangle((0, 500, larg, 520), fill=(96, 14, 12))
    poe(r, laco, larg / 2 - 10, 215, 640)
    d.line((larg * .70, 300, larg * .76, 335), fill=(200, 150, 40), width=6)
    poe(r, etiqueta(False), larg * .76, 415, 120)
    return r


antebraco = peca(i9, escala([(0,340),(60,335),(110,352),(92,395),(66,432),(42,452),(3,457)]), 3).transpose(Image.ROTATE_180)  # a mão do cliente, virada para cima
def com_noel(fundo, t, luz, giro, com_tampa=True):
    a = fragil_noel.atras(t, giro, luz, com_tampa=com_tampa); return Image.fromarray(fragil_noel.compoe(np.asarray(fundo), a, Image.new('L', (W, H))))
RUA, TAG, TAMPA = faz_rua(), etiqueta(), faz_tampa()


def pelo(d, x0, y0, x1, y1, n, semente):
    r = random.Random(semente)
    for _ in range(n):
        x, y, s, v = x0 + r.random() * (x1 - x0), y0 + r.random() * (y1 - y0), 20 + r.random() * 26, 185 + int(r.random() * 60)
        d.ellipse((x - s, y - s, x + s, y + s), fill=(v, v - 8, v - 23, 255))


# ---------- esboços: cada um recebe o segundo do plano ----------
def p3(t):
    x = fase(t, .4, .75)
    im = camera(FIM2, 1 + .06 * fase(t, 0, .4) + .12 * x, .5, .45, dx=20 * fase(t, .05, .4) + 60 * x)
    if x: im = borra(im.transform((W, H), Image.AFFINE, (1, .12 * x, -90 * x, 0, 1, 0), Image.BICUBIC), 5 * x)
    c = chita.resize((1900, 2600)).transform((1500, H), Image.AFFINE, (1, .10 * math.sin(t * 14), 200, .06 * math.cos(t * 11), 1, 250), Image.BICUBIC)
    c = c.filter(ImageFilter.BoxBlur(10 * (1 - x) + 1))
    m = Image.new('L', c.size)
    ImageDraw.Draw(m).polygon([(300 * (1 - x), 0), (1500, 0), (1500, H), (90 * (1 - x), H), (0, 1100)], fill=255)
    im.paste(c, (round(W + 40 - x * (W + 120)), 0), borra(m, 10))
    return im


def p5(t):
    im = Image.new('RGB', (W, H))
    im.paste(vazio0.crop((0, 0, W, 900)).resize((W, 1180)), (0, 0))
    chao = recorta(q4n, 0, .72, .30, .98, (W, 1000))
    im.paste(chao, (0, 1000), mascara(chao, [(0, .05), (1, .05), (1, 1), (0, 1)], 40))
    x, (a, b) = fase(t, 0, 1), treme(t, 1.2)
    poe(im, tri, 560 + a, 830 + 330 * x + b, 520 + 330 * x, 5 - 8 * x)
    return im


def p6(t):
    f, (a, b) = borra(vazio0.resize((1440, 2560)), 7), treme(t)
    salto = 30 * math.sin((t - 1.12) * 8.5) if 1.12 < t < 1.49 else 0
    base = Image.new('RGB', f.size)
    base.paste(f, (round(-60 * t), -300))
    base.paste(q4, (0, 0), mascara(q4, NOEL4, 3))
    if salto:
        faixa = q4.crop((0, 1270, 1440, 1620))
        base.paste(faixa, (0, round(1270 - salto)), mascara(faixa, [(.17, .1), (.86, .1), (.86, 1), (.17, 1)], 4))
    im, g = camera(base, 1.62 + .05 * t, .56, .38, dx=a, dy=b), 7 * math.sin(t * 6) + (14 * math.sin(t * 25) if salto else 0)
    poe(im, TAG, 830 + g, 1520 - salto * 2, 390, -8 + g)
    return im


def p7(t):
    rec = fase(t, 1.0, 2.2)
    if t >= 1.95: return camera(I9, 1 + .75 * (1 - rec), .5, .5 + .085 * (1 - rec))  # chega ao primeiro quadro real do 9
    sobe, x = fase(t, 1.05, 1.85), fase(t, 1.0, 1.55)
    pega = fase(t, 1.5, 1.8)  # a tampa sai das mãos do cliente para a do Papai Noel, atrás dele
    im = com_noel(vazio0, t, LUZ[0], 20 + 42 * pega, t > 1.5)
    if sobe < .6:
        d = Image.new('L', (W, H))
        ImageDraw.Draw(d).rectangle((0, 1060 - 500 * x, W, 1240), fill=round(215 * (1 - sobe / .6)))
        im.paste((6, 5, 8), (0, 0), borra(d, 18))
    ty, baixa = 925 + 5 * math.sin(t * 30) - 1000 * x, 900 * fase(t, 1.5, 1.7)
    if t < 1.7:  # é ele quem empurra: as duas mãos por baixo da tampa
        poe(im, antebraco.transpose(Image.FLIP_LEFT_RIGHT), 285, ty + 250 + baixa, 250, -6)
        poe(im, antebraco, 800, ty + 235 + baixa, 250, 6)
    im.paste(h0, (0, round(690 * (1 - sobe))), h0)
    im.paste(i9, (0, 0), FRENTE)
    if t <= 1.5: poe(im, TAMPA, 540, ty - 120, None, 2.5 + 3 * x)
    a, b = treme(t, 1 - rec)
    return camera(im, 1 + .75 * (1 - rec), .5, .5 + .085 * (1 - rec), dx=a, dy=b)


def sombra(im, k):
    if k <= 0: return im
    g = np.clip(1.6 * min(k, 1) - np.linspace(0, 1, H), 0, 1)[:, None, None]
    return Image.fromarray((np.asarray(im) * (1 - .4 * min(k, 1) * g)).astype('uint8'))


def p9b(t):
    x = fase(t, .45, 1.4)
    im = F9.copy() if t <= .4 else com_noel(vazio72, 3.04 + t, LUZ[1], 28 - 28 * fase(t, .3, .9))  # começa no último quadro real do 9
    if t > .4:
        im.paste(h72, (0, round(760 * fase(t, .4, 1.15))), h72)
        im.paste(f9, (0, 0), FRENTE)
    alto, par = Image.new('RGB', (W, H + 1200)), f9.crop((0, 1230, W, 1900))
    alto.paste(im, (0, 0))
    alto.paste(par.transpose(Image.FLIP_TOP_BOTTOM), (0, 1900))
    alto.paste(par, (0, 2560))
    alto.paste(sombra(alto.crop((0, 0, W, H)), 1), (0, 0))
    alto.paste(claro(alto.crop((0, H, W, H + 1200)), 1 - .4 * .6), (0, H))
    (a, b), z = treme(t, min(1, t * 4)), 1 + .2 * x
    x0, y0 = W / 2 - W / z / 2 + a * x, 1250 * x + b * x
    return alto.transform((W, H), Image.EXTENT, (x0, y0, x0 + W / z, y0 + H / z), Image.BICUBIC)


def p11(t):
    f = Image.new('RGB', (W, H), (8, 10, 18))
    f.paste(claro(RUA.crop((0, 500, W, 1300)), .6), (0, 0))
    chao = recorta(q4n, 0, .72, .30, .98, (W, 1150))
    f.paste(chao, (0, 770), mascara(chao, [(0, .05), (1, .05), (1, 1), (0, 1)], 25))
    d, x, r, cx, cy = ImageDraw.Draw(f), fase(t, 0, .35), 560, 1010, 700  # roda da frente
    d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(22, 26, 26), width=46)
    d.ellipse((cx - r + 46, cy - r + 46, cx + r - 46, cy + r - 46), outline=(38, 84, 66), width=16)
    for k in range(14):
        a = k * math.pi / 7 + x * 1.4
        d.line((cx, cy, cx + (r - 60) * math.cos(a), cy + (r - 60) * math.sin(a)), fill=(96, 106, 104), width=4)
    b = Image.new('RGBA', (900, 1300))
    e = ImageDraw.Draw(b)
    e.polygon([(330, 0), (640, 0), (640, 330), (330, 330)], fill=(112, 14, 22, 255))
    e.polygon([(330, 420), (640, 420), (650, 900), (640, 1130), (90, 1130), (70, 1040), (180, 940), (320, 860)], fill=(20, 19, 20, 255))
    e.polygon([(80, 1130), (645, 1130), (645, 1185), (440, 1185), (430, 1160), (90, 1170)], fill=(8, 8, 9, 255))
    e.line((345, 440, 335, 850, 190, 960), fill=(112, 106, 100, 255), width=16, joint='curve')
    pelo(e, 300, 290, 670, 430, 260, 1)
    poe(f, borra(b, 1.5), 330 + 170 * x, 860, 780, 5 - 5 * x)
    d, z, q = ImageDraw.Draw(f), random.Random(1), t + .06
    for _ in range(130):
        a, v, s = math.pi * (1 + z.random() * .6), 250 + z.random() * 900, 2 + z.random() * 8
        px, py = 240 + 150 * x + v * q * math.cos(a), 1330 + v * q * math.sin(a) + 900 * q * q
        d.ellipse((px - s, py - s, px + s, py + s), fill=(176, 198, 222))
    return f


def bola(d, x, y, r, de, ate, n=50):
    for k in range(n):
        c = 1 - k / n
        d.ellipse((x - r * c, y - r * c, x + r * c, y + r * c), fill=tuple(int(b + (a - b) * c) for a, b in zip(de, ate)))


def p12(t):
    f = claro(borra(recorta(perfil, .17, .34, .30, .47, (W, H)), 5), .62)
    d, ap, x = ImageDraw.Draw(f), fase(t, .45, .55) * (1 - fase(t, .85, .98)), fase(t, .05, .45)
    bola(d, 560, 760, 150, (120, 84, 30), (230, 168, 70))
    bola(d, 560, 760, 58 - 6 * ap, (170, 128, 58), (250, 218, 118))
    m = Image.new('RGBA', (900, 620))
    e = ImageDraw.Draw(m)
    e.line((60, 190, 400, 250), fill=(24, 23, 24, 255), width=92)
    e.ellipse((14, 144, 106, 236), fill=(24, 23, 24, 255))
    e.line((70, 160, 380, 214), fill=(120, 112, 100, 255), width=10)
    for k in range(3): e.rounded_rectangle((330 - 12 * k, 250 + 84 * k, 560, 340 + 84 * k), 42, fill=(22 + 4 * k, 21 + 4 * k, 22 + 4 * k, 255), outline=(62, 58, 54, 255), width=3)
    e.rounded_rectangle((400, 190, 640, 520), 70, fill=(24, 23, 24, 255))
    pelo(e, 610, 130, 900, 570, 420, 2)
    poe(f, borra(m.transpose(Image.FLIP_LEFT_RIGHT), 1.5), 140 - 330 * (1 - x) + 14 * ap, 870, 980)  # pela esquerda: de dentro da casa, ele está à direita
    poe(f, caixa, 1010, 2060, 1150)
    return f


def p13(t):
    f = RUA.copy()
    r = recorta(q4n, .70, .39, 1, .68)
    poe(f, borra(com_alfa(r, mascara(r, [(.08, .06), (1, .04), (1, .9), (.1, .95)], 8)), 3), 215, 830, 400, 0, .8)
    poe(f, noel, 735, 1120, 720)
    c = chita.resize((260, 560))
    poe(f, com_alfa(c, mascara(c, [(.1, 0), (.75, .1), (1, .95), (.2, 1)], 4)), 985, 1380, 105, 8, .8)
    poe(f, PRANCHETA, 1010, 1130, 170, 78)
    poe(f, caixa, 400, 1500, 700)
    ImageDraw.Draw(f).rectangle((0, 1830, W, H), fill=(52, 33, 20))
    f, w = camera(f, 1 + .05 * t, .55, .55), round(540 * (1 - fase(t, .05, .42)))
    if w > 2:
        k, d = claro(recorta(perfil, .16, .24, .30, .52, (w, H)), .75), ImageDraw.Draw(f)
        f.paste(k, (0, 0))
        f.paste(k.transpose(Image.FLIP_LEFT_RIGHT), (W - w, 0))
        for px in (w, W - w): d.line((px, 0, px, H), fill=(200, 150, 80), width=5)
    return f


base14 = recorta(q2, 0, .52, .62, 1.0).resize((1390, 1920), Image.LANCZOS)
sem14 = tapa(base14.transpose(Image.FLIP_LEFT_RIGHT), mascara(base14, LUVA14, 1).filter(ImageFilter.MaxFilter(25)).transpose(Image.FLIP_LEFT_RIGHT))
mao14 = peca(base14, LUVA14, 3).transpose(Image.FLIP_LEFT_RIGHT)


def p14(t):
    f, alto = RUA.resize((1390, H)), abs(math.cos(t / .5 * math.pi))  # toca aos 0,25 e aos 0,75 s
    f.paste(sem14, (0, 0), mascara(sem14, [(0, .37), (1, .33), (1, 1), (0, 1)], 3))
    poe(f, mao14, 1060, 590 - 150 * alto, None, -6 * alto)
    return f.crop((310, 0, 1390, H))


def p15(t):
    x, lad = t / .5, 560
    f = claro(borra(recorta(q2, 0, .80, 1, 1, (W, H)), 20), .35)
    q = Image.new('RGBA', (lad, lad), (196, 34, 24, 255))
    d = ImageDraw.Draw(q)
    d.rectangle((235, 0, 325, lad), fill=(206, 152, 34))
    d.rectangle((0, 235, lad, 325), fill=(206, 152, 34))
    poe(q, laco, 285, 275, 400)
    b = Image.new('L', (W, H))
    ImageDraw.Draw(b).ellipse((-160, 60, 1240, 1860), fill=220)
    f.paste((255, 206, 110), (0, 0), borra(b, 160))
    papeis(f, t * 2, 60, 5, 1.6)
    poe(f, q, 540 + 60 * x, 1150 - 420 * x, 620 + 1200 * x * x, 14 + 30 * x)
    papeis(f, t * 2, 25, 8, 2.4)
    return Image.blend(f, Image.new('RGB', (W, H), CASA), .9 * fase(x, .62, 1))


def p16(t):
    f = camera(q16, 1.02 + .05 * t)
    papeis(f, t, 26, 4, 1.2)
    return Image.blend(f, Image.new('RGB', (W, H), CASA), .85 * (1 - fase(t, 0, .25)))


def p18(t):
    f = camera(q16, 1.62 + .10 * t)
    papeis(f, t + 2, 12, 4, 1.3)
    return f


def faz_prancheta():
    p, m = Image.new('RGBA', (760, 980)), Image.new('L', (760, 980))
    ImageDraw.Draw(m).rounded_rectangle((0, 40, 759, 979), 36, fill=255)
    p.paste(chita.resize(p.size), (0, 0), m)
    d = ImageDraw.Draw(p)
    d.rectangle((75, 130, 685, 915), fill=(236, 226, 204))
    d.rounded_rectangle((250, 0, 510, 120), 20, fill=(150, 112, 52), outline=(90, 64, 26), width=5)
    for y, s, n in ((230, 'ENTREGA', 78), (340, '1 pessoa', 60), (430, '(frágil)', 60), (650, 'Assine aqui:', 56)):
        d.text((380, y), s, font=fonte('courbd', n), fill=(60, 36, 28), anchor='mm')
    d.line((140, 790, 620, 790), fill=(60, 36, 28), width=5)
    return p


PRANCHETA = faz_prancheta()


def p17(t):
    f, x = RUA.copy(), fase(t, 0, .35)
    r = recorta(q4n, .70, .39, 1, .68)
    poe(f, borra(com_alfa(r, mascara(r, [(.08, .06), (1, .04), (1, .9), (.1, .95)], 8)), 5), 60, 1000, 520, 0, .7)
    poe(f, noel, 640, 1450, 1500)
    f = camera(f, 1 + .03 * t, .5, .4)
    papeis(f, t + 1, 14, 6)
    poe(f, PRANCHETA, 400, 1500 - 60 * x, 520 + 180 * x, 5 - 2 * x)
    poe(f, luva.transpose(Image.ROTATE_90), 655 + 80 * x, 1590, 250, 25)
    return f


_p = recorta(q4n, .78, .42, 1, .56)
pano = com_alfa(_p, mascara(_p, [(.04, .1), (.5, .02), (.98, .06), (.98, .96), (.6, .9), (.04, .97)], 3))
ombro = borra(peca(n2, [(.10, .40), (.26, .30), (.40, .33), (.45, .5), (.45, .72), (.05, .72)], 12), 14)


def p19(t):
    f = RUA.copy()
    d = ImageDraw.Draw(f)
    for x in (380, 1010):
        d.ellipse((x - 150, 1330, x + 150, 1630), outline=(20, 24, 24), width=26)
        for k in range(8): c, s = 130 * math.cos(k * math.pi / 8), 130 * math.sin(k * math.pi / 8); d.line((x - c, 1480 - s, x + c, 1480 + s), fill=(90, 98, 96), width=3)
    d.rectangle((270, 1400, W, 1462), fill=(34, 58, 48))
    pulo, c = max(0, math.cos(t / .42 * math.pi / 2)) if t < .42 else 0, fase(t, -.3, .6)
    poe(f, caixa2, 700, 1095 - 190 * pulo, 660, 9 * pulo)
    poe(f, pano, 860 + 160 * c, 1060 - 190 * pulo + 520 * c * c, 800, -30 * c)
    poe(f, ombro, 60, 1250, 760, 0, .7)
    papeis(f, t + 3, 14, 4)
    return camera(f, 1.03 + .04 * t, .6, .55)


def p20(t):
    e, n, k = fase(t, .05, .45), n2.copy(), fase(t, .5, .65)
    if e:  # pálpebras
        for x, y in ((.474, .2325), (.556, .2320)):
            h, X, Y, a = round(15 * e) + 2, x * n.width, y * n.height, Image.new('L', n.size)
            ImageDraw.Draw(a).ellipse((X - 25, Y - 7, X + 25, Y - 7 + h), fill=235)
            cor = np.asarray(n2.crop((round(X - 12), round(Y + 18), round(X + 12), round(Y + 28)))).reshape(-1, 3).mean(0) * .8
            n.paste(tuple(int(v) for v in cor), (0, 0), borra(a, 4))
            ImageDraw.Draw(n).arc((X - 23, Y - 24 + h, X + 23, Y - 7 + h), 20, 160, fill=(44, 24, 22), width=3)
    f = RUA.copy()
    poe(f, borra(caixa2, 6), 215, 850, 420, 0, .8)
    poe(f, peca(n, NOEL, 2), 720, 1330, 1300)
    f = camera(f, 1 + .04 * t, .5, .35)
    papeis(f, t + 4, 7, 4)
    if k:
        g, c = Image.new('L', (W, H)), Image.new('RGBA', (W, H))
        ImageDraw.Draw(g).rectangle((0, 1150, W, H), fill=round(205 * k))
        f.paste((6, 10, 26), (0, 0), borra(g, 110))
        d, v = ImageDraw.Draw(c), round(255 * k)
        d.text((540, 1440), 'Mãe, chegou.', font=fonte('georgiab', 124), fill=(255, 240, 214, v), anchor='mm')
        d.text((540, 1600), 'Feliz Natal!', font=fonte('georgiai', 100), fill=(240, 186, 74, v), anchor='mm')
        f.paste(c, (0, 0), c)
    return f


ESBOCO = {'3': p3, '5': p5, '6': p6, '7': p7, '9b': p9b, '11': p11, '12': p12, '13': p13, '14': p14, '15': p15, '16': p16, '17': p17, '18': p18, '19': p19, '20': p20}


# ---------- gravação ----------
def do_clipe(arq, de, n):
    """n quadros reais do clipe, a partir do quadro `de`."""
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{B}clipes/{arq}.mp4', '-vf', f'trim=start_frame={de}:end_frame={de + n},setpts=PTS-STARTPTS,scale={W}:{H}:flags=lanczos', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    if len(b) != n * W * H * 3: raise SystemExit(f'{arq}: o clipe não tem {n} quadros a partir do {de}')
    return [Image.frombytes('RGB', (W, H), b[i * W * H * 3:(i + 1) * W * H * 3]) for i in range(n)]


FIM2 = do_clipe('p2-l', round(1.7 * FPS) - 1, 1)[0]


def rotulo(im, pid, filmado, fala=None):
    d, s, f = ImageDraw.Draw(im, 'RGBA'), f'{pid} · {"filmado" if filmado else "esboço"}', fonte('arialbd', 30)
    d.rounded_rectangle((28, 92, 60 + d.textlength(s, font=f), 142), 14, fill=(0, 0, 0, 120))
    d.text((44, 117), s, font=f, fill=(190, 235, 200) if filmado else (255, 214, 140), anchor='lm')
    if fala:
        d.text((540, 1780), fala, font=fonte('arialbd', 54), fill=(255, 255, 255), anchor='mm', stroke_width=5, stroke_fill=(0, 0, 0))
        d.text((540, 1836), 'voz ainda não gravada', font=fonte('arialbd', 28), fill=(220, 220, 220), anchor='mm', stroke_width=3, stroke_fill=(0, 0, 0))
    return im


def grava(p):
    pid, n = p['id'], round(p['noFilme'] * FPS)
    s = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', f'{TMP}{pid}.mp4'], stdin=subprocess.PIPE)
    reais = do_clipe(CLIPES[pid][0], round(CLIPES[pid][1] * FPS), n) if pid in CLIPES else None
    for i in range(n):
        t = i / FPS
        im = reais[i] if reais else ESBOCO[pid](t).convert('RGB')
        if pid == '9': im = sombra(im, (t - p['noFilme'] + .3) / .3)
        if pid == '10': im = claro(im, 1 - min(1, max(0, (t - 1.3) / .12)))
        s.stdin.write(rotulo(im, pid, bool(reais), LEGENDA['12'] if pid == '13' and t < .35 else None if pid == '7' and t > 1.2 else LEGENDA.get(pid)).tobytes())
    s.stdin.close()
    if s.wait(): raise SystemExit(f'plano {pid}: falha ao gravar')
    print(pid, n)


def som(ini):
    """Trilha cortada quando a tampa fecha e de volta quando ela voa; a fala gravada; e cada efeito com a causa na tela."""
    A, C, fim = 'cenas/a7/audio/', B + 'clipes/', ini['fim']
    fecha, voa, salta = ini['10'] + 1.2, ini['15'], ini['7'] + 1  # a orquestra abre quando a tampa salta
    x = [  # arquivo, início, duração, segundo do filme, dB, filtro
        (A + 'fragil_s8101.flac', 0, fecha - .5, .5, 0, f"volume='if(between(t,{ini['2'] - .6},{ini['2'] + .6}),0.25,if(between(t,{ini['6'] - .5},{salta - .5}),0.5,if(gte(t,{salta - .5}),1.5,0.75)))':eval=frame"),
        (A + 'fragil_s8101.flac', 14, fim - voa, voa, 1, f"volume='if(between(t,{ini['17'] - voa - .1},{ini['18'] - voa + .2}),0.45,1)':eval=frame"),
        (C + 'p1.mp4', .35, 1.3, 0, -2, ''), (C + 'p4.mp4', .7, 1.8, ini['4'] - .2, 0, ''), (A + 'triciclo_s8203.flac', .5, 4.0, ini['5'], -10, ''),
        (A + 'tampa_s8205.flac', 0, .4, ini['6'] + 1.1, -4, ''), (A + 'tampa_s8206.flac', 0, 1.2, salta - .05, 0, ''), (A + 'vento_s8204.flac', .4, 4.6, salta + .1, 7, ''),
        (C + 'p10.mp4', 1.5, 1.5, ini['10'], 5, ''), (A + 'triciclo_s8203.flac', 3.5, .7, ini['11'] - .25, 0, ''), (A + 'passos_s7301.flac', .2, .6, ini['12'] - .15, -4, ''),
        (A + 'passos_s7301.flac', .2, .4, .45, -6, ''), (A + 'baque_s8202.flac', 0, .25, .9, -8, ''), (A + 'baque_s8202.flac', 0, .2, ini['14'] + .24, -4, ''), (A + 'baque_s8202.flac', 0, .2, ini['14'] + .74, -4, ''),
        (A + 'tampa_s8206.flac', 0, 1.2, voa, 2, ''), (A + 'baque_s8201.flac', 0, 1.2, ini['19'] - .25, -5, ''), (A + 'baque_s8201.flac', 0, 1.2, ini['19'] + .4, 0, ''), (A + 'sinos_s7201.flac', 0, 1.6, ini['20'] + .5, -8, '')]
    ent, f = [], []
    for i, (arq, de, dur, em, db, extra) in enumerate(x):
        ent += ['-ss', str(de), '-t', f'{dur:.3f}', '-i', arq]
        f.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,asetpts=PTS-STARTPTS,{extra + "," if extra else ""}volume={db}dB,afade=t=in:d=0.01,afade=t=out:st={max(0, dur - .12):.3f}:d=0.12,adelay={round(em * 1000)}:all=1[s{i}]')
    n = len(x)
    ent += ['-ss', '0.2', '-t', '1.35', '-i', C + 'p2-l.mp4', '-f', 'lavfi', '-t', '1.4', '-i', "aevalsrc='0.30*exp(-5*t)*(sin(2*PI*1318*t)+0.4*sin(2*PI*2640*t))+0.30*gte(t,0.28)*exp(-4*(t-0.28))*(sin(2*PI*1046*t)+0.4*sin(2*PI*2096*t))':s=48000"]
    f.append(f"[{n}:a]aformat=channel_layouts=stereo,highpass=f=70,loudnorm=I=-15:TP=-2,aresample=48000,afade=t=out:st=1.2:d=0.15,adelay={round(ini['2'] * 1000)}:all=1[s{n}]")
    f.append(f"[{n + 1}:a]aformat=channel_layouts=stereo,volume=-8dB,adelay={round(ini['12'] * 1000) + 600}:all=1[s{n + 1}]")
    f.append(f"{''.join(f'[s{i}]' for i in range(n + 2))}amix=inputs={n + 2}:normalize=0:duration=longest,apad=whole_dur={fim},atrim=0:{fim},alimiter=limit=0.8:attack=2:release=60:level=0,afade=t=out:st={fim - .3}:d=0.3[a]")
    ff(*ent, '-filter_complex', ';'.join(f), '-map', '[a]', TMP + 'som.wav')


if __name__ == '__main__':
    os.makedirs(TMP, exist_ok=True)
    so, ini, t = sys.argv[1:], {}, 0
    for p in PLANOS:
        ini[p['id']] = t
        t += p['noFilme']
        if not so or p['id'] in so: grava(p)
    ini['fim'] = t
    som(ini)
    with open(TMP + 'lista.txt', 'w') as l: l.writelines(f"file '{p['id']}.mp4'\n" for p in PLANOS)
    ff('-f', 'concat', '-safe', '0', '-i', TMP + 'lista.txt', '-i', TMP + 'som.wav', '-map', '0:v', '-map', '1:a', '-vf', 'scale=720:1280:flags=lanczos', '-c:v', 'libx264', '-profile:v', 'high', '-crf', '21', '-preset', 'slow',
       '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-t', str(t), B + 'para-ver/previa-filme.mp4')
    print(f'{B}para-ver/previa-filme.mp4: {t} s')
