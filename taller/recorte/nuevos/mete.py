import re,os,sys,numpy as np
from PIL import Image
sys.path.insert(0,'/tmp/w/n');from tabla import R
REPO='./';FU={'listerine','vajilla'}|set(sys.argv[1:])
T=dict(P='El Palacio de Hierro',F='Farmacias del Ahorro',D='Dax',S='Del Sol')
MANO={}   # apoyo a mano: id:(base,eje)
try:exec(open('/tmp/w/n/mano.py').read())
except FileNotFoundError:pass
s=open(REPO+'productos.js').read();s=re.sub(r"\n /\* Palacio.*?(?=\n /\* Autos:)","",s,flags=re.S)
o=["\n /* Palacio de Hierro y farmacias: cod es la clave del producto en palaciodehierro.com */"];tot=0
for i,n,d,p,cm,t,c in R:
    if i in FU:continue
    I=Image.open(f'/tmp/w/s2/f/{i}.png');a=np.asarray(I)[...,3];b=Image.fromarray(((a>20)*255).astype(np.uint8)).getbbox();I=I.crop(b)
    al=np.asarray(I)[...,3]>120;H,W=al.shape;xs=np.where(al[int(H*.965):].any(0))[0];x0,x1=xs.min()/W,(xs.max()+1)/W;ba,ej=MANO.get(i,(round(min(.99,max(.12,x1-x0)),2),round((x0+x1)/2,2)))
    f=REPO+f'productos/{i}.webp';I.save(f,quality=90,alpha_quality=95,method=6);tot+=os.path.getsize(f)
    q=lambda z:z.replace("'","\\'");l=f" {{id:'{i}',nombre:'{q(n)}',det:'{q(d)}',precio:{p},cm:{cm},base:{ba}"+(f",eje:{ej}" if abs(ej-.5)>.03 else '')+f",tienda:'{T[t]}'"+(f",cod:'{c}'" if t=='P' else f",liga:'{c}'" if c else '')+'},'
    o.append(l);print(f'{i:22}{W}x{H} base {ba} eje {ej}')
k=s.index('\n /* Autos:');s=s[:k]+'\n'.join(o)+s[k:]
s=s.replace("liga:/^https/.test(p.liga)?p.liga:L+p.liga","liga:p.liga?/^https/.test(p.liga)?p.liga:L+p.liga:''")
open(REPO+'productos.js','w').write(s);print(len(o)-1,tot//1024,'KB')
