"""Anuncios del locutor y efectos de objetos, tal como salieron de ElevenLabs: a las voces solo se les sube el volumen parejo; a los efectos, además, se les quita el silencio.
python anuncios.py CARPETA_DE_TOMAS CARPETA_DE_SALIDA. Voz: Octavio (EPhJll7J81Wbv4SfWgUi), modelo eleven_v4, indicación [game show announcer] [excited]"""
import sys,subprocess,numpy as np
SR=44100;D,S=sys.argv[1:3]
VOZ={'v-bienvenidos':'bienvenidos2','v-montana':'montana2','v-plinko':'plinko1','v-tiempo':'tiempo1','v-reloj':'reloj1','v-zona':'zona2','v-melon':'melon2','v-golf':'golf1','v-rul':'ruleta1','v-paq':'paquete1','viaje':'viaje2','v-exacto':'exacto1'}
# toma, desde, hasta (segundos)
EFE={'caja':('ching1',0,1.5),'caida':('caida1',0,2.4),'ficha':('clac4',.395,.72),'chicharra':('chicharra1',0,1.15),'fruta':('fruta1',.36,.8),'golpe':('golpe1',0,.26),'hoyo':('plop2',.22,.95),'aleta':('aleta2',0,.22)}
def lee(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
def fuerte(x):
    k=SR//20;e=np.array([(x[i:i+k]**2).mean() for i in range(0,len(x)-k+1,k)])+1e-12;return 10*np.log10(e[e>e.max()/31.6].mean())
def pon(n,x,db):subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','192k',f'{S}/{n}.mp3'],input=(x*10**(db/20)).astype(np.float32).tobytes(),check=True)
todo=[]
for n,t in VOZ.items():
    x=lee(f'{D}/{t}.mp3');db=min(-12.5-fuerte(x),-1.3-20*np.log10(abs(x).max()));pon(n,x,db);print(n,t,'sube %.1f dB'%db,'queda %.1f'%(fuerte(x)+db))
for n,(t,a,b) in EFE.items():
    x=lee(f'{D}/{t}.mp3')[int(a*SR):int(b*SR)];i=int(.003*SR);o=int(min(.12,(b-a)*.3)*SR);x[:i]*=np.linspace(0,1,i);x[-o:]*=np.linspace(1,0,o);db=min(-13-fuerte(x),-1.5-20*np.log10(abs(x).max()));pon(n,x,db);print(n,t,'sube %.1f dB'%db,'queda %.1f'%(fuerte(x)+db))
