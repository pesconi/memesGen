"""Página única para o dono ver o filme quadro a quadro e marcar o que mudar.
Uso: python scripts/visualizador.py <filme.mp4> <saida.html> "<título>"
O vídeo vai dentro da página, em tamanho original, com um quadro-chave a cada 12 para avançar e voltar sem travar."""
import base64, html, json, pathlib, subprocess, sys, tempfile

LIMITE = 30_000_000  # maior arquivo que chega ao celular

def main(filme, saida, titulo):
    molde = (pathlib.Path(__file__).parent / 'visualizador.html').read_text(encoding='utf8')
    with tempfile.TemporaryDirectory() as pasta:
        mp4 = pathlib.Path(pasta) / 'v.mp4'
        for crf in (18, 20, 22, 24, 26):
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', filme, '-c:v', 'libx264', '-preset', 'medium', '-crf', str(crf), '-g', '12',
                            '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', str(mp4)], check=True)
            if mp4.stat().st_size * 4 / 3 + len(molde) < LIMITE:
                break
        else:
            sys.exit('O filme não cabe em 30 MB nem na menor qualidade aceita.')
        info = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-count_frames', '-show_entries',
                                          'stream=nb_read_frames,r_frame_rate,width,height', '-of', 'json', str(mp4)],
                                         check=True, capture_output=True, text=True).stdout)['streams'][0]
        num, den = map(int, info['r_frame_rate'].split('/'))
        quadros = int(info['nb_read_frames'])
        video = base64.b64encode(mp4.read_bytes()).decode()
    pagina = (molde.replace('@@TITULO@@', html.escape(titulo)).replace('@@ULTIMO@@', str(quadros - 1))
              .replace('@@FPS@@', str(num // den if num % den == 0 else num / den)).replace('@@VIDEO@@', video))
    pathlib.Path(saida).write_text(pagina, encoding='utf8')
    print(f"{saida}: {quadros} quadros, {info['width']}x{info['height']}, qualidade {crf}, {len(pagina) / 1e6:.1f} MB")

if __name__ == '__main__':
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    main(*sys.argv[1:])
