# Ataques de Vornak (garras, cuernos y pezuñas) a partir de capturas reales: CMU (libre), ACCAD (CC-BY 3.0) y karate Kyokushin (CC0).
# animaciones.py llama a crea() y guarda los clips en js/movimientos3d.js.
import numpy as np
from captura import bvh,karate,orto
from armas import taller,eje,curva
from cuerpo import Cuerpo,abre,quieto,eje as gira
def crea(ref,base,idle,Q,cuat,carpeta,desplome):
    return{**golpes(ref,base,idle,Q,cuat,carpeta),**cuerpo(ref,base,idle,Q,cuat,carpeta,desplome)}
def cuerpo(ref,base,idle,Q,cuat,carpeta,desplome): # correr, agacharse, cubrirse y desplomarse
    K=Cuerpo(ref,base,Q,cuat);C=lambda n:bvh(carpeta+'CMU_Mocap/'+n+'.bvh');F={}
    def brazos(D,der,izq,garra,**q): # (brazo, antebrazo) por lado; la garra sigue al antebrazo, algo cerrada
        for l,(U,A) in(('Right',der),('Left',izq)):K.brazo(D,l,U,A,(0,.3,1),**q);D[l+'Hand']=orto(gira([1,0,0],garra)@D[l+'ForeArm'])
        D['dos']=0.;return D
    F['v_carrera']=brazos(K.tronco(K.zanca(K.bucle(C('75_04'),.5,1.6,.5,.95,mira='avance',avanza=True,funde=.1),0,.1),30),((.85,-.45,.1),(-.05,.25,.95)),((.8,-.4,.45),(-.1,.45,.9)),25,firme=.35)
    # a cuatro patas, respirando
    n=80;D=quieto(dict(K.bucle(C('54_02'),14.6,16.2,.4,1.2,giro=-35),dos=0.),n,3);t=np.arange(n)/(n-1)*2*np.pi;D['_']['h']=D['_']['h']-.018*(1-np.cos(t))[:,None]*[0,1,0]
    F['v_agazapa']=K.tronco(D,-2.5*np.sin(t),1.5*np.sin(t+1))
    # se cubre con un brazo en alto y el otro cruzado: recibe el golpe y vuelve a su sitio
    n=18;D=quieto(abre(idle,Q),n);t=np.arange(n)/(n-1);p=np.exp(-t*3.2)*np.sin(np.minimum(t*9,1.571));K.tronco(D,-8-p*9,14*(1+.35*p));D['_']['h']=D['_']['h']-(.1+.06*p)[:,None]*[0,1,0]-(.05+.08*p)[:,None]*[0,0,1]
    brazos(D,((.5,.35,.8),(-.6,.5,.3)),((.55,-.5,.75),(-.5,.2,.8)),10,firme=.75,lag=1.2)
    for b,u in(('Neck',.5),('Head',1.)):D[b]=gira([1,0,0],6*p*u)@D[b]
    F['v_tapa']=D
    D=K.ancla(abre(desplome,Q));h=D['_']['h'][:,1].copy();D['_']['h']=D['_']['h']+(np.clip((h[0]-h)/(h[0]-h.min()),0,1)*(.17-h.min()))[:,None]*[0,1,0];D['dos']=0.;F['v_cede']=D
    return{n:K.empaca(D) for n,D in F.items()}
def golpes(ref,base,idle,Q,cuat,carpeta):
    T=taller(ref,base,idle,Q,cuat);R=T.regresa;G=T.garra;F={}
    C=lambda n:bvh(carpeta+'CMU_Mocap/'+n+'.bvh')
    K=lambda n:karate(carpeta+'Karate_Kyokushin_CC0/'+n+'.c3d')
    def lev(D,k=.85): # recoge las patas en el salto
        n=len(D['_']['h']);i=D['imp'];w=curva(n,(i-30,0),(i-16,1),(i+12,1),(i+40,.2),(n*2,0));D=T.pierna(D,'Left',[.1,-.45,.12],w*k,.8);return T.pierna(D,'Right',[-.1,-.68,-.4],w*k,1.2)
    # garras de pie y agachado
    F['v_oso']=R(G(C('54_02'),8.6,9.05,9.55))
    F['v_oso2']=R(G(C('28_11'),33.85,34.28,34.8))
    F['v_gorila']=R(G(C('80_49'),4.2,4.88,5.6,encorva=14))
    F['v_alza']=R(G(C('63_01'),2.4,2.93,3.6,mano='dos'))
    F['v_rasa']=R(G(C('28_11'),33.7,34.28,34.9,encorva=15))
    # patadas y cabezazo
    F['v_patada']=T.patea(K('B0371_S3_T2'),'Right',3.77,4.17,4.7,dos=0.)
    F['v_patada2']=T.patea(K('B0371_S3_T2'),'Right',5.57,5.97,6.5,dos=0.)
    D=R(G(bvh(carpeta+'ACCAD_CC-BY-3.0/Male2_E14_BodyCrossRight.bvh'),.5,.97,1.6,manos=()));n=len(D['_']['h']);i=D['imp'];k=curva(n,(0,0),(i-26,-22),(i-14,-20),(i,48),(i+10,50),(n*2,0)) # toma aire y embiste con el cuello
    for b,u in(('Spine',.35),('Spine1',.7),('Spine2',1.),('Neck',1.),('Head',1.))+tuple((l+b,1.) for l in('Right','Left') for b in('Shoulder','Arm','ForeArm','Hand')):D[b]=eje([1,0,0],k*u)@D[b]
    F['v_cuernos']=D
    # aire
    F['v_osoaire']=T.baja(T.recoge(T.recoge(G(C('54_02'),8.6,9.05,9.55),'Left',.75,.42),'Right',.6,.54),22)
    F['v_gorilaaire']=T.baja(T.recoge(G(C('80_49'),4.3,4.88,5.5,encorva=14),'Left',.85),28)
    # agarre y especiales
    F['v_sujeta']=G(C('32_14'),11.5,12.1,12.9,mano='dos',encorva=14)
    F['v_atrapa']=R(G(C('32_14'),11.2,12.0,13.0,mano='dos',encorva=16))
    F['v_aplasta']=R(G(C('120_02'),5.1,6.25,7.3,mano='dos',vuelta=.5),.4)
    F['v_aplasta2']=R(G(C('120_02'),4.9,6.25,7.4,mano='dos',vuelta=.5),.4)
    F['v_mazo']=lev(R(G(C('120_02'),4.95,6.25,7.3,mano='dos')))
    F['v_cuatro']=R(G(C('82_06'),2.0,3.5,5.2,mano='dos',vuelta=.6),.6)
    for n,D in F.items():print(n,len(D['_']['h']),'golpe en el cuadro %.1f'%D['imp'])
    return{n:T.empaca(D) for n,D in F.items()}
