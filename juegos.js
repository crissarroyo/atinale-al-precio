/* Los siete juegos del foro, la ruleta y el Gran Paquete: qué guarda cada uno, cuándo avanza y quién gana.
   Todo vive en juego/s dentro de m. Quien dirige revisa las respuestas: su aparato es el único que conoce los precios.
   m.f es el momento: pres (sale el premio), exp (se explica), sale (se enseña uno por uno lo que se va a jugar; m.vi es cuál), lo propio de cada juego, y fin */
const JN={montana:'La Montaña Siniestra',plinko:'Plinko',tiempo:'El Tiempo Es Oro',reloj:'Contra Reloj',zona:'En la Zona Ganadora',melon:'Con Melón o con Sandía',golf:'El Hoyo Ganador',rul:'La Ruleta',paq:'El Gran Paquete'};
const JR={
 montana:'Di cuánto cuestan tres artículos. Por cada peso de diferencia, tu monito sube un escalón. Si pasa del 25, se cae.',
 plinko:'Ya tienes una ficha. Por cada precio que le atines te llevas otra. Luego las sueltas desde arriba.',
 tiempo:'Dos premios y un minuto. Di un precio: te contestan si cuesta más o cuesta menos, hasta que le atines.',
 reloj:'Acomoda los cuatro precios en 45 segundos y jala la palanca. Solo te dice cuántos están bien.',
 zona:'La ventana sube por los precios. Párala cuando creas que el precio quedó adentro. Solo hay una oportunidad.',
 melon:'Un premio y dos precios. ¿Cuál es el bueno, el del melón o el de la sandía?',
 golf:'Ordena cinco artículos, del más barato al más caro. Mientras más seguidos aciertes, más cerca tiras. Tienes dos tiros para meterla y llevarte el auto.',
 rul:'Una o dos vueltas para acercarse a 100 sin pasarse. Si sumas 100 exactos, te llevas '+pesos(BONO.cien)+'.',
 paq:'Cada finalista le pone precio a un paquete. Gana quien se acerque más sin pasarse. Si fallas por mil pesos o menos, te llevas los dos. Si le atinas al peso, ganas '+pesos(BONO.paq)+' más.'};
const RUEDA=[100,15,80,35,60,20,40,75,55,95,50,85,30,65,10,45,70,25,90,5],CASILLAS=[100,500,1000,0,10000,0,1000,500,100],FILAS=12;
const JT={abre:2.3,paso:.42,tablero:1.1,cae:6.4,gira:7.4,rev:2.2,auto:8.2,fila:.95,rueda:2.7};
/* El Hoyo Ganador: qué tan cerca se tira según los aciertos seguidos y qué tan derecho hay que pegarle */
const LINEA=[.02,.10,.23,.36,.49,.62],TINO=[.08,.12,.17,.24,.33,.45];
const G=(()=>{
 const alea=()=>azar(1e6)/1e6,revuelve=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=azar(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 const sinP=q=>{const o={};for(const k of['id','nombre','det','foto','cm','base','eje','tipo','m3'])if(q[k]!==undefined)o[k]=q[k];return o};
 /* Escoge artículos al azar: primero los que no han salido, después los que salieron hace más tiempo */
 /* De los autos cuenta el modelo: no sale otra pintura del mismo hasta que salieron los demás, ni dos del mismo a la vez */
 const mode=p=>p.tipo==='auto'?p.m3.split('-')[0]:p.id;
 const escoge=(P,u,n,cumple,ya=[])=>{const ul=p=>p.tipo==='auto'?u.map(i=>i.startsWith('auto-'+mode(p)+'-')).lastIndexOf(true):u.lastIndexOf(p.id),vi=new Set(),L=revuelve(P.filter(p=>cumple(p)&&!ya.includes(p.id))).map(p=>[ul(p),u.lastIndexOf(p.id),p]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).filter(q=>!vi.has(mode(q[2]))&&vi.add(mode(q[2])));return L.slice(0,n).map(q=>q[2])};
 const super_=p=>p.precio<260,casa=p=>p.precio>=260&&p.precio<4000,auto_=p=>p.tipo==='auto',grande=p=>p.precio>=2700&&!auto_(p),entero=p=>p.precio%1===0;
 /* Para los atriles: cosas de la casa, y del súper si ya no hay */
 const atril=(P,u)=>{const nu=new Set(u),A=P.filter(p=>p.precio>=140&&p.precio<3500),F=A.filter(p=>!nu.has(p.id));if(F.length)return F;const v=[...A].sort((a,b)=>u.lastIndexOf(a.id)-u.lastIndexOf(b.id));return v.slice(0,Math.max(1,Math.ceil(v.length/3)))};
 /* Un precio falso que suena posible */
 const falso=p=>{const c=p%1,n=Math.trunc(p),r=+String(n).split('').reverse().join(''),d=Math.abs(r-n)/n;if(n>=10&&n<1000&&r>=10&&d>.1&&d<.75&&azar(3))return r+c;const s=azar(2)?1:-1,m=n<1000?1:n<6000?10:100,x=Math.round(n*(1+s*(.14+.2*alea()))/m)*m+(n<1000?0:n%m);return(x===n?n+m*3:x)+c};
 const bonito=x=>{const b=10**Math.floor(Math.log10(x));return[1,1.5,2,3,4,5,6,8,10].map(k=>k*b).reduce((a,k)=>Math.abs(k-x)<Math.abs(a-x)?k:a)};
 const suma=(v,p,n)=>({...v.tot,[p]:(v.tot?.[p]||0)+n}),de=(P,id)=>P.find(p=>p.id===id)?.precio;
 /* Lo que se está enseñando uno por uno: los artículos del juego o los premios de un paquete */
 const sale=v=>{const m=v.m;if(!m||m.f!=='sale')return null;const L=v.e==='paq'?m.pq[m.pk]:m.it;return{L,i:m.vi,n:L.length,p:L[m.vi]}};
 const seg=(S,v)=>v.r<=3?1:2;
 /* A quién le toca contestar ahorita */
 /* En el Gran Paquete el presentador cuenta cada premio (voces.js); z trae sus tiempos */
 const voz=(v,s=sale(v))=>s&&v.e==='paq'&&typeof Voz!=='undefined'?Voz.de(s.p,s.i):null,conVoz=p=>typeof VOCES==='undefined'||!!VOCES[p.id];
 const turno=v=>{const m=v.m;if(!m||m.f==='fin')return'';if(v.e==='j')return m.p;if(v.e==='rul')return['tira','otra'].includes(m.f)?m.ord[m.i]:'';if(v.e==='paq')return m.f==='ve1'?m.fi[0]:m.f==='of1'?m.du[0]:m.f==='of2'?m.du[1]:'';return''};
 const resp=(S,v)=>{const p=turno(v),r=p&&S?.resp?.[p];return r&&r.x===v.x?r.v:undefined};
 const num=r=>Number.isFinite(r)&&r>=1&&r<=TOPE;
 /* Lo que espera una respuesta de quien juega. d: segundos desde que empezó el paso */
 const pide=(v,d)=>{const m=v.m,t=m&&turno(v);if(!t)return'';
  if(v.e==='rul')return m.f==='tira'?'gira':'otra';if(v.e==='paq')return m.f==='ve1'?'pasa':'num';
  return{montana:m.f==='juega'&&'num',plinko:m.f==='precios'?'dos':m.f==='tira'&&m.fi>0&&(!m.cae||d>JT.cae)&&'col',tiempo:m.f==='juega'&&'num',reloj:m.f==='juega'&&'orden',zona:m.f==='sube'&&'alto',melon:m.f==='elige'&&'fruta',golf:m.f==='ordena'?'fila':m.f==='tira'&&'putt'}[m.k]||''};

 /* Arma un juego para quien pasó al foro. Devuelve null si no alcanzan los artículos */
 function arma(k,p,P,u){
  const uno=(c,n=1,ya)=>{const L=escoge(P,u,n,c,ya);return L.length===n?L:null},b={k,p,f:'exp'};let L,z;
  const premio=()=>azar(4)===0&&uno(auto_)||uno(grande);   // los autos salen de vez en cuando; en el golf, siempre
  if(k==='montana'){z=premio();L=uno(q=>super_(q)&&q.precio>=20);return z&&L&&(L=uno(q=>super_(q)&&q.precio>=20,3))?{...b,f:'pres',pz:sinP(z[0]),it:L.map(sinP),i:0,of:[],prs:[],pos:0}:null}
  if(k==='plinko'){L=uno(super_,4);return L&&{...b,it:L.map(sinP),op:L.map(q=>revuelve([q.precio,falso(q.precio)])),tir:[],gan:0}}
  if(k==='tiempo'){L=uno(q=>entero(q)&&q.precio>=100&&q.precio<3000&&!super_(q),2);return L&&{...b,it:L.sort((a,c)=>a.precio-c.precio).map(sinP),i:0,hi:[],gp:[]}}
  if(k==='reloj'){for(let t=0;t<40;t++){L=uno(q=>q.precio>=300&&q.precio<16000,4);if(!L)return null;const o=L.map(q=>q.precio).sort((a,c)=>a-c);if(o.every((x,i)=>!i||x>o[i-1]*1.12)||t>25){let as;do as=revuelve([0,1,2,3]);while(as.every((e,i)=>o[e]===L[i].precio));return{...b,it:L.map(sinP),et:revuelve(o),as,ac:null,in:0}}
    u=[...u,L[azar(4)].id]}return null}
  if(k==='zona'){z=azar(4)===0&&uno(auto_)||uno(q=>q.precio>=1500&&!auto_(q));if(!z)return null;const pr=z[0].precio,an=bonito(pr*.13),es=an*5,m=an/10,lo=Math.max(m,Math.round((pr-es*(.42+.42*alea()))/m)*m);return{...b,f:'pres',pz:sinP(z[0]),lo,es,an,dur:24}}
  if(k==='golf'){z=uno(auto_);if(!z)return null;for(let t=0,X=u;t<40;t++){L=escoge(P,X,5,super_);if(L.length<5)return null;const o=L.map(q=>q.precio).sort((a,c)=>a-c);if(o.every((x,i)=>!i||x>o[i-1]*1.09)||t>30&&new Set(o).size===5){while(L.every((p,i)=>p.precio===o[i]))L=revuelve(L);return{...b,f:'pres',pz:sinP(z[0]),it:L.map(sinP),li:0,ti:0}};X=[...X,L[azar(5)].id]}return null}
  if(k==='melon'){z=premio();if(!z)return null;const o=revuelve([z[0].precio,falso(z[0].precio)]);return{...b,f:'pres',pz:sinP(z[0]),op:{m:o[0],s:o[1]}}}
  return null}
 const usa=m=>[...(m.it||[]),m.pz,...(m.pq||[]).flat()].filter(Boolean).map(q=>q.id);

 /* Lo que cambia sin que nadie toque un botón: contestó quien juega o se acabó el tiempo */
 function auto(S,v,P,now){
  const m=v.m;if(!m||m.f==='fin')return null;const r=resp(S,v),d=(now-v.t)/1000,pr=id=>de(P,id);
  if(v.e==='rul')return ruleta(S,v,r,now);
  if(v.e==='paq'){if(m.f==='ve1'&&(r==='j'||r==='p')&&d>1){const[a,b]=m.fi;return{m:{...m,f:'of1',du:r==='j'?[a,b]:[b,a]}}}return null}
  if(m.k==='plinko'&&m.f==='tira'&&m.fi>0&&r>=1&&r<=9&&(!m.cae||d>JT.cae-.4)){let c=Math.round(r)-1,x=c,cam='';for(let i=0;i<FILAS;i++){let s=azar(2)?.5:-.5;if(x+s<0||x+s>8){if(i%2||x+s<-.5||x+s>8.5)s=-s}x+=s;cam+=s>0?'1':'0'}const g=CASILLAS[x];return{m:{...m,fi:m.fi-1,cae:{c,cam,b:x,g},tir:[...m.tir,g],gan:m.gan+g}}}
  if(m.k==='tiempo'&&m.f==='juega'){const p=pr(m.it[m.i].id),cierra=gp=>({m:{...m,f:'fin',gp,prs:m.it.map(q=>pr(q.id)),g:gp.length,va:gp.reduce((a,b)=>a+b,0),que:Math.max(0,m.hasta-now)},tot:suma(v,m.p,gp.reduce((a,b)=>a+b,0))});
   if(num(r)){if(r===p){const gp=[...m.gp,p];return m.i?cierra(gp):{m:{...m,i:1,hi:[],gp,bien:1}}}return{m:{...m,bien:0,hi:[...m.hi,[r,r<p?1:-1]].slice(-40)}}}
   return now>m.hasta+350?cierra(m.gp):null}
  if(m.k==='reloj'&&m.f==='juega'){const cu=as=>as.filter((e,i)=>m.et[e]===pr(m.it[i].id)).length,cierra=(as,ac)=>{const prs=m.it.map(q=>pr(q.id)),va=prs.reduce((a,p,i)=>a+(ac!==null&&m.et[as[i]]===p?p:0),0);return{m:{...m,f:'fin',as,ac:ac||0,prs,g:ac||0,va,que:Math.max(0,m.hasta-now)},tot:suma(v,m.p,va)}};
   if(typeof r==='string'&&/^[0-3]{4}$/.test(r)&&new Set(r).size===4){const as=[...r].map(Number),ac=cu(as);return ac===4?cierra(as,4):{m:{...m,as,ac,in:m.in+1}}}
   return now>m.hasta+350?cierra(m.as,m.ac):null}
  if(m.k==='golf'){if(m.f==='tira'&&Number.isFinite(r)&&Math.abs(r)<=1000)return{m:{...m,f:'rueda',u:r/1000,den:Math.abs(r/1000)<=TINO[m.li]?1:0,ti:m.ti+1}};return m.f==='rueda'&&!m.den&&m.ti<2&&d>JT.rueda+1.5?{m:{...m,f:'tira'}}:null}
  if(m.k==='zona'&&m.f==='sube'){if(Number.isFinite(r))return{m:{...m,f:'alto',ps:Math.min(1,Math.max(0,r/1000))}};return now>m.ini+m.dur*1000+600?{m:{...m,f:'alto',ps:1}}:null}
  return null}

 /* La ruleta: quien lleva menos ganado gira primero */
 const tot100=a=>(a||[]).reduce((x,y)=>x+y,0);
 /* La rueda: quien juega la acomoda y la lanza con el dedo. Su respuesta es «p12.3» mientras la mueve (en qué número va)
    y «g12.3,25» al soltarla: desde dónde y con cuánta fuerza, en números por segundo; negativa si la lanzó hacia arriba */
 const FMIN=12,md=x=>((x%20)+20)%20,curva=u=>1-Math.pow(1-Math.min(1,Math.max(0,u)),3.1);
 /* Mientras más fuerte, más vueltas y más tarda: de una a seis */
 const lanza=w=>{let a=Math.abs(w);if(a>34)a=34+(a-34)*.25;a=Math.min(38,Math.max(FMIN,a));const tot=1.4516*a/(1-.01452*a);return{dir:w<0?-1:1,tot,T:4.5+.045*tot}};
 const lee=r=>{if(typeof r!=='string')return null;const[a,b]=r.slice(1).split(',').map(Number);return r[0]==='p'&&Number.isFinite(a)?{p:md(a)}:r[0]==='g'&&Number.isFinite(a)&&Number.isFinite(b)?{p:md(a),w:b}:null};
 function tira(m,p,r,t0){const q=lee(r),pos=q?q.p:m.idx,L=lanza(q?.w??14+alea()*20);
  /* ni la rueda de verdad cae dos veces igual: se mueve unos números más o menos */
  let fin=Math.round(pos-L.dir*(L.tot+(alea()-.5)*(2+L.tot*.06)));while(Math.abs(pos-fin)<20)fin-=L.dir;const tt=Math.abs(pos-fin),i=md(fin);
  return{...m,f:'gira',de:+pos.toFixed(2),idx:i,dir:L.dir,tt:+tt.toFixed(2),vu:Math.floor(tt/20),T:+(4.5+.045*tt).toFixed(2),t0:q?.w!==undefined&&t0||null,ti:{...m.ti,[p]:[...(m.ti[p]||[]),RUEDA[i]]}}}
 /* Cómo se ve la rueda en este instante, igual en la tele y en los celulares. p: el número de enfrente; va: está girando; lle: ya se detuvo */
 function giro(S,v,now){const m=v.m;if(m.f==='gira'){const s=(now-(m.t0||v.t))/1000,T=m.T??JT.gira-.5,tot=m.tt??m.vu*20+md(m.de-m.idx),u=s/T;return{p:u>=1?m.idx:m.de-(m.dir||1)*tot*curva(u),va:u<1,lle:s>T+.3,fin:s>T+1.6}}
  if(m.f==='tira'){const p=m.ord[m.i],z=S?.resp?.[p],q=z&&z.x===v.x&&lee(z.v);if(q){if(q.w===undefined)return{p:q.p,mano:1};const L=lanza(q.w);return{p:q.p-L.dir*L.tot*curva((now-z.t)/1000/L.T),va:true,ya:1}}}
  return{p:m.idx,lle:true}}
 function sigueR(v,m){const n=m.ord.length,bien=p=>tot100(m.ti[p])<=100,ult=m.i>=n-1;
  if(!ult){if(!m.des&&m.i===n-2&&m.ord.slice(0,n-1).every(p=>!bien(p)))return finR(v,m,m.ord[n-1],1);return{m:{...m,f:'tira',i:m.i+1}}}
  const V=m.ord.filter(p=>m.des||bien(p));if(!V.length)return finR(v,m,m.ord[n-1]);const b=Math.max(...V.map(p=>tot100(m.ti[p]))),E=V.filter(p=>tot100(m.ti[p])===b);
  if(E.length>1)return{m:{...m,f:'tira',des:(m.des||0)+1,ord:E,i:0,ti:{}}};return finR(v,m,E[0])}
 function finR(v,m,w,solo){const o=[...m.todos].filter(p=>p!==w).sort((a,b)=>(v.tot?.[b]||0)-(v.tot?.[a]||0));return{m:{...m,f:'fin',w,solo:solo||0},rl:[...(v.rl||[]),{w,o}]}}
 function ruleta(S,v,r,now){
  const m=v.m,p=m.ord[m.i];if(m.f==='tira'&&(r===1||lee(r)?.w!==undefined))return{m:tira(m,p,r,S.resp?.[p]?.t)};
  if(m.f==='otra'){if(r===1)return{m:{...m,f:'tira'}};if(r===0)return sigueR(v,m)}
  if(m.f==='gira'&&giro(S,v,now).fin){const t=tot100(m.ti[p]),n=m.ti[p].length,ot=m.ord.slice(0,m.i).map(q=>tot100(m.ti[q])).filter(x=>x<=100),mejor=ot.length?Math.max(...ot):0,ult=m.i===m.ord.length-1;
   const mil=t===100&&!m.des&&!(m.mil||[]).includes(p),w=mil?{...m,mil:[...(m.mil||[]),p]}:m,x=mil?{tot:suma(v,p,BONO.cien),bon:Q.bono(v,p,BONO.cien)}:{};
   if(m.des||n>1||t>=100||ult&&m.ord.length>1&&t>mejor)return{...sigueR(mil?{...v,...x}:v,w),...x};
   if(ult&&m.ord.length>1&&t<mejor)return{m:{...m,f:'tira'}};return{m:{...m,f:'otra'}}}
  return null}
 function armaRuleta(v){const s=v.r<=3?1:2;let L=[...new Set(v.fu.filter(f=>(f.r<=3?1:2)===s).map(f=>f.p))];if(!L.length)L=[...new Set(v.fu.map(f=>f.p))].slice(-3);
  /* si una misma persona ganó varias veces, se completa con quienes están en los atriles y más llevan */
  const mas=[...new Set([...v.fu.map(f=>f.p),...v.a])].filter(p=>p&&v.n?.[p]&&!L.includes(p)).sort((a,b)=>(v.tot?.[b]||0)-(v.tot?.[a]||0));while(L.length<2&&mas.length)L.push(mas.shift());
  L.sort((a,b)=>(v.tot?.[a]||0)-(v.tot?.[b]||0));return{k:'rul',f:'exp',ord:L,todos:L,i:0,ti:{},idx:0,des:0,mil:[]}}

 /* El Gran Paquete: quienes ganaron las dos ruletas. Si es la misma persona, entra quien más lleve ganado */
 function armaPaquete(v,P){
  const R=v.rl||[],c=[...R.map(q=>q.w),...R.flatMap(q=>q.o)],T=[...new Set([...v.fu.map(f=>f.p),...v.a])].filter(p=>p&&v.n?.[p]).sort((a,b)=>(v.tot?.[b]||0)-(v.tot?.[a]||0)),fi=[...new Set([...(R.length>1?[...R.map(q=>q.w)]:c),...T])].slice(0,2);
  fi.sort((a,b)=>(v.tot?.[b]||0)-(v.tot?.[a]||0));/* Qué trae cada paquete cambia de una partida a otra; los dos traen lo mismo, para que sea parejo: [autos, viajes, cuántas veces de cada cien] */
  const TI=[[1,0,30],[0,1,26],[1,1,20],[0,2,12],[0,0,12]],ul=typeof LS!=='undefined'?LS.get('paq'):null,OP=TI.filter((_,i)=>i!==ul);let n=azar(OP.reduce((a,t)=>a+t[2],0)),T_=OP[0];for(const t of OP){if(n<t[2]){T_=t;break}n-=t[2]}if(typeof LS!=='undefined')LS.set('paq',TI.indexOf(T_));
  /* dos del mismo tipo y de precios parecidos, uno para cada paquete; primero lo que no ha salido */
  const par=(c,tope,ya)=>{const E=escoge(P,v.u,9,c,ya),pa=E.flatMap((a,i)=>E.slice(0,i).map(b=>[b,a])).filter(([a,b])=>Math.max(a.precio,b.precio)<Math.min(a.precio,b.precio)*tope);return pa.length?pa[azar(Math.min(4,pa.length))]:E.slice(0,2)},L=[];
  for(let i=0;i<T_[0];i++)L.push(...par(p=>auto_(p)&&conVoz(p),1.6,L.map(p=>p.id)));for(let i=0;i<T_[1];i++)L.push(...par(p=>p.tipo==='viaje'&&conVoz(p),2.1,L.map(p=>p.id)));
  L.push(...escoge(P,v.u,6-L.length,p=>grande(p)&&!p.tipo&&conVoz(p),L.map(p=>p.id)));if(L.length<6)return null;
  /* reparte para que los dos paquetes valgan parecido */
  let me=null;for(let i=1;i<6;i++)for(let j=i+1;j<6;j++){const A=[0,i,j];if(['auto','viaje'].some(t=>A.filter(q=>L[q].tipo===t).length*2!==L.filter(q=>q.tipo===t).length))continue;const s=A.reduce((a,q)=>a+L[q].precio,0),t=L.reduce((a,q)=>a+q.precio,0),d=Math.abs(t-2*s);if(!me||d<me[0])me=[d,A]}
  const mas=a=>{const ra=p=>p.tipo==='auto'?2:p.tipo==='viaje'?1:0;/* primero el artículo, luego el viaje, y el auto cierra */return[...a].sort((x,y)=>ra(x)-ra(y)||x.precio-y.precio).map(sinP)};
  return{k:'paq',f:'exp',fi,pq:[mas(L.filter((_,i)=>me[1].includes(i))),mas(L.filter((_,i)=>!me[1].includes(i)))],du:null,of:[null,null],prs:[]}}

 const fila=r=>typeof r==='string'&&/^[0-4]{5}$/.test(r)&&new Set(r).size===5;
 /* A dónde apunta el tiro: va y viene, igual en la tele y en el celular */
 const apunta=(v,now)=>Math.sin(2*Math.PI*Math.max(0,now-v.t)/(v.m.ti?1750:1950));
 /* El botón grande de quien dirige: {t: lo que dice, no: todavía no se puede, e: qué falta} */
 function boton(S,v,now){
  const m=v.m;if(!m)return null;const d=(now-v.t)/1000,r=resp(S,v),f=m.f;
  if(f==='pres')return{t:'Ir al juego',no:d<(m.pz.tipo?JT.auto:JT.abre+1)+TMP.cierra};
  if(f==='exp')return{t:v.e==='rul'?'Empezar la ruleta':v.e==='paq'?'Enseñar el primer premio':SALEN[m.k]?'Enseñar los artículos':'Empezar',no:d<2};
  if(f==='sale'){const s=sale(v),u=s.i===s.n-1,z=voz(v,s);if(z&&d<z.listo)return{t:'El presentador lo está contando…',no:true,salta:d>1.5};return{t:!u?v.e==='paq'?'Enseñar el siguiente premio':'Enseñar el siguiente':v.e!=='paq'?SALEN[m.k]:m.pk||m.fi.length<2?'Que diga cuánto suman':'¿Lo juega o lo pasa?',no:!z&&d<(s.p.tipo==='auto'?3:1.6)}}
  if(v.e==='rul')return null;
  if(v.e==='paq'){const L=m.fi.length;if(f==='of1')return{t:L>1?'Ver el segundo paquete':'Cerrar la oferta',no:!num(r),e:'precio'};if(f==='of2')return{t:'Cerrar las ofertas',no:!num(r),e:'precio'};if(f==='cierre')return{t:'Revelar el primer paquete',no:d<1};if(f==='r1')return{t:L>1?'Revelar el segundo paquete':'Ver si ganó',no:d<JT.rev};if(f==='r2')return{t:'Ver quién ganó',no:d<JT.rev};return null}
  if(m.k==='montana')return f==='juega'?{t:'¡Que suba!',no:!num(r),e:'precio'}:f==='sube'?{t:m.cae||m.i>1?'Ver si ganó':'Siguiente artículo',no:d<sube(m)}:null;
  if(m.k==='plinko')return f==='precios'?{t:'Revelar los precios',no:!/^[01]{4}$/.test(r||''),e:'precios'}:f==='fichas'?{t:'A soltar las fichas',no:d<JT.tablero*4+.6}:f==='tira'&&!m.fi?{t:'Ver cuánto ganó',no:d<JT.cae+.8}:null;
  if(m.k==='zona')return f==='alto'?{t:'Revelar el precio',no:d<1}:null;
  if(m.k==='golf')return f==='ordena'?{t:'Revelar los precios',no:!fila(r),e:'respuesta'}:f==='revisa'?{t:'¡A tirar!',no:d<JT.fila*(Math.min(4,m.li)+1)+1.2}:f==='rueda'&&(m.den||m.ti>1)?{t:'Seguir',no:d<JT.rueda+.6}:null;
  if(m.k==='melon')return f==='elige'?{t:'Revelar el precio',no:r!=='m'&&r!=='s',e:'respuesta'}:null;
  return null}
 /* Los juegos que primero enseñan sus artículos uno por uno, y lo que dice el botón al terminar */
 const SALEN={plinko:'A escoger los precios',tiempo:'¡Que corra el minuto!',reloj:'¡Que corra el reloj!',golf:'A ponerlos en orden'};
 const arranca=(k,now)=>({montana:{f:'juega'},plinko:{f:'precios'},tiempo:{f:'juega',hasta:now+61500},reloj:{f:'juega',hasta:now+46500},zona:{f:'sube',ini:now+2200},melon:{f:'elige'},golf:{f:'ordena'}}[k]);
 const sube=m=>1+(m.pos-m.de)*JT.paso+(m.cae?2.2:.6);
 /* Lo que pasa al tocarlo */
 function sigue(S,v,P,now,salta){
  const m=v.m,b=boton(S,v,now);if(!b||b.no&&!(salta&&b.salta))return null;const f=m.f,r=resp(S,v),pr=q=>de(P,q.id),con=x=>({m:{...m,...x}}),fin=(g,va,x={})=>({m:{...m,...x,f:'fin',g,va},tot:suma(v,m.p,va)});
  if(f==='pres')return con({f:'exp'});
  if(f==='exp'){if(v.e==='rul')return con({f:'tira'});if(v.e==='paq')return con({f:'sale',pk:0,vi:0});return con(SALEN[m.k]?{f:'sale',vi:0}:arranca(m.k,now))}
  if(f==='sale'){const s=sale(v);if(s.i<s.n-1)return con({vi:s.i+1});if(v.e!=='paq')return con(arranca(m.k,now));return m.pk?con({f:'of2'}):m.fi.length>1?con({f:'ve1'}):con({f:'of1',du:m.fi})}
  if(v.e==='paq'){const L=m.fi.length,pp=i=>Math.round(m.pq[i].reduce((a,q)=>a+pr(q),0)*100)/100;
   if(f==='of1')return con({of:[r,null],...(L>1?{f:'sale',pk:1,vi:0}:{f:'cierre'})});if(f==='of2')return con({of:[m.of[0],r],f:'cierre'});if(f==='cierre')return con({f:'r1',prs:[pp(0)]});
   const D=i=>m.prs[i]-m.of[i];if(f==='r1'&&L>1)return con({f:'r2',prs:[m.prs[0],pp(1)]});
   let i=-1;if(L<2)i=D(0)>=0&&D(0)<=m.prs[0]*.2?0:-1;else{const V=[0,1].filter(k=>D(k)>=0).sort((a,b)=>D(a)-D(b));if(V.length)i=V[0]}
   const w=i<0?'':m.du[i],doble=i>=0&&L>1&&D(i)<=1000,va=i<0?0:m.prs[i]+(doble?m.prs[1-i]:0);const ex=i>=0&&Q.exacto(m.of[i],m.prs[i])?BONO.paq:0;return{m:{...m,f:'fin',w,g:i,doble,va,ex},...(w?{tot:suma(v,w,va+ex)}:{}),...(ex?{bon:Q.bono(v,w,ex)}:{})}}
  if(m.k==='montana'){if(f==='juega'){const p=pr(m.it[m.i]),n=Math.round(Math.abs(r-p)),po=m.pos+n;return con({f:'sube',de:m.pos,pos:Math.min(26,po),cae:po>25,of:[...m.of,r],prs:[...m.prs,p]})}
   if(!m.cae&&m.i<2)return con({f:'juega',i:m.i+1});const p=pr(m.pz);return fin(m.cae?0:1,m.cae?0:p,{pzp:p})}
  if(m.k==='plinko'){if(f==='precios'){const prs=m.it.map(pr),ok=prs.map((p,i)=>m.op[i][+r[i]]===p?1:0);return con({f:'fichas',el:r,prs,ok,fi:1+ok.reduce((a,b)=>a+b,0)})}if(f==='fichas')return con({f:'tira',cae:null});return fin(m.gan>0?1:0,m.gan)}
  if(m.k==='zona'){const p=pr(m.pz),a=m.lo+m.ps*(m.es-m.an),g=p>=a&&p<=a+m.an;return fin(g?1:0,g?p:0,{pzp:p})}
  if(m.k==='golf'){if(f==='ordena'){const prs=m.it.map(pr),o=[0,1,2,3,4].sort((a,b)=>prs[a]-prs[b]);let li=0;while(li<5&&prs[+r[li]]===prs[o[li]])li++;return con({f:'revisa',prs,ord:r,li})}if(f==='revisa')return con({f:'tira',ti:0});const p=pr(m.pz);return fin(m.den,m.den?p:0,{pzp:p})}
  if(m.k==='melon'){const p=pr(m.pz),g=m.op[r]===p;return fin(g?1:0,g?p:0,{pzp:p,el:r})}
  return null}
 /* Qué sigue al terminar lo que se está jugando. rondas: 3 o 6 */
 const luego=(v,rondas)=>v.e==='gana'?'mesa':v.e==='j'&&v.m.f==='fin'?(v.r%3===0?'rul':'ronda'):v.e==='rul'&&v.m.f==='fin'?(v.r>=rondas?'paq':'ronda'):v.e==='paq'&&v.m.f==='fin'?'fin':'';
 const ORDEN=['montana','plinko','tiempo','reloj','zona','melon','golf'],quedan=v=>{const ya=v.js||[],q=ORDEN.filter(k=>!ya.includes(k));return q.length?q:ORDEN.filter(k=>k!==ya.at(-1))};
 return{giro,lanza,lee,FMIN,sale,voz,turno,resp,pide,arma,usa,auto,boton,sigue,luego,quedan,ORDEN,armaRuleta,armaPaquete,sube,atril,tot100,num,revuelve,falso,escoge,apunta};
})();
if(typeof module!=='undefined')module.exports={G,JN,JR,JT,RUEDA,CASILLAS,FILAS,LINEA,TINO};
