/* Sonidos del foro: golpes, público y música de suspenso que se repite. Se bajan completos antes de usarse */
function hazSonido(ac){
 const sal=ac.createDynamicsCompressor(),tot=ac.createGain(),fx=ac.createGain(),mus=ac.createGain(),voz=ac.createGain();let vol=1,conFx=1,conMu=1;
 sal.threshold.value=-14;sal.ratio.value=5;fx.connect(tot);mus.connect(tot);tot.connect(sal);sal.connect(ac.destination);/* Las voces del locutor salen directo, sin pasar por el compresor: se oyen igual que en su archivo */voz.connect(ac.destination);const deVoz=()=>voz.gain.setTargetAtTime(vol*conFx,ac.currentTime,.03);
 const T=()=>ac.currentTime+.01,rb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);{const d=rb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const nota=(f,t,d,v,a)=>{const s=ac.createOscillator(),g=ac.createGain();s.type='triangle';s.frequency.setValueAtTime(f,t);if(a)s.frequency.exponentialRampToValueAtTime(a,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(g);g.connect(fx);s.start(t);s.stop(t+d+.03)};
 const ruido=(t,d,v,f)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=rb;s.loop=true;b.type='bandpass';b.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.003);g.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(b);b.connect(g);g.connect(fx);s.start(t,Math.random()*.8);s.stop(t+d+.03)};
 /* Golpes y fanfarrias: se bajan al principio. Las voces (v-..., auto y viaje) van tal cual se grabaron */
 const LISTA=['v-bienvenidos','llega','entra','nombre','sel','bien','mal','oferta','poco','gana','premio','mayor','corte','pierde','auto','redoble','viaje','v-exacto','v-montana','v-plinko','v-tiempo','v-reloj','v-zona','v-melon','v-golf','v-rul','v-paq','caja','caida','ficha','chicharra','fruta','golpe','hoyo','aleta'],esVoz=n=>n==='auto'||n==='viaje'||n.startsWith('v-')||n.startsWith('gp/');let habla=[];
 /* Mientras habla el locutor, la música baja sola */
 const cede=s=>{const t=ac.currentTime,g=mus.gain;g.cancelScheduledValues(t);g.setTargetAtTime(.3*conMu,t,.08);g.setTargetAtTime(conMu,t+s,.35)};
 /* Música compuesta para el juego (taller/sonido/musica.py): cuánto dura la vuelta de cada pista. El archivo trae .1 s de más de cada lado */
 const DUR={sala:125.902,sala2:132.414,atriles:108.679,juego:116.364,ruleta:102.4,paquete:110.769},bajo={},suena={};
 const trae=n=>bajo[n]??=fetch('sonidos/'+n+'.mp3?v=5').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)).catch(()=>{delete bajo[n];return null});
 const nace=(b,v,g,lazo,en=0,r=1)=>{const s=ac.createBufferSource(),k=ac.createGain();s.buffer=b;s.playbackRate.value=r;if(lazo){s.loop=true;s.loopStart=.1;s.loopEnd=Math.min(b.duration,.1+lazo);en=.1}k.gain.value=v;s.connect(k);k.connect(g);s.start(ac.currentTime+.01,en);return{s,k}};
 /* Las pistas pesan: en memoria solo se guardan las dos más recientes */
 let usadas=[];const usa=n=>{usadas=[n,...usadas.filter(x=>x!==n)];for(const x of usadas.splice(2))delete bajo[x]};
 return{ac,
  /* Baja con tiempo las voces que van a salir, y las corta si quien dirige se las salta */
  previo:L=>{L.reduce((p,n)=>p.then(()=>trae(n)),Promise.resolve())},
  calla(){const t=ac.currentTime;for(const x of habla){x.k.gain.setTargetAtTime(0,t,.05);try{x.s.stop(t+.3)}catch(e){}}habla=[];mus.gain.cancelScheduledValues(t);mus.gain.setTargetAtTime(conMu,t+.1,.3)},
  foroTrae:()=>LISTA.reduce((p,n)=>p.then(()=>trae(n)),Promise.resolve()),
  /* Un golpe. Si tardó en bajar, entra en el segundo que le toca; una voz siempre empieza desde el principio. r: más grave o más agudo, solo para efectos */
  foro(n,v=1,en=0,r=1){const t=performance.now(),h=esVoz(n);trae(n).then(b=>{const q=en+(performance.now()-t)/1000;if(!b||q-en>(h?2.2:1.5)||q>=b.duration)return;if(h){cede(b.duration);const x=nace(b,v,voz);if(n.startsWith('gp/'))habla.push(x)}else nace(b,v,fx,0,q-en<.06?en:q,r)})},
  /* Música de fondo: una a la vez, y cambia de volumen sin cortes */
  cama(n,v){for(const k in suena)if(k!==n||!v){const x=suena[k];delete suena[k];x.no=1;if(x.k){x.k.gain.setTargetAtTime(0,ac.currentTime,.3);x.s.stop(ac.currentTime+1.8)}}if(!n||!v)return;const x=suena[n];if(x){if(x.v!==v){x.v=v;x.k?.gain.setTargetAtTime(v,ac.currentTime,.35)}return}const y=suena[n]={v};usa(n);trae(n).then(b=>{if(!b||y.no)return;Object.assign(y,nace(b,.0001,mus,DUR[n]));y.k.gain.setTargetAtTime(y.v,ac.currentTime,.6)})},
  tic(f,v=.3){const t=T();nota(f,t,.07,v,f*.7);ruido(t,.025,v*.6,4200)},
  sello(){const t=T();ruido(t,.05,.5,1700);nota(520,t,.1,.3,780)},
  nota(f,v=.3){const t=T();nota(f,t,.26,v,f*1.005);nota(f*2,t+.01,.12,v*.3)},
  cae(){const t=T();nota(1500,t,1.15,.32,170);ruido(t+1.1,.3,.5,240)},
  mal2(){const t=T();nota(196,t,.32,.42,185);nota(185,t+.3,.32,.42,170);nota(165,t+.6,.85,.46,110);ruido(t+.6,.2,.2,300)},
  musica(on){conMu=on?1:0;mus.gain.cancelScheduledValues(ac.currentTime);mus.gain.setTargetAtTime(conMu,ac.currentTime,.2)},efectos(on){fx.gain.setTargetAtTime(on?1:0,ac.currentTime,.05);conFx=on?1:0;deVoz()},volumen(v){tot.gain.setTargetAtTime(v,ac.currentTime,.03);vol=v;deVoz()},
  suenan:()=>Object.keys(suena)};
}
