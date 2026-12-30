"""Dibuja las postales de los viajes, todas con diseño propio: python viajes.py CUAL SALIDA.png FUENTE.ttf [muestras] [ancho]"""
import sys,os,random
CUAL,SALE,F_=sys.argv[1:4];MU=int(sys.argv[4]) if len(sys.argv)>4 else 40;AN=int(sys.argv[5]) if len(sys.argv)>5 else 1280
sys.argv=['foro.py','nada',SALE,F_];FO=os.environ.get('FORO','foro.py')
src=open(FO).read();exec(src[:src.index('# --- piso: una diana')])
i=src.index('def area(n,pos');exec(src[i:src.index("area('clave'")]);i=src.index('def camara');exec(src[i:src.index('def pon_focos')])
random.seed(5);R=random.uniform
COL.update(arena='#ffe2a8',mar='#12b8c9',marh='#0b6fb8',verde='#1fa64a',verdeo='#0d7a3c',tronco='#9a6a3c',techo='#c9873d',piedra='#d9b48a',roca='#c88e5e',cafe='#7a4a2a',cielo='#5cc8ff',ladri='#c8553d',acero='#8a5a3c',gris='#9aa3b8',amar='#ffc31f',cobre='#5fc7a4')
def cielo(arriba,abajo,f=1.):
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;t=w.node_tree;b=t.nodes['Background'];g=t.nodes.new('ShaderNodeTexCoord');s=t.nodes.new('ShaderNodeSeparateXYZ');r=t.nodes.new('ShaderNodeValToRGB');t.links.new(g.outputs['Generated'],s.inputs[0]);t.links.new(s.outputs[2],r.inputs[0]);t.links.new(r.outputs[0],b.inputs[0]);e=r.color_ramp.elements;e[0].position=0.;e[0].color=(*lin(abajo),1);e[1].position=.45;e[1].color=(*lin(arriba),1);b.inputs[1].default_value=f
def sol(pos,e,c='#fff1d6',an=.02):
    l=bpy.data.lights.new('sol','SUN');l.energy=e;l.angle=an;l.color=lin(c);o=bpy.data.objects.new('sol',l);S.collection.objects.link(o);o.rotation_euler=(Vector((0,0,0))-Vector(pos)).to_track_quat('-Z','Y').to_euler()
def onda(m,esc,fu,det=3):
    t=m.node_tree;b=t.nodes['Principled BSDF'];n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=esc;n.inputs['Detail'].default_value=det;u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=fu;u.inputs['Distance'].default_value=.1;t.links.new(n.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal']);return m
def caja3(n,m,x,y,z,a,b,c,r=.03,rz=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+c/2));o=C.object;o.scale=(a,b,c);bpy.ops.object.transform_apply(location=False,scale=True);o.rotation_euler=(0,0,rz)
    if r:q=o.modifiers.new('b','BEVEL');q.width=r;q.segments=3
    reg(o,n,m);bpy.ops.object.shade_smooth_by_angle(angle=.6);return o
def bola(n,m,x,y,z,r,sx=1,sy=1,sz=1,sub=4):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=r,location=(x,y,z));o=C.object;o.scale=(sx,sy,sz);bpy.ops.object.shade_smooth();return reg(o,n,m)
def cono(n,m,x,y,z,r1,r2,h,v=32,rx=0,ry=0):
    bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r1,radius2=r2,depth=h,location=(x,y,z+h/2));o=C.object;o.rotation_euler=(rx,ry,0);reg(o,n,m);bpy.ops.object.shade_smooth_by_angle(angle=.6);return o
def tubo(n,m,P,r,r2=None):
    c=bpy.data.curves.new(n,'CURVE');c.dimensions='3D';c.bevel_depth=1;c.bevel_resolution=4;s=c.splines.new('NURBS');s.points.add(len(P)-1);s.use_endpoint_u=True;s.order_u=min(4,len(P))
    for k,(q,p) in enumerate(zip(s.points,P)):q.co=(*p,1);q.radius=r+((r2 or r)-r)*k/(len(P)-1)
    o=bpy.data.objects.new(n,c);S.collection.objects.link(o);return reg(malla(o),n,m)
def mar(y0,y1,z=0,c1='mar',an=60):
    m=onda(mat(c1,rug=.10),1.6,.32);m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.6;caja3('mar',m,0,(y0+y1)/2,z-1,an,y1-y0,1,0)
def arena(y0,y1,z=.06):
    caja3('arena',onda(mat('arena',rug=.95),3.5,.35),0,(y0+y1)/2,z-1,60,y1-y0,1,.05);caja3('espuma',mat('blanco',rug=.4),0,y1+.10,z-1.03,60,.34,1,.03)
def palma(x,y,h=3.6,inc=.5,s=1.,z=0):
    P=[(x,y,z),(x+inc*.25,y,z+h*.35),(x+inc*.6,y,z+h*.7),(x+inc,y,z+h)];tubo('tronco',mat('tronco',rug=.8),P,.13*s,.075*s)
    for k in range(9):
        a=2*pi*k/9+R(-.12,.12);L=1.75*s*R(.9,1.1);v=[];f=[];n=16
        for i in range(n+1):
            t=i/n;d=L*t*(1-.10*t);zz=.62*s*math.sin(t*2.5)*.75-1.05*s*t*t;w=.33*s*max(.03,math.sin(min(1,t*.98+.06)*pi))**.7*(1 if i%2 or t>.85 else .76)
            cx,cy=math.cos(a)*d,math.sin(a)*d;px,py=-math.sin(a)*w,math.cos(a)*w
            v+=[(cx+px,cy+py,zz-.45*w),(cx,cy,zz),(cx-px,cy-py,zz-.45*w)]
        for i in range(n):b=i*3;f+=[(b,b+1,b+4,b+3),(b+1,b+2,b+5,b+4)]
        me=bpy.data.meshes.new('hoja');me.from_pydata(v,[],f);o=bpy.data.objects.new('hoja',me);S.collection.objects.link(o);o.location=P[-1];q=o.modifiers.new('g','SOLIDIFY');q.thickness=.02;reg(o,'hoja',mat('verde' if k%2 else 'verdeo',rug=.5))
    for k in range(3):bola('coco',mat('cafe',rug=.6),P[-1][0]+.13*s*math.cos(k*2.1),y+.13*s*math.sin(k*2.1)-.05,P[-1][2]-.10*s,.10*s)
def nube(x,y,z,s=1):
    m=mat('nube',col='#ffffff',rug=1)
    for a,b,r in[(-1,0,.55),(-.4,.25,.75),(.35,.18,.68),(1,-.02,.5),(0,-.12,.6)]:bola('nube',m,x+a*s,y+R(-.2,.2)*s,z+b*s,r*s,1,.8,.82)
def nombre(t,x,y,z,tam,col='rosa',an=None,rz=0):
    tam*=.86;y+=1.1
    o=letra('nom',t,mat('let_'+col,col=COL[col],rug=.32),tam,g=tam*.34,bis=tam*.035,pos=(x,y,z+tam*.36),rz=rz,esp=1.02);o2=letra('nomb',t,mat('blanco',rug=.4),tam,g=tam*.20,bis=tam*.10,pos=(x,y+tam*.12,z+tam*.36),rz=rz,esp=1.02);o2.scale=(1.012,1.05,1)
    return o
def sombrilla(x,y,c='rosa',s=1,z=.06):
    cono('palo',mat('blanco',rug=.4),x,y,z,.035*s,.035*s,2.1*s,12)
    for i in range(12):
        a=2*pi*i/12;v=[(0,0,.55*s)];n=6
        for j in range(n+1):b=a+2*pi/12*j/n;v.append((1.15*s*math.cos(b),1.15*s*math.sin(b),-.06*s*math.sin(pi*j/n)))
        me=bpy.data.meshes.new('gajo');me.from_pydata(v,[],[(0,j,j+1) for j in range(1,n+1)]);o=bpy.data.objects.new('gajo',me);S.collection.objects.link(o);o.location=(x,y,z+1.75*s);o.modifiers.new('g','SOLIDIFY').thickness=.03;reg(o,'gajo',mat(c if i%2 else 'blanco',rug=.6))
def camastro(x,y,rz=0,c='turq'):
    a=caja3('ca',mat('blanco',rug=.5),x,y,.28,.75,1.7,.10,.04,rz);b=caja3('cb',mat(c,rug=.7),x,y,.37,.62,1.55,.10,.05,rz);d=caja3('cc',mat(c,rug=.7),x+math.sin(-rz)*.95,y+math.cos(rz)*.95,.45,.62,.12,.75,.05,rz);d.rotation_euler=(-.55,0,rz)
def lancha(x,y,s=1,c='rosa',rz=0,z=0):
    v=[];f=[];n=14
    for i in range(n+1):
        t=i/n;w=.55*s*(1-t**3)**.6 if t<1 else .001;l=(-1.3+2.9*t)*s
        for a,b in((-1,.5),(-.75,.02),(.75,.02),(1,.5)):v.append((l,a*w,(b+.16*t*t)*s))
    for i in range(n):
        for j in range(3):b=i*4+j;f.append((b,b+4,b+5,b+1))
    f+=[(0,1,2,3)]+[(i*4,i*4+3,i*4+7,i*4+4) for i in range(n)];me=bpy.data.meshes.new('l');me.from_pydata(v,[],f);o=bpy.data.objects.new('l',me);S.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(0,0,rz);reg(o,'lancha',mat(c,rug=.3))
    q=lambda a,b:(x+a*math.cos(rz)-b*math.sin(rz),y+a*math.sin(rz)+b*math.cos(rz));caja3('cab',mat('blanco',rug=.3),*q(-.15*s,0),z+.5*s,.9*s,.62*s,.42*s,.08*s,rz);caja3('vid',mat('vid',col='#123a66',rug=.1),*q(-.08*s,0),z+.62*s,.95*s,.64*s,.17*s,.02,rz)
def edificio(x,y,a,h,c,b=None,luz='#ffd98a',pr=.35,z=0):
    b=b or a;caja3('ed',mat(c,rug=.6),x,y,z,a,b,h,.03);k=max(2,int(a/.24));f=max(2,int(h/.30));m1=mat('ven',2.2,luz);m0=mat('venn',col='#1b2550',rug=.15)
    G={m1:([],[]),m0:([],[])}
    for i in range(k):
        for j in range(f):
            V,F=G[m1 if random.random()<pr else m0];n=len(V);X=x-a/2+a*(i+.5)/k;Z=z+h*(j+.55)/(f+.3)-.06;u=a/k*.275;w=h/f*.5;Y=y-b/2-.02;V+=[(X-u,Y,Z),(X+u,Y,Z),(X+u,Y,Z+w),(X-u,Y,Z+w)];F.append((n,n+1,n+2,n+3))
    for m,(V,F) in G.items():
        if F:me=bpy.data.meshes.new('v');me.from_pydata(V,[],F);o=bpy.data.objects.new('v',me);S.collection.objects.link(o);reg(o,'v',m)
def cancun():
    cielo('#1c8fe8','#bdf0ff',.9);sol((-4,-6,9),4.2);mar(3.2,60,0,'mar');mar(16,60,.02,'marh');arena(-9,3.0)
    # pirámide escalonada en la punta de roca
    bola('peña',onda(mat('roca',rug=.9),2,.8),5.4,11.5,-.3,3.0,1.25,.8,.62);m=mat('piedra',rug=.85)
    for i in range(7):caja3('p%d'%i,m,5.4,11.5,1.45+i*.36,3.5-i*.44,3.5-i*.44,.36,.03)
    caja3('esc',mat('esc',col='#ecd2ab',rug=.8),5.4,10.75,1.45,.75,2.2,.1,.02).rotation_euler=(.93,0,0);caja3('tem',m,5.4,11.5,3.97,.85,.85,.6,.03);caja3('pta',mat('negro',rug=.9),5.4,11.06,3.97,.24,.05,.42,0)
    palma(-5.6,1.2,4.9,1.1,1.25);palma(-6.6,2.4,3.9,-.5,1.05);palma(6.9,.2,4.3,-1.0,1.2)
    sombrilla(4.2,-.2,'rosa',1.15);camastro(3.4,-.7,.15);camastro(5.1,-.9,-.1,'naranja');lancha(-1.2,8.5,.9,'rosa',.25);nube(-3.5,30,8.8,1.5);nube(7,34,10,1.3);nube(.8,40,6.6,1.0)
    nombre('CANCÚN',-.6,-1.6,.06,1.45);bola('pelota',mat('amar',rug=.3),-3.9,-2.6,.4,.36);camara((0,-11.6,3.15),(0,3,1.93),29)
def cabos():
    cielo('#2a63d8','#ffd2a0',.85);sol((6,-7,6),4.4,'#ffdcae');mar(-2.2,60,0,'marh');arena(-10,-2.4)
    m=onda(mat('roca',rug=.9),1.7,.9,6)
    # arco de roca
    tr=[(-5.0,-.4),(-4.4,2.3),(-3.2,3.7),(-1.9,4.4),(-.4,4.1),(.9,4.7),(2.3,4.0),(3.0,2.4),(3.5,.9),(3.9,-.4)];hu=[(-.2,-.5),(-.1,1.2),(.45,2.3),(1.2,2.6),(1.8,1.9),(2.0,.8),(2.1,-.5)]
    cont=red(tr[:-1]+[tr[-1],(2.1,-.4)]+hu[::-1][1:-1]+[(-.2,-.4)],.4)
    o=placa('arco',[cont],m,g=1.7,bis=.45,pos=(.9,9,0),res=5);q=o.modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=.07;q.use_smooth_shade=True;tx=bpy.data.textures.new('n','CLOUDS');tx.noise_scale=1.1;d=o.modifiers.new('d','DISPLACE');d.texture=tx;d.strength=.55
    for x,y,r,h in[(-5.4,11,1.7,1.5),(-7.4,12,1.4,1.0),(6.6,10.5,.9,2.4),(7.9,11.6,.7,1.5)]:bola('r',m,x,y,0,r,1,.8,h)
    lancha(-1.6,3.6,1.15,'blanco',.18);lancha(5.0,5.6,.8,'turq',2.9)
    for x,y,s in((-6.3,18,1.5),(9,22,1.8)):cono('vela',mat('blanco',rug=.6),x,y,.4,.75*s,.0,2.4*s,3);lancha(x,y,s*.7,'rosa',0)
    palma(-6.7,-2.7,4.6,.9,1.2);sombrilla(5.6,-3.4,'naranja',1.15);camastro(4.6,-3.8,.2,'rosa');nube(5,34,8.6,1.4);nube(-6,36,9.4,1.6)
    bola('sol',mat('amar',5,'#ffd070'),-1.4,55,6.8,2.1);nombre('LOS CABOS',-.5,-4.2,.06,1.22,'turq');camara((0,-13.6,3.35),(0,2,1.88),29)
def punta():
    cielo('#5a2fb0','#ff9a5a',.9);sol((-5,8,3.2),3.6,'#ffb070');area('f',(3,-12,7),(0,0,1.5),900,5,'#ffe4d0');mar(-1.6,60,0,'mar');arena(-10,-1.8)
    bola('sol',mat('amar',6,'#ffc860'),-3.6,56,5.2,3.0)
    def cabaña(x,y,s=1):
        for a in(-1,1):
            for b in(-1,1):cono('pil',mat('tronco',rug=.8),x+a*.95*s,y+b*.8*s,-.5,.09*s,.09*s,1.5*s,12)
        caja3('pis',mat('tronco',rug=.8),x,y,.92*s,2.6*s,2.3*s,.14*s);caja3('cua',mat('blanco',rug=.6),x,y+.2*s,1.05*s,1.9*s,1.5*s,1.25*s);caja3('pu',mat('ven',2.2,'#ffcf7a'),x,y-.56*s,1.1*s,.6*s,.05,.95*s,.02);
        for a in(-.65,.65):caja3('vn',mat('ven',2.2,'#ffcf7a'),x+a*s,y-.56*s,1.5*s,.36*s,.05,.4*s,.02)
        cono('te',onda(mat('techo',rug=.95),9,.8),x,y+.1*s,2.2*s,1.95*s,.12*s,1.5*s,24)
    cabaña(3.4,5.2,1.15);cabaña(7.2,9.5,1.15);cabaña(.4,11,1.1)
    for i in range(16):caja3('tab',mat('tronco',rug=.8),2.0+i*.02,-2.4+i*.42,.35+min(.62,i*.05),1.3,.36,.08,.02)
    palma(-5.4,-1.9,5.0,1.5,1.3);palma(-6.9,-1.0,4.0,-.4,1.05);palma(7.4,-3.0,4.4,-1.2,1.2)
    # hamaca
    P=[(-4.9+3.0*t,-2.9,1.9-3.4*t*(1-t)) for t in[i/10 for i in range(11)]];tubo('ham',mat('rosa',rug=.8),P,.16);cono('pos',mat('tronco',rug=.8),-1.9,-2.9,0,.08,.07,2.0,12);nube(4.5,34,8.4,1.5);nube(-7,36,9.8,1.3);lancha(-1.8,8,.8,'turq',.1)
    nombre('PUNTA CANA',-.2,-4.6,.06,1.12,'naranja');camara((0,-14,3.35),(0,2,1.88),29)
def vegas():
    cielo('#0b0733','#7a2fa8',.7);caja3('piso',mat('piso',rug=.25),0,10,-1,60,60,1,0);area('f',(-3,-13,7),(0,0,2),900,4,'#ffe9d6')
    for i in range(26):x=-13+i*1.05;edificio(x,17+R(0,3),R(.8,1.3),R(3,8.5),'violeta' if i%3 else 'ciclo',pr=.5)
    # pirámide de vidrio, rueda y torre
    cono('pir',mat('pir',col='#2a3f9a',rug=.18,met=.2),-5.2,8.5,0,3.0,.02,3.9,4,0,0).rotation_euler=(0,0,pi/4);[tubo('ar',mat('ven11',4,'#7fd0ff'),[(-5.2+3.0*c,8.5-3.0*q,.02),(-5.2+1.5*c,8.5-1.5*q,1.97),(-5.2,8.5,3.92)],.035) for c,q in((-.72,.72),(.72,.72))];cono('haz',mat('ven2',3,'#bfe6ff'),-5.2,8.5,3.9,.05,.16,9,16)
    cx,cz=4.9,3.7;cu=bpy.data.curves.new('r','CURVE');bpy.ops.mesh.primitive_torus_add(major_radius=2.9,minor_radius=.09,major_segments=96,location=(cx,8.5,cz),rotation=(pi/2,0,0));reg(C.object,'rue',mat('ven3',3,'#ff3d9a'));bpy.ops.mesh.primitive_torus_add(major_radius=2.6,minor_radius=.05,major_segments=96,location=(cx,8.5,cz),rotation=(pi/2,0,0));reg(C.object,'rue2',mat('ven4',2.5,'#3dd6ff'))
    for i in range(16):
        a=2*pi*i/16;tubo('ra',mat('blanco',rug=.3),[(cx,8.5,cz),(cx+1.4*math.cos(a),8.5,cz+1.4*math.sin(a)),(cx+2.85*math.cos(a),8.5,cz+2.85*math.sin(a))],.025);bola('gon',mat(['amar','turq','rosa','blanco'][i%4],1.0,COL[['amar','turq','rosa','blanco'][i%4]]),cx+3.12*math.cos(a),8.4,cz+3.12*math.sin(a),.24)
    for s in(-1,1):tubo('pt',mat('blanco',rug=.4),[(cx,8.5,cz),(cx+s*.8,8.5,1.8),(cx+s*1.6,8.5,0)],.12)
    # letrero de luces con flecha
    placa('sig',[red([(-1.7,-.75),(1.7,-.75),(1.7,.75),(-1.7,.75)],.3)],mat('rosa',rug=.35),g=.3,bis=.05,pos=(-.4,5.5,4.3));letra('st','¡SUERTE!',mat('ven5',3.2,'#fff1c0'),.62,g=.1,bis=.01,pos=(-.4,5.28,4.3))
    for i,q in enumerate(camino(red([(-1.55,-.6),(1.55,-.6),(1.55,.6),(-1.55,.6)],.25),.21)):bola('fo',mat('ven6',6,'#ffdf90'),-.4+q.x,5.32,4.3+q.y,.045,sub=2)
    cono('pal',mat('gris',rug=.3,met=.6),-.4,5.5,0,.12,.12,3.6,16)
    def dado(x,y,z,s,rz,c):
        caja3('dado',mat(c,rug=.15),x,y,z,s,s,s,s*.14,rz)
        for u,v in((-.25,-.25),(0,0),(.25,.25),(-.25,.25),(.25,-.25)):bola('pip',mat('blanco',rug=.3),x+(u*math.cos(rz)+.5*math.sin(rz))*s,y+(u*math.sin(rz)-.5*math.cos(rz))*s,z+(.5+v)*s,s*.085,sub=3)
    dado(5.0,-3.0,0,1.05,.35,'rosa');dado(6.35,-2.4,0,.95,-.3,'turq');palma(-7.2,1.5,4.4,.6,1.15);palma(8.0,1.8,4.4,-.6,1.1);palma(-3.2,6.5,3.4,.2,.85)
    for i in range(3):cono('fi%d'%i,mat(['amar','rosa','blanco'][i],rug=.35),-5.9+i*.25,-3.2,.16*i,.42,.42,.15,40)
    nombre('LAS VEGAS',-.5,-3.6,0,1.25,'oro');camara((0,-13.4,3.35),(0,2,2.33),29)
def europa():
    cielo('#3aa0f0','#ffe9d0',.9);sol((-6,-6,8),4.0);caja3('pasto',onda(mat('verde',rug=.9),6,.5),0,18,-1,60,70,1,0);caja3('plaza',mat('pla',col='#f2dfc4',rug=.8),0,-6.4,-1+.02,60,9.5,1,0)
    # torre de hierro
    def torre(x,y,s):
        m=mat('acero',rug=.5,met=.3);an=lambda z:(1.75*math.exp(-z*.42)+.10)*s
        for a in(-1,1):
            for b in(-1,1):tubo('pa',m,[(x+a*an(z),y+b*an(z),z*s) for z in[i*.55 for i in range(15)]],.13*s,.05*s)
        for z,g in((1.55,.22),(3.2,.17),(6.6,.13)):w=an(z)*2+.45*s;caja3('pl',m,x,y,z*s,w,w,g*s,.03)
        for k in range(13):
            z=.15+k*.56;
            if z>7.0:break
            z2=z+.56
            for a in(-1,1):
                p,q=an(z),an(z2);tubo('x1',m,[(x-p,y+a*p,z*s),(x,y+a*(p+q)/2,(z+z2)/2*s),(x+q,y+a*q,z2*s)],.035*s);tubo('x2',m,[(x+p,y+a*p,z*s),(x,y+a*(p+q)/2,(z+z2)/2*s),(x-q,y+a*q,z2*s)],.035*s)
        bpy.ops.mesh.primitive_torus_add(major_radius=1.05*s,minor_radius=.07*s,major_segments=64,location=(x,y-an(.6),.35*s),rotation=(pi/2,0,0));reg(C.object,'ar',m);cono('pu',m,x,y,7.6*s,.10*s,.01,1.3*s,12)
    torre(-3.6,9,1.05)
    # torre del reloj
    m=mat('piedra',rug=.8);caja3('rl',m,4.2,9,0,1.25,1.25,5.2,.05);caja3('rl2',m,4.2,9,5.2,1.55,1.55,1.5,.06);cono('rt',mat('cobre',rug=.5),4.2,9,6.7,1.15,.03,2.0,4).rotation_euler=(0,0,pi/4)
    for k in range(4):caja3('rv',mat('venn',col='#1b2550',rug=.2),4.2+(k%2-.5)*.5,8.37,.8+(k//2)*2.1,.24,.05,1.5,.02)
    cono('car',mat('blanco',rug=.4),4.2,8.24,5.5,.58,.58,.08,48).rotation_euler=(pi/2,0,0);C.object.location=(4.2,8.18,5.95);tubo('mn',mat('negro'),[(4.2,8.1,5.95),(4.2,8.1,6.2),(4.2,8.1,6.38)],.035);tubo('mh',mat('negro'),[(4.2,8.1,5.95),(4.35,8.1,5.88),(4.48,8.1,5.8)],.035)
    # globo aerostático
    for i in range(12):
        me=bpy.data.meshes.new('gl');v=[];f=[];a0=2*pi*i/12;n=16
        for j in range(n+1):
            t=j/n*pi*.93;r=1.15*math.sin(t)*(1 if t<pi/2 else 1-.25*((t-pi/2)/(pi/2))**2)+.01;z=1.35*math.cos(t)
            for a in(a0,a0+pi/12,a0+pi/6):k=1.045 if a==a0+pi/12 else 1;v.append((r*k*math.cos(a),r*k*math.sin(a),z))
        for j in range(n):b=j*3;f+=[(b,b+3,b+4,b+1),(b+1,b+4,b+5,b+2)]
        me.from_pydata(v,[],f);o=bpy.data.objects.new('gl',me);S.collection.objects.link(o);o.location=(.9,7,6.0);[setattr(p,'use_smooth',True) for p in me.polygons];reg(o,'gl',mat(['rosa','blanco','amar'][i%3],rug=.5))
    caja3('can',mat('tronco',rug=.8),.9,7,3.95,.42,.42,.36,.05)
    for a in(-1,1):tubo('cu',mat('tronco'),[(.9+a*.18,6.9,4.3),(.9+a*.2,6.9,4.55),(.9+a*.26,6.9,4.8)],.015)
    for x,y,h,c in[(-8.4,13,2.4,'naranja'),(-7.0,14,3.0,'rosa'),(7.0,13,2.7,'amar'),(8.4,13,2.2,'ladri'),(9.9,13,2.9,'turq'),(1.0,16,2.3,'ladri'),(2.2,16,2.8,'amar'),(-.4,16,2.6,'turq')]:
        edificio(x,y,1.25,h,c,pr=.25);o=cono('tj',mat('ladri2',col='#b5442f',rug=.8),x,y,h,1.02,.45,.7,4);o.rotation_euler=(0,0,pi/4)
    for x,y,s in[(-6.6,3,1.1),(-1.0,6.5,.8),(6.6,3.4,1.15),(8,2,1.0),(-8,2,1.2),(2.2,6.6,.7)]:cono('at',mat('tronco',rug=.8),x,y,0,.10,.08,.8*s,10);cono('ac',mat('verdeo',rug=.8),x,y,.5*s,.75*s,.02,2.1*s,20)
    nube(-7.5,30,9.4,1.4);nube(6.5,32,10.4,1.5);nombre('EUROPA',-.2,-3.6,.02,1.55,'violeta');camara((0,-13.4,3.15),(0,2,2.58),30)
def vallarta():
    cielo('#1e86e0','#ffe0b8',.9);sol((5,-7,8),4.2);mar(1.6,60,0,'mar');mar(14,60,.02,'marh')
    # cerros verdes y pueblo
    for x,y,r,h in[(6.5,22,6,.75),(1.0,28,6,.62),(12,24,7,.9)]:bola('ce',onda(mat('verdeo',rug=.95),1.2,1.,5),x,y,-.4,r,1.25,.8,h)
    random.seed(9)
    for i in range(16):x=2.6+R(0,7.5);y=11+R(0,3);caja3('cs',mat('blanco',rug=.7),x,y,.0,.85,.8,R(.7,1.9),.03);caja3('tj',mat('ladri2',col='#c4472d',rug=.8),x,y-.02,C.object.location.z+C.object.dimensions.z/2-.04,.95,.9,.14,.03)
    # torre con corona calada
    x,y=5.2,10;m=mat('ladri',rug=.8);caja3('to',m,x,y,0,1.15,1.15,2.6,.04);caja3('to2',m,x,y,2.6,.9,.9,1.1,.04)
    for a in(-1,1):caja3('ar',mat('negro',rug=.9),x+a*.2,y-.46,2.8,.2,.05,.65,.02)
    for k in range(8):a=2*pi*k/8;tubo('co',mat('amar',rug=.3,met=.5),[(x+.42*math.cos(a),y+.42*math.sin(a),3.7),(x+.58*math.cos(a),y+.58*math.sin(a),4.2),(x+.34*math.cos(a),y+.34*math.sin(a),4.65),(x,y,4.85)],.05)
    bola('cz',mat('amar',rug=.3,met=.5),x,y,4.95,.13);caja3('nv',mat('piedra',rug=.8),x+1.6,y+.3,0,2.4,1.5,1.7,.05)
    # malecón
    caja3('mal',mat('pla',col='#f3dcb8',rug=.75),0,-4.6,-.9,60,11.6,1,.04);caja3('bor',mat('blanco',rug=.6),0,1.15,.1,60,.3,.35,.06)
    for i in range(9):caja3('ond',mat('turq' if i%2 else 'rosa',rug=.6),-8+i*2,-1.2,.09,1.0,.55,.03,.01,.35)
    # caballito de mar
    m=mat('bronce',col='#1f9d90',rug=.32,met=.4);X,Y=-2.8,-.3
    def seg(P):
        c=bpy.data.curves.new('cab','CURVE');c.dimensions='3D';c.bevel_depth=1;c.bevel_resolution=5;q=c.splines.new('BEZIER');q.bezier_points.add(len(P)-1)
        for p,(a_,b_,r_) in zip(q.bezier_points,P):p.co=(X+a_,Y,b_);p.radius=r_;p.handle_left_type=p.handle_right_type='AUTO'
        o=bpy.data.objects.new('cab',c);S.collection.objects.link(o);reg(malla(o),'cab',m)
    seg([(-.05,1.35,.04),(.16,1.42,.06),(.20,1.18,.08),(-.05,1.02,.11),(-.34,1.20,.14),(-.36,1.65,.20),(-.10,2.10,.32),(.06,2.55,.38),(-.08,3.0,.27),(-.22,3.35,.19),(-.10,3.72,.22),(.14,3.86,.21)])
    seg([(.10,3.86,.20),(.42,3.74,.11),(.74,3.62,.09),(.80,3.60,.11)]);bola('oj',mat('blanco',rug=.2),X+.16,Y-.17,3.93,.09);bola('pu',mat('negro',rug=.2),X+.18,Y-.245,3.93,.045)
    for a_,b_,g in[(-.02,4.08,.10),(-.20,3.98,.6),(-.34,3.78,1.1),(-.40,3.5,1.5)]:cono('cr',mat('amar',rug=.35),X+a_,Y,b_-.02,.075,.01,.26,12,0,-g)
    placa('ale',[red([(X-.30,2.95),(X-.85,2.75),(X-.92,2.35),(X-.72,2.05),(X-.32,2.15)],.12)],mat('amar',rug=.35),g=.07,bis=.02,pos=(0,Y,0))
    cono('ped',mat('blanco',rug=.6),-2.8,-.3,.1,.8,.6,.85,8)
    palma(-6.4,-.4,4.9,.9,1.25);palma(7.4,-1.4,4.4,-1.0,1.2);lancha(1.5,5.4,1.0,'rosa',2.95);lancha(-6,8,.8,'naranja',.2);sombrilla(4.6,-2.3,'naranja',1.1,.1);camastro(3.7,-2.8,.2);nube(-5,34,9.2,1.5);nube(4,38,10.6,1.2)
    nombre('VALLARTA',-.5,-3.9,.1,1.32,'rosa');camara((0,-13.6,3.35),(0,2,2.03),29)
def nueva():
    cielo('#ff8a5c','#ffe2b0',.8);sol((6,-7,6),3.6,'#ffd9ae');mar(2.0,60,0,'marh');caja3('mue',mat('mue',col='#565f7a',rug=.8),0,-4.3,-.9,60,12,1,.05);caja3('ray',mat('amar',rug=.5),0,-.6,.1,60,.12,.02,0)
    random.seed(12)
    for i in range(22):x=-11+i*1.05;edificio(x,15+R(0,3.5),R(.85,1.2),R(2.6,5.6),['ciclo','violeta','gris','piedra','ladri'][i%5],pr=.4,z=.1)
    # torre escalonada con aguja
    for a,h,z in((1.9,3.2,.1),(1.5,2.4,3.3),(1.1,1.4,5.7),(.7,.6,7.1)):edificio(1.9,13,a,h,'gris',pr=.45,z=z)
    cono('ag',mat('gris',rug=.3,met=.6),1.9,13,7.7,.22,.02,1.9,16)
    # estatua con antorcha, sencilla
    m=mat('cobre',rug=.6);x,y=-4.6,8;caja3('b1',mat('piedra',rug=.8),x,y,0,2.4,2.4,.7,.05);caja3('b2',mat('piedra',rug=.8),x,y,.7,1.5,1.5,1.5,.05)
    torno('cu',[(.0,0),(.62,0),(.56,.7),(.44,1.5),(.40,2.0),(.46,2.35),(.20,2.62),(.0,2.65)],m,seg=20,pos=(x,y,2.2));bola('cz',m,x,y,5.05,.25,1,1,1.15);tubo('br',m,[(x-.36,y,4.5),(x-.62,y,4.95),(x-.60,y,5.5),(x-.56,y,5.95)],.12,.08);cono('an',mat('amar',rug=.3,met=.5),x-.56,y,5.9,.10,.2,.25,16);bola('lla',mat('ven7',5,'#ffc24a'),x-.56,y,6.32,.17,1,1,1.4);tubo('br2',m,[(x+.34,y,4.5),(x+.56,y-.12,4.1),(x+.36,y-.36,3.85)],.12,.1);caja3('ta',m,x+.36,y-.42,3.65,.36,.1,.55,.02)
    for k in range(7):a=pi*(k+.5)/7;tubo('py',m,[(x+.22*math.cos(a),y,5.2+.2*math.sin(a)),(x+.36*math.cos(a),y,5.2+.36*math.sin(a)),(x+.52*math.cos(a),y,5.2+.52*math.sin(a))],.04,.01)
    # taxi: el sedán del juego
    import numpy as np
    D=np.load('trabajo/sedan.npz');w=D['ruedas'];K=dict(carr=mat('tax',col='#ffbe0a',rug=.25),espejo=mat('tax',col='#ffbe0a',rug=.25),vidrio=mat('vid',col='#0b1020',rug=.05),negro=mat('neg2',col='#101018',rug=.5),faro=mat('ven8',1.5,'#ffffff'),calavera=mat('ven9',1.2,'#ff2030'),placa=mat('blanco'),linea=mat('neg2'),wllanta=mat('neg2'),wrin=mat('rin',col='#c8ccd4',rug=.2,met=1),wfreno=mat('neg2'),wtapa=mat('neg2'),whueco=mat('neg2'));E=bpy.data.objects.new('taxi',None);S.collection.objects.link(E)
    for k in D.files:
        if k[:2]!='f_' or k[2:] not in K:continue
        n=k[2:];me=bpy.data.meshes.new(n);p,f=D['p_'+n],D[k];me.vertices.add(len(p));me.vertices.foreach_set('co',p.astype(np.float32).ravel());me.loops.add(len(f)*3);me.loops.foreach_set('vertex_index',f.astype(np.int32).ravel());me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(0,len(f)*3,3));me.update();me.validate();me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool));me.materials.append(K[n])
        for i,(q,s) in enumerate([(w[0],1),(w[1],1),(w[0],-1),(w[1],-1)] if n[0]=='w' else [(0,0)]):
            o=bpy.data.objects.new(n,me);S.collection.objects.link(o);o.parent=E
            if n[0]=='w':o.location=(q,s*w[2],w[3]);o.rotation_euler=(0,0,0 if s>0 else pi)
    E.location=(4.9,-1.2,.1);E.rotation_euler=(0,0,pi+.42);E.scale=(1.02,)*3
    o=caja3('tt',mat('ven10',1.6,'#fff3c8'),4.9,-1.2,1.60,.75,.26,.24,.05,pi+.42+pi/2);nube(-7,32,9.6,1.4);nube(6.5,34,11,1.4)
    nombre('NUEVA YORK',-.4,-4.1,.1,1.12,'ciclo');camara((0,-13.8,3.35),(0,2,2.53),30)
globals()[CUAL]()
S.render.engine='CYCLES';cy=S.cycles;cy.device='CPU';cy.max_bounces=5;cy.diffuse_bounces=3;cy.sample_clamp_indirect=6;cy.use_denoising=True;cy.samples=MU;S.view_settings.view_transform='Khronos PBR Neutral'
S.render.resolution_x=AN;S.render.resolution_y=round(AN/1.691);S.render.filepath=SALE;bpy.ops.render.render(write_still=True)
