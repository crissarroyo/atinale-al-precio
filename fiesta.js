/* Celebraciones: papelitos, monedas y destellos encima de la tele. nivel 1: papelitos; 2: premio, con monedas; 3: premio mayor */
const Fiesta=(()=>{
 const NC=24,COL=['#ffb515','#e8175d','#0fb9b4','#7a45f0','#fffaf0','#ff6b1a'],quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,V=(document.currentScript.src.match(/v=(\d+)/)||[])[1]||'0';
 let c=null,x=null,L=[],hasta=0,cae=0,niv=0,ult=0,des=0,mon=null,W=0,H=0;
 const al=(a,b)=>a+Math.random()*(b-a);
 function mide(){const k=Math.min(1,1920/innerWidth);W=c.width=Math.round(innerWidth*k);H=c.height=Math.round(innerHeight*k)}
 function inicia(el){c=el;x=c.getContext('2d');mide();addEventListener('resize',mide);mon=Object.assign(new Image(),{src:`foro/monedas.webp?v=${V}`})}
 const papel=(px,py,vx,vy)=>({t:0,px,py,vx,vy,a:al(0,6),b:al(0,6),va:al(-7,7),vb:al(4,11),w:al(.007,.013)*H,h:al(.012,.021)*H,c:COL[Math.random()*COL.length|0]}),moneda=(px,py,vx,vy)=>({t:1,px,py,vx,vy,f:al(0,NC),vf:al(16,34),r:al(.045,.08)*H});
 /* Dos cañones a los lados; en los premios grandes, además llueven monedas */
 function tira(n){if(!c)return;niv=n;const k=quieto?.3:1;hasta=n>2?6.5:n>1?3.2:0;cae=0;des=n>1&&!quieto?1:0;for(const s of[0,1])for(let i=0;i<(n>2?90:n>1?60:36)*k;i++)L.push(papel(s?W*1.01:-W*.01,H*al(.72,.95),(s?-1:1)*al(.10,.62)*W,-al(.55,1.35)*H));if(n>1)for(let i=0;i<(n>2?26:14)*k;i++)L.push(moneda(W*al(.3,.7),H*1.05,al(-.22,.22)*W,-al(.95,1.45)*H))}
 function cuadro(){if(!c)return;const t=performance.now()/1000,dt=Math.min(.05,ult?t-ult:0);ult=t;if(!L.length&&hasta<=0&&des<=0){if(cuadro.s)x.clearRect(0,0,W,H);cuadro.s=0;return}cuadro.s=1;x.clearRect(0,0,W,H);
  if(hasta>0){hasta-=dt;cae+=dt*(quieto?10:niv>2?34:16);while(cae>1){cae--;L.push(Math.random()<(niv>2?.5:.35)?moneda(al(0,1)*W,-.08*H,al(-.03,.03)*W,al(.1,.3)*H):papel(al(0,1)*W,-.05*H,al(-.06,.06)*W,al(.05,.25)*H))}}
  if(des>0){des-=dt*1.6;x.fillStyle=`rgba(255,240,200,${(Math.max(0,des)*.55).toFixed(3)})`;x.fillRect(0,0,W,H)}
  const g=.95*H;L=L.filter(q=>{q.vy+=(q.t?g:g*.55)*dt;if(!q.t){q.vy*=Math.pow(q.vy>0?.22:.5,dt);q.vx*=Math.pow(.32,dt)}q.px+=q.vx*dt;q.py+=q.vy*dt;if(q.py>H*1.12&&q.vy>0)return false;
   if(q.t){q.f+=q.vf*dt;if(mon.complete&&mon.naturalWidth){const s=mon.naturalHeight/4,f=(q.f|0)%NC;x.drawImage(mon,(f%6)*s,(f/6|0)*s,s,s,q.px-q.r,q.py-q.r,q.r*2,q.r*2)}}
   else{q.a+=q.va*dt;q.b+=q.vb*dt;const e=Math.cos(q.b);x.save();x.translate(q.px+Math.sin(q.a)*q.w*2,q.py);x.rotate(q.a);x.scale(1,e);x.fillStyle=q.c;x.globalAlpha=1;x.fillRect(-q.w/2,-q.h/2,q.w,q.h);if(e<0){x.fillStyle='rgba(10,5,40,.28)';x.fillRect(-q.w/2,-q.h/2,q.w,q.h)}x.restore()}
   return true})}
 return{inicia,tira,cuadro,para(){L=[];hasta=0;des=0}}
})();
