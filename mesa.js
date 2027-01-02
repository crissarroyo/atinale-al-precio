/* Los juegos del foro en el celular: lo que ve quien juega, quien dirige y quienes miran.
   h trae lo que necesita de app.js: el juego, quién soy, si dirijo, el teclado y cómo mandar una respuesta */
const Mesa=(()=>{
 let el={k:''};   // lo que se va escogiendo antes de mandarlo
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),bo=(x,t,c='',no)=>`<button class="${c}" data-m="${x}" ${no?'disabled':''}>${t}</button>`;
 /* Lo que más ayuda a adivinar, en renglones. Tocar cualquier producto (data-fi) abre su ficha completa; app.js la enseña */
 const datos=(id,n=3)=>{const L=Ficha.corta(id,n);return L.length?`<ul class="da">${L.map(([a,b])=>`<li><i>${esc(a)}:</i> ${esc(b)}</li>`).join('')}</ul>`:''},toque=p=>`data-fi="${p.id}" role="button" tabindex="0" aria-label="Ver los detalles de ${esc(p.nombre)}"`,ver='<u class="ver">Ver detalles</u>';
 const tarj=(p,ex='',n=3)=>`<div class="prod" ${toque(p)}><img src="${p.foto}?v=${window.VERF}" alt=""><div><b>${esc(p.nombre)}</b><span>${esc(p.det)}</span>${datos(p.id,n)}${ex}${ver}</div></div>`;
 const reloj=(m,now)=>{const s=Math.max(0,Math.ceil((m.hasta-now)/1000));return`<div class="crono ${s<=10?'ya':''}">${s}</div>`};
 const rue=p=>`<div class="rueda"><canvas id="rueda" width="640" height="654" data-p="${p}" role="img" aria-label="La rueda"></canvas></div><p class="rue-m" id="rueda-m" role="status"></p>`;
 /* Controles para contestar. p: por quién se contesta */
 function control(h,p,mia){
  const{S,v,d,now,N}=h,m=v.m,q=G.pide(v,d),r=G.resp(S,v),k=v.x+'|'+p,Tu=(a,b)=>mia?a:b;if(el.k!==k)el={k};
  if(q==='num'){const it=v.e==='paq'?null:m.it?.[m.i],rapido=m.k==='tiempo',u=rapido&&m.hi.at(-1);
   const arr=rapido?`${reloj(m,now)}${tarj(it)}${u?`<p class="pista ${u[1]>0?'mas':'men'}">${pesos(u[0])}<b>${u[1]>0?'Cuesta más':'Cuesta menos'}</b></p>`:m.bien?'<p class="pista mas"><b>¡Le atinaste! Ahora este</b></p>':''}`:it?`<p class="dice">Artículo ${m.i+1} de 3. ${m.i?`Van ${m.pos} de 25 pasos`:'Tienes 25 pasos'}</p>${tarj(it)}`:v.e==='paq'?`<p class="dice">${Tu('Tu paquete','El paquete de '+N(p))}: ¿cuánto suman los tres?</p>${lista(m.pq[m.f==='of1'?0:1])}`:'';
   return{c:arr,t:rapido&&r!==undefined?'<p class="tip cen">Un segundo…</p>':h.teclado(p,mia,r)}}
  if(q==='dos'){if(r!==undefined)return{c:`<p class="dice">Listo. ¿A cuántos les ${Tu('atinaste','atinó')}?</p>`};el.s??=[];const falta=[0,1,2,3].filter(i=>el.s[i]===undefined).length;
   return{c:`<p class="dice">Cada uno trae dos precios. Toca <b>el de verdad</b></p>${m.it.map((p2,i)=>`<div class="par"><img ${toque(p2)} src="${p2.foto}?v=${window.VERF}" alt=""><b ${toque(p2)}>${esc(p2.nombre)}<small>${esc(Ficha.uno(p2.id))}</small></b><u class="ver" ${toque(p2)}>Ver</u><div>${m.op[i].map((x,j)=>bo(`dos.${i}.${j}`,pesos(x),el.s[i]===j?'on':'')).join('')}</div></div>`).join('')}`,a:bo('mdos',falta?`Te ${falta>1?'faltan':'falta'} ${falta}`:'Mandar los cuatro','xl',falta)}}
  if(q==='col'){if(r!==undefined)return{c:'<p class="dice">Ahí va la ficha</p>'};return{c:`<p class="dice">${Tu('Te','Le')} ${m.fi>1?`quedan ${m.fi} fichas`:'queda 1 ficha'}. ¿Desde dónde ${Tu('la sueltas','la suelta')}?</p>${m.gan?`<p class="tip">${Tu('Llevas','Lleva')} ${pesos(m.gan)}</p>`:''}<div class="cols">${Array.from({length:9},(_,i)=>bo('col.'+(i+1),i+1,el.c===i+1?'on':'')).join('')}</div>`,a:bo('mcol',el.c?`¡Soltar en ${el.c}!`:'Escoge un lugar','xl',!el.c)}}
  if(q==='orden'){el.o??=[...m.as];const o=el.o;return{c:`${reloj(m,now)}<p class="dice">${m.ac===null?'Toca dos precios para cambiarlos de lugar':`<b>${m.ac}</b> ${m.ac===1?'está bien':'están bien'}. Cambia otros`}</p><div class="cua4">${m.it.map((p2,i)=>`<div><img ${toque(p2)} src="${p2.foto}?v=${window.VERF}" alt=""><b ${toque(p2)}>${esc(p2.nombre)}${ver}</b>${bo('cam.'+i,pesos(m.et[o[i]]),el.p===i?'on':'')}</div>`).join('')}</div>`,a:bo('mor',r!==undefined?'Un segundo…':'¡Jalar la palanca!','xl',r!==undefined)}}
  if(q==='fila'){if(r!==undefined)return{c:`<p class="dice">Listo. ¿Cuántos ${Tu('acomodaste','acomodó')} bien?</p>`};el.f??=[];const n=el.f.length;
   return{c:`<p class="dice">${n?n<5?'¿Cuál sigue de precio?':'Del más barato al más caro':'Toca primero el <b>más barato</b>'}</p><div class="fil">${m.it.map((p2,i)=>{const k=el.f.indexOf(i);return`<div class="fi5 ${k>=0?'on':''}"><img ${toque(p2)} src="${p2.foto}?v=${window.VERF}" alt=""><u class="ver" ${toque(p2)}>Ver</u><button data-m="fi.${i}"><b>${esc(p2.nombre)}<small>${esc(Ficha.uno(p2.id))}</small></b><i>${k>=0?k+1:''}</i></button></div>`}).join('')}</div>`,a:bo('mfi',n<5?`Te ${5-n>1?'faltan':'falta'} ${5-n}`:'Mandar el orden','xl',n<5)}}
  if(q==='putt'){if(r!==undefined)return{c:'<p class="dice">Ahí va…</p>'};const pe=m.ti?1750:1950;el.dl??=((now-v.t)/1000+pe/4000).toFixed(2);const w=TINO[m.li]*50;
   return{c:`<p class="dice">${m.ti?Tu('Te queda','Le queda')+' <b>un tiro</b>':`${Tu('Tiras','Tira')} desde la raya <b>${m.li}</b> de 5`}. Pégale cuando la marca pase por lo verde.</p><div class="puti"><u style="left:${50-w}%;width:${2*w}%"></u><i style="animation-duration:${pe/2}ms;animation-delay:-${el.dl}s"></i></div>`,a:bo('putt','¡Pegarle!','alto')}}
  if(q==='alto'){if(r!==undefined)return{c:'<p class="dice">¡Alto!</p>'};const va=now>=m.ini;return{c:`<p class="dice">${Tu('Mira','Que mire')} la tele. Para la ventana cuando crea${Tu('s','')} que el precio está adentro.</p>${tarj(m.pz)}`,a:bo('alto',va?'¡ALTO!':'Prepárate…','alto',!va)}}
  if(q==='fruta')return{c:`<p class="dice">${r?`${Tu('Escogiste','Escogió')} ${r==='m'?'el melón':'la sandía'}`:'¿Cuál es el precio de verdad? El otro es inventado'}</p>${tarj(m.pz)}`,a:`<div class="fru">${[['m','Melón'],['s','Sandía']].map(([z,t])=>`<button class="${z}${r===z?' on':''}" data-m="res.${z}" style="--l:${pesos(m.op[z]).length}"><small>${t}</small>${pesos(m.op[z])}</button>`).join('')}</div>`};
  if(q==='gira'){const va=G.lee(r)?.w!==undefined||r===1;return{c:`<p class="turno ya"><small>${m.des?'Desempate':G.tot100(m.ti[p])?`${Tu('Llevas','Lleva')} ${G.tot100(m.ti[p])}`:'La ruleta'}</small><b>${va?'¡Ahí va!':Tu('¡Te toca girar!','Gira '+N(p))}</b></p>${rue(p)}${va?'':'<p class="tip cen">Acomódala donde quieras y lánzala con el dedo. Mientras más fuerte, más vueltas da.</p>'}`,a:va?'':bo('gira','Girar con un toque','lig')}}
  if(q==='otra')return{c:`<p class="turno"><small>${Tu('Llevas','Lleva')}</small><b>${G.tot100(m.ti[p])}</b></p>`,a:r!==undefined?'<p class="tip">Un segundo…</p>':bo('rnum.1','Girar otra vez','xl')+bo('rnum.0',Tu('Me quedo así','Se queda así'),'sec xl')};
  if(q==='pasa')return{c:`<p class="dice">${Tu('Tú escoges','Escoge '+N(p))}. El otro paquete no se ve hasta el final.</p><div class="apila">${m.pq[0].map(p2=>tarj(p2)).join('')}</div>`,a:r!==undefined?'<p class="tip">Un segundo…</p>':bo('res.j',Tu('Juego este paquete','Juega este paquete'),'xl')+bo('res.p',Tu('Lo paso y juego el otro','Lo pasa y juega el otro'),'sec xl')};
  return{}}
 const lista=L=>`<div class="tres">${L.map(p=>`<div ${toque(p)}><img src="${p.foto}?v=${window.VERF}" alt=""><b>${esc(p.nombre)}</b><small>${esc(Ficha.uno(p.id))}</small>${ver}</div>`).join('')}</div>`;
 /* Lo que se está enseñando, uno por uno */
 const ensena=(v,d)=>{const s=G.sale(v),z=G.voz(v,s);if(z&&d<z.gr)return`<p class="turno ya"><small>${v.m.fi.length>1?`Paquete ${v.m.pk+1}`:'El Gran Paquete'}</small><b>${['Primer','Segundo','Tercer'][s.i]} premio</b></p><p class="dice cen">Mira la tele…</p>${s.i?lista(s.L.slice(0,s.i)):''}`;return`<p class="dice">${v.e==='paq'?`${v.m.fi.length>1?`Paquete ${v.m.pk+1}, premio`:'Premio'}`:'Artículo'} <b>${s.i+1} de ${s.n}</b></p>${tarj(s.p,'',4)}<p class="tip cen">Tócalo para ver todos sus detalles.</p>${s.i?lista(s.L.slice(0,s.i)):''}`};
 /* Lo que toca un dedo mientras escoge. Devuelve la respuesta cuando ya está completa */
 function toca(id,h){
  const[k,a,b]=id.split('.'),m=h.v.m;
  if(k==='dos'){el.s??=[];el.s[+a]=+b;return}if(k==='col'){el.c=+a;return}
  if(k==='cam'){const i=+a;if(el.p===undefined)el.p=i;else{if(el.p!==i)[el.o[el.p],el.o[i]]=[el.o[i],el.o[el.p]];el.p=undefined}return}
  if(k==='fi'){const i=+a,z=el.f.indexOf(i);if(z>=0)el.f.length=z;else if(el.f.length<5)el.f.push(i);return}if(k==='mfi')return el.f.join('');if(k==='putt')return Math.round(1000*G.apunta(h.v,h.now));
  if(k==='mdos')return[0,1,2,3].map(i=>el.s[i]).join('');if(k==='mcol')return el.c;if(k==='mor'){el.p=undefined;return el.o.join('')}
  if(k==='alto')return Math.round(Math.min(1,Math.max(0,(h.now-m.ini)/m.dur/1000))*1000);
  if(k==='res')return a;if(k==='rnum')return+a;if(k==='gira')return Rueda.toque(h.v,h.S)}
 /* Un renglón que cuenta en qué va, para quien mira y para quien dirige */
 function cuenta(h){
  const{S,v,d,N,Y}=h,m=v.m,f=m.f,g=p=>p===Y?'tú':N(p);
  if(v.e==='rul'){if(f==='exp')return'<p class="dice">Ahora sigue la ruleta</p>';const p=m.ord[m.i];if(f==='fin')return`<p class="turno ya"><small>Va al Gran Paquete</small><b>${m.w===Y?'¡Tú!':N(m.w)}</b></p>`;if(f==='gira'&&p===Y){const l=G.giro(S,v,h.now).lle,t=G.tot100(m.ti[p]),cien=l&&t===100&&!m.des;return`<p class="turno ya"><small>${cien?'¡Cien exactos! Ganas':l?(t>100?'Te pasaste':'Llevas'):'La ruleta'}</small><b>${cien?'+'+pesos(BONO.cien):l?t:'¡Ahí va!'}</b></p>${rue(p)}`}return`<p class="dice">${f==='gira'?(!G.giro(S,v,h.now).lle?'Está girando la rueda…':`${N(p)} lleva <b>${G.tot100(m.ti[p])}</b>`):`Le toca a <b>${N(p)}</b>`}</p>${f==='gira'&&(h.A||p===Y)?rue(p):''}${f==='gira'&&G.tot100(m.ti[p])===100&&!m.des&&G.giro(S,v,h.now).lle?`<p class="turno ya"><small>¡Cien exactos!</small><b>+${pesos(BONO.cien)}</b></p>`:''}`}
  if(f==='sale')return ensena(v,h.d);
  if(v.e==='paq'){const ve=f==='ve1'||f==='of1'||f==='of2'?lista(m.pq[f==='of2'?1:0]):'';if(f==='exp')return`<p class="dice">${m.fi.map(p=>`<b>${N(p)}</b>`).join(' y ')} ${m.fi.length>1?'juegan':'juega'} por el Gran Paquete</p>`;
   if(f==='fin')return m.w?`<p class="turno ya"><small>${m.doble?'¡Los dos paquetes!':'Ganó el Gran Paquete'}</small><b>${m.w===Y?'¡Tú!':N(m.w)}</b></p><p class="dice">Se lleva <b>${pesos(m.va+(m.ex||0))}</b>${m.ex?`, con ${pesos(m.ex)} por atinarle al peso`:''}</p>`:'<p class="dice">Nadie se lleva el Gran Paquete</p>';
   if(m.du)return m.du.slice(0,m.fi.length).map((p,i)=>`<p class="dice">${N(p)}: ${m.of[i]!=null?`dijo <b>${pesos(m.of[i])}</b>`:'paquete '+(i+1)}${m.prs[i]!==undefined?`, cuesta <b>${pesos(m.prs[i])}</b>`:''}</p>`).join('')+(f==='of1'||f==='of2'?`<p class="dice"><b>${N(G.turno(v))}</b> le pone precio a su paquete</p>`:'')+ve;return f==='ve1'?`<p class="dice"><b>${N(G.turno(v))}</b> escoge si juega el primer paquete o lo pasa</p>${ve}`:''}
  const p=m.p;if(f==='pres')return`<p class="dice"><b>${N(p)}</b> juega por</p>${tarj(m.pz)}`;if(f==='exp')return`<p class="turno ya"><small>${p===Y?'¡Te toca!':'Juega '+N(p)}</small><b>${JN[m.k]}</b></p><p class="tip cen">${JR[m.k]}</p>`;
  if(f==='fin')return`<p class="turno ${m.g?'ya':''}"><small>${JN[m.k]}</small><b>${m.va?(p===Y?'¡Ganaste ':N(p)+' ganó ')+pesos(m.va)+(p===Y?'!':''):p===Y?'Esta vez no':N(p)+' no ganó'}</b></p>${m.pzp?`<p class="dice">El premio cuesta <b>${pesos(m.pzp)}</b></p>`:''}`;
  if(f==='sube'&&m.k==='montana')return`<p class="dice">${p===Y?'Dijiste':N(p)+' dijo'} <b>${pesos(m.of[m.i])}</b>${d>G.sube(m)-.6?`. Cuesta <b>${pesos(m.prs[m.i])}</b>`:'<br>A ver hasta dónde sube…'}</p>${d>G.sube(m)-.6?`<p class="dice">${m.cae?'¡Se cayó!':`Va en el paso <b>${m.pos}</b> de 25`}</p>`:''}`;
  if(f==='revisa'){const ya=d>JT.fila*(Math.min(4,m.li)+1)+.8;return`<p class="dice">${ya?`${p===Y?'Acomodaste':N(p)+' acomodó'} <b>${m.li}</b> ${m.li===1?'seguido':'seguidos'}. ${m.li>3?'¡Tira de cerquita!':m.li?'Tira desde la raya '+m.li:'Tira desde el principio'}`:'Revisando el orden…'}</p>`}
  if(f==='rueda')return`<p class="dice">${d<JT.rueda?'Va rodando…':m.den?'<b>¡Entró!</b>':m.ti<2?'No entró. Queda un tiro':'No entró'}</p>`;
  if(f==='fichas')return`<p class="dice">${d>JT.tablero*4+.6?`${p===Y?'Tienes':'Tiene'} <b>${m.fi} ${m.fi>1?'fichas':'ficha'}</b>`:'Revisando los precios…'}</p>`;
  if(f==='tira'&&m.k==='golf')return`<p class="dice"><b>${N(p)}</b> va a tirar. ${m.ti?'Es el último tiro':'Tiene dos tiros'}</p>`;if(f==='tira')return`<p class="dice">${m.cae&&d<5.4?'Va cayendo…':`Lleva <b>${pesos(m.gan)}</b>`}</p>`;if(f==='alto')return'<p class="dice">¿Quedó adentro el precio?</p>';
  return`<p class="dice">Está jugando <b>${N(p)}</b></p>${m.k==='tiempo'||m.k==='reloj'?reloj(m,h.now):''}${m.k==='montana'||m.k==='tiempo'?tarj(m.it[m.i]):m.it?lista(m.it):''}`}
 /* La pantalla de quien juega, en chiquito, para que quien dirige vea lo mismo */
 function celu(h,p,q){
  const{S,v,N,d}=h,m=v.m,r=G.resp(S,v),x=r!==undefined&&q!=='dos'&&q!=='orden'&&q!=='gira'?{c:''}:control(h,p,true);let in_=x.c||'';
  if(q==='num')in_+=r!==undefined?`<div class="tag ya"><small>Mandó</small><b>${pesos(r)}</b></div>`:'<p class="escr">Escribiendo su precio<i></i><i></i><i></i></p>';
  else if(q==='gira');
  else if(r!==undefined)in_=q==='dos'&&typeof r==='string'?`<ul class="esco">${m.it.map((z,i)=>`<li><span>${esc(z.nombre)}</span><b>${pesos(m.op[i][+r[i]])}</b></li>`).join('')}</ul>`:q==='fruta'?`<p class="dice">Escogió <b>${r==='m'?'el melón':'la sandía'}</b>, ${pesos(m.op[r])}</p>`:q==='fila'?`<ol class="esco">${[...r].map(i=>`<li><span>${esc(m.it[+i]?.nombre)}</span></li>`).join('')}</ol>`:q==='orden'?in_:'<p class="dice">¡Listo!</p>';
  else if(x.a&&q!=='dos'&&q!=='fila'&&q!=='col')in_+=x.a;
  return`<section class="cel"><p class="cel-t">${h.mono(p)}<span>La pantalla de <b>${N(p)}</b></span></p><div class="cel-p" inert>${in_}</div>${h.org?`<button class="sec" data-por="${p}">${r!==undefined&&['num','fruta','dos','fila'].includes(q)?'Corregir':'Contestar'} por ${N(p)}</button>`:''}</section>`}
 /* Todo lo que se pinta. Devuelve c (arriba), t (teclado), a (botones) y o (lo demás) */
 function pinta(h){
  const{S,v,A,Y,d,por,now}=h,m=v.m,p=G.turno(v),q=G.pide(v,d);let c='',t='',a='',o='';
  const mia=p===Y&&!!q&&!A,sin=p&&!S.gente?.[p]?.u,yo=A&&p&&!!q&&(sin||h.org&&por===p||p===Y);
  if(mia||yo){const x=control(h,p,mia||p===Y);c=(yo?`<p class="cel-t">${h.mono(p)}<span>Contestas por <b>${h.N(p)}</b></span></p>`:'')+(x.c||'');t=x.t||'';a=x.a||'';if(yo&&!sin&&p!==Y)o='<button class="lig" data-por="">Que conteste en su celular</button>'}
  else if(A&&p&&q)c=celu(h,p,q);else if(!(A&&['pres','exp','sale'].includes(m.f)))c=cuenta(h);
  if(A){const b=G.boton(S,v,now);if(b&&b.no&&b.e){if(!yo)a=`<p class="esp">Esperando a ${h.N(p)}</p>`}else if(b)a=(q==='num'||!a?'':a)+h.B('m',b.t,'xl',b.no)+(b.salta?h.B('callar','Saltar la voz','lig'):'')}
  return{c,t,a,o,yo}}
 /* Lo que ha ganado cada quien */
 const premios=(v,N,mono)=>{const T=Object.entries(v.tot).sort((a,b)=>b[1]-a[1]);return T.length?`<section class="caja"><h2>${v.e==='fin'?'Lo que ganaron':'Lo que llevan ganado'}</h2><ul class="res">${T.map(([p,n])=>`<li>${mono(p)}<span>${N(p)}${v.bon[p]?`<small>con ${pesos(v.bon[p])} de bono</small>`:''}</span><b>${pesos(n)}</b></li>`).join('')}</ul></section>`:''};
 return{pinta,toca,premios,tarj,toque}
})();
