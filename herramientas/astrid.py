# Ataques de Astrid (pistola con hoja y patadas) a partir de capturas reales: CMU (libre) y ACCAD (CC-BY 3.0).
# animaciones.py llama a crea() y guarda los clips en js/movimientos3d.js.
import numpy as np
from captura import bvh,espejo
from armas import taller,eje,curva
def crea(ref,base,idle,Q,cuat,carpeta):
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
