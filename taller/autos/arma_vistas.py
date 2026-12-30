# Vuelve a armar las vistas (color y transparencia) desde los pliegos de pliego.html
# uso: python3 arma_vistas.py carpeta_pliegos auto primera_vista total carpeta_salida
import sys,os,glob,re
import numpy as np
from PIL import Image
W,H=1120,390
def abre(f):
    a=np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
    y=a[0:H,0:W];al=a[392:392+H,0:W]
    def cr(x):
        q=Image.fromarray(np.rot90(a[0:560,x:x+195],1).copy().astype(np.uint8))   # de lado: se endereza
        return np.asarray(q.resize((W,H),Image.BICUBIC)).astype(np.float32)-128
    return y,al,cr(1124),cr(1322)
def vistas(f):
    y,al,b,r=abre(f)
    for c in range(3):
        Y,B,R,A=y[...,c],b[...,c],r[...,c],al[...,c]/255
        p=np.stack([Y+1.402*R,Y-.344136*B-.714136*R,Y+1.772*B],-1)
        p=np.clip(p/np.maximum(A,1/255)[...,None],0,255)*(A[...,None]>.004)
        yield np.dstack([p,A*255]).round().astype(np.uint8)
if __name__=='__main__':
    d,a,n0,T,o=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5];os.makedirs(o,exist_ok=True)
    for f in glob.glob(f'{d}/{a}-*.png'):
        k=int(re.search(r'-(\d+)\.png',f).group(1))
        for j,v in enumerate(vistas(f)):
            if k*3+j<T: Image.fromarray(v,'RGBA').save(f'{o}/{a}-{n0+k*3+j:02d}.png')
