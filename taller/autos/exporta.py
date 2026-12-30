"""Aligera el auto, calcula su sombra propia y lo guarda para la página: python exporta.py CUAL CARPETA"""
import bpy,numpy as np,sys,math,json,gzip
from scipy.spatial import cKDTree
c,sal=sys.argv[1:3];D=np.load(f'trabajo/{c}.npz');bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=bpy.context
META=dict(carr=26000,espejo=900,vidrio=5000,negro=7000,faro=1200,calavera=1400,placa=60,cromo=1800,linea=9999,wllanta=2600,wrin=6500,wfreno=700,wtapa=500,whueco=120)
FUS=dict(espejo='carr')
def obj(n,p,f):
    me=bpy.data.meshes.new(n);me.vertices.add(len(p));me.vertices.foreach_set('co',p.astype(np.float32).ravel());me.loops.add(len(f)*3);me.loops.foreach_set('vertex_index',f.astype(np.int32).ravel());me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(0,len(f)*3,3));me.update();me.validate();o=bpy.data.objects.new(n,me);S.collection.objects.link(o);return o
O={}
for k in D.files:
    if k[:2]!='f_' or k[2:]=='fondo':continue
    n=k[2:];p,f,nn=D['p_'+n],D[k],D['n_'+n]
    if n!='linea':f=f[:,::-1];nn=-nn
    o=obj(n,p,f);me=META[n]
    if len(f)>me*1.05:
        m=o.modifiers.new('d','DECIMATE');m.ratio=me/len(f);m.use_collapse_triangulate=True
        dg=C.evaluated_depsgraph_get();q=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=q
    q=o.data;P=np.empty(len(q.vertices)*3,np.float32);q.vertices.foreach_get('co',P);P=P.reshape(-1,3);I=np.empty(len(q.loops),np.int32);q.loops.foreach_get('vertex_index',I);I=I.reshape(-1,3)
    d,ix=cKDTree(p).query(P,k=4 if n!='linea' else 1);N=nn[ix] if ix.ndim==1 else (nn[ix]/(d[...,None]+1e-4)).sum(1);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    O[n]=[o,P,I,N]
# sombra propia
w=D['ruedas'];ex=[]
for n in list(O):
    if n[0]=='w':
        for i,(x,s) in enumerate([(w[0],1),(w[1],1),(w[0],-1),(w[1],-1)]):
            q=O[n][0] if i==0 else bpy.data.objects.new(n+str(i),O[n][0].data)
            if i:S.collection.objects.link(q)
            q.location=(x,s*w[2],w[3]);q.rotation_euler=(0,0,0 if s>0 else math.pi)
bpy.ops.mesh.primitive_plane_add(size=30);S.world=bpy.data.worlds.new('w');S.world.light_settings.distance=1.6
S.render.engine='CYCLES';S.cycles.samples=48;S.cycles.device='CPU';S.render.bake.target='VERTEX_COLORS'
mt=bpy.data.materials.new('m');mt.use_nodes=True;A={}
for n in O:
    o=O[n][0];o.data.materials.clear();o.data.materials.append(mt);o.data.color_attributes.new('ao','FLOAT_COLOR','POINT');o.data.color_attributes.active_color_index=0
    for x in C.selected_objects:x.select_set(False)
    o.select_set(True);C.view_layer.objects.active=o
    if n in('whueco',):A[n]=np.full(len(O[n][1]),.25);continue
    bpy.ops.object.bake(type='AO');a=np.empty(len(o.data.vertices)*4,np.float32);o.data.color_attributes[0].data.foreach_get('color',a);A[n]=np.clip(a.reshape(-1,4)[:,0],0,1)
for n in('carr','vidrio'):
    P,N=O[n][1],O[n][3];d,ix=cKDTree(P).query(P,k=14);we=np.clip((N[ix]*N[:,None]).sum(-1),0,1)**4*np.exp(-(d/.05)**2)+1e-6;A[n]=(np.maximum(A[n],.12)[ix]*we).sum(1)/we.sum(1)
if 'linea' in A:A['linea'][:]=1
B=bytearray();J=dict(r=[float(q) for q in w],g=[])
def mete(a):
    while len(B)%4:B.append(0)
    o=len(B);B.extend(a.tobytes());return o
for rue in(0,1):
    G={}
    for n in O:
        if (n[0]=='w')==bool(rue):G.setdefault(FUS.get(n,n),[]).append(n)
    for g,L in G.items():
        P=[];I=[];N=[];a=[];b=0
        for n in L:_,p,i,q=O[n];P.append(p);I.append(i+b);N.append(q);a.append(A[n]);b+=len(p)
        P=np.vstack(P);I=np.vstack(I);N=np.vstack(N);a=np.concatenate(a)
        # orden que comprime mejor
        X=P[:,[0,2,1]]*[1,1,-1];Nw=N[:,[0,2,1]]*[1,1,-1]   # a los ejes de la página: x adelante, y arriba, z a la derecha
        q=np.zeros((len(P),4),np.int8);q[:,:3]=np.round(Nw*120);ao=np.round(a*127).astype(np.int8);q[:,3]=ao
        I=I.astype(np.uint16 if len(P)<65536 else np.uint32)
        J['g'].append(dict(m=g[1:] if rue else g,w=rue,n=len(P),p=mete(np.round(X*8000).astype(np.int16)),q=mete(q),i=mete(I),c=int(I.size),l=int(I.itemsize==4)))
h=json.dumps(J,separators=(',',':')).encode();h+=b' '*((4-(len(h)+4)%4)%4);out=np.uint32(len(h)).tobytes()+h+bytes(B);z=gzip.compress(out,9);open(f'{sal}/auto-{c}.bin.gz','wb').write(z);print(c,len(z),sum(g['c'] for g in J['g'])//3,[(g['m'],g['c']//3) for g in J['g']])
