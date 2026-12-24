# Convierte las estatuas, árboles, tumbas y demás piezas de los otros mapas (assets/escenarios/mapas, salidas de Blender) en js/modelos3d/mapas.js
# Uso: python -I herramientas/mapas3d.py
import json,os,sys
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from plaza3d import malla,ruido,suav,jpg,R
D=os.path.join(R,'assets','escenarios','mapas')
abre=lambda n,t=None:(lambda im:im.resize((t,t),Image.LANCZOS) if t else im)(Image.open(os.path.join(D,n+'.png')).convert('RGB'))

def color(nom,meta=.5,sat=.6,tam=1024,ao=1.):
    """color horneado con su sombra dentro; el brillo medio queda en `meta` para que cada mapa lo tiña a su gusto"""
    A=np.asarray(abre(f'bake_{nom}_ao',tam),float).mean(2)/255
    if nom=='angel': # el original no trae color: piedra a partir de la sombra y de ruido
        y,x=np.mgrid[0:tam,0:tam]/tam;q=np.stack([x,y,x*0],-1);n=sum(ruido(q,f,i*7.)*k for i,(f,k) in enumerate([(9,.4),(24,.3),(70,.18),(210,.12)]))
        c=np.array([.5,.5,.48])*(.62+.76*n)[...,None]
    else:c=np.asarray(abre(f'bake_{nom}_c',tam),float)/255
    if nom=='tumbas':c=c**.6 # el pie venía casi negro
    m=A>.02;l=c.mean(2,keepdims=True);c=l+(c-l)*sat
    s=1-ao+ao*np.clip(A*1.1,0,1)**(1.9 if nom=='angel' else 1.15);c=c*(.12+.88*s)[...,None];g=meta/max(c[m].mean(),.01)
    c=c*g;c=np.where(c>.8,.8+.2*np.tanh((c-.8)/.2),c) # sin quemar las luces
    return Image.fromarray((np.clip(c,0,1)*255).astype('u1'))
def carga(nom):z=np.load(os.path.join(D,f'exp_{nom}.npz'));return[z[k] for k in 'pnut']
def pieza(nom):p,n,u,t=carga(nom);return malla(p,n,u,np.ones(len(p)),t)
def sueltas(p,t):
    _,w=np.unique((p*2000).round().astype(int),axis=0,return_inverse=True);T=w.ravel()[t];f=np.arange(T.max()+1)
    while 1:
        g=f.copy();np.minimum.at(g,T.ravel(),np.repeat(f[T].min(1),3));g=g[g]
        if (g==f).all():return f[T[:,0]]
        f=g

def tumbas():
    p,n,u,t=carga('tumbas');k=sueltas(p,t);G={'sarcofago':[],'cruz':[],'lapida':[],'rota':[]}
    for a in np.unique(k):
        T=t[k==a];q=p[T].reshape(-1,3);c=(q.min(0)+q.max(0))/2
        d='sarcofago' if c[1]>1 or q[:,1].min()<-1 else 'cruz' if c[0]<-.4 else 'lapida' if q[:,2].max()<1.7 and c[0]<.6 else 'rota';G[d].append(T)
    s={}
    for d,T in G.items():
        T=np.concatenate(T);q=p[T].reshape(-1,3);o=np.array([(q[:,0].min()+q[:,0].max())/2,(q[:,1].min()+q[:,1].max())/2,0])
        if d=='rota':o[0]=1.5
        s[d]=malla(p-o,n,u,np.ones(len(p)),T);print(d,len(T),(q.max(0)-q.min(0)).round(2))
    return s
def espada():
    p,n,u,t=carga('espada');x=p[:,0]
    an=[(round(a,2),round(np.abs(p[(x>=a)&(x<a+.03)][:,1]).max(initial=0),3)) for a in np.arange(-.56,.56,.03)];print(an)
    cz=x[np.abs(p[:,1])>.09].mean();print('cruz en',cz)          # la cruceta es lo más ancho
    q=np.stack([p[:,1],p[:,2]-p[:,2].mean(),.8-(x-cz)*-1*1.0],1) # la hoja mira hacia abajo
    if x.max()-cz>cz-x.min():q[:,2]=.8-(x-cz)
    else:q[:,2]=.8+(x-cz)
    m=np.stack([n[:,1],n[:,2],n[:,0]*(1 if x.max()-cz<cz-x.min() else -1)],1)
    det=np.linalg.det(np.array([[0,1,0],[0,0,1],[1 if x.max()-cz<cz-x.min() else -1,0,0]]))
    if det<0:t=t[:,::-1]
    z=q[t][...,2].mean(1);ag=(z>.835)&(z<q[:,2].max()-.045);a=np.ones(len(p));print('alto',q[:,2].min(),q[:,2].max(),'puño',ag.sum())
    return{'metal':malla(q,m,u,a,t[~ag]),'puno':malla(q,m,u,a,t[ag])}

if __name__=='__main__':
    G={k:pieza(k) for k in('reina','penitente','angel','cabeza','caballero','craneo','arbol1','arbol1l','arbol2','banco')};G['tumbas']=tumbas();G['espada']=espada()
    X={}
    for k,m,s,t in(('reina',.5,.45,768),('penitente',.46,.4,1024),('angel',.5,1,1024),('cabeza',.52,.8,1024),('caballero',.5,.6,768),('craneo',.56,.8,768),('tumbas',.46,.7,1024)):
        c=color(k,m,s,t,ao={'tumbas':.55}.get(k,1.));X['m_'+k]=jpg(c,80);X['m_'+k+'_n']=jpg(abre(f'bake_{k}_n',t),76)
    for k,f,t in(('arbol','Tree',1024),('banco','Default',1024)):
        c=np.asarray(abre(f'tex_{f}_baseColor',t),float);l=c.mean(2,keepdims=True);c=l+(c-l)*(.3 if k=='arbol' else .8);c=c*(110/c.mean());X['m_'+k]=jpg(Image.fromarray(c.clip(0,255).astype('u1')),80);X['m_'+k+'_n']=jpg(abre(f'tex_{f}_normal',t),76)
    f=os.path.join(R,'js','modelos3d','mapas.js');open(f,'w',encoding='utf8').write('// Hecho por herramientas/mapas3d.py. Autores y licencias en CREDITS.txt\nconst MAPAS3D='+json.dumps(G,separators=(',',':'))+';\nObject.assign(TEXTURAS,'+json.dumps(X)+');\n')
    print(os.path.getsize(f)//1024,'KB',{k:len(v)//1024 for k,v in X.items()})
