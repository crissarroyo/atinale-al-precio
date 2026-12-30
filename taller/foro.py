"""Arma el foro, calcula su luz y lo exporta. Se corre una sola vez: python foro.py previa|hornea|atril SALIDA FUENTE.ttf [foto.webp]
Medidas en metros. x a la derecha, y hacia el fondo, z hacia arriba."""
import bpy,sys,math,json,os
from mathutils import Vector
MODO,SAL,FTE=sys.argv[1:4];FOTO=sys.argv[4] if len(sys.argv)>4 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;C=bpy.context
pi=math.pi
def lin(h):
    h=h.lstrip('#');v=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return[(c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4)for c in v]
COL=dict(noche='#1b1a5e',piso='#17165a',oro='#ffb515',blanco='#fffaf2',rosa='#e8175d',telon='#c40d4a',turq='#0fb9b4',naranja='#ff6b1a',violeta='#6a35e0',ciclo='#1f6fe0',tinta='#1d1456',negro='#0b0a22',canto='#c25a00')
M={}
def mat(n,luz=0,col=None,rug=.55,met=0):
    k=n+(str(luz) if luz else '')
    if k in M:return M[k]
    m=bpy.data.materials.new(k);m.use_nodes=True;t=m.node_tree;b=t.nodes.get('Principled BSDF')
    c=lin(col or COL[n]);b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=rug;b.inputs['Metallic'].default_value=met
    if luz:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=luz
    m['c']=n;M[k]=m;return m
OB=[]   # lo que lleva luz calculada
def reg(o,n,m,horno=True):
    o.name=n;o.data.materials.clear();o.data.materials.append(m)
    if horno:OB.append(o)
    return o
def malla(o):
    for x in C.selected_objects:x.select_set(False)
    o.select_set(True);C.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH');return C.view_layer.objects.active
def placa(n,tr,m,g=.1,bis=.02,pos=(0,0,0),rz=0,horno=True,cierra=True,res=2):
    """Figura plana recortada con grueso g y orilla redondeada. tr: trazos [(x,z)...], el primero es el contorno y los demás, huecos"""
    cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=max(.001,g/2-bis);cu.bevel_depth=bis;cu.bevel_resolution=res
    for p in tr:
        s=cu.splines.new('POLY');s.points.add(len(p)-1)
        for q,(x,z) in zip(s.points,p):q.co=(x,z,0,1)
        s.use_cyclic_u=True
    o=bpy.data.objects.new(n,cu);S.collection.objects.link(o);o.rotation_euler=(pi/2,0,rz);o.location=pos
    return reg(malla(o),n,m,horno)
def letra(n,t,m,tam,g=.08,bis=.012,pos=(0,0,0),rz=0,ry=0,esp=1,horno=True,gordo=0,res=2,al='CENTER'):
    f=bpy.data.fonts.get('M') or bpy.data.fonts.load(FTE);f.name='M'
    cu=bpy.data.curves.new(n,'FONT');cu.body=t;cu.font=f;cu.size=tam;cu.align_x=al;cu.align_y='CENTER';cu.extrude=max(.001,g/2-bis);cu.bevel_depth=bis;cu.bevel_resolution=res;cu.offset=gordo;cu.space_character=esp;cu.resolution_u=6
    o=bpy.data.objects.new(n,cu);S.collection.objects.link(o);o.rotation_euler=(pi/2,ry,rz);o.location=pos
    return reg(malla(o),n,m,horno)
def dolar(n,tam,x,y,z,ry=0,orilla=True):
    """El signo de pesos del logo, con volumen: cara dorada, canto oscuro y orilla. y: el frente del respaldo; ry: qué tanto se ladea"""
    if orilla:letra(n+'0','$',mat('tinta'),tam,g=.12,bis=.03,pos=(x,y+.02,z),ry=ry,gordo=tam*.050,res=3)
    letra(n+'1','$',mat('canto',col='#c25a00',rug=.4),tam,g=tam*.17,bis=.02,pos=(x,y-tam*.085,z),ry=ry,gordo=tam*.012)
    return letra(n+'2','$',mat('oro',rug=.26),tam,g=tam*.075,bis=tam*.030,pos=(x,y-tam*.185,z),ry=ry,res=5)
TORNOS={}
def torno(n,perf,m,seg=144,pos=(0,0,0),horno=True,liso=True):
    v=[];f=[];k=len(perf);TORNOS[n]=perf
    for i in range(seg):
        a=2*pi*i/seg
        for r,z in perf:v.append((r*math.sin(a),-r*math.cos(a),z))
    for i in range(seg):
        j=(i+1)%seg
        for q in range(k-1):f.append((i*k+q,j*k+q,j*k+q+1,i*k+q+1))
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);me.validate();o=bpy.data.objects.new(n,me);S.collection.objects.link(o);o.location=pos
    C.view_layer.objects.active=o
    for x in C.selected_objects:x.select_set(False)
    o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=.0002);bpy.ops.object.mode_set(mode='OBJECT')
    if liso:bpy.ops.object.shade_smooth_by_angle(angle=.6)
    return reg(o,n,m,horno)
def circ(r,cx=0,cz=0,n=48):return[(cx+r*math.cos(2*pi*i/n),cz+r*math.sin(2*pi*i/n))for i in range(n)]
def red(p,r,n=6):
    """Redondea las esquinas de un trazo"""
    q=[];L=len(p)
    for i in range(L):
        a,b,c=Vector(p[i-1]),Vector(p[i]),Vector(p[(i+1)%L]);u=(a-b);w=(c-b);k=min(r,u.length*.49,w.length*.49);A=b+u.normalized()*k;B=b+w.normalized()*k
        for t in range(n+1):
            t/=n;q.append(tuple(A*(1-t)**2+b*2*t*(1-t)+B*t*t))
    return q
def etiq(w,h,ch,r=.12):  # etiqueta de precio parada: arriba con las esquinas cortadas
    return red([(-w/2,0),(w/2,0),(w/2,h-ch),(w/2-ch*.86,h),(-w/2+ch*.86,h),(-w/2,h-ch)],r)
FOCOS=[] # (x,y,z,radio,grupo,orden)
def camino(p,paso,cierra=True):
    p=[Vector(q)for q in p];p=p+[p[0]] if cierra else p;L=sum((b-a).length for a,b in zip(p,p[1:]));n=max(1,round(L/paso));d=L/n;r=[];ac=0;sig=0
    for a,b in zip(p,p[1:]):
        l=(b-a).length
        while sig<=ac+l+1e-6 and len(r)<n+(0 if cierra else 1):r.append(a+(b-a)*((sig-ac)/l if l else 0));sig+=d
        ac+=l
    return r

# --- piso: una diana enorme; la tarima va en el centro
PY=1.75   # dónde queda el pedestal, un poco adentro del portal
torno('piso',[(16,0),(11,0),(8,0),(5.5,0),(3.9,0),(.001,0)],mat('piso',rug=.3),seg=96,pos=(0,PY,0))
torno('escalon1',[(4.28,0),(4.28,.12),(4.24,.16),(3.5,.16)],mat('oro'),seg=128,pos=(0,PY,0))
torno('escalon2',[(3.66,.15),(3.66,.28),(3.62,.32),(.001,.32)],mat('blanco'),seg=128,pos=(0,PY,0))
TZ=.32
for i,(a,b,c) in enumerate([(3.14,3.34,'rosa'),(2.94,3.02,'oro')]):torno('anillo%d'%i,[(b,TZ+.004),(a,TZ+.004)],mat(c,rug=.3),seg=128,pos=(0,PY,0))
# --- pedestal
torno('pie',[(.80,TZ),(.80,TZ+.05),(.76,TZ+.09),(.66,TZ+.12),(.60,TZ+.20),(.57,TZ+.45),(.60,TZ+.60),(.70,TZ+.68)],mat('rosa',rug=.35),pos=(0,PY,0))
torno('aro',[(.70,TZ+.66),(.80,TZ+.68),(.83,TZ+.71),(.83,TZ+.84),(.80,TZ+.87),(.74,TZ+.88)],mat('oro',rug=.3),pos=(0,PY,0))
torno('plato',[(.77,TZ+.86),(.77,TZ+.90),(.75,TZ+.92),(.001,TZ+.92)],mat('blanco',rug=.15),pos=(0,PY,0))
PZ=TZ+.92
for i in range(32):
    a=2*pi*i/32;FOCOS.append((.835*math.sin(a),PY-.835*math.cos(a),TZ+.775,.034,'pedestal',i))
# --- portal: el marco es una etiqueta de precio
W,H,CH=5.0,4.35,1.15;G=.46
fuera=[(-W/2-G,0),(-W/2-G,H-CH+.12),(-W/2+CH*.86-.18,H+G),(W/2-CH*.86+.18,H+G),(W/2+G,H-CH+.12),(W/2+G,0)]
dentro=[(W/2,0),(W/2,H-CH),(W/2-CH*.86,H),(-W/2+CH*.86,H),(-W/2,H-CH),(-W/2,0)]
def arco(a,b):return a+b
placa('marco',[red(fuera,.10)[0:]+[] if 0 else fuera+dentro],mat('oro',rug=.35),g=.5,bis=.045,pos=(0,0,0),res=3)
mx=lambda k:[(-W/2-G*k,.02),(-W/2-G*k,H-CH+.12*k),(-W/2+CH*.86-.18*k,H+G*k),(W/2-CH*.86+.18*k,H+G*k),(W/2+G*k,H-CH+.12*k),(W/2+G*k,.02)]
def cinta(n,k0,k1,m,g,y,**k):
    placa(n,[mx(k0)+mx(k1)[::-1]],m,g=g,bis=.012,pos=(0,y,0),**k)
cinta('canal',.80,.20,mat('rosa',rug=.4),.05,-.262)
cinta('filo',.03,-.10,mat('blanco'),.56,0)
for i,q in enumerate(camino(mx(.5),.232,False)):FOCOS.append((q.x,-.315,q.y,.052,'marco',i))
# respaldo: tapa el nicho por fuera y le da un segundo escalón al portal
rb=lambda e:[(-W/2-G-e,0),(-W/2-G-e,H-.20+e),(-W/2+.18-e*.4,H+G+.10+e),(W/2-.18+e*.4,H+G+.10+e),(W/2+G+e,H-.20+e),(W/2+G+e,0)]
placa('respaldo',[rb(.16)+dentro],mat('violeta',rug=.5),g=.12,bis=.03,pos=(0,.31,0))
placa('respaldo2',[rb(.36)+dentro],mat('tinta',rug=.6),g=.10,bis=.03,pos=(0,.43,0))
# --- letrero
def cartel():
    """Tablero blanco con el nombre y, a la izquierda, el signo de pesos con volumen, más alto que el tablero"""
    y=-.62;z=4.64;X0,X1,A=-2.20,2.40,.68
    L=lambda e:red([(X0-e,-A-e),(X1+e,-A-e),(X1+e,A+e),(X0-e,A+e)],.24+e)
    placa('letrero0',[L(.15)],mat('tinta'),g=.16,bis=.03,pos=(0,y+.16,z))
    placa('letrero1',[L(0)],mat('blanco'),g=.12,bis=.025,pos=(0,y,z))
    letra('atinale','ATÍNALE',mat('rosa',rug=.35),.80,g=.17,bis=.022,pos=(.80,y-.11,z+.17),esp=1.03)
    letra('alprecio','AL PRECIO',mat('violeta',rug=.35),.56,g=.13,bis=.016,pos=(.80,y-.10,z-.40),esp=1.05)
    dolar('dolar',2.62,-1.60,y-.09,z+.03,ry=math.radians(8))
    for i,q in enumerate(camino(L(.082),.196)):
        if -2.6<q.x<-.70:continue   # ahí va el signo de pesos
        FOCOS.append((q.x,y+.055,z+q.y,.036,'letrero',i))
cartel()
# --- alas: etiquetas con números en relieve
ALAS=[(3.72,.05,4.15,1.30,'turq','9',14),(4.98,-.42,3.45,1.24,'naranja','$',24),(6.10,-1.12,2.75,1.16,'violeta','5',34)]
ALAS2=[(3.72,.05,4.15,1.30,'naranja','7',14),(4.98,-.42,3.45,1.24,'violeta','0',24),(6.10,-1.12,2.75,1.16,'turq','$',34)]
import mathutils
for lado,AA in((1,ALAS),(-1,ALAS2)):
    for i,(x,y,h,w,c,t,g) in enumerate(AA):
        rz=-math.radians(g)*lado;R=mathutils.Matrix.Rotation(rz,3,'Z');P=Vector((x*lado,y,0));k=f'{"d" if lado>0 else "i"}{i}'
        loc=lambda a,b,cc:tuple(P+R@Vector((a,b,cc)))
        ho=circ(.13,0,h-.36,32)
        placa('ala_'+k,[etiq(w,h,.42),ho],mat(c,rug=.45),g=.20,bis=.03,pos=tuple(P),rz=rz)
        placa('borde_'+k,[etiq(w-.10,h-.05,.40),etiq(w-.20,h-.10,.37)],mat('blanco'),g=.03,bis=.008,pos=loc(0,-.108,.0),rz=rz)
        placa('ojal_'+k,[circ(.225,0,h-.36,40),circ(.135,0,h-.36,40)],mat('blanco'),g=.05,bis=.012,pos=loc(0,-.115,0),rz=rz)
        letra('num_'+k,t,mat('oro' if c!='naranja' else 'blanco',rug=.35),[2.05,1.9,1.75][i],g=.16,bis=.025,pos=loc(0,-.17,h*.42),rz=rz)
        for j,q in enumerate(camino(etiq(w+.0,h,.42),.21,False)):
            pass
# --- fondo del foro: muro curvo con columnas de luz
n=64;v=[];f=[]
for i in range(n+1):
    a=math.radians(-78+156*i/n);r=9.4
    for z in(0,8.5):v.append((r*math.sin(a),-3.6+r*math.cos(a),z))
for i in range(n):f.append((2*i,2*i+2,2*i+3,2*i+1))
me=bpy.data.meshes.new('muro');me.from_pydata(v,[],f);o=bpy.data.objects.new('muro',me);S.collection.objects.link(o)
for p in me.polygons:p.use_smooth=True
reg(o,'muro',mat('noche',rug=.8))
# --- ciclorama del nicho (se pinta en vivo, aquí solo da luz)
v=[];f=[];n=32
for i in range(n+1):
    a=math.radians(-90+180*i/n)
    for z in(TZ*0,4.7):v.append((2.74*math.sin(a),.50+2.75*math.cos(a)**.8 if abs(math.cos(a))>1e-6 else .50,z))
for i in range(n):f.append((2*i,2*i+1,2*i+3,2*i+2))
me=bpy.data.meshes.new('ciclo');me.from_pydata(v,[],f);o=bpy.data.objects.new('ciclo',me);S.collection.objects.link(o)
for p in me.polygons:p.use_smooth=True
CIC=reg(o,'ciclo',mat('ciclo',rug=.9))
placa('techo',[[(-2.74,0),(2.74,0),(2.74,2.8),(-2.74,2.8)]],mat('negro'),g=.05,bis=.01,pos=(0,.45,4.7));bpy.data.objects['techo'].rotation_euler=(0,0,0)
# --- telón
def telon(lado):
    nx,nz=240,30;v=[];f=[];an=W/2+.10;y0=.66
    for i in range(nx+1):
        u=i/nx;x=-.10+u*(an+.10)
        for j in range(nz+1):
            t=j/nz;z=TZ+.012+t*(H+.18-TZ);ab=(1-t)
            fase=u*2*pi*8+.95*math.sin(u*7+1.3)+.45*math.sin(u*17+.4)+.12*math.sin(t*4+u*13)*ab
            c=math.sin(fase);c=math.copysign(abs(c)**.72,c)   # lomo ancho y valle angosto
            am=.085+.060*ab+.026*math.sin(u*21+.7)
            y=y0+am*c+.020*math.sin(fase*3+1.1)*ab+.012*math.sin(t*9+u*31)*ab
            v.append((lado*(x+.045*math.cos(fase)*(.35+ab)),y,z))
    k=nz+1
    for i in range(nx):
        for j in range(nz):
            q=(i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1);f.append(q if lado>0 else q[::-1])
    me=bpy.data.meshes.new('telon');me.from_pydata(v,[],f);o=bpy.data.objects.new('telon',me);S.collection.objects.link(o)
    for p in me.polygons:p.use_smooth=True
    uv=me.uv_layers.new(name='luz')
    for p in me.polygons:
        for l in p.loop_indices:
            a=me.loops[l].vertex_index;uv.data[l].uv=(((a//k)/nx)*.48+(.51 if lado>0 else .01),((a%k)/nz)*.98+.01)
    return reg(o,'telon_'+('d' if lado>0 else 'i'),mat('telon',rug=.5),False)
TEL=[telon(1),telon(-1)]
# cenefa: ondas colgadas del portal
def cenefa():
    N=5;nx,nz=N*30,16;v=[];f=[];an=W-.7;k=nz+1
    for i in range(nx+1):
        u=i/nx;s=u*N%1;s=1 if i==nx else s;arc=math.sin(pi*s);x=-an/2+u*an
        for j in range(nz+1):
            t=j/nz;ca=.30+.36*arc;z=H+.02-t*ca
            y=.42-.10*arc*math.sin(pi*min(1,t*1.05))-.028*math.sin(t*2*pi*3.2)*arc*(.4+t)
            v.append((x,y,z))
    for i in range(nx):
        for j in range(nz):f.append((i*k+j,i*k+j+1,(i+1)*k+j+1,(i+1)*k+j))
    me=bpy.data.meshes.new('cenefa');me.from_pydata(v,[],f);o=bpy.data.objects.new('cenefa',me);S.collection.objects.link(o)
    for p in me.polygons:p.use_smooth=True
    return reg(o,'cenefa',mat('telon',rug=.5))
cenefa()
# --- luces
def area(n,pos,a,w,tam,col,forma='DISK',tamy=None,ap=pi):
    l=bpy.data.lights.new(n,'AREA');l.energy=w;l.shape='RECTANGLE' if tamy else forma;l.size=tam
    if tamy:l.size_y=tamy
    l.color=lin(col);l.spread=ap;o=bpy.data.objects.new(n,l);S.collection.objects.link(o);o.location=pos;o.rotation_euler=(Vector(a)-Vector(pos)).to_track_quat('-Z','Y').to_euler();return o
def foco(n,pos,a,w,ang,col,mez=.5,r=.25):
    l=bpy.data.lights.new(n,'SPOT');l.energy=w;l.spot_size=math.radians(ang);l.spot_blend=mez;l.shadow_soft_size=r;l.color=lin(col);o=bpy.data.objects.new(n,l);S.collection.objects.link(o);o.location=pos;o.rotation_euler=(Vector(a)-Vector(pos)).to_track_quat('-Z','Y').to_euler();return o
area('clave',(-3.5,-8,7.5),(0,0,1.8),620,1.6,'#fff6ea')
area('relleno',(5,-9,5),(0,0,2),130,4,'#cfdcff')
foco('ped1',(-1.6,-4.6,7),(0,PY,1.0),2300,20,'#fff2dc',.8)
foco('ped2',(0,1.5,4.55),(0,PY+.1,1),260,75,'#eaf3ff',.8,.4)
for s in(1,-1):
    area('nicho%d'%s,(2.2*s,1.0,3.9),(-1.2*s,3.2,1.6),70,.5,'#62d4ff')
    area('nichob%d'%s,(2.0*s,1.6,.45),(0.6*s,3.25,2.4),45,.6,'#3f7bff')
    foco('ala%d'%s,(5.5*s,-7,6.5),(4.9*s,-.3,1.9),1500,40,'#fff0dc',.9)
    for i,(x,c) in enumerate([(2.6,'#8a3dff'),(4.6,'#ff2f86'),(6.6,'#ff8a1f'),(8.2,'#ff2f86')]):
        ym=-3.6+9.4*math.cos(math.asin(min(.99,x/9.4)));area('col%d%d'%(s,i),(x*s*.93,ym-1.0,.15),(x*s,ym-.1,5),900,.55,c,ap=1.5)
area('cenefal',(0,.02,4.28),(0,.40,3.95),42,3.6,'#ffe6dc',tamy=.08)
S.world=bpy.data.worlds.new('w');S.world.use_nodes=True;S.world.node_tree.nodes['Background'].inputs[0].default_value=(.10,.12,.30,1);S.world.node_tree.nodes['Background'].inputs[1].default_value=.35
S.render.engine='CYCLES';cy=S.cycles;cy.device='CPU';cy.max_bounces=6;cy.diffuse_bounces=4;cy.sample_clamp_indirect=6;cy.use_denoising=True
S.view_settings.view_transform='Khronos PBR Neutral'
def camara(pos,a,fov):
    c=bpy.data.cameras.new('c');c.sensor_fit='VERTICAL';c.angle=math.radians(fov);o=bpy.data.objects.new('c',c);S.collection.objects.link(o);o.location=pos;o.rotation_euler=(Vector(a)-Vector(pos)).to_track_quat('-Z','Y').to_euler();S.camera=o
def pon_focos():
    for x,y,z,r,g,i in FOCOS:
        me=bpy.data.meshes.get('foco'+g)
        if not me:
            bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,radius=r);o=C.object;me=o.data;me.name='foco'+g;me.materials.append(mat('blanco',7,'#ffe9b0'));o.location=(x,y,z)
        else:o=bpy.data.objects.new('f',me);S.collection.objects.link(o);o.location=(x,y,z)
# --- atril: uno solo; la página lo repite cuatro veces y le pone color. Se hornea aparte, parado frente al foro
AY0=-3.5
def atril():
    a=len(OB);y=AY0
    placa('a_base',[red([(-.70,0),(.70,0),(.70,.10),(-.70,.10)],.03)],mat('blanco'),g=.66,bis=.02,pos=(0,y,0))
    placa('a_cuerpo',[red([(-.64,.09),(.64,.09),(.76,1.0),(.60,1.20),(-.60,1.20),(-.76,1.0)],.05)],mat('turq',rug=.35),g=.50,bis=.035,pos=(0,y,0),res=3)
    ex=red([(-.655,.27),(.655,.27),(.655,1.06),(-.655,1.06)],.09);inn=red([(-.585,.34),(.585,.34),(.585,.99),(-.585,.99)],.05)
    placa('a_marco',[ex,inn],mat('oro',rug=.3),g=.07,bis=.018,pos=(0,y-.265,0),res=3)
    placa('a_fondo',[red([(-.60,.32),(.60,.32),(.60,1.01),(-.60,1.01)],.05)],mat('tinta'),g=.03,bis=.004,pos=(0,y-.245,0))
    placa('a_tapa',[red([(-.68,1.19),(.68,1.19),(.72,1.27),(-.72,1.27)],.025)],mat('blanco'),g=.64,bis=.02,pos=(0,y,0))
    L=OB[a:];del OB[a:];return L
if MODO in('previa','atril') and ('atril' in sys.argv):
    ATR=atril()
    if MODO=='previa':
        for k,x in enumerate((-3.1,-1.55,1.55,3.1)):
            for o in ATR:
                q=o.copy();S.collection.objects.link(q);q.location.x+=x
        for o in ATR:o.hide_render=True

if MODO=='atril':
    import numpy as np,json,time
    os.makedirs(SAL,exist_ok=True);pon_focos()
    for x in C.selected_objects:x.select_set(False)
    for o in ATR:
        while o.data.uv_layers:o.data.uv_layers.remove(o.data.uv_layers[0])
        o.data.uv_layers.new(name='luz');o.select_set(True)
    C.view_layer.objects.active=ATR[0];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.004);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(margin=.005,rotate=True);bpy.ops.object.mode_set(mode='OBJECT')
    for o in TEL:o.hide_render=False
    im=bpy.data.images.new('atril',1024,1024,float_buffer=True);im.colorspace_settings.name='Non-Color'
    for m in {q.material for o in ATR for q in o.material_slots}:
        t=m.node_tree;q=t.nodes.new('ShaderNodeTexImage');q.image=im;t.nodes.active=q
    cy.samples=160;bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=8,use_clear=True)
    a=np.empty(1024*1024*4,np.float32);im.pixels.foreach_get(a);np.save(f'{SAL}/atril.npy',a.reshape(1024,1024,4)[::-1,:,:3])
    R={}
    for o in ATR:
        me=o.data;me.calc_loop_triangles();mw=o.matrix_world;nm=mw.to_3x3().inverted().transposed();u=me.uv_layers['luz'].data;e=R.setdefault(o.data.materials[0]['c'],dict(p=[],n=[],u=[],i=[],V={}))
        for t in me.loop_triangles:
            for l in t.loops:
                c=mw@me.vertices[me.loops[l].vertex_index].co;q=(nm@me.corner_normals[l].vector).normalized();w=u[l].uv
                k=(round(c.x*2000),round(c.z*2000),round(-(c.y-AY0)*2000),round(q.x*100),round(q.z*100),round(-q.y*100),round(w.x*4095),round(w.y*4095));j=e['V'].get(k)
                if j is None:j=e['V'][k]=len(e['p'])//3;e['p']+=k[:3];e['n']+=k[3:6];e['u']+=k[6:]
                e['i'].append(j)
    for e in R.values():del e['V']
    json.dump(R,open(f'{SAL}/atril.json','w'),separators=(',',':'));print({k:len(e['i'])//3 for k,e in R.items()})

if MODO=='hornea':
    import numpy as np,time
    RAP=float(os.environ.get('RAPIDO','1'));os.makedirs(SAL,exist_ok=True);pon_focos()
    def solo(L):
        for x in C.selected_objects:x.select_set(False)
        for x in L:x.select_set(True)
        C.view_layer.objects.active=L[0]
    import bmesh
    GR=[o for o in OB if o.name not in('piso','muro','ciclo')]
    for o in GR:
        if o.name.split('_')[0] in('marco','canal','filo','respaldo','respaldo2','ala','borde','ojal','num') or o.name[:5] in('letre','dolar','atina','alpre'):
            b=bmesh.new();b.from_mesh(o.data);R=o.matrix_world.to_3x3();b.normal_update()
            bmesh.ops.delete(b,geom=[f for f in b.faces if (R@f.normal).y>.75],context='FACES');b.to_mesh(o.data);b.free()
    for o in GR:
        while o.data.uv_layers:o.data.uv_layers.remove(o.data.uv_layers[0])
        o.data.uv_layers.new(name='luz')
    solo(GR);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.0015,scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    # lo redondo se desenrolla a mano: una tira para el costado y un disco para la tapa, sin costuras al frente
    for o in GR:
        pf=TORNOS.get(o.name)
        if not pf or o.name.startswith('anillo'):continue
        me=o.data;ud=me.uv_layers['luz'].data;rm=max(q[0] for q in pf);ac=[0]
        for a,b in zip(pf,pf[1:]):ac.append(ac[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
        def largo(rr,z):
            return min((abs(q[0]-rr)+abs(q[1]-z),ac[i])for i,q in enumerate(pf))[1]
        for pl in me.polygons:
            rs=[math.hypot(*me.vertices[v].co.xy)for v in pl.vertices]
            tapa=min(rs)<.01;cx=sum((me.vertices[v].co for v in pl.vertices),Vector())/len(pl.vertices);ac0=math.atan2(cx.x,-cx.y)
            for l in pl.loop_indices:
                c=me.vertices[me.loops[l].vertex_index].co
                if tapa:ud[l].uv=(c.x+20,c.y)
                else:
                    a=math.atan2(c.x,-c.y);a=a if abs(a-ac0)<pi else a-math.copysign(2*pi,a-ac0);ud[l].uv=(a*rm,largo(math.hypot(c.x,c.y),c.z))
    solo(GR);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.object.mode_set(mode='OBJECT')
    # más detalle donde la cámara se acerca
    for o in GR:
        k=dict(pie=1.8,aro=2.2,plato=2,atinale=1.7,alprecio=1.7,letrero1=1.7,letrero0=1.4,dolar2=1.7,dolar1=1.4,cenefa=1.3,respaldo=.7,respaldo2=.6,techo=.2).get(o.name,1)
        if k!=1:
            for q in o.data.uv_layers['luz'].data:q.uv=(q.uv[0]*k,q.uv[1]*k)
    solo(GR);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(margin=.0016,rotate=True);bpy.ops.object.mode_set(mode='OBJECT')
    def uvde(n,fn):
        o=bpy.data.objects[n];me=o.data
        while me.uv_layers:me.uv_layers.remove(me.uv_layers[0])
        u=me.uv_layers.new(name='luz')
        for l in me.loops:u.data[l.index].uv=fn(me.vertices[l.vertex_index].co)
        return o
    RP=11.
    ang=lambda c,y0:math.atan2(c.x,c.y-y0)
    o=bpy.data.objects['piso']
    P=uvde('piso',lambda c:(.5+c.x/RP/2,.5+c.y/RP/2))
    MU=uvde('muro',lambda c:(.5+ang(c,-3.6)/math.radians(156)*.98,.01+c.z/8.5*.98))
    CI=uvde('ciclo',lambda c:(.5+c.x/2.74/2*.98,.01+c.z/4.7*.98))
    def hornea(n,L,tw,th,sp):
        im=bpy.data.images.new(n,tw,th,float_buffer=True);im.colorspace_settings.name='Non-Color'
        for m in {s.material for o in L for s in o.material_slots}:
            t=m.node_tree;q=t.nodes.get('H') or t.nodes.new('ShaderNodeTexImage');q.name='H';q.image=im;t.nodes.active=q
        solo(L);cy.samples=max(4,int(sp*RAP));t0=time.time();bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=8,use_clear=True)
        a=np.empty(tw*th*4,np.float32);im.pixels.foreach_get(a);np.save(f'{SAL}/{n}.npy',a.reshape(th,tw,4)[::-1,:,:3]);print('horneado',n,round(time.time()-t0),'s',flush=True)
    cual=os.environ.get('CUAL','todo,piso,muro,ciclo,telon,mundo,malla').split(',')
    for o in TEL:o.hide_render=True
    if 'todo' in cual:hornea('todo',GR,3072,3072,40)
    if 'piso' in cual:hornea('piso',[P],768,768,160)
    if 'muro' in cual:hornea('muro',[MU],512,128,256)
    if 'ciclo' in cual:hornea('ciclo',[CI],384,384,256)
    if 'mundo' in cual:
        c=bpy.data.cameras.new('e');c.type='PANO';c.panorama_type='EQUIRECTANGULAR';o=bpy.data.objects.new('e',c);S.collection.objects.link(o);o.location=(0,-4.5,2.2);o.rotation_euler=(pi/2,0,0);S.camera=o
        S.render.resolution_x,S.render.resolution_y=512,256;cy.samples=64;S.render.filepath=f'{SAL}/mundo.png';bpy.ops.render.render(write_still=True)
    for o in TEL:o.hide_render=False
    if 'telon' in cual:hornea('telon',TEL,1024,768,128)
    if 'malla' in cual:
        # para la página: x derecha, y arriba, z hacia el público. Un solo archivo binario con todo
        import struct
        grupos={}
        for o in GR:grupos.setdefault('luz_'+o.data.materials[0]['c'],[]).append(o)
        for o in(P,MU,CI,*TEL):grupos[o.name]=[o]
        ind={};bin=bytearray()
        for n,L in grupos.items():
            V={};pos=[];nor=[];uv=[];idx=[]
            for o in L:
                me=o.data;me.calc_loop_triangles();mw=o.matrix_world;nm=mw.to_3x3().inverted().transposed();u=me.uv_layers['luz'].data;cn=me.corner_normals
                W_=[mw@v.co for v in me.vertices]
                for t in me.loop_triangles:
                    for l in t.loops:
                        vi=me.loops[l].vertex_index;c=W_[vi];q=(nm@cn[l].vector).normalized();w=u[l].uv
                        k=(round(c.x*2000),round(c.z*2000),round(-c.y*2000),round(q.x*100),round(q.z*100),round(-q.y*100),round(w.x*65535),round(w.y*65535))
                        j=V.get(k)
                        if j is None:
                            j=V[k]=len(pos)//3;pos+=[max(-32767,min(32767,x)) for x in k[:3]];nor+=k[3:6];uv+=[max(0,min(65535,x)) for x in k[6:]]
                        idx.append(j)
            e={};nv=len(pos)//3
            for nom,arr,f in(('p',pos,'h'),('u',uv,'H'),('n',nor,'b'),('i',idx,'H' if nv<65536 else 'I')):
                while len(bin)%4:bin.append(0)
                a=np.array(arr,dtype={'h':np.int16,'H':np.uint16,'b':np.int8,'I':np.uint32}[f]);e[nom]=[len(bin),len(arr),f];bin+=a.tobytes()
            ind[n]=e;print(n,nv,'vértices',len(idx)//3,'triángulos')
        ind['_focos']=[[round(x,3),round(z,3),round(-y,3),r,g,i]for x,y,z,r,g,i in FOCOS];ind['_m']=dict(PZ=PZ,PY=-PY,W=W,H=H,TZ=TZ,RP=RP,an=W/2+.10,yt=-.66);ind['_col']=COL
        open(f'{SAL}/foro.bin','wb').write(bin);json.dump(ind,open(f'{SAL}/foro.json','w'),separators=(',',':'));print('malla',len(bin)//1024,'KB')

if MODO=='previa':
    pon_focos();abierto='cerrado' not in sys.argv
    if abierto:
        for o in TEL:
            for vv in o.data.vertices:
                s=1 if o.name=='telon_d' else -1;b=s*(W/2+.1);vv.co.x=b+(vv.co.x-b)*.2;vv.co.y=.66+(vv.co.y-.66)*1.25
    if FOTO and abierto:
        im=bpy.data.images.load(FOTO);h=1.95;w=h*im.size[0]/im.size[1]
        me=bpy.data.meshes.new('p');me.from_pydata([(-w/2,0,0),(w/2,0,0),(w/2,0,h),(-w/2,0,h)],[],[(0,1,2,3)]);u=me.uv_layers.new()
        for i,q in enumerate([(0,0),(1,0),(1,1),(0,1)]):u.data[i].uv=q
        o=bpy.data.objects.new('p',me);S.collection.objects.link(o);o.location=(0,PY,PZ-.02);m=bpy.data.materials.new('p');m.use_nodes=True;t=m.node_tree;T=t.nodes.new('ShaderNodeTexImage');T.image=im;b=t.nodes['Principled BSDF'];t.links.new(T.outputs[0],b.inputs['Base Color']);t.links.new(T.outputs[1],b.inputs['Alpha']);me.materials.append(m)
    camara((0,-14.2,2.5),(0,0,2.66),26.5)
    if 'atril' in sys.argv:camara((0,-15.5,3.0),(0,0,2.05),21.0)
    if 'cerca' in sys.argv:camara((0,-7.4,2.5),(.35,.6,2.25),26)
    S.render.resolution_x,S.render.resolution_y=1280,720;cy.samples=24;S.render.filepath=SAL;bpy.ops.render.render(write_still=True)

