# pinta.py: cambia solo la pintura. Cada punto se separa en pintura (base P) y brillo blanco; se cambia la base y el brillo queda igual
import sys;sys.path.insert(0,'/tmp/w/fl')
from hace import *
BASE=dict(march=((.030,.055,.62),),corolla=((.25,.32,.52),),tacoma=((.06,.52,.72),))
def lin(c):return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def srg(c):c=np.clip(c,0,1);return np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
def cambia(a,k,P2,gan=1.,bri=1.,rico=0):
    al=k[...,3:];C=lin(np.where(al>.004,k[...,:3]/np.maximum(al,.004),0))
    P=np.array(MED[a],np.float32);P=P/P.max();W=np.ones(3,np.float32)
    G=np.array([[P@P,P@W],[P@W,W@W]]);I=np.linalg.inv(G);v=np.stack([C@P,C@W],-1)@I.T
    d=np.maximum(v[...,0],0);s=np.maximum(v[...,1],0)
    d_,s_=d,s
    if a=='corolla':
        # pintura con poco color: el reparto se suaviza para que no salgan manchas
        q=((d>.0)&(al[...,0]>.98)&(d/(C.max(-1)+.01)>.12)&(C.max(-1)>.015)).astype(np.float32);B=lambda x:cv2.GaussianBlur(x,(0,0),7)
        rr=B((d/(C.max(-1)+.01)*q).astype(np.float32))/(B(q)+1e-4);on=smooth(B(q),.25,.6);y=(d*P.max()+s)
        fr=np.clip(np.where(C.max(-1)>.45,d/(C.max(-1)+.01),rr),0,1);fr=cv2.GaussianBlur(fr.astype(np.float32),(0,0),1.5);d0,s0=d,s;d=fr*(C.max(-1)+.01)*on+d*(1-on);s=np.maximum(C.max(-1)-d,0)*on+s*(1-on);
        if rico: y=C.max(-1);d=rico*np.tanh(y/rico)*on+d*(1-on);s=np.maximum(y-d,0)*on+s*(1-on)
    r=np.abs(C-(d[...,None]*P+s[...,None])).max(-1);tot=C.max(-1)+.01
    m=smooth((fr*on if a=='corolla' else d/tot),*UMB[a])*(1-smooth(np.abs(C-(d_[...,None]*P+s_[...,None])).max(-1)/tot,.10,.24))
    m=cv2.GaussianBlur(m.astype(np.float32),(0,0),.8)
    n=d[...,None]*gan*np.array(P2,np.float32)+s[...,None]*bri
    o=C*(1-m[...,None])+n*m[...,None]
    return np.dstack([srg(o)*al,al]).astype(np.float32),m
def smooth(x,a,b):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
MED=dict(march=(.007,.022,.16),corolla=(.112,.14,.205),tacoma=(.009,.31,.475))
UMB=dict(march=(.10,.35),corolla=(.09,.2),tacoma=(.15,.4))
if __name__=='__main__':
    # mide el color medio de la pintura
    for a in MED:
        k=abre(a,'',{'march':33,'corolla':28,'tacoma':28}[a]);C=lin(k[...,:3]/np.maximum(k[...,3:],.004))
        s=C.max(-1)-C.min(-1);q=(k[...,3]>.99)&(C[...,2]>=C[...,0]);t=np.quantile(s[q],[.5,.7,.9]);print(a,t,[np.round(np.median(C[q&(s>x)],0),3) for x in t])
