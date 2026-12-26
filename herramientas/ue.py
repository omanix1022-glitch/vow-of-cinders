# Lector de animaciones exportadas de Unreal en FBX (esqueleto Manny). Devuelve lo mismo que fbx.animacion, con los nombres y la
# pose de reposo de Mixamo. Lo usa animaciones.py para las de espada y escudo de Lynk, que tienen licencia: no publicar sueltas.
import numpy as np
import fbx,glb
from lugares import busca
EJES=np.array([[1.,0,0],[0,0,1],[0,-1,0]]) # Unreal: z hacia arriba y mirando a -y
N={**glb.UE,'Spine1':'spine_03','Spine2':'spine_05','Head':'head'};_mem={}
def lee(f):
    a=fbx.animacion(busca(f));return{k:EJES@a['W'][:,i] for i,k in enumerate(a['nombres'])},{k:a['P'][:,i]@EJES.T for i,k in enumerate(a['nombres'])},a['n']
def animacion(ruta,ref):
    if 'r' not in _mem:_mem['r']=lee('SKM_Manny_Simple.fbx')
    Wt,Pt,_=_mem['r'];return glb.pasa(N,*lee(ruta),Wt,Pt,ref,ruta)
