/* Los escenarios de los juegos, la ruleta y el Gran Paquete en la tele. Cada uno es una imagen hecha en 3D (taller/juegos.py)
   y encima se mueven fotos, precios, monitos, la ficha y la rueda. Medidas: 1rem = 10 puntos de 1920 x 1080 */
const Salas=(()=>{
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),V=(document.currentScript.src.match(/v=(\d+)/)||[])[1]||'0';
 const lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),suave=x=>{x=lim(x);return x*x*(3-2*x)};
 let r=null,fo,ca,te=[],S=null,v=null,m=null,d=0,now=0,suena=()=>{},esta='',T0=null,ce=0,nace=0,llave='',on={};
 const q=s=>ca.querySelector(s),pon=(e,h)=>{if(e&&e._h!==h){e._h=h;e.innerHTML=h}},cl=(e,k,x)=>e&&e.classList.toggle(k,!!x),tr=(e,x)=>{if(e&&e._t!==x){e._t=x;e.style.transform=x}},tx=(e,t)=>{if(e&&e._x!==t){e._x=t;e.textContent=t}};
 /* Un premio se celebra con todo: 1 papelitos, 2 con monedas, 3 premio mayor */
 const fiesta=n=>{suena('foro',['','gana','premio','mayor'][n],1);if(window.Fiesta||typeof Fiesta!=='undefined')Fiesta.tira(n)},nivel=()=>m.pz&&m.pz.tipo?3:2;
 const una=(k,...s)=>{k=v.x+k;if(on[k])return false;on[k]=1;if(s.length)suena(...s);return true};
 /* Se acabó el tiempo: primero suena la chicharra y después el resultado */
 const chicha=()=>{if(m.f!=='fin'||(m.que||0)>400)return true;if(d<1.2&&una('ch'))suena('foro','chicharra',.8);return d>1.25};
 const N=p=>esc(Q.nom(S,v,p)),mo=p=>{const a=Q.mono(S,v,p);return`background-position:${a%10/9*100}% ${(a/10|0)/9*100}%`};
 /* Persona parada con los pies en (x,y). h: alto en rem */
 const gente=(p,x,y,h,c='',n=1)=>`<div class="gte ${c}" style="left:${x}rem;top:${y}rem"><i class="so" style="width:${h*.7}rem;margin-left:${-h*.35}rem"></i><i class="mo" style="width:${h*2/3}rem;height:${h}rem;margin-left:${-h/3}rem;${mo(p)}"></i>${n?`<b>${N(p)}</b>`:''}</div>`;
 /* Foto de un artículo apoyada en (x,y); los chicos se ven un poco más chicos */
 const foto=(p,x,y,w,h,c='')=>{const k=Math.min(1,.55+.45*Math.sqrt(p.cm/85));w*=k;h*=k;return`<div class="art ${c} ${p.tipo||''}" ${fi(p)} style="left:${x-w/2}rem;top:${y-h}rem;width:${w}rem;height:${h}rem"><img src="${p.foto}?v=${V}" alt=""></div>`};
 const fi=p=>`data-fi="${p.id}"`,uno=p=>`<small>${esc(Ficha.uno(p.id))}</small>`,datos=(p,n)=>`<ul class="da">${(n?Ficha.corta(p.id,n):Ficha.lee(p.id)).map(([a,b])=>`<li><i>${esc(a)}</i>${esc(b)}</li>`).join('')}</ul>`;
 /* Un producto en grande con sus detalles: al enseñarlos uno por uno, y al tocar uno en esta pantalla */
 const panel=(p,tit,n)=>`<div class="pnl ${p.tipo||''} ${n?'':'todo'}" ${fi(p)}><div class="pf"><img src="${p.foto}?v=${V}" alt=""></div><div class="pd"><small>${tit}</small><b>${esc(p.nombre)}</b><span>${esc(p.det)}</span>${datos(p,n)}</div></div>`;
 const caja=(x,y,w,h,c,t='')=>`<div class="${c}" style="left:${x}rem;top:${y}rem;width:${w}rem;height:${h}rem">${t}</div>`;
 const mini=(p,c='')=>`<div class="mini ${c}" ${fi(p)}><img src="${p.foto}?v=${V}" alt=""><div><b>${esc(p.nombre)}</b><span></span></div></div>`;
 const tem=()=>Math.max(0,Math.ceil((m.hasta-now)/1000));

 const A={},M={};   // A: cómo se arma cada sala; M: qué se mueve en cada cuadro
 /* ---- La Montaña Siniestra ---- */
 const esca=k=>[22+5*k,82.6-2.12*k];
 A.montana=()=>`<div class="pas3">${m.it.map((p,i)=>`<div class="c3" ${fi(p)}><img src="${p.foto}?v=${V}" alt=""><b>${esc(p.nombre)}</b><u></u></div>`).join('')}</div><div class="pzo" ${fi(m.pz)}><small>Juega por</small><img src="${m.pz.foto}?v=${V}" alt=""><b>${esc(m.pz.nombre)}</b></div><div class="dic"></div>${gente(m.p,0,0,17,'tre',0)}`;
 M.montana=()=>{
  const f=m.f,n=f==='sube'?m.pos-m.de:0,u=f==='sube'?lim((d-.7)/JT.paso,0,n):0,fin=f==='sube'&&d>.7+n*JT.paso+.35;let k=f==='sube'?m.de+u:m.f==='fin'?m.pos:m.pos||0,g=0;const e=Math.floor(k+.001);
  if(f==='sube'&&u>0&&u<n){const z=Math.floor(u);if(una('p'+z))suena('nota',[523,659,784,659][(m.de+z)%4]*Math.pow(1.012,m.de+z),.2)}
  let[x,y]=esca(Math.min(k,25));if(f==='sube'&&u<n)y-=2.4*Math.abs(Math.sin(Math.PI*(u%1)));
  const c=m.cae&&(f==='sube'&&k>25||f==='fin');if(c){const t=f==='fin'?9:Math.max(0,d-.7-(25-m.de)*JT.paso);x+=10*Math.min(1,t*1.6);y+=-9*t+26*t*t;g=t*200;if(f==='sube'&&una('ca'))suena('foro','caida',.8);if(f==='fin'&&una('pi'))suena('foro','pierde',.8)}
  tr(q('.tre'),`translate(${x.toFixed(2)}rem,${Math.min(y,140).toFixed(2)}rem) rotate(${g.toFixed(0)}deg)`);
  const rs=f==='juega'?G.resp(S,v):undefined;if(rs!==undefined)una('li','sello');
  ca.querySelectorAll('.c3').forEach((b,i)=>{const ya=i<m.prs.length&&(i<m.i||f!=='sube'||fin),act=f==='juega'&&i===m.i;cl(b,'act',act||f==='sube'&&i===m.i);pon(b.lastElementChild,ya?pesos(m.prs[i]):act?'¿Cuánto cuesta?':'');cl(b,'ya',ya)});
  if(fin&&!m.cae&&una('fi'))suena('foro','sel',.9);if(f==='fin'&&m.g&&una('fx'))fiesta(nivel());
  const D=q('.dic');if(f==='juega'){pon(D,rs!==undefined?`Dijo<b>${pesos(rs)}</b>`:`<b class="ch">${N(m.p)}</b>escribe el precio${datos(m.it[m.i],4)}`);cl(D,'ve',d>.4)}else if(f==='sube'){const di=m.of[m.i],pr=m.prs[m.i];pon(D,fin?`Dijo ${pesos(di)}<b>${n===0?'¡Exacto!':n+(n===1?' paso':' pasos')}</b>`:`Dijo<b>${pesos(di)}</b>`);cl(D,'ve',1)}else cl(D,'ve',0)};
 /* ---- Plinko ---- */
 const PX=c=>96+9.6*(c-4);
 A.plinko=()=>`<div class="pl4"><h4>Uno de los dos precios es el de verdad</h4>${m.it.map((p,i)=>`<div class="p4" ${fi(p)}><img src="${p.foto}?v=${V}" alt=""><b>${esc(p.nombre)}<small>${esc(Ficha.uno(p.id).split(': ').slice(1).join(': '))}</small></b><p><u>${pesos(m.op[i][0])}</u><u>${pesos(m.op[i][1])}</u></p></div>`).join('')}</div><div class="fic"></div><i class="chip"></i><i class="cas"></i><div class="mas"></div>${gente(m.p,167,101,24)}`;
 M.plinko=()=>{
  const f=m.f==='sale'?'exp':m.f,rs=f==='precios'?G.resp(S,v):undefined,el=f==='precios'?rs:m.el;if(rs!==undefined)una('li','sello');
  let ok=0;ca.querySelectorAll('.p4').forEach((b,i)=>{const ya=m.ok&&(f!=='fichas'||d>.5+i*JT.tablero);if(ya&&m.ok[i])ok++;[...b.querySelectorAll('u')].forEach((u,j)=>{cl(u,'el',el&&+el[i]===j);cl(u,'si',ya&&m.op[i][j]===m.prs[i]);cl(u,'no',ya&&+el[i]===j&&m.op[i][j]!==m.prs[i])});if(f==='fichas'&&ya&&una('f'+i))suena('foro',m.ok[i]?'sel':'poco',.8)});
  const tira=f==='tira'||f==='fin',t=f==='tira'?d-.25:99,cae=m.cae,lle=!cae||t>5.35,fi=f==='exp'||f==='precios'?1:f==='fichas'?1+ok:m.fi,ga=lle||!cae?m.gan:m.gan-cae.g;
  pon(q('.fic'),`<small>${tira?'Fichas que quedan':'Fichas'}</small><p>${Array.from({length:tira?5:fi},(_,i)=>`<i class="${i<fi?'':'va'}"></i>`).join('')}</p>${tira?`<small>Lleva</small><b>${pesos(ga)}</b>`:''}`);
  const C=q('.chip');cl(q('.pl4'),'fue',tira);
  if(!tira){tr(C,'translate(96rem,-20rem)');return}
  let x,y,g=0;
  if(cae&&t<5.6){const TT=.36;x=cae.c;if(t<0){x=cae.c;y=7}else{let i=Math.floor(t/TT-.9),fr=t/TT-.9-i;const Y=k=>18+5.5*k-3.6;if(i<0){y=7+(Y(0)-7)*lim(t/TT/.9)**2}else{for(let k=0;k<Math.min(i,FILAS);k++)x+=cae.cam[k]==='1'?.5:-.5;
     if(i<FILAS){const s=cae.cam[i]==='1'?.5:-.5,y1=i===FILAS-1?84:Y(i+1);x+=s*(.15*fr+.85*suave(fr));y=Y(i)+(y1-Y(i))*fr*fr-2.2*Math.sin(Math.PI*Math.min(1,fr*1.3))*(fr<.77?1:0);if(una('g'+i))suena('foro','ficha',.5,0,.9+i*.025)}else{x=cae.b;y=84}}g=(x-cae.c)*140}}
  else if(cae&&(t<7||m.fi<1)){x=cae.b;y=84;g=(x-cae.c)*140}
  else{x=4+3.4*Math.sin(t*1.1);y=7+.5*Math.sin(t*5)}
  tr(C,`translate(${PX(x).toFixed(2)}rem,${y.toFixed(2)}rem) rotate(${g.toFixed(0)}deg)`);
  const K=q('.cas'),W=q('.mas'),bri=cae&&t>5.1&&(t<8||m.fi<1);cl(K,'ve',bri);cl(W,'ve',bri);if(bri){tr(K,`translate(${PX(cae.b)-4.1}rem,86rem)`);pon(W,cae.g?'+'+pesos(cae.g):'Nada');if(f==='tira'&&una('ll'))cae.g>=10000?fiesta(3):cae.g>=1000?fiesta(1):suena('foro',cae.g?'bien':'mal',.85)}};
 /* ---- El Tiempo Es Oro ---- */
 A.tiempo=()=>`<div class="ag"></div><b class="seg">60</b><i class="fle ar"></i><i class="fle ab"></i><div class="so2" style="left:98rem;top:81.5rem"></div>${m.it.map((p,i)=>foto(p,116,83.6,42,58,'t'+i)).join('')}<div class="dij"></div><div class="dosm">${m.it.map(p=>mini(p)).join('')}</div>${gente(m.p,86,98,17)}`;
 M.tiempo=()=>{
  const f=m.f==='sale'?'exp':m.f,s=f==='juega'?lim((m.hasta-now)/1000,0,60):f==='fin'?(m.que||0)/1000:60,n=Math.ceil(s-.02);tr(q('.ag'),`rotate(${((60-s)*6).toFixed(1)}deg)`);tx(q('.seg'),String(Math.min(60,n)));cl(q('.seg'),'ya',n<=10);
  if(f==='juega'&&n<60&&on.seg!==n){on.seg=n;suena('tic',n<=10?1050:700,n<=10?.34:.16)}
  const u=m.hi.at(-1),h=f==='juega'&&u;cl(q('.ar'),'ve',h&&u[1]>0);cl(q('.ab'),'ve',h&&u[1]<0);
  if(h&&una('h'))suena('nota',u[1]>0?660:330,.3);const ya=chicha();if((m.bien||f==='fin'&&ya&&m.g>0&&m.gp.length)&&una('b'))m.gp.length>1?fiesta(2):fiesta(1);if(f==='fin'&&ya&&!m.g&&una('m'))suena('foro','pierde',.8);
  const i=f==='fin'?(m.g>1?1:m.g):m.i;cl(q('.t0'),'ve',i<1&&m.f!=='exp'&&!(m.f==='sale'&&m.vi<1));cl(q('.t1'),'ve',i>=1);
  pon(q('.dij'),h?`<small>Dijo</small><b>${pesos(u[0])}</b>`:f==='juega'?`<small>${m.i?'Ahora el segundo':'¿Cuánto cuesta?'}</small><b class="ch">${esc(m.it[m.i].nombre)}</b>${uno(m.it[m.i])}`:'');cl(q('.dij'),'ve',f==='juega');
  ca.querySelectorAll('.mini').forEach((b,k)=>{const g=m.gp[k]!==undefined;cl(b,'ga',g);cl(b,'act',f==='juega'&&k===m.i);tx(b.querySelector('span'),g?pesos(m.gp[k]):f==='fin'?pesos(m.prs[k]):'Premio '+(k+1))})};
 /* ---- Contra Reloj ---- */
 const NX=[26,65.3,104.6,143.9];
 A.reloj=()=>m.it.map((p,i)=>foto(p,NX[i],74.6,29,38)+caja(NX[i]-14,29.6,28,5,'nno',`<b>${esc(p.nombre)}</b>${uno(p)}`)+caja(NX[i]-15,81.4,30,13.4,'pt3','<b></b>')).join('')+`<b class="cro">45</b><div class="cua"></div>${gente(m.p,183,108,15,'',0)}`;
 M.reloj=()=>{const f=m.f==='sale'?'exp':m.f,s=f==='juega'?lim((m.hasta-now)/1000,0,45):f==='fin'?(m.que||0)/1000:45,n=Math.ceil(s-.02);tx(q('.cro'),String(Math.min(45,n)));cl(q('.cro'),'ya',n<=10);
  if(f==='juega'&&n<45&&on.seg!==n){on.seg=n;suena('tic',n<=10?1050:700,n<=10?.34:.18)}
  ca.querySelectorAll('.pt3').forEach((b,i)=>{const ex=f==='exp',p=m.et[m.as[i]],bien=f==='fin'&&p===m.prs[i];tx(b.firstElementChild,ex?'$ ?':f==='fin'?pesos(m.prs[i]):pesos(p));cl(b,'si',bien);cl(b,'no',f==='fin'&&!bien)});
  if(f==='juega'&&m.in&&una('p')){suena('sello');suena('foro','poco',.6)}if(f==='fin'&&chicha()&&una('f'))m.g>3?fiesta(2):m.va?fiesta(1):suena('foro','pierde',.8);
  const C=q('.cua');pon(C,m.ac===null?'':`<b>${m.ac}</b>${m.ac===1?'está bien':'están bien'}`);cl(C,'ve',m.ac!==null&&f!=='exp');cl(C,'bri',f==='juega'&&m.in&&d<.5)};
 /* ---- En la Zona Ganadora ---- */
 const ZY=x=>92-72*(x-m.lo)/m.es,corto=x=>pesos(Math.round(x));
 A.zona=()=>`<div class="so2" style="left:35rem;top:81.5rem"></div>${foto(m.pz,55,83.6,58,60)}<div class="npz" style="left:24rem;width:62rem">${esc(m.pz.nombre)}${datos(m.pz,3)}</div>${Array.from({length:6},(_,i)=>`<b class="zn" style="top:${92-14.4*i-2}rem">${corto(m.lo+m.an*i)}</b>`).join('')}<div class="ven"><i></i></div><div class="apu"><b></b></div>${gente(m.p,103,98,22)}`;
 M.zona=()=>{const f=m.f,rs=f==='sube'?G.resp(S,v):undefined,k=f==='sube'?(rs!==undefined?rs/1000:lim((now-m.ini)/m.dur/1000)):m.ps||0,a=m.lo+k*(m.es-m.an);
  tr(q('.ven'),`translateY(${(ZY(a+m.an)).toFixed(3)}rem)`);if(f==='sube'&&rs===undefined&&k>0){const z=Math.floor(k*48);if(on.zo!==z){on.zo=z;suena('tic',300+z*16,.2)}}if(rs!==undefined||f==='alto')if(!on['al'+m.p+v.r]){on['al'+m.p+v.r]=1;suena('foro','sel',.9)}
  cl(q('.ven'),'alto',rs!==undefined||f==='alto'||f==='fin');const P=q('.apu'),ve=f==='fin'&&d>.5;cl(P,'ve',ve);if(ve){tr(P,`translateY(${ZY(m.pzp).toFixed(2)}rem)`);tx(P.firstElementChild,pesos(m.pzp));if(una('f'))m.g?fiesta(nivel()):suena('foro','pierde',.8)}cl(q('.ven'),'si',ve&&m.g);cl(q('.ven'),'no',ve&&!m.g)};
 /* ---- Con Melón o con Sandía ---- */
 A.melon=()=>`<div class="so2" style="left:78rem;top:81.5rem"></div>${foto(m.pz,96,83.6,52,58)}<div class="npz" style="left:61rem;width:70rem">${esc(m.pz.nombre)}${datos(m.pz,3)}</div><div class="preg"><b>¿Cuál es el precio de verdad?</b>El otro es inventado</div><i class="hal" style="left:30.5rem"></i><i class="hal" style="left:161.5rem"></i><b class="frp" style="left:25.5rem">${pesos(m.op.m)}</b><b class="frp" style="left:166.5rem">${pesos(m.op.s)}</b>${gente(m.p,57,100,22,'mel')}`;
 M.melon=()=>{const f=m.f,el=f==='elige'?G.resp(S,v):m.el;cl(q('.preg'),'ve',f==='elige');if(f==='elige'&&el&&una('el'))suena('sello');const ve=f==='fin'&&d>.6,bu=ve?(m.op.m===m.pzp?'m':'s'):'';if(ve&&una('fr'))suena('foro','fruta',1);if(ve&&d>1&&una('f'))m.g?fiesta(nivel()):suena('foro','pierde',.8);
  [...ca.querySelectorAll('.hal')].forEach((h,i)=>{const z='ms'[i];cl(h,'el',!ve&&el===z);cl(h,'si',bu===z);cl(h,'no',bu&&bu!==z)});[...ca.querySelectorAll('.frp')].forEach((b,i)=>{cl(b,'no',bu&&bu!=='ms'[i]);cl(b,'ve',f!=='exp')});
  q('.mel').style.left=(el==='m'?52:el==='s'?140:134)+'rem'};
 /* ---- El Hoyo Ganador ---- s: qué tan arriba de la rampa (0 a 1); u: a qué tanto del centro */
 const GF=(s,u=0)=>{const a=22/(22-.6+5.4*s),z=1.35+3.7*s;return[96+10*u*a,108-10*(5.4+(z-5.4)*a),a]},GX=i=>7.2+24.6*i;
 A.golf=()=>`${m.it.map((p,i)=>`<div class="g5" ${fi(p)}><img src="${p.foto}?v=${V}" alt=""><b>${esc(p.nombre)}</b><u></u></div>`).join('')}${foto(m.pz,161.5,84,52,46)}<div class="npz gz">${esc(m.pz.nombre)}</div><i class="ray"></i><i class="fla"></i><i class="bso"></i><i class="bol"></i>${gente(m.p,45,99,24)}<div class="gol"></div>`;
 M.golf=()=>{
  const f=m.f==='sale'?'exp':m.f,rs=G.resp(S,v),ord=f==='ordena'?(typeof rs==='string'?rs:'01234'):m.ord||'01234',rev=f==='revisa'?Math.floor(d/JT.fila):f==='exp'||f==='ordena'?0:9,tope=Math.min(4,m.li);if(f==='ordena'&&rs!==undefined)una('li','sello');
  ca.querySelectorAll('.g5').forEach((b,i)=>{const k=ord.indexOf(i),ya=m.prs&&k<rev&&k<=tope,bien=k<m.li;tr(b,`translateX(${GX(k)}rem)`);cl(b,'si',ya&&bien);cl(b,'no',ya&&!bien);cl(b,'of',m.prs&&rev>tope&&k>tope);tx(b.lastElementChild,ya||f==='fin'?pesos(m.prs[i]):f==='ordena'&&rs===undefined?'¿?':f==='exp'?'¿?':String(k+1));if(f==='revisa'&&ya&&una('g'+k))suena('foro',bien?'sel':'mal',.8)});
  const li=f==='exp'||f==='ordena'?0:f==='revisa'?Math.min(m.li,rev):m.li,s0=LINEA[li],R=q('.ray'),[,ry,ra]=GF(s0);cl(R,'ve',m.li&&f!=='exp'&&f!=='ordena');tr(R,`translate(${(96-27.5*ra).toFixed(1)}rem,${(ry-.5).toFixed(1)}rem) scaleX(${ra.toFixed(3)})`);
  let s=s0+.012,u=0,e=1,g=0;const F_=q('.fla'),ap=f==='tira'&&rs===undefined;cl(F_,'ve',ap);
  if(ap){const[x,y,a]=GF(s);tr(F_,`translate(${x}rem,${y-2*a}rem) rotate(${(G.apunta(v,now)*34).toFixed(1)}deg) scale(${a.toFixed(3)})`)}
  if(f==='rueda'||f==='fin'){const t=f==='fin'?9:Math.max(0,d-.12),T=1.55,k=lim(t/T),q_=1-(1-k)*(1-k),ex=Math.abs(m.u)-TINO[m.li],uf=m.den?0:Math.sign(m.u)*(.62+Math.min(1.7,ex*3.1)),fin=m.den?.86:.97;if(f==='rueda'&&una('to'+m.ti))suena('foro','golpe',1);
   s=s+(fin-s)*q_;u=(m.den?Math.sin(q_*Math.PI)*m.u*.55:uf*Math.pow(q_,1.5));g=q_*1400;if(m.den&&k>=1){e=Math.max(0,1-(t-T)/.22);s+=.004*(1-e)}
   if(f==='rueda'&&t>T&&una('ca'+m.ti))m.den?suena('foro','hoyo',1):suena('mal2');if(f==='rueda'&&m.den&&t>T+.4&&una('cb'+m.ti))fiesta(3)}if(f==='fin'&&!m.g&&una('pi'))suena('foro','pierde',.8)
  const[x,y,a]=GF(s,u),B=q('.bol');tr(B,`translate(${x.toFixed(2)}rem,${(y-2.1*a+(1-e)*2).toFixed(2)}rem) scale(${(a*e).toFixed(3)}) rotate(${g.toFixed(0)}deg)`);tr(q('.bso'),`translate(${(x+.6).toFixed(2)}rem,${(y-.3).toFixed(2)}rem) scale(${(a*e).toFixed(3)})`);
  const D=q('.gol'),h=f==='revisa'&&rev>tope?`<b>${m.li}</b>${m.li===1?'seguido':'seguidos'}`:f==='tira'?`Tiro<b>${m.ti+1} de 2</b>`:f==='rueda'&&d>1.8&&!m.den&&m.ti<2?'¡Casi!<b>Queda un tiro</b>':'';if(h)pon(D,h);cl(D,'ve',h)};
 /* ---- La Ruleta ---- */
 A.rul=()=>`<canvas class="rue" width="640" height="654"></canvas><div class="lru"></div><div class="tru"></div>`;
 M.rul=()=>{const f=m.f,g=G.giro(S,v,now),seg=performance.now()/1000,dt=Math.min(.1,seg-(on.rt||seg)),mano=!g.va;on.rt=seg;
  /* Sigue la mano de quien la acomoda sin brincos, y al lanzarla sale desde donde iba */
  const cir=x=>((x+10)%20+20)%20-10;on.rp??=g.p;if(mano){on.rp+=cir(g.p-on.rp)*(1-Math.exp(-dt*14));on.ro=null}else{on.ro??=cir(on.rp-g.p);on.ro*=Math.exp(-dt*7);on.rp=g.p+on.ro}
  const z=Math.floor(on.rp+.5);if(on.ru!==z){if(on.ru!==undefined)suena('foro','aleta',g.va?.45:.3);on.ru=z}Rueda.dibuja(q('.rue'),on.rp);
  const act=G.turno(v)||(f==='gira'?m.ord[m.i]:''),lle=f!=='gira'||g.lle,val=p2=>{const a=m.ti[p2]||[];return lle||p2!==act?a:a.slice(0,-1)};
  if(f==='gira'&&lle&&una('ll')){const t=G.tot100(m.ti[act]);t===100?fiesta(2):suena('foro',t>100?'mal':'sel',.8)}if(f==='fin'&&d>.3&&una('gw'))fiesta(1)
  pon(q('.lru'),`${m.des?'<h3>Desempate</h3>':''}`+m.ord.map(p2=>{const a=val(p2),t=G.tot100(a);return`<div class="${act===p2?'act':''} ${t>100?'pa':''} ${f==='fin'&&m.w===p2?'ga':''}"><i class="mo" style="${mo(p2)}"></i><p><b>${N(p2)}</b><span>${a.length?a.join(' + '):act===p2?'Le toca':'Espera'}</span></p><u>${a.length?(t>100?'Se pasó':t):''}</u></div>`}).join(''));
  const t=act?G.tot100(val(act)):0,T2=q('.tru');pon(T2,f==='exp'?'':act?`<small>${esc(Q.nom(S,v,act))}</small><b>${t||0}</b><span>${t>100?'¡Se pasó!':t===100?'¡Cien exactos!':f==='otra'?'¿Otra vuelta o se queda?':f==='tira'?'Acomoda la rueda y lánzala':''}</span>`:'');cl(T2,'ve',act);cl(T2,'pa',t>100)};
 /* ---- El Gran Paquete ---- */
 const cualP=()=>m.f==='exp'?-1:m.f==='sale'?m.pk:m.f==='of2'||m.f==='r2'?1:m.f==='cierre'?0:m.f==='fin'?Math.max(0,m.g):0;
 /* Cuántos premios del paquete ya están en el escenario: los que ya se contaron */
 const yaEsta=()=>{if(m.f!=='sale')return 3;const z=G.voz(v);return z&&m.vi===2&&d>z.fin?3:m.vi};
 A.paq=()=>`<div class="paq"></div><div class="ofs"></div>`;
 M.paq=()=>{const f=m.f,k=cualP(),L=m.fi.length,hay=yaEsta();if(una('tr'))prepara();pon(q('.paq'),k<0?m.fi.map((p,i)=>gente(p,L>1?(i?120:72):96,80,34)).join(''):[[36.1,86.6,43,50],[155.9,86.6,43,50],[96,79.6,50,54]].map(([x,y,w,h],i)=>{const p=m.pq[k][i];if(i>=hay)return'';const nu=f==='sale'?i===hay-1:!Voz.de(m.pq[k][2],2)&&i===2&&['ve1','of1','of2'].includes(f)&&d<3;return foto(p,x,y,w,h,nu?'nue':'')+`<b class="nom3" ${fi(p)} style="left:${x}rem;top:${i===2?85:86}rem">${esc(p.nombre)}${uno(p)}</b>`}).join(''));
  const rs=f==='of1'||f==='of2'?G.resp(S,v):undefined;if(rs!==undefined)una('li','sello');
  const of=m.du?m.du.slice(0,L).map((p,i)=>{const o=f==='of'+(i+1)&&rs!==undefined?rs:m.of[i],pr=m.prs[i],ve=pr!==undefined&&(f!=='r'+(i+1)||d>1),D=pr-o;return`<div class="${k===i?'act':''} ${f==='fin'?m.g===i?'ga':'pe':''} ${ve&&D<0?'pa':''}"><i class="mo" style="${mo(p)}"></i><p><span>${N(p)}, paquete ${i+1}</span><b>${o!=null?'Dijo '+pesos(o):f==='of'+(i+1)?'Pensando…':''}</b></p>${ve?`<u><small>Cuesta</small>${pesos(pr)}</u>`:''}</div>`}).join(''):'';pon(q('.ofs'),of);cl(q('.ofs'),'ve',of);
  if((f==='r1'||f==='r2')&&d>1&&una('r')){const D=m.prs[f==='r1'?0:1]-m.of[f==='r1'?0:1];D<0?suena('mal2'):suena('foro','bien',.8)}paqFin()};

 /* ---- Las gradas ---- El público completo; a quien le toca corre por su fila, baja la escalera y sale hacia el foro.
    Mismas medidas que gradas() de taller/juegos.py: y es qué tan atrás, z qué tan arriba */
 const GP=(x,y,z)=>{const a=22/(22+y);return[96+10*x*a,108-10*(5.4+(z-5.4)*a),a]},GY=r=>.6+1.6*r,GZ=r=>1.4+1.35*r,GE=.92,barda=r=>GP(0,GY(r)-.77,GZ(r)+.64)[1];
 const LUG=(()=>{const L=[];for(let r=0;r<5;r++)for(const s of[-1,1])for(let i=0;i<8;i++){const x=s*(2.5+1.38*i+(r%2?.5:0));if(Math.abs(x)*GP(0,GY(r),0)[2]<9.5)L.push({r,x})}
  /* los primeros lugares en ocuparse quedan regados y cerca del centro */
  let h=11;return L.map(q=>({...q,k:(q.r===4?9:q.r===0?1.2:0)+Math.abs(q.x)*.32+(h=(h*73+41)%97)/97*2.6})).sort((a,b)=>a.k-b.k)})();
 const cuerpo=(a,q,c='',n='')=>{const[x,y,k]=GP(q.x,GY(q.r),GZ(q.r)),h=24*k*GE;return`<div class="gp ${c}" style="left:${(x-h/3).toFixed(2)}rem;top:${(y-h).toFixed(2)}rem;width:${(h*2/3).toFixed(2)}rem;height:${h.toFixed(2)}rem"><i class="mo" style="background-position:${a%10/9*100}% ${(a/10|0)/9*100}%;animation-delay:-${(a*.37%2).toFixed(2)}s"></i></div>`};
 let GRA=null;
 A.gradas=()=>{const P=v.a[v.i],ge=Q.gente(S).filter(x=>x.p!==Q.pres(S)).slice(0,42),en=new Set(v.a.filter(p=>p&&p!==P)),fil=[0,1,2,3,4].map(()=>({o:'',g:'',n:''}));let mio=null;
  LUG.forEach((q,i)=>{const g=ge[i],F=fil[q.r];if(!g){F.o+=cuerpo((i*37+13)%100,q);return}if(en.has(g.p))return;const a=Q.mono(S,v,g.p);if(g.p===P)mio={...q,a};F.g+=cuerpo(a,q,'p-'+i);
   const[x,,k]=GP(q.x,GY(q.r)-.7,0);F.n+=`<b class="gn n-${i}" style="left:${x.toFixed(1)}rem;top:${(barda(q.r)+.25).toFixed(1)}rem;font-size:${(2.1*k+.25).toFixed(2)}rem;max-width:${(13.4*k).toFixed(1)}rem">${esc(Q.nom(S,v,g.p))}</b>`});
  mio??={r:2,x:4,a:Q.mono(S,v,P)};GRA={mio,ge:ge.map(g=>g.p)};const a=GP(0,GY(mio.r)-.7,0)[2],b=barda(mio.r),L=96-15.8*a,R=96+15.8*a;carga(`foro/corre/${mio.a}.webp?v=${V}`);
  return[4,3,2,1,0].map(r=>`<div class="gf" style="height:${barda(r).toFixed(2)}rem"><div class="go">${fil[r].o}</div>${fil[r].g}</div>`).join('')+fil.map(f=>f.n).join('')+`<div class="foco"></div><div class="gc" style="clip-path:polygon(0 0,192rem 0,192rem ${b}rem,${R}rem ${b}rem,${R}rem 108rem,${L}rem 108rem,${L}rem ${b}rem,0 ${b}rem)"><i class="cor" style="background-image:url(foro/corre/${mio.a}.webp?v=${V})"></i></div>`};
 M.gradas=()=>{const tar=v.az?TMP.sorteo:TMP.llama;let T=d-tar,cq=-1;const {mio,ge}=GRA,P=v.a[v.i],re=v.az&&v.lis&&T<-.3?Q.reel(v.lis,P,d).p:P,k=ge.indexOf(re),q=T<0&&LUG[k]||mio;
  /* la luz brinca de persona en persona y se queda con quien salió */
  if(GRA.k!==re){GRA.k=re;ca.querySelectorAll('.sel').forEach(e=>e.classList.remove('sel'));for(const e of ca.querySelectorAll(`.p-${k},.n-${k}`))e.classList.add('sel')}
  let x=q.x,y=GY(q.r),z=GZ(q.r),ren=0,col=6,sig=1,salta=0,ya=T>=0,ang=0,apl=1;
  /* De vez en cuando alguien se tropieza en los últimos escalones: se detiene el camino, se cae, se levanta y sigue como si nada */
  if(ya&&Q.tz(v)){const X0=Math.abs(mio.x),t2=.62+Math.max(.12,(X0-1.05)/9.5),h0=GY(mio.r)-.55,Tt=t2+(2.2-t2)*(h0+.35)/(h0+1.3),D=TMP.tropieza+.1;if(T>Tt){const s=T-Tt;if(s<D){cq=s/D;T=Tt+.1*lim(cq/.25)}else T-=TMP.tropieza}}
  if(ya){const t1=.62,x0=Math.abs(mio.x),s=Math.sign(mio.x),t2=t1+Math.max(.12,(x0-1.05)/9.5),t3=2.2,paso=Math.floor(T*15);
   if(T<t1){salta=.55*Math.abs(Math.sin(T/t1*Math.PI*2));ren=1}
   else if(T<t2){x=s*(x0+(1.05-x0)*(T-t1)/(t2-t1));ren=1;col=paso%6;sig=-s}
   else{const u=lim((T-t2)/(t3-t2)),yb=-1.3;y=GY(mio.r)-.55+(yb-GY(mio.r)+.55)*u;x=s*1.05*(1-suave(u*3.2));col=paso%6;z=1.4+.844*(y+.3);if(T<t2+.12)z=GZ(mio.r)+(z-GZ(mio.r))*(T-t2)/.12;if(T>t3){const w=(T-t3)/.62;y=yb-7.4*w*w-1.6*w;x=-.35*w;z=.6*Math.max(0,1-w*4)}else salta=.10*Math.abs(Math.sin(T*15*Math.PI/3))}
   if(T>t1&&T<t3+.5&&on.pa!==paso){on.pa=paso;if(paso%2)suena('tic',150+paso%4*22,.16)}
   if(cq>=0){ren=0;col=cq<.1?paso%6:6;const sube=lim((cq-.52)/.16);ang=cq<.14?96*(cq/.14)**2:cq<.52?96-7*Math.exp(-(cq-.14)*16)*Math.abs(Math.cos((cq-.14)*40)):96*(1-suave(sube));
    salta=cq<.14?.5*Math.sin(cq/.14*Math.PI):cq<.52?.1:.55*Math.sin(Math.min(1,sube)*Math.PI);z+=.42*Math.sin(ang*Math.PI/180);apl=cq>.68&&cq<.8?1-.14*Math.sin((cq-.68)/.12*Math.PI):1;if(cq>.8)x+=.07*Math.sin(cq*190)*(1-cq)*5;
    if(una('t0'))suena('tic',300,.3);if(cq>=.14&&una('t1')){suena('foro','golpe',1);suena('foro','poco',.4)}if(cq>=.52&&una('t2'))suena('tic',520,.25);if(cq>=.68&&una('t3'))suena('foro','sel',.7)}
   if(una('va'))suena('foro','bien',.7);if(T>.15&&una('pu'))suena('foro','gana',.45);ca.querySelectorAll('.p-'+ge.indexOf(P)).forEach(e=>e.style.visibility='hidden');cl(ca,'fies',1)}
  const[X,Y,a]=GP(x,y,z+salta),h=24*a*GE,K=ca.querySelector('.cor'),W=ca.querySelector('.gc');cl(K,'ve',ya);cl(ca.querySelector('.n-'+ge.indexOf(P)),'fue',T>.6);
  if(ya){tr(K,`translate(${(X-8).toFixed(2)}rem,${(Y-24).toFixed(2)}rem) rotate(${ang.toFixed(1)}deg) scale(${(a*GE*sig*(2-apl)).toFixed(4)},${(a*GE*apl).toFixed(4)})`);const po=`${col/6*100}% ${ren*100}%`;if(K._p!==po){K._p=po;K.style.backgroundPosition=po}if((y<-1.2||cq>=0)&&W.style.clipPath!=='none')W.style.clipPath='none'}
  const fy=Y-h*.62;tr(ca.querySelector('.foco'),`translate(${(X-150).toFixed(2)}rem,${(fy-150).toFixed(2)}rem) scale(${(ya?1.25+Math.max(0,a-1)*1.4:.9).toFixed(3)})`);
  /* la cámara se acerca y acompaña */
  const s=1+.34*suave(T/.7)*(1-suave((T-2.1)/.6)*.75),cx=lim(96-s*X,192*(1-s),0),cy=lim(64-s*fy,108*(1-s),0),m3=`translate(${cx.toFixed(3)}rem,${cy.toFixed(3)}rem) scale(${s.toFixed(4)})`;for(const e of[fo,ca,lu])tr(e,m3)};

 /* El Gran Paquete se celebra al final, cuando ya se ve quién ganó */
 const paqFin=()=>{if(m.f==='fin'&&d>.4&&una('fx'))m.w?fiesta(3):suena('foro','pierde',.8)};
 /* Qué sala toca según el paso */
 const cual=v=>v.e==='sube'?(v.i!=null&&d<(v.az?TMP.sorteo:TMP.llama)+TMP.baja+Q.tz(v)-.8?'gradas':''):v.e==='j'?(v.m.f==='pres'?'':v.m.k):v.e==='rul'||v.e==='paq'?v.e:'';
 const IMG={gradas:1,montana:1,plinko:1,tiempo:1,reloj:1,zona:1,melon:1,golf:1,rul:'ruleta',paq:'paquete'},url=k=>`foro/sala-${IMG[k]===1?k:IMG[k]}.webp?v=${V}`,trae={},carga=u=>trae[u]??=Object.assign(new Image(),{src:u});
 const listo=k=>!k||carga(url(k)).complete;
 function inicia(e,s){r=e;suena=s;r.innerHTML='<div class="fo"></div><canvas class="luc" width="1920" height="1080"></canvas><div class="ca"></div><div class="regla"></div><div class="pre"></div><div class="ps"></div>';ps=r.querySelector('.ps');fo=r.querySelector('.fo');ca=r.querySelector('.ca');lu=r.querySelector('.luc');lx=lu.getContext('2d');
  co=document.getElementById('corte');if(co){co.innerHTML='<i></i><i></i><i></i><i></i><b></b>';te=co.querySelectorAll('i');si=co.querySelector('b')}}
 /* Foquitos de cada escenario: la imagen los trae apagados y aquí se prenden corriendo, como en un letrero de verdad */
 const FOC={};let lu,lx,co,si,paso=-1,spr=null;
 const traeF=k=>{const n=IMG[k]===1?k:IMG[k];return FOC[n]??=(fetch(`foro/sala-${n}.json?v=${V}`).then(r=>r.json()).then(j=>FOC[n]=j).catch(()=>{delete FOC[n]}),[])};
 function brillo(){const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');let g=x.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'rgba(255,214,120,.85)');g.addColorStop(.28,'rgba(255,170,60,.34)');g.addColorStop(1,'rgba(255,130,30,0)');x.fillStyle=g;x.fillRect(0,0,96,96);g=x.createRadialGradient(48,48,0,48,48,17);g.addColorStop(0,'#fffdf2');g.addColorStop(.7,'#fff0c0');g.addColorStop(1,'rgba(255,205,110,.0)');x.fillStyle=g;x.beginPath();x.arc(48,48,17,0,7);x.fill();return c}
 function foquitos(t,rap){const p=Math.floor(t*(rap?9:4.2));if(p===paso&&foquitos.k===esta)return;const J=traeF(esta);if(!J.length)return;paso=p;foquitos.k=esta;spr??=brillo();lx.clearRect(0,0,1920,1080);for(const[x,y,ra,i]of J){if(rap?(i+p)%2:(i+p)%3===2)continue;const z=ra*10*2.9;lx.drawImage(spr,x*10-z,y*10-z,z*2,z*2)}}
 function arma(k){for(const e of[fo,ca,lu])tr(e,'');esta=k;llave='';paso=-1;lx.clearRect(0,0,1920,1080);ca.innerHTML='';ca.className='ca '+k;fo.style.backgroundImage=k?`url(${url(k)})`:'none'}
 /* Letrero grande de cada momento: [texto, clase] */
 function letrero(){const f=m.f,p=m.p,g=N(p);
  if(v.e==='rul'){if(f==='fin'&&d>.3)return[`${m.solo?'Todos se pasaron. ':''}Va al Gran Paquete<b>¡${N(m.w)}!</b>`,'gana'];if(f==='gira'&&G.giro(S,v,now).lle&&G.tot100(m.ti[m.ord[m.i]])===100&&!m.des)return[`¡Cien exactos! ${N(m.ord[m.i])} gana<b>+${pesos(BONO.cien)}</b>`,'gana'];return null}
  if(v.e==='paq'){if(f==='ve1'&&d>.8)return[`Primer paquete<b class="m">${N(m.fi[0])}, ¿lo juegas o lo pasas?</b>`,'baja'];if(f==='fin'&&d>.4)return m.w?[`${m.ex?`¡Le atinó al peso! Gana ${pesos(m.ex)} más. `:''}${m.doble?'¡Los dos paquetes! ':'Se lleva '}${m.doble&&!m.ex?'':pesos(m.va+(m.ex||0))}<b>¡Ganó ${N(m.w)}!</b>`,'gana']:[`${m.fi.length>1?'Los dos se pasaron':m.of[0]>m.prs[0]?'Se pasó':'Quedó lejos del precio'}<b>Nadie se lo lleva</b>`,'mal'];return null}
  if(f!=='fin')return null;const t=m.k==='zona'||m.k==='melon'?1.6:.5;if(d<t)return null;
  if(m.k==='plinko')return m.g?[`Plinko<b>¡${g} ganó ${pesos(m.va)}!</b>`,'gana']:['Plinko<b>Esta vez, nada</b>','mal'];
  if(m.k==='tiempo')return m.g?[`${m.g>1?'¡Los dos premios! ':'Se lleva '+esc(m.it[0].nombre)}<b>¡Ganó ${pesos(m.va)}!</b>`,'gana']:['Se acabó el tiempo<b>¡Casi!</b>','mal'];
  if(m.k==='reloj')return m.g>3?[`¡Los cuatro!<b>¡Ganó ${pesos(m.va)}!</b>`,'gana']:m.va?[`Se acabó el tiempo. Tuvo ${m.g} bien<b>Se lleva ${pesos(m.va)}</b>`,'gana']:['Se acabó el tiempo<b>¡Casi!</b>','mal'];
  return m.g?[`${{auto:'¡Se lleva el auto!',viaje:'¡Se va de viaje!'}[m.pz.tipo]||'Se lleva '+esc(m.pz.nombre)}<b>¡Ganó ${pesos(m.pzp)}!</b>`,'gana']:[`${m.k==='montana'?'Se cayó de la montaña. El premio costaba':m.k==='zona'?'El precio quedó afuera. Costaba':m.k==='golf'?'La bolita no entró. El auto costaba':'El precio era'} ${pesos(m.pzp)}<b>¡Casi!</b>`,'mal']}
 /* El Gran Paquete: el presentador cuenta cada premio y la imagen cambia con lo que va diciendo */
 const fotoV=k=>`foro/viajes/${k}.webp?v=${V}`,hojas=p=>[0,1,2].map(i=>`foro/autos/${p.id.slice(5)}-${i}.webp?v=${V}`);
 function prepara(){const L=m.pq.slice(0,m.fi.length).flat().map((p,i)=>[p,Voz.de(p,i%3)]).filter(q=>q[1]);if(!L.length)return;suena('previo',[...Voz.anuncia,'gp-4',...L.map(q=>q[1].a)].map(n=>'gp/'+n));
  for(const[p,z]of L)(p.tipo==='auto'?hojas(p):p.tipo==='viaje'?z.c.map(c=>c[1]).filter(k=>k&&k!=='*').map(fotoV):[]).forEach(carga)}
 let ps=null,pk='',hb=0,pidio=null;
 function presenta(s,z){
  const p=s.p,t=p.tipo||'cosa';
  if(pk!==v.x){pk=v.x;ps.innerHTML=`<div class="pm ${t}"><div class="fs">${t==='auto'?`<div class="cam"><i class="mes"></i><div class="au">${hojas(p).map(u=>`<i style="background-image:url(${u})"></i>`).join('')}</div></div>`:t==='cosa'?`<div class="cam"><img src="${p.foto}?v=${V}" alt=""></div>`:''}</div><div class="gri"></div><div class="dt"></div></div><p class="ti"><i class="hab"><u></u><u></u><u></u></i><span>${m.fi.length>1?`Paquete ${m.pk+1}. `:''}${NUM[s.i]} premio</span><b>${esc(p.nombre)}</b></p><ul class="ch"></ul><div class="tj"><i></i><small>${m.fi.length>1?`Paquete ${m.pk+1}`:'El Gran Paquete'}</small><b>${s.i+1}</b><span>${NUM[s.i]} premio</span></div>`;ps.k=ps.j=null;ps.setAttribute('data-fi',p.id);
   if(t==='auto'){const im=carga(hojas(p)[0]),mide=()=>{const e=ps.querySelector('.au');if(e&&im.naturalWidth)e.style.aspectRatio=im.naturalWidth/2+'/'+im.naturalHeight/6};im.complete?mide():im.addEventListener('load',mide)}}
  const x=e=>ps.querySelector(e),k=Voz.en(z,d),c=z.c[Math.max(0,k)];
  cl(x('.tj'),'va',d>z.gr);cl(ps,'dice',k>=0&&d<z.fin-.4);
  /* Letrero del grito, antes de que empiece a contar */
  const gr=x('.gri');pon(gr,d>z.gr+.1&&k<0&&t!=='cosa'?`<b>${t==='auto'?'¡Un auto!':'¡Un viaje!'}</b>`:'');
  if(ps.k!==k){ps.k=k;pon(x('.dt'),k>=0&&c[2]?`<small>${esc(c[3])}</small><b>${esc(c[2])}</b>`:k===0?`<b>${esc(p.nombre)}</b>`:'');
   pon(x('.ch'),z.c.slice(0,Math.max(0,k)).filter(q=>q[2]).slice(-5).map((q,i,L)=>`<li class="${i===L.length-1?'nu':''}"><small>${esc(q[3])}</small>${esc(q[2])}</li>`).join(''));
   if(t==='viaje'&&c[1]){const f=x('.fs'),e=document.createElement('i');e.className='ph kb'+Math.max(0,k)%4;e.style.backgroundImage=`url(${c[1]==='*'?p.foto+'?v='+V:fotoV(c[1])})`;e.style.animationDuration='9s,'+(f.children.length?'.7s':'.01s');f.append(e);while(f.children.length>2)f.firstChild.remove()}}
  if(t!=='viaje'){const q=c[1],[zo,cx,cy]=t==='auto'?q.slice(1):q,cam=x('.cam'),im=t==='auto'?carga(hojas(p)[0]):x('.cam img'),W=t==='auto'?118:120*Math.min(1,64/120*(im.naturalWidth||1)/(im.naturalHeight||1)),H=t==='auto'?118*(im.naturalHeight||6)/6/((im.naturalWidth||5)/2):Math.min(64,120*(im.naturalHeight||1)/(im.naturalWidth||1));/* lleva ese punto del premio al centro, un poco a la derecha para no taparlo con el dato */tr(cam,`translate(${zo>1.2?9:0}rem,${zo>1.2?-3:0}rem) scale(${zo}) translate(${((50-cx)/100*W).toFixed(2)}rem,${((50-cy)/100*H).toFixed(2)}rem)`);
   if(t==='auto'){/* Da dos vueltas al salir y luego gira hasta la vista que toca */const u=d-z.gr;let fr;if(k<=0)fr=4+72*(1-Math.pow(1-lim(u/3.2),3));else{const a=z.c[k-1][1][0],b=q[0];let D=((b-a)%36+36)%36;if(D>18)D-=36;fr=a+D*suave((d-z.ini-z.c[k][0]+.12)/.7)}
    const n=((Math.round(fr)%36)+36)%36;if(ps.j!==n){ps.j=n;x('.au').querySelectorAll('i').forEach((e,i)=>{const w=n-i*12,ok=w>=0&&w<12;e.style.visibility=ok?'':'hidden';if(ok)e.style.backgroundPosition=`${w%2*100}% ${(w/2|0)*20}%`})}}}
  /* Lo que suena, una cosa detrás de otra */
  const ya=(k,en,...s)=>{if(d>=en&&d<en+1.3&&una(k))suena(...s)};
  ya('c0',.02,'foro','corte',.45);ya('c1',.35,'foro','gp/'+Voz.anuncia[s.i],1);if(d>.35)hb=v.x;
  if(t==='cosa')ya('c2',z.gr,'foro','entra',.6);else{ya('c2',z.gr+.12,'foro',t,1);if(d>z.gr+.12&&d<z.ini&&una('c4'))Fiesta.tira(1)}
  ya('c3',z.ini,'foro','gp/'+z.a,1)}
 /* Uno por uno: el producto llega en grande con sus detalles y luego ocupa su lugar en el escenario */
 const TAPA={plinko:'.p4',tiempo:'.mini',reloj:'.art,.nno',golf:'.g5'},NUM=['Primer','Segundo','Tercer','Cuarto','Quinto'];
 function ensena(k){
  const P=r.querySelector('.pre'),s=esta===k&&ce<.3?G.sale(v):null,z=s&&G.voz(v,s),ya=s&&(z?d>z.fin&&s.i<s.n-1:d>.45);
  if(hb&&hb!==v.x){hb=0;suena('calla')}
  const con=!!z&&d<z.fin;if(con)presenta(s,z);cl(ps,'ve',con);if(z&&d>z.fin&&d<z.fin+1.5&&una('c5')){if(s.i===s.n-1){suena('foro','entra',.6);Fiesta.tira(2)}else suena('foro','sel',.7)}
  if(z&&s.i===s.n-1&&d>z.fin+.55&&d<z.fin+1.8&&una('c6'))suena('foro','gp/gp-4',1);
  if(esta===k&&TAPA[k]){const n=m.f==='exp'?0:s||m.f==='sale'?m.vi:99,L=[...ca.querySelectorAll(TAPA[k])],c=k==='reloj'?2:1;L.forEach((e,i)=>cl(e,'ocu',(i/c|0)>=n))}
  if(ya){pon(P,panel(s.p,v.e==='paq'?`${m.fi.length>1?`Paquete ${m.pk+1}. `:''}${NUM[s.i]} premio`:`${NUM[s.i]} artículo de ${s.n}`,5));
   if(!z&&d<1.5&&una('sa')){const t=s.p.tipo;if(t==='auto'){suena('foro','auto',1);Fiesta.tira(1)}else if(t==='viaje'){suena('foro','viaje',1);Fiesta.tira(1)}else suena('foro',v.e==='paq'?'entra':'sel',.8)}}
  P.classList.toggle('ve',!!ya)}
 /* Devuelve si el escenario tapa por completo el foro */
 function pinta(S_,v_,d_,now_){S=S_;v=v_;m=v.m;d=d_;now=now_;const t=performance.now()/1000,k=cual(v);if(k){carga(url(k));traeF(k)}
  /* De una vez, las hojas de correr de quienes todavía no pasan */
  if((!v.e||v.e==='sube'||v.e==='gana')&&v.x!==pidio){pidio=v.x;Q.gente(S).slice(0,30).forEach(q=>carga(`foro/corre/${Q.mono(S,v,q.p)}.webp?v=${V}`))}
  if(!nace){nace=1;arma(k)}
  if(T0===null&&k!==esta){T0=t;ce=0}
  if(T0!==null){const u=t-T0;if(k!==esta){if(u>.8&&ce<1)T0=t-.7*ce;else if(u>=.8){if(listo(k))arma(k);T0=t-.8}}const w=t-T0;ce=w<.74?w/.75:w<1||k!==esta?1:1-suave((w-1)/.8);if(w>1.85&&k===esta){T0=null;ce=0}}
  const tapa=esta!==''||ce>=1;r.classList.toggle('ve',esta!=='');
  /* La cortinilla entra por la izquierda, tapa, y sale por la derecha */
  if(co){const w=T0===null?-1:t-T0,ve=w>=0;if(co._v!==ve){co._v=ve;co.hidden=!ve}if(ve){const sale_=w>=1&&k===esta;te.forEach((e,i)=>{const z=sale_?suave((w-1-.07*(3-i))/.6):suave((w-.07*i)/.5);tr(e,`translateX(${(sale_?z*135:-135+z*135).toFixed(2)}%) skewX(-14deg)`)});const z=sale_?1-suave((w-1)/.3):suave((w-.28)/.34);tr(si,`scale(${(z*(1+.05*Math.sin(t*9))).toFixed(3)})`);const f=Math.floor(t*22)%24;si.style.backgroundPosition=`${f%6*20}% ${(f/6|0)/3*100}%`}}
  fo.style.visibility=ca.style.visibility=lu.style.visibility=esta?'':'hidden';if(esta)foquitos(t,m&&m.f==='fin'&&(m.g||m.w)&&d<7);
  if(esta&&esta===k){const l=k+'|'+(m?(m.p||'')+'|'+v.r+(Array.isArray(m.fi)?m.fi:''):v.x);if(llave!==l){llave=l;for(const z in on)delete on[z];pon(ca,A[k]())}M[k]()}
  const R=r.querySelector('.regla'),ex=esta&&esta===k&&m&&m.f==='exp';if(ex)pon(R,`<b>${JN[k]}</b>${JR[k]}`);R.classList.toggle('ve',!!ex&&ce<.3);
  ensena(k);
  /* El locutor dice el nombre del juego cuando aparece su cartel */
  if(ex&&ce<.3&&d<3.6)una('vo','foro','v-'+k,1);
  return tapa}
 return{inicia,pinta,panel,datos,letrero:()=>m&&v.m&&esta===cual(v)?letrero():null,cual,carga:()=>{Object.keys(IMG).forEach(k=>{carga(url(k));traeF(k)});carga(`foro/tiempo-luz.webp?v=${V}`)},get esta(){return esta},tem}
})();
