# Movimientos de Isolde (campana y cadena) a partir de capturas reales de CMU (libres): leña, golf, swing, lanzamientos de softball, barrer, recoger...
# No da patadas: todo lo hace con la campana, que se mueve en js/campana.js. animaciones.py llama a crea() y guarda los clips en js/movimientos3d.js.
import numpy as np
from captura import bvh,orto
from armas import taller,curva
from cuerpo import Cuerpo,abre,quieto,alreves,eje as gira,ss,_todo
def crea(ref,base,Q,cuat,carpeta,golpe,desplome):
    K=Cuerpo(ref,base,Q,cuat);C=lambda n:bvh(carpeta+'CMU_Mocap/'+n+'.bvh');F={};Y=np.array([0,1,0]);Z=np.array([0,0,1])
    DER=((.42,-.62,.55),(-.12,.42,.9));IZQ=((.32,-.93,.12),(-.62,-.02,.78)) # la derecha sostiene la campana en alto; la izquierda guarda la cadena
    def brazos(D,der=DER,izq=IZQ,mano=0,**q):
        q={'firme':.45,**q}
        for l,(U,A) in(('Right',der),('Left',izq)):
            if U is not None:K.brazo(D,l,U,A,(0,.3,1),**q);D[l+'Hand']=orto(gira([1,0,0],mano)@D[l+'ForeArm'])
        D['dos']=0.;return D
    # guardia: erguida, casi inmóvil, como en un funeral
    D=K.bucle(C('111_28'),.3,3.1,1.5,2.7,giro=-32,funde=.4);F['i_idle']=brazos(K.zanca(D,.07,.02,.01));idle=K.empaca(F['i_idle'])
    # camina con paso severo; hacia atrás, el paso lento de un cortejo
    F['i_anda']=brazos(K.bucle(C('104_29'),.35,3.4,.7,1.4,mira='avance',avanza=True,minimo=1.),firme=.7)
    D=K.bucle(C('104_35'),1.7,8.,.8,1.7,mira='avance',avanza=True,minimo=.8);a=D['a'];D=alreves(D);D['a']=-a;F['i_atras']=brazos(D,firme=.7)
    # corre echada hacia delante, con la campana a rastras
    D=K.tronco(K.bucle(C('104_37'),.1,1.2,.4,.85,mira='avance',avanza=True,funde=.1),24);F['i_corre']=brazos(D,((.35,-.45,-.85),(.1,-.5,-.85)),((.45,-.6,.6),(-.5,.45,.75)),firme=.5)
    # se arrodilla
    n=60;t=np.arange(n)/(n-1)*2*np.pi;D=quieto(dict(K.toma(C('111_08'),.55,.75,'cadera',giro=-20),dos=0.),n);K.ancla(D);D['_']['h']=D['_']['h']-.008*(1-np.cos(t))[:,None]*Y;F['i_rodilla']=brazos(D,((.4,-.35,.8),(-.1,.55,.8)),((.35,-.85,.35),(-.5,.0,.85)))
    # salto con los dos pies
    F['i_salta']=brazos(K.ancla(K.suelo(K.toma(C('118_05'),1.2,3.1,'cadera',giro=-15,a=.3,b=1.),0.)),((.6,.1,.75),(-.05,.8,.6)),((.75,-.45,.4),(-.2,.3,.9)))
    # se cubre con la cadena tensa entre las dos manos
    n=18;t=np.arange(n)/(n-1);p=np.exp(-t*3.2)*np.sin(np.minimum(t*9,1.571));P=((.62,.12,.75),(-.05,.5,.86)),((.62,-.3,.7),(-.02,.3,.95))
    for q,b,g in(('i_tapa','i_idle',-4),('i_tapab','i_rodilla',2)):
        D=quieto(abre(K.empaca(F[b]),Q),n);K.tronco(D,g-p*8);D['_']['h']=D['_']['h']-(.03+.04*p)[:,None]*Y-(.03+.06*p)[:,None]*Z;F[q]=brazos(D,*P,firme=.8,lag=1.2)
    # golpes recibidos: el cuerpo se dobla y la cabeza se va, pero no suelta la cadena
    for q,gv,tw in(('i_sufre',-26,22),('i_dobla',44,-10)):
        n=34;D=quieto(abre(idle,Q),n);t=np.arange(n)*2.;p=ss(t/9)*(1-ss((t-20)/44));K.tronco(D,gv*p,tw*p);D['_']['h']=D['_']['h']-(.05 if gv<0 else .12)*p[:,None]*Y-.09*p[:,None]*Z
        for b,u in(('Neck',.5),('Head',1.)):D[b]=gira([1,0,0],gv*.5*np.roll(p,2)*u)@D[b]
        F[q]=brazos(D,((.7,-.5,.35),(.1,.1,.95)),((.6,-.75,.1),(-.3,.1,.9)),k=p*.8,lag=4)
    D=K.ancla(abre(desplome,Q));D['dos']=0.;F['i_cede']=D
    # reverencia de despedida
    D=K.ancla(K.toma(C('113_02'),.45,3.3,'cadera',giro=-20,a=.4,b=.7,cabeza=.8));n=len(D['_']['h']);F['i_despide']=brazos(D,((.75,-.6,.2),(.2,.35,.9)),(None,None),k=.9)
    # ---- ataques ----
    T=taller(ref,base,idle,Q,cuat);R=T.regresa;G=T.garra;A={}
    A['i_toca']=R(G(C('124_09'),11.4,11.76,12.3))                                # revés corto
    A['i_pendulo']=R(G(C('124_12'),.95,1.32,1.9))                                # campana al frente, por abajo
    A['i_lena']=R(K.zanca(G(C('79_01'),2.36,2.88,3.5,mano='dos',encorva=-14),.13,.1)) # como quien parte leña, con las piernas abiertas y flexionadas
    A['i_vuelo']=R(G(C('64_01'),2.1,2.72,3.4,mano='dos',v=(0,0,1),giro=70))      # de abajo hacia arriba, como un palo de golf
    A['i_empuja']=R(G(C('79_30'),4.86,5.25,5.8,mano='dos'))                      # la lanza con las dos manos
    A['i_friega']=R(G(C('14_13'),10.98,11.4,11.9,mano='dos',v=(0,0,1),encorva=14)) # a ras del suelo
    A['i_recoge']=R(G(C('02_06'),1.35,1.86,2.7,encorva=0))                       # desde el suelo hasta el cielo
    A['i_dobla2']=T.baja(T.recoge(T.recoge(G(C('80_71'),5.6,6.1,6.6,mano='dos'),'Left',.8,.42),'Right',.65,.54),12)
    A['i_tambor']=T.baja(T.recoge(T.recoge(G(C('79_18'),3.4,3.77,4.2),'Left',.7,.44),'Right',.55,.56),16)
    A['i_molino']=R(G(C('124_13'),1.5,2.3,3.2),.45)                              # molino de softball: el lanzamiento
    A['i_pitcher']=R(G(C('124_01'),2.55,3.7,4.6),.5)                             # con la pierna en alto
    A['i_tanido']=R(G(C('02_06'),4.7,5.95,6.9,mira=.2,vuelta=.5),.4)             # la alza y la estrella contra el suelo
    A['i_invoca']=R(G(C('120_04'),2.6,3.3,4.4,vuelta=.5),.5)
    # en el aire: sale con las piernas estiradas, las recoge en lo más alto y las baja para caer. Cada pierna = tobillo respecto a la cadera
    def vuelo(izq,der,tronco,brD,brI,pie=(.7,.7)):
        n=40;u=np.arange(n)/(n-1);D=quieto(abre(idle,Q),n);D['dos']=0.;D['imp']=0;k=ss(u/.42)*(1-.8*ss((u-.58)/.42));s=(1-ss(u/.35))[:,None];K.mueve(D,-D['_']['h'][:1]*[1,0,1])
        for l,q,g,m in(('Left',izq,pie[0],1),('Right',der,pie[1],-1)):
            T.pierna(D,l,(.1*m,-.86,.06),np.ones(n),.55);T.pierna(D,l,(.1*m,-.84,-.2-.08*m),s[:,0],.9);T.pierna(D,l,q,k,g)
        K.tronco(D,tronco*(.35+.65*k));return brazos(D,brD,brI,firme=.35)
    F['i_aire']=vuelo((.1,-.42,.2),(-.1,-.68,-.42),12,((.7,.25,-.6),(.1,.75,-.5)),((.55,-.5,.7),(-.2,-.1,1)),(.35,1.15))    # rodilla al frente, la otra pierna atrás
    # giro de lanzador de martillo: los pies de la captura, los brazos estirados
    D=K.ancla(K.toma(C('78_14'),.1,1.3,(0,0,1),a=.1,b=.11));brazos(D,((.25,-.1,1),(-.22,-.05,1)),((.25,-.15,1),(-.22,-.05,1)),firme=0,lag=1)
    n=len(D['_']['h']);y=np.degrees(np.unwrap(np.arctan2(D['Hips'][:,0,2],D['Hips'][:,2,2])));K.gira(D,gira([0,1,0],-y-360*np.arange(n)/n));D=_todo(D,lambda v:np.concatenate([v,v,v[:4]]));D['dos']=0.;D['imp']=0;A['i_martillo']=R(D,.86)
    for n,D in{**F,**A}.items():
        h=D['_']['h'];print(n,len(h),'golpe %.1f'%D.get('imp',0),'cadera %.2f-%.2f'%(h[:,1].min(),h[:,1].max()),'avance %.2f'%D.get('a',0))
    return{**{n:K.empaca(D) for n,D in F.items()},**{n:T.empaca(D) for n,D in A.items()}}
