# Ataques de Kaelor (espada grande a dos manos) a partir de capturas reales: ACCAD (CC-BY 3.0), CMU (libre) y karate Kyokushin (CC0).
# animaciones.py llama a crea() y guarda los clips en js/movimientos3d.js.
import numpy as np
import captura
from captura import bvh,karate
from armas import taller,eje,curva
from cuerpo import Cuerpo,abre,quieto,alreves
# Cómo lleva la espada: brazo, antebrazo y hoja de la mano derecha; x hacia fuera, y arriba, z hacia el rival
ESPADA={'arrastra':((.5,-.85,-.35),(.15,-.9,-.35),(.3,-.62,-.72)), # detrás, con la punta en el suelo
        'hombro':((.35,-.85,.25),(-.05,.55,.8),(.22,.35,-.9)),     # apoyada en el hombro
        'cola':((.45,-.85,-.3),(-.25,-.75,-.1),(.35,-.35,-.88)),   # baja y atrás, a dos manos
        'cuelga':((.6,.45,.55),(-.6,.35,.6),(-.45,-.85,.25))}      # la hoja colgando delante
def crea(ref,base,idle,Q,cuat,carpeta,crudos):
    return{**golpes(ref,base,idle,Q,cuat,carpeta),**cuerpo(ref,base,idle,Q,cuat,carpeta,crudos)}
def cuerpo(ref,base,idle,Q,cuat,carpeta,crudos): # guardia, caminar, cubrirse, caer... crudos = clips de biblioteca por retocar
    K=Cuerpo(ref,base,Q,cuat);I=abre(idle,Q);F={};X={n:abre(c,Q) for n,c in crudos.items()}
    def arma(D,g,dos=1.,**q):
        K.brazo(D,'Right',*ESPADA[g],**q);D['dos']=dos
        return K.brazo(D,'Left',*(((.35,-.75,.5),(-.55,.1,.8),(0,.5,.8)) if dos else ((.35,-.55,.75),(-.05,.25,.95),(0,.9,.4))),**q)
    # guardia: arrastra la espada con una mano y adelanta la otra
    n=80;D=quieto(I,n,3);t=np.arange(n)/(n-1)*2*np.pi;D['_']['h']=D['_']['h']-.014*(1-np.cos(t))[:,None]*[0,1,0]
    F['k_guardia']=arma(K.tronco(K.zanca(K.tronco(D,-1.6*np.sin(t),.96*np.sin(t+1)),.16,.12,.04),14,-14),'arrastra',0.,firme=.25)
    F['k_paso']=arma(K.recta(alreves(X['k_paso'])),'hombro');F['k_pasob']=arma(K.recta(X['k_paso']),'hombro')
    F['k_huye']=captura.guardia(K.suelo(K.ancla(K.toma(bvh(carpeta+'CMU_Mocap/76_11.bvh'),.5,3.,'retroceso',fps=120)),1.),{b:I[b][3] for b in Q},0.);F['k_huye']['dos']=1.
    F['k_brinco']=arma(X['k_brinco'],'cola',firme=.2)
    # se cubre con la hoja colgando: recibe el golpe y vuelve a su sitio
    n=18;D=quieto(I,n,3);t=np.arange(n)/(n-1);p=np.exp(-t*3.2)*np.sin(np.minimum(t*9,1.571));K.tronco(D,4-p*9,10*(1+.35*p));D['_']['h']=D['_']['h']-(.08+.05*p)[:,None]*[0,1,0]-(.03+.07*p)[:,None]*[0,0,1]
    F['k_cuelga']=arma(D,'cuelga',firme=.75,lag=1.2)
    for n in('k_vuela','k_cede'):F[n]=K.ancla(X[n])
    return{n:K.empaca(D) for n,D in F.items()}
def golpes(ref,base,idle,Q,cuat,carpeta):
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
