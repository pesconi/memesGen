"""Monta um vídeo recordação no PC, sem custo: cenas cortadas no tempo da música, clarão e a foto da família inteira com a mensagem.

  python scripts/recordacao.py <receita.json> [final|musica|tudo]

A música é original, sintetizada aqui (piano e cordas a 80 batidas por minuto); cada "tempo" vale 0,75 s.
A foto só é reduzida para caber no quadro: nada nela é redesenhado.
"""
import json, os, re, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

L, A, FPS, TEMPO, SR = 1080, 1920, 24, 0.75, 44100
FONTES = 'C:/Windows/Fonts/'
suave = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))


def rodar(*args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *map(str, args)], check=True)


def brilho(raio):
    y, x = np.mgrid[-raio:raio + 1, -raio:raio + 1] / raio
    d = np.hypot(x, y)
    return np.clip(np.exp(-(d * 3.2) ** 2) + 0.35 * np.exp(-(d * 1.7) ** 2) - 0.02, 0, 1)[..., None]


def final(r, dur):
    """Clarão branco, foto inteira e mensagem; as fagulhas descem e param como estrelas."""
    foto = Image.open(r['foto']).convert('RGB')
    lf = 1000
    af = round(foto.height * lf / foto.width)
    borda, topo = 14, 520
    y = np.linspace(0, 1, A)[:, None, None]
    fundo = np.array([10, 20, 52]) * (1 - y) + np.array([34, 44, 84]) * y
    fundo = np.repeat(fundo, L, axis=1)
    quadro_foto = Image.new('RGB', (lf + 2 * borda, af + 2 * borda), (250, 247, 240))
    quadro_foto.paste(foto.resize((lf, af), Image.LANCZOS), (borda, borda))
    sombra = Image.new('L', (L, A), 0)
    ImageDraw.Draw(sombra).rectangle([26, topo + 14, L - 26, topo + af + 2 * borda + 26], fill=150)
    sombra = np.asarray(sombra.filter(ImageFilter.GaussianBlur(26)), float)[..., None] / 255
    fundo = fundo * (1 - 0.8 * sombra)

    def texto(txt, fonte, tam, y0, cor):
        im = Image.new('L', (L, A), 0)
        f = ImageFont.truetype(FONTES + fonte, tam)
        ImageDraw.Draw(im).text((L / 2, y0), txt, font=f, fill=255, anchor='mm')
        halo = np.asarray(im.filter(ImageFilter.GaussianBlur(16)), float)[..., None] / 255 * 0.45
        return np.maximum(np.asarray(im, float)[..., None] / 255, halo), np.array(cor, float)

    base = topo + af + 2 * borda
    textos = [(texto(r['titulo'], 'Gabriola.ttf', 178, 340, (255, 214, 130)), 1.0),
              (texto(r['assinatura'], 'palai.ttf', 58, base + 150, (255, 246, 226)), 2.0),
              (texto('Feito com IA', 'pala.ttf', 28, A - 70, (170, 180, 208)), 2.0)]
    rng = np.random.default_rng(7)
    n = 90
    alvo = np.stack([rng.uniform(20, L - 20, n), rng.uniform(40, A - 130, n)], 1)
    livre = (alvo[:, 1] < topo - 30) | (alvo[:, 1] > base + 30)
    longe = (np.abs(alvo[:, 1] - 330) > 95) & (np.abs(alvo[:, 1] - base - 150) > 60)
    alvo = alvo[livre & longe]
    n = len(alvo)
    queda, atraso, chega = rng.uniform(160, 620, n), rng.uniform(0, 1.2, n), rng.uniform(1.6, 3.2, n)
    raio, fase = rng.integers(7, 20, n), rng.uniform(0, 6.28, n)
    ponto = {int(k): brilho(int(k)) for k in set(raio)}
    ouro = np.array([255, 205, 110], float)
    arq = f"{r['trabalho']}/final.mp4"
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{L}x{A}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', '-pix_fmt', 'yuv420p', arq], stdin=subprocess.PIPE)
    for i in range(round(dur * FPS)):
        t = i / FPS
        q = fundo.copy()
        for k in range(n):
            v = 1 - (1 - np.clip((t - atraso[k]) / chega[k], 0, 1)) ** 3
            x0, y0, rr = int(alvo[k, 0] + 18 * np.sin(fase[k] + t) * (1 - v)), int(alvo[k, 1] - queda[k] * (1 - v)), int(raio[k])
            if t < atraso[k] or y0 - rr < 0 or y0 + rr >= A or x0 - rr < 0 or x0 + rr >= L:
                continue
            a = ponto[rr] * (0.6 + 0.3 * np.sin(fase[k] + 1.7 * t)) * min(1, (t - atraso[k]) * 3)
            s = q[y0 - rr:y0 + rr + 1, x0 - rr:x0 + rr + 1]
            s += (ouro - s) * a
        # a câmera continua a avançar bem de leve sobre a foto, que nunca sai do quadro
        z = 0.955 + 0.045 * float(suave(t / dur))
        im = Image.fromarray(np.clip(q, 0, 255).astype(np.uint8))
        lz, az = quadro_foto.width * z, quadro_foto.height * z
        cx, cy = L / 2, topo + quadro_foto.height / 2
        # transformação com fração de pixel, para o avanço não tremer
        cam = quadro_foto.transform((L, A), Image.AFFINE, (1 / z, 0, -(cx - lz / 2) / z, 0, 1 / z, -(cy - az / 2) / z), Image.BICUBIC)
        masc = Image.new('L', quadro_foto.size, 255).transform((L, A), Image.AFFINE, (1 / z, 0, -(cx - lz / 2) / z, 0, 1 / z, -(cy - az / 2) / z), Image.BICUBIC)
        im.paste(cam, (0, 0), masc)
        q = np.asarray(im, float)
        for (m, cor), t0 in textos:
            q = q + (cor - q) * m * float(suave((t - t0) / 0.9))
        claro = 1 if t < 0.09 else float(1 - suave((t - 0.09) / 1.0))
        q = q + (255 - q) * claro
        p.stdin.write(np.clip(q, 0, 255).astype(np.uint8).tobytes())
    p.stdin.close()
    if p.wait():
        raise SystemExit('o final não foi gravado')


def nota(midi, dur, forca):
    f, t = 440 * 2 ** ((midi - 69) / 12), np.arange(int(dur * SR)) / SR
    s = np.zeros_like(t)
    for h in range(1, 13):
        fh = f * h * np.sqrt(1 + 0.0004 * h * h)
        if fh > 9000:
            break
        amp = (0.55 + 0.45 * forca) ** (h - 1) * h ** -1.25
        queda = np.exp(-t * (0.55 + 0.22 * h) * (f / 262) ** 0.55)
        s += amp * queda * (np.sin(2 * np.pi * fh * t) + 0.6 * np.sin(2 * np.pi * fh * 1.0007 * t + h))
    s *= 1 - np.exp(-t / 0.004)
    s *= np.clip((dur - t) / 0.25, 0, 1)
    return s * forca


def musica(r, tempos, flash, total):
    """Ré maior: um acorde por cena, melodia que sobe até o clarão e repousa na foto."""
    n = int((total + 0.5) * SR)
    piano, cordas = np.zeros(n), np.zeros(n)
    rng = np.random.default_rng(3)

    def por(alvo, som, t):
        i = max(0, int(t * SR))
        som = som[:n - i]
        alvo[i:i + len(som)] += som

    def tocar(m, t, dur, forca):
        por(piano, nota(m, dur, forca), t + rng.uniform(0, 0.012))

    def corda(m, t, dur, forca, cresce=False):
        f, x = 440 * 2 ** ((m - 69) / 12), np.arange(int(dur * SR)) / SR
        s = sum(np.sin(2 * np.pi * f * d * h * x + 0.9 * h + 0.35 * np.sin(2 * np.pi * 4.7 * x)) / h ** 1.9 for h in range(1, 6) for d in (0.9975, 1.0, 1.003))
        env = suave(x / 0.9) * suave((dur - x) / 0.9) * ((0.4 + 0.9 * x / dur) if cresce else 1)
        por(cordas, s * env * forca, t)

    acordes = [(38, 54, 57, 62), (47, 54, 59, 62), (43, 55, 59, 62), (45, 55, 57, 61), (47, 54, 59, 62), (43, 55, 59, 62), (45, 55, 57, 64)]
    melodia = [[(0, 78), (2, 76), (3, 74)], [(0, 74), (2, 78), (3, 81)], [(0, 79), (2, 78)], [(0, 76), (2, 73)], [(0, 78), (1, 81), (2, 83)],
               [(0, 83), (2, 81), (3, 79)], [(0, 81), (1, 81), (2, 83), (3, 85), (4, 88)]]
    t = 0.0
    for k, nt in enumerate(tempos):
        c = 6 if k == len(tempos) - 1 else k % 6  # a última cena sempre prepara o clarão
        ac, dur = acordes[c], nt * TEMPO
        forca = 0.42 + 0.07 * k
        tocar(ac[0], t, dur + 1, forca)
        for j in range(nt * 2):
            tocar(ac[1 + [0, 1, 2, 1][j % 4]], t + j * TEMPO / 2, 1.6, forca * (0.62 if j % 2 else 0.72))
        for b, m in melodia[c]:
            if b < nt:
                tocar(m, t + b * TEMPO, 2.0, forca * 1.05)
        if k >= 2:
            for m in ac[1:]:
                corda(m, t, dur + 0.6, 0.02 + 0.012 * k, k == len(tempos) - 1)
        t += dur
    # clarão: acorde cheio de repouso, depois a melodia do começo, mais calma
    for m in (26, 38, 45, 50, 57, 62, 66, 74, 78):
        tocar(m, flash, 7, 0.72)
    for m in (50, 57, 62, 66, 69):
        corda(m, flash - 0.25, total - flash, 0.075)
    for b, m in [(2, 78), (4, 76), (5, 74), (6, 69), (7, 74)]:
        tocar(m, flash + b * TEMPO, 3.5, 0.5)
    seco = piano / np.abs(piano).max() + 0.42 * cordas / np.abs(cordas).max()
    canais = []
    for s in (11, 12):  # sala: um eco difuso diferente em cada lado
        g = np.random.default_rng(s)
        x = np.arange(int(2.4 * SR)) / SR
        eco = g.normal(size=len(x)) * np.exp(-x * 2.6)
        eco = np.convolve(eco, np.ones(9) / 9, 'same')
        eco /= np.sqrt((eco ** 2).sum())
        m = 1 << int(np.ceil(np.log2(n + len(x))))
        molhado = np.fft.irfft(np.fft.rfft(seco, m) * np.fft.rfft(eco, m), m)[:n]
        canais.append(seco + 0.30 * molhado)
    y = np.stack(canais, 1)[:int(total * SR)]
    y *= suave((total - np.arange(len(y)) / SR) / 1.6)[:, None]
    y = y / np.abs(y).max() * 0.85
    with wave.open(f"{r['trabalho']}/musica.wav", 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((y * 32767).astype('<i2').tobytes())


def numero(txt, arq):
    im = Image.new('L', (L, A), 0)
    ImageDraw.Draw(im).text((L / 2, 430), txt, font=ImageFont.truetype(FONTES + 'pala.ttf', 250), fill=235, anchor='mm')
    halo = im.filter(ImageFilter.GaussianBlur(22)).point(lambda v: int(v * 0.5))
    fim = Image.new('RGBA', (L, A), (255, 236, 200, 0))
    fim.putalpha(Image.fromarray(np.maximum(np.asarray(im), np.asarray(halo))))
    fim.save(arq)


def tudo(r, tempos, flash, total):
    d = r['trabalho']
    ent, fil, vid, aud = [], [], '', ''
    for i, c in enumerate(r['cenas']):
        seg = c['tempos'] * TEMPO
        ent += ['-i', c['arquivo']]
        fil.append(f'[{i}:v]trim=0:{seg},setpts=PTS-STARTPTS,fps={FPS},scale={L}:{A}:force_original_aspect_ratio=increase:flags=lanczos,crop={L}:{A},setsar=1[v{i}]')
        # som de cada cena com entrada e saída curtas, para o corte não estalar
        fil.append(f'[{i}:a]atrim=0:{seg},asetpts=PTS-STARTPTS,aformat=sample_rates={SR}:channel_layouts=stereo,loudnorm=I=-26:TP=-3,aresample={SR},afade=t=in:d=0.12,afade=t=out:st={seg - 0.12}:d=0.12,apad,atrim=0:{seg}[a{i}]')
        vid += f'[v{i}]'; aud += f'[a{i}]'
    n = len(r['cenas'])
    ent += ['-i', f'{d}/final.mp4', '-i', f'{d}/musica.wav']
    fil.append(f'[{n}:v]fps={FPS},setsar=1[vf]')
    fil.append(f'{vid}[vf]concat=n={n + 1}:v=1:a=0[b0]')
    ult = 'b0'
    if r['cenas'][-1].get('contagem'):
        for k, txt in enumerate('321'):
            numero(txt, f'{d}/n{txt}.png')
            t0 = flash - (3 - k) * TEMPO
            ent += ['-loop', '1', '-t', TEMPO, '-i', f'{d}/n{txt}.png']
            fil.append(f'[{n + 2 + k}:v]fps={FPS},format=rgba,fade=t=in:d=0.12:alpha=1,fade=t=out:st=0.45:d=0.28:alpha=1,setpts=PTS+{t0}/TB[n{k}]')
            fil.append(f"[{ult}][n{k}]overlay=eof_action=pass:enable='between(t,{t0},{t0 + TEMPO - 0.01})'[b{k + 1}]")
            ult = f'b{k + 1}'
    # o mar da última cena segue baixo sob a foto
    fil.append(f'{aud}concat=n={n}:v=0:a=1,apad,atrim=0:{total}[amb]')
    fil.append(f'[{n + 1}:a]volume=0.9[mus]')
    # ganho fixo medido na mistura inteira: nivelador automático achataria a subida até a virada
    mistura = ';'.join(x for x in fil if '[amb]' in x or '[mus]' in x or ':a]' in x) + ';[amb][mus]amix=inputs=2:normalize=0'
    med = subprocess.run(['ffmpeg', '-hide_banner', *map(str, ent), '-filter_complex', mistura + ',ebur128[m]', '-map', '[m]', '-t', str(total), '-f', 'null', '-'],
                         capture_output=True, text=True, encoding='utf8', errors='replace', check=True).stderr
    volume = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', med)[-1])
    fil.append(f'[amb][mus]amix=inputs=2:normalize=0,volume={-15 - volume:.2f}dB,alimiter=limit=0.8:level=0:attack=3:release=80,aresample={SR}[a]')
    rodar(*ent, '-filter_complex', ';'.join(fil), '-map', f'[{ult}]', '-map', '[a]', '-t', total, '-c:v', 'libx264', '-crf', '18', '-preset', 'medium',
          '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', r['saida'])


if __name__ == '__main__':
    with open(sys.argv[1], encoding='utf8') as f:
        rec = json.load(f)
    parte = sys.argv[2] if len(sys.argv) > 2 else 'tudo'
    os.makedirs(rec['trabalho'], exist_ok=True)
    ts = [c['tempos'] for c in rec['cenas']]
    fl = sum(ts) * TEMPO
    tot = fl + rec['temposFoto'] * TEMPO
    if parte == 'final':
        final(rec, tot - fl)
    elif parte == 'musica':
        musica(rec, ts, fl, tot)
    else:
        tudo(rec, ts, fl, tot)
