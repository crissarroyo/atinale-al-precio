/* El celular: entrada, organizador, presentador y participante */
{
const VER=window.VERF=(document.currentScript.src.match(/v=(\d+)/)||[])[1];
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const set=(e,h)=>{if(e&&e._h!==h){e._h=h;e.innerHTML=h}},cl=(e,c)=>{if(e&&e.className!==c)e.className=c};
/* No repinta un bloque mientras alguien escribe en él */
const setF=(e,h)=>{const a=document.activeElement;if(e&&!(a&&/INPUT|SELECT/.test(a.tagName)&&e.contains(a)))set(e,h)};
const junta=s=>String(s||'').replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,LARGO).trim(),igual=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
/* S: el juego en vivo (undefined mientras llega, null si no existe o ya terminó) */
let db=null,S,J='',rol='',tab='juego',paso='',hojaK='',conf='',confT=0,ocup=false,eli='',msg='',bNom=null,bCod='',rolAntes='',por='',sigJ='',autoX=0,autoT=0,tick=0,pend=false,antes={};
let mono=LS.get('mono',azar(100)),tec={x:0,p:'',n:'',ed:false},sig='';
const app=$('app'),now=()=>db.now(),yo=()=>db?.uid(),soyOrg=()=>!!S?.org&&S.org===yo(),yoG=()=>S?.gente?.[yo()],ROL={org:'Organizador',pres:'Presentador',part:'Participante'};
let avT=0;const aviso=(t,mal)=>{const a=$('aviso');a.textContent=t;a.className='on'+(mal?' mal':'');clearTimeout(avT);avT=setTimeout(()=>a.className=mal?'mal':'',3200)};
const vibra=p=>{try{navigator.vibrate?.(p)}catch(e){}};
const doit=async(u,ok)=>{try{await db.update(J,u);if(ok)aviso(ok);return true}catch(e){console.warn(e);aviso('No se pudo guardar. Intenta otra vez.',1);return false}};
const pide2=k=>{if(conf===k){conf='';return true}conf=k;clearTimeout(confT);confT=setTimeout(()=>{if(conf===k){conf='';pinta()}},4500);pinta();return false};
/* Los precios solo se bajan en el aparato de quien dirige */
let pide=null;const precios=()=>window.PRODUCTOS||void(pide??=new Promise((a,b)=>{const s=document.createElement('script');s.src='productos.js?v='+VER;s.onload=a;s.onerror=b;document.head.append(s)}).then(()=>pinta(),()=>{pide=null}));

/* ---- Entrar a un juego ---- */
const pon=j=>{J=j;S=undefined;antes={};rolAntes='';history.replaceState(null,'',location.pathname+(j?'#'+j:''));LS.set('j',j||null);if(!j){db.sigue('');return Promise.resolve(null)}return new Promise(r=>db.sigue(j,x=>{S=x;r(x);llega();revisa();pinta()}))};
const va=r=>{rol=r;SS.set('rol',r||null);LS.set('rol',r||null);conf='';msg='';eli='';paso='';if(r==='org'&&!Q.gente(S).length)tab='gente';else tab='juego';scrollTo(0,0);pinta()};
const sale=(m='')=>{rol='';SS.set('rol',null);LS.set('rol',null);paso='';conf='';hoja('');msg=m;pinta()};
const falla=t=>{msg=t;pinta();return false};
async function entra(nombre,cod,quiere){
 const n=junta(nombre);if(!n)return falla('Escribe tu nombre.');
 if(!J||S===null){const c=limpia(cod);if(c.length!==4)return falla('Escribe las 4 letras del código. Sale en la tele.');if(!await pon(c)){await pon('');return falla('No hay un juego con ese código.')}}
 const ya=yoG();if(!ya&&S.cfg?.cer)return falla('La entrada está cerrada. Pídele al organizador que la abra.');
 if(Q.gente(S).some(x=>x.p!==yo()&&igual(x.n)===igual(n)))return falla(`Ya hay alguien que se llama ${n}. Agrega tu apellido o tu apodo.`);
 const g='gente/'+yo(),u=ya?{[g+'/n']:n,[g+'/a']:mono}:{[g]:{n,a:mono,u:yo(),t:TS}};if(quiere==='pres'&&S.pres!==yo())if(soyOrg())u.pres=yo();else if(ya)u[g+'/r']='pres';else u[g].r='pres';
 if(quiere!=='pres'&&ya?.r)u[g+'/r']=null;
 LS.set('nom',n);bNom=null;bCod='';if(await doit(u))va(quiere==='pres'?'pres':'part')}
async function organiza(cod){
 if(cod!==undefined){const c=limpia(cod);if(c.length!==4)return falla('El código son 4 letras.');if(!await pon(c)){await pon('');return falla('No hay un juego con ese código.')}}
 if(J&&S){if(soyOrg())return va('org');if(!S.org){try{await db.update(J,{org:yo()});return va('org')}catch(e){return falla('No se pudo. Quizá alguien más ya entró como organizador.')}}
  paso='otro';msg='';return pinta()}
 paso='org';msg='';pinta()}
async function hazJuego(){if(await pon(await juegoNuevo(db,{org:yo()})))va('org')}
/* Avisos cuando algo cambia para mí */
function llega(){
 const a=antes,b={org:soyOrg(),pres:S?S.pres===yo():false,dentro:!!yoG(),piden:Q.piden(S).map(x=>x.p).join()};antes=b;if(!S){if(rol){rolAntes=rol;rol='';SS.set('rol',null);LS.set('rol',null);paso='';msg='';if(hojaK)hoja('')}return}if(!rol&&rolAntes&&(rolAntes==='org'?soyOrg():yoG())){const r=rolAntes;rolAntes='';va(r)}if(a.org===undefined)return;
 if(rol==='pres'&&b.pres&&!a.pres){aviso('¡Ya presentas tú!');vibra([120,60,200]);tab='juego'}
 if(a.pres&&!b.pres&&rol==='pres')aviso('El organizador tomó el control');
 if(rol==='org'&&a.org&&!b.org)sale('Ahora organiza alguien más.');
 if(rol&&rol!=='org'&&a.dentro&&!b.dentro&&!soyOrg())sale('Te quitaron de la lista. Si quieres jugar, vuelve a entrar.');
 if(rol==='org'&&b.piden.length>a.piden.length)vibra([80,50,80])}

/* ---- Pantallas ---- */
const cual=()=>!db||J&&S===undefined?'carga':!rol||!S||rol==='org'&&!soyOrg()||rol!=='org'&&!yoG()?'entrada':rol==='org'?tab:S.pres===yo()&&tab==='gente'?'gente':'juego';
const mando=()=>{const P=Q.pres(S);return P?P===yo():soyOrg()};
let vista='';
function pinta(){
 if(tick&&Date.now()-tick<1500){pend=true;return}pend=false;
 const w=cual(),otra=w!==vista;if(otra){vista=w;app._h=null;app.innerHTML='';conf='';scrollTo(0,0)}
 V[w]();const nav=w!=='carga'&&w!=='entrada'&&(rol==='org'||S.pres===yo()&&rol==='pres'),n=$('nav');n.hidden=!nav;document.body.classList.toggle('nav',nav);
 if(nav){const g=Q.gente(S).length;set(n,[['juego','Juego'],['gente','Gente'+(g?' ('+g+')':'')]].concat(rol==='org'?[['ajustes','Ajustes']]:[]).map(([k,t])=>`<button data-tab="${k}" aria-current="${w===k}">${t}</button>`).join(''))}
 if(hojaK)hoja(hojaK)}
const LOGO='<h1 class="logo"><i class="dia"></i><span>Atínale<small>al precio</small></span></h1>';
const cab=()=>`<header class="cab"><button class="rol" data-hoja="rol" aria-label="Cambiar cómo entraste">${ROL[rol]}</button><h1>Atínale al precio</h1><button class="ay" data-hoja="ay" aria-label="Ayuda">?</button></header>`;
const pideHTML=()=>rol!=='org'?'':Q.piden(S).slice(0,1).map(x=>`<div class="pide"><p><b>${esc(x.n)}</b> quiere presentar</p><div class="dos2"><button data-ac="acepta" data-p="${x.p}">Aceptar</button><button class="sec" data-ac="niega" data-p="${x.p}">Ahora no</button></div></div>`).join('');
const escoge=()=>`<div class="escoge"><button type="button" data-ac="mono" data-d="-1" aria-label="Monito anterior">‹</button>${monito(mono,'gd')}<button type="button" data-ac="mono" data-d="1" aria-label="Monito siguiente">›</button></div><div class="tonos" role="group" aria-label="Color">${TONO.map((c,i)=>`<button type="button" data-ac="tono" data-c="${i}" style="--c:${c}" aria-label="Color ${i+1}" aria-pressed="${(mono/10|0)===i}"></button>`).join('')}</div>`;
const TONO=['#e8175d','#ffb515','#0fb9b4','#7a45f0','#ff6b1a','#2f7bff','#5cc42e','#ff7ac2','#f4ead2','#8fd6f7'];
const V={
 carga(){set(app,`<div class="ini">${LOGO}<p class="cen tip">Conectando…</p></div>`)},
 entrada(){
  const error=`<p class="mal" role="alert">${esc(msg)}</p>`,nom=esc(bNom??(yoG()?.n||LS.get('nom',''))),vivo=!!(J&&S),caja=`<input id="cod" class="cod4" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD" value="${esc(bCod)}">`,campo=vivo?'':`<label for="cod">Código del juego</label>${caja}`,cualJ=vivo?`<p class="cen tip">Juego <b>${J}</b> <button class="lig" data-ac="otroj">Usar otro código</button></p>`:'',fin=J&&S===null&&!msg?'<p class="mal">Ese juego ya terminó. Escribe el código del nuevo.</p>':'';
  if(paso==='org')return setF(app,`<div class="ini">${LOGO}<form data-f="org"><label for="cod">¿Ya prendiste la tele? Escribe su código</label>${caja}<button class="xl">Organizar ese juego</button></form>${error}<p class="o">o</p><button class="sec" data-ac="nuevo">Hacer un juego nuevo</button><button class="lig" data-ac="atras">Regresar</button></div>`);
  if(paso==='otro')return set(app,`<div class="ini">${LOGO}<p class="cen dice">Este juego ya tiene organizador.</p>${error}<button data-ac="atras">Entrar de otra forma</button><button class="sec" data-ac="nuevo">Hacer otro juego</button></div>`);
  if(paso==='pres')return setF(app,`<div class="ini">${LOGO}<form data-f="pres"><label for="nom">¿Quién va a presentar?</label><input id="nom" maxlength="${LARGO}" autocomplete="off" placeholder="Tu nombre" value="${nom}">${campo}<button class="xl">Entrar como presentador</button></form>${error}<button class="lig" data-ac="atras">Regresar</button></div>`);
  const sigo=vivo?[soyOrg()&&'org',S.pres===yo()&&'pres'].filter(Boolean).map(r=>`<button class="sec" data-ac="sigue" data-r="${r}">Seguir como ${ROL[r].toLowerCase()}</button>`).join(''):'';
  setF(app,`<div class="ini">${LOGO}${sigo}<form data-f="part">${escoge()}<label for="nom">¿Cómo te llamas?</label><input id="nom" maxlength="${LARGO}" autocomplete="off" placeholder="Tu nombre" value="${nom}">${campo}<button class="xl">Entrar a jugar</button></form>${msg?error:fin}<p class="o">o entra como</p><div class="dos2"><button class="sec" data-ac="pres">Presentador</button><button class="sec" data-ac="org">Organizador</button></div>${cualJ}</div>`)},
 juego(){partida()},
 gente(){
  if(!$('ge'))app.innerHTML=`${cab()}<div id="ge-p"></div><div id="ge"><section class="caja" id="ge-i"></section><section class="caja"><form data-f="agrega"><label for="agr">Agregar a alguien sin celular</label><div class="fila"><input id="agr" maxlength="${LARGO}" autocomplete="off" placeholder="Nombre"><button>Agregar</button></div></form><p class="tip">Cuando le toque un atril, tú escribes el precio que diga.</p></section><section class="caja" id="ge-q" hidden></section><section class="caja" id="ge-l"></section></div>`;
  set($('ge-p'),pideHTML());set($('ge-i'),`<h2>Que entren a jugar</h2><div class="inv">${svgQR(trazoQR(LIGA(J)),'Código para entrar al juego')}<div><p>Código</p><b class="cd">${J}</b><button class="sec" data-ac="comparte">Compartir la liga</button></div></div>`);
  const G=Q.gente(S),v=Q.j(S),P=Q.pres(S),con=G.filter(x=>x.u),en=Q.en(v);$('ge-q').hidden=rol!=='org';
  if(rol==='org')setF($('ge-q'),`<h2>¿Quién presenta?</h2><select data-s="pres" aria-label="Quién presenta"><option value=""${P?'':' selected'}>Yo, el organizador</option>${con.map(x=>`<option value="${x.p}"${P===x.p?' selected':''}>${esc(x.n)}</option>`).join('')}</select><p class="tip">Solo puede presentar alguien que ya entró con su celular.</p>`);
  set($('ge-l'),`<h2>En el juego <small>${G.length||''}</small></h2>${G.length?`<ul class="lis">${G.map(x=>{const at=v.a.indexOf(x.p),d=[x.p===P&&'presenta',!x.u&&'sin celular',v.e&&v.e!=='fin'&&at>=0&&'atril '+(at+1),v.fu.some(f=>f.p===x.p)&&'pasó al foro'].filter(Boolean).join(' · '),pu=(rol==='org'||!x.u)&&!(v.e&&v.e!=='sube'&&en.includes(x.p));return`<li>${monito(x.a)}<span>${esc(x.n)}${d?`<small>${d}</small>`:''}</span>${pu?`<button class="sec" data-ac="quita" data-p="${x.p}">${conf==='quita-'+x.p?'¿Seguro?':'Quitar'}</button>`:''}</li>`}).join('')}</ul>`:'<p class="tip">Todavía no entra nadie.</p>'}${rol==='org'?`<button class="sec" data-ac="cierra">${S.cfg?.cer?'Abrir la entrada':'Cerrar la entrada'}</button>`:''}`)},
 ajustes(){
  const c=Q.cfg(S),liga=new URL('tele.html',location.href.split('#')[0]).href.split('?')[0];
  if(!$('aj'))app.innerHTML=`${cab()}<div id="aj-p"></div><div id="aj"><section class="caja" id="aj-r"></section><section class="caja" id="aj-t"></section><section class="caja" id="aj-f"></section></div>`;
  set($('aj-p'),pideHTML());set($('aj-r'),`<h2>Tamaño de la partida</h2><div class="esc dos">${[[3,'Corta','3 juegos'],[6,'Completa','6 juegos']].map(([n,t,x])=>`<button class="${c.r===n?'on':''}" data-ac="rondas" data-n="${n}">${t}<small>${x}</small></button>`).join('')}</div><p class="tip">Cada 3 juegos hay ruleta, y al final el Gran Paquete.</p>`);
  set($('aj-t'),`<h2>Pantalla de la tele</h2><p class="tip">En una computadora conectada a la tele abre <b>${liga.replace(/^https?:\/\//,'')}</b> y escribe el código <b>${J}</b>.</p><button class="sec" data-ac="ctele">Copiar la liga de la tele</button>`);
  set($('aj-f'),`<h2>Terminar</h2><button class="sec" data-ac="cero">${conf==='cero'?'¿Seguro? Todos regresan al lobby':'Cancelar la partida y regresar al lobby'}</button><button class="sec" data-ac="todos">${conf==='todos'?'¿Seguro? Salen todos':'Sacar a todos del juego'}</button><button class="roj" data-ac="borra">${conf==='borra'?'¿Seguro? No se puede deshacer':'Terminar y borrar este juego'}</button>`)},
};

/* ---- La partida ---- */
let vfue='',prT=0;
const lisN=o=>Object.keys(o).length;
/* El siguiente producto lo escoge la suerte entre los que no han salido; quien dirige puede cambiarlo */
const libres=v=>G.atril(window.PRODUCTOS||[],v.u);
/* Para los atriles salen cosas de la casa; los premios grandes se guardan para el foro */
const elSig=v=>{const L=libres(v);if(!L.length)return null;let p=L.find(q=>q.id===sig);if(!p){p=L[azar(L.length)];sig=p.id}return p};
/* El juego que sigue en el foro: también al azar, sin repetir */
/* Al azar, pero el del auto seguro sale en las primeras tres rondas */
const elJuego=v=>{const q=G.quedan(v);if(!q.includes(sigJ)||elJuego.r!==v.r)sigJ=v.r===3&&q.includes('golf')?'golf':q[azar(q.length)];elJuego.r=v.r;return sigJ};
const vePantalla=n=>'$'+(n?Number(n).toLocaleString('en-US'):'');
/* Teclado para escribir un precio. p: de quién es */
const teclado=(v,p,mia)=>{const n=tec.n;return`<div class="tag"><small>${mia?'Tu precio':'Precio de '+esc(Q.nom(S,v,p))}</small><b class="${n?'':'va'}">${n?vePantalla(n):'$0'}</b></div><div class="tecl" role="group" aria-label="Teclado">${[1,2,3,4,5,6,7,8,9,'x',0,'ok'].map(k=>k==='x'?'<button class="bo" data-k="x" aria-label="Borrar">⌫</button>':k==='ok'?`<button class="ok" data-k="ok" ${!+n||ocup?'disabled':''}>Enviar</button>`:`<button data-k="${k}">${k}</button>`).join('')}</div>`};
const producto=(p,ex='')=>`<div class="prod"><img src="${p.foto}?v=${VER}" alt=""><div><b>${esc(p.nombre)}</b><span>${esc(p.det)}</span>${ex}</div></div>`;
function partida(){
 const v=Q.j(S),J0=rol==='org',A=mando()&&rol!=='part',e=v.e,x=v.x,P=Q.pres(S),d=v.t?Math.max(0,(now()-v.t)/1000):99,Y=yo(),en=Q.en(v),mio=en.includes(Y),N=p=>esc(Q.nom(S,v,p)),R=e==='prod'?Q.resp(S,v):{},c0=Q.cfg(S);
 if(!$('ju'))app.innerHTML=`${cab()}<div id="ju-p"></div><div id="ju"><div id="ju-r"></div><div id="ju-x"></div><div id="ju-t"></div><div id="ju-a" class="acc"></div><div id="ju-o"></div></div>`;
 set($('ju-p'),pideHTML());
 const tar=e==='sube'&&v.i!=null?(v.az?TMP.sorteo:TMP.llama):0,ini=v.vu>1?TMP.otra:TMP.abre,gira=e==='sube'&&v.az&&d<TMP.sorteo-.3&&v.lis;
 /* Lo que falta para que se termine de enseñar el paso */
 const es=Math.max(0,e==='sube'?tar+(tar?TMP.sube:0)-d:e==='prod'?ini-d:e==='ofre'?Q.finofre(v)-d:e==='pasados'?TMP.pasados+1-d:e==='gana'?TMP.gana-d:0);
 const B=(k,tx,c='',no)=>{const id=k+'~'+x;return`<button class="${c}" data-v="${id}" ${no||ocup?'disabled':''}>${conf===id?'¿Seguro? Toca otra vez':tx}</button>`};
 /* Los cuatro atriles en chiquito */
 const casa=(p,i)=>{if(!p)return`<li class="vac"><i class="num">${i+1}</i><span>Libre</span></li>`;const o=v.o?.[p],espera=e==='sube'&&v.i===i&&d<tar;if(espera)return`<li class="vac"><i class="num">${i+1}</i><span>${v.az?'¿Quién?':'Subiendo'}</span></li>`;
   let t='',c='';if(e==='prod'){t=R[p]?'¡Listo!':d<ini?'':'pensando';c=R[p]?'li':''}else if(['ofre','pasados','gana'].includes(e)){const ve=e!=='ofre'||d>=Q.sale(v,p);if(!o)t='sin precio';else if(!ve){t='¡Listo!';c='li'}else{const pa=e==='pasados'&&d>TMP.pasados||e==='gana'&&d>TMP.vuelve&&o[0]>v.pr.precio;t=pesos(o[0]);c=pa?'pa':e==='gana'&&d>TMP.gana-1&&p===v.w?'ga':'pr'}}
   return`<li class="${c} ${p===Y?'yo':''}">${monito(Q.mono(S,v,p))}<span>${N(p)}</span>${t?`<b>${t}</b>`:''}</li>`},fila=()=>`<ul class="atr">${[0,1,2,3].map(i=>casa(v.a[i],i)).join('')}</ul>`;
 set($('ju-r'),['sube','prod','ofre','pasados','gana'].includes(e)?`<p class="ron">Ronda ${v.r} de ${Math.max(v.r,c0.r)}</p>${fila()}`:'');
 let c='',t='',a='',o='';
 const pasaron=Mesa.premios(v,N,p=>monito(Q.mono(S,v,p))),luego=G.luego(v,c0.r),entre=Q.entre(v);
 const reel=()=>{const r=Q.reel(v.lis,v.a[v.i],d);return`<p class="turno"><small>¿Quién sube?</small><b>${N(r.p)}</b></p>`},dicho=()=>{const p=v.a[v.i];return d<tar?`<p class="turno"><small>Sube al atril</small><b>${N(p)}</b></p>`:p===Y&&!A?`<p class="turno ya"><small>¡Te toca!</small><b>Pasa al atril ${v.i+1}</b></p>`:`<p class="dice"><b>${N(p)}</b> sube al atril ${v.i+1}</p>`};
 const tecla=(p,mia,y)=>{const k=x+'|'+p;if(tec.k!==k)tec={k,n:'',ed:false,p};return y!==undefined&&!tec.ed?`<div class="tag ya"><small>${mia?'Mandaste':N(p)+' dijo'}</small><b>${pesos(y)}</b></div><button class="sec" data-ac="edita">Cambiar el precio</button>`:teclado(v,p,mia)};
 const escribe=(p,mia)=>{const k=x+'|'+p,y=R[p];if(tec.k!==k)tec={o:tec.o,k,n:'',ed:false,p};return y&&!tec.ed?`<div class="tag ya"><small>${mia?'Mandaste':N(p)+' dijo'}</small><b>${pesos(y[0])}</b></div><button class="sec" data-ac="edita">Cambiar el precio</button>`:`${v.tope?`<p class="dice">Tiene que ser <b>menos de ${pesos(v.tope)}</b></p>`:''}${teclado(v,p,mia)}`};
 const cierre=()=>{const w=N(v.w),yop=v.w===Y,q=v.o[v.w][0],pr=v.pr.precio;return d<TMP.gira+.9?`<p class="dice">El precio es…</p>`:`<div class="tag pre"><small>${esc(v.pr.tienda)}, ${fecha(v.pr.mes)}</small><b>${pesos(pr)}</b></div>${d<TMP.gana-1?'':`<p class="turno ya"><small>${q===pr?'¡Precio exacto!':yop?`Dijiste ${pesos(q)}`:`Dijo ${pesos(q)}`}</small><b>${yop?'¡Pasas al foro!':w+' pasa al foro'}</b></p>`}`};
 if(A){
  const prods=precios(),juego_=mio&&P!==Y,F=Q.faltan(S,v),lib=Q.libre(v),n=entre?en.filter(p=>p!==v.w).length:en.length;
  /* Escoger a quien sube: uno por uno */
  const sube=(tit)=>{if(eli&&!F.some(q=>q.p===eli))eli='';const X=F;if(!X.length)return'';c+=`<p class="dice">${tit}</p><div class="quienes">${X.map(q=>`<button class="${eli===q.p?'on':''}" data-eli="${q.p}" aria-pressed="${eli===q.p}">${monito(q.a)}<span>${esc(q.n)}</span></button>`).join('')}</div>`;
   return eli?B('sube.'+eli,'Que suba '+N(eli),'xl')+(X.length>1?'<button class="lig" data-eli="">Mejor sortear</button>':''):X.length>1?B('sortea',`Sortear quién sube al atril ${lib+1}`,'xl')+'<p class="tip">O toca el nombre de quien quieras subir.</p>':B('sube.'+X[0].p,'Que suba '+esc(X[0].n),'xl')};
  const abre=()=>{if(!prods)return'<p class="tip">Cargando los productos…</p>';const p=elSig(v);if(!p)return'';c+=`<section class="caja sigp"><h2>Sigue este producto</h2>${producto(p,juego_?'':`<small>Solo tú lo ves: cuesta <b>${pesos(p.precio)}</b></small>`)}<button class="sec" data-ac="otrop">Cambiar de producto</button></section>`;return B('prod','Abrir el telón','xl')};
  if(!e||e==='fin'){
   if(e==='fin')c='<p class="dice">Se terminó la partida</p>';
   if(!F.length)c+='<p class="dice">Todavía no entra nadie</p><p class="tip">Que escaneen el código de la tele, o agrégalos tú con su nombre.</p>',a='<button class="xl" data-tab="gente">Invitar o agregar gente</button>';
   else{a=sube(e==='fin'?'¿Quién empieza otra partida?':'¿Quién sube primero?');o=`<p class="tip cen">Suben de uno en uno hasta llenar los 4 atriles. Los demás esperan en el lobby.</p>`}
   if(e==='fin')a+=B('cero','Regresar todos al lobby','sec')}
  if(e==='sube'){
   if(es>0)c=gira?reel():v.i!=null?dicho():'';
   else if(lib>=0&&F.length){a=sube(n?`¿Quién sigue? ${ATRILES-n>1?'Faltan':'Falta'} ${ATRILES-n}`:'¿Quién sube?');if(n>=2)a+=B('prod',`Abrir el telón con ${n}`,'sec',!prods)}
   else{if(lib>=0)c='<p class="tip cen">Ya no hay más gente en el lobby.</p>';a=n>1||!F.length&&n?abre():''}
   if(es<=0&&n)o+=`<div class="bajar"><p class="tip">¿Alguien ya no juega? Bájalo de su atril:</p>${v.a.map((p,i)=>p?B('baja.'+i,N(p),'lig'):'').join('')}</div>`}
  if(e==='prod'){const m=en.length,k=lisN(R),sin=en.filter(p=>(soyOrg()||!S.gente?.[p]?.u)&&p!==Y);
   if(tec.o&&!en.includes(tec.o))tec.o='';
   if(d<ini)c=producto(v.p)+'<p class="tip cen">Abriendo el telón…</p>';
   else if(tec.o){t=escribe(tec.o,false)+'<button class="lig" data-otro="">Regresar</button>'}
   else{c=producto(v.p);if(juego_)t=escribe(Y,true);
    if(sin.length)o=`<section class="caja"><h2>Escribir por alguien</h2><p class="tip">Toca su nombre y pon el precio que te diga.</p><div class="quienes">${sin.map(p=>`<button data-otro="${p}">${monito(Q.mono(S,v,p))}<span>${N(p)}</span>${R[p]?'<small>listo</small>':''}</button>`).join('')}</div></section>`;
    a=B(k<m?'ofrea':'ofre',k<m?`Cerrar, aunque ${m-k===1?'falta 1':'faltan '+(m-k)}`:'Cerrar y enseñar los precios',k<m?'sec':'xl',!k);if(k<m)a=`<p class="dice">${k} de ${m} ya mandaron su precio</p>`+a;
    o+=B('salta','Cambiar de producto','lig')}}
  if(e==='ofre'){c=producto(v.p)+(es>0?'<p class="dice">Enseñando lo que dijeron…</p>':'<p class="dice">¿Quién le atinó?</p>');a=prods?B('ver','Revelar el precio','xl',es>0):'<p class="tip">Cargando los productos…</p>'}
  if(e==='pasados'){c=producto(v.p)+(es>0?'<p class="dice">A ver…</p>':`<p class="dice">¡Todos se pasaron! Cuesta <b>menos de ${pesos(v.min)}</b></p>`);a=B('otra','Que escriban otra vez','xl',es>0)}
  if(e==='gana'){c=cierre();if(es<=0){if(!prods)a='<p class="tip">Cargando los juegos…</p>';else{const k=elJuego(v);c+=`<section class="caja sigp"><h2>Le toca jugar</h2><p class="dice"><b>${JN[k]}</b></p><p class="tip">${JR[k]}</p><button class="sec" data-ac="otroj2">Cambiar de juego</button></section>`;a=B('mesa','Vamos a jugar','xl')}o=B('fin','Terminar aquí la partida','lig')}if(es<=0)o+=pasaron}
  if(v.m){const r=Mesa.pinta({S,v,A,Y,P:prods,now:now(),d,por,N,B,org:soyOrg(),teclado:(p,mia,y)=>tecla(p,mia,y)});c=r.c;t=r.t;a=r.a;o=r.o;
   if(luego==='rul')a=B('rul','Vamos a la ruleta','xl');if(luego==='paq')a=prods?B('paq','Vamos al Gran Paquete','xl'):'';if(luego==='fin')a=B('fin','Terminar la partida','xl');
   if(luego==='ronda'){a=lib>=0&&F.length?sube(`¿Quién toma el lugar de ${N(v.w)}?`):abre()}
   if(entre||luego){if(luego!=='fin')o+=B('fin','Terminar aquí la partida','lig');o+=pasaron}}
  if(e==='fin')o+=pasaron;
 }else{
  const n=esc(yoG()?.n||'');
  if(!e||e==='fin'){
   if(rol==='pres')c=`<p class="dice">${yoG()?.r==='pres'?S.org?'Pídele al organizador que te acepte en su celular':'Falta que entre el organizador':P?`Ahorita presenta ${N(P)}`:'El organizador tiene el control'}</p>`;
   else if(rol==='org')c=`<p class="dice"><b>${N(P)}</b> está presentando</p><p class="tip cen">Aquí vas a ver cómo va la partida.</p>`;
   else if(e==='fin')c=`<p class="dice">${v.gp===Y?'¡Ganaste el Gran Paquete!':'Se terminó la partida'}</p>${v.tot[Y]?`<p class="turno ya"><small>Te llevas</small><b>${pesos(v.tot[Y])}</b></p>`:''}${monito(yoG().a,'gd salta')}`;
   else c=`${monito(yoG().a,'gd salta')}<p class="dice">¡Listo, <b>${n}</b>! Ya estás en el lobby.</p><p class="tip cen">Van a subir de uno en uno a los 4 atriles. Si te toca, aquí escribes tu precio. No cierres esta página.</p>`;
   if(rol==='part'&&!e)o='<button class="lig" data-hoja="mono">Cambiar mi monito</button>'}
  if(e==='sube'){c=gira?reel():v.i!=null&&d<tar+4?dicho():mio?`<p class="dice">Estás en el <b>atril ${v.a.indexOf(Y)+1}</b></p><p class="tip cen">En cuanto se abra el telón, aquí escribes tu precio.</p>`:`<p class="dice">${en.length<ATRILES?`${ATRILES-en.length>1?'Faltan':'Falta'} ${ATRILES-en.length} por subir`:'Ya están los cuatro'}</p><p class="tip cen">Tú sigues en el lobby. Puede que te toque en la siguiente ronda.</p>`}
  if(e==='prod'){c=producto(v.p);if(d<ini)c+='<p class="tip cen">Se está abriendo el telón…</p>';else if(mio){t=escribe(Y,true);if(!R[Y])c+=''}else c+=`<p class="dice">${lisN(R)} de ${en.length} ya mandaron su precio</p><p class="tip cen">¿Tú cuánto dirías?</p>`}
  if(e==='ofre')c=producto(v.p)+'<p class="dice">¿Quién le atinó?</p>';
  if(e==='pasados')c=producto(v.p)+(d<TMP.pasados?'<p class="dice">A ver…</p>':`<p class="dice">¡Todos se pasaron! Cuesta <b>menos de ${pesos(v.min)}</b></p>${mio?'<p class="tip cen">Vas a escribir otra vez.</p>':''}`);
  if(e==='gana')c=cierre();
  if(v.m){const r=Mesa.pinta({S,v,A:false,Y:rol==='part'||rol==='pres'?Y:'',P:null,now:now(),d,N,B,teclado:(p,mia,y)=>tecla(p,mia,y)});c=r.c;t=r.t;a=r.a}
  if(e==='gana'&&d>TMP.gana||e==='fin'||entre||luego==='fin')o+=pasaron;
  const k=v.g+x;if(vfue!==k&&(mio&&(e==='prod'&&d>=ini&&d<ini+6||e==='sube'&&v.a[v.i]===Y&&d>=tar)||e==='gana'&&v.w===Y&&d>TMP.gana-1||v.m&&G.turno(v)===Y&&G.pide(v,d))){vfue=k;vibra([140,70,140])}
  if(rol==='pres'&&P!==Y&&yoG()?.r!=='pres')a='<button data-ac="pido">Pedir el control</button>'}
 if(!J0&&soyOrg()&&rol!=='org')o+='<button class="sec" data-ac="sigue" data-r="org">Regresar a organizador</button>';
 if(J0&&P&&P!==Y)a+=`<button class="sec" data-ac="retoma">${conf==='retoma'?'¿Seguro? Toca otra vez':'Tomar yo el control'}</button>`;
 set($('ju-x'),c);set($('ju-t'),t);set($('ju-a'),a);set($('ju-o'),o);cl($('ju'),(A?'dir ':'')+'e-'+(e||'nada')+(t?' tec':'')+(v.m?' mesa j-'+(v.e==='j'?v.m.k:v.e):''))}

/* ---- Hojas: ayuda, monito y cambiar de papel ---- */
const pasos=l=>`<ol class="pas">${l.map(x=>`<li><span>${x}</span></li>`).join('')}</ol>`;
const reglas=()=>`<h2>Cómo se juega</h2>${pasos(['Todos entran al lobby. De ahí suben de uno en uno, hasta llenar los 4 atriles.','Se abre el telón y sale un producto. Cada quien escribe en su celular cuánto cree que cuesta.','Pasa al foro quien se acerque más <b>sin pasarse</b>. Si dos dicen lo mismo, gana quien lo mandó primero.','Si los cuatro se pasan, escriben otra vez.','Quien pasó juega uno de los seis juegos del foro. Luego alguien más toma su atril.','Cada tres juegos hay ruleta. Quienes la ganan juegan al final por el Gran Paquete.'])}<p>Los precios son los normales de la tienda, no los de oferta.</p>`;
const AY={
 org:()=>`<h2>Tú organizas</h2>${pasos(['<b>Gente.</b> Que escaneen el código de la tele. A quien no traiga celular lo agregas tú.','<b>¿Quién presenta?</b> Si no escoges a nadie, diriges tú. También puedes aceptar a quien entre como presentador.','<b>Juego.</b> Desde ahí se dirige toda la partida.'])}${AY.dir()}${reglas()}`,
 pres:()=>S?.pres===yo()?AY.dir()+reglas():`<h2>Quieres presentar</h2><p>Al organizador le salió un aviso con tu nombre. En cuanto te acepte, aquí te salen los controles.</p>${reglas()}`,
 dir:()=>`<h2>Cómo se dirige</h2>${pasos(['<b>Llama uno por uno.</b> Sortea o toca un nombre. Repite hasta llenar los 4 atriles.','<b>Abre el telón.</b> Los cuatro escriben su precio. Pueden cambiarlo hasta que cierres.','<b>Enseña los precios</b> y luego revela cuánto cuesta.','<b>El juego del foro.</b> Le toca uno al azar y tú lo puedes cambiar. El botón grande siempre dice qué sigue.','<b>Ruleta y Gran Paquete.</b> Salen solos cuando tocan.'])}<p>Si alguien no trae celular, tú contestas por esa persona desde aquí.</p>`,
 part:reglas};
function hoja(k){
 const h=$('hoja');hojaK=k;if(!k){h.hidden=true;h._h=null;h.innerHTML='';return}h.hidden=false;
 const otros=['part','pres','org'].filter(r=>r!==rol&&!(r==='org'&&S?.org&&!soyOrg()));
 set(h,`<div role="dialog" aria-label="${k==='ay'?'Ayuda':k==='mono'?'Tu monito':'Cómo entraste'}">${k==='ay'?AY[rol]?.()||reglas():k==='mono'?`<h2>Tu monito</h2>${escoge()}<button data-ac="gmono">Guardar</button>`:`<h2>Estás como ${ROL[rol].toLowerCase()}</h2><p>Juego <b>${J}</b>${yoG()?.n?` · ${esc(yoG().n)}`:''}</p>${otros.map(r=>`<button class="sec" data-ac="cambia" data-r="${r}">Cambiar a ${ROL[r].toLowerCase()}</button>`).join('')}${yoG()&&rol!=='org'?`<button class="roj" data-ac="mevoy">${conf==='mevoy'?'¿Seguro? Toca otra vez':'Salirme del juego'}</button>`:''}`}<button class="${k==='mono'?'sec':''}" data-ac="cierrah">Cerrar</button></div>`)}

/* ---- Lo que hace cada botón ---- */
async function avanza(id){
 const[k,x]=id.split('~'),[a,z]=k.split('.'),v=Q.j(S);if(ocup||!mando()||+x!==v.x)return;
 if(['baja','salta','cero'].includes(a)&&!(a==='cero'&&v.e==='fin')&&!pide2(id))return;if(a==='ofrea'&&!pide2(id))return;
 let u=null;const el=()=>window.PRODUCTOS?.find(p=>p.id===v.p?.id);
 if(a==='sortea'){const F=Q.faltan(S,v);if(F.length)u=W(S,'sube',{p:F[azar(F.length)].p,az:1})}
 else if(a==='sube')u=W(S,'sube',{p:z});else if(a==='baja')u=W(S,'baja',{i:+z});else if(a==='prod'){const p=elSig(v);if(p)u=W(S,'prod',{p})}
 else if(a==='ver')u=W(S,'ver',{p:el()});else if(a==='mesa'){const P=window.PRODUCTOS;let m=null;for(const k of[elJuego(v),...G.revuelve(G.quedan(v)),...G.ORDEN])if(m=G.arma(k,v.w,P,v.u))break;if(m)u=W(S,'mesa',{m,usa:G.usa(m)})}
 else if(a==='rul')u=W(S,'rul',{m:G.armaRuleta(v)});else if(a==='paq'){const m=G.armaPaquete(v,window.PRODUCTOS);if(m)u=W(S,'paq',{m,usa:G.usa(m)})}else if(a==='m')u=W(S,'m',G.sigue(S,v,window.PRODUCTOS,now())||{});else u=W(S,a==='ofrea'?'ofre':a);
 if(!u)return;conf='';ocup=true;pinta();if(await doit(u)){eli='';tec={};if(a==='prod')sig='';if(a==='mesa')sigJ=''}ocup=false;vibra(30);pinta();scrollTo({top:0,behavior:'smooth'})}
/* Manda lo que contestó quien juega. Quien dirige lo revisa en su aparato y ahí avanza el juego */
let pica=0;
async function contesta(p,r){const v=Q.j(S);if(!p||r===undefined||G.turno(v)!==p||Date.now()-pica<250)return;pica=Date.now();vibra(40);await doit({['resp/'+p]:{x:v.x,v:r,t:TS}});revisa();pinta()}
async function revisa(){
 if(!db||!S||!window.PRODUCTOS||!mando()||rol==='part')return;const v=Q.j(S);if(!v.m||autoX===v.x&&Date.now()-autoT<2500)return;const u=G.auto(S,v,window.PRODUCTOS,now());if(!u)return;
 const w=W(S,'m',u);if(!w)return;autoX=v.x;autoT=Date.now();try{await db.update(J,w)}catch(e){console.warn(e)}}
async function manda(){const v=Q.j(S),p=tec.p,n=+tec.n;if(v.m){if(!n)return;tec.ed=false;tec.n='';return contesta(p,n)}if(v.e!=='prod'||!n||ocup)return;if(v.tope&&n>=v.tope)return aviso(`Tiene que ser menos de ${pesos(v.tope)}`,1);
 ocup=true;pinta();const ok=await doit({['resp/'+p]:{x:v.x,v:n,t:TS}});ocup=false;if(ok){tec.ed=false;tec.n='';if(tec.o)tec.o='';vibra(40)}pinta()}
const AC={
 mono(d){mono=(mono/10|0)*10+((mono%10)+ +d.d+10)%10;LS.set('mono',mono);guardaNom();pinta()},tono(d){mono=+d.c*10+mono%10;LS.set('mono',mono);guardaNom();pinta()},
 async gmono(){hoja('');if(yoG())await doit({['gente/'+yo()+'/a']:mono})},edita(){tec.ed=true;tec.n='';pinta()},
 otrop(){const v=Q.j(S),L=libres(v),i=L.findIndex(p=>p.id===sig);if(L.length)sig=L[(i+1)%L.length].id;pinta()},
 otroj2(){const q=G.quedan(Q.j(S));sigJ=q[(q.indexOf(sigJ)+1)%q.length];pinta()},
 rondas:d=>doit({'cfg/s':JSON.stringify({...JSON.parse(S.cfg?.s||'{}'),r:+d.n})}),
 async acepta(d){const p=d.p;if(await doit({pres:p,['gente/'+p+'/r']:null}))aviso('Ahora presenta '+esc(S.gente?.[p]?.n))},
 niega:d=>doit({['gente/'+d.p+'/r']:null}),
 async retoma(){if(pide2('retoma'))await doit({pres:null},'Ahora diriges tú')},
 pido:()=>doit({['gente/'+yo()+'/r']:'pres'},'Listo. Falta que te acepte el organizador'),
 pres(){paso='pres';msg='';pinta()},org:()=>organiza(),atras(){paso='';msg='';pinta()},
 async nuevo(){try{await hazJuego()}catch(e){console.warn(e);falla('No se pudo hacer el juego. Revisa tu internet.')}},
 sigue:d=>va(d.r),
 async otroj(){await pon('');paso='';msg='';pinta()},
 async quita(d){const p=d.p;if(!pide2('quita-'+p))return;await doit({['gente/'+p]:null,...(S.pres===p?{pres:null}:{})})},
 cierra:()=>doit({'cfg/cer':S.cfg?.cer?null:true},S.cfg?.cer?'Ya pueden entrar':'Ya nadie más puede entrar'),
 async comparte(){const url=LIGA(J);try{if(navigator.share)return await navigator.share({title:'Atínale al precio',text:'Entra a jugar «Atínale al precio». Escribe tu nombre y listo.',url})}catch(e){if(e.name==='AbortError')return}copia(url,'Liga copiada')},
 ctele(){copia(new URL('tele.html',location.href.split('#')[0]).href+'#'+J,'Liga copiada. Ábrela en la computadora')},
 async cero(){if(pide2('cero')){eli='';await doit(W(S,'cero'),'Listo, todos al lobby')}},
 async todos(){if(pide2('todos')){eli='';await doit({...W(S,'cero'),gente:null,pres:null},'Listo, ya no hay nadie')}},
 async borra(){if(!pide2('borra'))return;try{const j=J;await db.borra(j);await pon('');sale('Juego borrado.')}catch(e){aviso('No se pudo borrar. Intenta otra vez.',1)}},
 async cambia(d){const r=d.r;hoja('');if(r==='org')return organiza();if(r==='pres'){if(S.pres===yo())return va('pres');if(yoG()){if(await doit(soyOrg()?{pres:yo()}:{['gente/'+yo()+'/r']:'pres'}))va('pres');return}rol='';paso='pres';return pinta()}
  if(yoG()){const u={};if(yoG().r)u['gente/'+yo()+'/r']=null;if(S.pres===yo())u.pres=null;if(Object.keys(u).length)await doit(u);return va('part')}rol='';paso='';pinta()},
 async mevoy(){if(!pide2('mevoy'))return;antes={};if(await doit({['gente/'+yo()]:null,...(S.pres===yo()?{pres:null}:{})}))sale()},
 cierrah:()=>hoja(''),
};
const guardaNom=()=>{const i=$('nom');if(i){bNom=i.value;document.activeElement?.blur()}};
async function copia(t,ok){try{await navigator.clipboard.writeText(t);aviso(ok)}catch(e){aviso(t)}}
document.addEventListener('click',async ev=>{
 const b=ev.target.closest('button');if(!b){if(ev.target===$('hoja'))hoja('');return}if(b.disabled)return;const d=b.dataset;
 if(d.k!==undefined){if(d.k==='ok')return manda();if(d.k==='x')tec.n=(tec.n||'').slice(0,-1);else{const n=((tec.n||'')+d.k).replace(/^0+/,'');if(+n<=TOPE)tec.n=n}return pinta()}
 if(d.otro!==undefined){tec={o:d.otro};return pinta()}
 if(d.tab){tab=d.tab;conf='';return pinta()}if(d.hoja)return hoja(d.hoja);
 if(d.por!==undefined){por=d.por;return pinta()}
 if(d.m){const v=Q.j(S),r=v.m&&Mesa.toca(d.m,{v,now:now()});if(r===undefined)return pinta();return contesta(G.turno(v),r)}
 if(d.eli!==undefined){eli=eli===d.eli?'':d.eli;return pinta()}
 if(d.v)return avanza(d.v);
 if(d.ac){if(vista==='entrada'&&!/mono|tono/.test(d.ac))document.activeElement?.blur();if(b._oc)return;b._oc=1;try{await AC[d.ac](d)}finally{b._oc=0}}
});
document.addEventListener('submit',async ev=>{
 ev.preventDefault();const f=ev.target,k=f.dataset.f,b=f.querySelector('button:not([type=button])');if(b.disabled)return;const val=i=>f.querySelector('#'+i)?.value;b.disabled=true;
 try{
  if(k==='part'||k==='pres'){document.activeElement?.blur();await entra(val('nom'),val('cod'),k)}
  if(k==='org'){document.activeElement?.blur();await organiza(val('cod'))}
  if(k==='agrega'){const i=$('agr'),n=junta(i.value);if(!n)return i.focus();if(Q.gente(S).some(x=>igual(x.n)===igual(n)))return aviso('Ya hay alguien con ese nombre',1);if(await doit({['gente/_'+codigo(8)]:{n,a:azar(100),t:TS}},n+' ya está en el lobby'))i.value='';i.focus()}
 }catch(e){console.warn(e);falla('No se pudo. Revisa tu internet e intenta otra vez.')}finally{b.disabled=false}
});
document.addEventListener('input',e=>{if(e.target.id==='nom')bNom=e.target.value;if(e.target.id==='cod')bCod=e.target.value});
document.addEventListener('change',async ev=>{const s=ev.target;if(s.dataset?.s!=='pres')return;const p=s.value;s.blur();await doit({pres:p||null,...(p?{['gente/'+p+'/r']:null}:{})},p?'Ahora presenta '+S.gente?.[p]?.n:'Ahora diriges tú');$('ge-q')._h=null;pinta()});
/* Mientras hay un dedo en la pantalla no se repinta, para no perder el toque */
addEventListener('pointerdown',()=>tick=Date.now(),true);for(const e of['pointerup','pointercancel'])addEventListener(e,()=>setTimeout(()=>{tick=0;if(pend)pinta()},60),true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&hojaK)return hoja('');const t=$('ju-t');if(!t?.querySelector('.tecl')||/INPUT|SELECT/.test(document.activeElement?.tagName))return;const k=/^\d$/.test(e.key)?e.key:e.key==='Backspace'?'x':e.key==='Enter'?'ok':'';if(k){e.preventDefault();t.querySelector(`[data-k="${k}"]`)?.click()}});
/* Si se abre la liga de otro juego en la misma pestaña */
addEventListener('hashchange',async()=>{const j=limpia(location.hash.slice(1));if(!db||j.length!==4||j===J)return;rol='';await pon(j);pinta()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&db)pinta()});
try{let wl;document.addEventListener('click',async()=>{if(!wl||wl.released)try{wl=await navigator.wakeLock?.request('screen')}catch(e){}})}catch(e){}
/* Versión nueva: el celular se cambia solo cuando está quieto, nunca a media partida ni mientras se escribe */
let quieto=Date.now();for(const e of['pointerdown','keydown'])addEventListener(e,()=>quieto=Date.now(),true);
const libre=()=>!document.hidden&&!hojaK&&!ocup&&!/INPUT|SELECT/.test(document.activeElement?.tagName)&&Date.now()-quieto>15000&&!(S&&Q.j(S).e);
setInterval(async()=>{if(!libre())return;try{const v=(await(await fetch('version.txt?n='+Date.now(),{cache:'no-store'})).text()).trim(),[p,h]=(SS.get('int')||'').split('|');if(!/^\d+$/.test(v)||!VER||v===VER||p===v&&Date.now()-h<18e4||!libre())return;SS.set('int',v+'|'+Date.now());location.reload()}catch(e){}},30000);

(async()=>{
 const dirige=/[?&]dirige/.test(location.search);V.carga();
 for(;;){try{db=await abreBase(window.PRECIO);break}catch(e){console.warn(e);set(app,`<div class="ini">${LOGO}<p class="mal">No hay conexión. Intentando otra vez…</p></div>`);vista='';await new Promise(r=>setTimeout(r,3000))}}
 /* La liga del código manda; si no trae, se regresa al último juego de este celular mientras siga vivo */
 const h=limpia(location.hash.slice(1)),j=h.length===4?h:LS.get('j','');
 if(j){const x=await pon(j),r=SS.get('rol')||(h===LS.get('ult')||!h?LS.get('rol'):'');if(!x&&!h)await pon('');else if(x&&dirige)await organiza();else if(x&&r&&(r==='org'?soyOrg():yoG())){rol=r;tab=r==='org'&&!Q.gente(S).length?'gente':'juego'}}
 pinta();
 let sin=0,refresca=0;setInterval(()=>{revisa();if(vista==='juego'&&!(tick&&Date.now()-tick<1500))partida()},200);
 setInterval(()=>{sin=db.online()?0:sin+1;$('red').hidden=sin<5;if(J&&S)LS.set('ult',J);if(J&&soyOrg()&&now()-(S.t||0)>36e5&&now()-refresca>6e4){refresca=now();db.update(J,{t:TS}).catch(()=>{})}},1000);
})();
}
