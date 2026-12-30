"""Pasa la luz calculada (npy) a WebP ligeros: luz.py ENTRADA SALIDA. Se guarda la raíz de luz/tope; la página la eleva al cuadrado."""
import numpy as np,cv2,sys,json,gzip
from PIL import Image
from scipy import ndimage
E,S=sys.argv[1:3];TOPE=dict(todo=4,piso=None,muro=None,ciclo=None,telon=3);tam=dict(todo=3072,piso=512,muro=512,ciclo=256,telon=1024);t={}
for n in TOPE:
    a=np.load(f'{E}/{n}.npy');T=TOPE[n] or float(np.percentile(a,99.8));t[n]=round(T,3)
    m=a.sum(2)>0
    if n in('todo','telon'):   # rellena lo vacío con el vecino, para que no se cuele negro en las orillas
        ix=ndimage.distance_transform_edt(~m,return_distances=False,return_indices=True);a=a[ix[0],ix[1]]
    e=np.sqrt(np.clip(a/T,0,1)).astype(np.float32)
    k=dict(todo=(9,.07,3),telon=(9,.05,3)).get(n)
    e=cv2.bilateralFilter(e,*k) if k else cv2.GaussianBlur(e,(0,0),3 if n!='muro' else 2)
    if n=='todo':e=cv2.bilateralFilter(e,7,.04,3)
    h,w=e.shape[:2]
    if w!=tam[n]:e=cv2.resize(e,(tam[n],round(h*tam[n]/w)),interpolation=cv2.INTER_AREA)
    r=np.random.default_rng(1).random(e.shape)-.5
    Image.fromarray(np.clip(e*255+.5+r*.4,0,255).astype(np.uint8)).save(f'{S}/luz-{n}.webp',quality=82,method=6)
j=json.load(open(f'{E}/foro.json'));j['_tope']=t;json.dump(j,open(f'{S}/foro.json','w'),separators=(',',':'));open(f'{S}/foro.bin.gz','wb').write(gzip.compress(open(f'{E}/foro.bin','rb').read(),9,mtime=0))
