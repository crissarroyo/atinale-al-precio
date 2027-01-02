/* Lo que sabe el juego: quién está, en qué paso va y cómo se avanza. También la conexión a la base.
   Un juego es un renglón de la base: juegos/CÓDIGO. Las reglas (database.rules.json) revisan otra vez quién puede hacer cada cosa.
   juego/s guarda el estado completo en texto; juego/x avanza de uno en uno, así que un toque repetido nunca cumple dos pasos */
const pesos=v=>'$'+Number(v||0).toLocaleString('en-US',{minimumFractionDigits:v%1?2:0});
/* Lo que ya salió se queda guardado en el aparato de quien dirige: así la siguiente noche empieza con artículos que no se han visto */
const vio=u=>{u=u.slice(-140);LS.set('vistos',u);return u};
/* Segundos desde que se confirma un paso. La tele y los celulares usan los mismos */
/* sorteo y llama: hasta que se sabe quién es; baja: lo que tarda en bajar las gradas; llega: cuándo ya está en su atril; vuelta: la pausa en los atriles entre un juego y otro */
const TMP={sorteo:4.4,llama:2.1,baja:3.1,llega:5.7,sube:4.9,vuelta:3.2,abre:3.4,otra:1.2,ofre:.8,cada:1.25,gira:2.1,vuelve:5.6,gana:7.2,pasados:1.2,cierra:1,tropieza:1.9};
/* Lo que se gana aparte por atinarle al peso: en el atril, al sumar 100 en la ruleta y en el Gran Paquete */
const BONO={atril:10000,cien:100000,paq:100000};
const ATRILES=4,RONDAS=6,LARGO=18,VIDA=3*864e5,TOPE=9999999;
const azar=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n,TS={'.sv':'timestamp'};
/* Códigos sin vocales, para que no formen palabras */
const LETRAS='BCDFGHJKLMNPQRSTVWXZ',codigo=(n=4)=>Array.from({length:n},()=>LETRAS[azar(LETRAS.length)]).join(''),limpia=c=>String(c||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
/* Monito de quien no escogió: siempre el mismo para la misma persona */
const suerte=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h%100};
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],fecha=m=>{const[a,b]=String(m||'').split('-');return b?MES[b-1]+' de '+a:''};

let _s,_j;
const Q={
 gente:S=>Object.entries(S?.gente||{}).filter(x=>x[1]?.n&&x[1].n[0]!=='#').map(([p,x])=>({p,...x,a:x.a??suerte(p)})).sort((a,b)=>(a.t||0)-(b.t||0)||(a.p<b.p?-1:1)),
 /* Quien pide dirigir manda la clave de la tele en su renglón: «#1234». No es un jugador, así que no sale en ninguna lista */
 llaves:S=>Object.entries(S?.gente||{}).filter(x=>/^#\d{4}$/.test(x[1]?.n||'')).map(([p,x])=>({p,c:x.n.slice(1),t:x.t||0})),
 /* La tele hace el juego y lo cuida hasta que alguien da la clave. Mientras tanto nadie dirige */
 sinDir:S=>!!S&&(!S.org||S.org===S.tv&&!Q.cfg(S).aqui),
 /* Quién presenta: si quien organiza le pasó el control a alguien, esa persona. Si no, dirige quien organiza */
 pres:S=>S?.pres&&S.gente?.[S.pres]?S.pres:'',
 cfg(S){let c={};try{c=JSON.parse(S?.cfg?.s||'{}')||{}}catch(e){}return{r:c.r>=1&&c.r<=3?3:RONDAS,aqui:!!c.aqui}},
 /* El paso en el que va. a: quién está en cada atril; n: nombre y monito de los que han subido; fu: los que ya pasaron al foro */
 j(S){const g=S?.juego,t=g?.s||'';if(t!==_s){_s=t;try{_j=JSON.parse(t)}catch(e){_j=null}}const v=_j||{};return{e:'',r:0,a:[],n:{},o:{},fu:[],u:[],tot:{},bon:{},js:[],rl:[],m:null,...v,x:g?.x||0,t:g?.t||0}},
 /* Atinarle al peso: los centavos no cuentan, porque en el celular se escriben precios cerrados */
 exacto:(o,pr)=>Number.isFinite(o)&&Math.floor(pr+1e-6)===o,
 bono:(v,p,n)=>({...v.bon,[p]:(v.bon?.[p]||0)+n}),
 /* Segundos de más cuando a quien baja le toca tropezarse */
 tz:v=>v.e==='sube'&&v.tz?TMP.tropieza:0,
 nom:(S,v,p)=>S?.gente?.[p]?.n||v.n?.[p]?.[0]||'?',
 mono:(S,v,p)=>S?.gente?.[p]?.a??v.n?.[p]?.[1]??suerte(p),
 /* Entre una ronda y otra: ya hay ganador del atril, o ya terminó lo que se jugaba en el foro */
 entre:v=>v.e==='gana'||['j','rul'].includes(v.e)&&v.m?.f==='fin',
 /* Los que ya están en un atril. El que acaba de ganar deja libre el suyo */
 en:v=>v.e==='fin'?[]:v.a.filter(Boolean),
 libre:v=>{if(v.e==='fin')return 0;const i=Array.from({length:ATRILES},(_,i)=>v.a[i]||null).findIndex(p=>!p||Q.entre(v)&&p===v.w);return i},
 /* Los que están abajo: ni en un atril ni presentando. Quien acaba de jugar ya bajó del suyo */
 lobby(S,v){const P=Q.pres(S),en=new Set(Q.en(v));if(Q.entre(v))en.delete(v.w);return Q.gente(S).filter(x=>x.p!==P&&!en.has(x.p))},
 /* A quién le toca subir: primero quienes no han pasado al foro; si ya pasaron todos, cualquiera menos quien acaba de jugar.
    Si no hay nadie más, esa misma persona regresa a su atril. Así siempre hay cuatro, o todos los que sean si son menos */
 faltan(S,v){const L=Q.lobby(S,v),E=Q.entre(v),ya=new Set(v.e==='fin'?[]:v.fu.map(f=>f.p)),F=L.filter(x=>!ya.has(x.p));if(F.length)return F;const u=E?v.w:v.e==='sube'&&v.ult,O=u?L.filter(x=>x.p!==u):L;return O.length?O:L},
 /* Entre rondas y sin nadie más abajo: siguen los mismos */
 mismos(S,v){if(!Q.entre(v))return false;const L=Q.lobby(S,v);return L.every(x=>x.p===v.w)},
 /* Respuestas de este paso, solo de quienes están en un atril */
 resp(S,v){const o={};for(const p of Q.en(v)){const r=S?.resp?.[p];if(r&&r.x===v.x&&Number.isFinite(r.v)&&r.v>=1&&!(v.tope&&r.v>=v.tope))o[p]=[r.v,r.t||0]}return o},
 /* El sorteo pasa los nombres cada vez más despacio y se detiene en quien salió. d: segundos desde que empezó */
 reel(L,sale,d){const N=26,k=Math.min(N,Math.floor(N*(1-Math.pow(1-Math.min(1,Math.max(0,d-.7)/(TMP.sorteo-1.2)),2.1))+.0001)),i=Math.max(0,L.indexOf(sale));return{k,N,p:L[((i-(N-k))%L.length+L.length)%L.length]}},
 /* Cuándo se ve la oferta de cada atril y cuándo terminan todas */
 sale:(v,p)=>TMP.ofre+Q.en(v).indexOf(p)*TMP.cada,
 finofre:v=>TMP.ofre+(Q.en(v).length-1)*TMP.cada+.8,
};

/* Cada paso arma un solo paquete de cambios que la base acepta completo o rechaza completo */
const W=(S,k,d={})=>{
 const v=Q.j(S),{x,t,...s}=v,pon=(n,f={})=>({'juego/x':x+1,'juego/t':TS,'juego/s':JSON.stringify({...s,...n}),resp:null,...f}),en=Q.en(v);
 if(k==='sube'){ /* sube una sola persona al primer atril libre */
  const E=Q.entre(v);if(!['','sube','fin'].includes(v.e)&&!E)return null;const g=S.gente?.[d.p];if(!g||en.includes(d.p)&&!(E&&d.p===v.w))return null;
  const nueva=!v.e||v.e==='fin',b=nueva?{r:1,fu:[],a:[],n:{},g:codigo(8),tot:{},bon:{},js:[],rl:[]}:{r:E?v.r+1:v.r,fu:v.fu,a:v.a,n:v.n},a=Array.from({length:ATRILES},(_,i)=>b.a[i]||null);
  if(E&&a.includes(v.w))a[a.indexOf(v.w)]=null;const i=a.indexOf(null);if(i<0)return null;a[i]=d.p;
  const n={};for(const p of[...a.filter(Boolean),...b.fu.map(f=>f.p)])n[p]=[Q.nom(S,v,p),Q.mono(S,v,p)];
  return pon({e:'sube',...b,...(nueva&&!v.u.length?{u:LS.get('vistos')||[]}:{}),a,n,i,az:d.az?1:0,tz:azar(12)===0?1:0,lis:d.az?Q.faltan(S,{...v,a}).map(q=>q.p).concat(d.p).slice(-24):null,p:null,o:{},w:null,pr:null,vu:0,tope:null,min:null,m:null,reg:0,...(E?{ult:v.w}:nueva?{ult:null}:{})})}
 /* Entre un juego y otro todos regresan a los atriles: quien jugó deja libre el suyo, y solo si no hay nadie más regresa a él */
 if(k==='regresa'&&Q.entre(v)){const mi=Q.mismos(S,v),a=v.a.map(p=>p===v.w&&!mi?null:p);return pon({e:'sube',a,r:v.r+1,i:null,az:0,lis:null,reg:mi?2:1,ult:v.w,p:null,o:{},w:null,pr:null,vu:0,tope:null,min:null,m:null})}
 if(k==='baja'&&v.e==='sube'){const a=[...v.a];if(!a[d.i])return null;a[d.i]=null;return pon({a,i:null,az:0,lis:null,reg:0})}
 if(k==='prod'&&(v.e==='sube'||Q.entre(v))){const E=Q.entre(v);const{id,nombre,det,foto,cm,base,eje}=d.p,a=E&&!Q.mismos(S,v)?v.a.map(p=>p===v.w?null:p):v.a;if(!a.filter(Boolean).length)return null;return pon({e:'prod',a,r:E?v.r+1:v.r,p:{id,nombre,det,foto,cm,base,eje},vu:1,tope:null,min:null,o:{},w:null,pr:null,u:vio([...v.u.filter(q=>q!==id),id]),i:null,lis:null,m:null,reg:0,ult:null})}
 if(k==='salta'&&v.e==='prod')return pon({e:'sube',p:null,vu:0,tope:null,i:null});
 if(k==='ofre'&&v.e==='prod'){const o=Q.resp(S,v);return Object.keys(o).length?pon({e:'ofre',o}):null}
 if(k==='ver'&&v.e==='ofre'){ /* gana el más cercano sin pasarse; si empatan, quien lo mandó primero */
  const p=d.p;if(p?.id!==v.p.id)return null;const L=Object.entries(v.o).sort((a,b)=>b[1][0]-a[1][0]||a[1][1]-b[1][1]),w=L.find(q=>q[1][0]<=p.precio);
  if(!w)return pon({e:'pasados',min:Math.min(...L.map(q=>q[1][0]))});
  const f={p:w[0],n:Q.nom(S,v,w[0]),v:w[1][0],pr:p.precio,q:p.nombre,r:v.r},ex=Q.exacto(w[1][0],p.precio)?BONO.atril:0;
  return pon({e:'gana',w:w[0],pr:{precio:p.precio,tienda:p.tienda,mes:p.mes},tot:{...v.tot,[w[0]]:(v.tot[w[0]]||0)+p.precio+ex},...(ex?{bon:Q.bono(v,w[0],ex)}:{}),fu:[...v.fu.filter(z=>z.p!==w[0]||(z.r<=3)!==(v.r<=3)),f]},{['hist/'+Date.now().toString(36)+codigo(2)]:JSON.stringify({g:v.g,...f}).slice(0,1000)})}
 if(k==='otra'&&v.e==='pasados')return pon({e:'prod',vu:(v.vu||1)+1,tope:v.min,min:null,o:{}});
 /* Lo que se juega en el foro: d.m es como queda; d.tot, lo que lleva ganado cada quien */
 if(k==='mesa'&&v.e==='gana'||k==='rul'&&v.e==='j'&&Q.entre(v)||k==='paq'&&v.e==='rul'&&Q.entre(v))return d.m?pon({e:k==='mesa'?'j':k,m:d.m,js:k==='mesa'?[...v.js,d.m.k].slice(-12):v.js,p:null,pr:null,o:{},u:vio([...v.u.filter(q=>!d.usa?.includes(q)),...(d.usa||[])])}):null;
 if(k==='m'&&v.m&&v.m.f!=='fin'&&d.m)return pon({m:d.m,...(d.tot?{tot:d.tot}:{}),...(d.bon?{bon:d.bon}:{}),...(d.rl?{rl:d.rl}:{})});
 if(k==='fin'&&(v.e==='sube'||Q.entre(v)||v.e==='paq'&&v.m?.f==='fin'))return pon({e:'fin',gp:v.e==='paq'?v.m.w:'',m:null});
 if(k==='cero')return{'juego/x':x+1,'juego/t':TS,'juego/s':JSON.stringify({e:'',u:v.u}),resp:null};
 return null};

const guarda=(caja,pre)=>({get(k,d=null){try{const v=caja().getItem(pre+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{v===null?caja().removeItem(pre+k):caja().setItem(pre+k,JSON.stringify(v))}catch(e){}}});
const LS=guarda(()=>localStorage,'atinale-'),SS=guarda(()=>sessionStorage,'atinale-');

/* Base de datos (Firebase Realtime Database). Se entra sin cuenta: cada aparato recibe su propia clave anónima */
async function abreBase(conf){
 const v='https://www.gstatic.com/firebasejs/12.7.0/',[A,U,D]=await Promise.all([import(v+'firebase-app.js'),import(v+'firebase-auth.js'),import(v+'firebase-database.js')]);
 const app=A.initializeApp(conf,window.OTRO),au=U.getAuth(app),db=D.getDatabase(app),r=j=>D.ref(db,'juegos/'+j);let off=0,net=false,deja=null,vez=0;
 D.onValue(D.ref(db,'.info/serverTimeOffset'),s=>off=s.val()||0);D.onValue(D.ref(db,'.info/connected'),s=>net=!!s.val());
 await au.authStateReady();if(!au.currentUser)await U.signInAnonymously(au);
 return{uid:()=>au.currentUser?.uid,now:()=>Date.now()+off,online:()=>net,
  /* Sigue un juego en vivo. cb recibe null si no existe, ya se borró o venció. Un rechazo suelto al reconectarse no cuenta: se vuelve a preguntar */
  sigue(j,cb){const yo=++vez;let mal=0;deja?.();deja=null;if(!j)return;const oye=()=>{if(yo!==vez)return;deja=D.onValue(r(j),s=>{if(yo!==vez)return;mal=0;cb(s.val())},e=>{if(yo!==vez)return;const p=/permission/i.test(e?.code||e?.message||'');if(p&&++mal===3)cb(null);setTimeout(oye,!p?2500:mal<3?900:15000)})};oye()},
  async lee(j){try{return(await D.get(r(j))).val()}catch(e){if(/permission/i.test(e?.code||e?.message||''))return null;throw e}},
  update:(j,u)=>D.update(r(j),u),crea:(j,x)=>D.set(r(j),x),borra:j=>D.set(r(j),null)};
}
/* Quien quiere dirigir desde su celular da la clave que enseña la tele. La tele la revisa y le pasa el control: nadie más puede tomarlo */
const pideLlave=(db,j,c)=>db.update(j,{['gente/'+db.uid()]:{n:'#'+c,u:db.uid(),t:TS}});
const revisaLlaves=(S,yo,clave)=>{if(!S||S.org!==yo||S.tv!==yo)return null;const L=Q.llaves(S);if(!L.length)return null;const u={},ok=L.filter(x=>x.c===clave).sort((a,b)=>a.t-b.t)[0];for(const x of L)u['gente/'+x.p]=null;if(ok){u.org=ok.p;u.pres=null;u['cfg/s']=JSON.stringify({r:Q.cfg(S).r,...(ok.p===yo?{aqui:1}:{})})}return{u,ok:!!ok,mal:ok?0:L.length}};
/* Hace un juego nuevo con un código que nadie esté usando */
async function juegoNuevo(db,quien){let mal;for(let i=0;i<6;i++){const j=codigo();try{if(await db.lee(j))continue;await db.crea(j,{t:TS,...quien});return j}catch(e){mal=e}}throw mal||Error('sin código')}
/* Dibujo de un código QR como un solo trazo */
function trazoQR(texto){const q=qrcode(0,'M');q.addData(texto);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let i=0;i<n;i++)if(q.isDark(y,i)){let w=1;while(i+w<n&&q.isDark(y,i+w))w++;d+=`M${i} ${y}h${w}v1h-${w}z`;i+=w}return{n,d}}
const svgQR=(q,t)=>`<svg viewBox="-3 -3 ${q.n+6} ${q.n+6}" role="img" aria-label="${t}" shape-rendering="crispEdges"><rect x="-3" y="-3" width="${q.n+6}" height="${q.n+6}" fill="#fff"/><path fill="#1d1456" d="${q.d}"/></svg>`;
const LIGA=j=>new URL('./',location.href).href+'#'+j;
const monito=(a,c='')=>`<i class="mono ${c}" style="background-position:${a%10/9*100}% ${(a/10|0)/9*100}%"></i>`;
if(typeof module!=='undefined')module.exports={Q,W,TMP,BONO,pesos,azar,suerte,revisaLlaves};
