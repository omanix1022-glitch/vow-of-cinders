# Movimientos de Maia: una katana en cada mano. La guardia es ancha y muy baja, de costado, con el pecho hacia la cámara:
# una hoja sobre la cabeza y la otra abajo, las dos apuntando al rival, como unas fauces abiertas. Todos los golpes salen de ella y vuelven a ella.
# La carrera, el despegue y las dos patadas de pie son capturas de CMU (libres). animaciones.py llama a crea() y guarda los clips en js/movimientos3d.js.
# Los clips hechos aquí a mano van a un cuadro guardado por cuadro de juego, así que en movimientos.js el tiempo del clip es el doble del del juego.
import numpy as np
from captura import bvh,un,orto
from armas import taller
from cuerpo import Cuerpo,abre,quieto,eje as gira,ss
# Brazo (respecto al pecho), antebrazo y hoja (respecto al rival): x hacia fuera, y arriba, z hacia el rival
GR=((.6,.75,.1),(-.2,.75,.6),(-.05,-.38,.92));GL=((.4,-.85,.35),(.05,-.55,.85),(-.05,.38,.92)) # la guardia, derecha e izquierda
GRA=((.75,.05,-.15),(-.1,.6,.75),(-.05,-.2,1));GLA=((.45,-.75,.4),(.05,-.2,.95),(-.05,.22,.95)) # lo mismo agachada, con la derecha junto a la oreja
ALTO=((.5,.8,.2),(-.1,1,-.15),(.05,.55,-.85));TAJO=((.1,-.25,.95),(-.15,-.1,1),(-.05,-.1,1));FIN=((-.1,-.6,.75),(-.45,-.65,.6),(-.55,-.65,.5))
PUNTA=((.05,-.05,1),(-.05,.02,1),(0,.02,1));LADO=((.95,-.05,.2),(.9,.05,.35),(.85,.1,.45));CRUZA=((-.25,-.3,.9),(-.85,-.1,.5),(-.9,.05,.4))
BAJO=((.6,-.7,-.4),(.3,-.8,-.45),(.35,-.55,-.75));RAS=((.2,-.7,.7),(-.1,-.7,.7),(-.05,-.35,.95));CIELO=((.25,.75,.6),(.05,.95,.3),(.1,.95,.3))
CRUZ=((.15,-.4,.9),(-.5,.45,.75),(-.6,.8,.15));ABRE=((.95,.1,.1),(.9,.3,.1),(.75,.6,.1));ALA=((.75,-.45,-.45),(.6,-.4,-.7),(.5,-.15,-.85))
VAINA_D=((-.15,-.75,.6),(-.85,-.35,-.1),(-.35,.1,-.95));VAINA_I=((.45,-.85,-.2),(-.1,-.6,.6),(.15,.05,-1)) # las dos en la cadera izquierda, listas para desenvainar
DETRAS=((.8,-.55,.1),(.75,-.65,-.1),(.6,-.5,-.65));PLIEGA=((.85,.1,.2),(.8,.1,.4),(.8,.2,.5));SUELO=((.45,-.4,.7),(.1,-.45,.9),(.12,-.98,.1)) # al correr, en la voltereta y clavadas en el suelo
RECOGE=((.6,-.3,-.7),(.05,-.1,1),(0,0,1));REMATE=((.5,.85,.4),(.2,.95,.15),(.25,.85,-.45));PIN=((.25,-.05,1),(-.02,.02,1),(0,.02,1)) # codo atrás antes de la estocada, el final del tajo al cielo y las dos puntas por delante
def crea(ref,base,Q,cuat,carpeta,desplome):
    K=Cuerpo(ref,base,Q,cuat);C=lambda n:bvh(carpeta+'CMU_Mocap/'+n+'.bvh');F={};A={};Y=np.array([0,1.,0]);Zz=np.array([0,0,1.])
    def pista(n,p): # de pose en pose: p = [(cuadro, pose), ...]; cuadro y medio antes, para que la hoja ya esté delante cuando el golpe toca
        t=[q[0]-1.5*(0<q[0]<n-1) for q in p];out=[]
        for j in range(3):
            w=np.array([un(np.array(q[1][j],float)) for q in p]);r=np.zeros((n,3))
            for i in range(n):
                a=max(0,np.searchsorted(t,i,'right')-1);b=min(a+1,len(t)-1);u=0. if a==b else ss((i-t[a])/(t[b]-t[a]));r[i]=w[a]*(1-u)+w[b]*u
            out.append(un(r))
        return out
    def brazos(D,der,izq,firme=1.,lag=.5,k=1.):
        n=len(D['_']['h']);p=lambda x:x if isinstance(x,list) else [(0,x)]
        for l,q in(('Right',der),('Left',izq)):K.brazo(D,l,*pista(n,p(q)),firme=firme,lag=lag,k=k)
        D['dos']=0.;return D
    v=lambda n,*p:sum((p[i+1][1]-p[i][1])*ss((np.arange(n)-p[i][0])/max(1e-6,p[i+1][0]-p[i][0])) for i in range(len(p)-1))+p[0][1]
    p0=lambda b:ref['P0'][ref['nombres'].index(b)];pie=np.linalg.norm(p0('LeftFoot')-p0('LeftUpLeg'));tob=p0('LeftFoot')[1]
    def planta(D,l,x,z,yaw,alto=0.,punta=0.): # un pie en el suelo, mirando hacia yaw, y la rodilla sobre él
        o=D['_'];n=len(o['h']);R=gira([0,1,0],yaw)[0];s0=p0(l+'ToeBase')-p0(l+'Foot');G=R@gira([1,0,0],punta)[0];D[l+'Foot']=np.repeat(G[None],n,0);D[l+'ToeBase']=np.repeat(R[None],n,0)
        o['P'][l]=np.repeat(np.array([[x,tob+alto,z]]),n,0);o['ps'][l]=o['P'][l]+G@s0;o['pol'][l]=np.repeat(un(R@np.array([0,0,1.]))[None],n,0);return D
    def postura(n,yaws,inclina,alto,pies): # cuerpo colocado a mano; yaws = cadera, espalda..., cabeza
        D=quieto(K.toma(C('05_07'),8.3,8.6,'cadera'),n);h=D['_']['h'];h[:]=[0,tob+pie*alto,0]
        for b,a,g in zip(('Hips','Spine','Spine1','Spine2','Neck','Head'),yaws,inclina):D[b]=np.repeat((gira([1,0,0],g)[0]@gira([0,1,0],a)[0])[None],n,0)
        for l,q in zip(('Left','Right'),pies):planta(D,l,*q)
        return D
    PIES=((.06,.42,-10),(-.08,-.42,-92));n=84;t=np.arange(n)/(n-1)*2*np.pi
    D=postura(n,(-46,-48,-50,-52,-26,-4),(10,14,18,20,6,-4),.66,PIES);D['_']['h'][:,1]-=.011*(1-np.cos(t));D['_']['h'][:,2]+=.02;K.tronco(D,1.5*np.sin(t),2.5*np.sin(t+.6))
    m=lambda p,*q:[(0,p),(42,tuple(tuple(np.add(a,b)) for a,b in zip(p,q))),(83,p)] # las hojas suben y bajan un poco al respirar
    F['m_guardia']=brazos(D,m(GR,(0,-.07,.03),(.04,-.05,.07),(0,-.09,.07)),m(GL,(0,.035,.03),(0,-.055,0),(0,-.085,0)));idle=K.empaca(F['m_guardia']);G0=abre(idle,Q)
    T=taller(ref,base,idle,Q,cuat);pos=lambda n:quieto(G0,n)
    D=postura(n,(-44,-50,-54,-58,-26,-4),(12,16,20,22,10,0),.5,((.07,.36,-12),(-.06,-.32,-80,.05,38)));D['_']['h'][:,1]-=.007*(1-np.cos(t));D['_']['h'][:,2]-=.04
    F['m_agacha']=brazos(D,GRA,GLA);AG=abre(K.empaca(F['m_agacha']),Q)
    def cadera(D,a): # la cadera acompaña al golpe
        D['Hips']=gira([0,1,0],a)@D['Hips'];return D
    def zancada(D,w,dz=.16,baja=.04): # el pie de delante entra y el cuerpo con él; el de atrás gira sobre la punta
        x=D['_'];w=np.asarray(w)[:,None];n=len(w);s=np.sin(np.pi*np.clip(w,0,1))*.05
        for q in('P','ps'):x[q]['Left']=x[q]['Left']+w*dz*Zz+s*Y
        x['h']=x['h']+w*(dz*.75*Zz-baja*Y);s0=p0('RightToeBase')-p0('RightFoot');k=w[:,0];R=gira([0,1,0],52*k);D['RightFoot']=R@gira([1,0,0],0)@D['RightFoot'];g=gira(np.array([np.cos(np.radians(-40)),0,-np.sin(np.radians(-40))]),24*k);D['RightFoot']=g@D['RightFoot'];D['RightToeBase']=R@D['RightToeBase']
        x['P']['Right']=x['P']['Right']+w*.05*Y+w*[0,0,.03];x['ps']['Right']=x['P']['Right']+np.einsum('nij,j->ni',D['RightFoot'],s0);x['pol']['Right']=un(np.einsum('nij,nj->ni',R,x['pol']['Right']));return D
    def junta(D,k,ancho=.08): # los pies bajo la cadera, para girar sobre ellos
        x=D['_']
        for l,m in(('Left',1),('Right',-1)):
            o=(x['h']*[1,0,1]+np.array([ancho*m,0,0])-x['P'][l]*[1,0,1])*np.asarray(k)[:,None];x['P'][l]=x['P'][l]+o;x['ps'][l]=x['ps'][l]+o
        return D
    vueltas=lambda D,a:T.gira(D,gira([0,1,0],a))
    # golpe(): gt = cuánto se tuerce y se inclina el cuerpo al pegar. Sale de la guardia y vuelve a ella
    def golpe(n,ti,der,izq,t=60,g=10,atras=-14,dz=.16,baja=.04,base=G0,queda=5):
        guarda=(GR,GL) if base is G0 else (GRA,GLA)
        D=quieto(base,n);a=max(1,ti*.5);K.tronco(D,v(n,(0,0),(a,-g*.4),(ti,g),(ti+queda,g*.8),(n-1,0)),v(n,(0,0),(a,atras),(ti,t),(ti+queda,t*.9),(n-1,0)));cadera(D,v(n,(0,0),(a,atras*.4),(ti,t*.6),(ti+queda,t*.55),(n-1,0)))
        zancada(D,v(n,(a*.6,0),(ti,1),(ti+queda,1),(n-1,0)),dz,baja);D['imp']=ti*2;return brazos(D,[(0,guarda[0])]+der+[(n-1,guarda[0])],[(0,guarda[1])]+izq+[(n-1,guarda[1])])
    def pierna(n,ti,L,pun,base=G0,k=None,pn=1.15,t=40,g=-12): # patada recta con la pierna de atrás; las hojas se abren para el equilibrio
        D=quieto(base,n);k=v(n,(0,0),(ti,1),(ti+3,1),(n-1,0)) if k is None else k;K.tronco(D,g*k,t*k);cadera(D,t*.8*k);D['_']['h']=D['_']['h']+k[:,None]*((.13 if base is G0 else .07)*Y+.12*Zz);T.pierna(D,L,pun,k,pn);D['imp']=ti*2;r,l=(GR,GL) if base is G0 else (GRA,GLA)
        return brazos(D,[(0,r),(ti,ALA),(ti+4,ALA),(n-1,r)],[(0,l),(ti,CRUZA),(ti+4,CRUZA),(n-1,l)])
    def funde(D,k,B=None): # k = 0 el movimiento, 1 la guardia (o B)
        B=B or pos(len(k));x,y=D['_'],B['_'];q=k[:,None]
        for b in Q:D[b]=orto(D[b]*(1-q[:,None])+B[b]*q[:,None])
        x['h']=x['h']*(1-q)+y['h']*q
        for c in('P','ps','pol'):
            for l in('Left','Right'):x[c][l]=x[c][l]*(1-q)+y[c][l]*q
        return D
    def captada(c,t0,fps,n,i,j,der,izq,imp): # una captura entre guardia y guardia: entra hasta el cuadro i y sale desde el j
        D=K.ancla(K.toma(C(c),t0,t0+(n-1)/fps+.02,'cadera',fps=fps*2));q=np.minimum(np.arange(n),len(D['_']['h'])-1);x=D['_'];x['h']=x['h'][q]
        for b in Q:D[b]=D[b][q]
        for c in('P','ps','pol'):
            for l in('Left','Right'):x[c][l]=x[c][l][q]
        t=np.arange(n);D=funde(funde(brazos(D,der,izq,firme=.6),ss((i-t)/i)),ss((t-j)/(n-1-j)));D['imp']=imp*2;return D
    def coreo(n,ti,g,t,c,z,der,izq,dz=.2,baja=.08): # espalda (se inclina g, se tuerce t), cadera c, zancada z y las dos hojas
        D=pos(n);K.tronco(D,v(n,*g),v(n,*t));cadera(D,v(n,*c));zancada(D,v(n,*z),dz,baja);D['imp']=ti*2;return brazos(D,[(0,GR)]+der+[(n-1,GR)],[(0,GL)]+izq+[(n-1,GL)])
    # ---- andar, correr, saltar ----
    def desliza(a,n=30,alza=.05): # pasos de guardia sin cruzar los pies: sale uno y el otro lo sigue; a = lo que avanza por vuelta
        D=pos(n);x=D['_'];u=np.arange(n)/(n-1);w=u*2*np.pi
        for l,i,j in zip(('Left','Right') if a>0 else ('Right','Left'),(.02,.5),(.42,.92)):
            q=np.clip((u-i)/(j-i),0,1);z=a*(ss(q)-u);z=z-(z.max()+z.min())/2;o=z[:,None]*Zz+(np.sin(np.pi*q)*alza)[:,None]*Y;x['P'][l]=x['P'][l]+o;x['ps'][l]=x['ps'][l]+o
        x['h'][:,1]+=.012*np.sin(2*w);x['h'][:,2]+=abs(a)*.06*np.sin(w);D['a']=a;return D
    F['m_anda']=brazos(K.tronco(desliza(.62),4,0),GR,GL);F['m_atras']=brazos(K.tronco(desliza(-.62),2,0),GR,GL)
    F['m_corre']=brazos(K.zanca(K.tronco(K.bucle(C('104_37'),.1,1.2,.4,.85,mira='avance',avanza=True,funde=.1),42),0.,.09),DETRAS,DETRAS,firme=.75) # muy echada adelante, con las dos hojas detrás
    F['m_salta']=brazos(K.ancla(K.suelo(K.toma(C('118_05'),1.2,3.1,'cadera',giro=-25,a=.3,b=1.),0.)),GR,GL)
    def vuelo(n,izq,der,tronco,brD,brI,pn=(1.25,1.25),k=None,yaw=-40,firme=1.):
        u=np.arange(n)/(n-1);D=postura(n,(yaw,yaw,yaw,yaw,yaw*.5,0),(0,)*6,.98,((.09,0,0),(-.09,0,0)));k=ss(u/.3)*(1-.6*ss((u-.7)/.3)) if k is None else k
        for l,q,g,m in(('Left',izq,pn[0],1),('Right',der,pn[1],-1)):T.pierna(D,l,(.08*m,-.84,-.05*m),np.ones(n),.9);T.pierna(D,l,q,k,g)
        K.tronco(D,tronco*(.3+.7*k) if np.isscalar(tronco) else tronco);D['imp']=0;return brazos(D,brD,brI,firme=firme)
    F['m_aire']=T.gira(vuelo(40,(.09,-.34,.3),(-.09,-.34,.26),16,PLIEGA,PLIEGA,(1.2,1.2),yaw=-15,firme=0.),gira([1,0,0],v(40,(4,0),(34,360)))) # voltereta con las rodillas recogidas
    # atrás: resbala agachada, con la hoja de delante arrastrando la punta
    n=26;w=v(n,(0,0),(6,1),(16,1),(25,0));D=pos(n);K.tronco(D,30*w,-10*w);D['_']['h']=D['_']['h']-(.24*w)[:,None]*Y-(.1*w)[:,None]*Zz
    for l,z in(('Left',.26),('Right',-.06)):
        for q in('P','ps'):D['_'][q][l]=D['_'][q][l]+(z*w)[:,None]*Zz
    RASTRA=((.5,-.8,.5),(.25,-.75,.6),(.3,-.42,.85));F['m_huye']=brazos(D,[(0,GR),(7,ALA),(16,ALA),(25,GR)],[(0,GL),(6,RASTRA),(16,RASTRA),(25,GL)])
    # se cubre con las dos hojas de pie, una junto a la otra, como un muro
    n=18;t=np.arange(n)/(n-1);p=np.exp(-t*3.2)*np.sin(np.minimum(t*9,1.571))
    for q,b in(('m_tapa',G0),('m_tapab',AG)):
        D=quieto(b,n);K.tronco(D,-4-p*9,36);cadera(D,18);D['_']['h']=D['_']['h']-(.02+.03*p)[:,None]*Y-(.02+.07*p)[:,None]*Zz;F[q]=brazos(D,((.2,-.4,.9),(-.1,.5,.85),(-.05,.97,.22)),((.35,-.65,.6),(.15,.5,.85),(.1,.97,.2)),firme=.9)
    D=K.ancla(abre(desplome,Q));D['dos']=0.;F['m_cede']=D
    # se levanta pasando por una rodilla, apoyada en las hojas
    RODILLA=((.09,.34,-8),(-.09,-.3,-24,.09,62));n=22;D=postura(n,(-30,-34,-40,-44,-22,-2),(4,8,12,14,4,-2),.40,RODILLA);D['_']['h'][:,1]=tob+pie*v(n,(0,.22),(6,.38),(12,.4),(21,.62));K.tronco(D,v(n,(0,-30),(6,24),(12,20),(21,0)))
    APOYA=((.35,-.55,.75),(.05,-.6,.8),(.1,-.95,.25));F['m_levanta']=funde(brazos(D,[(0,ABRE),(5,APOYA),(12,APOYA),(21,GR)],[(0,ABRE),(5,APOYA),(12,APOYA),(21,GL)]),ss((np.arange(n)-11)/10))
    # gana: cruza un tajo, clava las hojas y se queda de rodillas entre las dos
    n=100;D=funde(pos(n),v(n,(14,0),(34,1)),postura(n,(-30,-34,-38,-42,-20,-2),(6,10,12,14,8,4),.40,RODILLA));K.tronco(D,v(n,(0,0),(30,14),(56,16),(72,0),(99,0))+1.2*np.sin(np.arange(n)*.1),0)
    q=[(9,LADO),(14,CRUZA),(26,((.5,.2,.8),(.1,.5,.8),(.1,-.9,.3))),(34,SUELO),(99,SUELO)];F['m_vence']=brazos(D,[(0,GR)]+q,[(0,GL)]+q)
    # ---- golpes sueltos ----
    A['m_lp']=golpe(17,4,[],[(2,((.3,-.5,.4),(.05,-.1,1),(0,.05,1))),(4,PUNTA),(6,PUNTA)],t=-24,g=6,atras=6,dz=.12,baja=.03,queda=2) # estocada seca con la de abajo
    A['m_hp']=golpe(35,11,[(6,LADO),(9,LADO),(11,((.35,-.1,.95),(-.05,-.05,1),(-.25,0,.95))),(14,CRUZA),(20,CRUZA)],[(6,LADO),(9,LADO),(11,((.35,-.2,.95),(-.05,-.15,1),(-.25,-.1,.95))),(14,((-.15,-.4,.9),(-.8,-.25,.5),(-.9,-.1,.4))),(20,((-.15,-.4,.9),(-.8,-.25,.5),(-.9,-.1,.4)))],t=30,g=18,atras=30,dz=.24,baja=.1) # tijera: las dos de fuera adentro
    # patadas de karate capturadas: de frente y al rostro
    A['m_lk']=captada('144_05',1.24-5/30,30,19,3,8,[(0,GR),(18,GR)],[(0,GL),(5,((.5,-.8,.1),(.3,-.7,.5),(.4,-.5,.7))),(18,GL)],5)
    A['m_hk']=captada('144_05',4.87-10/36,36,33,4,19,[(0,GR),(9,ALA),(18,ALA),(32,GR)],[(0,GL),(9,LADO),(18,LADO),(32,GL)],10)
    A['m_clk']=brazos(pierna(19,5,'Left',(.05,-.36,.82),base=AG,g=4,t=-6,k=v(19,(0,0),(4,1),(8,1),(18,0)),pn=.9),GRA,GLA) # con la de delante, sin mover las hojas
    A['m_clp']=golpe(18,4,[(2,((.7,.1,.1),(.6,0,.7),(.7,0,.6))),(4,((.2,-.4,.9),(-.1,-.35,1),(-.1,-.2,1))),(7,CRUZA)],[],t=40,g=8,atras=-6,dz=.06,baja=0.,base=AG,queda=3) # tajo a las piernas
    A['m_chp']=brazos(golpe(35,7,[],[],t=-40,g=-16,atras=16,dz=.16,baja=-.16,queda=9),[(0,GR),(7,ALA),(17,ALA),(34,GR)],[(0,GL),(3,BAJO),(5,RAS),(7,PUNTA),(10,CIELO),(17,REMATE),(34,GL)]) # una sola hoja hacia el cielo
    # barrido: agachada, una vuelta entera con la pierna estirada
    n=36;D=quieto(AG,n);k=v(n,(2,0),(7,1),(20,1),(n-1,0));K.tronco(D,16*k,0);D['_']['h'][:,1]-=.06*k;junta(D,.55*k);T.pierna(D,'Right',(-.02,-.36,.95),k,.35);D['imp']=18
    A['m_chk']=vueltas(brazos(D,[(0,GRA),(7,ALA),(20,ALA),(35,GRA)],[(0,GLA),(7,ABRE),(20,ABRE),(35,GLA)],firme=0.),v(n,(1,0),(4,110),(9,0),(22,-250),(27,-360)))
    A['m_jl']=vuelo(19,(.05,-.5,-.42),(-.05,-.12,.52),12,ALA,ALA,pn=(1.3,1.),yaw=30,k=v(19,(0,.4),(4,1),(18,.8)));A['m_jl']['imp']=8 # rodillazo
    q=[(0,ALA),(4,ALTO),(8,TAJO),(21,TAJO)];A['m_jh']=T.gira(vuelo(22,(.07,-.36,.32),(-.07,-.36,.28),14,q,q,yaw=-8,firme=0.),gira([1,0,0],v(22,(0,0),(8,340),(12,372),(21,360))));A['m_jh']['imp']=16 # rueda: una vuelta de cabeza con las dos
    # agarre: lo engancha con las guardas cruzadas, encoge los codos y lo atraviesa con las dos
    A['m_toma']=golpe(30,5,[(5,CRUZ),(12,CRUZ)],[(5,CRUZ),(12,CRUZ)],t=40,g=8,dz=.14,baja=.02,queda=8)
    n=47;D=pos(n);K.tronco(D,v(n,(0,8),(8,10),(16,20),(24,-4),(34,-4),(46,0)),v(n,(0,30),(10,30),(16,-26),(20,-26),(24,10),(34,10),(46,0)));zancada(D,v(n,(0,.9),(10,.3),(19,.3),(24,1),(34,1),(46,0)),.26,.08);D['imp']=48
    ALZA1=((.05,.45,.9),(-.05,.5,.9),(-.02,.5,.88));ALZA2=((.05,.25,.95),(-.05,.35,.95),(-.02,.38,.93));q=[(0,CRUZ),(6,CRUZ),(13,RECOGE),(21,RECOGE)];A['m_lanza']=brazos(D,q+[(24,ALZA1),(34,ALZA1),(46,GR)],q+[(24,ALZA2),(34,ALZA2),(46,GL)])
    # ---- especiales ----
    # desenvaine relámpago: se encoge con las dos hojas en la cadera, cruza y se queda clavada con los brazos abiertos
    n=38;D=pos(n);K.tronco(D,v(n,(0,0),(6,26),(11,20),(24,16),(n-1,0)),v(n,(0,0),(6,24),(11,74),(24,70),(n-1,0)));cadera(D,v(n,(0,0),(6,10),(11,46),(24,44),(n-1,0)));zancada(D,v(n,(3,0),(10,1),(24,1),(n-1,0)),.3,.14);D['imp']=22
    A['m_iai']=brazos(D,[(0,GR),(5,VAINA_D),(8,VAINA_D),(10,CRUZA),(11,PUNTA),(13,LADO),(24,((.9,-.1,.05),(.9,.05,.2),(.85,.25,.3))),(n-1,GR)],[(0,GL),(5,VAINA_I),(9,VAINA_I),(11,CRUZA),(13,LADO),(24,ALA),(n-1,GL)])
    # grulla: sube girando con las hojas abiertas y una rodilla recogida
    n=47;D=quieto(AG,n);x=D['_'];x['h'][:,1]=tob+pie*v(n,(0,.5),(6,.98),(46,.9));x['h'][:,2]=0;junta(D,v(n,(0,.3),(5,1)));K.tronco(D,v(n,(0,0),(6,-26),(46,-10)))
    T.pierna(D,'Left',(.08,-.4,.3),v(n,(3,0),(8,1),(30,1),(46,.4)),1.3);T.pierna(D,'Right',(-.05,-.9,-.05),v(n,(3,0),(8,1),(46,1)),1.3);D['imp']=10
    A['m_grulla']=vueltas(brazos(D,[(0,BAJO),(3,RAS),(6,CIELO),(12,ABRE),(30,ABRE),(46,ALA)],[(0,BAJO),(3,RAS),(6,CIELO),(12,ABRE),(30,ABRE),(46,ALA)],firme=0),v(n,(0,50),(5,58),(32,58+720),(46,58+720)))
    ATRAS=((-.3,-.75,.5),(-.6,-.75,-.1),(-.4,-.5,-.75));ARRIBA=((.7,.65,.2),(.5,.8,.1),(.5,.8,-.2)) # colmillo de Raijin: un tajo que sube y suelta el rayo
    A['m_rayo']=coreo(42,15,[(0,0),(10,24),(15,-6),(26,-12),(41,0)],[(0,0),(10,70),(15,-10),(18,-34),(26,-34),(41,0)],[(0,0),(10,26),(15,-8),(26,-14),(41,0)],[(8,0),(15,1),(26,1),(41,0)],[(7,ATRAS),(11,ATRAS),(15,((.1,-.1,1),(0,.1,1),(.05,.1,1))),(19,ARRIBA),(27,ARRIBA)],[(10,GL),(15,ALA),(27,ALA)],.2,.06)
    # tormenta de pétalos: estocada con la izquierda, con la derecha, con la izquierda y con las dos
    CODO=((.6,.05,-.6),(.05,.05,1),(0,0,1))
    A['m_petalos']=coreo(53,10,[(0,0),(10,12),(38,16),(52,0)],[(0,0),(5,20),(10,-34),(16,50),(22,-34),(26,-30),(30,14),(39,14),(52,0)],[(0,0),(5,6),(10,-12),(16,18),(22,-12),(26,-10),(30,10),(39,10),(52,0)],[(3,0),(10,.7),(26,.5),(30,1),(39,1),(52,0)],[(10,CODO),(13,CODO),(16,PUNTA),(19,CODO),(27,CODO),(30,PIN),(39,PIN)],[(6,RECOGE),(10,PUNTA),(14,RECOGE),(19,RECOGE),(22,PUNTA),(25,RECOGE),(28,RECOGE),(30,PIN),(39,PIN)],.26,.1)
    # paso relámpago: cruza las hojas, desaparece (cuadro 14) y reaparece en alto, cayendo con las dos
    n=40;q=[(6,CRUZ),(13,CRUZ),(15,ALTO),(18,TAJO),(21,FIN),(28,FIN)];D=coreo(n,18,[(0,0),(8,18),(13,18),(14,-20),(18,26),(28,24),(39,0)],[(0,0),(8,20),(28,20),(39,0)],[(0,0),(39,0)],[(14,0),(18,1),(28,1),(39,0)],q,q,.2,.14);K.mueve(D,(.5*v(n,(13,0),(14,1),(15,1),(19,0)))[:,None]*Y);A['m_shunpo']=D
    # súper: tres tajos, llama al trueno con las dos hojas en alto y lo baja con ellas
    n=89;LLAMA=((.35,.8,.3),(-.5,.8,.2),(-.75,.65,.1));R1=((.3,.85,.3),(.1,1,.1),(.05,1,-.05));R2=((-.05,.45,.9),(-.55,.75,.35),(-.6,.7,-.35));q=[(37,R1),(45,R2),(50,TAJO),(53,FIN),(68,FIN)]
    D=coreo(n,12,[(0,-6),(8,-6),(12,16),(24,12),(38,-18),(46,-22),(50,28),(66,26),(88,0)],[(0,0),(8,-14),(12,66),(18,16),(23,60),(36,10),(46,10),(50,20),(66,20),(88,0)],[(0,0),(8,-6),(12,40),(18,10),(23,36),(36,6),(66,8),(88,0)],[(7,0),(12,1),(26,1),(34,0)],
        [(5,LLAMA),(8,LLAMA),(10,ALTO),(12,TAJO),(14,FIN),(20,LADO),(22,ALTO),(24,TAJO),(27,FIN)]+q,[(5,LLAMA),(8,LLAMA),(12,LADO),(15,CRUZA),(18,PUNTA),(20,LADO),(24,TAJO),(27,LADO)]+q,.22,.08)
    D['_']['h']=D['_']['h']+v(n,(28,0),(38,.1),(46,.1),(50,-.1),(66,-.1),(88,0))[:,None]*Y;junta(D,.4*v(n,(28,0),(38,1),(46,1),(50,0)));A['m_super']=zancada(D,v(n,(46,0),(50,1),(66,1),(88,0)),.2,.05)
    for n,D in{**F,**A}.items():h=D['_']['h'];print(n,len(h),'golpe %.1f'%D.get('imp',0),'cadera %.2f-%.2f'%(h[:,1].min(),h[:,1].max()),'avance %.2f'%D.get('a',0))
    return{**{n:K.empaca(D) for n,D in F.items()},**{n:T.empaca(D) for n,D in A.items()}}
