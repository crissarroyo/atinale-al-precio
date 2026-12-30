"""Los autos del juego, con diseño propio. Cada uno se describe con contornos (de lado, de arriba) y se esculpe con distancias.
python autos.py CUAL SALIDA.npz [paso en metros]
x hacia adelante, y a los lados, z hacia arriba; en metros."""
import numpy as np,sys,math
from skimage import measure
from scipy.ndimage import gaussian_filter,map_coordinates
F=np.float32
def red(p,n=7):
    """Trazo cerrado [(x,z,radio)] con las esquinas redondeadas"""
    q=[];L=len(p)
    for i in range(L):
        a,b,c=[np.array(p[j%L][:2],float) for j in(i-1,i,i+1)];r=p[i][2] if len(p[i])>2 else .03
        u,w=a-b,c-b;lu,lw=np.linalg.norm(u),np.linalg.norm(w);k=max(1e-4,min(r,lu*.49,lw*.49));A=b+u/lu*k;B=b+w/lw*k
        for t in np.linspace(0,1,n):q.append(A*(1-t)**2+b*2*t*(1-t)+B*t*t)
    return np.array(q)
def dpol(P,U,V):
    """Distancia con signo a un polígono (adentro negativa) en una rejilla U,V del mismo tamaño"""
    d=np.full(U.shape,1e9,F);s=np.ones(U.shape,F);n=len(P)
    for i in range(n):
        ax,ay=P[i];bx,by=P[i-1];ex,ey=bx-ax,by-ay;wx,wy=U-ax,V-ay;h=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey+1e-12),0,1);dx,dy=wx-ex*h,wy-ey*h;d=np.minimum(d,dx*dx+dy*dy)
        c1=V>=ay;c2=V<by;c3=ex*wy>ey*wx;s=np.where((c1&c2&c3)|(~c1&~c2&~c3),-s,s)
    return (np.sqrt(d)*s).astype(F)
def smax(a,b,k):h=np.maximum(k-np.abs(a-b),0)/k;return np.maximum(a,b)+h*h*k*.25
def smin(a,b,k):return -smax(-a,-b,k)
def paso(x,a,b):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)

class Auto:
    def __init__(s,**k):
        s.__dict__.update(dict(lat=1.0,k1=.13,kg=.10,tum=.42,hombro=.10,faldon=.07,zancho=.62,clad=.0,bed=None,taza=None,scoop=0.,flare=.03,tipo='sedan',gplan=None,ks=.045,ribete=.0,bedy=.9,manijas=[],cromado=0,reja=.045,kf=.09,lineas=[],nervio=None,sig=1.4));s.__dict__.update(k)
        s.PL=red(s.lado);s.PG=red(s.cabina);esp=lambda p:red([q for q in p]+[(x,-y,r) for x,y,r in p[::-1] if y>0]);s.PT=esp(s.planta)
        g=s.gplan or [(x,y-.055,r) for x,y,r in s.planta];s.PGT=esp(g)
    def campo(s,x,y,z):
        """Distancias en puntos. x,y,z: 1D (rejilla) -> devuelve dict de volúmenes; y>=0"""
        X,Z=np.meshgrid(x,z,indexing='ij');A=dpol(s.PL,X,Z)[:,None,:];G=dpol(s.PG,X,Z)[:,None,:]
        X2,Y2=np.meshgrid(x,y,indexing='ij');T=dpol(s.PT,X2,Y2)[:,:,None];TG=dpol(s.PGT,X2,Y2)[:,:,None]
        z_=z[None,None,:];y_=y[None,:,None];x_=x[:,None,None]
        return s.junta(A,G,T,TG,x_,y_,z_,{k:dpol(red(p),X,Z)[:,None,:] for k,p in s.vlado.items()},s.frentes(y,z))
    def frentes(s,y,z):
        Y,Z=np.meshgrid(y,z,indexing='ij');return{k:dpol(red(p),Y,Z)[None,:,:] for k,p in s.vfrente.items()}
    def junta(s,A,G,T,TG,x,y,z,VL,VF):
        zz=z-s.zancho;b=s.belt
        tuck=np.where(zz>0,s.hombro*(zz/(b-s.zancho))**2,s.faldon*(np.minimum(0,zz+.08)/(s.zancho-.25))**2)
        L=smax(A,T+tuck,s.k1)
        # línea de carácter: un pliegue suave a lo largo de la puerta
        if s.linea:
            zl=s.linea[0]+s.linea[1]*x;L=L+s.linea[2]*np.exp(-((z-zl+.085)/.075)**2)*paso(x,s.linea[3],s.linea[3]+.3)*(1-paso(x,s.linea[4]-.3,s.linea[4]))*paso(y,.5,.7)
        if s.nervio:   # nervios del cofre
            y0,pe,al,x0,x1=s.nervio;L=L-al*np.exp(-((y-y0-pe*(x-x0))/.045)**2)*paso(x,x0,x0+.25)*(1-paso(x,x1-.45,x1))*paso(z,s.belt-.25,s.belt-.12)
        Gg=smax(G,TG+s.tum*(z-b)+.05*((z-b)/.5)**2,s.kg)
        # salpicaderas
        R=s.R;fl=1e9
        for wx in(s.ej[0],s.ej[1]):
            rr=np.sqrt((x-wx)**2+(z-s.zr)**2);c=smax(rr-(R+.10),np.abs(y-(s.via-.16+s.flare))-.16,.07);fl=np.minimum(fl,c)
        fl=np.maximum(fl,s.piso-z)
        C=smin(L,fl,s.kf);C=smin(C,Gg,s.ks)
        if s.bed:
            x0,x1,z0=s.bed;q=np.maximum(np.maximum(x0-x,x-x1),np.maximum(z0-z,y-s.bedy));C=smax(C,-q,.03)
        C=gaussian_filter(np.broadcast_to(C,(x.size,y.size,z.size)).astype(F),s.sig);entero=C
        for wx in(s.ej[0],s.ej[1]):
            rr=np.sqrt((x-wx)**2+(z-s.zr)**2);C=smax(C,-np.maximum(rr-(R+.05),.42-y),.022)
        # huecos para vidrios y luces
        vid=1e9
        for k,v in VL.items():vid=np.minimum(vid,np.maximum(v,.25-y))          # laterales
        for k,v in VF.items():
            if k=='par':vid=np.minimum(vid,np.maximum(v,s.xpar-x))
            elif k=='med':vid=np.minimum(vid,np.maximum(v,x-s.xmed))
        cab=np.maximum(Gg-.02,b-.10-z)
        prof=np.maximum(vid,-(entero+.045))
        carr=smax(C,-prof,.012)
        vidrio=np.maximum(np.maximum(entero+.013,vid-.03),-(entero+.06))
        out=dict(carr=carr,vidrio=vidrio)
        for k,v in VF.items():
            if k in('par','med'):continue
            m,lado=k.split('_')[0],k.split('_')[1][0];q=np.maximum(v,(s.xfre-x) if lado=='f' else (x-s.xtra))
            h=np.maximum(q,-(entero+.05));out['carr']=smax(out['carr'],-h,.010) if m not in('farin','calin') else out['carr']
            d={'faro':.004,'calav':.002,'parr':.032,'boca':.036,'niebla':.02,'farin':.018,'calin':.012,'placa':.012}[m];z1=np.maximum(np.maximum(entero+d+(0 if m not in('parr','boca') else .007*np.cos(z*2*math.pi/s.reja)),q-.02),-(entero+.055))
            nm={'faro':'faro','calav':'calavera','parr':'negro','boca':'negro','niebla':'negro','farin':'faro','calin':'calavera','placa':'placa'}[m];out[nm]=np.minimum(out.get(nm,1e9),z1)
        # molduras negras abajo
        if s.clad:
            c=np.maximum(out['carr']-.006,z-s.clad);cw=1e9
            for wx in(s.ej[0],s.ej[1]):
                rr=np.sqrt((x-wx)**2+(z-s.zr)**2);cw=np.minimum(cw,np.maximum(out['carr']-.008,rr-(R+.105)))
            out['negro']=np.minimum(out.get('negro',1e9),np.minimum(c,cw))
        # espejos
        ex,ey,ez=s.espejo;q=(np.abs((x-ex-.03)/.095)**3+np.abs((y-ey)/.115)**3+np.abs((z-ez)/.070)**3)**(1/3)-1;q=q*.08;q=smax(q,(ex-.035)-x,.02)
        br=np.maximum(np.maximum(np.abs(x-ex)-.03,np.abs(z-ez+.045)-.016),np.maximum(ey-.26-y,y-ey));out['espejo']=smin(q,br,.03)
        # fondo oscuro para que no se vea hueco
        out['fondo']=np.maximum(np.maximum(entero+.07,z-(b+.02)),s.piso+.02-z)
        for wx in(s.ej[0],s.ej[1]):out['fondo']=np.maximum(out['fondo'],-np.maximum(np.sqrt((x-wx)**2+(z-s.zr)**2)-(R+.035),.40-y))
        for px,pz in s.manijas:
            q=np.maximum(np.maximum(np.abs(x-px)-.085,np.abs(z-pz)-.0+0*x),-9);el=np.sqrt(((x-px)/.10)**2+((z-pz)/.017)**2+((entero+.0)/.022)**2);out['carr' if not s.cromado else 'cromo']=np.minimum(out.get('carr' if not s.cromado else 'cromo',1e9),(el-1)*.017)
        for f in s.extra:f(s,out,x,y,z,entero)
        return out

def rueda(R,an,estilo,h=.0055):
    """Llanta y rin, con el eje en y; la cara de afuera mira a +y"""
    m=R+.03;x=np.arange(-m,m,h,F);y=np.arange(-an/2-.03,an/2+.03,h,F);X,Y,Z=np.meshgrid(x,y,x,indexing='ij');r=np.sqrt(X*X+Z*Z);a=np.arctan2(Z,X)
    rr=R-estilo['perfil'];ll=smax(smax(r-R,np.abs(Y)-an/2,.05),rr-r,.012)
    ll=ll+.004*(np.abs(np.abs(r-(rr+.62*(R-rr)))<.004)*(np.abs(Y)>an*.3))
    sur=np.sin(a*46)*.0;ll=ll+np.where(np.abs(np.abs(Y)-.045)<.006,.006,0)*(r>R-.02)
    aro=np.maximum(np.abs(r-(rr-.012))-.016,np.abs(Y)-an/2+.012);aro=np.minimum(aro,np.maximum(np.abs(r-(rr-.05))-.05,np.abs(Y+an*.12)-an*.30+.0))  # cama del rin
    aro=np.maximum(aro,-(np.maximum(r-(rr-.03),-(Y+.02)+0*r)))
    n=estilo['n'];g=estilo.get('giro',0.);ca=estilo['cara']
    ang=(a+g*r/R)%(2*math.pi/n)-math.pi/n;w0,w1=estilo['w'];w=w0+(w1-w0)*np.clip(r/rr,0,1)
    d=np.abs(r*np.sin(ang))-w
    if estilo.get('doble'):
        s=estilo['doble'];d2=np.abs(np.abs(r*np.sin(ang))-s*np.clip(r/rr-.15,0,1)*.9)-w*.55;d=np.where(r>rr*.3,d2,d)
    yc=an/2-ca-.05*(1-(r/rr)**2)*estilo.get('conc',.6)
    ray=np.maximum(smax(d,np.abs(Y-yc+.012)-.018,.014),r-(rr-.008))
    cu=smax(r-.075,np.abs(Y-yc+.005)-.024,.02);rin=smin(ray,cu,.02);rin=np.minimum(rin,aro)
    ta=np.maximum(r-.032,np.abs(Y-yc-.018)-.008);bi=1e9
    for i in range(5):
        t=2*math.pi*i/5+.3;bi=np.minimum(bi,np.maximum(np.sqrt((X-.055*math.cos(t))**2+(Z-.055*math.sin(t))**2)-.008,np.abs(Y-yc-.016)-.008))
    fr=np.maximum(np.maximum(r-rr*.80,.06-r),np.abs(Y-yc+.075)-.012)
    fo=np.maximum(r-(rr-.03),np.abs(Y+an*.18)-.01)
    return x,y,{'llanta':ll,'rin':rin,'freno':fr,'tapa':np.minimum(ta,bi),'hueco':fo}

def malla(v,o,h):
    if not(v.min()<0<v.max()):return None
    v=np.pad(v,1,constant_values=.05).astype(F);p,f,n,_=measure.marching_cubes(v,0,spacing=(h,h,h),gradient_direction='ascent');return p+np.array(o)-h,f,n
def cinta(tr,vol,o,h,eje,w=.0045,alza=.0018,cierra=False,sent=1):
    """Raya fina pegada a la lámina: juntas de puertas, cofre y cajuela. eje: desde dónde se mira ('y' de lado, 'z' de arriba, 'x' de frente)"""
    P=red(tr) if cierra else np.array([q[:2] for q in tr],float);P=np.vstack([P,P[:1]]) if cierra else P
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];n=max(2,int(L[-1]/.02));t=np.linspace(0,L[-1],n);U=np.interp(t,L,P[:,0]);V=np.interp(t,L,P[:,1])
    ax='xyz'.index(eje);N=vol.shape[ax];s=(np.arange(N*2)/2.)[::-sent];pts=[]
    for u,v in zip(U,V):
        c=[(u-o[0])/h if eje!='x' else s,None,None]
        c[1]={'y':s,'z':(v-o[1])/h,'x':(u-o[1])/h}[eje];c[2]={'y':(v-o[2])/h,'z':s,'x':(v-o[2])/h}[eje]
        c=[np.broadcast_to(np.asarray(q,float),s.shape) for q in c];d=map_coordinates(vol,c,order=1,mode='nearest',cval=1);i=np.argmax(d<0)
        if d[i]>=0 or i==0:pts.append(None);continue
        f=d[i-1]/(d[i-1]-d[i]);q=[k[i-1]+(k[i]-k[i-1])*f for k in c];g=np.array([map_coordinates(vol,[[q[0]+a],[q[1]+b],[q[2]+e]],order=1)[0]-map_coordinates(vol,[[q[0]-a],[q[1]-b],[q[2]-e]],order=1)[0] for a,b,e in((1.5,0,0),(0,1.5,0),(0,0,1.5))]);g/=np.linalg.norm(g)+1e-9;pts.append((np.array(q)*h+o,g))
    p=[];nn=[];f=[]
    def corre(R):
        if len(R)<2:return
        A=np.array([r[0] for r in R]);G=np.array([r[1] for r in R]);T=np.gradient(A,axis=0);S=np.cross(T,G);S/=np.linalg.norm(S,axis=1)[:,None]+1e-9;b=len(p)
        for a,g,q in zip(A,G,S):p.extend([a+g*alza-q*w,a+g*alza+q*w]);nn.extend([g,g])
        for i in range(len(R)-1):f.extend([(b+2*i,b+2*i+1,b+2*i+3),(b+2*i,b+2*i+3,b+2*i+2)])
    R=[]
    for q in pts:
        if q is None or(R and np.linalg.norm(q[0]-R[-1][0])>.12):corre(R);R=[]
        if q is not None:R.append(q)
    corre(R);return np.array(p,float).reshape(-1,3),np.array(f,int).reshape(-1,3),np.array(nn,float).reshape(-1,3)
def junta_mallas(L):
    p=[];f=[];n=[];b=0
    for a,c,d in L:
        if len(a):p.append(a);f.append(c+b);n.append(d);b+=len(a)
    return np.vstack(p),np.vstack(f),np.vstack(n)
def espejo_y(q):p,f,n=q;return p*[1,-1,1],f[:,::-1],n*[1,-1,1]
def esculpe(a,h=.0125):
    x0,x1=a.lado_x;i0=6;x=np.arange(x0-.08,x1+.08,h,F);y=np.arange(-i0*h,a.lat+.16,h,F);z=np.arange(a.piso-.05,a.alto+.08,h,F);R={}
    ya=np.abs(y);D=a.campo(x,ya,z);sh=(len(x),len(y),len(z));o=np.array([x[0],y[0],z[0]],float)
    for k,v in D.items():
        v=np.broadcast_to(v,sh).astype(F)
        w=np.concatenate([v[:,:i0:-1],v[:,i0:]],1);y0=-(len(y)-1-i0)*h;q=malla(w,(x[0],y0,z[0]),h)
        if q:R[k]=q
    c=np.broadcast_to(D['carr'],sh).astype(F);Q=[]
    for eje,cie,sent,tr in a.lineas:
        q=cinta(tr,c,o,h,eje,cierra=cie,sent=sent)
        if len(q[0]):Q+=[q,espejo_y(q)]
    if Q:R['linea']=junta_mallas(Q)
    return R
