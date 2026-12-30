# empaca.py [auto...]: tres hojas de 12 vistas por pintura, una hoja de movimiento por modelo y la foto fija de cada una
from pinta import *
import io
OUT='./';D=OUT+'foro/autos/';os.makedirs(D,exist_ok=True)
LARGO=dict(march=3.86,corolla=4.63,sentra=4.65,kicks=4.37,cross=4.46,frontier=5.34,tacoma=5.41,z=4.41,supra=4.38,corvette=4.72)
P=dict(march=dict(azul='',rojo=((.62,.010,.026),2.4,1,0),gris=((.42,.43,.45),1.6,1,0)),
 corolla=dict(azul='',rojo=((.62,.008,.014),1.,1.,.34),plata=((.80,.80,.79),2.3,1.,0)),
 sentra=dict(bronce='',rojo='NBL',gris='KAD'),kicks=dict(azul='',rojo='NBL',blanca='QAC'),cross=dict(blanca=''),
 frontier=dict(verde='',blanca='QAK',gris='KBY'),tacoma=dict(azul='',blanca=((.86,.86,.85),1.5,1,0),naranja=((.75,.10,.005),1.35,1,0)),
 z=dict(rojo='',azul='RCB'),supra=dict(blanco='',negro='d24'),corvette=dict(rojo='',blanco='g8g',naranja='g26'))
Q=6
def recto(k):
    a=k[...,3:];c=np.where(a>.002,k[...,:3]/np.maximum(a,.002),0);return (np.clip(np.dstack([c,a]),0,1)*255).round().astype(np.uint8)
def piso(k,maciza=False):
    # la sombra que trae la foto pasa de gris a negra; no toca vidrios (van arriba) ni orillas
    a=k[...,3];s=(a<.93).astype(np.float32);h=k.shape[0];y=np.arange(h)[:,None]/h
    w=smooth(cv2.blur(s,(9,9)),.55,.85)*s*smooth(y,.60,.66);w=cv2.GaussianBlur(w.astype(np.float32),(0,0),.7);k=k.copy()
    # y lo que en la foto es sombra maciza (gris liso pegado a la sombra)
    v=k[...,:3].max(-1);d=np.abs(v-cv2.blur(v,(5,5)));g=((v>.155)&(v<.50)&(d<.035)&(a>=.80)&(y>.70)).astype(np.uint8)
    z=cv2.dilate(((cv2.blur(((a>.12)&(a<.93)).astype(np.float32),(5,5))>.6)&(y>.70)).astype(np.uint8),np.ones((9,9)));_,l=cv2.connectedComponents(g,connectivity=4);q=np.isin(l,[i for i in np.unique(l[z>0]) if i]).astype(np.float32)
    q=cv2.GaussianBlur(cv2.dilate(q,np.ones((5,5))),(0,0),1.);w=np.maximum(w,np.clip(q*1.3,0,1)*np.clip(1-.10/np.maximum(v,.1),0,1)*smooth(y,.70,.76)) if maciza else w
    k[...,:3]*=(1-w[...,None]);return k
def main(L):
    J=json.load(open(D+'autos.json')) if os.path.exists(D+'autos.json') else {}
    for a in L:
        z=np.load(a+'.npz');x0,x1,y0,y1=map(int,z['c']);w,h=x1-x0,y1-y0;n=N[a]
        F=z['F'].astype(np.float32);M=z['M'].astype(np.float32);tw,th=w//Q,h//Q;sx,sy=np.abs(F[:,[0,2]]).max(),np.abs(F[:,[1,3]]).max()
        fl=np.zeros((th*((n*2+5)//6),tw*6,3),np.uint8)
        for k in range(n):
            r=lambda c:cv2.resize(c,(tw,th),interpolation=cv2.INTER_AREA);e=lambda c,s:np.clip(127.5+c/s*127.5,0,255).round()
            T=[np.dstack([e(r(F[k,0]),sx),e(r(F[k,2]),sx),r(M[k])*255]),np.dstack([e(r(F[k,1]),sy),e(r(F[k,3]),sy),np.zeros((th,tw))])]
            for j in(0,1):
                q=k*2+j;fl[q//6*th:q//6*th+th,q%6*tw:q%6*tw+tw]=T[j]
        Image.fromarray(fl).save(D+a+'.webp',lossless=True,quality=100,method=6)
        R0=None;tam=[]
        s,r,Y=ajuste(a);O=np.array(orden(a))-1;p,X,Yy=corre(a);side=(Y[O[n//4],2]+Y[O[3*n//4],2])/2;ab=[Y[O[k],1]-Yy[k]+60-y0 for k in range(n)]
        J[a]=dict(n=n,w=w,h=h,tw=tw,th=th,px=600-x0,ab=round(float(np.mean([ab[n//4],ab[3*n//4]])),1),lado=round(float(side)),sx=round(float(sx),3),sy=round(float(sy),3),L=LARGO[a])
        for c,v in P[a].items():
            if isinstance(v,str):R=cuadros(a,v)[:,y0:y1,x0:x1]
            else:
                if R0 is None:R0=cuadros(a)[:,y0:y1,x0:x1]
                R=np.array([cambia(a,k,*v)[0] for k in R0])
            if a in('cross','frontier','kicks','z'):R=np.array([piso(k,a=='cross') for k in R])
            for b in range((n+11)//12):
                H=np.zeros((h*6,w*2,4),np.uint8)
                for j in range(12):
                    if b*12+j<n:H[j//2*h:j//2*h+h,j%2*w:j%2*w+w]=recto(R[b*12+j])
                f=f'{D}{a}-{c}-{b}.webp';Image.fromarray(H,'RGBA').save(f,quality=84,alpha_quality=90,method=4);tam.append(os.path.getsize(f)//1024)
            k=round(n*.115);u=R[k];A=u[...,3]>.5;ys=np.where(A.any(1))[0];xs=np.where((u[...,3]>.12).any(0))[0];u=u[max(0,ys[0]-4):min(h,ys[-1]+16),max(0,xs[0]-4):xs[-1]+5]
            Image.fromarray(recto(u),'RGBA').save(f'{OUT}productos/auto-{a}-{c}.webp',quality=88,method=6)
        print(a,w,h,'mov',os.path.getsize(D+a+'.webp')//1024,'KB hojas',tam,J[a],flush=True)
        json.dump(J,open(D+'autos.json','w'),separators=(',',':'))
main(sys.argv[1:] or list(P))
