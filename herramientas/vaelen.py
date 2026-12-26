# Ataques de Vaelen (magia con las manos y alguna patada) a partir de capturas reales: CMU (libre) y ACCAD (CC-BY 3.0).
# animaciones.py llama a crea() y guarda los clips en js/movimientos3d.js.
import numpy as np
from captura import bvh,orto
from armas import taller
from cuerpo import Cuerpo,abre,quieto,eje,ss,LA
# Cómo lleva los brazos: (brazo, antebrazo) de la derecha y de la izquierda; x hacia fuera, y arriba, z hacia el rival
BRAZOS={'mangas':(((.45,-.88,.15),(-.85,.05,.5)),((.45,-.88,.2),(-.85,.02,.55))), # las manos metidas en las mangas
 'vuela':(((.5,-.65,-.6),(.2,-.45,-.88)),((.5,-.65,-.55),(.2,-.45,-.85))),          # echados atrás, con la túnica al viento
 'embozo':(((.35,.1,.9),(-.9,.35,.2)),((.4,-.2,.9),(-.9,.25,.3)))}                  # la manga por delante de la cara
def crea(ref,base,idle,Q,cuat,carpeta,extra):
    return{**golpes(ref,base,idle,Q,cuat,carpeta),**cuerpo(ref,base,idle,Q,cuat,carpeta,extra)}
def cuerpo(ref,base,idle,Q,cuat,carpeta,extra): # salto atrás, agacharse, cubrirse, golpes recibidos, caer, levantarse, desplomarse y victoria
    K=Cuerpo(ref,base,Q,cuat);ID=abre(idle,Q);F={};X=[1,0,0];Y=np.array([0,1,0]);Z=np.array([0,0,1])
    def ar(D,g,k=1.,**q):
        k_=np.broadcast_to(np.asarray(k,float),(len(D['_']['h']),))[:,None,None]
        for l,(U,A) in zip(LA,BRAZOS[g]):h=D[l+'Hand'];K.brazo(D,l,U,A,(0,.3,1),k=k,**{'firme':.35,**q});D[l+'Hand']=orto(h*(1-k_)+D[l+'ForeArm']*k_)
        D['dos']=0.;return D
    def mano(D):
        for l in LA:D[l+'Hand']=D[l+'ForeArm']
        D['dos']=0.;return D
    def cabeza(D,g):
        for b,u in(('Neck',.5),('Head',1.)):D[b]=eje(X,g*u)@D[b]
        return D
    F['e_retira']=ar(K.tronco(K.suelo(K.ancla(abre(extra['e_retira'],Q)),.35),12),'vuela')
    n=110;t=np.arange(n)/(n-1)*2*np.pi;D=quieto(ID,n);D['_']['h']=D['_']['h']-.012*(1-np.cos(t))[:,None]*Y # respira
    F['e_recoge']=cabeza(ar(K.tronco(K.zanca(K.tronco(D,-2*np.sin(t),1.2*np.sin(t+1)),-.04,.34,-.02),10),'mangas',firme=.2),4)
    n=18;D=quieto(ID,n);t=np.arange(n)/(n-1);p=np.exp(-t*3.2)*np.sin(np.minimum(t*9,1.571));K.tronco(D,14-p*9,12*(1+.35*p));D['_']['h']=D['_']['h']-(.08+.06*p)[:,None]*Y-(.04+.08*p)[:,None]*Z
    F['e_embozo']=cabeza(ar(D,'embozo',firme=.75,lag=1.2),18+6*p)
    # la misma sacudida, reforzada hacia un lado distinto en cada golpe: (clip, inclina, tuerce, baja, cabeza)
    for c,(s,g,tw,b,cb) in dict(e_sacude=('e_sacude',-16,30,.03,-18),e_sacude1=('e_sacudeI',14,-40,.08,12),e_sacude2=('e_sacude',34,0,.12,18)).items():
        D=abre(extra[s],Q);n=len(D['_']['h']);u=np.arange(n)*2.;fin=min(60,n*2-2);p=ss((u+3)/13*1.25)*(1-ss((u-14)/(fin-16)))
        K.tronco(D,g*p,tw*p);cabeza(D,cb*p);D['_']['h']=D['_']['h']-(b*p)[:,None]*Y;mano(D);w=(1-ss((u-fin+40)/36))[:,None,None]
        for l in LA:
            for q in('Shoulder','Arm','ForeArm','Hand'):D[l+q]=orto(D[l+q]*w+ID[l+q][:1]*(1-w)) # acaba en la guardia
        F[c]=D
    # sale girando de lado, con la túnica dando vueltas
    D=K.ancla(K.toma(bvh(carpeta+'CMU_Mocap/90_17.bvh'),2.85,4.2,a=2.6,b=2.9,giro=-15,cabeza=1.));u=np.clip((np.arange(len(D['_']['h']))*2-8)/34,0,1);F['e_voltea']=mano(K.gira(D,eje(Z,-360*(u*.6+ss(u)*.4))))
    # se levanta como un espectro: tieso, girando sobre los talones
    n=40;D=quieto(ID,n);u=np.arange(n)/(n-1);g=-88*(1-ss(u/.8));ar(D,'mangas',k=1-ss((u-.72)/.28),firme=.1);x=D['_'];m=np.minimum(x['P']['Right'][:,1],x['P']['Left'][:,1]);al=x['h'][:,1]-m;K.gira(D,eje(X,g))
    F['e_espectro']=K.mueve(D,(m+.06*np.sin(np.radians(-g))+al*np.cos(np.radians(g))-x['h'][:,1])[:,None]*Y)
    # se le doblan las piernas y, desde el cuadro 52, cae de espaldas hasta quedar tumbado como en la caída
    D=K.ancla(abre(extra['e_cede'],Q));B=abre(extra['e_muere'],Q);i,m=52,13;v=np.arange(i+m+6);w=(np.clip((v-i)/m,0,1)**1.7)[:,None];q=np.minimum(v,i+6)
    for b in Q:D[b]=orto(D[b][q]*(1-w[:,:,None])+B[b][-1]*w[:,:,None])
    x,y=D['_'],B['_'];d=(x['h'][q[-1]]-y['h'][-1])*[1,0,1];x['h']=x['h'][q]*(1-w)+(y['h'][-1]+d)*w
    for g in('P','ps','pol'):
        for l in LA:x[g][l]=x[g][l][q]*(1-w)+(y[g][l][-1]+(0 if g=='pol' else d))*w
    D['dos']=0.;F['e_cede']=D
    # victoria: se endereza y guarda las manos en las mangas
    n=126;D=quieto(ID,n);t=np.arange(n)/30;k=ss(t/.8)*(1-ss((t-3.4)/.7));x=D['_'];de=max(LA,key=lambda l:x['P'][l][0,2]);x['h']=x['h']+(.01*np.sin(t*2.4)*k+.17*k)[:,None]*Y
    for l in LA:o=k[:,None]*np.array([-.08*(1 if l=='Left' else -1),0,-.17*(1 if l==de else -1)]);x['P'][l]=x['P'][l]+o;x['ps'][l]=x['ps'][l]+o
    F['e_calma']=cabeza(ar(K.tronco(D,-8*k),'mangas',k=k,firme=.4),10*k)
    return{n:K.empaca(D) for n,D in F.items()}
def golpes(ref,base,idle,Q,cuat,carpeta):
    T=taller(ref,base,idle,Q,cuat);R=T.regresa;G=T.garra;F={}
    C=lambda n:bvh(carpeta+'CMU_Mocap/'+n+'.bvh')
    A=lambda n:bvh(carpeta+'ACCAD_CC-BY-3.0/Male2_'+n+'.bvh')
    P=lambda *a,**k:T.patea(*a,dos=0.,**k)
    # manos
    F['e_lanza']=R(G(C('111_33'),6.3,6.78,7.3,manos=('Right',)))
    F['e_zancada']=R(G(C('120_03'),5.55,6.2,7.0,mano='dos'))
    F['e_invoca']=R(G(C('120_04'),19.9,20.36,21.0,mano='dos'))
    F['e_gira']=R(G(C('05_06'),2.2,2.86,3.4))
    # patadas
    F['e_patada']=P(A('G15_RoundhouseBodyRight'),'Right',0.6-.36,0.6+.04,0.6+.55)
    F['e_patada2']=P(A('G13_CrescentRight'),'Right',.35,.85,1.5)
    F['e_patada3']=T.rasa(P(C('05_06'),'Left',.75,1.13,1.6),'Left',.15)
    # aire
    F['e_pateaaire']=T.baja(T.recoge(P(A('G2_FrontKick'),'Right',.35,.73,1.2),'Left'),10)
    F['e_lanzaaire']=T.baja(T.recoge(G(C('120_03'),5.6,6.2,6.9,mano='dos'),'Left',.6),24)
    # agarre, especiales y super
    F['e_levanta']=G(C('120_04'),19.9,20.36,21.6,mano='dos')
    F['e_arroja']=R(G(C('120_03'),5.3,6.2,7.1,mano='dos'),.4)
    F['e_apunta']=R(G(C('13_27'),5.3,5.95,6.8,manos=('Right',)))
    F['e_tinta']=R(G(C('120_04'),50.0,50.55,51.8,mano='Left'),.45)
    F['e_dirige']=R(G(C('120_04'),18.9,20.36,22.0,mano='dos',vuelta=.8),.6)
    for n,D in F.items():print(n,len(D['_']['h']),'golpe en el cuadro %.1f'%D['imp'])
    return{n:T.empaca(D) for n,D in F.items()}
