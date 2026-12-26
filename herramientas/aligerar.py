# Aligera la espada y el escudo de Lynk (vienen con unos 50 000 triángulos cada uno) para que el teléfono pueda con ellos.
# Uso: blender --background --factory-startup --python herramientas/aligerar.py   (guarda en ligeros/; después, convertir.py)
import bpy,glob,os
C=glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','referencias','LYNK*'))[0];os.makedirs(C+'/ligeros',exist_ok=True)
for pat,n,cap in(('medi*.glb','lynk_espada',12000),('viki*.glb','lynk_escudo',13000)):
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=glob.glob(C+'/'+pat)[0])
    o=[x for x in bpy.data.objects if x.type=='MESH'][0];bpy.context.view_layer.objects.active=o;o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=1e-5);bpy.ops.mesh.delete_loose();bpy.ops.object.mode_set(mode='OBJECT')
    m=o.modifiers.new('d','DECIMATE');m.ratio=cap/len(o.data.polygons);bpy.ops.object.modifier_apply(modifier='d')
    bpy.ops.export_scene.gltf(filepath=C+'/ligeros/'+n+'.glb',export_format='GLB',export_yup=True,export_animations=False);print(n,len(o.data.polygons),'triángulos')
