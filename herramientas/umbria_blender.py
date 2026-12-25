# Prepara las piezas del bosque sin sol: menos caras, sombra de contacto en cada vértice y fotos con transparencia de los abetos.
# Uso: blender -b --factory-startup -Y -P herramientas/umbria_blender.py   (lee y escribe en assets/escenarios/bosque)
# Con -- suelo solo rehace lo que cubre el suelo; con -- lobo, solo la cabeza de piedra
import bpy,bmesh,math,os,sys,numpy as np
sys.stdout.reconfigure(encoding='utf8')
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));D=os.path.join(R,'assets','escenarios','bosque')
def abre(n):bpy.ops.wm.open_mainfile(filepath=os.path.join(D,n,n+'.blend'),use_scripts=False);listo()
def listo():
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=64;sc.cycles.use_denoising=False
    p=bpy.context.preferences.addons['cycles'].preferences
    try:
        p.compute_device_type='OPTIX';p.get_devices()
        for d in p.devices:d.use=True
        sc.cycles.device='GPU'
    except TypeError:pass
    for o in list(bpy.data.objects):
        if o.type in('LIGHT','CAMERA'):bpy.data.objects.remove(o)
    for o in bpy.data.objects:o.hide_render=True
def solo(o):
    for q in bpy.context.selected_objects:q.select_set(False)
    o.hide_set(False);o.select_set(True);bpy.context.view_layer.objects.active=o
def pieza(sal,n,caras):
    """baja las caras, hornea la sombra y guarda exp_<sal>.npz con la base en z=0"""
    o=bpy.data.objects[n];me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));ob=bpy.data.objects.new('q',me);bpy.context.scene.collection.objects.link(ob);ob.scale=o.scale;ob.rotation_euler=o.rotation_euler;solo(ob)
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);k=sum(len(p.vertices)-2 for p in ob.data.polygons)
    if caras<k:m=ob.modifiers.new('d','DECIMATE');m.ratio=caras/k;m.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d')
    guarda(sal,ob)
def guarda(sal,ob):
    me=ob.data;V=np.zeros(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',V);V=V.reshape(-1,3);lo,hi=V.min(0),V.max(0)
    for a in list(me.color_attributes):me.color_attributes.remove(a)
    a=me.color_attributes.new('ao','FLOAT_COLOR','POINT');me.color_attributes.active_color=a;ob.hide_render=False;solo(ob)
    if not me.materials:me.materials.append(bpy.data.materials.new('x'))
    bpy.ops.object.bake(type='AO',target='VERTEX_COLORS');a=me.color_attributes['ao'];q=np.zeros(len(V)*4,np.float32);a.data.foreach_get('color',q);A=q.reshape(-1,4)[:,0];ob.hide_render=True
    V=V-np.array([(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]])
    me.calc_loop_triangles();n=len(me.loops);lv=np.zeros(n,np.int32);me.loops.foreach_get('vertex_index',lv);N=np.zeros(n*3,np.float32);me.corner_normals.foreach_get('vector',N)
    U=np.zeros(n*2,np.float32);me.uv_layers.active.data.foreach_get('uv',U);T=np.zeros(len(me.loop_triangles)*3,np.int32);me.loop_triangles.foreach_get('loops',T)
    np.savez_compressed(os.path.join(D,'exp_'+sal+'.npz'),p=V[lv],n=N.reshape(-1,3),u=U.reshape(-1,2),t=T.reshape(-1,3),a=A[lv]);print('## exp',sal,len(me.loop_triangles),(hi-lo).round(2),'sombra',A.min().round(2),A.mean().round(2))
def foto(sal,n,alto,arriba=False):
    """foto plana y con transparencia; dice también cuánto mide en metros"""
    sc=bpy.context.scene;o=bpy.data.objects[n];q=o.copy();sc.collection.objects.link(q);q.parent=None;q.hide_render=False;q.hide_viewport=False;q.location=(0,0,0);q.rotation_euler=(0,0,0)
    b=np.array([list(v) for v in o.bound_box])*np.array(o.scale);lo,hi=b.min(0),b.max(0);an=hi-lo;ce=(lo+hi)/2;h=an[1] if arriba else an[2]
    w=bpy.data.worlds.new('w');w.use_nodes=True;sc.world=w;g=[x for x in w.node_tree.nodes if x.type=='BACKGROUND'][0];g.inputs[0].default_value=(.8,.95,.85,1);g.inputs[1].default_value=.75
    l=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN'));l.data.energy=3;l.data.angle=.6;l.rotation_euler=(-.4 if arriba else .35,.35,0);sc.collection.objects.link(l)
    c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(c);c.data.type='ORTHO';c.data.clip_end=300;c.data.ortho_scale=max(an[0],h);sc.camera=c
    if arriba:c.location=(ce[0],ce[1],hi[2]+20)
    else:c.location=(ce[0],lo[1]-20,ce[2]);c.rotation_euler=(math.pi/2,0,0)
    r=sc.render;r.resolution_y=alto;r.resolution_x=round(alto*an[0]/h);r.resolution_percentage=100;r.film_transparent=True;sc.view_settings.view_transform='Standard';sc.cycles.samples=128;sc.cycles.use_denoising=True;sc.cycles.transparent_max_bounces=32
    r.image_settings.color_mode='RGBA';r.filepath=os.path.join(D,'foto_'+sal+'.png');bpy.ops.render.render(write_still=True);print('## foto',sal,an.round(2))
    for x in(q,l,c):bpy.data.objects.remove(x)

if 'lobo' not in sys.argv and 'suelo' not in sys.argv:
  abre('fern_02')
  for k in 'abcd':pieza('helecho_'+k,'fern_02_'+k,9e9)
  abre('shrub_02')
  for k in 'ac':pieza('mata_'+k,f'shrub_02_{k}_LOD2',9e9)
  abre('dead_tree_trunk_02');pieza('tronco','dead_tree_trunk_02_LOD3',7000)
  abre('tree_stump_01');pieza('tocon',next(o.name for o in bpy.data.objects if o.type=='MESH'),5000)
  abre('rock_moss_set_01')
  for k in (1,2,3,4,6):pieza(f'piedra{k}',next(o.name for o in bpy.data.objects if o.name.endswith(f'rock0{k}')),2400)
  abre('fir_tree_01')
  for k,h in (('a',1536),('b',1280),('c',1280)):foto('abeto_'+k,f'fir_tree_01_{k}_LOD2',h)
  for k in 'abc':foto('rama_'+k,f'fir_tree_01_twig_main_{k}',512,True)
  abre('fir_sapling_medium')
  for k in 'abc':foto('joven_'+k,f'fir_sapling_medium_{k}_LOD1',1024)

# Lo que cubre el suelo: pastos, acederas, ortigas, ramas secas, troncos y raíces
if 'lobo' not in sys.argv:
  abre('grass_medium_01')
  for k,n,c in(('a','tall_a_LOD2',9e9),('b','tall_b_LOD2',9e9),('c','mid_a_LOD2',9e9),('d','mid_c_LOD2',9e9),('e','large_a_LOD2',9e9),('f','small_b_LOD2',9e9)):pieza('pasto_'+k,'grass_medium_01_'+n,c)
  abre('shrub_sorrel_01')
  for k in 'abe':pieza('acedera_'+k,'shrub_sorrel_01_'+k,9e9)
  abre('nettle_plant')
  for k in 'ab':pieza('ortiga_'+k,f'nettle_plant_tall_{k}_LOD3',9e9)
  abre('dry_branches_medium_01')
  for k in 'abc':pieza('rama_'+k,'dry_branches_medium_01_'+k,900)
  abre('dead_tree_trunk');pieza('tronco2','dead_tree_trunk',3500)
  abre('pine_roots');pieza('raiz','pine_roots_a',3000)
  abre('tree_stump_02');pieza('tocon2','tree_stump_02',4500)
if 'suelo' in sys.argv:sys.exit()

# La cabeza de lobo de piedra sale del modelo de Fenric
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=os.path.join(R,'referencias','caballero-lobo','personaje_sin_espadas.glb'));listo()
ob=max((o for o in bpy.data.objects if o.type=='MESH'),key=lambda o:len(o.data.vertices));print('##',ob.name,[g.name for g in ob.vertex_groups][:12])
k={g.index:1 if g.name=='head' else .8 for g in ob.vertex_groups if g.name in('head','neck_01','neck_02')}
W=ob.matrix_world;m=np.array([sum(g.weight*k.get(g.group,0) for g in v.groups) for v in ob.data.vertices])>.45;V=np.array([list(W@v.co) for v in ob.data.vertices]);print('## cabeza',m.sum(),V[m].min(0),V[m].max(0))
bm=bmesh.new();bm.from_mesh(ob.data);bm.verts.ensure_lookup_table();bmesh.ops.delete(bm,geom=[v for v in bm.verts if not m[v.index]],context='VERTS');bm.transform(W)
bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=2e-4);bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary],sides=0) # cerrada, para que la malla nueva salga maciza
me=bpy.data.meshes.new('cab');bm.to_mesh(me);bm.free();q=bpy.data.objects.new('cab',me);bpy.context.scene.collection.objects.link(q);solo(q)
s=1/max(q.dimensions);q.scale=(s,s,s);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
r=q.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=.009;r.use_smooth_shade=True;bpy.ops.object.modifier_apply(modifier='r')
r=q.modifiers.new('s','SMOOTH');r.factor=.5;r.iterations=2;bpy.ops.object.modifier_apply(modifier='s')
r=q.modifiers.new('d','DECIMATE');r.ratio=9000/sum(len(p.vertices)-2 for p in q.data.polygons);bpy.ops.object.modifier_apply(modifier='d')
bpy.ops.object.shade_smooth()
if not q.data.uv_layers:q.data.uv_layers.new(name='u')
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.cube_project(cube_size=1.);bpy.ops.object.mode_set(mode='OBJECT')
guarda('lobo',q)
