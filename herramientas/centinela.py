# Movimientos de Lynk que no dependen del paquete de espada y escudo: guardia, golpes de escudo, patadas, caer, levantarse y victoria.
# Salen de Quaternius y KayKit (CC0), Mixamo y ACCAD (CC-BY 3.0). animaciones.py llama a crea() y los guarda en js/movimientos3d.js.
import numpy as np
from captura import bvh,orto
from armas import taller
from cuerpo import Cuerpo,abre,quieto,eje as gir,ss,LA,_todo
def crea(ref,base,Q,cuat,carpeta,extra):
    K=Cuerpo(ref,base,Q,cuat);X=[1,0,0];Y=np.array([0,1,0]);A={n:abre(c,Q) for n,c in extra.items()};F={};pos=lambda D:D['_']['h']
    for D in A.values():D['dos']=0.
    corta=lambda D,i,j:_todo(D,lambda v:v[i:j].copy())
    def funde(D,B,i,m,q=1.7,resto=6): # hasta el cuadro i va D; en m cuadros pasa a la última pose de B
        v=np.arange(i+m+resto);w=(np.clip((v-i)/m,0,1)**q)[:,None];k=np.minimum(v,i+resto);x,y=D['_'],B['_'];d=(x['h'][k[-1]]-y['h'][-1])*[1,0,1]
        for b in Q:D[b]=orto(D[b][k]*(1-w[:,:,None])+B[b][-1]*w[:,:,None])
        x['h']=x['h'][k]*(1-w)+(y['h'][-1]+d)*w
        for g in('P','ps','pol'):
            for l in LA:x[g][l]=x[g][l][k]*(1-w)+(y[g][l][-1]+(0 if g=='pol' else d))*w
        return D
    F['y_idle']=A['y_idle']
    n=len(pos(A['y_idle']));D=corta(A['y_idle'],0,n);F['y_agacha']=K.tronco(K.zanca(D,.13,.27,.05),14)
    for c in('y_rota','y_carga','y_escudo','y_tajo','y_punza','y_golpea','y_sube','y_rueda'):F[c]=K.ancla(A[c])
    F['y_hacha']=K.ancla(K.suelo(A['y_hacha'],.35))
    F['y_cae']=K.ancla(A['y_cae'])
    # golpe en la barriga: se dobla sobre el escudo
    D=corta(F['y_rota'],0,len(pos(F['y_rota'])));t=np.arange(len(pos(D)))*2.;p=ss(t/14)*(1-ss((t-26)/34));K.tronco(D,46*p);pos(D)[:]-=(.13*p)[:,None]*Y;F['y_dobla']=D
    # derrape: entra, barre con la pierna por delante y se levanta
    a,b=K.ancla(A['y_desA']),K.ancla(A['y_desB']);i,m=15,5;D={}
    def une(u,v):
        w=ss(np.arange(m)/(m-1)).reshape((-1,)+(1,)*(u.ndim-1));return np.concatenate([u[:i],u[i:i+m]*(1-w)+v[:m]*w,v[m:]])
    for q in Q:D[q]=orto(une(a[q],b[q]))
    D['_']=dict(h=une(pos(a),pos(b)),**{g:{l:une(a['_'][g][l],b['_'][g][l]) for l in LA} for g in('P','ps','pol')});D['dos']=0.;F['y_desliza']=D
    # se desploma: cae de rodillas y luego de espaldas, como en la caída
    F['y_cede']=funde(K.ancla(A['y_cede']),F['y_cae'],47,13)
    # victoria: espada y escudo en alto, vuelto hacia la cámara
    D=A['y_viva'];n=len(pos(D));t=np.arange(n)/(n-1);F['y_viva']=K.gira(D,gir(Y,-38*ss(t/.2)*(1-ss((t-.72)/.25))))
    # patadas
    T=taller(ref,base,extra['y_idle'],Q,cuat);R=lambda c:bvh(carpeta+'ACCAD_CC-BY-3.0/Male2_'+c+'.bvh')
    G={'y_corta':T.patea(R('G17_PushKickLeft'),'Left',1.9,2.47,3.,dos=0.),'y_baja':T.rasa(T.patea(R('G1_SidekickLeadingLeft'),'Left',.55,1.03,1.6,dos=0.),'Left',.15)}
    for c,D in G.items():print(c,len(pos(D)),'golpe en el cuadro %.1f'%D['imp'])
    return{**{c:K.empaca(D) for c,D in F.items()},**{c:T.empaca(D) for c,D in G.items()}}
