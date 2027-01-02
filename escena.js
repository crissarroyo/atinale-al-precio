/* Lo que se ve en la tele: convierte el estado del juego en cámara, telón, atriles, monitos, letreros y sonido.
   Todo sale de juego/t y del reloj de la base, así que si la pantalla se recarga a medias sigue donde iba */
const Escena=(()=>{
 const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),set=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}},ve=(e,v,c='')=>{const k=c+(v?' ve':'');if(e.className!==k)e.className=k};
 const s01=x=>{x=Math.min(1,Math.max(0,x));return x*x*x*(x*(x*6-15)+10)},mez=(a,b,t)=>a+(b-a)*t,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let F=null,S=null,J='',now=()=>Date.now(),suena=()=>{},cama=()=>{},dpr=1,prende=0,on=false,img={},puesto='',clave='',saludo=0,hechos=new Set(),pasoX=-1,gente=new Map(),lento=false,ultT=0,at=0,tp=0,xl='';
 const ancho=()=>innerWidth,alto=()=>innerHeight,rem=()=>Math.min(ancho()/192,alto()/108);
 function mide(){if(!F)return;if(F.plano){const r=rem();F.tamano(192*r,108*r);return}const w=ancho(),h=alto();F.tamano(w,h,Math.min(dpr,Math.sqrt((lento?9e5:3.2e6)/(w*h))),0)}
 let carga_=null;const barra=x=>$('ba').style.transform=`scaleX(${x})`;
 const carga=()=>carga_??=(async()=>{barra(.15);const V=(document.querySelector('script[src*="escena.js"]').src.match(/v=(\d+)/)||[])[1],M=await import('./foro3d.js?v='+V);await Promise.all(['700','900'].map(w=>document.fonts.load(w+' 40px Montserrat','$¿')));barra(.4);
  try{F=await M.creaForo($('f3'),{ver:V,atriles:true})}catch(e){console.warn('sin 3D:',e?.message||e);$('f3').hidden=true;$('pl').hidden=false;F=M.creaPlano($('pl'),{ver:V})}
  dpr=Math.min(2,devicePixelRatio||1);mide();barra(.8);if(!F.plano){F.pinta({luz:1,telon:1,cerca:0,atril:1,etiqueta:1,precio:3,brillo:.5,vacio:1,gente:Array.from({length:10},(_,a)=>({a,x:0,y:-9,z:0,e:1}))},0);await F.calienta()}barra(1);setTimeout(Salas.carga,1500);return F})().catch(e=>{carga_=null;throw e});
 /* Un sonido o golpe que pasa una sola vez en su segundo */
 const da=(k,d,en,...s)=>{if(d>=en&&!hechos.has(k)){hechos.add(k);if(d<en+1)suena(...s)}};
 /* Lo que se ve en la mesa de juegos: solo el premio sale en el foro; lo demás, en su propio escenario */
 const foto=p=>{if(!p||puesto===p.foto+p.precio)return;if(p.tipo==='auto'&&!F.hayAuto(p.m3)){if(foto.b!==p.m3){foto.b=p.m3;F.traeAuto(p.m3).catch(()=>{setTimeout(()=>foto.b='',1500)})}return}const i=img[p.foto]??=Object.assign(new Image(),{src:p.foto+'?v=55'});if(!i.complete||!i.naturalWidth){i.onload=()=>{puesto=''};return}puesto=p.foto+p.precio;F.pone({...p,precio:p.precio?pesos(p.precio):'$ ? ? ?',tienda:p.tienda?'en '+p.tienda:'',mes:fecha(p.mes)},i)};

 /* Lugares: frente al telón mientras entran, de espaldas como público mientras se llama, a los lados cuando sale el producto */
 const fila=(i,n)=>{const c=8,r=i/c|0,q=Math.min(c,n-r*c);return[(i%c-(q-1)/2)*1.05+(r%2?.2:-.2),[3.0,4.05,2.1][r]??3,r]};
 const publico=(i,n)=>{const c=10,r=i/c|0,q=Math.min(c,n-r*c);const x=(i%c-(q-1)/2)*1.0+(r%2?.35:0);return[x+(x<0?-.75:.75),7.3+r*1.1]};
 /* El camino de quien llega de las gradas: entra por en medio, rodea los atriles por atrás y se sube al suyo de un brinco. u: segundos. Al revés sirve para regresar al público */
 const ENTRA=[1.2,.8,.42],camino=(i,u)=>{const[a,b,c]=ENTRA,X=F.XA[i],l=b*Math.max(.45,Math.abs(X)/3.1),k=Math.max(0,u),cor={fase:u*15,pier:1,braz:1,e:.86};if(k>=a+l+c)return null;
  if(k<a){const q=k/a;return{x:.12*Math.sin(u*9),y:.09*Math.abs(Math.sin(u*15)),z:9.6+(1.75-9.6)*q,g:Math.PI,...cor}}if(k<a+l){const q=(k-a)/l;return{x:X*q,y:.09*Math.abs(Math.sin(u*15)),z:1.75,g:Math.sign(X)*1.25,...cor}}
  const q=(k-a-l)/c;return{x:X,y:.45*q+1.5*4*q*(1-q)*.55,z:1.75+q,g:Math.sign(X)*1.25*(1-q),fase:0,pier:.5,braz:1,e:.86+.04*q}};
 const MUESTRA=[34,1,76,8,45,63,22].map((a,i)=>({p:'m'+i,a}));
 function lugares(v,d){
  if(!S||Q.sinDir(S)){const n=MUESTRA.length;return MUESTRA.map((q,i)=>({...q,n:'',x:(i-(n-1)/2)*1.24,y:0,z:3.4-Math.abs(i-(n-1)/2)*.10,e:.82,g:(3-i)*.05,turno:i,muestra:1}))}
  const G=Q.gente(S).filter(x=>x.p!==Q.pres(S)),L=[],en=v.e==='fin'?[]:v.a,juega=!!v.e&&v.e!=='fin';
  const puesta=(p,o)=>L.push({p,n:Q.nom(S,v,p),a:Q.mono(S,v,p),...o});
  if(v.e==='fin'){const W=[...new Set([v.gp,...v.fu.map(f=>f.p).sort((a,b)=>(v.tot[b]||0)-(v.tot[a]||0))])].filter(Boolean),n=Math.min(6,W.length);W.slice(0,6).forEach((p,i)=>puesta(p,{x:(i-(n-1)/2)*1.35,y:0,z:4.1,e:1,g:0,fiesta:1}));G.filter(x=>!W.includes(x.p)).slice(0,9).forEach((x,i,a)=>puesta(x.p,{x:(i-(a.length-1)/2)*.98,y:0,z:2.2,e:.6,g:0}));return L}
  if(v.e==='rul'||v.e==='paq')return L;if(v.e==='j'){const t=v.m.f==='pres'&&v.m.pz?.tipo;puesta(v.m.p,t==='auto'?{x:-2.62,y:0,z:2.75,e:.8,g:.35,fiesta:d>1&&d<7}:t?{x:-2.2,y:0,z:2.7,e:.8,g:.3,fiesta:d>1.2&&d<5.8}:{x:-1.38,y:.33,z:0,e:.9,g:.2,fiesta:d<1.2});return L}
  if(!juega){G.slice(0,24).forEach((x,i,a)=>{const[X,Z,r]=fila(i,a.length);puesta(x.p,{x:X*1.04,y:0,z:Z,e:.84,g:0,r})});return L}
  /* al que va subiendo se le deja en su lugar hasta que se dice su nombre */
  const tar=v.e==='sube'&&v.i!=null?(v.az?TMP.sorteo:TMP.llama):0,baja=v.e==='sube'&&v.i!=null?v.a[v.i]:null,espera=null,ganó=v.e==='gana'&&d>TMP.gana+.4;
  /* La pausa entre un juego y otro: quien jugó regresa con el público, o a su atril si no hay nadie más */
  const reg=v.e==='sube'&&v.reg&&v.i==null&&d<TMP.vuelta+1?v.reg:0;
  en.forEach((p,i)=>{if(!p)return;if(p===baja){const u=d-tar-TMP.baja-Q.tz(v)-.3;if(u<0)return;const c=camino(i,u);if(c)return puesta(p,{...c,fijo:1})}if(reg===2&&p===v.ult){const c=camino(i,ENTRA[0]-.25+Math.max(0,d-.5));if(c)return puesta(p,{...c,fijo:1})}if(ganó&&p===v.w)return puesta(p,{x:0,y:0,z:2.7,e:.8,g:0,fiesta:1,arco:2.4});puesta(p,{x:F.XA[i],y:.45,z:2.75,e:.9,g:0,arco:2.6,feliz:v.e==='gana'&&p===v.w&&d>TMP.gana-1||reg&&d<2.6||p===baja&&d<tar+TMP.sube+Q.tz(v)+2})});
  if(reg===1&&S.gente?.[v.ult]&&d<2.2){const q=Math.max(0,d-.9)/1.2;puesta(v.ult,{x:.1*Math.sin(d*9),y:.09*Math.abs(Math.sin(d*15)),z:1.9+7.7*q,g:0,fase:d*15,pier:q>0?1:0,braz:1,e:.86,fijo:1})}
  const re=G.filter(x=>!en.includes(x.p)&&!(reg===1&&x.p===v.ult&&d<2.2)),N=Math.min(20,re.length),fuera=v.e!=='sube';re.slice(0,20).forEach((x,i)=>{const[X,Z]=publico(i,N);puesta(x.p,fuera?{x:X+(X<0?-9:9),y:0,z:Z,e:.62,g:Math.PI,lejos:1}:{x:X,y:0,z:Z,e:.62,g:Math.PI})});return L}
 function mueve(L,dt,t,d,v){
  const vi=new Set(),out=[];
  for(const o of L){vi.add(o.p);let q=gente.get(o.p);
   if(o.fijo){gente.set(o.p,{x:o.x,y:o.y,z:o.z,g:o.g,e:o.e,v:0,ph:suerte(o.p),meta:1,mx:o.x,mz:o.z});out.push({k:o.p,a:o.a,x:o.x,y:o.y,z:o.z,e:o.e,giro:o.g,ap:0,la:0,n:o.n,fase:o.fase,pier:o.pier,braz:o.braz});continue}
   if(!q){q={x:o.x,y:o.y+(o.lejos||!on||dt===0?0:3.4),z:o.z,g:o.g,e:o.e,v:0,ph:suerte(o.p)};gente.set(o.p,q);if(!o.lejos&&on&&!v.e)suena('foro','llega',.5)}
   if(q.meta!==undefined&&(q.mx!==o.x||q.mz!==o.z)&&o.arco&&q.y<9&&Math.hypot(o.x-q.x,o.z-q.z)>1.2)q.arco={t:0,x:q.x,y:q.y,z:q.z,e:q.e,g:q.g,h:o.arco};q.meta=1;q.mx=o.x;q.mz=o.z;
   let ap=0,la=0,y=0;
   if(q.arco){const c=q.arco;c.t=Math.min(1,c.t+dt/1.15);const k=c.t<.14?0:(c.t-.14)/.86,s=k*k*(3-2*k);ap=c.t<.14?.24*Math.sin(c.t/.14*Math.PI):0;q.x=mez(c.x,o.x,s);q.z=mez(c.z,o.z,s);q.y=mez(c.y,o.y,s)+c.h*4*k*(1-k);q.e=mez(c.e,o.e,s);q.g=mez(c.g,o.g,s);if(c.t>=1){q.arco=null;q.cae=0;suena('foro','sel',.7)}}
   else{const k=1-Math.exp(-dt*(o.lejos?3.2:5)),dx=o.x-q.x,dz=o.z-q.z,m=Math.hypot(dx,dz);q.x+=dx*k;q.z+=dz*k;q.e+=(o.e-q.e)*k;q.g+=(o.g-q.g)*k;
    if(q.y>o.y+.001){q.v-=17*dt;q.y+=q.v*dt;if(q.y<=o.y){q.y=o.y;q.cae=0;q.v=0}}else q.y+=(o.y-q.y)*Math.min(1,dt*9);
    y=Math.abs(Math.sin(t*9+q.ph))*Math.min(.42,m*.3);la=Math.sin(t*9+q.ph)*Math.min(.16,m*.12);
    if(o.muestra){const f=(t*.55-o.turno*.115+9)%1;if(f<.22){const z=f/.22;y+=.85*4*z*(1-z);if(z<.16||z>.86)ap+=.14}la+=Math.sin(t*2.2+o.turno)*.05}else if(o.fiesta||o.feliz){const f=(t*1.7+q.ph*.13)%1;y+=.62*4*f*(1-f);if(f<.12||f>.93)ap+=.12}
    else{const f=(t*.16+q.ph*.37)%1;if(f<.07&&!v.e){const z=f/.07;y+=.35*4*z*(1-z)}}}
   if(q.cae!==undefined){q.cae+=dt;if(q.cae<.5)ap+=.26*Math.exp(-q.cae*9)*Math.cos(q.cae*22);else q.cae=undefined}
   ap+=.014*Math.sin(t*2.1+q.ph);out.push({k:o.p,a:o.a,x:q.x,y:q.y+(quieto?0:y),z:q.z,e:q.e,giro:q.g+.12*Math.sin(t*.7+q.ph),ap,la,n:o.n,r:o.r,yo:o.fiesta})}
  for(const k of gente.keys())if(!vi.has(k))gente.delete(k);return out}

 /* Lo que dice cada atril */
 function atriles(v,d){const R=v.e==='prod'?Q.resp(S,v):null;for(let i=0;i<4;i++){const p=v.a[i];if(!v.e||v.e==='fin'||!p){F.pantalla(i,{tipo:'',arriba:v.e?String(i+1):''});continue}
   const n=Q.nom(S,v,p),o=v.o?.[p],P=x=>pesos(x);
   if(v.e==='sube'){const l=v.i===i?d>(v.az?TMP.sorteo:TMP.llama)+TMP.llega+Q.tz(v)-.2:1;F.pantalla(i,l?{tipo:'nom',arriba:n}:{tipo:'',arriba:String(i+1)});continue}
   if(v.e==='prod'){F.pantalla(i,R[p]?{tipo:'listo',arriba:n,abajo:'¡LISTO!',gde:118}:{tipo:'nom',arriba:n,abajo:d>(v.vu>1?TMP.otra:TMP.abre)?'?':'...'});continue}
   const sale=v.e!=='ofre'||d>=Q.sale(v,p);if(!sale){F.pantalla(i,o?{tipo:'listo',arriba:n,abajo:'¡LISTO!',gde:118}:{tipo:'nom',arriba:n,abajo:'...'});continue}
   if(!o){F.pantalla(i,{tipo:'',arriba:n,abajo:'SIN PRECIO',gde:74});continue}
   const pe=v.pr?.precio,ya=v.e==='gana'&&d>TMP.vuelve,paso=v.e==='pasados'&&d>TMP.pasados||ya&&o[0]>pe;
   F.pantalla(i,paso?{tipo:'paso',arriba:n,abajo:P(o[0]),pie:'SE PASÓ'}:ya&&p===v.w&&d>TMP.gana-1?{tipo:'gana',arriba:n,abajo:P(o[0])}:{tipo:'precio',arriba:n,abajo:P(o[0])})}}

 function letreros(v,d,G){
  const sin=!S||Q.sinDir(S),lob=!v.e&&!sin,g=$('grande'),nG=S?Q.gente(S).filter(x=>x.p!==Q.pres(S)).length:0;ve($('entra'),lob,'pan');ve($('dirig'),!!S&&sin,'pan');ve($('cuantos'),lob);
  if(lob)set($('cuantos'),nG?`<b>${nG}</b><span>${nG>1?'ya entraron':'ya entró'}</span>`:'<span>Todavía no entra nadie</span>');if(S&&sin)set($('di-c'),clave);if(sin){for(const k of['ficha','van','grande'])ve($(k),false);$('nombres').innerHTML='';$('nombres')._k='';return}
  if(v.p&&['prod','ofre','pasados','gana'].includes(v.e)){set($('ficha'),`<small>Ronda ${v.r} de ${Math.max(v.r,Q.cfg(S).r)}</small><b>${esc(v.p.nombre)}</b><span>${esc(v.p.det)}</span>${Salas.datos(v.p,4)}`);ve($('ficha'),v.e!=='prod'||v.vu>1||d>2.6)}else ve($('ficha'),false);
  if(v.e==='prod'){const n=Object.keys(Q.resp(S,v)).length,m=Q.en(v).length;set($('van'),`<b>${n} de ${m}</b>${n===m?'¡ya están!':'ya mandaron'}`);ve($('van'),d>(v.vu>1?TMP.otra:TMP.abre+1.4))}else ve($('van'),false);
  const dd=cuadro.t0>.05?d-TMP.cierra:d;if(v.e==='j'&&v.m.f==='pres'&&!Salas.esta){set($('ficha'),`<small>${JN[v.m.k]}</small><b>${esc(v.m.pz.nombre)}</b><span>${esc(v.m.pz.det)}</span>${Salas.datos(v.m.pz,5)}`);ve($('ficha'),dd>({auto:7.9,viaje:5.8}[v.m.pz.tipo]||2.4))}
  let h='',c='';const N=p=>esc(Q.nom(S,v,p));
  if(v.e==='sube'&&v.i!=null){const p=v.a[v.i],tar=v.az?TMP.sorteo:TMP.llama;
   if(v.az&&d<TMP.sorteo-.3&&v.lis){const r=Q.reel(v.lis,p,d);h=`¿Quién sigue?<b>${N(r.p)}</b>`;c='gira'}else if(d<tar+TMP.llega+Q.tz(v)+1){h=`¡Al atril ${v.i+1}!<b>¡${N(p)}!</b>`;c=v.az?'gira':''}}
  else if(v.e==='sube'&&v.reg&&d>.9&&d<TMP.vuelta+3){h=`De regreso en los atriles<b>Ronda ${v.r} de ${Math.max(v.r,Q.cfg(S).r)}</b>`;c='gana'}
  else if(v.e==='prod'&&v.vu>1&&d<4.5)h=`Escriban otra vez<b>Menos de ${pesos(v.tope)}</b>`;
  else if(v.e==='pasados'&&d>TMP.pasados+.3){h=`Cuesta menos de ${pesos(v.min)}<b>¡Todos se pasaron!</b>`;c='mal'}
  else if(v.e==='gana'&&d>TMP.gana-1){const o=v.o[v.w][0];h=`${Q.exacto(o,v.pr.precio)?`¡Precio exacto! Gana ${pesos(BONO.atril)} más. `:''}${pesos(o)} de ${pesos(v.pr.precio)}<b>¡${N(v.w)} pasa al foro!</b>`;c='gana'}
  else if(v.e==='fin'){const T=Object.entries(v.tot).sort((a,b)=>b[1]-a[1]),w=v.gp||T[0]?.[0];h=w?`${v.gp?'Ganó el Gran Paquete y se lleva':'Quien más ganó se lleva'} ${pesos(v.tot[w]||0)}${v.bon[w]?`, con ${pesos(v.bon[w])} de bono`:''}<b>¡${N(w)}!</b>`:'<b>¡Gracias por jugar!</b>';c='gana'}
  if(v.e==='j'&&v.m.f==='pres'&&!Salas.esta){const t=v.m.pz.tipo;if(t&&dd>({auto:1.5,viaje:1.4}[t])&&dd<({auto:7.7,viaje:5.6}[t])){h=t==='auto'?`Juega por<b>${'¡Un autooooo!'.split('').map((x,i)=>x===' '?' ':`<i style="animation-delay:${[0,.12,.55,0,1.05,1.4,1.8,1.95,2.15,2.35,2.55,2.75,2.95][i]}s">${x}</i>`).join('')}</b>`:'Juega por<b>¡Un viaje!</b>';c='gana'}else if(dd<(t?1.2:2.2)){h=`${N(v.m.p)} va a jugar<b>${JN[v.m.k]}</b>`;c='gira'}}else if(v.m&&v.m.f!=='pres'){const l=Salas.letrero();if(l){h=l[0];c=l[1]}}
  if(h&&v.e!=='sube'){ve($('ficha'),false);ve($('van'),false)} /* el letrero grande necesita todo el ancho */
  const N_=h.match(/<b[^>]*>(.*?)<\/b>/)?.[1].replace(/<[^>]+>/g,'')||'';const tam=Math.min(v.e==='sube'||v.m?.f==='pres'?12.4:13.2,268/Math.max(1,N_.length));/* el nombre más largo también cabe */if(h)set(g,N_.length>15&&!/<b class/.test(h)?h.replace('<b>',`<b style="font-size:${tam.toFixed(1)}rem">`):h);ve(g,!!h,h?c+(v.m&&v.m.f!=='pres'&&c!=='baja'?' sala':' foro'+(v.e==='sube'?' medio':v.m&&c!=='gira'?'':' alto')):g.className.replace(/ ?ve/,''));
  /* Nombres debajo de cada monito */
  const B=$('nombres'),L=v.e&&v.e!=='fin'?[]:G,r=rem(),ox=F.plano?(ancho()-192*r)/2:0,oy=F.plano?(alto()-108*r)/2:0,k=L.map(q=>q.k+q.n+(q.yo?1:0)).join('|');
  if(B._k!==k){B._k=k;B.innerHTML=L.map(q=>`<b class="${q.yo?'yo':''}" style="font-size:${Math.min(2.15,19/Math.max(...String(q.n).split(' ').map(w=>w.length))).toFixed(2)}rem">${esc(q.n)}</b>`).join('')}
  L.forEach((q,i)=>{const[x,y]=F.donde(q.x,0,q.z);const b=B.children[i];b.style.transform=`translate(${(x+ox).toFixed(1)}px,${(y+oy+.4*r).toFixed(1)}px) translateX(-50%)`;b.style.zIndex=Math.round(q.z*10)})}

 /* Cada parte del programa tiene su música; en la espera, que puede ser larga, se turnan dos */
 const espera_=t=>Math.floor((t-prende)/252)%2?'sala2':'sala',pista=(v,t)=>!v.e||v.e==='sube'?espera_(t):v.e==='rul'?'ruleta':v.e==='paq'||v.e==='fin'?'paquete':v.e!=='j'?'atriles':['tiempo','reloj','melon'].includes(v.m.k)||v.m.f==='pres'&&v.m.pz?.tipo?'juego':['montana','plinko','golf'].includes(v.m.k)?'sala2':'juego';
 function cuadro(){
  if(!F||!on)return;const t=performance.now()/1000,dt=Math.min(.1,ultT?t-ultT:0);ultT=t;const v=Q.j(S),d=v.t?Math.max(0,(now()-v.t)/1000):99,a=t-prende;
  const tapa=Salas.pinta(S,v,d,now()),des=!v.e?'lobby':v.e==='sube'?'sube':['fin','j','rul','paq'].includes(v.e)?'general':'atriles';if(v.x!==pasoX){pasoX=v.x;hechos.clear();cuadro.de=cuadro.toma||des}cuadro.toma=des;const de=cuadro.de,la=k=>.27*(F.plano?192*rem():ancho())*k;
  const luz=quieto?1:a<.15?.02:a<.9?.05+.18*(Math.exp(-Math.pow((a-.3)*22,2))+Math.exp(-Math.pow((a-.52)*22,2))+Math.exp(-Math.pow((a-.78)*16,2))):Math.min(1,.05+s01((a-.9)/1.3));
  const s={luz,telon:0,cerca:de===des?1:s01(d/1.7),de,a:des,foco:0,etiqueta:-1,precio:-1,brillo:-1,onda:.12,alza:.30,lado:0};s.lado=la(des==='lobby'?s.cerca:de==='lobby'?1-s.cerca:0);let sube=0,m=.3;const sin=!S||Q.sinDir(S);
  if(sin){s.a=s.de=cuadro.toma='lobby';s.cerca=1;s.rapido=1;s.haces=1;s.lado=la(1);s.gx=.10*Math.sin(t*.23);m=.42}else if(!v.e||v.e==='fin')s.haces=.8;
  if(!v.e&&!saludo&&a>1.3){saludo=1;if(a<3)suena('foro','v-bienvenidos',1)}
  /* Cuando sale otro premio, primero se cierra el telón y hasta entonces se cambia lo que hay atrás */
  const cierra=v.e==='j'&&v.m.f==='pres'||v.e==='prod'&&v.vu===1;if(cuadro.xx!==v.x){cuadro.xx=v.x;cuadro.t0=cierra&&!Salas.esta&&d<1?cuadro.te||0:0}const te0=cuadro.t0||0,D=te0>.05?d-TMP.cierra:d;
  if(v.p&&(te0<=.05||D>-.1))foto(v.e==='gana'?{...v.p,...v.pr}:v.p);else if(v.e==='j'&&v.m.pz&&v.m.f==='pres'&&(te0<=.05||D>-.1))foto(v.m.pz);
  
  if(v.e==='sube'){sube=1;m=.36;if(v.i!=null){if(v.az){const r=Q.reel(v.lis||[],v.a[v.i],d);if(d<TMP.sorteo-.4&&r.k!==at){at=r.k;suena('tic',520+r.k*14,.22)}da('so',d,TMP.sorteo-.3,'foro','bien',.6)}else da('no',d,.9,'foro','nombre',.55);const lle=(v.az?TMP.sorteo:TMP.llama)+TMP.llega+Q.tz(v);da('ll',d,lle-.25,'foro','sel',.8)}else if(v.reg)da('re',d,.9,'foro','entra',.6)}
  if(v.e==='prod'){sube=1;const f=v.vu===1;s.telon=f?s01((d-.35)/2.1):1;s.onda=f&&d>.3?Math.exp(-Math.max(0,d-1.7)*1.1):.12;s.etiqueta=f?d-2.7:9;s.brillo=f?d-2.5:-1;s.vacio=!puesto;
   if(f&&d<6.4){s.lado=0;if(d<4.4){s.a='cerca';s.cerca=s01((d-.1)/2.5);s.alza=0}else{s.de='cerca';s.a='atriles';s.cerca=s01((d-4.4)/1.7);s.alza=.3*s.cerca}}else{s.de='atriles';s.cerca=1}
   if(f){da('ab',d,.3,'foro','entra',.7);da('eq',d,2.75,'foro','sel',.8)}m=.42;const n=Object.keys(Q.resp(S,v)).length;if(n>(cuadro.n||0)&&d>1)suena('sello');cuadro.n=n}else cuadro.n=0;
  if(['ofre','pasados','gana'].includes(v.e)){sube=1;s.telon=1;s.etiqueta=9;m=.42}
  if(v.e==='ofre')Q.en(v).forEach((p,i)=>da('of'+i,d,Q.sale(v,p),'sello'));
  if(v.e==='pasados')da('pa',d,TMP.pasados,'foro','mal',.8);
  if(v.e==='gana'){s.de='atriles';if(d<TMP.vuelve-1.2){s.a='cerca';s.cerca=s01(d/1.6)}else{s.de='cerca';s.a='atriles';s.cerca=s01((d-TMP.vuelve+1.2)/1.7)}s.alza=.30*(s.a==='cerca'?1-s.cerca:s.cerca);s.precio=d-TMP.gira+.3;s.brillo=d-TMP.gira-1.2;m=d<TMP.gana?0:.34;da('gi',d,TMP.gira-.4,'foro','oferta',.75);da('pr',d,TMP.gira+.75,'foro','caja',1);da('ga',d,TMP.gana-1,'foro','gana',.9);if(Q.exacto(v.o[v.w][0],v.pr.precio))da('ex',d,TMP.gana+.7,'foro','v-exacto',1);if(d>=TMP.gana-1&&!hechos.has('fx')){hechos.add('fx');if(d<TMP.gana+.5)Fiesta.tira(Q.exacto(v.o[v.w][0],v.pr.precio)?2:1)}if(d>TMP.gana-1)s.precio=Math.min(s.precio,1.05+d-TMP.gana+1)}
  if(v.e==='j'&&v.m.f==='pres'){s.telon=te0>.05&&D<0?te0*(1-s01(d/(TMP.cierra-.15))):s01((D-.5)/1.9);s.onda=D>.4?Math.exp(-Math.max(0,D-1.7)*1.1):te0>.05?Math.max(.12,1-Math.abs(D+.5)):.12;s.brillo=D-2.6;s.vacio=!puesto;s.a='cerca';s.cerca=s01(d/2.2);s.alza=0;m=.42;const t=v.m.pz?.tipo;if(t){s.a=t;s.cerca=s01((d-.2)/2.7);s.sale=D-.45;m=D<(t==='auto'?8.2:6)?.04:.4;s.haces=D>1&&D<9?1:0;/* redoble, grito y al final la fanfarria: uno detrás de otro, para que nada tape la voz */da('ab',D,t==='auto'?.3:.15,'foro','redoble',.55);da('gr',D,t==='auto'?1.55:1.4,'foro',t,1);da('fa',D,t==='auto'?4.75:3.3,'foro','premio',.55);{const z=t==='auto'?4.8:3.35;if(D>=z&&!hechos.has('fx')){hechos.add('fx');if(D<z+1)Fiesta.tira(2)}}}else{da('ab',D,.4,'foro','entra',.7);da('eq',D,2.4,'foro','oferta',.8)}}else if(v.m)m=v.m.f==='fin'?d<6?.10:.32:v.m.f==='exp'?.26:.4;
  if(v.e==='fin'){da('fi',d,.3,'foro','premio',.9);if(d>=.3&&!hechos.has('fx')){hechos.add('fx');if(d<1.5)Fiesta.tira(2)}s.precio=d<6?1+d:9;s.etiqueta=-1;m=.34}
  /* La cámara no brinca entre un paso y otro: se desliza la mezcla del telón y los atriles */
  cuadro.at=(cuadro.at??sube)+(sube-(cuadro.at??sube))*(1-Math.exp(-dt*3.2));s.atril=cuadro.at>.995?1:cuadro.at<.005?0:cuadro.at;
  if(v.e==='sube'||!v.e||v.e==='fin'||v.m&&v.m.f!=='pres'){cuadro.te=Math.max(0,(cuadro.te||0)-dt/.9);s.telon=s01(cuadro.te);if(s.telon<=.02)puesto=''}else cuadro.te=s.telon;
  const G=mueve(lugares(v,d),dt,t,d,v),cw=s.a==='cerca'?s.cerca:s.de==='cerca'?1-s.cerca:0;if(cw>0)for(const q of G)if(q.z>2)q.y-=.75*cw;s.gente=G;cama(m,pista(v,t));if(tapa!==true||t-tp>2){tp=t;atriles(v,d);F.pinta(s,quieto?0:t)}letreros(v,d,G);Fiesta.cuadro();fluidez(dt,a)}
 /* Si el aparato no alcanza, baja la definición antes que los cuadros */
 let len=0,nn=0;function fluidez(dt,a){if(F.plano||a<4||dt>.3)return;nn++;if(dt>.027)len++;if(nn>=70){if(len>42&&dpr>.75){dpr=Math.max(.75,dpr*.86);mide()}nn=len=0}}
 /* Tocar un producto en esta pantalla abre su ficha completa. Se cierra al tocar otra vez, al cambiar de paso o sola */
 const enMesa=v=>[v.p,v.m?.pz,...(v.m?.it||[]),...(v.m?.pq||[]).flat()].filter(Boolean);let deX=-1,deT=0;
 const detalle=p=>{const e=$('detalle');if(!p){e.classList.remove('ve');return}e.innerHTML=Salas.panel(p,'Todos los detalles',0);e.classList.add('ve');deX=Q.j(S).x;deT=Date.now()};
 document.addEventListener('click',ev=>{if(!on||!S)return;if($('detalle').classList.contains('ve'))return detalle();if(ev.target.closest('button,input,label,.pan,.tapa'))return;const v=Q.j(S),id=ev.target.closest('[data-fi]')?.dataset.fi,p=id?enMesa(v).find(q=>q.id===id):!Salas.esta&&['f3','ficha'].includes(ev.target.closest('canvas,#ficha,#pl')?.id.replace('pl','f3'))?v.p||v.m?.f==='pres'&&v.m.pz:null;if(p)detalle(p)});
 setInterval(()=>{if($('detalle').classList.contains('ve')&&(Date.now()-deT>40000||Q.j(S).x!==deX))detalle()},300);
 addEventListener('resize',mide);
 return{inicia(o){now=o.now;suena=o.suena;cama=o.cama;Salas.inicia($('sala'),suena);Fiesta.inicia($('fiesta'))},carga,prende(){on=true;prende=performance.now()/1000},prendido:()=>on,cuadro,lento(x){lento=x;mide()},ocupada:()=>!!S&&!!Q.j(S).e,
  pinta(s,j,c=''){S=s;if(c!==clave){clave=c;if(c)set($('di-q'),svgQR(trazoQR(LIGA(j)+'.'+c),'Código para dirigir'))}set($('di-j'),esc(j||''));const l=LIGA(j);if(l!==xl){xl=l;set($('en-q'),j?svgQR(trazoQR(l),'Código para entrar al juego'):'');set($('en-c'),`${esc(location.host+location.pathname.replace(/[^/]*$/,''))}<b>${esc(j)}</b>`)}},get F(){return F}};
})();
