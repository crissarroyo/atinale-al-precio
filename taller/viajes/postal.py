"""Arma las postales de los viajes: foto real + nombre del lugar. postal.py CARPETA_FOTOS TTF900 TTF700 SALIDA"""
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
F,N9,N7,S=sys.argv[1:5]
# id: nombre, renglón chico, lado del nombre
P={'cancun':('CANCÚN','Quintana Roo, México','a'),'cabos':('LOS CABOS','Baja California Sur, México','b'),'punta':('PUNTA CANA','República Dominicana','b'),'vallarta':('PUERTO VALLARTA','Jalisco, México','b'),
'nueva':('NUEVA YORK','Estados Unidos','b'),'vegas':('LAS VEGAS','Nevada, Estados Unidos','a'),'europa':('EUROPA','Nueve ciudades','a')}
def letra(d,x,y,t,f,sep,c):
    for q in t:d.text((x,y),q,font=f,fill=c,anchor='ls');x+=f.getlength(q)+sep
    return x-sep
for i,(n,s,l) in P.items():
    I=Image.open(f'{F}/{i}.png').convert('RGB');W,H=I.size;k=W/1400;a=np.asarray(I).astype(np.float32)/255
    a=np.clip(a+(a-a*a)*(2*a-1)*.12,0,1);y=np.linspace(0,1,H)[:,None];x=np.linspace(0,1,W)[None]   # contraste leve
    # sombra suave solo detrás del nombre
    v=np.clip((y-.52)/.48,0,1)**1.5 if l=='b' else np.clip((.46-y)/.46,0,1)**1.5
    som=v*(1-.45*np.clip((x-.45)/.55,0,1))*.72;a=a*(1-som[...,None])+np.array([.02,.03,.09])*som[...,None]
    I=Image.fromarray((a*255).round().astype(np.uint8));z=3;m=int(112*k)
    G=Image.new('L',(W*z,H*z));d=ImageDraw.Draw(G);t=(128 if len(n)<12 else 108)*k;f=ImageFont.truetype(N9,int(t*z));g=ImageFont.truetype(N7,int(35*k*z))
    base=H-m*.98 if l=='b' else m*.8+t*.74+(62 if 'Ú' in n else 50)*k
    letra(d,m*z,base*z,n,f,-1.5*k*z,255);letra(d,(m+4*k)*z,(base-t*.74-(38 if 'Ú' in n else 26)*k)*z,s.upper(),g,4.2*k*z,255)
    G=G.resize((W,H),Image.LANCZOS)
    b=G.filter(ImageFilter.GaussianBlur(12*k)).point(lambda v:int(v*.55));I.paste((4,8,24),(0,int(3*k)),b);I.paste((255,255,255),(0,0),G)
    B=Image.new('L',(W*2,H*2));q=int(48*k)*2;ImageDraw.Draw(B).rounded_rectangle((q,q,W*2-q,H*2-q),int(16*k)*2,outline=235,width=int(3.2*k*2));B=B.resize((W,H),Image.LANCZOS)
    I.paste((255,255,255),(0,0),B);I.save(f'{S}/viaje-{i}.webp',quality=88,method=6)
