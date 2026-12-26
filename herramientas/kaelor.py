# Ataques de Kaelor (espada grande a dos manos) a partir de capturas reales: ACCAD (CC-BY 3.0), CMU (libre) y karate Kyokushin (CC0).
# animaciones.py llama a crea() y guarda los clips en js/movimientos3d.js.
from captura import bvh,karate
from armas import taller,eje,curva
def crea(ref,base,idle,Q,cuat,carpeta):
    T=taller(ref,base,idle,Q,cuat);R=T.regresa;F={}
    A=lambda n:bvh(carpeta+'ACCAD_CC-BY-3.0/Male2_'+n+'.bvh')
    C=lambda n:bvh(carpeta+'CMU_Mocap/'+n+'.bvh')
    K=lambda n:karate(carpeta+'Karate_Kyokushin_CC0/'+n+'.c3d')
    # de pie y agachado
    F['k_guante']=R(T.puno(A('E1_JabLeft'),.8,1.10,1.5))
    F['k_punza']=R(T.dosm(A('E14_BodyCrossRight'),.55,.97,1.5,corte=((0,.05,1),.15)))
    F['k_golf']=R(T.dosm(C('63_01'),2.4,2.9,3.6,sube=-.1))
    # patadas, con la espada en guardia
    F['k_baja']=T.patea(K('B0394_S3_T2'),'Right',2.98,3.38,3.95)
    F['k_gira']=T.patea(A('G4_SpinningBackKick'),'Left',.6,1.13,1.8)
    F['k_raspa']=T.patea(K('B0392_S3_T2'),'Right',3.67,4.07,4.6)
    F['k_rueda']=R(T.rasa(T.patea(A('G19_ReverseSpinCrescentLeft'),'Left',.75,1.33,2.1,esp=True,vuelve=None),'Left',.45),.4)
    # aire
    F['k_corta']=T.baja(T.recoge(R(T.dosm(C('02_07'),13.0,13.37,13.9)),'Left'),24)
    F['k_picada']=T.baja(T.recoge(T.recoge(T.dosm(A('E14_BodyCrossRight'),.5,.97,1.5,corte=((0,-.8,.6),.22)),'Left',.6),'Right',.6,.55),14)
    # agarre y especiales
    F['k_empuja']=T.patea(A('G17_PushKickLeft'),'Left',1.9,2.47,3.0,esp=True)
    F['k_lanza']=R(T.dosm(C('63_01'),2.2,2.86,3.7,sube=-.2))
    D=T.dosm(C('63_01'),2.4,2.9,3.7,sube=-.1);n=len(D['_']['h']);i=D['imp'] # colmillo: sube dando una vuelta con las rodillas recogidas
    D=T.pierna(D,'Left',[.1,-.42,.2],curva(n,(i-6,0),(i+6,.9),(i+44,.6),(n*2,.1)));D=T.pierna(D,'Right',[-.09,-.82,-.1],curva(n,(i-4,0),(i+6,.9),(i+44,.7),(n*2,.1)),1.1)
    F['k_colmillo']=T.gira(D,eje([0,1,0],curva(n,(i-4,0),(i+42,360),(n*2,360))))
    D=T.dosm(A('E14_BodyCrossRight'),.35,.97,1.7,corte=((0,-.75,.65),.3));n=len(D['_']['h']);i=D['imp'];k=curva(n,(i-44,0),(i-26,1),(i-12,1),(i,0)) # paso: salta y clava
    D=T.pierna(D,'Left',[.1,-.45,.3],k*.9,.6);D=T.pierna(D,'Right',[-.1,-.65,-.35],k*.9,1.1)
    F['k_clava']=R(T.alza(D,curva(n,(i-46,0),(i-26,.6),(i-8,0),(n*2,0))),.45)
    for n,D in F.items():print(n,len(D['_']['h']),'golpe en el cuadro %.1f'%D['imp'])
    return{n:T.empaca(D) for n,D in F.items()}
