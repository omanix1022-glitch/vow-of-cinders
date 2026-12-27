# Movimientos de Maia: una katana en cada mano. La guardia es ancha y baja, de costado, con el pecho hacia la cámara:
# la derecha alta y atrás junto a la cabeza, la izquierda baja cruzada por delante. Todos los golpes salen de ella y vuelven a ella.
# Caminar, correr, agacharse y saltar son capturas de CMU (libres). animaciones.py llama a crea() y guarda los clips en js/movimientos3d.js.
# Los clips hechos aquí a mano van a un cuadro guardado por cuadro de juego, así que en movimientos.js el tiempo del clip es el doble del del juego.
import numpy as np
from captura import bvh,un
from armas import taller
from cuerpo import Cuerpo,abre,quieto,alreves,eje as gira,ss
# Brazo (respecto al pecho), antebrazo y hoja (respecto al rival): x hacia fuera, y arriba, z hacia el rival
GR=((.8,.35,.1),(.12,.95,.1),(-.1,.72,.7));GL=((.35,-.85,.35),(-.6,-.3,.4),(-.35,.25,-.9)) # la guardia, derecha e izquierda
ALTO=((.5,.8,.2),(-.1,1,-.15),(.05,.55,-.85));TAJO=((.1,-.25,.95),(-.15,-.1,1),(-.05,-.1,1));FIN=((-.1,-.6,.75),(-.45,-.65,.6),(-.55,-.65,.5))
PUNTA=((.05,-.05,1),(-.05,.02,1),(0,.02,1));LADO=((.95,-.05,.2),(.9,.05,.35),(.85,.1,.45));CRUZA=((-.25,-.3,.9),(-.85,-.1,.5),(-.9,.05,.4))
BAJO=((.6,-.7,-.4),(.3,-.8,-.45),(.35,-.55,-.75));RAS=((.2,-.7,.7),(-.1,-.7,.7),(-.05,-.35,.95));CIELO=((.25,.75,.6),(.05,.95,.3),(.1,.95,.3))
CRUZ=((.15,-.4,.9),(-.5,.45,.75),(-.6,.8,.15));ABRE=((.95,.1,.1),(.9,.3,.1),(.75,.6,.1));ALA=((.75,-.45,-.45),(.6,-.4,-.7),(.5,-.15,-.85))
VAINA_D=((-.15,-.75,.6),(-.85,-.35,-.1),(-.35,.1,-.95));VAINA_I=((.45,-.85,-.2),(-.1,-.6,.6),(.15,.05,-1)) # las dos en la cadera izquierda, listas para desenvainar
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
    PIES=((.05,.37,-28),(-.05,-.4,-112));n=84;t=np.arange(n)/(n-1)*2*np.pi
    D=postura(n,(-50,-55,-60,-64,-30,-4),(3,4,5,6,3,0),.74,PIES);D['_']['h'][:,1]-=.011*(1-np.cos(t));D['_']['h'][:,2]-=.03;K.tronco(D,1.5*np.sin(t),2.5*np.sin(t+.6))
    res=lambda p,q,a:tuple(tuple(np.array(x)*(1-a)+np.array(y)*a) for x,y in zip(p,q))
    F['m_guardia']=brazos(D,[(0,GR),(42,res(GR,((.8,.25,.1),(.2,.9,.2),(-.1,.62,.8)),.6)),(83,GR)],[(0,GL),(42,res(GL,((.35,-.85,.35),(-.6,-.45,.3),(-.35,.1,-.95)),.6)),(83,GL)]);idle=K.empaca(F['m_guardia']);G0=abre(idle,Q)
    T=taller(ref,base,idle,Q,cuat);pos=lambda n:quieto(G0,n)
    D=postura(n,(-44,-50,-54,-58,-26,-4),(12,16,20,22,10,2),.5,((.07,.34,-20),(-.05,-.3,-80,.05,38)));D['_']['h'][:,1]-=.007*(1-np.cos(t));D['_']['h'][:,2]-=.04
    F['m_agacha']=brazos(D,GR,GL);AG=abre(K.empaca(F['m_agacha']),Q)
    def cadera(D,a): # la cadera acompaña al golpe
        D['Hips']=gira([0,1,0],a)@D['Hips'];return D
    def zancada(D,w,dz=.16,baja=.04): # el pie de delante entra y el cuerpo con él; el de atrás gira sobre la punta
        x=D['_'];w=np.asarray(w)[:,None];n=len(w);s=np.sin(np.pi*np.clip(w,0,1))*.05
        for q in('P','ps'):x[q]['Left']=x[q]['Left']+w*dz*Zz+s*Y
        x['h']=x['h']+w*(dz*.75*Zz-baja*Y);s0=p0('RightToeBase')-p0('RightFoot');k=w[:,0];R=gira([0,1,0],72*k);D['RightFoot']=R@gira([1,0,0],0)@D['RightFoot'];g=gira(np.array([np.cos(np.radians(-40)),0,-np.sin(np.radians(-40))]),24*k);D['RightFoot']=g@D['RightFoot'];D['RightToeBase']=R@D['RightToeBase']
        x['P']['Right']=x['P']['Right']+w*.05*Y+w*[0,0,.03];x['ps']['Right']=x['P']['Right']+np.einsum('nij,j->ni',D['RightFoot'],s0);x['pol']['Right']=un(np.einsum('nij,nj->ni',R,x['pol']['Right']));return D
    def junta(D,k,ancho=.08): # los pies bajo la cadera, para girar sobre ellos
        x=D['_']
        for l,m in(('Left',1),('Right',-1)):
            o=(x['h']*[1,0,1]+np.array([ancho*m,0,0])-x['P'][l]*[1,0,1])*np.asarray(k)[:,None];x['P'][l]=x['P'][l]+o;x['ps'][l]=x['ps'][l]+o
        return D
    vueltas=lambda D,a:T.gira(D,gira([0,1,0],a))
    # golpe(): gt = cuánto se tuerce y se inclina el cuerpo al pegar. Sale de la guardia y vuelve a ella
    def golpe(n,ti,der,izq,t=60,g=10,atras=-14,dz=.16,baja=.04,base=G0,queda=5,guarda=(GR,GL)):
        D=quieto(base,n);a=max(1,ti*.5);K.tronco(D,v(n,(0,0),(a,-g*.4),(ti,g),(ti+queda,g*.8),(n-1,0)),v(n,(0,0),(a,atras),(ti,t),(ti+queda,t*.9),(n-1,0)));cadera(D,v(n,(0,0),(a,atras*.4),(ti,t*.6),(ti+queda,t*.55),(n-1,0)))
        zancada(D,v(n,(a*.6,0),(ti,1),(ti+queda,1),(n-1,0)),dz,baja);D['imp']=ti*2;return brazos(D,[(0,guarda[0])]+der+[(n-1,guarda[0])],[(0,guarda[1])]+izq+[(n-1,guarda[1])])
    def pierna(n,ti,L,pun,base=G0,k=None,pn=1.15,t=40,g=-12): # patada recta con la pierna de atrás; las hojas se abren para el equilibrio
        D=quieto(base,n);k=v(n,(0,0),(ti,1),(ti+3,1),(n-1,0)) if k is None else k;K.tronco(D,g*k,t*k);cadera(D,t*.8*k);D['_']['h']=D['_']['h']+k[:,None]*(.07*Y+.12*Zz);T.pierna(D,L,pun,k,pn);D['imp']=ti*2
        return brazos(D,[(0,GR),(ti,ALA),(ti+4,ALA),(n-1,GR)],[(0,GL),(ti,CRUZA),(ti+4,CRUZA),(n-1,GL)])
    # ---- andar, correr, saltar ----
    F['m_anda']=brazos(K.tronco(K.zanca(K.bucle(C('104_29'),.35,3.4,.7,1.4,mira='avance',avanza=True,minimo=1.),0.,.05),6,-30),GR,GL)
    D=K.bucle(C('104_29'),.35,3.4,.7,1.4,mira='avance',avanza=True,minimo=1.);a=D['a'];D=alreves(D);D['a']=-a;F['m_atras']=brazos(K.tronco(K.zanca(D,0.,.05),4,-30),GR,GL)
    F['m_corre']=brazos(K.tronco(K.bucle(C('104_37'),.1,1.2,.4,.85,mira='avance',avanza=True,funde=.1),30),ALA,ALA,firme=.6) # carrera de shinobi: el cuerpo echado adelante y las hojas detrás
    F['m_salta']=brazos(K.ancla(K.suelo(K.toma(C('118_05'),1.2,3.1,'cadera',giro=-25,a=.3,b=1.),0.)),GR,GL)
    def vuelo(n,izq,der,tronco,brD,brI,pn=(1.25,1.25),k=None,yaw=-40,firme=1.):
        u=np.arange(n)/(n-1);D=postura(n,(yaw,yaw,yaw,yaw,yaw*.5,0),(0,)*6,.98,((.09,0,0),(-.09,0,0)));k=ss(u/.3)*(1-.6*ss((u-.7)/.3)) if k is None else k
        for l,q,g,m in(('Left',izq,pn[0],1),('Right',der,pn[1],-1)):T.pierna(D,l,(.08*m,-.84,-.05*m),np.ones(n),.9);T.pierna(D,l,q,k,g)
        K.tronco(D,tronco*(.3+.7*k) if np.isscalar(tronco) else tronco);D['imp']=0;return brazos(D,brD,brI,firme=firme)
    F['m_aire']=vuelo(40,(.06,-.42,.4),(-.08,-.5,-.5),10,ALA,((.7,.2,-.2),(.5,.5,-.4),(.4,.4,-.8)))
    # atrás: un salto rasante que deja las hojas por delante
    n=26;D=pos(n);w=np.sin(np.pi*np.arange(n)/(n-1));junta(D,.55*w,.12);K.mueve(D,(.11*w)[:,None]*Y);K.tronco(D,12*w,0);F['m_huye']=brazos(D,[(0,GR),(8,CRUZ),(17,CRUZ),(25,GR)],[(0,GL),(8,CRUZ),(17,CRUZ),(25,GL)])
    # se cubre con las dos hojas en cruz
    n=18;t=np.arange(n)/(n-1);p=np.exp(-t*3.2)*np.sin(np.minimum(t*9,1.571))
    for q,b in(('m_tapa',G0),('m_tapab',AG)):
        D=quieto(b,n);K.tronco(D,-2-p*9,40);cadera(D,22);D['_']['h']=D['_']['h']-(.02+.03*p)[:,None]*Y-(.02+.07*p)[:,None]*Zz;F[q]=brazos(D,CRUZ,CRUZ,firme=.9)
    D=K.ancla(abre(desplome,Q));D['dos']=0.;F['m_cede']=D
    # gana: hace girar las hojas, corta el aire, y se queda con una al hombro y la otra señalando
    n=100;D=pos(n);t=np.arange(n);K.tronco(D,v(n,(0,0),(14,8),(26,-4),(99,-4))+1.2*np.sin(t*.1),v(n,(0,0),(14,60),(30,20),(99,20)));D['_']['h']=D['_']['h']+v(n,(16,0),(34,.12),(99,.12))[:,None]*Y;junta(D,v(n,(16,0),(34,.45),(99,.45)))
    HOM=((.45,-.75,.35),(-.1,.55,.8),(.1,.55,-.8));F['m_vence']=brazos(D,[(0,GR),(7,ALTO),(13,TAJO),(16,FIN),(24,((.6,-.5,.5),(.3,-.1,.9),(.5,-.6,.6))),(36,HOM),(99,HOM)],[(0,GL),(10,LADO),(16,CRUZA),(26,((.5,-.6,.5),(.1,-.2,.95),(0,.8,.6))),(38,((.2,-.1,.95),(.05,.05,1),(0,.12,1))),(99,((.2,-.1,.95),(.05,.05,1),(0,.12,1)))])
    # ---- golpes sueltos ----
    A['m_lp']=golpe(17,4,[],[(2,((.3,-.4,.6),(-.7,0,.7),(-.9,.1,-.1))),(4,PUNTA),(7,LADO)],t=22,g=5,atras=-4,dz=.08,baja=.01,queda=3) # la izquierda corta de dentro afuera
    A['m_hp']=golpe(35,11,[(5,ALTO),(8,ALTO),(11,TAJO),(14,FIN),(20,FIN)],[(6,((.4,-.5,.6),(-.5,-.1,.8),(-.8,.1,.4))),(11,((.8,-.4,-.1),(.8,-.2,-.3),(.6,-.1,-.8))),(20,ALA)],t=74,g=20,atras=-16,dz=.2,baja=.08)
    A['m_lk']=pierna(19,5,'Right',(-.02,-.08,.88),k=v(19,(0,0),(3.5,1),(8,1),(18,0)))
    A['m_clk']=pierna(19,5,'Right',(-.02,-.3,.86),base=AG,g=-6,k=v(19,(0,0),(3.5,1),(8,1),(18,0)))
    # patada alta con giro de cadera
    n=33;A['m_hk']=pierna(n,10,'Right',(-.06,.36,.84),k=v(n,(2,0),(8.5,1),(14,1),(n-1,0)),pn=1.25,t=78,g=-30)
    A['m_clp']=golpe(18,4,[],[(2,((.3,-.4,.6),(-.5,0,.8),(-.7,0,.5))),(4,PUNTA),(7,LADO)],t=22,g=3,atras=-4,dz=.06,baja=0.,base=AG,queda=3)
    A['m_chp']=golpe(35,7,[(3,BAJO),(5,RAS),(7,PUNTA),(10,CIELO),(17,((.5,.85,.4),(.2,.95,.15),(.25,.85,-.45)))],[(3,BAJO),(5,RAS),(7,PUNTA),(10,CIELO),(17,((.5,.85,.4),(.2,.95,.15),(.25,.85,-.45)))],t=62,g=-14,dz=.12,baja=-.12,queda=9) # las dos hojas hacia el cielo
    # barrido: agachada, una vuelta entera con las hojas a ras del suelo
    n=36;D=quieto(AG,n);junta(D,v(n,(0,0),(6,.6),(20,.6),(n-1,0)));K.tronco(D,v(n,(0,0),(6,12),(18,12),(n-1,0)));D=brazos(D,[(0,GR),(5,((.8,-.6,.2),(.8,-.5,.2),(.9,-.2,.2))),(18,((.8,-.6,.2),(.8,-.5,.2),(.9,-.2,.2))),(n-1,GR)],[(0,GL),(5,((.7,-.6,.4),(.7,-.5,.5),(.8,-.25,.5))),(18,((.7,-.6,.4),(.7,-.5,.5),(.8,-.25,.5))),(n-1,GL)],firme=0);D['imp']=18;A['m_chk']=vueltas(D,v(n,(0,0),(4,60),(9,-90),(18,-330),(24,-360)))
    A['m_jl']=vuelo(19,(.06,-.38,.42),(-.08,-.5,-.45),12,[(0,ALA),(2,ALTO),(4,TAJO),(8,FIN),(18,FIN)],ALA,yaw=-15);A['m_jl']['imp']=8
    A['m_jh']=vuelo(22,(.06,-.35,.35),(-.08,-.5,-.55),v(22,(0,0),(5,-20),(8,26),(14,24),(21,6)),[(0,ALA),(5,ALTO),(8,TAJO),(11,FIN),(21,FIN)],[(0,ALA),(5,ALTO),(8,TAJO),(11,FIN),(21,FIN)],yaw=-10);A['m_jh']['imp']=16
    # agarre: lo engancha con las guardas cruzadas, pasa a través de él girando y remata de espaldas
    A['m_toma']=golpe(30,5,[(5,CRUZ),(12,CRUZ)],[(5,CRUZ),(12,CRUZ)],t=50,g=8,dz=.14,baja=.02,queda=8)
    def giro(n,t0,ti,t1,vu,alto=0.,der=ABRE,izq=ABRE,base=G0,g=6,k=.75): # vueltas enteras con las hojas abiertas; en ti está de frente
        D=quieto(base,n);junta(D,v(n,(0,0),(t0+2,k),(t1-2,k),(n-1,0)));K.tronco(D,v(n,(0,0),(ti,g),(t1,g),(n-1,0)));K.mueve(D,(v(n,(t0,0),(ti,alto),(t1,0)))[:,None]*Y)
        D=brazos(D,[(0,GR),(t0+2,der),(t1,der),(n-1,GR)],[(0,GL),(t0+2,izq),(t1,izq),(n-1,GL)],firme=0);D['imp']=ti*2;return vueltas(D,v(n,(0,0),(t0,-30*np.sign(vu)),(ti,vu*.6),(t1,vu)))
    A['m_lanza']=giro(47,8,24,34,720)
    # ---- especiales ----
    # desenvaine relámpago: se encoge con las dos hojas en la cadera, cruza y se queda clavada con los brazos abiertos
    n=38;D=pos(n);K.tronco(D,v(n,(0,0),(6,26),(11,20),(24,16),(n-1,0)),v(n,(0,0),(6,24),(11,74),(24,70),(n-1,0)));cadera(D,v(n,(0,0),(6,10),(11,46),(24,44),(n-1,0)));zancada(D,v(n,(3,0),(10,1),(24,1),(n-1,0)),.3,.14);D['imp']=22
    A['m_iai']=brazos(D,[(0,GR),(5,VAINA_D),(8,VAINA_D),(10,CRUZA),(11,PUNTA),(13,LADO),(24,((.9,-.1,.05),(.9,.05,.2),(.85,.25,.3))),(n-1,GR)],[(0,GL),(5,VAINA_I),(9,VAINA_I),(11,CRUZA),(13,LADO),(24,ALA),(n-1,GL)])
    # grulla: sube girando con las hojas abiertas y una rodilla recogida
    n=47;D=quieto(AG,n);x=D['_'];x['h'][:,1]=tob+pie*v(n,(0,.5),(6,.98),(46,.9));x['h'][:,2]=0;junta(D,v(n,(0,.3),(5,1)));K.tronco(D,v(n,(0,0),(6,-26),(46,-10)))
    T.pierna(D,'Left',(.08,-.4,.3),v(n,(3,0),(8,1),(30,1),(46,.4)),1.3);T.pierna(D,'Right',(-.05,-.9,-.05),v(n,(3,0),(8,1),(46,1)),1.3);D['imp']=10
    A['m_grulla']=vueltas(brazos(D,[(0,BAJO),(3,RAS),(6,CIELO),(12,ABRE),(30,ABRE),(46,ALA)],[(0,BAJO),(3,RAS),(6,CIELO),(12,ABRE),(30,ABRE),(46,ALA)],firme=0),v(n,(0,50),(5,58),(32,58+720),(46,58+720)))
    A['m_rayo']=golpe(42,15,[(7,((-.1,.3,.9),(-.8,.6,.1),(-.6,.75,-.3))),(11,((-.1,.3,.9),(-.8,.6,.1),(-.6,.75,-.3))),(15,TAJO),(18,((.6,-.6,.4),(.7,-.6,.4),(.7,-.6,.4))),(25,((.6,-.6,.4),(.7,-.6,.4),(.7,-.6,.4)))],[(7,((-.1,.35,.9),(-.8,.6,.2),(-.6,.75,-.3))),(11,((-.1,.35,.9),(-.8,.6,.2),(-.6,.75,-.3))),(15,TAJO),(18,((.6,-.6,.4),(.7,-.6,.4),(.7,-.6,.4))),(25,((.6,-.6,.4),(.7,-.6,.4),(.7,-.6,.4)))],t=64,g=14,atras=20,dz=.18,baja=.07,queda=9) # tira las dos en cruz
    # tormenta de pétalos: derecha, izquierda, derecha y una vuelta entera con las dos
    n=53;D=pos(n);K.tronco(D,v(n,(0,0),(10,14),(30,8),(38,8),(n-1,0)),v(n,(0,0),(5,-12),(10,66),(16,14),(22,66),(27,30),(n-1,0)));cadera(D,v(n,(0,0),(5,-6),(10,40),(16,10),(22,40),(27,20),(n-1,0)));zancada(D,v(n,(4,0),(10,1),(24,1),(29,0)),.14,.05);junta(D,v(n,(22,0),(27,.7),(38,.7),(n-1,0)))
    D=brazos(D,[(0,GR),(6,ALTO),(10,TAJO),(13,FIN),(18,LADO),(20,ALTO),(22,TAJO),(24,FIN),(28,ABRE),(37,ABRE),(n-1,GR)],[(0,GL),(10,GL),(13,CRUZA),(16,PUNTA),(19,LADO),(24,CRUZA),(28,ABRE),(37,ABRE),(n-1,GL)]);D['imp']=20;A['m_petalos']=vueltas(D,v(n,(23,0),(30,230),(38,360)))
    # paso relámpago: se recoge, desaparece (cuadro 14) y ya está cortando cuando vuelve
    A['m_shunpo']=golpe(40,18,[(6,VAINA_D),(14,VAINA_D),(16,ALTO),(18,TAJO),(20,FIN),(27,FIN)],[(6,VAINA_I),(14,VAINA_I),(17,CRUZA),(19,LADO),(27,ALA)],t=70,g=20,atras=16,dz=.2,baja=.1,queda=8)
    # súper: tres tajos, envaina despacio de espaldas al golpe... y el trueno llega cuando las guardas chocan
    n=89;D=pos(n);K.tronco(D,v(n,(0,-6),(8,-6),(12,16),(24,12),(32,4),(46,14),(50,-14),(66,-10),(n-1,0)),v(n,(0,0),(8,-14),(12,66),(18,16),(23,60),(32,20),(46,24),(50,40),(66,36),(n-1,0)));cadera(D,v(n,(0,0),(8,-6),(12,40),(18,10),(23,36),(32,10),(66,16),(n-1,0)))
    zancada(D,v(n,(7,0),(12,1),(26,1),(34,0)),.22,.08);junta(D,v(n,(24,0),(32,.35),(66,.35),(n-1,0)));K.mueve(D,np.zeros((n,3)));D['_']['h']=D['_']['h']+v(n,(28,0),(36,.05),(46,0),(51,.12),(66,.1),(n-1,0))[:,None]*Y;D['imp']=24
    R1=((.3,.85,.3),(.1,1,.1),(.05,1,-.05));A['m_super']=brazos(D,[(0,GR),(5,((.35,.8,.3),(-.5,.8,.2),(-.75,.65,.1))),(8,((.35,.8,.3),(-.5,.8,.2),(-.75,.65,.1))),(10,ALTO),(12,TAJO),(14,FIN),(20,LADO),(22,ALTO),(24,TAJO),(27,FIN),(34,((.5,-.6,.6),(-.3,-.1,.95),(-.6,.75,.1))),(44,VAINA_D),(48,VAINA_D),(51,ABRE),(55,R1),(66,R1),(n-1,GR)],
        [(0,GL),(5,((.35,.8,.3),(-.5,.8,.3),(-.75,.65,.1))),(8,((.35,.8,.3),(-.5,.8,.3),(-.75,.65,.1))),(12,LADO),(15,CRUZA),(18,PUNTA),(20,LADO),(24,TAJO),(27,LADO),(36,VAINA_I),(48,VAINA_I),(51,ABRE),(56,ABRE),(66,ABRE),(n-1,GL)])
    for n,D in{**F,**A}.items():h=D['_']['h'];print(n,len(h),'golpe %.1f'%D.get('imp',0),'cadera %.2f-%.2f'%(h[:,1].min(),h[:,1].max()),'avance %.2f'%D.get('a',0))
    return{**{n:K.empaca(D) for n,D in F.items()},**{n:T.empaca(D) for n,D in A.items()}}
