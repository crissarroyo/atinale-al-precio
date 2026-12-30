"""Mejora las fotos de los artículos: más grandes, enfocadas, con luz pareja y el borde del recorte liso. python fotos.py ENTRADA SALIDA
Se corre una sola vez sobre las fotos originales; los autos y viajes no pasan por aquí porque son imágenes propias"""
import sys,os,glob,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as g
def mejora(i,k=1.35):
    i=i.convert('RGBA');W,H=i.size;a=np.asarray(i).astype(np.float32)/255;q=np.dstack([a[...,:3]*a[...,3:],a[...,3]])
    q=np.stack([np.asarray(Image.fromarray(q[...,c]).resize((round(W*k),round(H*k)),Image.LANCZOS)) for c in range(4)],-1).clip(0,1)
    A=q[...,3];w=g(A,2.2)+1e-4;ext=np.stack([g(q[...,c],2.2)/w for c in range(3)],-1);C=np.where(A[...,None]>.6,q[...,:3]/np.maximum(A,1e-3)[...,None],ext).clip(0,1)
    Y=np.array([.299,.587,.114],np.float32);L=C@Y;su=lambda s:g(L*A,s)/(g(A,s)+1e-4)
    N=L+np.clip(L-su(1.2),-.10,.10)*.7+np.clip(L-su(4),-.15,.15)*.32+(L-su(40))*.14;m=A>.6
    lo,hi=np.percentile(N[m],[.6,99.4]);lo=min(lo,.06);hi=max(hi,.90);N=((N-lo)/(hi-lo)).clip(0,1)
    O=C*((N+.02)/(L+.02))[...,None];z=(O@Y)[...,None];O=(z+(O-z)*1.10).clip(0,1)
    B=((g(A,1.3)-.40)/.32).clip(0,1);return Image.fromarray((np.dstack([O,B])*255).round().astype(np.uint8))
if __name__=='__main__':
    E,S=sys.argv[1:3];os.makedirs(S,exist_ok=True)
    for f in sorted(glob.glob(E+'/*.webp')):
        n=os.path.basename(f)
        if n.startswith(('auto-','viaje-')):continue
        mejora(Image.open(f)).save(f'{S}/{n}',quality=88,method=5)
