# hace.py auto : alinea, saca flujos entre vistas y guarda en npz
import sys;sys.path.insert(0,'/tmp/w/fl')
from prep import *;from rife import *
FR=dict(march=(3,-1),sentra=(4,-1),kicks=(4,-1),frontier=(4,-1),z=(4,-1),corolla=(1,1),cross=(1,1),tacoma=(1,1),supra=(1,1),corvette=(28.5,1))
def orden(a):
    n=N[a];f,s=FR[a];return [int((f-1+s*k)//1%n)+1 for k in range(n)]   # k=0 frente; luego la trompa va hacia la izquierda
def corre(a):
    s,r,Y=ajuste(a);c=s+r;n=N[a];O=np.array(orden(a))-1;q=n//4
    p=(c[O[0]]+c[O[n//2]])/2 if a!='corvette' else 560
    t=np.arange(n)*2*np.pi/n + (0 if a!='corvette' else 0)
    if a=='corvette': t=(np.arange(n)+0.0)*2*np.pi/n
    dx=(c[O[q]]-c[O[3*q]])/2;dy=(Y[O[q],1]-Y[O[3*q],1])/2
    return p,np.sin(t)*dx,np.sin(t)*dy
def cuadros(a,pint=''):
    p,X,Yy=corre(a);O=orden(a);R=[];P=60
    for k,i in enumerate(O):
        im=abre(a,pint,i);h,w=im.shape[:2]
        M=np.float32([[1,0,600-p-X[k]],[0,1,P-Yy[k]]]);R.append(np.clip(cv2.warpAffine(im,M,(1200,h+2*P),flags=cv2.INTER_CUBIC),0,1))
    R=np.array(R);R[...,:3]=np.minimum(R[...,:3],R[...,3:])
    return R
def recorte(R):
    A=R[...,3].max(0)>.02;ys=np.where(A.any(1))[0];xs=np.where(A.any(0))[0];m=max(600-xs[0],xs[-1]-600)+8
    return max(0,600-m),min(1200,600+m),max(0,ys[0]-6),min(R.shape[1],ys[-1]+8)
if __name__=='__main__':
    a=sys.argv[1];R=cuadros(a);x0,x1,y0,y1=recorte(R);R=R[:,y0:y1,x0:x1];n=len(R);print(a,R.shape,flush=True)
    net=red(th=4);F=[];M=[]
    G=[r[...,:3]+.5*(1-r[...,3:]) for r in R]
    for k in range(n):
        f,m,o=flujo(net,G[k],G[(k+1)%n]);F.append(f);M.append(m)
    np.savez('/tmp/w/fl/'+a+'.npz',F=np.array(F,np.float16),M=np.array(M,np.float16),c=(x0,x1,y0,y1));print('flujo max',np.abs(F).max())
