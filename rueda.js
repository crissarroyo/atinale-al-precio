/* La rueda de la ruleta: se dibuja igual en la tele y en los celulares. En el celular se acomoda y se lanza con el dedo.
   p es el número de enfrente (0 a 19, en el orden de RUEDA); entre uno y otro va en decimales. Las cuentas del giro están en juegos.js (G.giro) */
const Rueda=(()=>{
 function dibuja(c,p){const le=document.fonts?.check?.('900 40px Montserrat')!==false;if(!c||Math.abs((c._p??-99)-p)<.0005&&c._l===le)return;c._p=p;c._l=le;const g=c.getContext('2d'),W=640,H=654,R=324;g.fillStyle='#07051c';g.fillRect(0,0,W,H);
  const b=Math.round(p),D=Math.PI/10;for(let i=-5;i<=5;i++){const k=((b+i)%20+20)%20,a=(b+i-p)*D,a1=Math.max(-Math.PI/2,a-D/2),a2=Math.min(Math.PI/2,a+D/2);if(a1>=a2)continue;const y1=H/2+R*Math.sin(a1),y2=H/2+R*Math.sin(a2),n=RUEDA[k],co=Math.cos(a),an=W/2*(.955+.045*co);
   g.fillStyle=n===100?'#ffb515':n===5||n===15?'#0fb9b4':k%2?'#3a1fa0':'#e8175d';g.fillRect(W/2-an,y1,an*2,y2-y1+1);
   g.fillStyle='#fffaf0';g.fillRect(W/2-an,y2-3*co,an*2,Math.max(1,5*co));
   if(co>.12){g.save();g.translate(W/2,H/2+R*Math.sin(a));g.scale(1,co);g.fillStyle=n===100?'#1d1456':'#fff';g.font=`900 ${n===100?96:88}px Montserrat`;g.textAlign='center';g.textBaseline='middle';g.fillText(n,0,5);g.restore()}
   const s=1-co;if(s>.004){g.fillStyle=`rgba(5,3,25,${Math.min(.93,s*1.25)})`;g.fillRect(W/2-an-1,y1-1,an*2+2,y2-y1+3)}}
  const z=g.createLinearGradient(0,H/2-122,0,H/2+74);z.addColorStop(0,'rgba(255,255,255,0)');z.addColorStop(.45,'rgba(255,255,255,.16)');z.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=z;g.fillRect(8,H/2-122,W-16,196)}

 /* ---- En el celular ---- h: {S, now, puede(p), mueve(p, respuesta), lanza(p, respuesta)} */
 let h=null,L={k:''},dr=null,ult=0;const md=x=>((x%20)+20)%20,cir=x=>md(x+10)-10,ESP=324/654*Math.PI/10;   // alto de un número, en partes del alto del dibujo
 const cv=()=>document.getElementById('rueda'),di=t=>{const e=document.getElementById('rueda-m');if(e&&e.textContent!==t)e.textContent=t};
 const libre=(S,v)=>{const m=v.m;if(v.e!=='rul'||m?.f!=='tira')return false;const r=G.lee(G.resp(S,v));return!(r&&r.w!==undefined)&&G.resp(S,v)!==1&&!L.va};
 const estado=(v,p,g)=>{const k=v.g+'|'+v.x+'|'+p;if(L.k!==k){L={k,pos:L.pos!==undefined&&v.m.f==='gira'?L.pos:g.p,v:0,env:g.p,te:0,va:0,of:null};dr=null}return L};
 const suelta=(v,p,w)=>{const a=L;a.va=Date.now();a.v=0;di('');h.lanza(p,`g${md(a.pos).toFixed(2)},${w.toFixed(1)}`)};
 function cuadro(){
  const c=h&&cv();if(!c){ult=0;return setTimeout(()=>requestAnimationFrame(cuadro),90)}
  requestAnimationFrame(cuadro);const S=h.S();if(!S)return;const v=Q.j(S);if(v.e!=='rul'||!v.m)return;
  const t=performance.now()/1000,dt=Math.min(.1,ult?t-ult:0),p=c.dataset.p,g=G.giro(S,v,h.now()),mia=!c.closest('[inert]')&&h.puede(p),a=estado(v,p,g);ult=t;
  if(mia&&v.m.f==='tira'&&!g.va&&a.va&&Date.now()-a.va>6000)a.va=0;   // no llegó el lanzamiento: que lo intente otra vez
  c.classList.toggle('mia',mia&&libre(S,v));
  if(mia&&v.m.f==='tira'&&!g.va){ /* la trae en la mano, o se está acomodando sola */
   
   if(!dr&&!a.va){if(Math.abs(a.v)>.3){a.pos+=a.v*dt;a.v*=Math.exp(-dt*4)}else{a.v=0;a.pos+=(Math.round(a.pos)-a.pos)*(1-Math.exp(-dt*9))}}
   if(!a.va&&Math.abs(cir(a.pos-a.env))>.04&&Date.now()-a.te>140){a.te=Date.now();a.env=a.pos;h.mueve(p,'p'+md(a.pos).toFixed(2))}
   a.of=null;return dibuja(c,a.pos)}
  /* Si quien dirige trae abierta una versión anterior, no entiende la fuerza: se le pide que gire como antes */
  if(mia&&v.m.f==='tira'&&g.ya&&Date.now()-a.va>5000){a.va=Date.now();h.mueve(p,1)}
  if(g.va){a.of??=cir(a.pos-g.p);a.of*=Math.exp(-dt*7);a.pos=g.p+a.of}else{a.of=null;a.pos+=cir(g.p-a.pos)*(1-Math.exp(-dt*14))}
  dibuja(c,a.pos)}
 const baja=e=>{const c=e.target;if(c.id!=='rueda'||!h||c.closest('[inert]')||e.button>0)return;const S=h.S(),v=S&&Q.j(S);if(!v||!libre(S,v)||!h.puede(c.dataset.p))return;
  e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(z){}const a=estado(v,c.dataset.p,G.giro(S,v,h.now()));a.v=0;di('');dr={id:e.pointerId,k:a.k,y:e.clientY,pos:a.pos,alto:c.getBoundingClientRect().height*ESP,L:[[e.timeStamp,a.pos]]};c.classList.add('toma')};
 const mueve=e=>{if(!dr||e.pointerId!==dr.id||dr.k!==L.k)return;for(const q of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])dr.L.push([q.timeStamp,dr.pos-(q.clientY-dr.y)/dr.alto]);L.pos=dr.L.at(-1)[1];if(dr.L.length>60)dr.L.splice(0,20)};
 const deja=e=>{if(!dr||e.pointerId!==dr.id)return;const d=dr,c=cv();dr=null;c?.classList.remove('toma');if(d.k!==L.k||!c)return;const S=h.S(),v=Q.j(S);if(!libre(S,v))return;
  /* La fuerza: qué tan rápido iba el dedo en la última décima de segundo antes de soltarla */
  const u=d.L.at(-1),i=d.L.find(q=>u[0]-q[0]<=100)||u,s=(u[0]-i[0])/1000;let w=e.type==='pointerup'&&e.timeStamp-u[0]<70&&s>.012?-(u[1]-i[1])/s:0;
  if(Math.abs(w)>=G.FMIN)return suelta(v,c.dataset.p,w);L.v=-w;if(Math.abs(w)>5)di('Más fuerte: tiene que dar al menos una vuelta.')};
 return{dibuja,inicia(o){h=o;document.addEventListener('pointerdown',baja);document.addEventListener('pointermove',mueve);for(const k of['pointerup','pointercancel'])document.addEventListener(k,deja);requestAnimationFrame(cuadro)},
  /* Para quien no puede arrastrarla: sale desde donde la dejó, con una fuerza al azar */
  toque(v,S){if(!libre(S,v))return;const a=L.pos??v.m.idx;L.va=Date.now();return`g${md(a).toFixed(2)},${(13+azar(230)/10).toFixed(1)}`}}
})();
if(typeof module!=='undefined')module.exports={Rueda};
