"""Redoble corto de tarola que sube y corta justo antes de que salga un premio grande. python redoble.py SALIDA.mp3"""
import sys,os,subprocess,numpy as np,soundfile as sf
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import musica as mu
SR=44100;p=mu.Pista(120,4);p.ins('bat','bat',1.,.5);p.ins('tim',47,1.,.5)
for i in range(20):p.n('tim',i/8,.12,50,.25+.03*i);mu.bat(p,i/8,'caja',.22+.032*i);mu.bat(p,i/8+1/16,'caja',.18+.032*i)
m=p.graba(1.6,False,1.);m=m[:int(1.45*SR)] if m.ndim>1 else np.stack([m,m],1)[:int(1.45*SR)]
t=np.arange(len(m))/SR;m=m*(np.interp(t,[0,1.18,1.24,1.45],[.35,1,.35,0]))[:,None];m*=.8/abs(m).max()
sf.write(sys.argv[1]+'.wav',m.astype(np.float32),SR);subprocess.run(['ffmpeg','-v','error','-y','-i',sys.argv[1]+'.wav','-b:a','160k',sys.argv[1]],check=True);os.remove(sys.argv[1]+'.wav')
