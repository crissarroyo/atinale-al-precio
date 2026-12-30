import sys;import time,os;os.makedirs('trabajo',exist_ok=True)
from modelos import *
c=sys.argv[1];h=float(sys.argv[2]) if len(sys.argv)>2 else .015;t=time.time()
a=AUTOS[c]();R=esculpe(a,h);d={}
for k,(p,f,n) in R.items():d['p_'+k]=p;d['f_'+k]=f;d['n_'+k]=n
hr=min(h,.0075)
x,y,W=rueda(a.R,RIN[c]['an'],RIN[c],hr)
for k,v in W.items():
    q=malla(v,(x[0],y[0],x[0]),hr)
    if q:d['p_w'+k],d['f_w'+k],d['n_w'+k]=q
d['ruedas']=np.array([a.ej[0],a.ej[1],a.via-RIN[c]['an']/2-.005,a.zr]);np.savez(f'trabajo/{c}.npz',**d);print(c,time.time()-t,{k[2:]:len(v) for k,v in d.items() if k[0]=='f'})
