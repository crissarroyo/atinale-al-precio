/* Muestra del foro con un producto: telón cerrado, producto y precio. No usa la base de datos */
import{creaForo}from'./foro3d.js?v=14';
const $=i=>document.getElementById(i),P=window.PRODUCTOS[0],q=new URLSearchParams(location.search),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],[an,me]=P.mes.split('-');
const pesos=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:n%1?2:0}),s01=x=>{x=Math.min(1,Math.max(0,x));return x*x*x*(x*(x*6-15)+10)};
let F,paso=0,t0=0,t1=null,t2=null,S=null,suena=true,gx=0,gy=0,ox=0,oy=0,agarra=null,dpr=1,hechos=new Set();
const ahora=()=>performance.now()/1000,barra=x=>$('ba').style.transform=`scaleX(${x})`;
function mide(){const w=innerWidth,h=innerHeight;F.tamano(w,h,Math.min(dpr,Math.sqrt(3.4e6/(w*h))),w<h?Math.min(230,h*.27):0)}
/* Aparatos sin 3D: las mismas tres tomas, ya dibujadas */
async function plano(){const c=$('f3'),d=document.createElement('div');d.id='f3';d.className='plano';c.replaceWith(d);const I={};let v='',z=-1,o='h';const pon=()=>{const k=o+z;if(k===v)return;v=k;const i=I[k]??=Object.assign(new Image(),{alt:'',src:`foro/plano-${k}.webp?v=14`});(i.decode?i.decode():Promise.resolve()).catch(()=>{}).then(()=>v===k&&d.replaceChildren(i))};
 const t=new Image();t.src='foro/plano-h0.webp?v=14';await t.decode();return{pone(){},calienta(){},tamano(w,h){o=w<h?'v':'h';if(z>=0)pon()},pinta(s){z=s.precio>1?2:s.telon>.5?1:0;pon()}}}
/* Sonido: nace con el primer toque, como lo piden los celulares */
function audio(){if(S)return S.ac.state==='suspended'&&S.ac.resume();const A=window.AudioContext||window.webkitAudioContext;if(!A)return;S=hazSonido(new A());S.volumen(suena?1:0);S.foroTrae()}
const da=(k,t,en,f)=>{if(t>=en&&!hechos.has(k)){hechos.add(k);if(t<en+1)S&&f()}};
function boton(t){$('sig').disabled=!t;if(t)$('sig').textContent=t}
function sigue(){
 audio();const t=ahora();
 if(paso===0&&t-t0>1.2){paso=1;t1=t;boton('')}
 else if(paso===1&&t-t1>3.6){paso=2;t2=t;boton('')}
 else if(paso===2&&t-t2>3){boton('');$('velo').classList.add('ve');setTimeout(()=>{paso=0;t0=ahora();t1=t2=null;hechos.clear();$('ficha').classList.remove('ve');$('velo').classList.remove('ve')},420)}
}
function cuadro(){
 requestAnimationFrame(cuadro);const t=ahora(),a=t-t0,b=t1===null?-1:t-t1,c=t2===null?-1:t-t2;
 ox+=(gx-ox)*.09;oy+=(gy-oy)*.09;if(!agarra){gx*=.965;gy*=.965}
 const luz=quieto?1:a<.15?.02:a<.9?.05+.18*(Math.exp(-Math.pow((a-.3)*22,2))+Math.exp(-Math.pow((a-.52)*22,2))+Math.exp(-Math.pow((a-.78)*16,2))):Math.min(1,.05+s01((a-.9)/1.3));
 F.pinta({luz,telon:s01((b-.15)/2.3),onda:b>0?Math.min(1,b*3)*Math.exp(-Math.max(0,b-1.6)*1.1):.12,cerca:s01((b-.8)/2.7),etiqueta:b-2.9,brillo:b-2.6,precio:c>=0?c-.25:-1,gx:ox,gy:oy},quieto?0:t);
 if(paso===0&&a>1.7&&$('sig').disabled)boton('Abrir el telón');
 if(b>2.6)$('ficha').classList.add('ve');if(paso===1&&b>3.7&&$('sig').disabled)boton('Revelar el precio');if(paso===2&&c>3.2&&$('sig').disabled)boton('Ver otra vez');
 if(S){S.cama('cama',paso===0?.28:paso===1?.42:c<2?0:.3);da('ab',b,.05,()=>S.foro('entra',.7));da('eq',b,2.95,()=>S.foro('sel',.8));da('gi',c,.2,()=>S.foro('oferta',.75));da('pr',c,1.25,()=>S.foro('bien',.9))}
 mideFluidez(t)
}
/* Si el aparato no alcanza, baja la definición antes que los cuadros */
let ut=0,lentos=0,n=0;function mideFluidez(t){const d=t-ut;ut=t;if(!F.R||d>.3||ahora()-t0<3)return;n++;if(d>.027)lentos++;if(n>=70){if(lentos>38&&dpr>.75){dpr=Math.max(.75,dpr*.8);mide()}n=lentos=0}}
(async()=>{
 try{
  barra(.2);const img=new Image();img.src=P.foto+'?v=14';
  const [f]=await Promise.all([creaForo($('f3'),{ver:'14',sencillo:Math.min(innerWidth,innerHeight)<500}).catch(e=>{console.warn('sin 3D:',e?.message||e);return plano()}).then(f=>(barra(.7),f)),img.decode(),...['700','900'].map(w=>document.fonts.load(w+' 40px Montserrat','$¿'))]);
  F=f;dpr=Math.min(2,devicePixelRatio||1);F.pone({...P,precio:pesos(P.precio),tienda:'en '+P.tienda,mes:MES[me-1]+' de '+an},img);$('f-n').textContent=P.nombre;$('f-d').textContent=P.det;mide();
  F.pinta({luz:1,telon:1,cerca:1,etiqueta:5,precio:3,brillo:.5},0);await F.calienta();barra(1);
  t0=ahora();const v=q.get('ver');if(v){t0-=9;t1=ahora()-9;paso=1;if(v==='precio'){t2=ahora()-9;paso=2}if(v==='foro'){t1=null;paso=0}}
  boton('');$('mando').classList.add('ve');$('tapa').classList.add('va');cuadro();window.FORO=F;
 }catch(e){console.warn(e);$('tp').textContent='Este aparato no pudo mostrar el foro en 3D. Prueba con otro navegador o actualiza este.';$('ba').parentNode.hidden=true;if(q.has('ver'))$('tp').textContent+=' ['+(e?.message||e)+']'}
})();
addEventListener('resize',()=>F&&mide());
$('sig').onclick=sigue;addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter'||e.key==='ArrowRight')&&document.activeElement===document.body){e.preventDefault();sigue()}});
$('son').onclick=()=>{suena=!suena;$('son').setAttribute('aria-pressed',suena);audio();S&&S.volumen(suena?1:0)};
const c=document.body;c.onpointerdown=e=>{if(e.target.closest('button'))return;agarra=[e.clientX,e.clientY,gx,gy]};c.onpointermove=e=>{if(!agarra)return;const k=.5/Math.min(innerWidth,700);gx=Math.max(-.22,Math.min(.22,agarra[2]-(e.clientX-agarra[0])*k));gy=Math.max(-.06,Math.min(.16,agarra[3]+(e.clientY-agarra[1])*k*.6))};c.onpointerup=c.onpointercancel=()=>agarra=null;
