# Conserto sem custo: espalha por alguns quadros uma luz que some de uma vez (só luz difusa e desfocada, na metade de cima).
# Só para plano sem rosto. uso: python scripts/clarao.py <entrada> <saida> <quadro antes> <quadro depois>
import subprocess as sp, numpy as np, sys
from scipy.ndimage import gaussian_filter as g
ent,sai=sys.argv[1:3]; ini,fim=map(int,sys.argv[3:5])
w,h=map(int,sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height','-of','csv=p=0',ent]).decode().strip().split(','))
v=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',ent,'-f','rawvideo','-pix_fmt','rgb24','-']),np.uint8).reshape(-1,h,w,3).copy()
b=lambda i:g(v[i].astype(np.float32),(45,45,0))
luz={i:b(i) for i in (ini,fim,*range(ini+1,fim))}
masc=np.clip((0.58-np.arange(h)/h)/0.2,0,1).astype(np.float32)[:,None,None]
A,B=luz[ini],luz[fim]
for i in range(ini+1,fim):
    t=(i-ini)/(fim-ini); t=t*t*(3-2*t)
    alvo=A*(1-t)+B*t
    v[i]=np.clip(v[i]+masc*np.clip(alvo-luz[i],-40,40),0,255).astype(np.uint8)
p=sp.Popen(['ffmpeg','-v','error','-n','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-r','24','-i','-','-c:v','libx264','-crf','8','-pix_fmt','yuv420p',sai],stdin=sp.PIPE)
p.communicate(v.tobytes()); print(len(v),p.returncode)
