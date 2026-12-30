"""Quita el fondo blanco de una foto de tienda y afina la orilla. Uso: recorta.py entrada.png salida.webp [alto] [zonas.json]
zonas.json (opcional): vidrio = polígonos que dejan ver el fondo, en fracción de la foto original; corta = polígonos que se quitan, en fracción del recorte; umbral = qué tan oscuro cuenta como producto; silueta = {mas,menos} polígonos en pixeles."""
import cv2,numpy as np,sys,json
from scipy import ndimage as ni
def suave(x,a,b):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def recorta(I,vid=None,umbral=.05,sil=None):
    h,w=I.shape[:2];d=cv2.GaussianBlur((1-I).max(2),(0,0),1.0)
    m=d>umbral
    lab,n=ni.label(~m)
    for k in range(1,n+1):          # huecos: solo se quedan los grandes y de veras blancos (el asa)
        z=lab==k;ar=z.sum()
        toca=z[0].any() or z[-1].any() or z[:,0].any() or z[:,-1].any()
        if not toca and (umbral>.05 or not(ar>h*w*.003 and np.median(d[z])<.015)):m|=z
    lab,n=ni.label(m);m=lab==1+np.argmax(ni.sum(m,lab,range(1,n+1)))
    k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7));u=m.astype(np.uint8)
    u=cv2.morphologyEx(cv2.morphologyEx(u,cv2.MORPH_OPEN,k),cv2.MORPH_CLOSE,k)
    s=cv2.GaussianBlur(u.astype(np.float32),(0,0),4.0)>.5
    if sil:   # contorno a mano: 'mas' suma lo que la foto blanca se comió, 'menos' quita sombras
        for q,v in(('mas',1),('menos',0)):
            for p in sil.get(q,[]):
                z=np.zeros((h,w),np.uint8);cv2.fillPoly(z,[np.int32(p)],1);s=(s|(z>0)) if v else (s&(z==0))
    sd=ni.gaussian_filter(ni.distance_transform_edt(s)-ni.distance_transform_edt(~s),1.0)
    A=suave(sd,1.0,3.6)
    den=sd>7;ix=ni.distance_transform_edt(~den,return_distances=False,return_indices=True)
    J=cv2.GaussianBlur(I,(0,0),1.5)[ix[0],ix[1]];t=suave(sd,2.0,7.0)[...,None]
    claro=np.clip((I.mean(2)-J.mean(2))/.08,0,1)[...,None]   # solo donde la orilla quedó más blanca que el producto
    F=I*(1-claro*(1-t))+J*claro*(1-t)
    if vid:
        z=np.zeros((h,w),np.float32)
        for p in vid:cv2.fillPoly(z,[np.int32(np.array(p)*[w,h])],1.)
        z=cv2.GaussianBlur(z,(0,0),2.5);dd=(1-I).max(2)
        borde=1-suave(sd,3,16)
        a=np.clip(.30+.70*suave(dd,.12,.42)+.34*borde+.45*suave(I.min(2),.955,.99),0,1)
        G=np.clip((I-(1-a[...,None])*.55)/(1-(1-a[...,None])*.55),0,1)*np.array([1.0,.985,.95])
        F=F*(1-z[...,None])+G*z[...,None];A=A*(1-z+z*a)
    return np.dstack([F,A]).clip(0,1)
if __name__=='__main__':
    from PIL import Image
    I=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32)[...,::-1]/255
    Z=json.load(open(sys.argv[4])) if len(sys.argv)>4 else {}
    R=recorta(I,Z.get('vidrio'),Z.get('umbral',.05),Z.get('silueta'))
    ys,xs=np.where(R[...,3]>.02);R=R[max(ys.min()-3,0):ys.max()+4,max(xs.min()-3,0):xs.max()+4]
    H=int(sys.argv[3]) if len(sys.argv)>3 else 1000
    P=R.copy();P[...,:3]*=P[...,3:];W=round(R.shape[1]*H/R.shape[0]);P=cv2.resize(P,(W,H),interpolation=cv2.INTER_AREA)
    C=P[...,:3]/np.maximum(P[...,3:],1e-3)
    if Z.get('corta'):   # sombra que ya traía la foto debajo del producto
        q=np.zeros((H*4,W*4),np.uint8);cv2.fillPoly(q,[np.int32(np.array(p)*[W*4,H*4]) for p in Z['corta']],255);q=cv2.GaussianBlur(cv2.resize(q,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),.7);P[...,3]*=1-q
    o=np.dstack([C[...,::-1],P[...,3]]).clip(0,1);Image.fromarray((o*255+.5).astype(np.uint8)).save(sys.argv[2],quality=88,alpha_quality=95,method=6,exact=True)
