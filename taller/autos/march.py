# March: del fondo blanco a transparente, con su sombra; al mismo tamaño de cuadro que los demás
import json,numpy as np,cv2,os
from PIL import Image
j=json.load(open('/tmp/w/march/xy.json'));E=1565/1090
# lienzo comun en pixeles de captura: x de 350 a 1600, y de 215 a 740
W,H=int(1250*E),int(525*E)
for f in range(36):
    im=np.asarray(Image.open(f'/tmp/w/march/{f:02d}.png').convert('RGB')).astype(np.float32)
    m=np.asarray(Image.open(f'/tmp/w/marchm/{f:02d}.png')).astype(np.float32)/255
    m=np.clip((m-.12)/.76,0,1)
    lz=np.full((H,W,3),255,np.float32);mz=np.zeros((H,W),np.float32)
    x=round((j['x'][str(f)]-350)*E);y=round((j['y'][str(f)]-215)*E)
    h=min(im.shape[0],H-y);w=min(im.shape[1],W-x);lz[y:y+h,x:x+w]=im[:h,:w];mz[y:y+h,x:x+w]=m[:h,:w]
    s=1-lz.min(2)/255;s[s<.012]=0
    a=np.maximum(mz,s)
    p=lz/255-(1-a)[...,None]   # premultiplicado
    p=np.clip(p,0,a[...,None])
    k=np.dstack([p,a]);k=cv2.resize(k,(1120,round(H*1120/W)),interpolation=cv2.INTER_AREA)
    a=k[...,3];c=np.where(a[...,None]>.004,k[...,:3]/np.maximum(a,1e-3)[...,None],0)
    o=(np.clip(np.dstack([c,a]),0,1)*255).round().astype(np.uint8);h=o.shape[0]
    z=np.zeros((390,1120,4),np.uint8);
    if f==0:print(h)
    t=max(0,h-390);q=o[:390] if h>=390 else o;z[:q.shape[0]]=q
    Image.fromarray(o,'RGBA').save(f'/tmp/w/march/c{f:02d}.png')
