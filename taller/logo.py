"""El logo con fondo transparente y el signo de pesos que da vueltas: python logo.py letrero|signo SALIDA FUENTE.ttf [ancho] [muestras]"""
import sys,os
CUAL,SALE,F_=sys.argv[1:4];AN=int(sys.argv[4]) if len(sys.argv)>4 else 1200;MU=int(sys.argv[5]) if len(sys.argv)>5 else 96
sys.argv=['foro.py','nada',SALE,F_]
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'foro.py')).read()
exec(src[:src.index('# --- piso: una diana')])
import mathutils
i=src.index('def cartel');exec(src[i:src.index('# --- alas')])
i=src.index('def area(n,pos');exec(src[i:src.index("area('clave'")])
i=src.index('def camara');exec(src[i:src.index('# --- atril: uno solo')])
S.world=bpy.data.worlds.new('w');S.world.use_nodes=True;q=S.world.node_tree.nodes['Background'];q.inputs[0].default_value=(.55,.50,.75,1);q.inputs[1].default_value=.55
S.render.engine='CYCLES';cy=S.cycles;cy.device='CPU';cy.max_bounces=5;cy.use_denoising=True;cy.samples=MU;S.render.film_transparent=True;S.view_settings.view_transform='Khronos PBR Neutral'
if CUAL=='letrero':
    pon_focos();area('c',(-4,-8,9),(0,0,4.6),700,2,'#fff6ea');area('r',(5,-8,3),(0,0,4.6),200,4,'#cfdcff')
    camara((-2.2,-13.5,3.4),(.02,-.6,4.66),12.6);S.render.resolution_x,S.render.resolution_y=AN,round(AN*.46);S.camera.data.sensor_fit='HORIZONTAL';S.camera.data.angle=math.radians(22.2)
    S.render.filepath=SALE;bpy.ops.render.render(write_still=True)
else: # 24 vueltas del signo, una por archivo
    for o in list(S.collection.objects):bpy.data.objects.remove(o)
    dolar('d',2.6,0,.16,0,orilla=False);dolar('e',2.6,0,.16,0,orilla=False)
    L=[o for o in S.collection.objects];eje=bpy.data.objects.new('eje',None);S.collection.objects.link(eje)
    for o in L:
        bpy.context.view_layer.update();m=o.matrix_world.copy();o.parent=eje
        if o.name[0]=='e':o.matrix_world=mathutils.Matrix.Rotation(pi,4,'Z')@m
    area('c',(-4,-8,5),(0,0,0),700,2,'#fff6ea');area('r',(5,-7,-1),(0,0,0),260,4,'#cfdcff');area('a',(0,2,7),(0,0,0),300,3,'#ffd9a0')
    camara((0,-12,.6),(0,0,0),12.2);S.render.resolution_x=S.render.resolution_y=AN
    N=int(os.environ.get('N','24'))
    for k in range(N):eje.rotation_euler=(0,0,2*pi*k/N);S.render.filepath=f'{SALE}/s{k:02d}.png';bpy.ops.render.render(write_still=True)
