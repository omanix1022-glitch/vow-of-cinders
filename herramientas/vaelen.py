# Ataques de Vaelen (magia con las manos y alguna patada) a partir de capturas reales: CMU (libre) y ACCAD (CC-BY 3.0).
# animaciones.py llama a crea() y guarda los clips en js/movimientos3d.js.
from captura import bvh
from armas import taller
def crea(ref,base,idle,Q,cuat,carpeta):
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
