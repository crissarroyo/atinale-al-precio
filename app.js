/* El celular. Hay dos maneras de entrar: jugar, o dirigir (quien organiza y presenta). Quien dirige puede pasarle el control a alguien más */
{
const VER=window.VERF=(document.currentScript.src.match(/v=(\d+)/)||[])[1];
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const set=(e,h)=>{if(e&&e._h!==h){e._h=h;e.innerHTML=h}},cl=(e,c)=>{if(e&&e.className!==c)e.className=c};
/* No repinta un bloque mientras alguien escribe en él */
const setF=(e,h)=>{const a=document.activeElement;if(e&&!(a&&/INPUT|SELECT/.test(a.tagName)&&e.contains(a)))set(e,h)};
const junta=s=>String(s||'').replace(/[\u0000-\u001f<>#]/g,'').replace(/\s+/g,' ').trim().slice(0,LARGO).trim(),igual=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
/* S: el juego en vivo (undefined mientras llega, null si no existe o ya terminó). rol: 'org' o 'part' */
let db=null,S,J='',rol='',paso='',hojaK='',conf='',confT=0,ocup=false,eli='',msg='',bNom=null,bCod='',bCla='',rolAntes='',por='',ops='',sigJ='',autoX=0,autoT=0,tick=0,pend=false,antes={};
let mono=LS.get('mono',azar(100)),tec={x:0,p:'',n:'',ed:false},sig='';
const app=$('app'),now=()=>db.now(),yo=()=>db?.uid(),soyOrg=()=>!!S?.org&&S.org===yo()&&!Q.sinDir(S),yoG=()=>{const g=S?.gente?.[yo()];return g&&g.n[0]!=='#'?g:undefined};
let avT=0;const aviso=(t,mal)=>{const a=$('aviso');a.textContent=t;a.className='on'+(mal?' mal':'');clearTimeout(avT);avT=setTimeout(()=>a.className=mal?'mal':'',3200)};
const vibra=p=>{try{navigator.vibrate?.(p)}catch(e){}};
const doit=async(u,ok)=>{try{await db.update(J,u);if(ok)aviso(ok);return true}catch(e){console.warn(e);aviso('No se pudo guardar. Intenta otra vez.',1);return false}};
const pide2=k=>{if(conf===k){conf='';return true}conf=k;clearTimeout(confT);confT=setTimeout(()=>{if(conf===k){conf='';pinta()}},4500);pinta();return false};
/* Los precios solo se bajan en el aparato de quien dirige */
let pide=null;const precios=()=>window.PRODUCTOS||void(pide??=new Promise((a,b)=>{const s=document.createElement('script');s.src='productos.js?v='+VER;s.onload=a;s.onerror=b;document.head.append(s)}).then(()=>pinta(),()=>{pide=null}));

/* ---- Entrar a un juego ---- */
const pon=j=>{J=j;S=undefined;antes={};rolAntes='';history.replaceState(null,'',location.pathname+(j?'#'+j:''));LS.set('j',j||null);if(!j){db.sigue('');return Promise.resolve(null)}return new Promise(r=>db.sigue(j,x=>{S=x;r(x);llega();revisa();pinta()}))};
const va=r=>{rol=r;SS.set('rol',r||null);LS.set('rol',r||null);conf='';msg='';eli='';paso='';scrollTo(0,0);pinta()};
const sale=(m='')=>{rol='';SS.set('rol',null);LS.set('rol',null);paso='';conf='';hoja('');msg=m;pinta()};
const falla=t=>{msg=t;pinta();return false};
/* Primero el código; si ya se trae (por el QR), va directo al nombre */
async function busca(cod){const c=limpia(cod);if(c.length!==4)return falla('El código son 4 letras. Sale en la tele.');if(!await pon(c)){await pon('');return falla('No hay un juego con ese código. Revísalo en la tele.')}msg='';bCod='';return true}
async function entra(nombre){
 const n=junta(nombre);if(!n)return falla('Escribe tu nombre.');if(!S)return falla('Ese juego ya terminó.');
 const ya=yoG();if(!ya&&S.cfg?.cer)return falla('La entrada está cerrada. Pídele a quien dirige que la abra.');
 if(Q.gente(S).some(x=>x.p!==yo()&&igual(x.n)===igual(n)))return falla(`Ya hay alguien que se llama ${n}. Agrega tu apellido o tu apodo.`);
 const g='gente/'+yo();LS.set('nom',n);bNom=null;if(await doit(ya?{[g+'/n']:n,[g+'/a']:mono}:{[g]:{n,a:mono,u:yo(),t:TS}}))va('part')}
/* Dirigir: la tele enseña una clave y es la única que puede entregar el control */
async function dirige(cod,cla){
 if(cod!==undefined&&(!J||limpia(cod)!==J||!S)&&!await busca(cod))return false;if(!S)return falla('Ese juego ya terminó.');
 if(soyOrg())return va('org');if(!Q.sinDir(S))return falla('Alguien ya está dirigiendo este juego. Para cambiar, toca «Cambiar quién dirige» en la computadora de la tele.');
 const c=String(cla||'').replace(/\D/g,'');if(c.length!==4)return falla('La clave son 4 números. Sale en la tele, junto al código.');
 try{await pideLlave(db,J,c)}catch(e){console.warn(e);return falla('No se pudo. Revisa tu internet e intenta otra vez.')}
 const k=yo();for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,120));if(soyOrg()){bCla='';vibra([80,50,140]);return va('org')}if(!S?.gente?.[k]&&i>3)return falla('Esa clave no es. Mira la que sale ahorita en la tele.')}
 try{await db.update(J,{['gente/'+k]:null})}catch(e){}return falla('La tele no contestó. Revisa que la página de la tele siga abierta.')}
async function hazJuego(){if(await pon(await juegoNuevo(db,{org:yo()})))va('org')}
/* Avisos cuando algo cambia para mí */
function llega(){
 const a=antes,b={org:soyOrg(),pres:S?S.pres===yo():false,dentro:!!yoG()};antes=b;if(!S){if(rol){rolAntes=rol;rol='';SS.set('rol',null);LS.set('rol',null);paso='';msg='';if(hojaK)hoja('')}return}if(!rol&&rolAntes&&(rolAntes==='org'?soyOrg():yoG())){const r=rolAntes;rolAntes='';va(r)}if(a.org===undefined)return;
 if(rol==='part'&&b.pres&&!a.pres){aviso('¡Ahora diriges tú!');vibra([120,60,200])}
 if(a.pres&&!b.pres&&rol==='part'&&b.dentro)aviso('Ya no diriges. Ahora juegas');
 if(rol==='org'&&a.org&&!b.org)sale('Ahora dirige alguien más.');
 if(rol==='part'&&a.dentro&&!b.dentro)sale('Te quitaron de la lista. Si quieres jugar, vuelve a entrar.')}

/* ---- Pantallas ---- */
const cual=()=>!db||J&&S===undefined?'carga':!rol||!S||rol==='org'&&!soyOrg()||rol==='part'&&!yoG()?'entrada':'juego';
const mando=()=>{const P=Q.pres(S);return P?P===yo():soyOrg()};
let vista='';
function pinta(){
 if(tick&&Date.now()-tick<1500){pend=true;return}pend=false;
 const w=cual(),k=w+(w==='entrada'?paso+(J&&S?1:0):'');if(k!==vista){vista=k;app._h=null;app.innerHTML='';conf='';scrollTo(0,0)}
 document.body.classList.toggle('dirige',w==='juego'&&mando());V[w]();if(hojaK)hoja(hojaK)}
const LOGO=`<h1 class="logo"><img src="foro/logo.webp?v=${VER}" alt="Atínale al precio" width="1000" height="460"></h1>`,FOCOS_=`<i class="focos" aria-hidden="true">${Array.from({length:11},(_,i)=>`<u style="--i:${i}"></u>`).join('')}</i>`;
const cab=()=>{const A=mando();return`<header class="cab"><img src="foro/signo.webp?v=${VER}" alt=""><p>${A?'Tú diriges':rol==='org'?'Ves la partida':esc(yoG()?.n)}<small>Juego ${J}</small></p><button data-hoja="menu">Menú</button></header>`};
const TONO=['#e8175d','#ffb515','#0fb9b4','#7a45f0','#ff6b1a','#2f7bff','#5cc42e','#ff7ac2','#f4ead2','#8fd6f7'];
/* A quien no trae celular le toca un personaje que nadie más tenga, mientras alcancen */
const otroMono=()=>{const g=Q.gente(S).map(q=>q.a|0),m=(f,x)=>g.filter(q=>f(q)===x).length,menos=f=>{const c=[...Array(10).keys()].map(x=>[m(f,x),azar(1000),x]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);return c[0][2]};return menos(q=>q/10|0)*10+menos(q=>q%10)};
const escoge=()=>`<div class="escoge"><button type="button" data-ac="mono" data-d="-1" aria-label="Personaje anterior">‹</button>${monito(mono,'gd')}<button type="button" data-ac="mono" data-d="1" aria-label="Personaje siguiente">›</button></div><div class="tonos" role="group" aria-label="Color de la playera">${TONO.map((c,i)=>`<button type="button" data-ac="tono" data-c="${i}" style="--c:${c}" aria-label="Color ${i+1}" aria-pressed="${(mono/10|0)===i}"></button>`).join('')}</div>`;
const LTELE=()=>new URL('tele.html',location.href.split('#')[0]).href.split('?')[0];
const V={
 carga(){set(app,`<div class="ini">${LOGO}<p class="cen tip">Conectando…</p></div>`)},
 entrada(){
  const error=`<p class="mal" role="alert">${esc(msg)}</p>`,vivo=!!(J&&S),nom=esc(bNom??(yoG()?.n||LS.get('nom',''))),fin=J&&S===null&&!msg?'<p class="mal">Ese juego ya terminó. Pide el código del nuevo.</p>':'';
  const cod=`<label for="cod">Código que sale en la tele</label><input id="cod" class="cod4" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD" value="${esc(vivo&&paso==='org'?J:bCod)}">`,atras='<button class="lig" data-ac="atras">Regresar</button>';
  if(paso==='org')return setF(app,`<div class="ini">${LOGO}<h2 class="cen">Dirigir la partida</h2><ol class="pas"><li><span>En la computadora de la tele abre <b>${LTELE().replace(/^https?:\/\//,'')}</b> y toca <b>Empezar</b>.</span></li><li><span>Escanea el QR que sale ahí, o copia aquí el código y la clave.</span></li></ol><form data-f="org"><div class="dos2"><div><label for="cod">Código</label><input id="cod" class="cod4" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD" value="${esc(vivo?J:bCod)}"></div><div><label for="cla">Clave</label><input id="cla" class="cod4" maxlength="4" inputmode="numeric" autocomplete="off" placeholder="0000" value="${esc(bCla)}"></div></div><button class="xl">Tomar el control</button></form>${error}<button class="lig" data-ac="nuevo">Hacer el juego sin la tele</button>${atras}</div>`);
  if(paso==='cod')return setF(app,`<div class="ini">${LOGO}<form data-f="cod">${cod}<button class="xl">Seguir</button></form>${error}${atras}</div>`);
  if(vivo){const r=soyOrg()?'<button class="xl" data-ac="sigue" data-r="org">Seguir dirigiendo</button>':'';
   return setF(app,`<div class="ini">${LOGO}${r}<form data-f="part">${escoge()}<label for="nom">¿Cómo te llamas?</label><input id="nom" maxlength="${LARGO}" autocomplete="off" placeholder="Tu nombre" value="${nom}"><button class="xl${r?' sec':''}">¡Entrar a jugar!</button></form>${error}<p class="cen tip">Juego <b>${J}</b> · <button class="lig" data-ac="otroj">No es este</button>${Q.sinDir(S)?' · <button class="lig" data-ac="org">Yo dirijo</button>':''}</p></div>`)}
  /* Menú principal: dos caminos y nada más */
  setF(app,`<div class="ini">${FOCOS_}${LOGO}${msg?error:fin}<nav class="mpal"><button data-ac="cod"><b>Jugar</b><span>Entra con el código que sale en la tele</span></button><button class="sec" data-ac="org"><b>Dirigir</b><span>Llevas la partida y ves los precios</span></button></nav><button class="lig" data-hoja="reglas">¿Cómo se juega?</button></div>`)},
 juego(){partida()},
};

/* ---- La partida ---- */
let vfue='';
const lisN=o=>Object.keys(o).length;
/* El siguiente producto lo escoge la suerte entre los que no han salido; quien dirige puede cambiarlo */
const libres=v=>G.atril(window.PRODUCTOS||[],v.u);
const elSig=v=>{const L=libres(v);if(!L.length)return null;let p=L.find(q=>q.id===sig);if(!p){p=L[azar(L.length)];sig=p.id}return p};
/* El juego que sigue en el foro: al azar, sin repetir; el del auto seguro sale en las primeras tres rondas */
const elJuego=v=>{const q=G.quedan(v);if(!q.includes(sigJ)||elJuego.r!==v.r)sigJ=v.r===3&&q.includes('golf')?'golf':q[azar(q.length)];elJuego.r=v.r;return sigJ};
const vePantalla=n=>'$'+(n?Number(n).toLocaleString('en-US'):'');
/* Teclado para escribir un precio. p: de quién es */
const teclado=(v,p,mia)=>{const n=tec.n;return`<div class="tag"><small>${mia?'Tu precio':'Precio de '+esc(Q.nom(S,v,p))}</small><b class="${n?'':'va'}">${n?vePantalla(n):'$0'}</b></div><div class="tecl" role="group" aria-label="Teclado">${[1,2,3,4,5,6,7,8,9,'x',0,'ok'].map(k=>k==='x'?'<button class="bo" data-k="x" aria-label="Borrar">⌫</button>':k==='ok'?`<button class="ok" data-k="ok" ${!+n||ocup?'disabled':''}>Enviar</button>`:`<button data-k="${k}">${k}</button>`).join('')}</div>`};
const producto=Mesa.tarj;
/* En qué parte de la partida van: tres juegos y ruleta, dos veces, y el Gran Paquete */
const camino=(v,c)=>{const R=Math.max(c.r,v.r||0),r=v.r||0,L=[];for(let i=1;i<=R;i++){L.push([i,i<r||i===r&&['rul','paq'].includes(v.e)?'ya':i===r?'va':'']);if(i%3===0)L.push(['Ruleta',v.e==='rul'&&r===i?'va':r>i||v.e==='paq'?'ya':''])}L.push(['Final',v.e==='paq'?'va':'']);return`<ol class="cam" aria-label="Cómo va la partida">${L.map(([t,k])=>`<li class="${k}${typeof t==='string'?' g':''}">${t}</li>`).join('')}</ol>`};
function partida(){
 const v=Q.j(S),A=mando(),e=v.e,x=v.x,P=Q.pres(S),d=v.t?Math.max(0,(now()-v.t)/1000):99,Y=yo(),en=Q.en(v),mio=!A&&en.includes(Y),N=p=>esc(Q.nom(S,v,p)),R=e==='prod'?Q.resp(S,v):{},c0=Q.cfg(S),mo=(p,c='')=>monito(Q.mono(S,v,p),c),jugando=!!e&&e!=='fin';
 const modo=A?'A':'P';if(!$('ju')||$('ju').dataset.m!==modo){app.innerHTML=`<div id="ju-c"></div><div id="ju" data-m="${modo}">${(A?['r','s','g','x','t','o','a']:['r','x','t','a','o']).map(k=>`<div id="ju-${k}"${k==='a'?' class="acc"':''}></div>`).join('')}</div>`}
 set($('ju-c'),cab());
 const tar=e==='sube'&&v.i!=null?(v.az?TMP.sorteo:TMP.llama):0,ini=v.vu>1?TMP.otra:TMP.abre,gira=e==='sube'&&v.az&&d<TMP.sorteo-.3&&v.lis;
 /* Lo que falta para que se termine de enseñar el paso */
 const es=Math.max(0,e==='sube'?(v.i==null&&v.reg?TMP.vuelta-d:tar+(tar?TMP.sube+Q.tz(v):0)-d):e==='prod'?ini-d:e==='ofre'?Q.finofre(v)-d:e==='pasados'?TMP.pasados+1-d:e==='gana'?TMP.gana-d:0);
 const B=(k,tx,c='',no)=>{const id=k+'~'+x;return`<button class="${c}" data-v="${id}" ${no||ocup?'disabled':''}>${conf===id?'¿Seguro? Toca otra vez':tx}</button>`};
 /* Lo que se sabe de cada atril */
 const dato=(p,i)=>{const o=v.o?.[p];if(e==='sube')return[v.i===i&&d<tar?'':'En su atril',''];if(e==='prod')return R[p]?['¡Listo!','li']:[d<ini?'':'Pensando',''];const ve=e!=='ofre'||d>=Q.sale(v,p);if(!o)return['Sin precio','pa'];if(!ve)return['¡Listo!','li'];const pa=e==='pasados'&&d>TMP.pasados||e==='gana'&&d>TMP.vuelve&&o[0]>v.pr.precio;return[pesos(o[0]),pa?'pa':e==='gana'&&d>TMP.gana-1&&p===v.w?'ga':'pr']};
 const enAtril=['sube','prod','ofre','pasados','gana'].includes(e),nadie=i=>e==='sube'&&v.i===i&&d<tar,luego=G.luego(v,c0.r),entre=Q.entre(v),mismos=Q.mismos(S,v);
 const pasaron=Mesa.premios(v,N,p=>mo(p));let c='',t='',a='',o='',g='',s='';
 const reel=()=>{const r=Q.reel(v.lis,v.a[v.i],d);return`<p class="turno"><small>¿Quién sigue?</small><b>${N(r.p)}</b></p>`},dicho=()=>{const p=v.a[v.i];return d<1?'<p class="dice cen">¿Quién sigue?</p>':d<tar+TMP.llega+Q.tz(v)&&!(p===Y&&!A)?`<p class="turno"><small>¡Al atril ${v.i+1}!</small><b>${N(p)}</b></p>`:p===Y&&!A?`<p class="turno ya"><small>¡Te toca!</small><b>Pasa al atril ${v.i+1}</b></p>`:`<p class="dice"><b>${N(p)}</b> sube al atril ${v.i+1}</p>`};
 const tecla=(p,mia,y)=>{const k=x+'|'+p;if(tec.k!==k)tec={k,n:'',ed:false,p};return y!==undefined&&!tec.ed?`<div class="tag ya"><small>${mia?'Mandaste':N(p)+' dijo'}</small><b>${pesos(y)}</b></div><button class="sec" data-ac="edita">Cambiar el precio</button>`:teclado(v,p,mia)};
 const escribe=(p,mia)=>{const k=x+'|'+p,y=R[p];if(tec.k!==k)tec={o:tec.o,k,n:'',ed:false,p};return y&&!tec.ed?`<div class="tag ya"><small>${mia?'Mandaste':N(p)+' dijo'}</small><b>${pesos(y[0])}</b></div><button class="sec" data-ac="edita">Cambiar el precio</button>`:`${v.tope?`<p class="dice cen">Tiene que ser <b>menos de ${pesos(v.tope)}</b></p>`:''}${teclado(v,p,mia)}`};
 const h={S,v,A,Y,P:window.PRODUCTOS,now:now(),d,por,N,B,mono:p=>mo(p),org:soyOrg(),teclado:tecla,mismos,luego,rondas:c0.r};

 if(A){ /* ---------- Quien dirige: precio, chuleta, pantallas y un solo botón grande ---------- */
  const prods=precios(),F=Q.faltan(S,v),lib=Q.libre(v),TG=Q.gente(S).filter(z=>z.p!==P);let p0=null;
  set($('ju-r'),jugando?camino(v,c0):'');
  /* Llamar a alguien: el botón grande sortea; también se puede tocar un nombre */
  const sube=tit=>{if(eli&&!F.some(q=>q.p===eli))eli='';c+=`<section class="caja"><h2>${tit}</h2>${F.length>1?'<p class="tip">Toca un nombre si quieres escoger tú.</p>':''}<div class="quienes">${F.map(q=>`<button class="${eli===q.p?'on':''}" data-eli="${q.p}" aria-pressed="${eli===q.p}">${monito(q.a)}<span>${esc(q.n)}</span></button>`).join('')}</div></section>`;const u=eli||F.length===1&&F[0].p;return u?B('sube.'+u,'Llamar a '+N(u),'xl'):B('sortea','Llamar a alguien al azar','xl')};
  const abre=()=>{if(!prods)return'<p class="tip cen">Cargando los productos…</p>';p0=elSig(v);return p0?B('prod','Abrir el telón','xl'):''};
  /* Las cuatro pantallas en chiquito. Tocar una sirve para escribir por esa persona */
  const minis=()=>{const n=Math.min(ATRILES,Math.max(TG.length,en.length));return`<ul class="minis">${v.a.slice(0,ATRILES).map((p,i)=>{if(!p||nadie(i))return i<n?`<li class="vac"><i class="num">${i+1}</i><span>${nadie(i)?'Subiendo':'Libre'}</span></li>`:'';const[tx,k]=dato(p,i),sin=!S.gente?.[p]?.u,pu=e==='prod'&&d>=ini&&(soyOrg()||sin),q=R[p],cu=`<span class="mn">${mo(p)}<b>${N(p)}</b></span><span class="mp">${e==='prod'?`<img src="${v.p.foto}?v=${VER}" alt=""><em>${q?pesos(q[0]):d<ini?'':sin?'Escribe tú':'Falta'}</em>`:`<em>${tx}</em>`}</span>`;return pu?`<li class="${k}"><button data-otro="${p}" aria-label="${q?'Corregir':'Escribir'} el precio de ${N(p)}">${cu}</button></li>`:`<li class="${k}">${cu}</li>`}).join('')}</ul>`};
  if(!e||e==='fin'){
   if(e==='fin'){c=pasaron;a=B('cero','Preparar otra partida','xl')}
   else{
    c=`<section class="caja sala"><div class="inv">${svgQR(trazoQR(LIGA(J)),'Código para entrar al juego')}<div><p>Que escaneen este código o escriban</p><b class="cd">${J}</b><button class="sec" data-ac="comparte">Compartir la liga</button></div></div></section><section class="caja"><h2>${TG.length===1?"Ya entró":"Ya entraron"} <small>${TG.length}</small></h2>${TG.length?`<div class="quienes">${TG.map(q=>`<button data-hoja="gente">${monito(q.a)}<span>${esc(q.n)}</span></button>`).join('')}</div>`:'<p class="tip">Todavía nadie. En cuanto entren, aquí salen.</p>'}<button class="lig" data-hoja="gente">Agregar a alguien sin celular</button></section><section class="caja"><h2>Tamaño de la partida</h2><div class="esc dos">${[[3,'Corta','3 juegos y final'],[6,'Completa','6 juegos y final']].map(([n,z,w])=>`<button class="${c0.r===n?'on':''}" data-ac="rondas" data-n="${n}" aria-pressed="${c0.r===n}">${z}<small>${w}</small></button>`).join('')}</div></section>`;
    a=TG.length?B('sortea','Empezar la partida','xl'):'<button class="xl" disabled>Falta que entre alguien</button>'}}
  if(e==='sube'){if(es>0)c=gira?reel():v.i!=null?dicho():v.reg?`<p class="turno ya"><small>De regreso en los atriles</small><b>Ronda ${v.r} de ${Math.max(v.r,c0.r)}</b></p>`:'';else if(v.reg===2)c=`<p class="dice cen">${en.length>1?'No hay nadie más en la sala, así que siguen los mismos.':'Sigue la misma persona.'}</p>`,a=abre();else if(lib>=0&&F.length)a=sube(v.ult&&S.gente?.[v.ult]&&en.length===Math.min(ATRILES,TG.length)-1?`¿Quién toma el lugar de ${N(v.ult)}?`:`Falta${Math.min(ATRILES-en.length,F.length)>1?'n':''} ${Math.min(ATRILES-en.length,F.length)} por subir`);else if(en.length)a=abre();c=minis()+c}
  if(e==='prod'){const m=en.length,k=lisN(R);if(tec.o&&!en.includes(tec.o))tec.o='';
   if(tec.o){t=escribe(tec.o,false)+'<button class="lig" data-otro="">Regresar a las pantallas</button>'}
   else{c=minis();if(d>=ini)c+=`<p class="tip cen">${k<m?'Toca una pantalla para escribir por esa persona.':'¡Ya mandaron todos!'}</p>`;a=d<ini?'<button class="xl" disabled>Abriendo el telón…</button>':k===m?B('ofre','Enseñar los precios','xl'):k?B('ofrea',`Enseñar ya, falta${m-k>1?'n':''} ${m-k}`,'xl sec'):`<button class="xl" disabled>Esperando los precios</button>`;if(d>=ini&&!k)o=B('salta','Cambiar este producto','lig')}}
  if(e==='ofre'){c=minis();a=prods?B('ver','Revelar el precio','xl',es>0):''}
  if(e==='pasados'){c=minis();a=B('otra','Que escriban otra vez','xl',es>0)}
  if(e==='gana'){c=minis();if(es<=0&&prods){const k=elJuego(v);c+=`<section class="caja sigp"><h2>Va a jugar <b>${JN[k]}</b></h2><p class="tip">${JR[k]}</p><button class="lig" data-ac="otroj2">Cambiar de juego</button></section>`;a=B('mesa','Vamos a jugar','xl')}else a='<button class="xl" disabled>Revelando el precio…</button>'}
  let porOtro=false;if(v.m){const r=Mesa.pinta(h);c=r.c;t=r.t;a=r.a;o=r.o;porOtro=r.yo;
   if(luego==='rul')a=B('rul','Vamos a la ruleta','xl');if(luego==='paq')a=prods?B('paq','Vamos al Gran Paquete','xl'):'';if(luego==='fin')a=B('fin','Terminar la partida','xl');
   if(luego==='ronda')a=B('regresa','Regresar a los atriles','xl');
   if(entre||luego)o+=pasaron}
  s=tec.o&&e==='prod'||!window.PRODUCTOS?Guion.secreto(h):e==='fin'?'':Guion.secreto(h,p0);
  const L=t&&e!=='j'||porOtro?[]:Guion.di(h).filter(Boolean),no=L.filter(z=>z[0]==='*'),si=L.filter(z=>z[0]!=='*');g=si.length?`<section class="chu"><p class="chu-t">Di en voz alta</p>${si.map(z=>`<p>${z}</p>`).join('')}</section>${no.map(z=>`<p class="tip cen">${z.slice(1)}</p>`).join('')}`:'';
  set($('ju-s'),s);set($('ju-g'),g);
 }else{ /* ---------- Quien juega ---------- */
  const casa=(p,i)=>{if(!p||nadie(i))return p||i<Math.min(ATRILES,Q.gente(S).filter(z=>z.p!==P).length)?`<li class="vac"><i class="num">${i+1}</i><span>${nadie(i)?'¿Quién?':'Libre'}</span></li>`:'';const[tx,k]=dato(p,i);return`<li class="${k} ${p===Y?'yo':''}">${mo(p)}<span>${p===Y?'Tú':N(p)}</span>${tx&&e!=='sube'?`<b>${tx}</b>`:''}</li>`};
  set($('ju-r'),enAtril?`<ul class="atr">${[0,1,2,3].map(i=>casa(v.a[i],i)).join('')}</ul>`:'');
  const yoA=yoG()?.a;
  if(rol==='org')c=`<p class="dice cen"><b>${N(P)}</b> está dirigiendo.</p>`+(jugando?'':'<p class="tip cen">Aquí vas a ver cómo va la partida.</p>'),a=`<button class="sec" data-ac="retoma">${conf==='retoma'?'¿Seguro? Toca otra vez':'Volver a dirigir yo'}</button>`;
  else if(e==='fin')c=`<p class="dice cen">${v.gp===Y?'¡Ganaste el Gran Paquete!':'Se terminó la partida'}</p>${v.tot[Y]?`<p class="turno ya"><small>Te llevas</small><b>${pesos(v.tot[Y])}</b></p>`:''}${monito(yoA,'gd salta')}`;
  else if(!e)c=`${monito(yoA,'gd salta')}<p class="dice cen">¡Listo, <b>${esc(yoG()?.n)}</b>! Ya estás dentro.</p><p class="tip cen">Mira la tele. Cuando digan tu nombre, pasas a un atril y aquí escribes tu precio.</p><button class="lig" data-hoja="mono">Cambiar mi personaje</button>`;
  if(e==='sube')c+=v.i==null&&v.reg&&d<TMP.vuelta?`<p class="turno ya"><small>De regreso en los atriles</small><b>Ronda ${v.r} de ${Math.max(v.r,c0.r)}</b></p>`:gira?reel():v.i!=null&&d<tar+TMP.llega+Q.tz(v)+3?dicho():mio?`<p class="dice cen">Estás en el <b>atril ${v.a.indexOf(Y)+1}</b></p><p class="tip cen">Cuando se abra el telón, aquí escribes tu precio.</p>`:`<p class="dice cen">Están llamando a los que pasan</p><p class="tip cen">Pon atención, puede que sigas tú.</p>`;
  if(e==='prod'){c+=producto(v.p);if(d<ini)c+='<p class="tip cen">Se está abriendo el telón…</p>';else if(mio)t=escribe(Y,true);else c+=`<p class="dice cen">¿Tú cuánto dirías?</p><p class="tip cen">Ahorita contestan los de los atriles.</p>`}
  if(e==='ofre')c+=producto(v.p)+'<p class="dice cen">¿Quién le atinó?</p>';
  if(e==='pasados')c+=producto(v.p)+(d<TMP.pasados?'<p class="dice cen">A ver…</p>':`<p class="dice cen">¡Todos se pasaron! Cuesta <b>menos de ${pesos(v.min)}</b></p>${mio?'<p class="tip cen">Vas a escribir otra vez.</p>':''}`);
  if(e==='gana'){const w=N(v.w),yop=v.w===Y,q=v.o[v.w][0],pr=v.pr.precio;c+=d<TMP.gira+.9?`${producto(v.p)}<p class="dice cen">El precio es…</p>`:`<div class="tag pre"><small>${esc(v.pr.tienda)}, ${fecha(v.pr.mes)}</small><b>${pesos(pr)}</b></div>${d<TMP.gana-1?'':`<p class="turno ya"><small>${Q.exacto(q,pr)?`¡Precio exacto! ${yop?'Ganas':'Gana'} ${pesos(BONO.atril)} más`:yop?`Dijiste ${pesos(q)}`:`Dijo ${pesos(q)}`}</small><b>${yop?'¡Pasas al foro!':w+' pasa al foro'}</b></p>`}`}
  if(v.m){const r=Mesa.pinta({...h,P:null,org:false,Y:rol==='part'?Y:''});c=(rol==='org'?c:'')+r.c;if(e==='j'&&v.m.f!=='fin'&&v.m.pz?.foto&&!r.t&&!r.a&&!/class="prod/.test(c))c+=producto(v.m.pz);t=r.t;a=(rol==='org'?a:'')+r.a}
  if(e==='gana'?d>TMP.gana:e==='fin'||entre||luego==='fin')o+=pasaron;
  const k=v.g+x;if(vfue!==k&&(mio&&(e==='prod'&&d>=ini&&d<ini+6||e==='sube'&&v.a[v.i]===Y&&d>=tar)||e==='gana'&&v.w===Y&&d>TMP.gana-1||v.m&&G.turno(v)===Y&&G.pide(v,d))){vfue=k;vibra([140,70,140]);if(v.m&&hojaK==='ficha')hoja('')}}
 if(hojaK==='ficha'){if(v.x!==fiX&&!enMesa(v).some(q=>q.id===fiP.id))hoja('');else{const f=$('fi-r'),co=v.m?.f==='juega'&&v.m.hasta;if(f){f.hidden=!co;if(co)f.textContent=Math.max(0,Math.ceil((v.m.hasta-now())/1000))}}}
 set($('ju-x'),c);set($('ju-t'),t);set($('ju-a'),a);set($('ju-o'),o);cl($('ju'),(A?'dir ':'')+'e-'+(e||'nada')+(t?' tec':'')+(v.m?' mesa j-'+(v.e==='j'?v.m.k:v.e):''))}

/* ---- Hojas: menú, gente, tele, ayuda y personaje ---- */
const pasos=l=>`<ol class="pas">${l.map(x=>`<li><span>${x}</span></li>`).join('')}</ol>`;
const reglas=()=>`<h2>Cómo se juega</h2>${pasos(['Entran todos con su celular. Se llama a cuatro para los atriles; si son menos, juegan los que haya.','Sale un producto. Cada quien escribe cuánto cree que cuesta en la tienda.','Gana quien se acerque más <b>sin pasarse</b>. Si dos dicen lo mismo, gana quien lo mandó primero. Si le atina al peso, se lleva '+pesos(BONO.atril)+' más.','Quien gana pasa al foro a jugar uno de siete juegos por un premio más grande.','Luego otra persona ocupa su atril y sale otro producto.','Cada tres juegos hay ruleta. La rueda se acomoda y se lanza con el dedo: mientras más fuerte, más vueltas da. Sumar 100 exactos da '+pesos(BONO.cien)+'. Quienes la ganan juegan al final por el Gran Paquete, y atinarle al peso ahí da otros '+pesos(BONO.paq)+'.'])}<p>Los precios son los normales de la tienda, no los de oferta.</p><p class="tip"><a href="creditos.html" target="_blank" rel="noopener">Créditos de las fotos</a></p>`;
/* La ficha de un producto: todos sus datos, sin el precio. Se cierra sola cuando ese producto ya no está en juego o cuando a alguien le toca contestar en el foro */
let fiP=null,fiX=0;
const enMesa=v=>[v.p,v.m?.pz,...(v.m?.it||[]),...(v.m?.pq||[]).flat()].filter(Boolean);
const abreF=id=>{const v=Q.j(S),p=enMesa(v).find(q=>q.id===id)||window.PRODUCTOS?.find(q=>q.id===id);if(!p)return;fiP=p;fiX=v.x;hoja('ficha')};
const HO={
 reglas,
 ficha:()=>`<div class="fch ${fiP.tipo||''}"><img src="${fiP.foto}?v=${VER}" alt=""><h2>${esc(fiP.nombre)}</h2><p>${esc(fiP.det)}</p><p class="crono" id="fi-r" hidden></p><dl>${Ficha.lee(fiP.id).map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><button data-ac="cierrah">Regresar al juego</button></div>`,
 dirigir:()=>`<h2>Cómo se dirige</h2>${pasos(['Lee en voz alta lo que sale en <b>Di en voz alta</b>. Ahí van las reglas de cada juego.','Arriba siempre ves <b>el precio</b>. Solo sale en tu celular.','En las <b>pantallas en chiquito</b> ves lo que hace cada quien. Si alguien no puede contestar, toca su pantalla y contesta tú.','El <b>botón grande de abajo</b> siempre dice qué sigue. Con ese llevas toda la partida.'])}<button class="sec" data-hoja="reglas">Reglas del juego</button>`,
 mono:()=>`<h2>Tu personaje</h2>${escoge()}<button data-ac="gmono">Guardar</button>`,
 tele:()=>`<h2>Conectar la tele</h2>${pasos([`En una computadora conectada a la tele abre <b>${LTELE().replace(/^https?:\/\//,'')}</b>`,`Toca <b>Ya tengo un código</b> y escribe <b>${J}</b>.`])}<button class="sec" data-ac="ctele">Copiar la liga de la tele</button>`,
 gente(){const L=Q.gente(S),v=Q.j(S),P=Q.pres(S),en=Q.en(v),org=soyOrg();
  return`<h2>Gente <small>${L.length||''}</small></h2><form data-f="agrega"><label for="agr">Agregar a alguien sin celular</label><div class="fila"><input id="agr" maxlength="${LARGO}" autocomplete="off" placeholder="Nombre"><button>Agregar</button></div></form><p class="tip">Cuando le toque, tú escribes lo que te diga.</p>${L.length?`<ul class="lis">${L.map(z=>{const at=v.a.indexOf(z.p),ju=v.e&&v.e!=='fin',d=[z.p===P&&'está dirigiendo',!z.u&&'sin celular',ju&&en.includes(z.p)&&'atril '+(at+1),v.fu.some(f=>f.p===z.p)&&'ya jugó'].filter(Boolean).join(' · '),B=[];if(ops===z.p){if(v.e==='sube'&&at>=0)B.push(`<button class="sec" data-ac="baja" data-i="${at}">Bajar de su atril</button>`);if(org&&z.u&&z.p!==P&&!(ju&&en.includes(z.p)))B.push(`<button class="sec" data-ac="pasa" data-p="${z.p}">${conf==='pasa'?'¿Seguro? Toca otra vez':'Que dirija esta persona'}</button>`);if((org||!z.u)&&!(ju&&v.e!=='sube'&&en.includes(z.p)))B.push(`<button class="roj" data-ac="quita" data-p="${z.p}">${conf==='quita-'+z.p?'¿Seguro? Toca otra vez':'Quitar del juego'}</button>`);if(!B.length)B.push('<p class="tip">Está jugando. Se puede cambiar cuando termine esta ronda.</p>')}
   return`<li><button class="per" data-ops="${z.p}" aria-expanded="${ops===z.p}">${monito(z.a)}<span>${esc(z.n)}${d?`<small>${d}</small>`:''}</span><i>${ops===z.p?'⌃':'⌄'}</i></button>${B.length?`<div class="ops">${B.join('')}</div>`:''}</li>`}).join('')}</ul>`:''}${org&&P?`<button class="sec" data-ac="retoma">${conf==='retoma'?'¿Seguro? Toca otra vez':'Volver a dirigir yo'}</button>`:''}${org?`<button class="lig" data-ac="cierra">${S.cfg?.cer?'La entrada está cerrada. Abrirla':'Cerrar la entrada para que ya nadie se una'}</button>`:''}`},
 menu(){const v=Q.j(S),A=mando(),org=soyOrg(),ju=v.e&&v.e!=='fin',libre_=v.e==='sube'||Q.entre(v);
  if(!A&&rol==='part')return`<h2>Menú</h2><button class="sec" data-hoja="reglas">Cómo se juega</button><button class="sec" data-hoja="mono">Cambiar mi personaje</button>${org?'<button class="sec" data-ac="sigue" data-r="org">Volver a organizar</button>':''}<button class="roj" data-ac="mevoy">${conf==='mevoy'?'¿Seguro? Toca otra vez':'Salirme del juego'}</button>`;
  return`<h2>Menú</h2><button class="sec" data-hoja="gente">Gente: agregar, quitar o pasar el control</button><button class="sec" data-hoja="dirigir">Cómo se dirige</button>${org?'<button class="sec" data-hoja="tele">Conectar la tele</button>':''}${A&&ju&&libre_?`<button class="sec" data-ac="termina">${conf==='termina'?'¿Seguro? Toca otra vez':'Terminar la partida aquí'}</button>`:''}${A&&ju?`<button class="sec" data-ac="cero">${conf==='cero'?'¿Seguro? Se pierde lo ganado':'Cancelar y volver a la sala de espera'}</button>`:''}${org?`<button class="roj" data-ac="borra">${conf==='borra'?'¿Seguro? No se puede deshacer':'Cerrar el juego y sacar a todos'}</button>`:''}`},
};
function hoja(k){
 const h=$('hoja');if(k&&k!=='reglas'&&!S)k='';if(hojaK!==k)ops='';hojaK=k;if(!k){h.hidden=true;h._h=null;h.innerHTML='';return}h.hidden=false;
 setF(h,`<div role="dialog" aria-modal="true"><button class="equis" data-ac="cierrah" aria-label="Cerrar">✕</button>${HO[k]()}</div>`)}

/* ---- Lo que hace cada botón ---- */
async function avanza(id){
 const[k,x]=id.split('~'),[a,z]=k.split('.'),v=Q.j(S);if(ocup||!mando()||+x!==v.x)return;
 if(a==='salta'&&!pide2(id))return;if(a==='ofrea'&&!pide2(id))return;
 let u=null;const el=()=>window.PRODUCTOS?.find(p=>p.id===v.p?.id);
 if(a==='sortea'){const F=Q.faltan(S,v);if(F.length)u=W(S,'sube',{p:F[azar(F.length)].p,az:F.length>1?1:0})}
 else if(a==='sube')u=W(S,'sube',{p:z});else if(a==='prod'){const p=elSig(v);if(p)u=W(S,'prod',{p})}
 else if(a==='ver')u=W(S,'ver',{p:el()});else if(a==='mesa'){const P=window.PRODUCTOS;let m=null;for(const k of[elJuego(v),...G.revuelve(G.quedan(v)),...G.ORDEN])if(m=G.arma(k,v.w,P,v.u))break;if(m)u=W(S,'mesa',{m,usa:G.usa(m)})}
 else if(a==='rul')u=W(S,'rul',{m:G.armaRuleta(v)});else if(a==='paq'){const m=G.armaPaquete(v,window.PRODUCTOS);if(m)u=W(S,'paq',{m,usa:G.usa(m)})}else if(a==='m'||a==='callar')u=W(S,'m',G.sigue(S,v,window.PRODUCTOS,now(),a==='callar')||{});else u=W(S,a==='ofrea'?'ofre':a);
 if(!u)return;conf='';ocup=true;pinta();if(await doit(u)){eli='';tec={};if(a==='prod')sig='';if(a==='mesa')sigJ=''}ocup=false;vibra(30);pinta();scrollTo({top:0,behavior:'smooth'})}
/* Manda lo que contestó quien juega. Quien dirige lo revisa en su aparato y ahí avanza el juego */
let pica=0;
async function contesta(p,r){const v=Q.j(S);if(!p||r===undefined||G.turno(v)!==p||Date.now()-pica<250)return;pica=Date.now();vibra(40);await doit({['resp/'+p]:{x:v.x,v:r,t:TS}});revisa();pinta()}
/* La rueda en el celular: mientras la acomoda se manda en qué número va, para que la tele la mueva igual */
Rueda.inicia({S:()=>S,now,puede:p=>p===yo()&&!mando()||mando()&&(p===yo()||!S.gente?.[p]?.u||soyOrg()),mueve:(p,r)=>db.update(J,{['resp/'+p]:{x:Q.j(S).x,v:r,t:TS}}).catch(()=>{}),lanza:(p,r)=>{por='';return contesta(p,r)}});
async function revisa(){
 if(!db||!S||!window.PRODUCTOS||!mando())return;const v=Q.j(S);if(!v.m||autoX===v.x&&Date.now()-autoT<2500)return;const u=G.auto(S,v,window.PRODUCTOS,now());if(!u)return;
 const w=W(S,'m',u);if(!w)return;autoX=v.x;autoT=Date.now();try{await db.update(J,w)}catch(e){console.warn(e)}}
async function manda(){const v=Q.j(S),p=tec.p,n=+tec.n;if(v.m){if(!n)return;tec.ed=false;tec.n='';return contesta(p,n)}if(v.e!=='prod'||!n||ocup)return;if(v.tope&&n>=v.tope)return aviso(`Tiene que ser menos de ${pesos(v.tope)}`,1);
 ocup=true;pinta();const ok=await doit({['resp/'+p]:{x:v.x,v:n,t:TS}});ocup=false;if(ok){tec.ed=false;tec.n='';if(tec.o)tec.o='';vibra(40)}pinta()}
const AC={
 mono(d){mono=(mono/10|0)*10+((mono%10)+ +d.d+10)%10;LS.set('mono',mono);guardaNom();pinta()},tono(d){mono=+d.c*10+mono%10;LS.set('mono',mono);guardaNom();pinta()},
 async gmono(){hoja('');if(yoG())await doit({['gente/'+yo()+'/a']:mono})},edita(){tec.ed=true;tec.n='';pinta()},
 otrop(){const v=Q.j(S),L=libres(v),i=L.findIndex(p=>p.id===sig);if(L.length)sig=L[(i+1)%L.length].id;pinta()},
 otroj2(){const q=G.quedan(Q.j(S));sigJ=q[(q.indexOf(sigJ)+1)%q.length];pinta()},
 rondas:d=>doit({'cfg/s':JSON.stringify({...JSON.parse(S.cfg?.s||'{}'),r:+d.n})}),
 async retoma(){if(pide2('retoma')){hoja('');await doit({pres:null},'Ahora diriges tú')}},
 async pasa(d){if(!pide2('pasa'))return;const n=S.gente?.[d.p]?.n;hoja('');await doit({pres:d.p},'Ahora dirige '+n)},
 cod(){paso='cod';msg='';pinta()},org(){paso='org';msg='';pinta()},atras(){paso='';msg='';pinta()},
 async nuevo(){try{await hazJuego()}catch(e){console.warn(e);falla('No se pudo hacer el juego. Revisa tu internet.')}},
 sigue:d=>{hoja('');va(d.r)},
 async otroj(){await pon('');paso='';msg='';pinta()},
 async baja(d){hoja('');const u=W(S,'baja',{i:+d.i});if(u)await doit(u)},
 async termina(){if(!pide2('termina'))return;hoja('');const u=W(S,'fin');if(u)await doit(u)},
 async quita(d){const p=d.p;if(!pide2('quita-'+p))return;const v=Q.j(S),i=v.e==='sube'?v.a.indexOf(p):-1;await doit({...(i>=0?W(S,'baja',{i}):{}),['gente/'+p]:null,...(S.pres===p?{pres:null}:{})})},
 cierra:()=>doit({'cfg/cer':S.cfg?.cer?null:true},S.cfg?.cer?'Ya pueden entrar':'Ya nadie más puede entrar'),
 async comparte(){const url=LIGA(J);try{if(navigator.share)return await navigator.share({title:'Atínale al precio',text:'Entra a jugar «Atínale al precio». Escribe tu nombre y listo.',url})}catch(e){if(e.name==='AbortError')return}copia(url,'Liga copiada')},
 ctele(){copia(LTELE()+'#'+J,'Liga copiada. Ábrela en la computadora')},
 async cero(){if(pide2('cero')){eli='';hoja('');await doit(W(S,'cero'),'Todos de regreso en la sala')}},
 async borra(){if(!pide2('borra'))return;try{const j=J;await db.borra(j);await pon('');sale('Se cerró el juego.')}catch(e){aviso('No se pudo cerrar. Intenta otra vez.',1)}},
 async mevoy(){if(!pide2('mevoy'))return;antes={};if(await doit({['gente/'+yo()]:null,...(S.pres===yo()?{pres:null}:{})}))sale()},
 cierrah:()=>hoja(''),
};
const guardaNom=()=>{const i=$('nom');if(i){bNom=i.value;document.activeElement?.blur()}};
async function copia(t,ok){try{await navigator.clipboard.writeText(t);aviso(ok)}catch(e){aviso(t)}}
document.addEventListener('click',async ev=>{
 const z=ev.target.closest('button,[data-fi]');if(z?.dataset.fi){if(!z.closest('[inert]'))abreF(z.dataset.fi);return}
 const b=ev.target.closest('button');if(!b){if(ev.target===$('hoja'))hoja('');return}if(b.disabled||b.closest('[inert]'))return;const d=b.dataset;
 if(d.k!==undefined){if(d.k==='ok')return manda();if(d.k==='x')tec.n=(tec.n||'').slice(0,-1);else{const n=((tec.n||'')+d.k).replace(/^0+/,'');if(+n<=TOPE)tec.n=n}return pinta()}
 if(d.otro!==undefined){tec={o:d.otro};pinta();return scrollTo({top:0,behavior:'smooth'})}
 if(d.ops!==undefined){ops=ops===d.ops?'':d.ops;conf='';return hoja('gente')}
 if(d.hoja){conf='';return hoja(d.hoja)}
 if(d.por!==undefined){por=d.por;return pinta()}
 if(d.m){const v=Q.j(S),r=v.m&&Mesa.toca(d.m,{v,now:now()});if(r===undefined)return pinta();por='';return contesta(G.turno(v),r)}
 if(d.eli!==undefined){eli=eli===d.eli?'':d.eli;return pinta()}
 if(d.v)return avanza(d.v);
 if(d.ac){if(vista.startsWith('entrada')&&!/mono|tono/.test(d.ac))document.activeElement?.blur();if(b._oc)return;b._oc=1;try{await AC[d.ac](d)}finally{b._oc=0}}
});
document.addEventListener('submit',async ev=>{
 ev.preventDefault();const f=ev.target,k=f.dataset.f,b=f.querySelector('button:not([type=button])');if(b.disabled)return;const val=i=>f.querySelector('#'+i)?.value;b.disabled=true;
 try{
  if(k!=='agrega')document.activeElement?.blur();
  if(k==='cod'&&await busca(val('cod'))){paso='';msg='';pinta()}
  if(k==='part')await entra(val('nom'));
  if(k==='org')await dirige(val('cod'),val('cla'));
  if(k==='agrega'){const i=$('agr'),n=junta(i.value);if(!n)return i.focus();if(Q.gente(S).some(x=>igual(x.n)===igual(n)))return aviso('Ya hay alguien con ese nombre',1);if(await doit({['gente/_'+codigo(8)]:{n,a:otroMono(),t:TS}},n+' ya está en la sala')){i.value='';i.blur();$('hoja')._h=null;pinta()}}
 }catch(e){console.warn(e);falla('No se pudo. Revisa tu internet e intenta otra vez.')}finally{b.disabled=false}
});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='nom')bNom=t.value;if(t.id==='cod')bCod=t.value;if(t.id==='cla'){t.value=t.value.replace(/\D/g,'');bCla=t.value}});
/* Mientras hay un dedo en la pantalla no se repinta, para no perder el toque */
addEventListener('pointerdown',()=>tick=Date.now(),true);for(const e of['pointerup','pointercancel'])addEventListener(e,()=>setTimeout(()=>{tick=0;if(pend)pinta()},60),true);
addEventListener('keydown',e=>{const f=document.activeElement?.dataset?.fi;if(f&&(e.key==='Enter'||e.key===' ')){e.preventDefault();return abreF(f)}if(e.key==='Escape'&&hojaK)return hoja('');const t=$('ju-t');if(!t?.querySelector('.tecl')||/INPUT|SELECT/.test(document.activeElement?.tagName))return;const k=/^\d$/.test(e.key)?e.key:e.key==='Backspace'?'x':e.key==='Enter'?'ok':'';if(k){e.preventDefault();t.querySelector(`[data-k="${k}"]`)?.click()}});
/* La liga trae el código y, si es la de quien dirige, también la clave: #ABCD.1234 */
const deLiga=()=>{const h=location.hash.slice(1);return{j:limpia(h),c:(h.match(/\.(\d{4})$/)||[])[1]||''}};
addEventListener('hashchange',async()=>{const{j,c}=deLiga();if(!db||j.length!==4||j===J&&!c)return;rol='';if(j!==J)await pon(j);if(c)await dirige(j,c);pinta()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&db)pinta()});
try{let wl;document.addEventListener('click',async()=>{if(!wl||wl.released)try{wl=await navigator.wakeLock?.request('screen')}catch(e){}})}catch(e){}
/* Versión nueva: el celular se cambia solo cuando está quieto, nunca a media partida ni mientras se escribe */
let quieto=Date.now();for(const e of['pointerdown','keydown'])addEventListener(e,()=>quieto=Date.now(),true);
const libre=()=>!document.hidden&&!hojaK&&!ocup&&!/INPUT|SELECT/.test(document.activeElement?.tagName)&&Date.now()-quieto>15000&&!(S&&Q.j(S).e);
setInterval(async()=>{if(!libre())return;try{const v=(await(await fetch('version.txt?n='+Date.now(),{cache:'no-store'})).text()).trim(),[p,h]=(SS.get('int')||'').split('|');if(!/^\d+$/.test(v)||!VER||v===VER||p===v&&Date.now()-h<18e4||!libre())return;SS.set('int',v+'|'+Date.now());location.reload()}catch(e){}},30000);

(async()=>{
 const aqui=/[?&]dirige/.test(location.search);V.carga();
 for(;;){try{db=await abreBase(window.PRECIO);break}catch(e){console.warn(e);set(app,`<div class="ini">${LOGO}<p class="mal">No hay conexión. Intentando otra vez…</p></div>`);vista='';await new Promise(r=>setTimeout(r,3000))}}
 /* La liga del código manda; si no trae, se regresa al último juego de este celular mientras siga vivo */
 const{j:h,c}=deLiga(),j=h.length===4?h:LS.get('j','');
 if(j){let x=await pon(j);const r=SS.get('rol')||(h===LS.get('ult')||!h?LS.get('rol'):'');if(!x&&!h)await pon('');
  /* Dirigir desde la misma computadora de la tele: comparten la clave del aparato */
  else if(x&&aqui&&x.org===yo()){if(!Q.cfg(x).aqui){await doit({'cfg/s':JSON.stringify({r:Q.cfg(x).r,aqui:1})})}va('org')}
  else if(x&&c){paso='org';bCla=c;pinta();await dirige(j,c)}
  else if(x&&r&&(r==='org'?soyOrg():yoG()))rol=r==='org'?'org':'part'}
 pinta();
 let sin=0,refresca=0;setInterval(()=>{revisa();if(vista==='juego'&&!(tick&&Date.now()-tick<1500))partida()},200);
 setInterval(()=>{sin=db.online()?0:sin+1;$('red').hidden=sin<5;if(J&&S)LS.set('ult',J);if(J&&soyOrg()&&now()-(S.t||0)>36e5&&now()-refresca>6e4){refresca=now();db.update(J,{t:TS}).catch(()=>{})}},1000);
})();
}
