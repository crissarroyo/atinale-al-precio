/* Los autos y los viajes en el foro 3D. Cada auto está esculpido en taller/autos (diseño propio) y se baja solo cuando va a salir.
   El pedestal se esconde y en su lugar queda una pasarela que llega al plato giratorio */
import * as T from 'three';
export const PLATO={z:-.16,r:1.98,y:.05},SUELO=.324;
const PINTA={compacto:'#0fc2ae',sedan:'#1257e0',pickup:'#ff6a08',lujo:'#f1ece2',deportivo:'#e0082a'};
const TODO=`
float caja(vec2 p,vec2 m,float s){vec2 d=smoothstep(m+s,m-s,abs(p));return d.x*d.y;}
/* Lo que se refleja en la lámina: el foro borroso, dos tiras largas de luz arriba, una pantalla al frente y luces de color a los lados */
vec3 ambiente(vec3 w,vec3 r,float ro){vec2 q=vec2(atan(r.x,-r.z)/6.28318+.5,acos(clamp(r.y,-1.,1.))/3.14159);vec3 e=lineal(texture2D(mundo,vec2(q.x,1.-q.y),ro*5.).rgb)*.8;float s=.10+ro*1.3;
 if(r.y>.02){float k=(5.4-w.y)/r.y;vec2 h=w.xz+r.xz*k;e+=vec3(1.,.97,.92)*(caja(h-vec2(-1.7,1.6),vec2(.42,4.6),s)+caja(h-vec2(1.7,1.6),vec2(.42,4.6),s))*mix(5.2,1.7,ro);}
 if(r.z>.02){float k=(11.-w.z)/r.z;vec2 h=w.xy+r.xy*k;e+=vec3(1.,.95,.88)*caja(h-vec2(0.,4.6),vec2(5.5,.75),s*1.6)*mix(2.6,1.3,ro);}
 if(abs(r.x)>.02){float k=(8.*sign(r.x)-w.x)/r.x;vec2 h=w.zy+r.zy*k;e+=(r.x>0.?vec3(1.,.16,.42):vec3(.12,.55,1.))*caja(h-vec2(2.,2.6),vec2(3.2,.8),s*1.8)*mix(2.6,1.2,ro);}
 if(r.y<0.)e=mix(e,vec3(.055,.03,.12)+vec3(.25,.02,.09)*smoothstep(3.,0.,length(w.xz)),smoothstep(0.,-.12,r.y)*.85);return e;}
`;
export function creaAutos({E,U,COMUN,lin,mundo,base,ver,PY,mR,RT,rt,sencillo}){
 mundo.generateMipmaps=true;mundo.minFilter=T.LinearMipmapLinearFilter;mundo.needsUpdate=true;
 const raiz=new T.Group(),cuerpo=new T.Group();raiz.visible=false;raiz.add(cuerpo);E.add(raiz);const bajo={},uf={faros:{value:1}};
 const V=`attribute vec4 q;varying vec3 w,n;varying float ao;void main(){vec4 p=modelMatrix*vec4(position/8000.,1.);w=p.xyz;n=mat3(modelMatrix)*q.xyz;ao=q.w/127.;gl_Position=projectionMatrix*viewMatrix*p;}`;
 const mat=(cuerpo_,u={},o={})=>new T.ShaderMaterial({vertexShader:V,fragmentShader:COMUN+'uniform sampler2D mundo;uniform vec3 col;uniform float faros;varying vec3 w,n;varying float ao;'+TODO+`void main(){vec3 N=normalize(n),I=normalize(w-cameraPosition),r=reflect(I,N);float v=max(0.,dot(-I,N)),f=pow(1.-v,5.),oc=ao*ao;
   vec3 luzd=(mix(vec3(.10,.05,.17),vec3(.62,.64,.74),N.y*.5+.5)+vec3(1.,.95,.88)*max(0.,dot(N,vec3(-.32,.62,.72)))*1.25+vec3(1.,.2,.45)*max(0.,N.x)*.10+vec3(.1,.4,1.)*max(0.,-N.x)*.12)*ao;vec3 c;${cuerpo_}gl_FragColor=sal(c*luz);}`,uniforms:{...U,...uf,col:{value:new T.Color(1,1,1)},...u},...o});
 const M={
  carr:mat(`vec3 e=ambiente(w,r,.0);c=col*luzd*.60+col*ambiente(w,r,.5)*.55*ao+e*(.075+.925*f)*mix(.25,1.,oc)+pow(e,vec3(2.))*.05*oc;`),
  vidrio:mat(`c=vec3(.006,.008,.014)+ambiente(w,r,.0)*(.06+.94*f)*mix(.4,1.,oc);`),
  negro:mat(`c=vec3(.012,.012,.016)*luzd+ambiente(w,r,.35)*(.03+.5*f)*oc;`),
  llanta:mat(`c=vec3(.014,.014,.017)*(luzd+.15)+ambiente(w,r,.8)*(.03+.25*f)*oc;`),
  rin:mat(`c=vec3(.66,.68,.72)*(ambiente(w,r,.25)*.75+vec3(dot(luzd,vec3(.33)))*.75)*mix(.3,1.,oc);`),
  cromo:mat(`c=vec3(.92,.93,.96)*ambiente(w,r,.06)*mix(.3,1.,oc)+vec3(.22)*luzd;`),
  freno:mat(`c=vec3(.20,.20,.22)*(ambiente(w,r,.4)+luzd*.5)*ao;`),tapa:mat(`c=vec3(.05)*luzd+ambiente(w,r,.1)*.35*oc;`),hueco:mat(`c=vec3(.004)*luzd;`),
  faro:mat(`c=vec3(.75,.88,1.)*(.55+1.5*faros)*(.6+.4*v)+ambiente(w,r,.0)*(.06+.5*f);`),calavera:mat(`c=vec3(1.,.012,.02)*(.42+.35*faros)*(.55+.45*v)+ambiente(w,r,.0)*(.05+.6*f);`),
  placa:mat(`c=vec3(.80,.80,.84)*luzd;`),linea:mat(`c=vec3(.004,.004,.007);`,{},{side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})};
 /* Destello de los faros, solo cuando miran a la cámara */
 const br=[0,1].map(()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{...U,f:{value:0}},vertexShader:`varying vec2 q;void main(){q=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.z+=.35;p.xy+=position.xy*2.6;gl_Position=projectionMatrix*p;}`,fragmentShader:`precision highp float;uniform float f,luz;varying vec2 q;void main(){float r=length(q),a=exp(-r*r*26.)*.9+exp(-r*r*5.)*.16+exp(-q.y*q.y*900.)*exp(-q.x*q.x*4.)*.35;a*=smoothstep(1.,.6,r);gl_FragColor=vec4(vec3(.72,.87,1.)*a*f*luz,1.);}`}));m.frustumCulled=false;m.renderOrder=7;cuerpo.add(m);return m});
 function lee(b){const n=new Uint32Array(b,0,1)[0],J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n,g=new T.Group(),W=[0,1,2,3].map(()=>new T.Group()),[xa,xb,y,z]=J.r;let fa=[0,0,0,0],largo=0;
  for(const p of J.g){const G=new T.BufferGeometry(),P=new Int16Array(b,o+p.p,p.n*3);G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('q',new T.BufferAttribute(new Int8Array(b,o+p.q,p.n*4),4));G.setIndex(new T.BufferAttribute(new(p.l?Uint32Array:Uint16Array)(b,o+p.i,p.c),1));
   if(p.m==='carr')for(let i=0;i<p.n;i++)largo=Math.max(largo,Math.abs(P[i*3])/8000);if(p.m==='faro')for(let i=0;i<p.n;i++)if(P[i*3+2]>0){fa[0]+=P[i*3]/8000;fa[1]+=P[i*3+1]/8000;fa[2]+=P[i*3+2]/8000;fa[3]++}
   (p.w?W:[g]).forEach(d=>{const m=new T.Mesh(G,M[p.m]);m.frustumCulled=false;d.add(m)})}
  W.forEach((d,i)=>{const e=new T.Group();e.position.set(i%2?xb:xa,z,i<2?-y:y);e.rotation.y=i<2?0:Math.PI;d.rotation.order='YXZ';e.add(d);g.add(e)});return{g,W,R:z,largo,fa:fa.map(v=>v/(fa[3]||1))}}
 const trae=id=>bajo[id]??=fetch(`${base}auto-${id}.bin.gz?v=${ver}`).then(r=>{if(!r.ok)throw Error(r.status);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}).then(b=>{bajo[id].a=lee(b);return bajo[id].a}).catch(e=>{delete bajo[id];throw e});
 let act=null,cual='';
 function pone(id){if(cual===id)return;if(act)cuerpo.remove(act.g);act=bajo[id].a;cual=id;cuerpo.add(act.g);M.carr.uniforms.col.value.copy(lin(PINTA[id]||'#1257e0'));br.forEach((m,i)=>m.position.set(act.fa[0]+.06,act.fa[1],act.fa[2]*(i?1:-1)))}
 /* Pasarela, plato y la sombra del auto */
 const PV=`varying vec3 w;varying vec2 l;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;l=position.xz;gl_Position=projectionMatrix*viewMatrix*p;}`;
 const REF=`uniform sampler2D refl;uniform mat4 mR;vec3 espejo(vec3 w,float s){vec4 q=mR*vec4(w,1.);vec2 p=q.xy/q.w;vec3 e=vec3(0.);for(int i=0;i<6;i++){float g=float(i)*1.047+azar(gl_FragCoord.xy);e+=texture2D(refl,p+vec2(cos(g),sin(g)*2.)*s,1.2).rgb;}return lineal(e/6.);}`;
 const ur={refl:{value:RT.texture},mR:{value:mR}};
 const via=new T.Mesh(new T.PlaneGeometry(2.5,4.6).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:{...U,...ur},vertexShader:PV,fragmentShader:COMUN+REF+`varying vec3 w;varying vec2 l;void main(){if(length(w.xz-vec2(0.,${PLATO.z}))<1.97)discard;float x=abs(l.x);vec3 a=mix(vec3(.030,.018,.12),vec3(.75,.008,.09),smoothstep(1.00,1.01,x));a=mix(a,vec3(1.,.46,.01),smoothstep(1.16,1.17,x));float d=smoothstep(-5.,.3,w.z);vec3 c=a*(.25+.75*d)+espejo(w,.004)*.32;float b=smoothstep(.055,.03,length(vec2(x-1.085,mod(l.y+100.,.40)-.20)));c+=vec3(1.,.75,.35)*b*1.4;gl_FragColor=sal(c*luz);}`}));via.position.set(0,SUELO+.004,-2.7);
 const plato=new T.Group();plato.position.set(0,SUELO,PLATO.z);
 const tapa=new T.Mesh(new T.CircleGeometry(PLATO.r,sencillo?64:128).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:{...U,...ur,som:{value:0},gi:{value:0},em:{value:new T.Vector2(2,.9)}},vertexShader:PV,fragmentShader:COMUN+REF+`uniform float som,gi;uniform vec2 em;varying vec3 w;varying vec2 l;
  float aro(float r,float a,float b){float e=fwidth(r)*1.2;return smoothstep(a-e,a+e,r)*(1.-smoothstep(b-e,b+e,r));}
  void main(){float r=length(l)/${PLATO.r},an=atan(l.y,l.x)-gi;vec3 a=vec3(.020,.014,.075);float s=sin(an*18.),e=fwidth(s)+.02;a=mix(a,vec3(.055,.035,.20),smoothstep(-e,e,s)*aro(r,.0,.80));a=mix(a,vec3(.80,.008,.10),aro(r,.80,.87));a=mix(a,vec3(1.,.46,.01),aro(r,.87,.895));a=mix(a,vec3(.9,.88,.84),aro(r,.93,1.));
  /* sombra pegada: el rectángulo del auto, girado con él */
  float c1=cos(gi),s1=sin(gi);vec2 p=mat2(c1,-s1,s1,c1)*l,d=abs(p)-em;float k=length(max(d,0.))+min(max(d.x,d.y),0.),z=som*(1.-smoothstep(-.42,.34,k));
  vec3 c=a*(.95+.35*smoothstep(1.,0.,r))*(1.-.93*z)+espejo(w,.0028)*(.42-.12*r)*(1.-.35*z);gl_FragColor=sal(c*luz);}`}));tapa.position.y=PLATO.y;
 const canto=new T.Mesh(new T.CylinderGeometry(PLATO.r,PLATO.r+.03,PLATO.y,sencillo?64:128,1,true),new T.ShaderMaterial({uniforms:U,vertexShader:PV,fragmentShader:COMUN+`varying vec3 w;varying vec2 l;void main(){gl_FragColor=sal(vec3(1.,.50,.06)*(.7+.6*max(0.,l.y/2.))*luz);}`}));canto.position.y=PLATO.y/2;plato.add(tapa,canto);
 const piso=[via,plato];piso.forEach(m=>{m.visible=false;E.add(m)});
 /* Pantalla grande para los viajes: baja del techo del nicho */
 const pant=new T.Group();pant.visible=false;E.add(pant);const AW=3.72,AH=2.2,uv={m:{value:null},on:{value:0}};
 pant.add(new T.Mesh(new T.BoxGeometry(AW+.34,AH+.34,.16),new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 n,l;void main(){n=normal;l=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:COMUN+`varying vec3 n,l;void main(){vec2 m=vec2(${(AW/2+.17).toFixed(3)},${(AH/2+.17).toFixed(3)}),d=m-abs(l.xy);float b=min(d.x,d.y);vec3 c=mix(vec3(1.,.47,.02),vec3(.85,.01,.10),smoothstep(.035,.045,b)*step(.5,n.z));c*=.55+.55*l.y/m.y*.5+.25;gl_FragColor=sal(c*luz);}`})));
 const cr=new T.Mesh(new T.PlaneGeometry(AW,AH),new T.ShaderMaterial({uniforms:{...U,...uv},vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:COMUN+`uniform sampler2D m;uniform float on,t;varying vec2 q;void main(){vec2 p=(q-.5)*(1.-.05*on)+.5;vec3 c=lineal(texture2D(m,p).rgb);float x=q.x+q.y*.4-on*3.+1.2;c+=vec3(1.)*exp(-x*x*50.)*.35*step(on,.999);c=mix(vec3(.02,.02,.08),c*1.05,smoothstep(0.,.25,on));gl_FragColor=vec4(srgb(c*luz),1.);}`}));cr.position.z=.085;pant.add(cr);
 {const g=new T.BufferGeometry(),P=[],nx=20,ny=12,w=AW/2+.115,h=AH/2+.115;for(let i=0;i<nx;i++)for(const s of[-1,1])P.push(-w+2*w*i/(nx-1),h*s,.1);for(let i=1;i<ny-1;i++)for(const s of[-1,1])P.push(w*s,-h+2*h*i/(ny-1),.1);g.setAttribute('position',new T.Float32BufferAttribute(P,3));pant.add(Object.assign(new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{...U,alto:{value:1080}},vertexShader:`uniform float t,alto;varying float b;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=.17*projectionMatrix[1][1]*alto*.5/-p.z;b=.6+.4*step(.5,fract((position.x+position.y)*1.7-t*1.6));}`,fragmentShader:`precision highp float;uniform float luz;varying float b;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4((vec3(1.,.95,.8)*smoothstep(.42,.3,r)+vec3(1.,.6,.2)*pow(max(0.,1.-r),2.)*.6)*b*luz,1.);}`})),{frustumCulled:false,renderOrder:5,alto:1}))}
 const suave=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 return{trae,lista:id=>!!bajo[id]?.a,pone,piso,raiz,pantalla:pant,pontex:t=>uv.m.value=t,
  /* tipo: 'auto', 'viaje' o ''. d: segundos desde que se empieza a abrir el telón */
  pinta(tipo,d,t,cam,alto){const a=tipo==='auto'&&act;raiz.visible=!!a;via.visible=tipo!=='';plato.visible=tipo!=='';pant.visible=tipo==='viaje';
   if(tipo==='viaje'){tapa.material.uniforms.som.value=0;tapa.material.uniforms.gi.value=t*.12;const k=Math.max(0,d-.7),y=1-Math.exp(-k*3.4)*Math.cos(k*5.2);pant.position.set(0,5.6-y*3.32,-1.55);pant.rotation.z=.02*Math.sin(t*.9)*(1-suave((k-1)/3));uv.on.value=suave((k-.9)/2.2);pant.children[2].material.uniforms.alto.value=alto}
   if(!a)return;const L=Math.max(act.R*0+act.largo),e=Math.min(.82,2.04/L),u=suave((d-.55)/3.1),x0=-3.75,x=x0+(PLATO.z-x0)*u,gd=Math.max(0,d-3.35),g=-Math.PI/2+ (gd<1.4?.5*gd*gd/1.4:gd-.7)*.62;
   raiz.position.set(0,SUELO+mezc(.006,PLATO.y+.001,suave((x+2.15+L*e)/.25)),x);raiz.rotation.y=g;raiz.scale.setScalar(e);const giro=-(x-x0)/(act.R*e);act.W.forEach((w,i)=>w.rotation.z=i<2?giro:-giro);
   const fr=Math.exp(-Math.max(0,d-4.5)*.8);uf.faros.value=.35+.9*fr;tapa.material.uniforms.gi.value=-g;tapa.material.uniforms.som.value=suave((x+1.1)/.8);tapa.material.uniforms.em.value.set((L-.12)*e,.86*e);
   const dx=cam.position.x-raiz.position.x,dz=cam.position.z-raiz.position.z,m=Math.hypot(dx,dz),fc=(Math.cos(g)*dx-Math.sin(g)*dz)/m;br.forEach(b=>b.material.uniforms.f.value=Math.pow(Math.max(0,fc),3)*(.30+1.0*fr))},
  get act(){return act}}}
const mezc=(a,b,t)=>a+(b-a)*t;
