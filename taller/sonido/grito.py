"""El grito de «¡un auto!»: parte de la grabación de Criss, la limpia, la alarga y le sube la entonación, y la monta sobre metales y público.
python grito.py GRABACION.wav SALIDA(sin extensión)"""
import sys,numpy as np,soundfile as sf,pyworld as pw,subprocess,os
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve,resample_poly
from scipy.interpolate import interp1d
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
x,sr=sf.read(sys.argv[1]);x=x if x.ndim<2 else x.mean(1);SR=44100;assert sr==SR
fil=lambda s,a,b=None,o=2:sosfiltfilt(butter(o,a if b is None else [a,b],{None:'high'}.get(b,'band'),fs=SR,output='sos'),s)
x=fil(x,70)
# 1. ruido de fondo: se mide en el silencio del final y se resta
N=1024;H=256;w=np.hanning(N);X=np.stack([np.fft.rfft(w*x[i:i+N]) for i in range(0,len(x)-N,H)]);t=np.arange(len(X))*H/SR;ru=np.median(abs(X[t>1.95]),0)*2.2
G=np.clip(1-(ru/(abs(X)+1e-9))**2,.03,1)**.6;y=np.zeros(len(x));k=np.zeros(len(x))
for i,(f,g) in enumerate(zip(X,G)):y[i*H:i*H+N]+=np.fft.irfft(f*g)*w;k[i*H:i*H+N]+=w*w
x=(y/np.maximum(k,.1)).astype(np.float64)
# 2. la voz por partes: altura, timbre y aire
fp=5.;f0,tt=pw.harvest(x,SR,f0_floor=70,f0_ceil=300,frame_period=fp);f0=pw.stonemask(x,f0,tt,SR);sp=pw.cheaptrick(x,f0,tt,SR);ap=pw.d4c(x,f0,tt,SR)
# 3. tiempo: (segundo original, segundo nuevo). Se alarga el «auuu» y el «tooo»; la t queda igual
M=np.array([(0,0),(.22,.24),(.34,.42),(.60,1.18),(.92,1.78),(1.00,1.86),(1.13,1.99),(1.20,2.07),(1.30,2.40),(1.45,2.95),(1.72,3.55),(1.85,3.75)])
nuevo=np.arange(0,M[-1,1],fp/1000);vie=np.interp(nuevo,M[:,1],M[:,0]);ix=vie/(fp/1000);a=np.clip(ix.astype(int),0,len(f0)-2);q=(ix-a)[:,None]
SP=np.exp(np.log(sp[a])*(1-q)+np.log(sp[a+1])*q);AP=ap[a]*(1-q)+ap[a+1]*q
# 4. entonación de presentador: sube como cohete, se queda arriba y remata cayendo. En semitonos sobre su propia voz (154 Hz)
C=np.array([(0,2),(.20,3.5),(.42,7),(.75,9.4),(1.20,10),(1.55,8.6),(1.86,6),(2.02,7.5),(2.15,8.6),(2.5,8.2),(2.95,5.6),(3.4,2),(3.75,-1)])
st=interp1d(C[:,0],C[:,1],kind='quadratic')(nuevo);vib=.32*np.sin(2*np.pi*5.6*nuevo)*np.clip((nuevo-.8)/.4,0,1)*(nuevo<1.85)+.38*np.sin(2*np.pi*5.4*nuevo)*np.clip((nuevo-2.4)/.3,0,1)
temb=np.convolve(np.random.default_rng(3).standard_normal(len(nuevo)),np.hanning(9)/5,'same')*.10
voz_=np.interp(vie,tt,(f0>0).astype(float))>.5;F0=np.where(voz_,154*2**((st+vib+temb)/12),0.)
# timbre: un poco más joven y con el brillo de quien grita
fr=np.linspace(0,SR/2,SP.shape[1]);L=np.stack([np.interp(fr/1.06,fr,r) for r in np.log(SP)]);br=np.interp(fr,[0,250,900,2200,3600,5500,9000,22050],[-6,-3,0,5.5,8,6,3,0]);SP=np.exp(L+br*np.log(10)/10)
v=pw.synthesize(F0,SP.copy(order='C'),np.clip(AP*.9,0,1).copy(order='C'),SR,fp)
# 5. fuerza pareja: las sílabas que se caían suben
e=np.sqrt(sosfiltfilt(butter(1,7,fs=SR,output='sos'),v**2).clip(1e-10));tv=np.arange(len(v))/SR;o=np.interp(tv,[0,.12,.4,1.2,1.75,1.88,2.0,2.06,2.2,3.0,3.5,3.75],[.45,.7,.95,1,.8,.25,.12,.85,1,.85,.42,.0]);sil=np.interp(tv,[1.86,1.90,1.98,2.03],[1,.4,.4,1]);v=v/np.maximum(e,.012*e.max()/.3*.3)*o*sil
v/=abs(v).max();v=np.tanh(v*2.1)/np.tanh(2.1);v=fil(v,110);v=v+fil(v,2400,None,1)*.9;v/=abs(v).max()
# 6. presencia de micrófono: doblaje apenas desafinado y sala
def corre(s,c):n=int(len(s)/2**(c/1200));return np.interp(np.linspace(0,len(s)-1,n),np.arange(len(s)),s)
def largo(s,n):r=np.zeros(n);r[:min(n,len(s))]=s[:n];return r
T=int(6.6*SR);d=.0;V=np.zeros((T,2));ini=int(.55*SR);b=largo(v,T-ini)
for c,ret,pi,pd,g in[(0,0,1,1,1.),(-11,.013,1,.25,.38),(12,.017,.25,1,.38)]:s=largo(np.r_[np.zeros(int(ret*SR)),corre(b,c)],T-ini);V[ini:,0]+=s*pi*g;V[ini:,1]+=s*pd*g
import musica as mu
V=mu.con_eco(V,False,seg=1.5,mez=.30,claro=4800)[:T]
if len(sys.argv)>3:sf.write(sys.argv[3],(V/abs(V).max()*.9).astype(np.float32),SR)
# 7. debajo: redoble que sube, golpe de metales y público
p=mu.Pista(120,8);p.ins('bat','bat',1.,.5);p.ins('met',61,1.,.45);p.ins('trp',56,.9,.6);p.ins('tim',47,1.,.5);p.ins('apl',126,1.,.5);p.ins('cue',48,.8,.5);p.ins('glk',9,.7,.6);p.ins('bajo',36,1.,.5)
s2=lambda s:s*2   # segundos a tiempos, a 120
for i in range(30):p.n('tim',i/16,.06,50,.30+.022*i);mu.bat(p,i/16,'caja',.26+.022*i)
for z,ac_,k in[(1.92,'D',74),(5.16,'A',81)]:p.ac_('met',z,.5,mu.voz(ac_,62,5),.95);p.n('trp',z,.5,k,.95);p.n('bajo',z,.5,mu.bajo(ac_,33),1);mu.bat(p,z,'bom',1);mu.bat(p,z,'plat',.9)
z=s2(3.95);p.ac_('met',z,2.6,mu.voz('D',66,5),1);p.ac_('cue',z,2.6,mu.voz('D',78,4),.9);p.n('trp',z,2.6,86,1);p.n('trp',z,2.6,81,.9);p.n('bajo',z,2.4,38,1);mu.bat(p,z,'plat',1);mu.bat(p,z,'bom',1);[p.n('glk',z+i/6,.4,k,.85) for i,k in enumerate([86,90,93,98,102,105,110,105,102,98,102,105,110])];mu.aplauso(p,s2(1.6),11,.95)
base=mu.con_eco(p.graba(s2(6.0),False,1.),False,seg=1.4,mez=.2);B=np.zeros((T,2));B[:min(T,len(base))]=base[:T]
ev=np.sqrt(sosfiltfilt(butter(1,6,fs=SR,output='sos'),(V**2).mean(1)).clip(0));ev/=ev.max();B*=(1-.62*np.clip(ev*1.6,0,1))[:,None]   # baja la música cuando entra la voz
rm=lambda s:np.sqrt((s**2).mean());m=V/rm(V[ini:ini+len(v)])*.20+B/rm(B)*.085;k=int(.8*SR);m[-k:]*=np.linspace(1,0,k)[:,None]**1.4
m=mu.maestro(m,-13.5);sf.write(sys.argv[2]+'.wav',m.astype(np.float32),SR);subprocess.run(['ffmpeg','-v','error','-y','-i',sys.argv[2]+'.wav','-codec:a','libmp3lame','-b:a','160k',sys.argv[2]+'.mp3'],check=True);print('listo',len(m)/SR)
