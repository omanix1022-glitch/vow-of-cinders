# Junta los árboles y flores hechos con ProcThreeTree (mallas .npz y texturas .png) en js/modelos3d/arboles.js
# Uso: python herramientas/arboles3d.py licencia.txt
import json,os,sys
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from plaza3d import malla,jpg,R
from umbria3d import sangra,webp
D=os.path.join(R,'assets','escenarios','arboles')
def abre(n,t):return Image.open(os.path.join(D,n+'.png')).transpose(Image.FLIP_TOP_BOTTOM).resize((t,t),Image.LANCZOS)
def suaviza(im,k,pal): # los pétalos salen de un color muy puro: se acercan a otro más apagado; el verde queda igual
    x=np.asarray(im,float);c=x[...,:3];b=np.clip((np.maximum(c[...,0],c[...,2])-c[...,1])/40,0,1)[...,None]*k;l=c.max(2,keepdims=True)/255
    return Image.fromarray(np.concatenate([c*(1-b)+np.array(pal)*l*b,x[...,3:]],2).clip(0,255).astype('u1'))
PETALO=dict(glicina=(.72,(214,218,255)),jacinto=(.55,(150,150,225)),dedalera=(.55,(214,150,190)))
G,X={},{}
for n in 'picea abedul haya arce pino glicina jacinto dedalera pintado'.split():
    z=np.load(os.path.join(D,n+'.npz'));G[n]={}
    for k,c in(('bark','tronco'),('leaf','hoja')):
        if k+'_i' not in z:continue
        p,N,u=(z[f'{k}_{a}'] for a in('position','normal','uv'));q=z[k+'_color'].max(1);q=np.clip(q/np.percentile(q,97),0,1);t=z[k+'_i'].reshape(-1,3).astype(int)
        a=.22+.78*q if k=='bark' else .12+.88*q**.8
        if n=='picea' and k=='leaf': # la nieve de fuera brilla; hacia el tronco y bajo cada piso de ramas queda la penumbra
            r=np.hypot(p[:,0],p[:,2]);b=(p[:,1]*2).astype(int);R0=np.array([r[abs(b-i)<2].max() if (abs(b-i)<2).any() else 1 for i in range(b.min(),b.max()+1)])[b-b.min()];a=.1+.9*np.clip(r/R0*1.25-.2,0,1)**1.3*(.55+.45*u[:,1]%1.01)
        if k=='leaf': # la luz del cielo les llega de arriba y de fuera
            h=p-[0,p[:,1].mean(),0];h/=np.linalg.norm(h,axis=1,keepdims=True)+1e-6;N=N*.6+h*.45+[0,.3,0];N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
        f=lambda v:np.stack([v[:,0],-v[:,2],v[:,1]],1)
        G[n][c]=malla(f(p),f(N),u-np.floor(u.min(0)),a,t);print(n,c,len(t))
    r='b_'+n;chica=n in('jacinto','dedalera','pintado')
    if n!='abedul':
        im=sangra(abre(n+'_leaf_albedo',512 if chica or n=='picea' else 1024).convert('RGBA'));X[r]=webp(suaviza(im,*PETALO[n]) if n in PETALO else im,82)
    if not chica:X[r+'c']=jpg(abre(n+'_bark_albedo',512).convert('RGB'),82);X[r+'c_n']=jpg(abre(n+'_bark_normal',512).convert('RGB'),76)
f=os.path.join(R,'js','modelos3d','arboles.js')
open(f,'w',encoding='utf8',newline='\n').write('/* Hecho por herramientas/arboles3d.py con ProcThreeTree (github.com/SamG-Coder/ProcThreeTree):\n\n'+open(sys.argv[1],encoding='utf8').read().strip()+'\n*/\nconst ARBOLES='+json.dumps(G,separators=(',',':'))+';\nObject.assign(TEXTURAS,'+json.dumps(X)+');\n')
print(os.path.getsize(f)//1024,'KB',{k:len(v)//1024 for k,v in X.items()})
