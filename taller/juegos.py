"""Dibuja los escenarios de los juegos, la ruleta y el Gran Paquete: python juegos.py CUAL SALIDA.png FUENTE.ttf [muestras] [ancho]
La cámara ve de frente: en el plano y=0 cada unidad mide 100 puntos de una pantalla de 1920x1080. x=0 es el centro y z=0 el borde de abajo.
Así la página sabe dónde poner fotos, números y monitos sin guardar ninguna medida extra. Lo que sale hacia la cámara crece: a(y) = 22/(22+y)."""
import sys,os
CUAL,SALE,F_=sys.argv[1:4];MU=int(sys.argv[4]) if len(sys.argv)>4 else 64;AN=int(sys.argv[5]) if len(sys.argv)>5 else 1920
sys.argv=['foro.py','nada',SALE,F_]
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'foro.py')).read()
exec(src[:src.index('# --- piso: una diana')])
i=src.index('def area(n,pos');exec(src[i:src.index("area('clave'")])
i=src.index('def camara');exec(src[i:src.index('# --- atril: uno solo')])
COL.update(verde='#12a150',verdeo='#0a6b3a',melon='#ff9a4a',piel='#d9b56a',sandia='#f0263c',cielo='#2a1a86',nieve='#fffaf2',oroo='#d98a00')
D=22.
def bul(p,paso,y,r=.055,g='x',cierra=True):
    for i,q in enumerate(camino(p,paso,cierra)):FOCOS.append((q.x,y,q.y,r,g,i))
def caja(x,z,w,h,r=.15):return red([(x-w/2,z-h/2),(x+w/2,z-h/2),(x+w/2,z+h/2),(x-w/2,z+h/2)],r)
def fondo(col1='#8a3dff',col2='#ff2f86',piso=1.05):
    # telones de fondo con pliegues y luces de abajo hacia arriba
    nx,nz=420,3;v=[];f=[]
    for i in range(nx+1):
        x=-17+34*i/nx
        for z in(-1,7,15):v.append((x,5.4+.16*math.sin(x*5.2)+.07*math.sin(x*11.3+1),z))
    for i in range(nx):
        for j in range(2):f.append((i*3+j,i*3+3+j,i*3+4+j,i*3+1+j))
    me=bpy.data.meshes.new('fondo');me.from_pydata(v,[],f);o=bpy.data.objects.new('fondo',me);S.collection.objects.link(o)
    for p in me.polygons:p.use_smooth=True
    reg(o,'fondo',mat('fondo',col='#2a1a7a',rug=.85))
    torno('piso',[(26,0),(10.6,0),(.001,0)],mat('piso',rug=.28),seg=128,pos=(0,1.2,piso-.004))
    for i,(a,b,c) in enumerate([(10.2,10.9,'oro'),(8.2,8.7,'rosa'),(6.6,6.9,'turq')]):torno('an%d'%i,[(b,.0),(a,.0)],mat(c,rug=.3),seg=160,pos=(0,1.2,piso+.004*i))
    for i,x in enumerate((-12,-9.2,-6.2,-3.1,0,3.1,6.2,9.2,12)):area('col%d'%i,(x,4.55,piso+.1),(x,5.2,8),520,.7,col1 if i%2 else col2,ap=1.7)
    area('clave',(-6,-15,13),(0,0,4.6),2600,3.2,'#fff6ea');area('relleno',(8,-16,7),(0,0,5),620,6,'#cfdcff')
    area('techo',(0,-3.5,14.5),(0,0,5),900,7,'#fff0dc',tamy=1.5)
    S.world=bpy.data.worlds.new('w');S.world.use_nodes=True;q=S.world.node_tree.nodes['Background'];q.inputs[0].default_value=(.10,.12,.30,1);q.inputs[1].default_value=.4
def letrero(P,x,z=9.72,y=-.35,tam=.86,h=1.24,dos=None):
    """Todos los letreros miden lo mismo de alto y de letra. P: [(palabras, color)] en un renglón; dos: segundo renglón"""
    R=[P]+([dos] if dos else []);H_=h+(.80 if dos else 0);w=0;F=[]
    for r in R:
        L=[]
        for s_,c in r:o=letra('lt%d%s'%(len(OB),s_[:2]),s_,mat('l_'+c,col=COL[c],rug=.75),tam,g=.18,bis=.02,esp=1.03);L.append((o,o.dimensions.x))
        F.append((L,sum(q[1] for q in L)+.30*(len(L)-1)));w=max(w,F[-1][1])
    w+=1.0
    placa('l0',[caja(x,z,w+.42,H_+.42,.36)],mat('tinta'),g=.22,bis=.05,pos=(0,y+.16,0))
    placa('l1',[caja(x,z,w,H_,.22)],mat('blanco'),g=.16,bis=.035,pos=(0,y,0))
    for i,(L,t) in enumerate(F):
        e=x-t/2
        for o,d in L:o.location=(e+d/2,y-.15,z+((.40,-.40)[i] if dos else 0)-.0);e+=d+.30
    bul(caja(x,z,w+.21,H_+.21,.29),.3,y+.04,.05,'let')
def pedestal(x,z,r,col='rosa',y=0.,s=1):
    """Pedestal redondo. z: altura de la tapa"""
    b=1.05;h=z-b
    torno('pe%s'%x,[(r*1.04,0),(r*1.04,.08),(r*.96,.14),(r*.80,.24),(r*.76,max(.3,h-.42)),(r*.9,h-.30)],mat(col,rug=.35),pos=(x,y,b))
    torno('pa%s'%x,[(r*.92,h-.32),(r*1.05,h-.29),(r*1.08,h-.25),(r*1.08,h-.07),(r*1.05,h-.03),(r*.96,h-.02)],mat('oro',rug=.3),pos=(x,y,b))
    torno('pt%s'%x,[(r*1.0,h-.05),(r*1.0,h-.02),(r*.98,h),(.001,h)],mat('blanco',rug=.15),pos=(x,y,b))
    n=max(14,round(r*2*pi/.30))
    for i in range(n):
        a=2*pi*i/n;FOCOS.append((x+r*1.09*math.sin(a),y-r*1.09*math.cos(a),b+h-.16,.045,'ped%s'%x,i))
def girado(o,x,y,z,rx=pi/2,rz=0):o.rotation_euler=(rx,0,rz);o.location=(x,y,z);return o

def montana():
    fondo('#7a35ff','#ff5a2a')
    placa('mo0',[circ(2.2,7.42,7.72,96)],mat('oroo',rug=.35),g=.5,bis=.12,pos=(0,3.3,0),res=4);placa('mo1',[circ(1.88,7.42,7.72,96),circ(1.75,7.42,7.72,96)],mat('oro',rug=.3),g=.2,bis=.05,pos=(0,3.0,0));dolar('mo2',3.5,7.42,2.95,7.72,orilla=False)
    X0,Z0,DX,DZ=-7.4,2.5,.50,.212;P=lambda k:(X0+DX*k,Z0+DZ*k);x1,z1=P(25)
    # cerros de atrás
    placa('c1',[[(-10.5,0),(-10.5,2.6),(-7.5,3.9),(-5.2,3.2),(-1.2,6.2),(.6,5.6),(3.6,8.6),(4.6,7.9),(7.2,3.2),(10.5,2.2),(10.5,0)]],mat('c1',col='#41209c',rug=.7),g=.3,bis=.06,pos=(0,2.4,0))
    # la montaña: capas que se asoman una detrás de otra
    bor=[(x1+.62,z1-.02),(x1+.95,z1-1.0),(x1+.60,z1-2.0),(x1+1.05,z1-3.3),(x1+.75,z1-4.6),(x1+1.5,1.0),(x1+1.6,0)]
    placa('m0',[[(-9.2,0),(-9.2,Z0-.02),(X0-.45,Z0),(x1+.62,z1+.28*0)]+bor],mat('violeta',rug=.55),g=1.5,bis=.10,pos=(0,.35,0),res=3)
    for i,(k,c,dy) in enumerate([(.95,'#7d4bf0',-.42),(2.0,'#5b27cf',-.50),(3.1,'#4417a6',-.58)]):
        n=26;t=[(-9.0,0)]+[(-9.0+(x1-.2+9.0)*j/n-(0 if j<n else .1),Z0+(z1-Z0)*max(0,(-9.0+(x1-.2+9.0)*j/n-X0))/(x1-X0)-k+(.16*math.sin(j*1.7+i*2)+.10*math.sin(j*3.1+i))) for j in range(n+1)]+[(x1-.1+.3*i*0,0)]
        placa('mc%d'%i,[t],mat('mc%d'%i,col=c,rug=.6),g=.2,bis=.05,pos=(0,dy+.05,0))
    # el camino: 25 escalones, cada cinco uno dorado con su bandera
    for k in range(26):
        x,z=P(k);placa('e%d'%k,[caja(x,z-.09,DX*.90,.22,.05)],mat('oro' if k%5==0 and k else 'blanco',rug=.35),g=1.25,bis=.03,pos=(0,-.05,0))
    for k in(5,10,15,20,25):
        x,z=P(k);c='rosa' if k==25 else 'turq'
        placa('b%d'%k,[[(q[0]+x,z-1.36+q[1]) for q in etiq(.86,1.12,.24,.06)],circ(.07,x,z-.40,24)],mat(c,rug=.4),g=.12,bis=.02,pos=(0,-.92,0))
        letra('bn%d'%k,str(k),mat('blanco',rug=.35),.52,g=.10,bis=.014,pos=(x,-1.03,z-.93))
    # nieve en la punta
    placa('nieve',[[(x1-1.9,z1-.80),(x1-1.45,z1-1.25),(x1-1.0,z1-.95),(x1-.55,z1-1.55),(x1-.1,z1-1.1),(x1+.35,z1-1.7),(x1+.72,z1-1.2),(x1+.60,z1-.12),(x1-.1,z1-.30)]],mat('nieve',rug=.6),g=.16,bis=.06,pos=(0,-.47,0))
    letrero([('LA MONTAÑA','rosa'),('SINIESTRA','violeta')],-3.85)

def plinko():
    fondo('#0fb9b4','#8a3dff')
    PX,PR,Z0=.96,.55,9.0  # ancho de columna, alto de renglón, primer renglón
    placa('t0',[caja(0,5.45,9.9,10.2,.5)],mat('tinta'),g=.3,bis=.06,pos=(0,.55,0))
    placa('t1',[caja(0,5.45,9.5,9.8,.4),caja(0,5.45,8.86,9.2,.25)],mat('oro',rug=.35),g=.9,bis=.06,pos=(0,.0,0),res=3)
    placa('t2',[caja(0,5.45,9.0,9.3,.25)],mat('turq',rug=.5),g=.1,bis=.02,pos=(0,.40,0))
    bul(caja(0,5.45,9.18,9.5,.33),.36,-.47,.07,'mar')
    for i in range(1,6):
        placa('ra%d'%i,[caja(0,5.45,9.0-1.5*i,9.3-1.4*i,.2)],mat('rt%d'%i,col=['#12a7a6','#0fb9b4'][i%2],rug=.5),g=.04,bis=.008,pos=(0,.35-.005*i,0))
    for r in range(12):
        z=Z0-PR*r
        for c in range(10):
            x=(c-4)*PX if r%2==0 else (c-4.5)*PX
            if abs(x)>4.36:continue
            torno('p%d_%d'%(r,c),[(.105,-.36),(.105,.02),(.09,.05),(.001,.055)],mat('blanco',rug=.3),seg=20);girado(C.view_layer.objects.active,x,-.02,z)
    V=['100','500','1,000','0','10,000','0','1,000','500','100'];K=['violeta','rosa','naranja','tinta','oro','tinta','naranja','rosa','violeta']
    for c in range(9):
        x=(c-4)*PX;placa('s%d'%c,[caja(x,1.52,PX-.10,1.24,.06)],mat(K[c],rug=.5),g=.22,bis=.03,pos=(0,.16,0));m=mat('tinta' if K[c]=='oro' else 'blanco',rug=.4)
        if len(V[c])>3:
            letra('sn%d'%c,V[c][:-4],m,.60,g=.08,bis=.008,pos=(x,-.0,1.76));letra('sm%d'%c,'MIL',m,.36,g=.04,bis=.006,pos=(x,-.0,1.30))
        else:letra('sn%d'%c,V[c],m,{3:.40,1:.78}[len(V[c])],g=.08,bis=.008,pos=(x,-.0,1.50))
    for c in range(10):placa('d%d'%c,[caja((c-4.5)*PX if 0<c<9 else (c-4.5)*PX*.99,1.75,.09,1.7,.03)],mat('blanco',rug=.35),g=.42,bis=.02,pos=(0,.0,0))
    letrero([('PLINKO','rosa')],7.32)

def tiempo():
    fondo('#ff8a1f','#e8175d')
    cx,cz,r=-5.35,5.75,3.35
    def disco(n,perf,m,y=0,s=144):torno(n,perf,m,seg=s);return girado(C.view_layer.objects.active,cx,y,cz)
    disco('k0',[(r+.42,-.55),(r+.42,.05),(r+.34,.20),(r+.12,.26),(r-.02,.18),(r-.06,.02)],mat('oro',rug=.25))
    disco('k1',[(r,-.05),(.001,-.05)],mat('blanco',rug=.4))
    disco('k2',[(r*.80,-.02),(r*.62,-.02)],mat('rosa',rug=.45));disco('k3',[(r*.60,-.01),(.001,-.01)],mat('tinta',rug=.4))
    for i in range(60):
        a=2*pi*i/60;L=.34 if i%5==0 else .17;w=.10 if i%5==0 else .05;rr=r-.12-L/2
        o=placa('t%d'%i,[caja(0,0,w,L,.02)],mat('tinta' if i%5==0 else 'rosa'),g=.05,bis=.008);o.rotation_euler=(pi/2,a,0);o.location=(cx+rr*math.sin(a),-.08,cz+rr*math.cos(a))
    placa('co',[caja(cx,cz+r+.72,.95,.62,.12)],mat('oro',rug=.3),g=.7,bis=.06);placa('co2',[caja(cx,cz+r+1.12,1.35,.42,.12)],mat('naranja',rug=.3),g=.9,bis=.06)
    for s in(-1,1):
        o=placa('or%d'%s,[caja(0,0,.62,.5,.1)],mat('oro',rug=.3),g=.55,bis=.05);o.rotation_euler=(pi/2,s*.72,0);o.location=(cx+s*(r+.62)*math.sin(.72),0,cz+(r+.62)*math.cos(.72))
    for i in range(48):
        a=2*pi*i/48;FOCOS.append((cx+(r+.20)*math.sin(a),-.27,cz+(r+.20)*math.cos(a),.06,'rel',i))
    pedestal(2.0,2.45,1.75,'violeta')
    fx=7.25;fl=lambda z,s:red([(fx,z+s*1.62),(fx+1.95,z+s*.02),(fx+1.22,z+s*.02),(fx+1.22,z-s*1.30),(fx-1.22,z-s*1.30),(fx-1.22,z+s*.02),(fx-1.95,z+s*.02)],.12)
    for z,s,c,t in((6.72,1,'turq','MÁS'),(3.30,-1,'rosa','MENOS')):
        e=fl(z,s);ce=z+s*.16;lz=float(os.environ.get('LUZ','0'))
        placa('f0%s'%s,[red([(fx+(q[0]-fx)*1.10,ce+(q[1]-ce)*1.12) for q in e],.02)],mat('tinta'),g=.3,bis=.05,pos=(0,.16,0))
        placa('f%s'%s,[e],mat(c,rug=.4) if lz else mat(c+'a',col={'turq':'#0a5f6b','rosa':'#7a1240'}[c],rug=.5),g=.4,bis=.06,pos=(0,-.05,0),res=3)
        if lz:m=M[c].node_tree.nodes['Principled BSDF'];m.inputs['Emission Color'].default_value=(*lin(COL[c]),1);m.inputs['Emission Strength'].default_value=.55
        letra('ft%s'%s,t,mat('blanco',rug=.35) if lz else mat('gris',col='#a79ccb',rug=.5),.76,g=.10,bis=.014,pos=(fx,-.32,z-s*.55))
    letrero([('EL TIEMPO','rosa'),('ES ORO','violeta')],3.7)

def reloj():
    fondo('#e8175d','#6a35e0')
    placa('mu',[caja(-1.1,4.95,16.4,7.0,.4)],mat('violeta',rug=.5),g=.5,bis=.07,pos=(0,.95,0))
    XS=[-7.0,-3.07,.86,4.79]
    for i,(x,c) in enumerate(zip(XS,('turq','naranja','rosa','oro'))):
        placa('n%d'%i,[caja(x,5.45,3.72,5.4,.3),caja(x,5.45,3.30,4.98,.2)],mat(c,rug=.4),g=.9,bis=.05,pos=(0,.35,0),res=3)
        placa('nf%d'%i,[caja(x,5.45,3.4,5.1,.2)],mat('nf',col='#24309c',rug=.8),g=.05,bis=.01,pos=(0,.68,0))
        placa('ns%d'%i,[caja(x,3.12,3.30,.30,.08)],mat('blanco',rug=.3),g=.95,bis=.04,pos=(0,.2,0))
        area('nl%d'%i,(x,-.05,7.7),(x,.5,5),70,2.4,'#dff0ff',tamy=.3)
        placa('eb%d'%i,[[(q[0]+x,q[1]*-1+2.62) for q in [(-1.5,0),(1.5,0),(1.5,.95),(1.18,1.32),(-1.18,1.32),(-1.5,.95)]]],mat('blanco',rug=.4),g=.16,bis=.03,pos=(0,-.30,0))
    # palanca
    placa('pb',[caja(8.35,2.3,1.6,2.5,.2)],mat('rosa',rug=.4),g=1.2,bis=.08,pos=(0,.0,0));placa('pr',[caja(8.35,2.45,.42,1.5,.18)],mat('negro'),g=.1,bis=.02,pos=(0,-.62,0))
    bpy.ops.mesh.primitive_cylinder_add(radius=.13,depth=3.2,location=(8.35,-1.0,4.2),rotation=(.22,0,0));reg(C.object,'pv',mat('blanco',rug=.25,met=.2));bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.46,segments=48,ring_count=24,location=(8.35,-1.35,5.85));reg(C.object,'pe',mat('oro',rug=.2));bpy.ops.object.shade_smooth()
    letrero([('CONTRA','rosa'),('RELOJ','violeta')],-3.6)
    placa('ca0',[caja(3.55,9.72,4.0,1.66,.36)],mat('oro',rug=.3),g=.4,bis=.06,pos=(0,-.2,0));placa('ca1',[caja(3.55,9.72,3.6,1.24,.22)],mat('tinta',rug=.3),g=.1,bis=.02,pos=(0,-.40,0))

def zona():
    fondo('#0fb9b4','#ff6b1a')
    pedestal(-4.1,2.45,1.95,'turq')
    x=4.3;placa('b0',[caja(x,5.2,5.3,9.2,.5)],mat('tinta'),g=.3,bis=.06,pos=(0,.45,0));placa('b1',[caja(x,5.2,4.9,8.8,.4),caja(x,5.2,4.2,8.1,.2)],mat('oro',rug=.35),g=.8,bis=.06,pos=(0,.05,0),res=3)
    placa('b2',[caja(x,5.2,4.3,8.2,.2)],mat('blanco',rug=.5),g=.06,bis=.01,pos=(0,.35,0));bul(caja(x,5.2,4.55,8.45,.3),.36,-.37,.07,'zo')
    # escala de colores, de abajo hacia arriba, y rayas
    n=24
    for i in range(n):
        t=i/(n-1);c=[(.06,.72,.70),(1,.71,.08),(.91,.09,.36)];k=t*2;a,b=(c[0],c[1]) if k<1 else (c[1],c[2]);k=k%1 if t<1 else 1
        h='#%02x%02x%02x'%tuple(int(255*(a[j]*(1-k)+b[j]*k)) for j in range(3));placa('es%d'%i,[caja(x+.95,1.6+7.2*(i+.5)/n,1.7,7.2/n-.05,.03)],mat('es%d'%i,col=h,rug=.45),g=.10,bis=.015,pos=(0,.26,0))
    letrero([('EN LA ZONA','rosa'),('GANADORA','violeta')],-4.05)

def fruta(x,z,r,tipo):
    lado=1 if x<0 else -1;ry=.10*lado;cas='piel' if tipo=='melon' else 'verdeo'
    n=60;v=[];f=[]  # media esfera con la cara hacia el público
    perf=[(r*math.cos(a),-r*math.sin(a)*1.0) for a in [pi/2*i/24 for i in range(25)]]
    def gira(o,y=0):o.rotation_euler=(pi/2,0,-ry);o.location=(x,y,z);return o
    torno('fr'+tipo,[(max(.001,a),b) for a,b in perf][::-1],mat(cas,rug=.6),seg=160);gira(C.view_layer.objects.active)
    if tipo=='melon':
        C_=[(1.0,.93,'melcla','#f6e3b0'),(.93,.86,'melver','#b9d36a'),(.86,.39,'melon',None)]
    else:C_=[(1.0,.955,'verde',None),(.955,.885,'sanbla','#f3f7dc'),(.885,.0,'sandia',None)]
    for i,(a,b,nm,c) in enumerate(C_):torno('fc%s%d'%(tipo,i),[(r*a,.01+.004*i),(max(.001,r*b),.01+.004*i)],mat(nm,col=c or COL.get(nm),rug=.35),seg=160);gira(C.view_layer.objects.active)
    import random;rn=random.Random(3)
    def punto(a,b,h=.02):   # de la cara al mundo
        q=mathutils.Matrix.Rotation(-ry,3,'Z')@Vector((a,-h,b));return(x+q.x,q.y,z+q.z)
    if tipo=='melon':
        torno('hue',[(r*.40,.03),(r*.36,.03),(r*.30,-.14),(.001,-.22)],mat('melh',col='#e8701f',rug=.5),seg=96);gira(C.view_layer.objects.active)
        for i in range(34):
            a=rn.uniform(0,2*pi);q=r*.30*math.sqrt(rn.random());bpy.ops.mesh.primitive_uv_sphere_add(radius=.085,segments=16,ring_count=8,location=punto(q*math.cos(a),q*math.sin(a),-.06),rotation=(0,rn.uniform(0,3),-ry),scale=(1.5,.5,.8));reg(C.object,'sem',mat('semm',col='#fbe6a8',rug=.35))
    else:
        for i in range(30):
            an=2*pi*i/30+rn.uniform(-.07,.07);q=r*(.62,.36,.52)[i%3]+rn.uniform(-.12,.12);bpy.ops.mesh.primitive_uv_sphere_add(radius=.105,segments=16,ring_count=8,location=punto(q*math.cos(an),q*math.sin(an),.01),rotation=(0,pi/2-an,-ry),scale=(1.5,.35,.75));reg(C.object,'sem',mat('negro',rug=.25))
import mathutils
def melon():
    fondo('#ff9a4a','#e8175d')
    for x,t,c in((-6.55,'melon','naranja'),(6.55,'sandia','verde')):
        torno('ba'+t,[(1.5,0),(1.5,.25),(1.4,.45),(1.35,.55)],mat(c,rug=.4),pos=(x,.3,1.05));fruta(x,5.2,2.55,t)
        placa('eq'+t,[[(q[0]+x,q[1]+1.12) for q in etiq(3.9,1.62,.40,.1)]],mat('tinta'),g=.16,bis=.03,pos=(0,-1.45,0));placa('er'+t,[[(q[0]+x,q[1]+1.20) for q in etiq(3.64,1.44,.36,.1)]],mat('blanco',rug=.4),g=.16,bis=.03,pos=(0,-1.55,0))
    pedestal(0,2.45,1.85,'rosa')
    letrero([('CON MELÓN','rosa'),('O CON SANDÍA','violeta')],0)

def ruleta():
    fondo('#ffb515','#e8175d')
    # marco: dos torres y al centro el hueco donde la página dibuja la rueda
    for s in(-1,1):
        placa('to%d'%s,[red([(s*3.45,1.0),(s*5.0,1.0),(s*4.75,9.2),(s*4.35,9.9),(s*3.45,9.9)],.15)],mat('violeta',rug=.45),g=2.2,bis=.09,pos=(0,.6,0),res=3)
        placa('tc%d'%s,[red([(s*3.7,1.5),(s*4.62,1.5),(s*4.42,8.9),(s*4.12,9.4),(s*3.7,9.4)],.1)],mat('rosa',rug=.4),g=.1,bis=.03,pos=(0,-.55,0))
        bul([(s*4.12,1.9),(s*4.06,9.0)],.42,-.64,.085,'to%d'%s,False)
        torno('eje%d'%s,[(.95,0),(.95,.35),(.75,.5),(.32,.56),(.001,.56)],mat('oro',rug=.25),seg=64);girado(C.view_layer.objects.active,s*4.12*1.0,-.62,5.45)
        # flechas que señalan el número
        placa('fl%d'%s,[red([(s*3.05,5.45),(s*3.95,5.95),(s*3.95,4.95)],.05)],mat('blanco',rug=.3),g=.3,bis=.05,pos=(0,-1.35,0))
    placa('tra',[caja(0,5.45,6.9,9.6,.1)],mat('negro'),g=.1,bis=.02,pos=(0,1.6,0))
    torno('bas',[(5.9,0),(5.9,.2),(5.6,.35),(.001,.35)],mat('oro',rug=.35),pos=(0,1.6,1.05));torno('bas2',[(5.3,.3),(5.3,.5),(5.1,.6),(.001,.6)],mat('blanco',rug=.3),pos=(0,1.6,1.05))
    letrero([('LA','rosa'),('RULETA','violeta')],0,9.5,y=-1.0)

def paquete():
    fondo('#ffb515','#8a3dff')
    # moño gigante atrás
    for s in(-1,1):
        placa('mo%d'%s,[red([(0,7.0),(s*2.6,9.0),(s*4.4,8.6),(s*4.5,6.0),(s*2.8,5.2)],.7)],mat('telon',rug=.4),g=.8,bis=.25,pos=(0,3.3,0),res=5)
        placa('mi%d'%s,[red([(s*.9,7.0),(s*2.7,8.1),(s*3.6,7.8),(s*3.65,6.5),(s*2.7,6.0)],.5)],mat('mo2',col='#7d0530',rug=.6),g=.2,bis=.06,pos=(0,2.75,0))
        placa('li%d'%s,[[(s*.3,6.8),(s*1.5,6.8),(s*3.6,1.0),(s*2.6,1.7),(s*1.7,1.0)]],mat('telon',rug=.4),g=.3,bis=.08,pos=(0,3.6,0))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1.0,segments=48,ring_count=24,location=(0,2.6,7.0),scale=(1,.6,1.05));reg(C.object,'nudo',mat('rosa',rug=.35));bpy.ops.object.shade_smooth()
    for x,z,r,c in((-6.1,2.05,2.35,'turq'),(0,2.75,2.45,'rosa'),(6.1,2.05,2.35,'naranja')):pedestal(x,z,r,c,y=.4)
    letrero([('EL GRAN','rosa'),('PAQUETE','violeta')],0)

def golf():
    """Rampa de mini golf: s va de 0 (enfrente) a 1 (atrás) y u es el ancho. En la página: y=-.6+5.4*s, z=1.35+3.7*s"""
    fondo('#12a150','#0fb9b4')
    P=lambda u,s:(u,-.6+5.4*s,1.35+3.7*s)
    def capa(n,m,U,S0,S1,al=.012,g=.0,k=1):   # franja pegada a la rampa
        v=[];f=[];K=24
        for i in range(K+1):
            t=S0+(S1-S0)*i/K
            for u in U:x,y,z=P(u,t);v.append((x,y-al*.6,z+al))
        for i in range(K):f.append((2*i,2*i+1,2*i+3,2*i+2))
        me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);o=bpy.data.objects.new(n,me);S.collection.objects.link(o);return reg(o,n,m)
    W=2.75
    pa=mat('pasto',col='#22b04e',rug=.95);t=pa.node_tree;b=t.nodes['Principled BSDF'];n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=60;u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=.5;t.links.new(n.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal'])
    # cuerpo de la rampa
    v=[];f=[(0,1,3,2),(0,2,6,4),(1,5,7,3),(0,4,5,1)]
    for q in(0,1):
        for u in(-W-.32,W+.32):x,y,z=P(u,q);v.append((x,y,z-.02))
    for q in(0,1):
        for u in(-W-.32,W+.32):x,y,z=P(u,q);v.append((x,y,1.0))
    v=[v[0],v[1],v[2],v[3],v[4],v[5],v[6],v[7]];me=bpy.data.meshes.new('ra');me.from_pydata(v,[],f);o=bpy.data.objects.new('ra',me);S.collection.objects.link(o);reg(o,'ra',mat('violeta',rug=.4))
    for i in range(12):capa('c%d'%i,pa if i%2 else mat('pasto2',col='#2fc45f',rug=.95),(-W,W),i/12,(i+1)/12,.004)
    for i,s in enumerate((.10,.23,.36,.49,.62)):capa('l%d'%i,mat('blanco',rug=.5),(-W,W),s-.008,s+.008,.02)
    # barandal redondo y bolitas
    for sg in(-1,1):
        A,B=Vector(P(sg*(W+.17),-.02)),Vector(P(sg*(W+.17),1.02));cu=bpy.data.curves.new('ba','CURVE');cu.dimensions='3D';cu.bevel_depth=.19;cu.bevel_resolution=6;cu.use_fill_caps=True;q=cu.splines.new('POLY');q.points.add(1);q.points[0].co=(*A,1);q.points[1].co=(*B,1);o=bpy.data.objects.new('ba',cu);S.collection.objects.link(o);reg(malla(o),'ba%d'%sg,mat('blanco',rug=.3))
        for i in range(15):p=A+(B-A)*(i+.5)/15;FOCOS.append((p.x,p.y-.10,p.z+.17,.06,'ba',i))
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.34,segments=32,ring_count=16,location=A);reg(C.object,'bo%d'%sg,mat('rosa',rug=.3));bpy.ops.object.shade_smooth()
    A,B=P(-W-.17,1.01),P(W+.17,1.01);cu=bpy.data.curves.new('bt','CURVE');cu.dimensions='3D';cu.bevel_depth=.19;q=cu.splines.new('POLY');q.points.add(1);q.points[0].co=(*A,1);q.points[1].co=(*B,1);o=bpy.data.objects.new('bt',cu);S.collection.objects.link(o);reg(malla(o),'bt',mat('blanco',rug=.3))
    x,y,z=P(0,0);placa('fr',[caja(0,1.12,2*W+.72,.56,.1)],mat('rosa',rug=.35),g=.16,bis=.04,pos=(0,-.68,0));bul(caja(0,1.12,2*W+.5,.34,.1),.32,-.80,.05,'fr')
    # hoyo y bandera
    x,y,z=P(0,.86);an=math.atan2(3.7,5.4)
    for r,c,al in((.46,'blanco',.012),(.37,'negro',.022)):bpy.ops.mesh.primitive_circle_add(vertices=64,radius=r,fill_type='NGON',location=(x,y-al*.6,z+al),rotation=(an,0,0));reg(C.object,'h'+c,mat(c,rug=.7))
    bpy.ops.mesh.primitive_cylinder_add(radius=.05,depth=2.3,location=(x,y+.12,z+1.15));reg(C.object,'asta',mat('blanco',rug=.3))
    placa('ban',[red([(.04,0),(1.35,-.42),(.04,-.86)],.05)],mat('rosa',rug=.45),g=.05,bis=.015,pos=(x,y+.12,z+2.28))
    # tablero para los cinco artículos y tarima del premio
    placa('t0',[caja(-2.85,8.72,12.9,3.4,.4)],mat('tinta'),g=.3,bis=.06,pos=(0,.4,0));placa('t1',[caja(-2.85,8.72,12.5,3.0,.3)],mat('noche2',col='#2a1a86',rug=.6),g=.1,bis=.03,pos=(0,.22,0));bul(caja(-2.85,8.72,12.7,3.2,.35),.36,.14,.05,'ta')
    pedestal(6.55,3.05,2.35,'naranja',y=.6)
    letrero([('EL HOYO','rosa')],6.75,9.32,y=-.2,dos=[('GANADOR','violeta')])

def gradas():
    """Las gradas del público vistas desde el foro. Fila r: y=.6+1.6*r, piso en z=1.4+1.35*r; el barandal tapa hasta z+.55. En medio, la escalera (x de -1.35 a 1.35)"""
    fondo('#8a3dff','#ff2f86')
    for o in S.collection.objects:
        if o.name=='fondo' or o.name.startswith('col'):o.location.y+=5.2
        if o.name.startswith('col'):o.location.z+=5.6
    N=5;Y=lambda r:.6+1.6*r;Z=lambda r:1.4+1.35*r;AX=1.62
    KF=['violeta','rosa','turq','naranja','violeta'];KP=['rosa','violeta','rosa','violeta','rosa']
    for r in range(N):
        y,z=Y(r),Z(r)
        for s in(-1,1):
            x0,x1=AX+.12,10.9+.5*r;cx=s*(x0+x1)/2;w=x1-x0
            placa('pi%d%d'%(r,s),[caja(cx,z-.7,w,1.4,.05)],mat('tinta'),g=1.7,bis=.03,pos=(0,y+.35,0))          # piso de la fila
            placa('ba%d%d'%(r,s),[caja(cx,z-.36,w,1.80,.10)],mat(KF[r],rug=.42),g=.18,bis=.045,pos=(0,y-.62,0))       # barandal
            n=int(w/1.55)
            for i in range(n):placa('ta%d%d%d'%(r,s,i),[caja(s*(x0+(i+.5)*w/n),z-.34,w/n-.26,1.02,.12)],mat('b'+KF[r],col={'violeta':'#4a1fc0','rosa':'#b50f45','turq':'#0a8f8b','naranja':'#d8530d'}[KF[r]],rug=.55),g=.06,bis=.02,pos=(0,y-.715,0))
            placa('pa%d%d'%(r,s),[caja(cx,z+.52,w+.06,.16,.07)],mat('oro',rug=.3),g=.34,bis=.05,pos=(0,y-.64,0))
            bul([(s*(x0+.18),z+.30),(s*(x1-.1),z+.30)],.42,y-.75,.055,'g%d%d'%(r,s),False)
    # escalera: dos escalones por fila, alfombra y filo claro
    K=2*N
    for k in range(-1,K):
        z=Z(0)+.675*(k-.0)-.0 if k>=0 else Z(0)-.34;y=.6+.8*k-.9
        if k<0:z=1.05+.17
        h=max(.2,z-.6)
        placa('es%d'%k,[caja(0,z-h/2,2*AX-.1,h,.03)],mat('blanco',rug=.4),g=.86,bis=.03,pos=(0,y+.1,0))
        placa('al%d'%k,[caja(0,z-h/2+.012,1.86,h,.03)],mat('telon',rug=.8),g=.88,bis=.03,pos=(0,y+.09,0))
        placa('fi%d'%k,[caja(0,z-.045,1.9,.07,.02)],mat('oro',rug=.3),g=.10,bis=.015,pos=(0,y-.345,0))
        for s in(-1,1):FOCOS.append((s*1.27,y-.36,z-.16,.055,'esc%d'%s,k+1))
    # postes y pasamanos a los lados de la escalera
    for s in(-1,1):
        for r in range(N):
            bpy.ops.mesh.primitive_cylinder_add(radius=.07,depth=1.5,location=(s*AX,Y(r)-.62,Z(r)+.35));reg(C.object,'po%d'%r,mat('oro',rug=.25));bpy.ops.object.shade_smooth()
            bpy.ops.mesh.primitive_uv_sphere_add(radius=.15,segments=32,ring_count=16,location=(s*AX,Y(r)-.62,Z(r)+1.18));reg(C.object,'pb%d'%r,mat('blanco' if r%2 else 'rosa',rug=.25));bpy.ops.object.shade_smooth()
    # puerta de arriba, por donde entra el público
    y=Y(N-1)+1.5;z=Z(N-1)
    placa('ar0',[red([(-2.1,z-.2),(2.1,z-.2),(2.1,z+2.7),(1.35,z+3.4),(-1.35,z+3.4),(-2.1,z+2.7)],.3)],mat('oro',rug=.3),g=.4,bis=.08,pos=(0,y,0))
    placa('ar1',[red([(-1.65,z-.2),(1.65,z-.2),(1.65,z+2.5),(1.05,z+3.0),(-1.05,z+3.0),(-1.65,z+2.5)],.25)],mat('telon',rug=.6),g=.1,bis=.03,pos=(0,y-.24,0))
    bul([(-1.88,z),(-1.88,z+2.6),(-1.2,z+3.2),(1.2,z+3.2),(1.88,z+2.6),(1.88,z)],.34,y-.27,.07,'pta',False)
    for s in(-1,1):area('gr%d'%s,(s*7,-7,11),(s*4,3,3.5),520,4,'#ffe9d0')
    area('pue',(0,3,13),(0,8,8),420,2.4,'#fff2dd')

def telon():
    nx,nz=700,10;v=[];f=[]
    for i in range(nx+1):
        x=-10.4+20.8*i/nx;fa=x*4.6+.6*math.sin(x*1.3)+.3*math.sin(x*3.7)
        for j in range(nz+1):v.append((x+.06*math.cos(fa),-.02+.22*math.sin(fa)+.05*math.sin(fa*2+1),-.6+12*j/nz))
    for i in range(nx):
        for j in range(nz):k=nz+1;f.append((i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1))
    me=bpy.data.meshes.new('telon');me.from_pydata(v,[],f);o=bpy.data.objects.new('telon',me);S.collection.objects.link(o)
    for p in me.polygons:p.use_smooth=True
    reg(o,'telon',mat('telon',rug=.5));area('clave',(-4,-15,15),(0,0,4.6),2600,3,'#fff6ea');area('r',(6,-14,2),(0,0,6),700,6,'#ff9ac0')
    S.world=bpy.data.worlds.new('w');S.world.use_nodes=True;S.world.node_tree.nodes['Background'].inputs[1].default_value=.3

globals()[CUAL]()
def pon_focos():
    for x,y,z,r,g,i in FOCOS:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=r,location=(x,y,z));C.object.data.materials.append(mat('foquito',.9,'#ffb84d'))
pon_focos()
import json
J=[]
for x,y,z,r,g,i in FOCOS:
    a=D/(D+y)
    if g[:3]=='ped':
        cx=float(g[3:]);
        if y>min(q[1] for q in FOCOS if q[4]==g)+abs(max(q[0] for q in FOCOS if q[4]==g)-cx)*.92:continue   # los de atrás no se ven
    J.append([round(96+10*x*a,2),round(108-10*(5.4+(z-5.4)*a),2),round(10*r*a,2),i])
json.dump(J,open(os.path.splitext(SALE)[0]+'.json','w'),separators=(',',':'))
S.render.engine='CYCLES';cy=S.cycles;cy.device='CPU';cy.max_bounces=6;cy.diffuse_bounces=3;cy.sample_clamp_indirect=6;cy.use_denoising=True;cy.samples=MU
S.view_settings.view_transform='Khronos PBR Neutral'
camara((0,-22,5.4),(0,0,5.4),math.degrees(2*math.atan(5.4/22)));S.camera.data.clip_end=200
S.render.resolution_x,S.render.resolution_y=AN,AN*9//16;S.render.filepath=SALE;bpy.ops.render.render(write_still=True)
