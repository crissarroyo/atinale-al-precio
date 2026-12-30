import bpy,numpy as np,sys,math
from mathutils import Vector
c,sal,col=sys.argv[1:4];vis=['foto'];D=np.load(f'trabajo/{c}.npz')
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def lin(h):
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)];return[(q/12.92 if q<=.04045 else((q+.055)/1.055)**2.4)for q in v]
def mat(n,c,r,m,coat=0,em=0):
    M=bpy.data.materials.new(n);M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(c),1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.03
    if em:b.inputs['Emission Color'].default_value=(*lin(c),1);b.inputs['Emission Strength'].default_value=em
    return M
MT=dict(carr=mat('c',col,.35,.35,1),espejo=None,vidrio=mat('v','#0a0d14',.03,.0,1),negro=mat('n','#0c0c10',.5,0),faro=mat('f','#eef4ff',.08,.3,1,.6),calavera=mat('k','#c00818',.12,0,1,.5),placa=mat('p','#e8e8ea',.5,0),fondo=mat('o','#050507',.9,0),linea=mat('li','#08080c',.6,0),cromo=mat('r','#d8dbe0',.12,1),llanta=mat('l','#101012',.75,0),rin=mat('i','#c9ccd2',.2,1),freno=mat('d','#6a6c70',.35,1),tapa=mat('t','#303238',.3,1),hueco=mat('h','#08080a',.9,0))
MT['espejo']=MT['carr']
def obj(n,p,f,nn,m):
    me=bpy.data.meshes.new(n);me.from_pydata([],[],[]);me.vertices.add(len(p));me.vertices.foreach_set('co',p.astype(np.float32).ravel());me.loops.add(len(f)*3);me.loops.foreach_set('vertex_index',f.astype(np.int32).ravel());me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(0,len(f)*3,3));me.update();me.validate()
    me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool));me.materials.append(m);o=bpy.data.objects.new(n,me);S.collection.objects.link(o)
    if len(me.vertices)==len(nn):me.normals_split_custom_set_from_vertices(nn.astype(float).tolist())
    return o
for k in D.files:
    if k[:2]=='f_' and k[2]!='w':obj(k[2:],D['p_'+k[2:]],D[k],D['n_'+k[2:]],MT[k[2:]])
w=D['ruedas']
for k in D.files:
    if k[:3]=='f_w':
        o=obj(k[3:],D['p_'+k[2:]],D[k],D['n_'+k[2:]],MT[k[3:]])
        for i,(x,s) in enumerate([(w[0],1),(w[1],1),(w[0],-1),(w[1],-1)]):
            q=o if i==0 else bpy.data.objects.new(k+str(i),o.data)
            if i:S.collection.objects.link(q)
            q.location=(x,s*w[2],w[3]);q.rotation_euler=(0,0,0 if s>0 else math.pi)
bpy.ops.mesh.primitive_plane_add(size=60);bpy.context.object.data.materials.append(mat('piso','#b9b4d0',.5,0));bpy.context.object.visible_camera=False;S.render.film_transparent=True
def area(p,e,s,sy,c='#ffffff'):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.shape='RECTANGLE';l.size=s;l.size_y=sy;l.color=lin(c);o=bpy.data.objects.new('a',l);S.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector((0,0,.6))-Vector(p)).to_track_quat('-Z','Y').to_euler()
area((0,0,5),260,6,1.6);area((3,6,2.6),260,5,1.2,'#fff1dd');area((7,1,2.5),160,1.5,3);area((-6,4,2.5),160,1.5,3,'#dce8ff');area((-3,-6,3),120,5,1)
S.world=bpy.data.worlds.new('w');S.world.use_nodes=True;S.world.node_tree.nodes['Background'].inputs[0].default_value=(.35,.38,.45,1);S.world.node_tree.nodes['Background'].inputs[1].default_value=.55
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=40;S.cycles.use_denoising=True;S.view_settings.view_transform='Khronos PBR Neutral';S.render.resolution_x=1200;S.render.resolution_y=660;S.render.image_settings.color_mode='RGBA'
k0=dict(compacto=.80,pickup=1.13,lujo=1.02).get(c,.96);V=dict(foto=((6.4,5.4,1.75),(0,0,.66),26*k0),tres=((6.2,5.0,1.7),(0,0,.62),24),lado=((0,9.5,1.0),(0,0,.68),27),atras=((-6.2,4.8,1.9),(0,0,.62),24),frente=((8.5,0,1.1),(0,0,.65),20),arriba=((3.5,3.5,6.),(0,0,.5),34))
for v in vis:
    p,a,f=V[v];cm=bpy.data.cameras.new('c');cm.sensor_fit='HORIZONTAL';cm.angle=math.radians(f*1.55);o=bpy.data.objects.new('c',cm);S.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector(a)-Vector(p)).to_track_quat('-Z','Y').to_euler();S.camera=o;S.render.filepath=f'{sal}-{v}.png';bpy.ops.render.render(write_still=True)
