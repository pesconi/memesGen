# Prévia animada do "Frágil" inteiro, só no PC e sem gasto: os trechos filmados mais as imagens das outras cenas, paradas, com movimento simples.
#   python scripts/fragil-previa.py          grava cenas/fragil/para-ver/previa-filme.mp4 (fora do Git)
#   python scripts/fragil-previa.py 7 13     refaz só esses planos e monta de novo
# Tempos e ordem vêm de projetos/natal/fragil.json. Imagem parada mostra quadro, lugar e tempo, não a atuação.
import json, math, os, random, subprocess, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

B, W, H, FPS = 'cenas/fragil/', 1080, 1920, 24
TMP = B + 'para-ver/tmp-previa/'
CLIPES = {'1': ('p1-s', .35), '2': ('p2-l', .2), '4': ('p4', .9), '9': ('p9-n', .04), '10': ('p10', 1.5), '7': ('p7', 0), '9b': ('p9b', 0)}  # arquivo, início
# clipes mais longos que o plano: (quadro no filme, quadro no clipe); entre os pontos, em linha reta
RITMO = {'7': ((0, 5), (25, 32), (43, 51), (52, 66), (59, 96)), '9b': ((0, 2), (17, 29), (21, 41), (22, 47), (28, 57), (35, 66))}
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


def camera(im, zoom=1, cx=.5, cy=.5, dx=0, dy=0):
    w, h = im.width / zoom, im.height / zoom
    x = min(max(cx * im.width - w / 2, 0), im.width - w) + dx
    y = min(max(cy * im.height - h / 2, 0), im.height - h) + dy
    return im.transform((W, H), Image.EXTENT, (x, y, x + w, y + h), Image.BICUBIC)


def sombra(im, k):
    if k <= 0: return im
    g = np.clip(1.6 * min(k, 1) - np.linspace(0, 1, H), 0, 1)[:, None, None]
    return Image.fromarray((np.asarray(im) * (1 - .4 * min(k, 1) * g)).astype('uint8'))


def no_ritmo(pid, n):
    """Clipe acelerado onde nada se perde."""
    fora, dentro = zip(*RITMO[pid])
    v = do_clipe(CLIPES[pid][0], 0, dentro[-1] + 1)
    if pid == '7': etiqueta_parada(v)
    out = [v[round(float(np.interp(i, fora, dentro)))] for i in range(n)]
    if pid == '9b': out = [chega_na_parede(im, i / FPS) for i, im in enumerate(out)]
    return out


def etiqueta_parada(v):
    """Ao balançar, a IA rabisca a etiqueta. A tampa está parada até o quadro 31: vale a etiqueta dos primeiros, ainda legível."""
    m = Image.new('L', (W, H))
    ImageDraw.Draw(m).polygon([(795, 545), (1100, 545), (1100, 850), (985, 880), (975, 935), (795, 935)], fill=255)
    m, boas = borra(m, 7), [x.copy() for x in v[:7]]
    for i in range(6, 32): v[i].paste(boas[abs((i % 12) - 6)], (0, 0), m)


def chega_na_parede(im, t):
    """Fim do 9b: a sombra da tampa sai com ele, e a câmera segue até a parede vermelha cobrir a tela."""
    im = sombra(im, 1 - fase(t, .7, 1.0))
    x = fase(t, 1.0, 1.42)
    z = 1 + 1.9 * x * x
    cx, cy = W / 2, H / 2 + (1540 - H / 2) * x
    cy = min(cy, H - H / z / 2)
    return im.transform((W, H), Image.EXTENT, (cx - W / z / 2, cy - H / z / 2, cx + W / z / 2, cy + H / z / 2), Image.BICUBIC)


def papeis(tela, t, n=45, semente=3, escala=1.0):
    r, d = random.Random(semente), ImageDraw.Draw(tela)
    for _ in range(n):
        x, y, v, s, g = r.random() * W, r.random() * H, 250 + r.random() * 300, (10 + r.random() * 26) * escala, r.random() * 6
        c = r.choice([(226, 170, 60), (250, 212, 120), (170, 118, 36)])
        y = (y + v * t) % (H + 80) - 40
        x += 25 * math.sin(t * 4 + g)
        a = g + t * 5
        d.polygon([(x + s * math.cos(a + k) * (1 if i % 2 else .7), y + s * math.sin(a + k) * .8) for i, k in enumerate((0, 1.3, 3.14, 4.44))], fill=c)
    return tela


# ---------- cenas com imagem parada ----------
CASA = (255, 232, 180)  # luz quente da casa
Q = {q: abre(f'ref/{q}.jpg').resize((1440, 2560), Image.LANCZOS) for q in ('q5', 'q6', 'q11', 'q12', 'q13', 'q14', 'q15', 'q16', 'q18', 'q17', 'q19', 'q19b', 'q20', 'q20b')}
CHITA = abre('rchita-1.png').resize((1900, 2600), Image.LANCZOS)


def p3(t):
    x = fase(t, .4, .75)
    im = camera(FIM2, 1 + .06 * fase(t, 0, .4) + .12 * x, .5, .45, dx=20 * fase(t, .05, .4) + 60 * x)
    if x: im = borra(im.transform((W, H), Image.AFFINE, (1, .12 * x, -90 * x, 0, 1, 0), Image.BICUBIC), 5 * x)
    c = CHITA.transform((1500, H), Image.AFFINE, (1, .10 * math.sin(t * 14), 200, .06 * math.cos(t * 11), 1, 250), Image.BICUBIC)
    c = c.filter(ImageFilter.BoxBlur(10 * (1 - x) + 1))
    m = Image.new('L', c.size)
    ImageDraw.Draw(m).polygon([(300 * (1 - x), 0), (1500, 0), (1500, H), (90 * (1 - x), H), (0, 1100)], fill=255)
    im.paste(c, (round(W + 40 - x * (W + 120)), 0), borra(m, 10))
    return im


def anda(q, t, de, ate, cx=.5, cy=.5, tremor=0):
    """Imagem parada com aproximação e, na descida, o tremor do triciclo."""
    a, b = treme(t, tremor)
    return camera(Q[q], de + (ate - de) * t, cx, cy, dx=a, dy=b)


def p5(t): return anda('q5', t, 1.05, 1.3, .45, .42, 1)
def p11(t): return anda('q11', t, 1.04, 1.2, .5, .6, 1.5)
def p12(t): return anda('q12', t, 1.0, 1.1, .45, .45)


def p6(t):
    im = anda('q6', t, 1.04, 1.09, .5, .55, 1)
    k = max(0, 1 - abs(t - 1.16) / .09)  # o tranco da tampa
    return camera(im, 1.03, .5, .5, dy=22 * k) if k else im


def p13(t):
    f, w = camera(Q['q13'], 1 + .04 * t, .5, .45), round(540 * (1 - fase(t, .05, .42)))
    if w > 2:  # as folhas da porta, abrindo para dentro
        k, d = PORTA.resize((w, H)), ImageDraw.Draw(f)
        f.paste(k, (0, 0))
        f.paste(k.transpose(Image.FLIP_LEFT_RIGHT), (W - w, 0))
        for px in (w, W - w): d.line((px, 0, px, H), fill=(200, 150, 80), width=5)
    return f


def p14(t):
    k = max(max(0, 1 - abs(t - x) / .07) for x in (.26, .76))  # dois toques
    return camera(Q['q14'], 1.05 + .03 * k, .6, .45, dy=-16 * k)


def p15(t):
    x = t / .5
    return Image.blend(camera(Q['q15'], 1 + 1.3 * x * x, .5, .48), Image.new('RGB', (W, H), CASA), .9 * fase(x, .62, 1))


def chuva(im, t, n, escala=1.0, rosto=None):
    """Papel dourado que cai de cima para baixo, em três distâncias da lente; só na montagem, nunca na IA."""
    livre = Image.new('L', (W, H))
    if rosto: ImageDraw.Draw(livre).ellipse(rosto, fill=255)  # nenhum papel na frente do rosto
    livre = borra(livre, 12)
    for k, (parte, tam, foco, sem) in enumerate(((.45, .55, 1, 21), (.4, 1, 2.5, 22), (.15, 2.4, 9, 23))):
        c, m = Image.new('RGB', (W, H), (214, 158, 60)), Image.new('RGB', (W, H))
        papeis(m, t * (1 + .35 * k), round(n * parte), sem, escala * tam)
        a = borra(m.convert('L').point(lambda v: 255 if v > 40 else 0), foco)
        papeis(c, t * (1 + .35 * k), round(n * parte), sem, escala * tam)
        a = ImageChops.multiply(a.point(lambda v: int(v * .92)), ImageChops.invert(livre))
        im.paste(c, (0, 0), a)
    return im


def p16(t):
    s = 1 - (1 - min(1, t / .42)) ** 3  # vem subindo de dentro da caixa, ainda no clarão do 15
    f = chuva(camera(Q['q16'], 1.30 - .27 * s, .5, .5, dy=-290 * (1 - s)), t, 120 - 45 * s, 1, (350, 360 + round(240 * (1 - s)), 790, 1010 + round(240 * (1 - s))))
    return Image.blend(f, Image.new('RGB', (W, H), CASA), .9 * (1 - fase(t, 0, .22)))


def p17(t): return chuva(anda('q17', t, 1.0, 1.04, .6, .4), t + 1.5, 55, 1, (330, 100, 1010, 1760))


def p18(t):
    return chuva(camera(Image.blend(Q['q16'], Q['q18'], fase(t, .1, .3)), 1.35, .5, .36), t + 3.5, 45, 1.2, (270, 300, 870, 1180))


def p19(t):
    k = fase(t, .06, .18)  # cai e pousa
    b = 30 * max(0, 1 - abs(t - .22) / .08)
    f = camera(Q['q19b'], 1.08, .5, .5, dy=b) if k >= 1 else camera(Q['q19'], 1.08, .5, .5, dy=-85 * k)
    return chuva(f, t + 2.5, 30)


def p20(t):
    k = fase(t, .5, .65)
    f = papeis(camera(Image.blend(Q['q20'], Q['q20b'], fase(t, .05, .4)), 1 + .04 * t, .6, .3), t + 4, 7, 4)
    if k:
        g, c = Image.new('L', (W, H)), Image.new('RGBA', (W, H))
        ImageDraw.Draw(g).rectangle((0, 1150, W, H), fill=round(205 * k))
        f.paste((6, 10, 26), (0, 0), borra(g, 110))
        d, v = ImageDraw.Draw(c), round(255 * k)
        d.text((540, 1440), 'Mãe, chegou.', font=fonte('georgiab', 124), fill=(255, 240, 214, v), anchor='mm')
        d.text((540, 1600), 'Feliz Natal!', font=fonte('georgiai', 100), fill=(240, 186, 74, v), anchor='mm')
        f.paste(c, (0, 0), c)
    return f




PARADO = {'3': p3, '5': p5, '6': p6, '11': p11, '12': p12, '13': p13, '14': p14, '15': p15, '16': p16, '17': p17, '18': p18, '19': p19, '20': p20}


# ---------- gravação ----------
def do_clipe(arq, de, n):
    """n quadros reais do clipe, a partir do quadro `de`."""
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{B}clipes/{arq}.mp4', '-vf', f'trim=start_frame={de}:end_frame={de + n},setpts=PTS-STARTPTS,scale={W}:{H}:flags=lanczos', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    if len(b) != n * W * H * 3: raise SystemExit(f'{arq}: o clipe não tem {n} quadros a partir do {de}')
    return [Image.frombytes('RGB', (W, H), b[i * W * H * 3:(i + 1) * W * H * 3]) for i in range(n)]


_p = abre('perfil-1.png')
PORTA = claro(_p.crop((round(.16 * _p.width), round(.24 * _p.height), round(.30 * _p.width), round(.52 * _p.height))).resize((540, H), Image.LANCZOS), .75)
FIM2 = do_clipe('p2-l', round(1.7 * FPS) - 1, 1)[0]


def rotulo(im, pid, filmado, fala=None):
    d, s, f = ImageDraw.Draw(im, 'RGBA'), f'{pid} · {"filmado" if filmado else "imagem parada"}', fonte('arialbd', 30)
    d.rounded_rectangle((28, 92, 60 + d.textlength(s, font=f), 142), 14, fill=(0, 0, 0, 120))
    d.text((44, 117), s, font=f, fill=(190, 235, 200) if filmado else (255, 214, 140), anchor='lm')
    if fala:
        d.text((540, 1780), fala, font=fonte('arialbd', 54), fill=(255, 255, 255), anchor='mm', stroke_width=5, stroke_fill=(0, 0, 0))
        d.text((540, 1836), 'voz ainda não gravada', font=fonte('arialbd', 28), fill=(220, 220, 220), anchor='mm', stroke_width=3, stroke_fill=(0, 0, 0))
    return im


def grava(p):
    pid, n = p['id'], round(p['noFilme'] * FPS)
    s = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', f'{TMP}{pid}.mp4'], stdin=subprocess.PIPE)
    reais = no_ritmo(pid, n) if pid in RITMO else do_clipe(CLIPES[pid][0], round(CLIPES[pid][1] * FPS), n) if pid in CLIPES else None
    for i in range(n):
        t = i / FPS
        im = reais[i] if reais else PARADO[pid](t).convert('RGB')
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
