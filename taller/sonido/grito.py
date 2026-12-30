"""El grito de «¡un auto!»: toma la grabación elegida, le quita los silencios, la acelera un poco sin cambiarle el tono y la empareja con el resto del juego.
python grito.py TOMA SALIDA.mp3 [velocidad]"""
import sys,subprocess,re
E,S,V=sys.argv[1],sys.argv[2],float(sys.argv[3]) if len(sys.argv)>3 else 1.15
Q='silenceremove=start_periods=1:start_threshold=-46dB,areverse,silenceremove=start_periods=1:start_threshold=-46dB,areverse'
F=f'aformat=channel_layouts=mono,{Q},rubberband=tempo={V}:pitch=1:pitchq=quality:formant=preserved,highpass=f=70'
ff=lambda *a:subprocess.run(['ffmpeg','-hide_banner','-y','-i',E,*a],capture_output=True,text=True,check=True).stderr
m=float(re.search(r'max_volume: ([-\d.]+)',ff('-af',F+',volumedetect','-f','null','-'))[1])
# la voz queda por encima de la música, igual de fuerte que las fanfarrias, y sin tronar
ff('-af',F+f',volume={-m-.6}dB,acompressor=threshold=-16dB:ratio=2.5:attack=4:release=90:makeup=1.6,alimiter=limit=.93:level=0,afade=t=in:d=0.01','-ar','44100','-b:a','160k',S)
print(subprocess.run(['ffmpeg','-hide_banner','-i',S,'-af','volumedetect','-f','null','-'],capture_output=True,text=True).stderr[-420:])
