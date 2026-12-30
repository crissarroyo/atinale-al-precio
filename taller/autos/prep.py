# Prepara cada modelo: centra el auto en todas las vistas (que no se meza al girar) y deja un lienzo común
import numpy as np,cv2,json,sys,os
from PIL import Image
N=dict(march=36,corolla=36,sentra=36,kicks=36,cross=36,frontier=36,tacoma=36,z=36,supra=36,corvette=30)
def abre(a,p,i):
    f=f'/tmp/w/march/c{i%36:02d}.png' if a=='march' else f'/tmp/w/vi/{a}{"."+p if p else ""}-{i:02d}.png'
    k=np.asarray(Image.open(f)).astype(np.float32)/255;k[...,:3]*=k[...,3:];return k
def ajuste(a):
    n=N[a];C=[];Y=[]
    for i in range(1,n+1):
        A=abre(a,'',i)[...,3]>.965;A=cv2.morphologyEx(A.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)))
        xs=np.where(A.sum(0)>8)[0];ys=np.where(A.sum(1)>12)[0];C.append((xs[0]+xs[-1])/2);Y.append((ys[0],ys[-1],xs[-1]-xs[0]))
    t=np.arange(1,n+1)*2*np.pi/n;C=np.array(C);Y=np.array(Y,float)
    B=np.stack([np.ones(n)]+[f(k*t) for k in(1,2,3) for f in(np.cos,np.sin)],1)
    q=np.linalg.lstsq(B,C,rcond=None)[0];s=B@q
    return s,C-s,Y
if __name__=='__main__':
    for a in (sys.argv[1:] or N):
        s,r,Y=ajuste(a);print(a,'centro',round(s.min()),round(s.max()),'resto',round(np.abs(r).max(),1),'arriba',Y[:,0].min(),Y[:,0].max(),'abajo',Y[:,1].min(),Y[:,1].max(),'ancho',Y[:,2].min(),Y[:,2].max(),'angosto en',Y[:,2].argsort()[:4]+1)
