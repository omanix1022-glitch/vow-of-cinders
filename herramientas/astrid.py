# Ataques de Astrid (pistola con hoja y patadas) a partir de capturas reales: CMU (libre) y ACCAD (CC-BY 3.0).
# animaciones.py llama a crea() y guarda los clips en js/movimientos3d.js.
import numpy as np
from captura import bvh,espejo,orto
from armas import taller,eje,curva
from cuerpo import Cuerpo,abre,quieto,ss,LA,eje as gir
# Cómo lleva los brazos: (brazo, antebrazo, cañón) de la derecha y (brazo, antebrazo) de la izquierda; x hacia fuera, y arriba, z hacia el rival
BRAZOS={'daga':(((.6,-.55,-.55),(.1,-.35,-.9),(.1,-.15,-1)),((.25,-.3,.92),(-.1,.3,.95))),       # la pistola escondida atrás y la mano libre delante
 'suelta':(((.4,-.9,-.1),(.1,-.85,.45),(.05,-.8,.6)),((.4,-.9,-.1),(.05,-.85,.45))),               # los brazos caídos
 'reverencia':(((.8,-.15,-.55),(.5,.1,-.85),(.4,.25,-.9)),((.4,-.75,.5),(-.9,-.1,.4)))}           # la pistola hacia atrás y la mano al vientre
def crea(ref,base,idle,Q,cuat,carpeta,extra):
    return{**golpes(ref,base,idle,Q,cuat,carpeta),**cuerpo(ref,base,idle,Q,cuat,carpeta,extra)}
def cuerpo(ref,base,idle,Q,cuat,carpeta,extra): # guardia, salto atrás, desplomarse y victoria
    K=Cuerpo(ref,base,Q,cuat);ID=abre(idle,Q);F={};X=[1,0,0];Y=np.array([0,1,0])
    def ar(D,g,k=1.,garra=12,firme=.35):
        r,z=BRAZOS[g];k_=np.broadcast_to(np.asarray(k,float),(len(D['_']['h']),))[:,None,None];K.brazo(D,'Right',*r,k=k,firme=firme);h=D['LeftHand'];K.brazo(D,'Left',*z,(0,.3,1),k=k,firme=firme)
        D['LeftHand']=orto(h*(1-k_)+(gir(X,garra)@D['LeftForeArm'])*k_);D['dos']=0.;return D
    def cabeza(D,g):
        for b,u in(('Neck',.5),('Head',1.)):D[b]=gir(X,g*u)@D[b]
        return D
    def guardia(n,a=0.,g=0.): # agazapada; a y g = cuánto sube y cuánto se mece al respirar
        D=quieto(ID,n);t=np.arange(n)/max(1,n-1)*2*np.pi;D['_']['h']=D['_']['h']-a*(1-np.cos(t))[:,None]*Y;K.tronco(D,-g*np.sin(t),g*.6*np.sin(t+1))
        return ar(cabeza(K.tronco(K.zanca(D,.12,.16,.03),14,-24),-8),'daga')
    F['a_acecha']=guardia(90,.015,2)
    # se aparta dando una vuelta entera, con el abrigo abierto
    D=K.suelo(K.ancla(K.toma(bvh(carpeta+'CMU_Mocap/76_11.bvh'),.5,3.,'retroceso',fps=120)),1.);ar(D,'suelta',firme=.2);F['a_revuelo']=K.gira(D,gir(Y,360*ss((np.arange(len(D['_']['h']))*2-24)/120)))
    # el golpe la hace girar sobre sí misma y cae de espaldas
    D=K.ancla(abre(extra['a_cede'],Q));h=D['_']['h'][:,1].copy();u=np.arange(len(h))*2;K.gira(D,gir(Y,-360*(1-(1-np.clip(u/80,0,1))**2)))
    for l in LA:D[l+'Hand']=D[l+'ForeArm']
    h=D['_']['h'];D['_']['h']=h+(np.clip((h[0,1]-h[:,1])/(h[0,1]-h[:,1].min()),0,1)*(.17-h[:,1].min()))[:,None]*Y;D['dos']=0.;F['a_cede']=D
    # victoria: se endereza un poco y hace una reverencia
    n=126;D=quieto(guardia(3),n);t=np.arange(n)/30;k=ss(t/.8)*(1-ss((t-2.9)/.7));x=D['_'];de=max(LA,key=lambda l:x['P'][l][0,2]);x['h']=x['h']+(.09*k+.008*np.sin(t*2.4)*k)[:,None]*Y
    for l in LA:o=k[:,None]*np.array([-.04*(1 if l=='Left' else -1),0,-.2*(1 if l==de else -1)]);x['P'][l]=x['P'][l]+o;x['ps'][l]=x['ps'][l]+o
    F['a_venia']=cabeza(ar(K.tronco(D,34*k,10*k),'reverencia',k=k,firme=.4),14*k)
    return{n:K.empaca(D) for n,D in F.items()}
def golpes(ref,base,idle,Q,cuat,carpeta):
    T=taller(ref,base,idle,Q,cuat);R=T.regresa;G=T.garra;X=T.daga;F={}
    C=lambda n:bvh(carpeta+'CMU_Mocap/'+n+'.bvh')
    A=lambda n:bvh(carpeta+'ACCAD_CC-BY-3.0/Male2_'+n+'.bvh')
    def P(c,L,t,a=.5,d=.55,**k): # el golpe cae donde la pierna llega mas lejos
        f=c['fps'];H=(c['Right']['H']+c['Left']['H'])/2;x=np.linalg.norm((c[L]['A']-H)*[1,0,1],axis=1);u=int((t-.15)*f);i=(u+int(np.argmax(x[u:int((t+.3)*f)])))/f
        return T.patea(c,L,max(0,i-a),i,min(i+d,len(c[L]['A'])/f-.03),dos=0.,**k)
    def culata(D,q,g,s=9.): # retroceso: el brazo derecho salta hacia arriba en el disparo y baja solo
        u=np.maximum(0,(np.arange(len(D['_']['h']))*2.-q)/s);a=g*u*np.exp(1-u)
        for b,k in(('Arm',.6),('ForeArm',1.),('Hand',1.5)):D['Right'+b]=eje([1,0,0],-a*k)@D['Right'+b]
        return D
    def vuelta(D,*p):return T.gira(D,eje([0,1,0],curva(len(D['_']['h']),*p)))
    # hoja
    F['a_estocada']=R(X(C('144_18'),6.2,6.9,7.7,corte=((0,.04,1),.12),zurda=.7))
    # patadas
    F['a_patada']=P(A('G1_SidekickLeadingLeft'),'Left',1.03)
    F['a_hacha']=P(A('G6_AxeKick'),'Right',1.6,.6,.7)
    F['a_patada2']=T.rasa(P(A('G9_RoundhouseRight'),'Right',.35),'Right',.15)
    F['a_medialuna']=R(T.rasa(P(A('G12_CrescentLeft'),'Left',1.07,vuelve=None),'Left',.3),.4)
    # aire
    F['a_pateaaire']=T.baja(T.recoge(P(A('G16_DoubleKick'),'Right',.95),'Left'),12)
    F['a_hachaaire']=T.baja(T.recoge(P(A('G6_AxeKick'),'Right',1.6),'Left'),12)
    # agarre y especiales
    al=((0,.03,1),.14)
    F['a_sujeta']=G(espejo(A('E6_HookRight')),.55,1.05,1.7,mano='Left',manos=('Left',))
    D=X(espejo(C('80_03')),.5,1.1,2.2,corte=al,vuelta=.5);F['a_quemarropa']=R(culata(D,D['imp']+1,38),.45)
    F['a_frasco']=R(G(espejo(C('124_12')),.7,1.42,2.3,mano='Left',manos=('Left',),vuelta=.5))
    duelo=lambda:X(espejo(C('79_96')),1.15,1.75,2.7,corte=al,vuelta=.5)
    D=duelo();q=D['imp'];F['a_esfuma']=vuelta(D,(q-60,0),(q+20,540));F['a_aparece']=vuelta(R(duelo(),.3),(0,-360),(q+30,0))
    for n,D in F.items():print(n,len(D['_']['h']),'golpe en el cuadro %.1f'%D['imp'])
    return{n:T.empaca(D) for n,D in F.items()}
