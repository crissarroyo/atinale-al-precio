/* Bots: participantes que contestan solos. Bot.piensa dice qué contesta un bot en este paso y a qué hora de la base lo manda.
   Conocen el precio de la tienda pero nunca lo usan tal cual: a cada producto le ponen un error al azar, el mismo durante toda la partida,
   así que a veces le atinan, a veces se quedan cortos y a veces se pasan. Usa Q y TMP de datos.js, G y JT de juegos.js y la lista de productos.js */
const Bot=(()=>{
 const uno=()=>azar(1e6)/1e6,entre=(a,b)=>a+(b-a)*uno(),campana=()=>Math.sqrt(-2*Math.log(1-uno()))*Math.cos(2*Math.PI*uno());
 /* Un número como los que diría una persona: 85, 349, 1,250 */
 const redondo=x=>{const m=x<60?1:x<300?5:x<1000?10:x<4000?50:x<20000?100:500,r=Math.max(1,Math.round(x/m)*m);return x>=90&&uno()<.35?r-1:r};
 /* Lo que cada bot trae en la cabeza durante una partida: su error en cada producto y lo que ya probó en Contra Reloj */
 const mem={},cabeza=(v,p)=>mem[p]?.g===v.g?mem[p]:mem[p]={g:v.g,z:{},h:[],hk:''};
 const cree=(v,p,id,k=1)=>{const z=cabeza(v,p).z,x=window.PRODUCTOS.find(q=>q.id===id)?.precio||100;z[id]??=Math.max(-2.2,Math.min(2.2,campana()));return x*Math.exp(z[id]*k*(x<260?.1:x<4000?.2:.15))};
 const cerca=(v,p,id,a,b,k)=>{const c=Math.log(cree(v,p,id,k));return Math.abs(Math.log(a)-c)<=Math.abs(Math.log(b)-c)};
 const PERM=[];for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++)for(let d=0;d<4;d++)if(new Set([a,b,c,d]).size===4)PERM.push([a,b,c,d]);

 /* Se llama una sola vez por paso. Devuelve null si a este bot no le toca nada */
 function piensa(S,v,p){
  const t=v.t,en=(a,b)=>t+1000*entre(a,b);
  if(v.e==='prod'){
   if(!Q.en(v).includes(p))return null;let r=redondo(cree(v,p,v.p.id)*entre(.84,.98));
   if(v.tope)r=Math.min(r,redondo(v.tope*entre(.7,.94)),Math.ceil(v.tope)-1);const ini=v.vu>1?TMP.otra:TMP.abre;return{r:Math.max(1,r),at:en(ini+3,ini+9)}}
  if(G.turno(v)!==p)return null;const m=v.m,f=m.f;
  if(v.e==='rul'){
   if(f==='tira')return{r:`g${m.idx},${entre(13,36).toFixed(1)}`,at:en(1.5,3.2)};
   const T=G.tot100(m.ti[p]),B=Math.max(0,...m.ord.slice(0,m.i).map(q=>G.tot100(m.ti[q])).filter(x=>x<=100));return{r:T<B||T<=55||T<70&&uno()<.5?1:0,at:en(1.8,3.6)}}
  if(v.e==='paq'){
   if(f==='ve1')return{r:uno()<.6?'j':'p',at:en(3.5,6)};
   return{r:redondo(m.pq[f==='of1'?0:1].reduce((a,q)=>a+cree(v,p,q.id),0)*entre(.88,.99)),at:en(6,11)}}
  if(m.k==='montana'&&f==='juega')return{r:Math.max(1,Math.round(cree(v,p,m.it[m.i].id))),at:en(3,7)};
  if(m.k==='plinko'){
   if(f==='precios')return{r:m.it.map((q,i)=>cerca(v,p,q.id,m.op[i][0],m.op[i][1],1.6)?0:1).join(''),at:en(7,12)};
   if(f==='tira'&&m.fi>0)return{r:3+azar(5),at:m.cae?en(JT.cae+.6,JT.cae+1.8):en(1.5,3.5)}}
  if(m.k==='tiempo'&&f==='juega'){ /* va cerrando entre lo más alto que se quedó corto y lo más bajo que se pasó */
   const lo=Math.max(0,...m.hi.filter(h=>h[1]>0).map(h=>h[0])),hi=Math.min(Infinity,...m.hi.filter(h=>h[1]<0).map(h=>h[0])),r=!m.hi.length?redondo(cree(v,p,m.it[m.i].id)):hi===Infinity?redondo(lo*1.16):!lo?redondo(hi*.86):(lo+hi)/2;
   return{r:Math.max(lo+1,Math.min(hi-1,Math.round(r))),at:en(1.7,3)}}
  if(m.k==='reloj'&&f==='juega'){ /* solo prueba acomodos que cuadren con lo que ya le contestaron */
   const c=cabeza(v,p),k=v.r+'|'+m.it.map(q=>q.id);if(c.hk!==k){c.hk=k;c.h=[]}if(m.ac!==null)c.h.push([m.as,m.ac]);
   const cu=o=>o.reduce((s,e,i)=>s+Math.abs(Math.log(m.et[e]/cree(v,p,m.it[i].id))),0),L=PERM.filter(o=>c.h.every(([h,ac])=>o.filter((e,i)=>e===h[i]).length===ac)).sort((a,b)=>cu(a)-cu(b));
   return{r:(L[0]||PERM[azar(24)]).join(''),at:m.in?en(4,6.5):en(6,9)}}
  if(m.k==='zona'&&f==='sube'){const a=(cree(v,p,m.pz.id,.55)-m.an/2-m.lo)/(m.es-m.an);return{r:now=>Math.round(Math.min(1,Math.max(0,(now-m.ini)/m.dur/1000))*1000),at:m.ini+Math.min(.97,Math.max(.03,a))*m.dur*1000}}
  if(m.k==='melon'&&f==='elige')return{r:cerca(v,p,m.pz.id,m.op.m,m.op.s,1.2)?'m':'s',at:en(4,7)};
  if(m.k==='golf'){
   if(f==='ordena')return{r:m.it.map((q,i)=>[cree(v,p,q.id,1.3),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join(''),at:en(7,12)};
   if(f==='tira'){const pe=m.ti?1750:1950;return{r:now=>Math.round(1000*G.apunta(v,now)),at:t+pe/2*(3+azar(4))+campana()*95}}} /* le pega cuando la marca va pasando por en medio, con mal pulso */
  return null}
 return{piensa}
})();
if(typeof module!=='undefined')module.exports={Bot};
