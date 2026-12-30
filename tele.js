/* Pantalla de la tele: hace el juego, enseña el código para entrar y sigue la partida. Desde aquí no se juega */
(async()=>{
 const $=i=>document.getElementById(i),VER=(document.currentScript.src.match(/v=(\d+)/)||[])[1];
 /* Al Chromecast se manda pantalla.html, que trae esta página en un marco: allá se enciende sola y obedece a la computadora */
 const DENTRO=parent!==self&&/[?&]marco/.test(location.search),ENVIA=!DENTRO&&'PresentationRequest'in window;let con=null,tv=null;
 let db=null,S=null,J=limpia(location.hash.slice(1))||(DENTRO?'':LS.get('tele-j','')),on=DENTRO||!!SS.get('tele-on');
 /* Sonido */
 let son=null,mu=LS.get('tele-mu',true),fx=LS.get('tele-fx',true),vol=LS.get('tele-vol',80);
 /* La clave para dirigir: solo sale en esta pantalla y cambia cada vez que se usa o que alguien falla */
 let clave='',fallas=0;const otraClave=()=>{clave=String(1000+azar(9000));fallas=0;LS.set('tele-cl',J+clave)};
 const oye=()=>son&&(DENTRO||!document.hidden),suena=(k,...a)=>{if(oye())try{son[k](...a)}catch(e){console.warn(e)}},cama=(v,k='sala')=>{if(son)son.cama(k,v)};
 const audio=()=>{if(!son){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;son=hazSonido(new A());son.foroTrae()}son.volumen(con?0:vol/100);son.efectos(fx);son.musica(mu);if(son.ac.state!=='running')son.ac.resume();manda()};
 const manda=()=>{if(con?.state==='connected')con.send(JSON.stringify({j:J,c:clave,mu,fx,vol}))},pinta=()=>{try{Escena.pinta(on?S:null,J,clave)}catch(e){console.warn(e)}};
 /* Mientras se transmite, aquí se calla y suena allá */
 const estado=()=>{const si=!!con,b=$('mando').querySelector('[data-t]');if(b){b.textContent=si?'Dejar de transmitir':'Transmitir a la tele';b.setAttribute('aria-pressed',si)}$('pasa').hidden=!si;$('pasa').textContent=si&&tv?.s&&tv.s!=='running'?'Se está viendo en la tele, pero sin sonido. Deja abierta esta pestaña.':'Se está viendo en la tele. Deja abierta esta pestaña.';if(son)son.volumen(si?0:vol/100);Escena.lento(si)};
 const URLP=new URL('pantalla.html',location.href).href,liga=c=>{con=c;tv=null;SS.set('tele-con',c.id||'');c.onmessage=e=>{try{tv=JSON.parse(e.data);estado()}catch(z){}};const fin=()=>{if(con===c){con=null;SS.set('tele-con','');estado()}};c.onconnect=()=>{manda();estado()};c.onclose=c.onterminate=fin;if(c.state==='connected')manda();estado()};
 const transmite=async()=>{if(con){const c=con;con=null;SS.set('tele-con','');estado();try{c.terminate()}catch(e){}return}try{const c=await new PresentationRequest([URLP]).start();liga(c);prende()}catch(e){console.warn('transmitir:',e.name)}};
 const entera=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch(e){}};
 let luz=null;const vela=async()=>{try{if(!luz||luz.released)luz=await navigator.wakeLock.request('screen')}catch(e){}};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&on)vela()});
 /* Juego: se sigue el que ya tenía esta computadora o se hace uno nuevo */
 let vivo=false,ult=0,listo=false;
 /* Esta computadora cuida el juego hasta que alguien da la clave; entonces le pasa el control a su celular */
 let rev=0;const cuida=async()=>{if(DENTRO||!S||!db||S.tv!==db.uid()||Date.now()-rev<400)return;const u=db.uid();
  if(!S.org){rev=Date.now();try{await db.update(J,{org:u,'cfg/s':JSON.stringify({r:Q.cfg(S).r})})}catch(e){}return}
  const q=revisaLlaves(S,u,clave);if(q){rev=Date.now();try{await db.update(J,q.u)}catch(e){console.warn(e)}if(q.ok){otraClave();suena('foro','bien',.8)}else if((fallas+=q.mal)>=4)otraClave();pinta();manda()}};
 const toma=x=>{S=x;vivo=!!x;cuida();if(x&&db.now()-(x.t||0)>36e5&&db.now()-ult>6e4){ult=db.now();db.update(J,{t:TS}).catch(()=>{})}cual();pinta();intenta()};
 const pon=j=>{J=j;S=null;vivo=false;{const g=LS.get('tele-cl','');if(g.length===8&&g.slice(0,4)===j)clave=g.slice(4);else if(!DENTRO)otraClave()}if(!DENTRO)LS.set('tele-j',j||null);history.replaceState(null,'',location.pathname+location.search+(j?'#'+j:''));manda();return new Promise(r=>db.sigue(j,x=>{toma(x);r(x)}))};
 const nuevo=async()=>pon(await juegoNuevo(db,{tv:db.uid(),org:db.uid()}));
 /* Portada: el foro prendido de verdad. «Empezar» hace el juego y pasa a la pantalla de quien dirige */
 const arma=()=>Escena.carga().then(()=>{if(Escena.prendido())return;$('espera').hidden=true;pinta();Escena.prende();if(!on)$('inicio').hidden=false}).catch(e=>{console.warn(e);setTimeout(arma,4000)}),intenta=()=>{if(on&&vivo)pinta()};
 async function prende(){
  on=true;SS.set('tele-on',1);audio();vela();$('inicio').hidden=true;
  if(!db)return;if(!vivo)try{await nuevo()}catch(e){console.warn(e);$('inicio').hidden=false;on=false;return dice('No se pudo hacer el juego. Revisa el internet y toca otra vez.')}
  cual();pinta()}
 const dice=t=>{$('in-m').textContent=t};
 const cual=()=>{const bus=!!J&&!listo&&!vivo;$('in-b').textContent=bus?'Un momento…':vivo?'Seguir':'Empezar';$('in-b').disabled=bus;$('in-n').hidden=!vivo;$('in-h').textContent=vivo?'Hay un juego empezado':'¡Bienvenidos!';$('in-p').innerHTML=vivo?'Código<b>'+J+'</b>':'Esta pantalla es la que todos van a ver';const o=$('mando').querySelector('[data-o]'),d=$('mando').querySelector('[data-d]'),mia=!!S&&S.tv===db?.uid();if(o)o.hidden=!mia||Q.sinDir(S);if(d)d.hidden=!(mia&&S.org===db.uid()&&!Q.sinDir(S));document.body.classList.toggle('elige',on&&!!S&&Q.sinDir(S));$('fin').hidden=!(on&&db&&!vivo&&!DENTRO&&Escena.prendido()&&S===null)};
 $('in-b').onclick=()=>{if(!document.fullscreenElement&&!con)entera();prende()};
 $('in-n').onclick=async()=>{if(!document.fullscreenElement&&!con)entera();try{await nuevo();prende()}catch(e){dice('No se pudo hacer el juego. Revisa el internet y toca otra vez.')}};
 const codigo=x=>{$('in-f').hidden=!x;$('in-a').hidden=$('in-h').hidden=$('in-p').hidden=x;dice('');if(x)$('in-c').focus()};$('in-y').onclick=()=>codigo(true);$('in-r').onclick=()=>codigo(false);
 $('in-f').onsubmit=async e=>{e.preventDefault();const j=limpia($('in-c').value);if(j.length!==4)return dice('El código son 4 letras.');if(!db)return;dice('Buscando…');try{if(!await db.lee(j))return dice('No hay un juego con ese código.')}catch(z){return dice('No se pudo. Revisa el internet.')}$('in-c').value='';await pon(j);codigo(false);prende()};
 $('fin').querySelector('button').onclick=()=>nuevo().catch(()=>{});
 /* Botones de abajo: salen al mover el mouse */
 $('mando').innerHTML=`<button data-d="1" hidden>Abrir la ventana para dirigir</button><button data-u="1" aria-pressed="${mu}">Música</button><button data-s="1" aria-pressed="${fx}">Efectos</button><label>Volumen <input id="vo" type="range" min="0" max="100" value="${vol}"></label><button data-f="1">Pantalla completa</button>${ENVIA?'<button data-t="1" aria-pressed="false">Transmitir a la tele</button>':''}<button data-o="1" hidden>Cambiar quién dirige</button><button data-n="1">Juego nuevo</button>`;
 const dirigeAqui=()=>void window.open('./?dirige=1#'+J,'dirige','width=480,height=900');$('di-a').onclick=dirigeAqui;
 let seguro=null,sT=0;const dos=(b,f)=>{if(seguro!==b){if(seguro)seguro.textContent=seguro._t;seguro=b;b._t=b.textContent;b.textContent='¿Seguro? Toca otra vez';clearTimeout(sT);sT=setTimeout(()=>{if(seguro===b){b.textContent=b._t;seguro=null}},4000);return}clearTimeout(sT);b.textContent=b._t;seguro=null;f()};
 $('mando').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.d)return dirigeAqui();if(d.f)return entera();if(d.t)return transmite();if(d.n)return dos(b,()=>db&&nuevo().then(()=>prende()).catch(()=>{}));if(d.o)return dos(b,async()=>{try{if(S.org!==db.uid())await db.update(J,{org:null});await db.update(J,{org:db.uid(),pres:null,'cfg/s':JSON.stringify({r:Q.cfg(S).r})});otraClave();pinta()}catch(e){console.warn(e)}});
  if(d.u)b.setAttribute('aria-pressed',mu=!mu);if(d.s)b.setAttribute('aria-pressed',fx=!fx);LS.set('tele-mu',mu);LS.set('tele-fx',fx);audio()};
 $('vo').oninput=e=>{vol=+e.target.value;LS.set('tele-vol',vol);if(son)son.volumen(con?0:vol/100);manda()};
 /* Dentro del Chromecast: obedece a la computadora y le cuenta cómo va */
 if(DENTRO){const n0=Date.now();let cu=0;(function g(){cu++;requestAnimationFrame(g)})();Escena.lento(true);
  addEventListener('message',e=>{if(e.origin!==location.origin)return;if(e.data==='va'){audio();return vela()}try{const m=JSON.parse(e.data);mu=m.mu;fx=m.fx;vol=m.vol;if(son)audio();if(m.c)clave=m.c;if(m.j&&m.j!==J){J=m.j;if(db)pon(J)}pinta()}catch(z){}});
  parent.postMessage('listo',location.origin);setInterval(()=>{parent.postMessage({est:{v:VER,j:J,s:son?.ac.state||'no',f:Math.round(cu/3),n:n0,w:innerWidth+'x'+innerHeight+'@'+devicePixelRatio}},location.origin);cu=0},3000)}
 /* Si ya estaba encendida y solo se recargó, sigue sola. Si el navegador no deja sonar sin un toque, lo pide en chiquito */
 else if(on){audio();vela();setTimeout(()=>{$('toca').hidden=son?.ac.state==='running'||!!con},900);const ya=()=>{audio();$('toca').hidden=true;for(const e of['pointerdown','keydown'])removeEventListener(e,ya)};for(const e of['pointerdown','keydown'])addEventListener(e,ya)}
 /* Versión nueva: la pantalla se cambia sola, sin cortar la transmisión y nunca a media partida */
 const actualiza=()=>{if(DENTRO)parent.postMessage('recarga',location.origin);else if(!con)location.reload()};
 setInterval(async()=>{try{const v=(await(await fetch('version.txt?n='+Date.now(),{cache:'no-store'})).text()).trim(),[p,h]=(SS.get('tele-int')||'').split('|');if(!/^\d+$/.test(v)||v===VER||Escena.ocupada()||p===v&&Date.now()-h<9e4)return;SS.set('tele-int',v+'|'+Date.now());actualiza()}catch(e){}},30000);
 if(ENVIA&&SS.get('tele-con'))new PresentationRequest([URLP]).reconnect(SS.get('tele-con')).then(c=>{liga(c);$('toca').hidden=true}).catch(()=>SS.set('tele-con',''));
 let t=0;const mueve=()=>{document.body.classList.add('mueve');clearTimeout(t);t=setTimeout(()=>document.body.classList.remove('mueve'),3500)};for(const e of['pointermove','pointerdown','keydown'])addEventListener(e,mueve);
 cual();Escena.inicia({now:()=>db?db.now():Date.now(),suena,cama});arma();
 (function cuadro(){try{Escena.cuadro()}catch(e){console.warn(e)}requestAnimationFrame(cuadro)})();
 for(;;){try{db=await abreBase(window.PRECIO);break}catch(e){console.warn(e);$('red').hidden=false;await new Promise(r=>setTimeout(r,4000))}}
 $('red').hidden=true;
 if(J){const x=await pon(J);if(!x&&!DENTRO&&!on){J='';LS.set('tele-j',null)}}
 listo=true;cual();if(on&&!DENTRO)prende();setInterval(cuida,1500);
 let sin=0;setInterval(()=>{sin=db.online()?0:sin+1;$('red').hidden=sin<6},1000);
})();
