# Aligera las armas que vienen con unos 50 000 triángulos cada una, para que el teléfono pueda con ellas.
# Uso: blender --background --factory-startup --python herramientas/aligerar.py [-- campana]   (guarda en ligeros/; después, convertir.py)
import bpy,bmesh,glob,os,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','referencias');pide=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
for carp,pat,n,cap in(('LYNK*','medi*.glb','lynk_espada',12000),('LYNK*','viki*.glb','lynk_escudo',13000),('Isolde*','antique bell*.glb','campana',12000),('Paula*','war hammer*.glb','mazo',14000),('Maia*','katana*.glb','katana',12000),('Emma*','crystal*.glb','baston',13000)):
    if pide and n not in pide:continue
    C=glob.glob(os.path.join(R,carp))[0];os.makedirs(C+'/ligeros',exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=glob.glob(C+'/'+pat)[0])
    o=[x for x in bpy.data.objects if x.type=='MESH'][0];bpy.context.view_layer.objects.active=o;o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=1e-5);bpy.ops.mesh.delete_loose();bpy.ops.object.mode_set(mode='OBJECT')
    if n=='campana': # la cadena la dibuja el juego: aquí sobran sus eslabones
        b=bmesh.new();b.from_mesh(o.data);vistos=set();quita=[]
        for v in b.verts:
            if v in vistos:continue
            pila=[v];pieza=[];vistos.add(v)
            while pila:
                a=pila.pop();pieza.append(a)
                for e in a.link_edges:
                    w=e.other_vert(a)
                    if w not in vistos:vistos.add(w);pila.append(w)
            if min((o.matrix_world@w.co).z for w in pieza)>.6:quita+=pieza
        bmesh.ops.delete(b,geom=quita,context='VERTS');b.to_mesh(o.data);b.free()
    m=o.modifiers.new('d','DECIMATE');m.ratio=cap/len(o.data.polygons);bpy.ops.object.modifier_apply(modifier='d')
    bpy.ops.export_scene.gltf(filepath=C+'/ligeros/'+n+'.glb',export_format='GLB',export_yup=True,export_animations=False);print(n,len(o.data.polygons),'triángulos')
