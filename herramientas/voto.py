# Ataques de The Vow (gigante de brasas, a puño y patada) a partir de capturas reales: CMU (libre) y ACCAD (CC-BY 3.0).
# animaciones.py llama a crea() y guarda los clips en js/movimientos3d.js.
import numpy as np
from captura import bvh,sv,orto
from armas import taller
from cuerpo import Cuerpo,abre,quieto,eje as gir,ss,LA
# Cómo lleva los brazos: (brazo, antebrazo) de la derecha y de la izquierda; x hacia fuera, y arriba, z hacia el rival
BRAZOS={'lucha':(((.8,-.25,.55),(-.05,.2,.95)),((.75,-.2,.65),(-.1,.25,.95))),  # abiertos por delante, como un luchador
 'pecho':(((.85,-.4,-.35),(.25,-.55,.5)),((.85,-.4,-.25),(.25,-.55,.55))),      # atrás, sacando pecho
 'vientre':(((.6,-.65,.3),(-.8,-.2,.5)),((.55,-.7,.4),(-.85,-.1,.45))),         # las manos a la barriga
 'cruza':(((.45,-.8,.4),(-.9,.12,.42)),((.45,-.75,.5),(-.92,.02,.4)))}          # cruzados
def crea(ref,base,idle,Q,cuat,carpeta,extra):
    return{**golpes(ref,base,idle,Q,cuat,carpeta),**cuerpo(ref,base,idle,Q,cuat,extra)}
def cuerpo(ref,base,idle,Q,cuat,extra): # guardia, cubrirse, golpes recibidos, caer, desplomarse y victoria
    K=Cuerpo(ref,base,Q,cuat);F={};X=[1,0,0];Y=np.array([0,1,0]);Z=np.array([0,0,1])
    def ar(D,g,k=1.,garra=25,**q): # la mano sigue al antebrazo, algo cerrada
        k_=np.broadcast_to(np.asarray(k,float),(len(D['_']['h']),))[:,None,None]
        for l,(U,A) in zip(LA,BRAZOS[g]):h=D[l+'Hand'];K.brazo(D,l,U,A,(0,.3,1),k=k,**{'firme':.35,**q});D[l+'Hand']=orto(h*(1-k_)+(gir(X,garra)@D[l+'ForeArm'])*k_)
        D['dos']=0.;return D
    def cabeza(D,g):
        for b,u in(('Neck',.5),('Head',1.)):D[b]=gir(X,g*u)@D[b]
        return D
    def guardia(n,a=0.,g=0.): # a, g = cuánto sube y baja y cuánto se mece al respirar
        D=quieto(abre(idle,Q),n);t=np.arange(n)/(n-1)*2*np.pi;D['_']['h']=D['_']['h']-a*(1-np.cos(t))[:,None]*Y
        return ar(cabeza(K.tronco(K.zanca(K.tronco(D,-g*np.sin(t),g*.6*np.sin(t+1)),.24,.2,.16),-2,-10),-12),'lucha',garra=15,firme=.6)
    F['w_lucha']=guardia(80,.018,2.2);ID=guardia(3)
    # se cubre sacando pecho: recibe el golpe y vuelve a su sitio
    n=18;D=quieto(ID,n);t=np.arange(n)/(n-1);p=np.exp(-t*3.2)*np.sin(np.minimum(t*9,1.571));K.tronco(D,-24-p*9,10*(1+.35*p));D['_']['h']=D['_']['h']-(-.08+.06*p)[:,None]*Y-(.02+.08*p)[:,None]*Z
    F['w_pecho']=cabeza(ar(D,'pecho',garra=50,firme=.75,lag=1.2),14+6*p)
    # golpes recibidos: se tuerce y se lleva las manos a la barriga: (clip, inclina, tuerce, baja, cabeza)
    for c,(s,g,tw,b,cb) in dict(w_dobla=('w_sacudeI',-8,44,.04,-14),w_dobla1=('w_sacudeD',10,-48,.08,10),w_dobla2=('w_sacudeF',30,14,.14,16)).items():
        D=abre(extra[s],Q);n=len(D['_']['h']);u=np.arange(n)*2.;fin=min(64,n*2-2);p=ss((u-1)/19*1.25)*(1-ss((u-24)/(fin-26)))
        K.tronco(D,g*p,tw*p);cabeza(D,cb*p);D['_']['h']=D['_']['h']-(b*p)[:,None]*Y;ar(D,'vientre',k=p,lag=1.5);w=(1-ss((u-fin+40)/36))[:,None,None]
        for l in LA:
            for q in('Shoulder','Arm','ForeArm','Hand'):D[l+q]=orto(D[l+q]*w+ID[l+q][:1]*(1-w)) # acaba en la guardia
        F[c]=D
    # cae: se le doblan las rodillas en el aire y queda de espaldas
    D=K.ancla(abre(extra['w_muere'],Q));h=D['_']['h'][:,1].copy();D['_']['h']=D['_']['h']+(np.clip((h[0]-h)/(h[0]-h.min()),0,1)*(.17-h.min()))[:,None]*Y;D['dos']=0.;F['w_cae']=D
    # se tambalea con un brazo en alto y, desde el cuadro 40, cae de espaldas hasta quedar tumbado como en la caída
    D=K.ancla(abre(extra['w_muere'],Q));B=abre(extra['v_muere'],Q);i,m=40,13;v=np.arange(i+m+6);w=(np.clip((v-i)/m,0,1)**1.7)[:,None];q=np.minimum(v,i+6)
    for b in Q:D[b]=orto(D[b][q]*(1-w[:,:,None])+B[b][-1]*w[:,:,None])
    x,y=D['_'],B['_'];d=(x['h'][q[-1]]-y['h'][-1])*[1,0,1];x['h']=x['h'][q]*(1-w)+(y['h'][-1]+d)*w
    for g in('P','ps','pol'):
        for l in LA:x[g][l]=x[g][l][q]*(1-w)+(y[g][l][-1]+(0 if g=='pol' else d))*w
    D['dos']=0.;F['w_cede']=D
    # victoria: se planta de cara a la cámara, primero un pie y luego el otro, y se cruza de brazos
    n=126;t1=3.3;D=quieto(ID,n);t=np.arange(n)/30;k=ss(t/.8)*(1-ss((t-t1)/.7));x=D['_'];de=max(LA,key=lambda l:x['P'][l][0,2]);x['h']=x['h']+(.19*k+.012*np.sin(t*2.4)*k)[:,None]*Y
    for l in LA:o=k[:,None]*np.array([-.07*(1 if l=='Left' else -1),0,-.14*(1 if l==de else -1)]);x['P'][l]=x['P'][l]+o;x['ps'][l]=x['ps'][l]+o
    cabeza(ar(K.tronco(D,-10*k,8*k),'cruza',k=k,garra=0,firme=.8),8*k)
    A={l:x['P'][l].copy() for l in LA};hh=x['h'][0]*[1,0,1];M=gir(Y,-52)[0];K.gira(D,gir(Y,-52*k))
    for j,l in enumerate(LA):
        a,b=j*.38+.03,t1+(1-j)*.34;w=(ss((t-a)/.36)*(1-ss((t-b)/.36)))[:,None];al=.09*(np.sin(np.pi*np.clip((t-a)/.36,0,1))+np.sin(np.pi*np.clip((t-b)/.36,0,1)))
        d=A[l]*(1-w)+((A[l]-hh)@M.T+hh)*w+al[:,None]*Y-x['P'][l];x['P'][l]=x['P'][l]+d;x['ps'][l]=x['ps'][l]+d
    F['w_cruza']=D
    return{n:K.empaca(D) for n,D in F.items()}
def golpes(ref,base,idle,Q,cuat,carpeta):
    T=taller(ref,base,idle,Q,cuat);R=T.regresa;G=T.garra;F={};RI=('Right',);LE=('Left',)
    C=lambda n:bvh(carpeta+'CMU_Mocap/'+n+'.bvh')
    A=lambda n:bvh(carpeta+'ACCAD_CC-BY-3.0/Male2_'+n+'.bvh')
    def P(c,L,t,a=.5,d=.55,**k): # el golpe cae donde la pierna llega mas lejos
        f=c['fps'];H=(c['Right']['H']+c['Left']['H'])/2;x=np.linalg.norm((c[L]['A']-H)*[1,0,1],axis=1);u=int((t-.15)*f);i=(u+int(np.argmax(x[u:int((t+.3)*f)])))/f
        return T.patea(c,L,max(0,i-a),i,min(i+d,len(c[L]['A'])/f-.03),dos=0.,**k)
    def mueve(D,o): # traslada el cuerpo entero
        x=D['_'];x['h']=x['h']+o
        for L in('Right','Left'):x['P'][L]=x['P'][L]+o;x['ps'][L]=x['ps'][L]+o
        return D
    def ancla(D):h=D['_']['h'];return mueve(D,-sv((h-h[0])*[1,0,1],3)) # sin avanzar por su cuenta
    def suelo(D): # los pies al suelo
        p=D['_']['P'];m=np.minimum(p['Right'][:,1],p['Left'][:,1]);return mueve(D,-np.maximum(0,sv(m[:,None],2)[:,0]-.1)[:,None]*[0,1,0])
    derecha=lambda a=.7,b=.6:G(C('17_10'),18.07-a,18.07,18.07+b,manos=RI)
    # punos
    F['w_corto']=R(G(C('14_02'),14.5,15.0,15.5,manos=RI,encorva=10))
    F['w_reves']=R(G(A('E11_BackfistLeft'),.3,.76,1.3,mano='Left',manos=LE,encorva=12))
    F['w_recto']=R(G(C('13_17'),1.35,1.98,2.7,encorva=8))
    # patadas
    F['w_empuja']=P(A('G18_PushKickRight'),'Right',.95)
    F['w_circular']=P(A('G11_RoundhouseLeadingRight'),'Right',1.27,.7,.7)
    F['w_baja']=T.rasa(P(C('86_01'),'Right',27.95),'Right',.14)
    # aire
    F['w_voladora']=T.baja(T.recoge(ancla(suelo(P(C('75_16'),'Right',2.02,.4,.4,vuelve=None))),'Left',.6),8)
    F['w_mazazo']=T.baja(T.recoge(derecha(),'Left',.8),28)
    # agarre y especiales
    F['w_sujeta']=G(C('81_10'),3.4,4.0,5.0,mano='dos',encorva=30)
    F['w_remata']=R(derecha(.8,.8))
    F['w_suelo']=R(G(C('13_17'),19.7,20.46,21.3,mano='Left',manos=LE,encorva=32),.45)
    F['w_embiste']=R(G(A('E13_BodyCrossLeft'),.05,.42,1.2,mano='Left',manos=LE,encorva=22))
    for n,D in F.items():print(n,len(D['_']['h']),'golpe en el cuadro %.1f'%D['imp'])
    return{n:T.empaca(D) for n,D in F.items()}
