/* Dibuja a cada monito corriendo, para las gradas de la tele: node hoja-corre.mjs carpeta [desde] [hasta].
   Cada imagen trae 7 columnas y 2 renglones: arriba corre de frente (6) y festeja (1); abajo corre de lado, hacia la derecha (6), y festeja saltando (1) */
import fs from'node:fs';import createGL from'gl';import{createCanvas,loadImage}from'@napi-rs/canvas';import*as T from'three';import{creaMonitos}from'./monitos.src.js';
globalThis.document={createElement:()=>createCanvas(1,1),createElementNS:()=>createCanvas(1,1)};globalThis.self=globalThis;
import{COMUN}from'./comun.mjs';
const C=7,cw=160,ch=240,W=cw*C*2,H=ch*4,gl=createGL(W,H,{antialias:true,alpha:true,preserveDrawingBuffer:true},{contextType:'webgl2'}),cv={width:W,height:H,style:{},addEventListener(){},removeEventListener(){},getContext:()=>gl};
const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.outputColorSpace=T.LinearSRGBColorSpace;R.setClearColor(0,0);R.setSize(W,H,false);
const im=await loadImage(process.env.MUNDO||'../../foro/mundo.webp'),ic=createCanvas(im.width,im.height);ic.getContext('2d').drawImage(im,0,0);const mu=new T.CanvasTexture(ic);mu.colorSpace=T.NoColorSpace;mu.wrapS=T.RepeatWrapping;
const S=new T.Scene(),m=creaMonitos({U:{luz:{value:1.12},foco:{value:0}},COMUN,lin:h=>new T.Color(h),mundo:mu});m.mallas.forEach(x=>S.add(x));
const cam=new T.OrthographicCamera(-.8*C,.8*C,4.8,-4.8,.1,50);cam.position.set(0,1.2,20);cam.lookAt(0,1.2,0);cam.top=3.6;cam.bottom=-1.2;cam.updateProjectionMatrix();
const[,,sal,de='0',a='99']=process.argv,F=6;
for(let n=+de;n<=+a;n++){const G=[];
 for(let r=0;r<2;r++)for(let c=0;c<C;c++){const f=c/F*Math.PI*2,fe=c===6,b=fe?0:Math.abs(Math.sin(f))*.10;
  G.push({a:n,x:-.8*C+.8+c*1.6,y:(r?.05:2.45)+(fe?(r?.16:.0):b),z:0,e:.875,giro:fe?0:r?1.12:.0,la:fe?0:r?-.10:.07*Math.sin(f),fase:fe?.8:f,pier:fe?(r?.35:0):r?1.0:1.05,braz:fe?.86:r?.92:1})}
 cam.left=-.8*C;cam.right=.8*C;m.pinta(G);R.render(S,cam);
 const b=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,b);const t=createCanvas(W,H),x=t.getContext('2d'),d=x.createImageData(W,H);for(let y=0;y<H;y++)d.data.set(b.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);x.putImageData(d,0,0);
 const o=createCanvas(cw*C,ch*2),q=o.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(t,0,0,W,H,0,0,cw*C,ch*2);fs.writeFileSync(`${sal}/${n}.webp`,await o.encode('webp',84))}
process.exit(0);
