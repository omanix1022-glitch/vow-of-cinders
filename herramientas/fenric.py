# Ataques de dos espadas de Fenric a partir de capturas reales de cuerpo entero: ACCAD (CC-BY 3.0) y CMU (libre).
# Las capturas son golpes sin arma: aquí se calcula cómo va cada espada, se pone el otro brazo en guardia o en espejo
# y, en los especiales, se gira el cuerpo entero. animaciones.py llama a crea() y guarda los clips en js/movimientos3d.js.
import base64
import numpy as np
import captura
from captura import un,marco,sv,orto,yaw,bvh
from cuerpo import Cuerpo,abre
M_=np.diag([-1.,1,1]);ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1));BR=('Shoulder','Arm','ForeArm','Hand');LA=('Right','Left')
# Cómo lleva los brazos: (brazo, antebrazo, hoja) por mano; x hacia fuera, y arriba, z hacia el rival
GARRAS=dict(Right=((.6,-.8,-.3),(.45,-.55,.45),(.25,-.05,1)),Left=((.6,-.75,.2),(.3,-.4,.85),(.1,.1,1)))
REJAS=dict(Right=((.45,-.6,.6),(-.05,.6,.8),(.12,1,.08)),Left=((.4,-.55,.75),(-.1,.55,.85),(.05,1,.15)))
def crea(ref,base,idle,Q,cuat,carpeta,muerte):
    return{**golpes(ref,base,idle,Q,cuat,carpeta),**cuerpo(ref,base,idle,Q,cuat,carpeta,muerte)}
def cuerpo(ref,base,idle,Q,cuat,carpeta,muerte): # caminar, agacharse, cubrirse, caer...
    K=Cuerpo(ref,base,Q,cuat);C=lambda n:bvh(carpeta+'CMU_Mocap/'+n+'.bvh');F={}
    def arma(D,g,**q):
        for l in LA:K.brazo(D,l,*g[l],**q)
        return D
    def filo(D): # brazos de la captura, con las hojas abiertas
        for l in LA:K.hoja(D,l,(.8,.1,.35),.45)
        return D
    F['f_anda']=K.bucle(C('104_28'),1.,3.3,.8,1.5,mira='avance',avanza=True,minimo=1.5)
    F['f_atras']=K.bucle(C('111_01'),2,7,.8,2,mira='retroceso',avanza=True,minimo=.7)
    F['f_huye']=arma(K.suelo(K.ancla(K.toma(C('87_03'),.8,2.,'retroceso',fps=120,cabeza=1.)),1.),GARRAS,firme=0.)
    F['f_agacha']=arma(K.bucle(C('77_09'),5.6,7,.4,1.1,giro=-35),GARRAS)
    # se cubre con las dos espadas de pie, como unas rejas: recibe el golpe y vuelve a su sitio
    n=18;I=abre(idle,Q);x=I['_'];r=lambda v:np.repeat(v[:1],n,0);D={b:r(I[b]) for b in Q};D['_']=dict(h=r(x['h']),**{q:{l:r(x[q][l]) for l in LA} for q in('P','ps','pol')})
    t=np.arange(n)/(n-1);p=np.exp(-t*3.2)*np.sin(np.minimum(t*9,1.571));D=K.tronco(D,4-p*9,8*(1+.35*p));D['_']['h']=D['_']['h']-(.05+.05*p)[:,None]*[0,1,0]-(.03+.07*p)[:,None]*[0,0,1]
    F['f_rejas']=arma(D,REJAS,firme=.75,lag=1.2)
    F['f_vuela']=filo(K.ancla(K.toma(C('90_17'),2.85,4.2,a=2.6,b=2.9,giro=-15,cabeza=1.)))
    D=abre(muerte,Q);h=D['_']['h'][:,1].copy();D['_']['h']=D['_']['h']+(np.clip((h[0]-h)/(h[0]-h.min()),0,1)*(.17-h.min()))[:,None]*[0,1,0];F['f_muere']=filo(D)
    return{n:K.empaca(D) for n,D in F.items()}
def golpes(ref,base,idle,Q,cuat,carpeta):
    IDLE={b:x[0] for b,x in captura.deco(idle,Q).items()};p0=lambda b:ref['P0'][ref['nombres'].index(b)]
    E0={'Right':np.array(base['espada']),'Left':np.array(base['espada'])*[-1,1,1]}
    a=np.frombuffer(base64.b64decode(idle['d']),'<i2').reshape(idle['n'],-1)[0,:22]/8000.
    REP=dict(h=a[:3],P=dict(Right=a[3:6],Left=a[9:12]),ps=dict(Right=a[6:9],Left=a[12:15]),pol=dict(Right=un(a[15:18]),Left=un(a[18:21])))
    clip=lambda cap,pat,t0,t1,ti,**k:captura.clip(cap,ref,base['brazo'],pat,t0,t1,ti,**k)
    A=lambda n:bvh(carpeta+'ACCAD_CC-BY-3.0/Male2_'+n+'.bvh')
    C=lambda n:bvh(carpeta+'CMU_Mocap/'+n+'.bvh')
    cad=lambda c:(c['Right']['H']+c['Left']['H'])/2
    def rumbo(cap,m,ti,d=.12): # hacia dónde va la mano: donde más lejos llega
        f=cap['fps'];i,j=int((ti-.04)*f),int((ti+d)*f)+1;v=(cap[m]['W']-cad(cap))[i:j]*[1,0,1];return v[np.argmax(np.linalg.norm(v,axis=1))]
    def camino(cap,t0,t1):return(cad(cap)[int(t1*cap['fps'])]-cad(cap)[int(t0*cap['fps'])])*[1,0,1] # hacia dónde salta
    def atras(D,w): # quita avance: lo pone el juego
        x=D['_'];x['h']=x['h']-w
        for L in LA:x['P'][L]=x['P'][L]-w;x['ps'][L]=x['ps'][L]-w
        return D
    def tajo(cap,t0,ti,t1,mano='Right',der='real',izq='guardia',filo=('tajo','tajo'),vuelta=.3,sube=.35,v=None,quita=True):
        # de t0 a t1 segundos, golpe en ti. der/izq: 'real', 'guardia' o ('espejo',segundos de retraso). filo: 'tajo' (la hoja sigue a la mano) o 'punta'
        # v = rumbo del cuerpo; si no se da, el de la mano. sube = cuánto apunta la hoja hacia arriba
        v=rumbo(cap,mano,ti) if v is None else np.array(v,float);ii=int(ti*cap['fps']);ang=lambda q:np.degrees(np.arctan2(q[0],q[2]))
        # clip() saca el rumbo del tobillo que patea: con el giro se le da el de la mano
        D=clip(cap,'Right',t0,t1,ti,giro=ang((cap['Right']['A'][ii]-cad(cap)[ii])*[1,0,1])-ang(v));n=len(D['_']['h']);t=t0+np.arange(n)/60.
        if quita:i=(ti-t0)*60;atras(D,(ss((np.arange(n)-i-4)/(n-i-4))*D['_']['h'][-1,2])[:,None]*[0,0,1])
        T=D['Spine2'];ch=orto(sv(T@IDLE['Spine2'].T,3));G={l+b:ch@IDLE[l+b] for l in LA for b in BR};R={l+b:D[l+b].copy() for l in LA for b in BR};dem={}
        for l,o,modo in(('Right','Left',der),('Left','Right',izq)):
            dem[l]=0
            if modo[0]=='espejo':
                j=np.clip(np.arange(n)-modo[1]*60,0,n-1).round().astype(int);dem[l]=modo[1]
                for b in BR:D[l+b]=T@(M_@(np.transpose(T[j],(0,2,1))@R[o+b][j])@M_)
        for q,(l,modo) in enumerate((('Right',der),('Left',izq))):
            im=ti+dem[l];ent=ss((t-t0)/max(.05,(im-t0)*.45));sal=1-ss((t-im-.1)/max(.05,min(vuelta,t1-im-.1)))
            r=(np.minimum(ent,sal)*(0. if modo=='guardia' else 1.))[:,None,None]
            for b in BR:D[l+b]=orto(G[l+b]*(1-r)+D[l+b]*r)
            if modo=='guardia':continue
            F=np.einsum('nij,j->ni',D[l+'ForeArm'],np.array(base['brazo'][l]['F']));Sg=np.einsum('nij,j->ni',G[l+'Hand'],E0[l])
            if filo[q]=='punta':St=un(F*.45+np.array([0,.04,1.])*.8)
            else: # la hoja llega un poco después que el brazo
                la=.05*(1-ss((t-t0)/max(.05,im-t0)))+.012;k=np.clip(np.arange(n)-la*60,0,n-1);k0=k.astype(int);k1=np.minimum(k0+1,n-1);w=(k-k0)[:,None];St=un(un(F[k0]*(1-w)+F[k1]*w)+np.array([0,sube,0]))
            w=np.minimum(ss((t-t0)/max(.05,(im-t0)*.7)),1-ss((t-im-.08)/max(.05,min(vuelta,t1-im-.08))))[:,None]
            D[l+'Hand']=marco(un(sv(un(Sg*(1-w)+St*w),1.)),un(F+np.array([0,-.4,0])))@marco(E0[l],np.array(base['brazo'][l]['H'])).T
        return D
    def patea(cap,pat,t0,ti,t1,esp=False): # patada con los brazos en guardia
        D=captura.guardia(clip(cap,pat,t0,t1,ti,esp=esp),IDLE);n=len(D['_']['h']);i=D['imp'];return atras(D,(ss((np.arange(n)*2-i-8)/(n*2-i-8))*D['_']['h'][-1,2])[:,None]*[0,0,1])
    def regresa(D,desde=.35,alza=.07): # del final del golpe a la guardia, levantando cada pie al recolocarlo
        x=D['_'];n=len(x['h']);i=D['imp']/2;a=i+(n-1-i)*desde;U=ss((np.arange(n)-a)/max(1,n-1-a))[:,None];V=U[:,:,None]
        for b in Q:D[b]=orto(D[b]*(1-V)+IDLE[b]*V)
        x['h']=x['h']*(1-U)+REP['h']*U
        for j,L in enumerate(LA):
            w=ss((np.arange(n)-a-j*(n-a)*.3)/max(1,(n-1-a)*.7));W=w[:,None];d=np.linalg.norm((x['P'][L][-1]-REP['P'][L])*[1,0,1]);up=np.sin(np.pi*w)[:,None]*[0,1,0]*alza*min(1,d/.2)
            for k in('P','ps'):x[k][L]=x[k][L]*(1-W)+REP[k][L]*W+up
            x['pol'][L]=un(x['pol'][L]*(1-W)+REP['pol'][L]*W)
        return D
    def pisa(D,L,g,k): # inclina el pie g radianes
        c,s=np.cos(g),np.sin(g);G=np.array([[1,0,0],[0,c,-s],[0,s,c]])
        for b in('Foot','ToeBase'):D[L+b]=orto(D[L+b]*(1-k)+G*k)
    def aire(D,L): # recoge una pierna bajo el cuerpo, para golpes en el aire
        x=D['_'];d=x['P'][L]*.25+(x['h']+np.array([.1 if L=='Left' else -.1,-.42,-.12]))*.75;x['ps'][L]=x['ps'][L]+d-x['P'][L];x['P'][L]=d;pisa(D,L,.7,.75);return D
    def piernas(D,L,obj,k,pie=.7): # lleva un tobillo a un punto respecto a la cadera; k = cuánto, por cuadro
        x=D['_'];k=k[:,None];x['P'][L]=x['P'][L]+(x['h']+np.array(obj)-x['P'][L])*k;pisa(D,L,pie,k[:,:,None])
        x['ps'][L]=x['P'][L]+np.einsum('nij,j->ni',D[L+'Foot'],p0(L+'ToeBase')-p0(L+'Foot'));x['pol'][L]=un(x['pol'][L]*(1-k)+np.array([0,0,1.])*k);return D
    def eje(e,g): # giro de g grados (uno por cuadro) sobre un eje
        e=un(np.array(e,float));K=np.array([[0,-e[2],e[1]],[e[2],0,-e[0]],[-e[1],e[0],0]]);g=np.radians(np.asarray(g,float))[:,None,None];return np.eye(3)+np.sin(g)*K+(1-np.cos(g))*(K@K)
    def gira(D,R): # todo el cuerpo alrededor de la cadera
        x=D['_'];h=x['h'];ro=lambda v:np.einsum('nij,nj->ni',R,v)
        for b in Q:D[b]=R@D[b]
        for L in LA:x['P'][L]=h+ro(x['P'][L]-h);x['ps'][L]=h+ro(x['ps'][L]-h);x['pol'][L]=ro(x['pol'][L])
        return D
    def planta(D):return atras(D,D['_']['h']*[1,0,1])
    def curva(n,*p):return sv(np.interp(np.arange(n)*2,[q[0] for q in p],[q[1] for q in p]),2.) # puntos (tiempo del clip, valor)
    def baja(D,g):n=len(D['_']['h']);i=D['imp'];return gira(D,eje([1,0,0],curva(n,(0,g*.2),(i-12,g*.4),(i,g),(n*2,g)))) # se inclina hacia el rival
    def alza(D,k):return atras(D,-k[:,None]*[0,1,0])
    sube=lambda:tajo(A('E8_UppercutRight'),.15,.57,1.3,izq=('espejo',0.),vuelta=.5)
    F={}
    # normales
    F['f_punta']=regresa(tajo(A('E1_JabLeft'),.8,1.10,1.5,mano='Left',der='guardia',izq='real',filo=('tajo','punta')))
    F['f_bajo']=regresa(tajo(A('E15_BodyJabRight'),.4,.8,1.2,filo=('punta','tajo')))
    F['f_ancho']=regresa(tajo(C('124_07'),2.2,2.8,3.5,izq='real'))
    F['f_pica']=baja(aire(tajo(A('E1_JabLeft'),.8,1.10,1.5,mano='Left',der='guardia',izq='real',filo=('tajo','punta')),'Right'),28)
    F['f_cae']=baja(aire(tajo(C('02_05'),10.8,11.4,12.,izq=('espejo',.03)),'Left'),24)
    F['f_empuja']=regresa(patea(A('G17_PushKickLeft'),'Left',1.9,2.47,3.0,esp=True),.4)
    # embate: brazos por encima de la cabeza, cuerpo tendido y girando como un taladro
    D=sube();n=len(D['_']['h']);i=D['imp'];a,b=i+14,i+34;D=regresa(D);k=curva(n,(a-20,0),(a-4,1),(b,1),(b+20,0))
    D=piernas(D,'Left',[.09,-.86,-.06],k,1.2);D=piernas(D,'Right',[-.09,-.8,.08],k,1.2)
    F['f_taladro']=alza(gira(gira(D,eje([1,0,0],k*82)),eje([0,0,1],curva(n,(a-10,0),(b+4,720),(n*2,720)))),k*.12)
    # luna: pirueta real
    c=C('85_01');D=planta(tajo(c,4.15,4.6,5.6,v=camino(c,4.3,5.1),quita=False,izq='real',vuelta=.6));D['Head']=D['Spine2'].copy();D['Neck']=D['Spine2'].copy();F['f_pirueta']=regresa(D,.7)
    # remolino: tres vueltas con las espadas abiertas
    D=tajo(A('E12_BackfistRight'),.45,.87,1.7,izq=('espejo',.0),vuelta=.6,sube=.05);n=len(D['_']['h']);i=D['imp'];k=curva(n,(i-12,0),(i,1),(i+26,1),(i+40,0))
    D=piernas(D,'Left',[.3,-.66,.1],k,0);D=piernas(D,'Right',[-.3,-.66,-.1],k,0);F['f_giro']=regresa(gira(D,eje([0,1,0],curva(n,(i-14,0),(i+30,1080),(n*2,1080)))),.6)
    # salto: brinco real y doble tajo hacia abajo
    c=C('49_04');F['f_brinca']=planta(tajo(c,.95,1.45,2.05,v=camino(c,1.,1.8),quita=False,izq='real'))
    F['f_hunde']=baja(aire(tajo(C('02_05'),10.8,11.4,12.3,izq=('espejo',.0),sube=.1),'Left'),34)
    # súper: corte en X, patada giratoria, (f_giro) y doble tajo hacia arriba dando una vuelta
    F['f_equis']=regresa(tajo(A('E6_HookRight'),.55,1.07,1.8,izq=('espejo',.08)));F['f_patada']=patea(A('G20_ReverseSpinCrescentRight'),'Right',.4,.87,1.5)
    D=sube();n=len(D['_']['h']);i=D['imp'];F['f_sube']=gira(regresa(D),eje([0,1,0],curva(n,(i-6,0),(i+40,360),(n*2,360))))
    for n,D in F.items():print(n,len(D['_']['h']),'golpe en el cuadro %.1f'%D['imp'])
    return{n:captura.empaca(D,Q,cuat) for n,D in F.items()}
