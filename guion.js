/* La chuleta de quien dirige: qué decir en voz alta en cada momento, y los precios que solo esa persona ve.
   di(h) regresa los renglones para leer; secreto(h), la tarjeta con los precios. h trae lo mismo que Mesa */
const Guion=(()=>{
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),y=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' y '+L.at(-1);
 /* Explicación completa de cada juego, en pasos cortos */
 const EXP={
  montana:n=>[`${n}, tu monito va a subir La Montaña Siniestra. Tiene 25 escalones.`,'Te enseño tres artículos, uno por uno, y me dices cuánto cuesta cada uno.','Por cada peso que te equivoques, sube un escalón. Si pasa del 25, se cae. Si aguanta los tres, te llevas el premio.'],
  plinko:n=>[`${n}, vas a jugar Plinko. Ya tienes una ficha segura.`,'Hay cuatro artículos. Cada uno trae dos precios: uno es el bueno y el otro es inventado. Escoge el bueno.','Por cada uno que le atines ganas otra ficha. Luego las sueltas desde arriba, y el centro vale diez mil pesos.'],
  tiempo:n=>[`${n}, hay dos premios y tienes un minuto.`,'Di un precio. Yo te contesto «más» si cuesta más, o «menos» si cuesta menos.','Sigue diciendo precios hasta que le atines exacto. Los que saques, te los llevas.'],
  reloj:n=>[`${n}, son cuatro premios y cuatro precios revueltos.`,'Acomoda cada precio con su premio y jala la palanca.','La máquina solo te dice cuántos están bien, no cuáles. Tienes 45 segundos.'],
  zona:n=>[`${n}, una ventana va subiendo por la escala de precios.`,'Cuando creas que el precio del premio quedó adentro, grita «¡alto!» y toca el botón.','Solo hay una oportunidad.'],
  melon:n=>[`${n}, el premio tiene dos precios: uno en el melón y otro en la sandía.`,'Uno es el precio de verdad y el otro es inventado.','Si escoges el de verdad, te llevas el premio.'],
  golf:n=>[`${n}, si la metes en el hoyo, te llevas el auto.`,'Primero acomoda cinco artículos, del más barato al más caro.','Mientras más seguidos aciertes, más cerquita tiras. Tienes dos tiros.'],
  rul:(n,L)=>[`Van a girar ${y(L)}. Quien se acerque más a 100 sin pasarse va al Gran Paquete.`,'Cada quien puede girar una o dos veces. Si gira dos, se suman.','Cada quien acomoda la rueda en su celular y la lanza con el dedo.',`Con 100 exactos te llevas ${pesos(BONO.cien)} más.`],
  paq:(n,L)=>L.length>1?[`¡Llegamos al Gran Paquete! Juegan ${y(L)}.`,`Van a salir tres premios, uno por uno, y ${L[0]} decide si juega ese paquete o lo pasa.`,'Cada quien dice cuánto suma su paquete. Gana quien se acerque más sin pasarse. Si falla por mil pesos o menos, se lleva los dos.',`Y si le atina al peso, gana ${pesos(BONO.paq)} más.`]:[`¡Llegamos al Gran Paquete! Juega ${L[0]}.`,'Van a salir tres premios, uno por uno. Di cuánto suman, sin pasarte.','Si te acercas lo suficiente, te llevas todo.']};
 const hab=(p,n)=>esc(Ficha.habla(p.id,n)),ORD=['Primer','Segundo','Tercer','Cuarto','Quinto'];
 /* Al enseñar uno por uno: qué es y sus detalles */
 const presenta=v=>{const s=G.sale(v),p=s.p,u=s.i===s.n-1,q=v.e==='paq'?`${v.m.fi.length>1&&!s.i?`${v.m.pk?'Segundo':'Primer'} paquete. `:''}${u?'Y el último premio':ORD[s.i]+' premio'}`:u?'Y el último artículo':ORD[s.i]+' artículo';return[`${q}: ${p.tipo==='auto'?'¡Un autooooo! ':''}¡${esc(p.nombre)}!${p.tipo==='auto'?` ${esc(p.det)}.`:''}`,hab(p,4)]};
 function di(h){
  const{S,v,d,N,mismos,rondas}=h,e=v.e,m=v.m,R=Q.gente(S).length,nom=v.p&&esc(v.p.nombre);
  if(!e)return R?['¡Bienvenidos a Atínale al Precio! ¿Ya están todos?','Voy a llamar a cuatro personas, una por una. Quien escuche su nombre, ¡que pase a su atril!'].map((x,i)=>i&&R<4?'Voy a llamarlos uno por uno. Quien escuche su nombre, ¡que pase a su atril!':x):['¡Bienvenidos a Atínale al Precio!','Saquen su celular, escaneen el código de la tele y escriban su nombre.'];
  if(e==='fin')return['¡Y eso fue todo! Un aplauso para todos.','¿Quién quiere la revancha?'];
  if(e==='sube'){const en=Q.en(v),F=Q.faltan(S,v),lleno=Q.libre(v)<0||!F.length;const de=v.ult&&S.gente?.[v.ult]?N(v.ult):'';if(v.i==null&&v.reg===2)return[`¡Todos de regreso en ${en.length>1?'los atriles':'el atril'}! Esta es la ronda ${v.r}.`,'Vamos con otro producto.'];if(v.i==null&&v.reg)return[`¡De regreso en los atriles! Esta es la ronda ${v.r}.`,`${de?`${de} ya jugó y dejó libre su atril. `:''}¿Quién sigue? ¡Que suene ese nombre!`];if(v.i!=null&&v.az&&d<TMP.sorteo)return['¿Quién sigue? ¡Que suene ese nombre!'];if(v.i!=null&&(!lleno||d<(v.az?TMP.sorteo:TMP.llama)+TMP.sube+Q.tz(v)))return[`¡${N(v.a[v.i])}, baja corriendo! ¡Al atril ${v.i+1}!`];if(lleno)return v.r<2?[`¡Ya están ${en.length>1?'todos en su atril':'listos'}! Va a salir un producto y cada quien dice cuánto cuesta en la tienda.`,'Gana quien se acerque más <b>sin pasarse</b>. Quien gane pasa a jugar por algo más grande.',`Si le atina al peso, se lleva ${pesos(BONO.atril)} más.`]:['¡Ya están completos! Vamos con otro producto.'];return['¿Quién sigue? ¡Que suene ese nombre!']}
  if(e==='prod')return v.vu>1?[`Todos se pasaron. Cuesta menos de ${pesos(v.tope)}.`,'Escriban otro precio, más bajito.']:[`¡${nom}!`,hab(v.p,3),'¿Cuánto cuesta? Escriban su precio en el celular. Cerquita, pero sin pasarse.'];
  if(e==='ofre'){const L=Q.en(v).filter(p=>v.o[p]).map(p=>`${N(p)} dijo ${pesos(v.o[p][0])}`);return[`${y(L)}.`,'¿Quién le atinó? El precio es…']}
  if(e==='pasados')return[`¡Todos se pasaron! Cuesta menos de ${pesos(v.min)}.`,'Van a escribir otra vez.'];
  if(e==='gana')return d<TMP.gana-1?['Y el precio es…']:[`¡Cuesta ${pesos(v.pr.precio)}! ${N(v.w)} dijo ${pesos(v.o[v.w][0])}${Q.exacto(v.o[v.w][0],v.pr.precio)?`, ¡exacto! Se lleva ${pesos(BONO.atril)} más`:''}.`,`${N(v.w)}, ¡pásale al foro!`];
  if(!m)return[];const n=N(m.p),f=m.f,L=(e==='rul'?m.todos:e==='paq'?m.fi:[]).map(N);
  if(f==='sale'){const s=G.sale(v),z=G.voz(v,s);if(!z)return presenta(v);const pq=v.m.fi.length>1&&!s.i?`${v.m.pk?'segundo':'primer'} paquete`:'';return d<z.listo?[`${pq?`¡Vamos con el ${pq}! `:''}¡El ${ORD[s.i].toLowerCase()} premio! Escuchen bien.`]:s.i<s.n-1?[`¡${esc(s.p.nombre)}! ¿Cuánto creen que cueste?`,'¡Vamos a ver qué más trae!']:[`¡${y(s.L.map(p=>esc(p.nombre)))}!`,'Todo eso trae el paquete.']}
  if(e==='rul'){if(f==='exp')return EXP.rul('',L);const q=N(m.ord[m.i]),t=G.tot100(m.ti[m.ord[m.i]]);if(f==='fin')return[`¡${N(m.w)} va al Gran Paquete!`,h.luego==='ronda'?'¡Todos de regreso a los atriles!':'¡Llegó la hora del Gran Paquete!'];return f==='tira'?[m.des?`Hay empate. ${q}, gira una vez.`:t?`${q}, llevas ${t}. ¡Gira otra vez!`:`${q}, ¡gira la rueda!`]:f==='otra'?[`${q}, llevas ${t}. ¿Giras otra vez o te quedas?`]:['¿En cuánto va a caer?']}
  if(e==='paq'){const[a,b]=(m.du||m.fi).map(N);return{exp:()=>EXP.paq('',m.fi.map(N)),ve1:()=>[`Estos son los premios: ${y(m.pq[0].map(p=>esc(p.nombre)))}.`,`${N(m.fi[0])}, ¿lo juegas o lo pasas?`],of1:()=>[`${a}, ¿cuánto suman estos tres premios?`],of2:()=>[`Este paquete trae ${y(m.pq[1].map(p=>esc(p.nombre)))}.`,`${b}, ¿cuánto suman?`],cierre:()=>['Ya están las ofertas. Vamos a ver los precios.'],r1:()=>[m.prs[0]<m.of[0]?`¡Se pasó! Cuesta ${pesos(m.prs[0])}.`:`Cuesta ${pesos(m.prs[0])}. Le faltaron ${pesos(m.prs[0]-m.of[0])}.`],r2:()=>[m.prs[1]<m.of[1]?`¡Se pasó! Cuesta ${pesos(m.prs[1])}.`:`Cuesta ${pesos(m.prs[1])}. Le faltaron ${pesos(m.prs[1]-m.of[1])}.`],fin:()=>m.w?[`¡${N(m.w)} se lleva ${m.doble?'los dos paquetes':'el Gran Paquete'}!`,...(m.ex?[`¡Y le atinó al peso! Son ${pesos(m.ex)} más.`]:[]),'¡Un aplauso!']:['Esta vez nadie se lo llevó. ¡Un aplauso de todos modos!']}[f]?.()||[]}
  if(f==='pres')return m.pz.tipo==='auto'?[`${n}, vas a jugar por… ¡Un autooooo!`,`${esc(m.pz.nombre)}. ${esc(m.pz.det)}.`,hab(m.pz,4)]:[`${n}, vas a jugar por esto: ¡${esc(m.pz.nombre)}!`,hab(m.pz,4)];
  if(f==='exp')return EXP[m.k](n);
  if(f==='fin'){const s=h.luego==='rul'?'Ya se jugaron tres juegos. ¡Vamos a la ruleta!':'¡Todos de regreso a los atriles!';return[m.va?`¡${n} ganó ${pesos(m.va)}! ¡Un aplauso!`:`¡Casi, ${n}! Un aplauso.`,s]}
  const it=m.it?.[m.i];return({
   montana:{juega:()=>[`${n}, ¿cuánto cuesta ${esc(it?.nombre)}?`,it?hab(it,3):'',m.i?`Llevas ${m.pos} escalones de 25.`:'Acuérdate: cada peso de diferencia es un escalón.'],sube:()=>[`Dijo ${pesos(m.of.at(-1))}. ¡A ver hasta dónde sube!`]},
   plinko:{precios:()=>['Cada artículo trae dos precios. ¿Cuál es el bueno?','¡El público puede ayudar!'],fichas:()=>['Vamos a ver cuántas fichas ganó.'],tira:()=>[m.fi?`Te ${m.fi>1?`quedan ${m.fi} fichas`:'queda una ficha'}. ¿Desde dónde la sueltas?`:'¡Se acabaron las fichas!']},
   tiempo:{juega:()=>[`¿Cuánto cuesta ${esc(it?.nombre)}? ¡Rápido!`,'*Cada vez que conteste, lee fuerte lo que salga: «¡más!» o «¡menos!».']},
   reloj:{juega:()=>['¡Corre! Acomoda los precios y jala la palanca.',m.ac===null?'':`Tiene ${m.ac} bien. ¡Cambia otros!`]},
   zona:{sube:()=>['La ventana va subiendo… ¿Ya? ¿Ya?','¡Tú dices «alto»!'],alto:()=>['¡Alto! ¿Habrá quedado adentro?']},
   melon:{elige:()=>[`¿Cuánto cuesta: ${pesos(m.op?.m)} o ${pesos(m.op?.s)}?`,'¿Con melón o con sandía?']},
   golf:{ordena:()=>['Del más barato al más caro. ¿Cuál va primero?'],revisa:()=>[d<JT.fila*(Math.min(4,m.li)+1)+.8?'Vamos a ver cuántos acomodó bien.':!m.li?'Ninguno en su lugar. Tira desde la orilla.':`¡${m.li===1?'Uno seguido':m.li+' seguidos'}! ${m.li>3?'Tira de cerquita':'Tira desde la raya '+m.li}.`],tira:()=>[m.ti?'¡Queda un tiro! Con calma.':'Es tu tiro. ¡Dale cuando pase por lo verde!'],rueda:()=>[d<JT.rueda+.3?'¡Ahí va la bolita!':m.den?'¡Entró! ¡Se lleva el auto!':m.ti>1?'No entró. ¡Un aplauso por el intento!':'No entró, ¡pero queda un tiro!']}}[m.k]?.[f]?.()||[]).filter(Boolean)}

 /* Los precios, siempre a la vista de quien dirige */
 const tj=(p,pr,ex='')=>`<div class="sec1" ${Mesa.toque(p)}><img src="${p.foto}?v=${window.VERF}" alt=""><div><span>${esc(p.nombre)}</span><b>${pesos(pr)}</b>${ex}</div></div>`,rg=(p,pr)=>`<li ${Mesa.toque(p)}><img src="${p.foto}?v=${window.VERF}" alt=""><span>${esc(p.nombre)}</span><b>${pesos(pr)}</b></li>`;
 function secreto(h,p0){
  const{v,P}=h,m=v.m,pr=q=>P.find(z=>z.id===q.id)?.precio;if(!P)return'';
  const ya=v.e==='gana'&&h.d>TMP.gira+1||v.m?.f==='fin',caja=(t,x)=>`<section class="secr"><p>${t}${ya?'':' <i>solo lo ves tú</i>'}</p>${x}</section>`;
  if(p0)return caja('Sigue este producto',tj(p0,p0.precio,'<button class="lig" data-ac="otrop">Cambiar</button>'));
  if(v.p)return caja('El precio',tj(v.p,pr(v.p)));if(!m)return'';
  if(m.f==='sale'){const s=G.sale(v);return caja('El precio',tj(s.p,pr(s.p)))}
  if(v.e==='paq')return m.f==='exp'?'':caja('Lo que suman',m.pq.slice(0,m.fi.length>1?2:1).map((L,i)=>`<ul class="sec3"><li class="t"><span>Paquete ${i+1}</span><b>${pesos(Math.round(L.reduce((a,q)=>a+pr(q),0)*100)/100)}</b></li>${i===(m.f==='of2'||m.f==='r2'?1:0)?L.map(q=>rg(q,pr(q))).join(''):''}</ul>`).join(''));
  if(v.e!=='j')return'';const pz=m.pz?rg(m.pz,pr(m.pz)):'';
  if(m.k==='montana'&&m.f!=='pres'&&m.f!=='exp'&&m.f!=='fin')return caja('El precio',tj(m.it[m.i],pr(m.it[m.i])));
  if(m.k==='tiempo')return caja(m.f==='juega'?'El precio':'Los precios',m.f==='juega'?tj(m.it[m.i],pr(m.it[m.i])):`<ul class="sec3">${m.it.map(q=>rg(q,pr(q))).join('')}</ul>`);
  if(m.k==='plinko')return m.f==='tira'||m.f==='fin'?'':caja('Los precios buenos',`<ul class="sec3">${m.it.map(q=>rg(q,pr(q))).join('')}</ul>`);
  if(m.k==='reloj')return caja('Los precios buenos',`<ul class="sec3">${m.it.map(q=>rg(q,pr(q))).join('')}</ul>`);
  if(m.k==='melon'&&m.f!=='pres')return caja(`El bueno es <b>${m.op.m===pr(m.pz)?'el melón':'la sandía'}</b>`,tj(m.pz,pr(m.pz)));
  if(m.k==='golf'&&m.f==='ordena')return caja('El orden bueno',`<ul class="sec3">${[...m.it].sort((a,b)=>pr(a)-pr(b)).map(q=>rg(q,pr(q))).join('')}</ul>`);
  return caja('El premio',tj(m.pz,pr(m.pz)))}
 return{di,secreto}
})();
if(typeof module!=='undefined')module.exports={Guion};
