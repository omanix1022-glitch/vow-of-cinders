# Ataques de The Vow (gigante de brasas, a puño y patada) a partir de capturas reales: CMU (libre) y ACCAD (CC-BY 3.0).
# animaciones.py llama a crea() y guarda los clips en js/movimientos3d.js.
import numpy as np
from captura import bvh,sv
from armas import taller
def crea(ref,base,idle,Q,cuat,carpeta):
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
