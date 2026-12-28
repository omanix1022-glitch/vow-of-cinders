# Movimientos de Emma: el báculo de cristal en la derecha, de pie, y la izquierda abierta para tejer la luz. Se para casi erguida,
# con los pies juntos y ligera; los golpes salen con el báculo, la palma o las alas, y siempre vuelve a la misma guardia.
# Caminar, correr y saltar son capturas de CMU (libres). animaciones.py llama a crea() y guarda los clips en js/movimientos3d.js.
# Los clips hechos aquí a mano van a un cuadro guardado por cuadro de juego, así que en movimientos.js el tiempo del clip es el doble del del juego.
import numpy as np
from captura import bvh,un
from armas import taller
from cuerpo import Cuerpo,abre,quieto,alreves,eje as gira,ss
# Derecha: brazo (respecto al pecho), antebrazo y hacia dónde apunta el cristal (respecto al rival): x hacia fuera, y arriba, z hacia el rival
GR=((.5,-.84,.2),(.22,-.05,.95),(.16,.95,.24));ALTO=((.4,.85,.2),(.1,1,-.1),(.05,.5,-.87));TAJO=((.1,-.2,.95),(-.1,-.05,1),(-.05,-.05,1));FIN=((0,-.65,.75),(-.3,-.6,.75),(-.35,-.55,.75))
FUERA=((.95,-.1,0),(.9,0,-.1),(.8,.1,-.6));CRUZA=((-.2,-.3,.95),(-.7,-.1,.7),(-.9,.05,.4));PUNTA=((.05,-.1,1),(-.02,.05,1),(0,.06,1));CIELO=((.25,.75,.6),(.05,.95,.3),(.05,1,.12))
BAJO=((.6,-.7,-.4),(.3,-.8,-.4),(.3,-.7,-.65));RAS=((.2,-.7,.7),(-.1,-.65,.75),(-.05,-.35,.95));CLAVA=((.3,-.55,.75),(.05,-.45,.9),(.02,1,.06))
RASO=((.85,-.5,.2),(.85,-.45,.2),(.95,-.22,.15));ALA=((.8,-.35,-.4),(.75,-.3,-.5),(.55,.1,-.85));CAE=((.1,-.35,.95),(-.05,-.35,.95),(0,-.5,.87))
# Izquierda: brazo, antebrazo, pulgar y dedos
GL=((.32,-.85,.35),(-.08,.2,.95),(-.75,.6,0),(.05,.8,.6));PALMA=((0,-.1,1),(-.03,.05,1),(-1,.1,0),(0,1,.3));SUELTA=((.8,-.4,-.3),(.75,-.15,-.3),(0,.95,.2),(.95,.05,-.2))
ABRE=((.95,.1,.1),(.9,.3,.15),(0,.95,.1),(.9,.35,.2));ARRIBA=((.3,.9,.3),(.05,1,.2),(-.9,0,-.2),(0,1,.1));ABAJO=((.5,-.8,.1),(.35,-.6,.7),(-.9,.05,.2),(.1,-.3,.95))
PECHO=((.3,-.9,.2),(-.75,.4,.5),(.1,.95,.2),(-.9,.35,.25));MANGO=((-.1,-.3,.95),(-.45,-.1,.9),(-.2,.9,.2),(-.6,-.1,.8));SUBE=((.1,.6,.7),(-.3,.8,.5),(-.4,.6,-.6),(-.3,.9,.2)) # MANGO y SUBE: en el báculo
RECOGE=((.5,-.7,-.1),(.1,.3,.8),(-.8,.5,0),(0,1,.1));TOMA=((.05,-.2,1),(0,0,1),(0,1,0),(0,0,1));LLEVA=((.2,.1,.95),(0,.4,.9),(-.3,.9,0),(0,.5,.85))
def crea(ref,base,Q,cuat,carpeta,desplome):
    K=Cuerpo(ref,base,Q,cuat);C=lambda n:bvh(carpeta+'CMU_Mocap/'+n+'.bvh');F={};A={};Y=np.array([0,1.,0]);Zz=np.array([0,0,1.])
    def pista(n,p): # de pose en pose: p = [(cuadro, pose), ...]; cuadro y medio antes, para que la hoja ya esté delante cuando el golpe toca
        t=[q[0]-1.5*(0<q[0]<n-1) for q in p];out=[]
        for j in range(len(p[0][1])):
            w=np.array([un(np.array(q[1][j],float)) for q in p]);r=np.zeros((n,3))
            for i in range(n):
                a=max(0,np.searchsorted(t,i,'right')-1);b=min(a+1,len(t)-1);u=0. if a==b else ss((i-t[a])/(t[b]-t[a]));r[i]=w[a]*(1-u)+w[b]*u
            out.append(un(r))
        return out
    v=lambda n,*p:sum((p[i+1][1]-p[i][1])*ss((np.arange(n)-p[i][0])/max(1e-6,p[i+1][0]-p[i][0])) for i in range(len(p)-1))+p[0][1]
    def brazos(D,der,izq,firme=1.,lag=.5,dos=None): # dos = tramo en que las dos manos llevan el báculo: (coge, ya, sigue, suelta)
        n=len(D['_']['h']);p=lambda x:x if isinstance(x,list) else [(0,x)];K.brazo(D,'Right',*pista(n,p(der)),firme=firme,lag=lag)
        U,A,S,M=pista(n,p(izq));K.brazo(D,'Left',U,A,S,firme=firme,lag=lag,mano=M);D['dos']=0. if dos is None else v(n,(dos[0],0),(dos[1],1),(dos[2],1),(dos[3],0))[:,None];return D
    p0=lambda b:ref['P0'][ref['nombres'].index(b)];pie=np.linalg.norm(p0('LeftFoot')-p0('LeftUpLeg'));tob=p0('LeftFoot')[1]
    def planta(D,l,x,z,yaw,alto=0.,punta=0.): # un pie en el suelo, mirando hacia yaw, y la rodilla sobre él
        o=D['_'];n=len(o['h']);R=gira([0,1,0],yaw)[0];s0=p0(l+'ToeBase')-p0(l+'Foot');G=R@gira([1,0,0],punta)[0];D[l+'Foot']=np.repeat(G[None],n,0);D[l+'ToeBase']=np.repeat(R[None],n,0)
        o['P'][l]=np.repeat(np.array([[x,tob+alto,z]]),n,0);o['ps'][l]=o['P'][l]+G@s0;o['pol'][l]=np.repeat(un(R@np.array([0,0,1.]))[None],n,0);return D
    def postura(n,yaws,inclina,alto,pies): # cuerpo colocado a mano; yaws = cadera, espalda..., cabeza
        D=quieto(K.toma(C('05_07'),8.3,8.6,'cadera'),n);h=D['_']['h'];h[:]=[0,tob+pie*alto,0]
        for b,a,g in zip(('Hips','Spine','Spine1','Spine2','Neck','Head'),yaws,inclina):D[b]=np.repeat((gira([1,0,0],g)[0]@gira([0,1,0],a)[0])[None],n,0)
        for l,q in zip(('Left','Right'),pies):planta(D,l,*q)
        return D
    PIES=((.055,.13,-20),(-.06,-.13,-62));n=84;t=np.arange(n)/(n-1)*2*np.pi
    D=postura(n,(-34,-37,-40,-42,-20,-3),(1,1,2,3,2,0),.972,PIES);D['_']['h'][:,1]-=.009*(1-np.cos(t));K.tronco(D,1.2*np.sin(t),2.*np.sin(t+.6))
    F['em_guardia']=brazos(D,[(0,GR),(42,((.5,-.81,.27),(.21,.02,.95),(.12,.96,.21))),(83,GR)],[(0,GL),(42,((.38,-.85,.35),(0,.08,.95),(-.63,.72,0),(.09,.64,.72))),(83,GL)]);idle=K.empaca(F['em_guardia']);G0=abre(idle,Q)
    T=taller(ref,base,idle,Q,cuat);pos=lambda n:quieto(G0,n)
    D=postura(n,(-34,-38,-42,-45,-20,-3),(8,11,14,16,7,1),.6,((.05,.19,-12),(-.05,-.19,-42,.05,38)));D['_']['h'][:,1]-=.006*(1-np.cos(t));D['_']['h'][:,2]-=.03
    F['em_agacha']=brazos(D,GR,GL);AG=abre(K.empaca(F['em_agacha']),Q)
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
    def golpe(n,ti,der,izq,t=60,g=10,atras=-14,dz=.14,baja=.03,base=G0,queda=5,dos=None):
        D=quieto(base,n);a=max(1,ti*.5);K.tronco(D,v(n,(0,0),(a,-g*.4),(ti,g),(ti+queda,g*.8),(n-1,0)),v(n,(0,0),(a,atras),(ti,t),(ti+queda,t*.9),(n-1,0)));cadera(D,v(n,(0,0),(a,atras*.4),(ti,t*.55),(ti+queda,t*.5),(n-1,0)))
        zancada(D,v(n,(a*.6,0),(ti,1),(ti+queda,1),(n-1,0)),dz,baja);D['imp']=ti*2;return brazos(D,[(0,GR)]+der+[(n-1,GR)],[(0,GL)]+izq+[(n-1,GL)],dos=dos)
    def pierna(n,ti,L,pun,base=G0,k=None,pn=1.15,t=34,g=-9): # patada con la pierna de atrás; los brazos se abren para el equilibrio
        D=quieto(base,n);k=v(n,(0,0),(ti,1),(ti+3,1),(n-1,0)) if k is None else k;K.tronco(D,g*k,t*k);cadera(D,t*.8*k);D['_']['h']=D['_']['h']+k[:,None]*(.05*Y+.1*Zz);T.pierna(D,L,pun,k,pn);D['imp']=ti*2
        return brazos(D,[(0,GR),(ti,FUERA),(ti+4,FUERA),(n-1,GR)],[(0,GL),(ti,ABRE),(ti+4,ABRE),(n-1,GL)])
    # ---- andar, correr, saltar ----
    F['em_anda']=brazos(K.tronco(K.bucle(C('104_29'),.35,3.4,.7,1.4,mira='avance',avanza=True,minimo=1.),2,-18),GR,GL)
    D=K.bucle(C('104_29'),.35,3.4,.7,1.4,mira='avance',avanza=True,minimo=1.);a=D['a'];D=alreves(D);D['a']=-a;F['em_atras']=brazos(K.tronco(D,1,-18),GR,GL)
    F['em_corre']=brazos(K.tronco(K.bucle(C('104_37'),.1,1.2,.4,.85,mira='avance',avanza=True,funde=.1),16),ALA,SUELTA,firme=.6)
    F['em_salta']=brazos(K.ancla(K.suelo(K.toma(C('118_05'),1.2,3.1,'cadera',giro=-20,a=.3,b=1.),0.)),GR,GL)
    def vuelo(n,izq,der,tronco,brD,brI,pn=(1.25,1.25),k=None,yaw=-30,firme=1.,dos=None):
        u=np.arange(n)/(n-1);D=postura(n,(yaw,yaw,yaw,yaw,yaw*.5,0),(0,)*6,.98,((.09,0,0),(-.09,0,0)));k=ss(u/.3)*(1-.6*ss((u-.7)/.3)) if k is None else k
        for l,q,g,m in(('Left',izq,pn[0],1),('Right',der,pn[1],-1)):T.pierna(D,l,(.08*m,-.84,-.05*m),np.ones(n),.9);T.pierna(D,l,q,k,g)
        K.tronco(D,tronco*(.3+.7*k) if np.isscalar(tronco) else tronco);D['imp']=0;return brazos(D,brD,brI,firme=firme,dos=dos)
    F['em_aire']=vuelo(40,(.06,-.6,.22),(-.07,-.78,-.32),4,FUERA,ABRE)
    # atrás: un salto rasante con la palma por delante
    n=26;D=pos(n);w=np.sin(np.pi*np.arange(n)/(n-1));junta(D,.55*w,.09);K.mueve(D,(.14*w)[:,None]*Y);K.tronco(D,9*w,0);F['em_huye']=brazos(D,[(0,GR),(8,ALA),(17,ALA),(25,GR)],[(0,GL),(8,PALMA),(17,PALMA),(25,GL)])
    # se cubre con el báculo atravesado
    n=18;t=np.arange(n)/(n-1);p=np.exp(-t*3.2)*np.sin(np.minimum(t*9,1.571));TAPA=((.25,-.55,.8),(-.05,.35,.95),(-.55,.8,.2))
    for q,b in(('em_tapa',G0),('em_tapab',AG)):
        D=quieto(b,n);K.tronco(D,-2-p*8,26);cadera(D,14);D['_']['h']=D['_']['h']-(.015+.02*p)[:,None]*Y-(.02+.06*p)[:,None]*Zz;F[q]=brazos(D,TAPA,((.2,-.7,.7),(-.2,.1,.95),(-.7,.6,.1),(-.2,.75,.6)),firme=.9)
    D=K.ancla(abre(desplome,Q));D['dos']=0.;F['em_cede']=D
    # gana: una vuelta de puntillas con el báculo en alto y se queda con la mano en el pecho
    n=100;D=pos(n);t=np.arange(n);K.tronco(D,v(n,(0,0),(20,-8),(44,-6),(60,7),(72,2),(99,2))+1.*np.sin(t*.1),v(n,(0,0),(44,0),(60,26),(99,26)));D['_']['h']=D['_']['h']+v(n,(4,0),(16,.06),(40,.06),(50,.02),(99,.02))[:,None]*Y;junta(D,v(n,(4,0),(12,.8),(44,.8),(60,.5),(99,.5)),.07)
    F['em_vence']=vueltas(brazos(D,[(0,GR),(12,CIELO),(42,CIELO),(58,CLAVA),(99,CLAVA)],[(0,GL),(12,ABRE),(40,ABRE),(58,PECHO),(99,PECHO)],firme=.5),v(n,(8,0),(44,-360)))
    # ---- golpes sueltos ----
    A['em_lp']=golpe(17,5,[(5,ALA),(8,ALA)],[(2,RECOGE),(5,PALMA),(8,PALMA)],t=-22,g=4,atras=10,dz=.08,baja=.01,queda=3) # la palma
    A['em_clp']=golpe(18,5,[(5,ALA),(8,ALA)],[(2,RECOGE),(5,PALMA),(8,PALMA)],t=-22,g=2,atras=10,dz=.06,baja=0.,base=AG,queda=3)
    A['em_hp']=golpe(37,12,[(6,ALTO),(9,ALTO),(12,TAJO),(15,FIN),(21,FIN)],[(5,SUBE),(9,SUBE),(12,MANGO),(21,MANGO)],t=40,g=20,atras=-12,dz=.18,baja=.06,dos=(3,8,21,28))
    A['em_lk']=pierna(20,5,'Right',(-.03,-.3,.8),k=v(20,(0,0),(3.5,1),(8,1),(19,0)))
    A['em_clk']=pierna(20,5,'Right',(-.02,-.36,.8),base=AG,g=-4,k=v(20,(0,0),(3.5,1),(8,1),(19,0)))
    # el báculo cruza de fuera adentro, a la altura del pecho
    A['em_hk']=golpe(35,11,[(5,FUERA),(7.5,FUERA),(11,PUNTA),(14,CRUZA),(20,CRUZA)],[(6,PECHO),(11,SUELTA),(20,SUELTA)],t=74,g=6,atras=-30,dz=.2,baja=.05)
    A['em_chp']=golpe(35,8,[(4,BAJO),(6,RAS),(8,PUNTA),(11,CIELO),(18,((.3,.9,.3),(.1,1,.1),(.1,.95,-.3)))],[(5,ABAJO),(11,ABRE),(18,ABRE)],t=46,g=-12,dz=.12,baja=-.1,queda=9)
    # barrido: agachada, una vuelta entera con el cristal a ras del suelo
    n=36;D=quieto(AG,n);junta(D,v(n,(0,0),(6,.6),(20,.6),(n-1,0)));K.tronco(D,v(n,(0,0),(6,10),(18,10),(n-1,0)));D=brazos(D,[(0,GR),(5,RASO),(18,RASO),(n-1,GR)],[(0,GL),(5,ABRE),(18,ABRE),(n-1,GL)],firme=0);D['imp']=20;A['em_chk']=vueltas(D,v(n,(0,0),(4,60),(10,-90),(18,-330),(24,-360)))
    A['em_jl']=vuelo(19,(.05,-.5,.3),(-.05,-.62,.5),4,ALA,ABRE,yaw=-15);A['em_jl']['imp']=10
    A['em_jh']=vuelo(22,(.06,-.5,.25),(-.07,-.7,-.4),v(22,(0,0),(5,-16),(9,22),(14,20),(21,6)),[(0,FUERA),(5,ALTO),(9,TAJO),(12,FIN),(21,FIN)],[(0,ABRE),(5,SUBE),(9,MANGO),(21,MANGO)],yaw=-10,dos=(1,5,15,20));A['em_jh']['imp']=18
    # agarre: lo toma de la muñeca, alza el báculo y la luz lo despide
    A['em_toma']=golpe(30,5,[(5,ALA),(12,ALA)],[(5,TOMA),(12,TOMA)],t=-18,g=8,atras=8,dz=.14,baja=.02,queda=8)
    n=47;D=pos(n);K.tronco(D,v(n,(0,6),(14,-8),(20,-10),(24,12),(32,10),(n-1,0)),v(n,(0,-10),(16,-20),(24,36),(32,30),(n-1,0)));zancada(D,v(n,(16,0),(24,1),(32,1),(n-1,0)),.12,.03);D['imp']=48
    A['em_lanza']=brazos(D,[(0,ALA),(12,CIELO),(20,CIELO),(24,PUNTA),(32,PUNTA),(n-1,GR)],[(0,TOMA),(14,LLEVA),(20,LLEVA),(24,PALMA),(32,PALMA),(n-1,GL)])
    # ---- especiales ----
    # estrella fugaz: el báculo traza medio círculo por detrás y la suelta por la punta
    A['em_destello']=golpe(40,14,[(5,FUERA),(9,((.5,.5,-.3),(.4,.8,-.2),(.4,.75,-.55))),(11.5,ALTO),(14,PUNTA),(23,PUNTA)],[(6,PALMA),(10,PALMA),(14,SUELTA),(23,SUELTA)],t=62,g=9,atras=-24,dz=.18,baja=.05,queda=9)
    # alba: sube derecha con el cristal en alto y da una vuelta entera
    n=48;D=quieto(AG,n);x=D['_'];x['h'][:,1]=tob+pie*v(n,(0,.55),(6,.98),(47,.92));x['h'][:,2]=0;junta(D,v(n,(0,.3),(5,1)),.07);K.tronco(D,v(n,(0,0),(6,-12),(47,-4)))
    T.pierna(D,'Left',(.06,-.66,.16),v(n,(3,0),(8,1),(30,1),(47,.3)),1.3);T.pierna(D,'Right',(-.05,-.9,-.06),v(n,(3,0),(8,1),(47,1)),1.3);D['imp']=10
    A['em_alba']=vueltas(brazos(D,[(0,BAJO),(3,RAS),(6,CIELO),(30,CIELO),(47,FUERA)],[(0,ABAJO),(6,ABRE),(47,ABRE)],firme=.3),v(n,(0,0),(5,10),(30,370),(47,360)))
    # flor de luz: planta el báculo y la mano llama a la flor desde el suelo
    LEVA=((.4,.1,.8),(.15,.5,.85),(.05,1,.05));A['em_jardin']=golpe(36,17,[(7,LEVA),(12,LEVA),(17,CLAVA),(26,CLAVA)],[(8,ABAJO),(13,ABAJO),(18,ARRIBA),(26,ARRIBA)],t=-20,g=9,atras=8,dz=.1,baja=.05,queda=9)
    # picada: sube con las alas abiertas y cae en diagonal detrás del cristal
    n=56;D=vuelo(n,(.05,-.62,.12),(-.06,-.8,-.28),v(n,(0,8),(8,-10),(18,-8),(24,34),(42,32),(55,6)),[(0,GR),(8,((.7,.6,-.2),(.6,.75,-.2),(.5,.7,-.5))),(17,ALTO),(23,CAE),(42,CAE),(55,GR)],[(0,GL),(8,ABRE),(17,ABRE),(24,SUELTA),(42,SUELTA),(55,GL)],k=v(n,(3,0),(10,1),(40,1),(50,.1)),yaw=-22);D['imp']=46;A['em_picada']=D
    # velo: se envuelve en las alas y las abre de golpe
    n=43;D=pos(n);junta(D,v(n,(0,0),(6,.6),(26,.6),(n-1,0)));K.tronco(D,v(n,(0,0),(6,16),(9,-12),(20,-9),(n-1,0)),v(n,(0,0),(6,24),(20,24),(n-1,0)));cadera(D,v(n,(0,0),(6,20),(24,20),(n-1,0)));D['_']['h']=D['_']['h']+v(n,(0,0),(6,-.06),(10,.05),(22,.05),(n-1,0))[:,None]*Y;D['imp']=18
    ENV=((.15,-.75,.65),(-.45,.45,.75),(-.1,1,.1));AB=((.95,.1,.05),(.9,.35,.1),(.35,.93,.05));A['em_velo']=brazos(D,[(0,GR),(5,ENV),(7,ENV),(10,AB),(23,AB),(n-1,GR)],[(0,GL),(5,PECHO),(7,PECHO),(10,ABRE),(23,ABRE),(n-1,GL)])
    # súper: se eleva, el báculo dibuja dos círculos mientras la luz se junta, y todo sale por el cristal
    n=90;D=pos(n);t=np.arange(n);alza=v(n,(5,0),(14,.3),(44,.36),(50,.3),(66,.24),(80,0));junta(D,v(n,(4,0),(10,.9),(44,.9),(50,.6),(66,.6),(n-1,0)),.07);K.mueve(D,(alza+.02*np.sin(t*.25)*(alza>.2))[:,None]*Y)
    T.pierna(D,'Left',(.06,-.7,.14),v(n,(6,0),(14,1),(64,1),(78,0)),1.2);T.pierna(D,'Right',(-.06,-.86,-.14),v(n,(6,0),(14,1),(64,1),(78,0)),1.2)
    K.tronco(D,v(n,(0,0),(10,-10),(42,-14),(50,16),(66,12),(n-1,0)),v(n,(0,0),(10,10),(42,-20),(50,46),(66,42),(n-1,0)));cadera(D,v(n,(0,0),(42,-8),(50,26),(66,24),(n-1,0)));D['imp']=24
    c=lambda a:((.35+.2*np.cos(a),.8,.2+.25*np.sin(a)),(.25*np.cos(a),.95,.35*np.sin(a)),(.55*np.cos(a),.7,.55*np.sin(a)))
    A['em_super']=brazos(D,[(0,GR),(8,CIELO)]+[(12+i*4,c(i*np.pi/2)) for i in range(8)]+[(45,ALTO),(50,PUNTA),(67,PUNTA),(n-1,GR)],[(0,GL),(8,PECHO),(14,ABRE),(40,ARRIBA),(45,ARRIBA),(50,PALMA),(67,PALMA),(n-1,GL)])
    for n,D in{**F,**A}.items():h=D['_']['h'];print(n,len(h),'golpe %.1f'%D.get('imp',0),'cadera %.2f-%.2f'%(h[:,1].min(),h[:,1].max()),'avance %.2f'%D.get('a',0))
    return{**{n:K.empaca(D) for n,D in F.items()},**{n:T.empaca(D) for n,D in A.items()}}
