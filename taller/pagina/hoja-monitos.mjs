/* Dibuja la hoja de monitos (10 caras x 10 colores) para celulares y aparatos sin 3D: node hoja.mjs salida.png */
import fs from'node:fs';import createGL from'gl';import{createCanvas}from'@napi-rs/canvas';import*as T from'three';import{creaMonitos}from'./monitos.src.js';
globalThis.document={createElement:()=>createCanvas(1,1),createElementNS:()=>createCanvas(1,1)};globalThis.self=globalThis;
import{COMUN}from'./comun.mjs';import{loadImage}from'@napi-rs/canvas';
const E=+process.env.E||1.5,cw=Math.round(128*E),ch=Math.round(192*E),W=cw*10,H=ch*2,gl=createGL(W,H,{antialias:true,alpha:true,preserveDrawingBuffer:true},{contextType:'webgl2'}),cv={width:W,height:H,style:{},addEventListener(){},removeEventListener(){},getContext:()=>gl};
const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.outputColorSpace=T.LinearSRGBColorSpace;R.setClearColor(0,0);R.setSize(W,H,false);
const im=await loadImage('/home/claude/atinale-al-precio/foro/mundo.webp'),ic=createCanvas(im.width,im.height);ic.getContext('2d').drawImage(im,0,0);const mu=new T.CanvasTexture(ic);mu.colorSpace=T.NoColorSpace;mu.wrapS=T.RepeatWrapping;
const S=new T.Scene(),m=creaMonitos({U:{luz:{value:1.12},foco:{value:0}},COMUN,lin:h=>new T.Color(h),mundo:mu});m.mallas.forEach(x=>S.add(x));
/* cada celda: 1.6 de ancho por 2.4 de alto, vista casi de frente */
const out=createCanvas(W,ch*10),x=out.getContext('2d');
for(let par=0;par<5;par++){const cam=new T.OrthographicCamera(-8,8,4.8,0,.1,50);cam.position.set(0,1.2,20);cam.lookAt(0,1.2,0);cam.top=3.6;cam.bottom=-1.2;cam.updateProjectionMatrix();
 const G=[];for(let r=0;r<2;r++)for(let c=0;c<10;c++)G.push({a:(par*2+r)*10+c,x:-7.2+c*1.6,y:r?.045:2.445,z:0,e:.905,giro:0});m.pinta(G);R.render(S,cam);
 const b=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,b);const t=createCanvas(W,H),d=t.getContext('2d').createImageData(W,H);for(let y=0;y<H;y++)d.data.set(b.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);t.getContext('2d').putImageData(d,0,0);x.drawImage(t,0,par*2*ch)}
fs.writeFileSync(process.argv[2],out.toBuffer('image/png'));process.exit(0);
