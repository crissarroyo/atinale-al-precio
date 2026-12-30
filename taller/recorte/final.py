# compone el recorte final: afina la orilla contra el fondo blanco y le quita el color del fondo. final.py [ids]; escribe f/ID.png
import sys,os,glob,numpy as np,cv2
D='/tmp/w/seg';os.makedirs(D+'/f',exist_ok=True)
def afina(I,m,B=9):
    I=I.astype(np.float32);a=m.astype(np.float32)/255
    dura=(a>.5).astype(np.uint8)
    # color del fondo cerca de la orilla
    fuera=(cv2.dilate((a>.02).astype(np.uint8),np.ones((9,9)))==0).astype(np.uint8)
    fuera[:22]=0
    W=np.full_like(I,255.)
    if fuera.sum()>500:
        _,lab=cv2.distanceTransformWithLabels(1-fuera,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
        ys,xs=np.where(fuera);col=np.zeros((lab.max()+1,3),np.float32);col[lab[ys,xs]]=I[ys,xs];W=cv2.blur(col[lab],(9,9))
    dentro=cv2.distanceTransform(dura,cv2.DIST_L2,5)
    nuc=(dentro>B).astype(np.uint8)
    if nuc.sum()<50:return I,a
    d,lab=cv2.distanceTransformWithLabels(1-nuc,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    ys,xs=np.where(nuc);col=np.zeros((lab.max()+1,3),np.float32)
    S=cv2.medianBlur(np.clip(I,0,255).astype(np.uint8),5).astype(np.float32)
    col[lab[ys,xs]]=S[ys,xs];F=col[lab]
    V=W-F;n=(V**2).sum(2);a2=np.clip(((W-I)*V).sum(2)/np.maximum(n,1),0,1)
    w=np.clip((np.sqrt(n)-60)/90,0,1)             # solo donde el producto no es blanco
    lej=(np.abs(I-F).max(2)>np.abs(I-W).max(2))   # y donde el pixel se parece mas al fondo que al producto
    res=np.sqrt(((I-(a2[...,None]*F+(1-a2[...,None])*W))**2).sum(2))   # si el color no es mezcla de producto y fondo, es detalle: no tocar
    banda=(d<B+7)&(d>0)&(dentro<5)&(res<34)
    nueva=np.where(banda&lej,np.minimum(a,a2*w+a*(1-w)),a)
    nueva=np.where(a<.04,0,nueva)
    A=np.maximum(nueva,1e-3)[...,None]
    C=(I-(1-A)*W)/A;C=np.where(A<.995,np.clip(C,0,255),I)
    # donde casi no hay alfa el color sale ruidoso: tomar el de adentro
    t=np.clip((A-.25)/.35,0,1);C=C*t+F*(1-t)
    return C,nueva
if __name__=='__main__':
    L=sys.argv[1:] or [os.path.basename(p)[:-4] for p in sorted(glob.glob(D+'/o/*.png'))]
    for n in L:
        I=cv2.imread(f'{D}/o/{n}.png')[:,:,:3];p=f'{D}/mm/{n}.png'
        if not os.path.exists(p):p=f'{D}/m/{n}.png'
        if not os.path.exists(p):print('falta',n);continue
        m=cv2.imread(p,0);m[:20]=0
        C,a=afina(I,m)
        if n not in ('moto-italika','motobici-electrica','scooter-electrico','ventilador-pedestal','batidora-hamilton-beach','calefactor-rca'):a=cv2.medianBlur((a*255).astype(np.uint8),5)/255.   # sin puntitos en la orilla
        if n in ('xbox-series-s','playstation-5','zucaritas','nintendo-switch-2','galletas-marias','galletas-chokis','galletas-saladitas','galletas-oreo','galletas-principe','galletas-canelitas','galletas-emperador','choco-krispis','monopoly','galletas-macma','leche-lala','leche-clavel','galaxy-a06','galaxy-s26','aceitunas-serpis','bocina-soundcore'):a=m/255.;C=I.astype(np.float32)   # blanco sobre blanco: manda la mascara hecha a mano
        g=f'{D}/g/{n}.png'
        if os.path.exists(g):   # vidrio y plastico: lo blanco deja ver lo de atras, los reflejos y las lineas se quedan
            t=(cv2.imread(g,0)/255.)[...,None];pb=.42;Z=I.astype(np.float32);osc=1-Z.min(2,keepdims=True)/255
            av=np.clip(pb+osc*1.6,0,1);cv=np.clip((Z-(1-av)*250)/np.maximum(av,.05),0,255)
            A=a[...,None];cc=np.clip(cv,0,255)*t+C*(1-t);C=cc;a=(A*(av*t+(1-t)))[...,0]
        cv2.imwrite(f'{D}/f/{n}.png',np.dstack([np.clip(C,0,255),a*255]).round().astype(np.uint8))
