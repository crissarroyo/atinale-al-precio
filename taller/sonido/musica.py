"""Compone y graba la música y las fanfarrias del juego: python musica.py CARPETA [pista...]
Todo es original, escrito nota por nota aquí, y suena con el banco General MIDI que trae pretty_midi (TimGM6mb).
Cada pista que se repite lleva .1 s de más al principio y al final, para que el lazo no se oiga."""
import sys,os,random,subprocess,numpy as np,soundfile as sf,tinysoundfont,pretty_midi
SR=44100;SAL=sys.argv[1] if len(sys.argv)>1 else ".";CUAL=sys.argv[2:];BANCO=os.path.join(os.path.dirname(pretty_midi.__file__),'TimGM6mb.sf2')
NOTA={n:i for i,n in enumerate('C Db D Eb E F Gb G Ab A Bb B'.split())};NOTA.update({'C#':1,'D#':3,'F#':6,'G#':8,'A#':10})
TIPO={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'maj7':(0,4,7,11),'6':(0,4,7,9),'9':(0,4,7,10,14),'dim':(0,3,6,9),'sus':(0,5,7,10),'m7b5':(0,3,6,10),'aug':(0,4,8)}
def ac(s):
    r=s[:2] if s[1:2] in('b','#') else s[:1];b=s[len(r):];return NOTA[r],TIPO[b]
def voz(s,cerca,n=4):   # notas del acorde lo más cerca posible de una altura
    r,t=ac(s);L=sorted({k for q in t for k in range(r+q%12,128,12)},key=lambda k:abs(k-cerca));return sorted(L[:n])
def bajo(s,piso=36):r,_=ac(s);k=r+12*((piso-r+11)//12);return k
class Pista:
    def __init__(s,bpm,semilla=1,swing=0.):s.b=60/bpm;s.E=[];s.rn=random.Random(semilla);s.can={};s.sw=swing
    def ins(s,n,prog,vol=1.,pan=.5,banco=0):s.can[n]=(len([k for k in s.can if s.can[k][1]!='bat'])+(1 if len([k for k in s.can if s.can[k][1]!='bat'])>8 else 0),prog,vol,pan) if prog!='bat' else (9,'bat',vol,pan)
    def n(s,c,t,d,k,v=.8):
        fr=t%1
        if s.sw and abs(fr-.5)<.02:t+=s.sw
        elif s.sw and abs(fr%.5-.25)<.02:t+=s.sw*.5
        s.E.append((t*s.b+s.rn.uniform(-.004,.004)+.006,max(.03,d*s.b*.94),c,k,min(1,v*s.rn.uniform(.93,1.05))))
    def ac_(s,c,t,d,L,v=.7,ras=0.):
        for i,k in enumerate(L):s.n(c,t+ras*i,d,k,v)
    def graba(s,largo,lazo=True,cola=3.):
        """largo en tiempos. Con lazo, lo que suena después del final se suma al principio"""
        L=largo*s.b;tot=int((L+cola)*SR);mez=np.zeros((tot,2),np.float32)
        for nom,(ch,prog,vol,pan) in s.can.items():
            sy=tinysoundfont.Synth(gain=-3,samplerate=SR);i=sy.sfload(BANCO)
            sy.program_select(ch,i,128 if prog=='bat' else 0,0 if prog=='bat' else prog,ch==9) if prog=='bat' else sy.program_select(ch,i,0,prog)
            ev=[]
            for t,d,c,k,v in s.E:
                if c==nom and 0<=k<128:ev.append((max(0,t),1,k,v));ev.append((t+d,0,k,0))
            ev.sort(key=lambda e:(e[0],e[1]));out=[];pos=0
            for t,on,k,v in ev:
                p=min(tot,int(t*SR))
                if p>pos:out.append(np.frombuffer(bytes(sy.generate(p-pos)),np.float32).reshape(-1,2).copy());pos=p
                sy.noteon(ch,k,int(1+126*v)) if on else sy.noteoff(ch,k)
            if pos<tot:out.append(np.frombuffer(bytes(sy.generate(tot-pos)),np.float32).reshape(-1,2).copy())
            a=np.concatenate(out)[:tot] if out else np.zeros((tot,2),np.float32);mez+=a*vol*np.array([min(1,2-2*pan),min(1,2*pan)],np.float32)
        n=int(L*SR)
        if lazo:x=mez[:n].copy();r=mez[n:];x[:len(r)]+=r[:n];return x
        return mez
def eco(x,seg=1.1,mez=.16,claro=5200,sem=3):   # cuarto: ruido que se apaga
    from scipy.signal import fftconvolve,butter,sosfilt
    r=np.random.default_rng(sem);n=int(seg*SR);t=np.arange(n)/SR;ir=r.standard_normal((n,2))*np.exp(-6.9*t/seg)[:,None];ir[:int(.012*SR)]=0
    ir=sosfilt(butter(2,[220,claro],'band',fs=SR,output='sos'),ir,axis=0);ir/=np.sqrt((ir**2).sum(0));return ir*mez
def con_eco(x,lazo,**k):
    from scipy.signal import fftconvolve
    ir=eco(x,**k);y=np.stack([fftconvolve(x[:,i],ir[:,i]) for i in(0,1)],1)
    if lazo:n=len(x);z=y[:n].copy();z[:len(y)-n]+=y[n:];return x+z
    return np.concatenate([x,np.zeros((len(y)-len(x),2))])+y
def maestro(x,nivel=-15.,techo=.93):
    from scipy.signal import butter,sosfilt,sosfiltfilt
    x=sosfiltfilt(butter(2,34,'high',fs=SR,output='sos'),x,axis=0);br=sosfiltfilt(butter(1,6500,'high',fs=SR,output='sos'),x,axis=0);x=x+br*.35
    e=np.sqrt(sosfiltfilt(butter(1,9,'low',fs=SR,output='sos'),(x**2).mean(1)).clip(1e-9));u=np.percentile(e,75);g=np.where(e>u,(u/e)**.45,1.);x=x*g[:,None]
    x*=10**(nivel/20)/np.sqrt((x**2).mean());p=abs(x);x=np.where(p>.7,np.sign(x)*(.7+(1-.7)*np.tanh((p-.7)/(1-.7))),x);return x*min(1,techo/abs(x).max())
def guarda(n,x,lazo,kb=96):
    if lazo:k=int(.1*SR);x=np.concatenate([x[-k:],x,x[:k]])
    w=f'{SAL}/{n}.wav';sf.write(w,x.astype(np.float32),SR);subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-codec:a','libmp3lame','-b:a',f'{kb}k',f'{SAL}/{n}.mp3'],check=True);print(n,round(len(x)/SR,3),'s',round(os.path.getsize(f'{SAL}/{n}.mp3')/1024),'KB',flush=True)
B=dict(bom=36,caja=38,aplau=39,char=42,pie=44,abre=46,plat=49,ride=51,campa=53,pand=54,cenc=56,cong_a=63,cong_b=64,cong_m=62,mar=70,clave=75,tom1=50,tom2=47,tom3=43,aro=37,splash=55,bon_a=60,bon_b=61,agogo=67,tri=81)
def bat(p,t,q,v=.8):p.n('bat',t,.1,B[q],v)
def patron(p,c0,n,dib,v=1.):
    """dib: {'bom':'x...x...'} en dieciseisavos por compás; X fuerte, x normal, o suave"""
    for c in range(n):
        for q,s in dib.items():
            for i,ch in enumerate(s):
                if ch!='.':bat(p,(c0+c)*4+i/4*(16/len(s)),q,{'X':1.,'x':.78,'o':.45}[ch]*v)
def redoble(p,t,n=8,v=.8):
    for i in range(n):bat(p,t+i/4,['caja','caja','tom1','tom1','tom2','tom2','tom3','tom3'][i*8//n],v*(.7+.3*i/n))
def frase(p,c,t0,ac_s,esc,F,base,v=.85,d8=None):
    """Melodía: F=[(tiempo, duración, grado de la escala)]"""
    for t,d,g in F:o,r=divmod(g,len(esc));k=base+12*o+esc[r];p.n(c,t0+t,d,k,v);d8 and p.n(c,t0+t,d,k+d8,v*.7)
MAY=[0,2,4,5,7,9,11];MIX=[0,2,4,5,7,9,10];MEN=[0,2,3,5,7,8,10];DOR=[0,2,3,5,7,9,10]

def sala(sem=1,tono=0,bpm=122,orden='AABACBAA'):
    """Funk latino de recepción: metales, clavinet, congas y una melodía que cambia de instrumento"""
    p=Pista(bpm,sem,.03);p.ins('bat','bat',1.,.5);p.ins('bajo',36,1.05,.5);p.ins('clav',7,.42,.28);p.ins('ep',4,.55,.70);p.ins('met',61,.72,.42);p.ins('trp',56,.62,.60);p.ins('vib',11,.80,.36);p.ins('sax',66,.60,.62);p.ins('org',16,.30,.5)
    PR={'A':['Bb','Gm7','Eb6','F7','Bb','Gm7','Cm7','F7'],'B':['Eb','Edim','Bb','G7','Cm7','F7','Bb','F9'],'C':['Gm7','C7','Gm7','C7','Eb','F','Dm7','G7']}
    def tr(s):r,t=ac(s);n=[k for k in NOTA if NOTA[k]==(r+tono)%12][0];b=s[2:] if s[1:2] in('b','#') else s[1:];return n+b
    M1=[(0,.5,4),(.75,.25,4),(1,.5,5),(1.75,.75,7),(3,.5,5),(3.5,.5,4),(4,.75,2),(5,.5,4),(5.75,1.25,1)];M2=[(0,.5,4),(.75,.25,4),(1,.5,5),(1.75,.75,7),(3,.5,8),(3.5,.5,9),(4,1.5,7),(6,.5,5),(6.5,.5,4)]
    M3=[(0,1,9),(1.5,.5,8),(2,.5,7),(2.5,.5,5),(3.5,1.5,7),(5.5,.5,4),(6,.5,5),(6.5,1,4)];M4=[(.5,.5,2),(1,.5,4),(1.5,.5,5),(2,1.25,7),(4.5,.5,7),(5,.5,5),(5.5,.5,4),(6,1.5,2)]
    esc=MAY;ton=70+tono;c=0
    for si,s in enumerate(orden):
        A=[tr(z) for z in PR[s]];ult=si==len(orden)-1;fino=s=='C'
        patron(p,c,7,{'bom':'X..x..x.x.......'if not fino else 'X.......x.......','caja':'....X..o....X..o'if not fino else '............X...','char':'xoxoxoxoxoxoxoxo','cong_a':'..x...x...x...xx','cong_b':'x.......x..x....','cenc':'x...x...x...x...'if s=='B' else '................','pand':'....x.......x...'if s!='C' else '..x...x...x...x.'},.92)
        patron(p,c+7,1,{'bom':'X..x..x.X.......','char':'xoxoxoxo........','caja':'....X...'},.92);redoble(p,(c+7)*4+2,8,.85);bat(p,c*4,'plat' if si%2==0 else 'splash',.75)
        for i,a in enumerate(A):
            t=(c+i)*4;b=bajo(a,33);b8=b+12;q=bajo(A[(i+1)%8],33)
            for z,d,k,v in[(0,.6,b,1),(.75,.25,b8,.7),(1.5,.4,b,.8),(2,.5,b+7,.85),(2.75,.25,b8,.75),(3,.4,b+7,.75),(3.5,.45,q-1 if q>b else q+1,.8)]:p.n('bajo',t+z,d,k,v)
            V=voz(a,60,4)
            for z in((.5,1.25,2.5,3.25) if not fino else (.5,2.5)):p.ac_('clav',t+z,.2,V,.62)
            p.ac_('ep',t,1.4,voz(a,64,4),.55);p.ac_('ep',t+2.5,.9,voz(a,64,4),.5)
            if s=='B':p.ac_('org',t,3.8,voz(a,67,4),.5)
        lid={'A':['trp','sax','vib'][si%3],'B':'vib','C':'sax'}[s];ba=ton-12 if lid=='sax' else ton
        F=[M1,M4,M1,M2] if s=='A' else [M3,M4,M3,M2]
        if s!='C':
            for j,f in enumerate(F):frase(p,lid,(c+2*j)*4,None,esc,f,ba,.82,12 if lid=='vib' else None)
        else:
            for j in range(4):frase(p,lid,(c+2*j)*4,None,DOR,[(1,.4,2),(1.5,.4,4),(2,1.2,6),(4,.4,7),(4.5,.4,6),(5,.4,4),(5.5,1.6,2)] if j%2==0 else [(0,.4,4),(.75,.4,4),(1.5,.4,6),(2.25,1.4,4),(4.5,.4,2),(5,1.5,0)],67+tono-12,.8)
        for j in range(0,8,2):   # golpes de metal que contestan
            t=(c+j)*4;a=A[j+1];V=voz(a,66,4)
            if s!='C' or j==6:p.ac_('met',t+6.5,.22,V,.85);p.ac_('met',t+7,.22,V,.8);p.ac_('met',t+7.5,.4,[k+2 for k in V] if j==6 else V,.92)
        c+=8
    return p,c*4
def atriles():
    """Para pensar el precio: marimba, pizzicato y bajo caminando; ligera, con respiros"""
    p=Pista(106,5,.05);p.ins('bat','bat',.8,.5);p.ins('bajo',32,.95,.5);p.ins('mar',12,.85,.35);p.ins('piz',45,.75,.65);p.ins('ep',4,.42,.6);p.ins('vib',11,.55,.4);p.ins('cla',71,.55,.58);p.ins('glk',9,.35,.7)
    PR=[['C6','Am7','Dm7','G7']*2,['F6','Gbdim','C','A7','Dm7','G7','C6','G7'],['Am7','D7','Am7','D7','F6','G7','Em7','A7']];c=0
    for si,s in enumerate([0,1,2,0,1,0]):
        A=PR[s];patron(p,c,8,{'bom':'x.........x.....','aro':'....x.......x..o','char':'x.o.x.o.x.o.x.o.','mar':'oooooooooooooooo' if si%2 else 'o.o.o.o.o.o.o.o.','tri':'x...............' if si%2 else '................'},.8)
        for i,a in enumerate(A):
            t=(c+i)*4;b=bajo(a,33);q=bajo(A[(i+1)%8],33);r,ti=ac(a)
            for j,k in enumerate([b,b+ti[1],b+ti[2],q+(1 if i%2 else -1)]):p.n('bajo',t+j,.85,k,.8)
            V=voz(a,72,3);arp=[V[0],V[1],V[2],V[1]+12,V[2],V[1],V[0],V[1]]
            if s!=2:
                for j,k in enumerate(arp):p.n('mar',t+j/2,.4,k,.62 if j%2 else .78)
            for z in(1,3):p.ac_('piz',t+z+.5,.3,voz(a,62,3),.6)
            if s==2:p.ac_('ep',t,3.5,voz(a,62,4),.5)
        F=[(0,.5,4),(.5,.5,5),(1,1,7),(2.5,.5,5),(3,.75,4),(4,.5,2),(4.5,.5,4),(5,1.5,1)];Gg=[(0,.75,2),(1,.5,4),(1.5,.5,5),(2,1.5,4),(4,.5,5),(4.5,.5,4),(5,.5,2),(5.5,2,0)]
        lid=['cla','vib','cla','vib','glk','cla'][si]
        if si not in(0,):
            for j,f in enumerate([F,Gg,F,Gg]):
                if si==3 and j%2:continue
                frase(p,lid,(c+2*j)*4,None,MAY,f,72 if lid!='glk' else 84,.62)
        c+=8
    return p,c*4
def juego():
    """Suspenso alegre: bajo que insiste, guitarra apagada, golpes de metal y platillos"""
    p=Pista(132,7);p.ins('bat','bat',1.,.5);p.ins('bajo',38,.9,.5);p.ins('gui',28,.6,.3);p.ins('cue',48,.42,.6);p.ins('met',61,.62,.45);p.ins('xil',13,.55,.66);p.ins('syn',81,.22,.4);p.ins('pno',0,.45,.6)
    PR=[['Dm','Dm','Bb','A7']*2,['Gm','Gm','Dm','Dm','Bb','C','A7','A7'],['Dm','F','Gm','Bb','Dm','F','Em7b5','A7']];c=0
    for si,s in enumerate([0,1,0,2,1,2,0,1]):
        A=PR[s];cal=si in(2,)
        patron(p,c,7,{'bom':'X...x...X...x...' if not cal else 'X...............','caja':'....X.......X..o' if not cal else '................','char':'xoxxxoxxxoxxxoxx' if not cal else 'x.o.x.o.x.o.x.o.','pand':'....x.......x...','cong_b':'..x..x..x..x..x.' if s else '................'},.88);patron(p,c+7,1,{'bom':'X...x...X...X...','char':'xoxxxoxx'});redoble(p,(c+7)*4+2,8,.9);bat(p,c*4,'plat',.7)
        for i,a in enumerate(A):
            t=(c+i)*4;b=bajo(a,33)
            for j in range(8):p.n('bajo',t+j/2,.4,b+(12 if j in(3,6) else 0),.85 if j%2==0 else .68)
            V=voz(a,57,3)
            for z in(0,.75,1.5,2.25,3,3.5):p.ac_('gui',t+z,.18,V,.6)
            p.ac_('cue',t,3.9,voz(a,69,3),.55 if not cal else .7)
            if s==2:
                for j in range(8):p.n('xil',t+j/2,.3,voz(a,81,4)[[0,1,2,3,2,1,2,1][j]],.6)
        if s==0 and not cal:
            for j in(0,4):frase(p,'pno',(c+j)*4,None,MEN,[(0,.4,0),(.5,.4,2),(1,.9,4),(2.5,.4,4),(3,.4,3),(3.5,.4,2),(4,.9,3),(5.5,.4,2),(6,.4,1),(6.5,1.2,2)],74,.7,-12)
        if s==1:
            for j in(1,3,5):p.ac_('met',(c+j)*4+2.5,.25,voz(A[j],65,4),.85);p.ac_('met',(c+j)*4+3.25,.5,voz(A[j],67,4),.9)
        if s==2:frase(p,'syn',c*4,None,MEN,[(0,2,4),(2,1,3),(3,1,2),(4,3,5),(8,2,3),(10,1,4),(11,1,5),(12,3.5,4),(16,2,7),(18,1,6),(19,1,5),(20,3,6),(24,3.5,4),(28,3.5,4)],62,.7)
        for k in(5.5,6.5):p.n('met',(c+6)*4+k,.3,voz(A[7],64,1)[0]+(12 if k>6 else 0),.8)
        c+=8
    return p,c*4
def ruleta():
    """Vértigo: compás de seis, cuerdas que giran y metales"""
    p=Pista(150,9);p.ins('bat','bat',.95,.5);p.ins('bajo',33,1.,.5);p.ins('cue',48,.55,.4);p.ins('met',61,.62,.55);p.ins('vib',11,.7,.35);p.ins('trp',56,.55,.62);p.ins('tim',47,.7,.5);p.ins('glk',9,.35,.7)
    PR=[['G','Em7','C','D7']*2,['C','C','G','G','A7','A7','D7','D7'],['Eb','F','G','G','Eb','F','D7','D7']];c=0
    for si,s in enumerate([0,1,0,2,0,1,2,0]):
        A=PR[s];patron(p,c,8,{'bom':'x..x..x..x..','caja':'...X..o..X..','char':'xooxooxooxoo','pand':'...x.....x..' ,'ride':'x..x..x..x..' if s==1 else '............'},.85);bat(p,c*4,'plat',.75);redoble(p,(c+7)*4+2,8,.85)
        for i,a in enumerate(A):
            t=(c+i)*4;b=bajo(a,33)
            for z,k in((0,b),(1.333,b+7),(2,b+12),(3.333,b+7)):p.n('bajo',t+z,.55,k,.85)
            V=voz(a,72,4);O=[0,1,2,3,2,1,0,1,2,3,2,1]
            for j,o in enumerate(O):p.n('vib' if s!=2 else 'glk',t+j/3,.3,V[o]+(0 if s!=2 else 12),.55+.12*(j%3==0))
            p.ac_('cue',t,3.9,voz(a,64,4),.55)
            if s==2:p.ac_('met',t,.5,voz(a,67,4),.85);p.ac_('met',t+1.333,.3,voz(a,67,4),.75);p.ac_('met',t+2,1.6,voz(a,67,4),.85);p.n('tim',t,.5,b+12,.8)
        if s==0 and si:frase(p,'trp',c*4,None,MAY,[(0,1.3,4),(1.333,.6,5),(2,1.3,7),(3.333,.6,8),(4,2.6,9),(8,1.3,7),(9.333,.6,5),(10,2,4),(12,2.6,1),(16,1.3,4),(17.333,.6,5),(18,1.3,7),(19.333,.6,8),(20,2.6,9),(24,1.3,8),(25.333,.6,9),(26,1.3,10),(28,3,8)],67,.78)
        c+=8
    return p,c*4
def final():
    """Gran Paquete: marcha amplia con cuerdas, timbales, campanas y metales"""
    p=Pista(104,11);p.ins('bat','bat',.9,.5);p.ins('bajo',33,.95,.5);p.ins('cue',48,.75,.4);p.ins('met',61,.75,.55);p.ins('cor',60,.7,.35);p.ins('trp',56,.62,.62);p.ins('tim',47,.85,.5);p.ins('arp',46,.6,.3);p.ins('cam',14,.38,.68)
    PR=[['C','G','Am','F','C','G','F','G7'],['Am','F','C','G','Dm7','F','G','G7'],['F','G','Em7','Am7','F','G','C','C7']];c=0
    for si,s in enumerate([0,1,2,0,2,0]):
        A=PR[s];f=si>0
        patron(p,c,8,{'bom':'X.....x.X.......','caja':('oooXooo.oooXoxox' if f else 'o..o..o.o..o..o.'),'char':'x.x.x.x.x.x.x.x.' if f else '................'},.8);bat(p,c*4,'plat',.85);redoble(p,(c+7)*4+2,8,.9)
        for i,a in enumerate(A):
            t=(c+i)*4;b=bajo(a,31);V=voz(a,60,4)
            for z in(0,1.5,2,3):p.n('bajo',t+z,.7,b+(12 if z==1.5 else 0),.85)
            p.n('tim',t,.6,b+12,.85);p.n('tim',t+2.75,.2,b+12,.55);p.n('tim',t+3,.5,b+7,.7);p.ac_('cue',t,3.95,voz(a,67,5),.72)
            R=voz(a,60,3)+[k+12 for k in voz(a,60,3)]+[k+24 for k in voz(a,60,2)]
            for j in range(8):p.n('arp',t+j/2,.6,R[j],.6)
            if f:p.ac_('met',t,1.3,V,.7);p.ac_('met',t+2,.4,V,.75);p.ac_('met',t+2.75,.9,V,.8)
            if i%4==0:p.n('cam',t,3,voz(a,72,1)[0],.7)
        T=[(0,1.5,4),(1.5,.5,5),(2,2,7),(4,1.5,8),(5.5,.5,7),(6,2,8),(8,1.5,9),(9.5,.5,8),(10,1,7),(11,1,5),(12,3,5),(16,1.5,4),(17.5,.5,5),(18,2,7),(20,1.5,8),(21.5,.5,9),(22,2,11),(24,1.5,9),(25.5,.5,8),(26,2,7),(28,3.5,8)]
        frase(p,'cor' if si%2==0 else 'trp',c*4,None,MAY,T,60 if si%2==0 else 72,.82,7 if False else None)
        c+=8
    return p,c*4
# ---- Fanfarrias
def aplauso(p,t,d,v):
    for i in range(3):p.n('apl',t+i*.35,d,[60,64,67][i],v)
def premio(grande=False):
    p=Pista(132,3);p.ins('bat','bat',1.,.5);p.ins('met',61,1.,.45);p.ins('trp',56,.95,.58);p.ins('tro',57,.8,.4);p.ins('cue',48,.6,.5);p.ins('glk',9,.7,.65);p.ins('bajo',36,1.,.5);p.ins('apl',126,1.1 if grande else .8,.5);p.ins('cam',14,.6,.5);p.ins('tim',47,.9,.5)
    redoble(p,0,4,.9);t=1
    for z,d,a,k in[(0,.28,'C',72),(.333,.28,'C',72),(.667,.28,'C',72),(1,.8,'C',76),(2,.28,'F',77),(2.333,.28,'F',77),(2.667,.28,'F',77),(3,.8,'G',79),(4,1.8 if not grande else .9,'C',84)]:
        p.ac_('met',t+z,d,voz(a,64,5),.98);p.n('trp',t+z,d,k,1);p.n('trp',t+z,d,k-(5 if a!='F' else 4),.85);p.n('tro',t+z,d,bajo(a,48),.95);p.n('bajo',t+z,d,bajo(a,33),1);bat(p,t+z,'bom',.95);bat(p,t+z,'caja',.75)
    for z in(1,3,4):bat(p,t+z,'plat',.95)
    for i,k in enumerate([84,88,91,96,100,103,108,103,100,96,91,96,100,103,108,108]):p.n('glk',t+4+i/4,.4,k,.8)
    aplauso(p,t+.8,8 if not grande else 15,.95);fin=t+7
    if grande:   # segunda vuelta más arriba, con campanas
        t=6.5
        for z,d,a,k in[(0,.45,'Ab',84),(.5,.45,'Ab',84),(1,.95,'Bb',86),(2,.45,'Ab',84),(2.5,.45,'Bb',86),(3,3.6,'C',88)]:
            p.ac_('met',t+z,d,voz(a,67,5),1);p.n('trp',t+z,d,k,1);p.n('trp',t+z,d,k-4,.9);p.n('tro',t+z,d,bajo(a,48),1);p.n('bajo',t+z,d,bajo(a,33),1);p.ac_('cue',t+z,d,voz(a,79,4),.9);bat(p,t+z,'bom',1);bat(p,t+z,'plat',.85);p.n('tim',t+z,d,bajo(a,43),1)
        for i in range(28):p.n('cam' if i%4==0 else 'glk',t+3+i/4,.6,[96,100,103,108][i%4]-(24 if i%4==0 else 0),.8)
        for i in range(14):p.n('tim',t+3+i/8,.12,48,.6+.03*i);bat(p,t+3+i/8,'caja',.5+.03*i)
        p.ac_('met',t+7,.35,voz('C',67,5),1);p.n('trp',t+7,.35,96,1);bat(p,t+7,'plat',1);bat(p,t+7,'bom',1);aplauso(p,t+2,9,1);fin=t+11
    return p,fin
def gana():
    p=Pista(140,3);p.ins('bat','bat',1.,.5);p.ins('met',61,1.,.45);p.ins('trp',56,.95,.58);p.ins('bajo',36,1.,.5);p.ins('glk',9,.7,.65);p.ins('apl',126,.9,.5)
    for z,d,a,k in[(0,.3,'F',77),(.5,.3,'F',77),(.75,.3,'G',79),(1.25,.3,'G',79),(1.5,1.6,'C',84)]:p.ac_('met',z,d,voz(a,64,5),1);p.n('trp',z,d,k,1);p.n('trp',z,d,k-5,.8);p.n('bajo',z,d,bajo(a,33),1);bat(p,z,'bom',1);bat(p,z,'caja',.7)
    bat(p,1.5,'plat',1);[p.n('glk',1.5+i/4,.4,k,.8) for i,k in enumerate([84,88,91,96,100,103,108])];aplauso(p,1.2,5,.95);return p,5.5
def corte():   # soplido y brillo para la cortinilla
    n=int(1.5*SR);t=np.arange(n)/SR;r=np.random.default_rng(4);from scipy.signal import butter,sosfilt
    x=np.zeros((n,2));N=r.standard_normal((n,2))
    for k,(a,b) in enumerate([(300,900),(900,2400),(2400,7000)]):y=sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),N,axis=0);c=.24+.10*k;x+=y*(np.exp(-((t-c)/.15)**2)+.75*np.exp(-((t-c-.72)/.16)**2))[:,None]
    p=Pista(120,2);p.ins('glk',9,1.,.6);p.ins('bat','bat',.8,.5);[p.n('glk',.55+i*.09,.5,k,.6) for i,k in enumerate([91,96,100,103,108])];bat(p,.6,'splash',.6);y=p.graba(3,False,0)[:n];x[:len(y)]+=y*1.3;return x*np.minimum(1,(n-np.arange(n))/6000)[:,None]
def pierde():   # trombón que baja, sin crueldad
    p=Pista(110,2);p.ins('tro',57,1.,.45);p.ins('fag',70,.7,.55);p.ins('bat','bat',.8,.5);p.ins('piz',45,.8,.5)
    for z,d,k in[(0,.45,62),(.6,.45,61),(1.2,.45,60),(1.8,1.7,58)]:p.n('tro',z,d,k,.9);p.n('fag',z,d,k-12,.85)
    for i in range(8):p.n('tro',2.0+i*.17,.1,58-(i%2),.5)
    p.n('piz',3.6,.3,46,.9);bat(p,3.6,'bom',.7);return p,4.6
def llega():   # alguien entra al lobby: cuatro notas que suben y un toque de metales. Solo usa notas que van con las dos músicas de la sala
    p=Pista(150,5);p.ins('glk',9,.8,.62);p.ins('vib',11,1.,.4);p.ins('piz',45,.9,.5);p.ins('trp',56,.5,.58);p.ins('met',61,.5,.45);p.ins('bat','bat',.55,.5)
    for i,k in enumerate([74,79,81,86]):p.n('vib',i*.22,.5,k,.9);p.n('glk',i*.22,.5,k+12,.75);p.n('piz',i*.22,.2,k-12,.8)
    p.ac_('met',.88,.5,[67,74,79],.85);p.n('trp',.88,.5,86,.85);p.n('glk',1.1,.9,103,.6);bat(p,.88,'splash',.5);bat(p,.88,'pand',.7);return p,2.2
if __name__=='__main__':
    np.random.seed(1);T={'sala':lambda:sala(),'sala2':lambda:sala(4,-3,116,'ACBABCAA'),'atriles':atriles,'juego':juego,'ruleta':ruleta,'paquete':final}
    for n in CUAL or [*T,'premio','mayor','gana','corte','pierde','llega']:
        if n in T:p,L=T[n]();guarda(n,maestro(con_eco(p.graba(L),True,seg=.9,mez=.13),-17),True)
        elif n=='corte':guarda(n,maestro(corte(),-19),False)
        else:
            p,L={'premio':premio,'mayor':lambda:premio(True),'gana':gana,'pierde':pierde,'llega':llega}[n]();x=con_eco(p.graba(L,False,1.),False,seg=.7 if n=='llega' else 1.5,mez=.12 if n=='llega' else .2);x=x[:int(1.5*SR)] if n=='llega' else x;k=int((.6 if n=='llega' else .9)*SR);x[-k:]*=np.linspace(1,0,k)[:,None]**1.5;guarda(n,maestro(x,-14),False,128)
