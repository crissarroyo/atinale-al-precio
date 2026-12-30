"""Reflejo de estudio: noche azul con difusores cálidos arriba y tiras de color a los lados. mundo.py SALIDA.webp"""
import numpy as np,cv2,sys
from PIL import Image
H,W=256,512;v,u=np.mgrid[0:H,0:W].astype(np.float32);v/=H;u=(u/W+.5)%1-.5   # u=0: hacia el público
c=np.zeros((H,W,3),np.float32)
c[:]=np.where(v[...,None]<.5,np.array([.035,.03,.16])*(1.2-v[...,None]),np.array([.10,.04,.22])*(v[...,None]*.9))
def caja(u0,u1,v0,v1,col,b=.012):
    m=1/(1+np.exp(-(u-u0)/b*2))/(1+np.exp((u-u1)/b*2))/(1+np.exp(-(v-v0)/b*2))/(1+np.exp((v-v1)/b*2));global c;c+=m[...,None]*np.array(col)
for a in(-.23,-.075,.075,.23):caja(a-.055,a+.055,.17,.30,[1.,.93,.80])
for a in(-.155,0,.155):caja(a-.02,a+.02,.36,.40,[.75,.62,.42],.006)
caja(-.40,-.36,.25,.62,[.9,.15,.45]);caja(.36,.40,.25,.62,[.15,.55,.95])
caja(-.5,.5,.60,.63,[.28,.18,.34],.01)
s=np.where(c<.0031308,c*12.92,1.055*np.clip(c,0,1)**(1/2.4)-.055);s=cv2.GaussianBlur(s,(0,0),1.5)
Image.fromarray((np.clip(s,0,1)*255).astype(np.uint8)).save(sys.argv[1],quality=88)
