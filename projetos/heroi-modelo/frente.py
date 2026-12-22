# Recorte da pedra que sobe na frente da pessoa (quadros 568 a 589 do filme aprovado). Só depende do modelo: roda uma vez, quando o modelo é feito,
# e o resultado (frente.png, 6 x 4 recortes de 360x640) fica junto dele. O programa não precisa de Python.
#   python projetos/heroi-modelo/frente.py cenas/heroi-cliente-teste/para-ver/heroi-modelo-v13.mp4
import subprocess,sys,os
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
from scipy.sparse import coo_matrix,diags
from scipy.sparse.linalg import spsolve
DE,ATE=568,590
# centro e raios da pedra a cada par de quadros, em um quadro de 240 de largura
T={566:(153,192,31,30),568:(155,188,32,30),570:(158,184,31,30),572:(161,178,33,32),574:(163,169,35,34),576:(165,162,34,36),578:(171,155,38,42),580:(177,145,41,46),582:(183,130,43,50),584:(193,117,45,56),586:(198,93,46,62),588:(205,65,45,68),589:(209,56,45,70)}
def fosco(I,fg,bg,eps=1e-5,lam=100.):  # Levin 2008
    I=I.astype(np.float64)/255; h,w,_=I.shape; idx=np.arange(h*w).reshape(h,w)
    win=np.lib.stride_tricks.sliding_window_view(idx,(3,3)).reshape(-1,9)
    P=I.reshape(-1,3)[win]; mu=P.mean(1,keepdims=True); d=P-mu
    cov=np.einsum('nki,nkj->nij',d,d)/9+np.eye(3)*eps/9
    G=np.eye(9)-(1+np.einsum('nki,nij,nlj->nkl',d,np.linalg.inv(cov),d))/9
    L=coo_matrix((G.ravel(),(np.repeat(win,9,1).ravel(),np.tile(win,(1,9)).ravel())),shape=(h*w,h*w)).tocsc()
    s=(fg|bg).ravel()*lam
    return np.clip(spsolve(L+diags(s).tocsc(),s*fg.ravel()),0,1).reshape(h,w)
def pedra(a):
    f,I=a; e=np.array([np.interp(f,sorted(T),[T[i][c] for i in sorted(T)]) for c in range(4)])*3
    yy,xx=np.mgrid[0:640,0:360]*2.; q=np.sqrt(((xx-e[0])/e[2])**2+((yy-e[1])/e[3])**2)
    x0,x1=int(max(0,e[0]-e[2]*1.5)//2),int(min(720,e[0]+e[2]*1.5)//2); y0,y1=int(max(0,e[1]-e[3]*1.5)//2),int((e[1]+e[3]*1.5)//2)
    m=np.zeros((640,360)); z=np.s_[y0:y1,x0:x1]; m[z]=fosco(I[z],q[z]<.72,q[z]>1.22)
    return (np.clip((m-.12)/.76,0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    b=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-vf',f"select='between(n,{DE},{ATE-1})',scale=720:1280",'-fps_mode','passthrough','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE,check=True).stdout
    M=np.frombuffer(b,np.uint8).reshape(-1,1280,720,3)[:,::2,::2]
    with ProcessPoolExecutor(8) as p: A=list(p.map(pedra,[(DE+i,m) for i,m in enumerate(M)]))
    o=np.zeros((4*640,6*360),np.uint8)
    for i,m in enumerate(A): o[i//6*640:i//6*640+640,i%6*360:i%6*360+360]=m
    Image.fromarray(o).save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'frente.png'),optimize=True)
