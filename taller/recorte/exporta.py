# pasa f/ a productos/ID.webp y recalcula base y eje. exporta.py [--aplica]
import sys,re,os,glob,numpy as np
from PIL import Image
# apoyo a mano: objetos en perspectiva o con varias piezas (ancho del apoyo y su centro, en fraccion del ancho de la foto)
MANO={'aspiradora-koblenz-wd':(.9,.5),'aspiradora-koblenz':(.8,.45),'colchon-bio-mattress':(.95,.5),'detergente-roma':(.92,.47),'huevo-san-juan':(.9,.5),'moto-italika':(.85,.5),'motobici-electrica':(.85,.45),
'nintendo-switch-2':(.98,.5),'plancha-tfal':(.88,.55),'tostador-oster':(.92,.5),'xbox-series-s':(.9,.52),'galletas-arcoiris':(.94,.5),'calefactor-rca':(.8,.5),'batidora-hamilton-beach':(.8,.47),'sandwichera-black-decker':(.8,.5),
'caja-truper':(.92,.5),'scooter-electrico':(.88,.5),'olla-presto':(.55,.4),'karaoke-toy-story':(.98,.5),'playstation-5':(.98,.5),'horno-hamilton-beach':(.9,.5),'sardina-calmex':(.9,.5),'extractor-hamilton-beach':(.86,.48),'licuadora-oster-roja':(.86,.45)}
import os;R=os.environ.get('REPO','./');src=open(R+'productos.js').read();ap='--aplica' in sys.argv;tot=0
for p in sorted(glob.glob('/tmp/w/seg/f/*.png')):
    n=os.path.basename(p)[:-4];I=Image.open(p);a=np.asarray(I)[...,3];b=Image.fromarray(((a>20)*255).astype(np.uint8)).getbbox();I=I.crop(b)
    al=np.asarray(I)[...,3]>120;H,W=al.shape;xs=np.where(al[int(H*.965):].any(0))[0];x0,x1=xs.min()/W,(xs.max()+1)/W;ba=round(min(.99,max(.12,x1-x0)),2);ej=round((x0+x1)/2,2)
    if n in MANO:ba,ej=MANO[n]
    m=re.search(r"^ \{id:'"+re.escape(n)+r"'.*$",src,re.M)
    if not m:print('sin renglon',n);continue
    l=m.group(0);vb=float(re.search(r'base:([\d.]+)',l).group(1));ve=re.search(r'eje:([\d.]+)',l);ve=float(ve.group(1)) if ve else .5
    A=Image.open(R+f'productos/{n}.webp')
    if abs(vb-ba)>.06 or abs(ve-ej)>.05 or abs(A.width/A.height/(W/H)-1)>.05:print(f'{n:26} base {vb}->{ba} eje {ve}->{ej} prop {A.width/A.height:.2f}->{W/H:.2f}')
    if ap:
        I.save(f'{R}productos/{n}.webp',quality=90,alpha_quality=95,method=6);tot+=os.path.getsize(f'{R}productos/{n}.webp')
        l2=re.sub(r',eje:[\d.]+','',l);l2=re.sub(r'base:[\d.]+',f'base:{ba}'+(f',eje:{ej}' if abs(ej-.5)>.03 else ''),l2);src=src.replace(l,l2)
if ap:open(R+'productos.js','w').write(src);print(tot//1024,'KB')
