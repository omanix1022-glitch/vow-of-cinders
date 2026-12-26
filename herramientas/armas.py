# Taller para montar capturas reales de golpes en un luchador con espada: calcula cómo va la hoja, pone los brazos
# que no golpean en su guardia, recoloca piernas y gira el cuerpo entero. taller() devuelve las funciones ya preparadas
# para la guardia de ese luchador (idle). Todos los clips van a 120 cuadros por segundo; D['imp'] es el cuadro del golpe.
import base64
from types import SimpleNamespace
import numpy as np
import captura
from captura import un,marco,sv,orto
BR=('Shoulder','Arm','ForeArm','Hand');LA=('Right','Left')
ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
ang=lambda q:np.degrees(np.arctan2(q[0],q[2]))
cad=lambda c:(c['Right']['H']+c['Left']['H'])/2
def eje(a,g): # giro de g grados (uno por cuadro) sobre un eje
    a=un(np.array(a,float));K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);g=np.radians(np.asarray(g,float))[:,None,None];return np.eye(3)+np.sin(g)*K+(1-np.cos(g))*(K@K)
def curva(n,*p):return sv(np.interp(np.arange(n)*2,[q[0] for q in p],[q[1] for q in p]),2.) # puntos (tiempo del clip, valor)
def taller(ref,base,idle,Q,cuat,cuadro=2):
    IDLE={b:x[cuadro] for b,x in captura.deco(idle,Q).items()};p0=lambda b:ref['P0'][ref['nombres'].index(b)];B=base['brazo']
    E0=np.array(base['espada']);a=np.frombuffer(base64.b64decode(idle['d']),'<i2').reshape(idle['n'],-1)[cuadro,:22]/8000.
    REP=dict(h=a[:3],P=dict(Right=a[3:6],Left=a[9:12]),ps=dict(Right=a[6:9],Left=a[12:15]),pol=dict(Right=un(a[15:18]),Left=un(a[18:21])))
    clip=lambda cap,pat,t0,t1,ti,**k:captura.clip(cap,ref,B,pat,t0,t1,ti,**k)
    def con_rumbo(cap,v,t0,ti,t1):
        # clip() saca el rumbo del tobillo derecho: con el giro se le da el de v
        return clip(cap,'Right',t0,t1,ti,giro=ang((cap['Right']['A'][int(ti*cap['fps'])]-cad(cap)[int(ti*cap['fps'])])*[1,0,1])-ang(v))
    def lejos(w,i,j):v=w[i:j]*[1,0,1];return v[np.argmax(np.linalg.norm(v,axis=1))]
    def pecho(D):return orto(sv(D['Spine2']@IDLE['Spine2'].T,3))
    def regresa(D,desde=.35,sube=.07): # del final del golpe a la guardia, levantando cada pie al recolocarlo
        x=D['_'];n=len(x['h']);i=D['imp']/2;a=i+(n-1-i)*desde;u=ss((np.arange(n)-a)/max(1,n-1-a));U=u[:,None];V=U[:,:,None]
        for b in Q:D[b]=orto(D[b]*(1-V)+IDLE[b]*V)
        x['h']=x['h']*(1-U)+REP['h']*U
        for j,L in enumerate(LA):
            w=ss((np.arange(n)-a-j*(n-a)*.3)/max(1,(n-1-a)*.7));W=w[:,None];d=np.linalg.norm((x['P'][L][-1]-REP['P'][L])*[1,0,1]);up=np.sin(np.pi*w)[:,None]*[0,1,0]*sube*min(1,d/.2)
            for k in('P','ps'):x[k][L]=x[k][L]*(1-W)+REP[k][L]*W+up
            x['pol'][L]=un(x['pol'][L]*(1-W)+REP['pol'][L]*W)
        return D
    def puno(cap,t0,ti,t1,vuelta=.3): # puñetazo con la izquierda; la espada espera en guardia en la derecha
        f=cap['fps'];W=cap['Left']['W']-cad(cap);D=con_rumbo(cap,lejos(W,int((ti-.04)*f),int((ti+.12)*f)+1),t0,ti,t1);n=len(D['_']['h']);t=t0+np.arange(n)/60.;ch=pecho(D)
        r=np.minimum(ss((t-t0)/max(.05,(ti-t0)*.45)),1-ss((t-ti-.1)/max(.05,min(vuelta,t1-ti-.1))))[:,None,None]
        for b in BR:
            D['Right'+b]=orto(ch@IDLE['Right'+b]);D['Left'+b]=orto(ch@IDLE['Left'+b]*(1-r)+D['Left'+b]*r)
        # la mano: el puño sigue al antebrazo con un pelín de retraso
        m=np.array([-1.,1,1]);F=np.einsum('nij,j->ni',D['LeftForeArm'],np.array(B['Left']['F']));Sg=np.einsum('nij,j->ni',ch@IDLE['LeftHand'],E0*m)
        k=np.clip(np.arange(n)-(.05*(1-ss((t-t0)/max(.05,ti-t0)))+.012)*60,0,n-1);i=k.astype(int);w=(k-i)[:,None];S=un(un(F[i]*(1-w)+F[np.minimum(i+1,n-1)]*w)+np.array([0,.35,0]))
        w=np.minimum(ss((t-t0)/max(.05,(ti-t0)*.7)),1-ss((t-ti-.08)/max(.05,min(vuelta,t1-ti-.08))))[:,None]
        D['LeftHand']=marco(un(sv(un(Sg*(1-w)+S*w),1.)),un(F+np.array([0,-.4,0])))@marco(E0*m,np.array(B['Left']['H'])).T
        D['dos']=0.;return D
    def dosm(cap,t0,ti,t1,sube=.35,corte=None,lag=.05,vuelta=.35):
        # golpe con las dos manos en la espada. La hoja sigue a los antebrazos con un poco de retraso y apunta 'sube' hacia arriba;
        # corte = (dirección a la que acaba apuntando la hoja, segundos que tarda), para estocadas
        f=cap['fps'];W=(cap['Right']['W']+cap['Left']['W'])/2-cad(cap);D=con_rumbo(cap,lejos(W,int((ti-.02)*f),int((ti+.08)*f)+1),t0,ti,t1);n=len(D['_']['h']);t=t0+np.arange(n)/60.
        ch=pecho(D);fz={l:np.einsum('nij,j->ni',D[l+'ForeArm'],np.array(B[l]['F'])) for l in LA}
        F=un(fz['Right']*.65+fz['Left']*.35);la=lag*(1-ss((t-t0)/max(.05,ti-t0)))+.012;k=np.clip(np.arange(n)-la*60,0,n-1);a=k.astype(int);b=np.minimum(a+1,n-1);w=(k-a)[:,None];Fl=un(F[a]*(1-w)+F[b]*w)
        e=np.array([1.,0,0]);g=np.cross(e,Fl);g=g+np.array([0,-.35,0])*(1-np.linalg.norm(g,axis=1,keepdims=True));S=un(sv(un(Fl-g*sube),1.2))
        if corte is not None:
            q=ss((t-ti+corte[1])/corte[1])[:,None];S=un(S*(1-q)+un(np.array(corte[0],float))*q)
        r=np.minimum(ss((t-t0)/max(.05,(ti-t0)*.4)),1-ss((t-ti-.12)/max(.05,min(vuelta,t1-ti-.12))));R=r[:,None,None]
        for l in LA:
            for b in BR:D[l+b]=orto(ch@IDLE[l+b]*(1-R)+D[l+b]*R)
        Sg=np.einsum('nij,j->ni',ch@IDLE['RightHand'],E0);S=un(Sg*(1-r[:,None])+S*r[:,None]);Fr=np.einsum('nij,j->ni',D['RightForeArm'],np.array(B['Right']['F']))
        hd=un(Fr*.7+np.cross(e,S)*.5+np.array([0,-.12,0]));D['RightHand']=marco(S,hd)@marco(E0,np.array(B['Right']['H'])).T
        D['dos']=1.;return D
    def daga(cap,t0,ti,t1,sube=.2,corte=None,lag=.045,vuelta=.35,zurda=0.,v=None,mira=.08,giro=0.):
        # arma corta en la derecha (la pistola con hoja de Astrid). Como dosm, pero con una mano; zurda = cuánto del brazo izquierdo capturado se queda
        f=cap['fps'];W=cap['Right']['W']-cad(cap);v=lejos(W,int((ti-.02)*f),int((ti+mira)*f)+1) if v is None else np.array(v,float)
        i=int(ti*f);D=clip(cap,'Right',t0,t1,ti,giro=ang((cap['Right']['A'][i]-cad(cap)[i])*[1,0,1])-ang(v)+giro);n=len(D['_']['h']);t=t0+np.arange(n)/60.;ch=pecho(D)
        F=np.einsum('nij,j->ni',D['RightForeArm'],np.array(B['Right']['F']));la=lag*(1-ss((t-t0)/max(.05,ti-t0)))+.012;k=np.clip(np.arange(n)-la*60,0,n-1);a=k.astype(int);w=(k-a)[:,None]
        S=un(sv(un(F[a]*(1-w)+F[np.minimum(a+1,n-1)]*w)+np.array([0,sube,0]),1.2))
        if corte is not None:
            q=ss((t-ti+corte[1])/corte[1])[:,None];S=un(S*(1-q)+un(np.array(corte[0],float))*q)
        r=np.minimum(ss((t-t0)/max(.05,(ti-t0)*.45)),1-ss((t-ti-.12)/max(.05,min(vuelta,t1-ti-.12))));R=r[:,None,None]
        Sg=np.einsum('nij,j->ni',ch@IDLE['RightHand'],E0)
        for l,u in(('Right',1.),('Left',zurda)):
            for b in BR:D[l+b]=orto(ch@IDLE[l+b]*(1-R*u)+D[l+b]*R*u)
        S=un(Sg*(1-r[:,None])+S*r[:,None]);F=np.einsum('nij,j->ni',D['RightForeArm'],np.array(B['Right']['F']))
        D['RightHand']=marco(S,un(F+np.array([0,-.4,0])))@marco(E0,np.array(B['Right']['H'])).T;D['dos']=0.;return D
    def garra(cap,t0,ti,t1,mano='Right',manos=LA,esp=False,vuelta=.35,encorva=0.,giro=0.,v=None,lag=.03,mira=.12):
        # golpe sin arma, con los brazos capturados. mano = la de la captura que marca el rumbo ('dos' = las dos); manos = los brazos, ya vistos en
        # el juego, que se quedan con la captura (el resto sigue en guardia); encorva = grados que se echa el torso hacia delante
        f=cap['fps'];W=((cap['Right']['W']+cap['Left']['W'])/2 if mano=='dos' else cap[mano]['W'])-cad(cap)
        i=int(ti*f);v=lejos(W,int((ti-.04)*f),int((ti+mira)*f)+1) if v is None else np.array(v,float);r=ang((cap['Right']['A'][i]-cad(cap)[i])*[1,0,1])-ang(v)
        D=clip(cap,'Right',t0,t1,ti,esp=esp,giro=r+giro);n=len(D['_']['h']);t=t0+np.arange(n)/60.
        q=np.minimum(ss((t-t0)/max(.05,(ti-t0)*.5)),1-ss((t-ti-.12)/max(.05,min(vuelta,t1-ti-.12))))[:,None,None]
        for l in LA: # la mano llega un poco después que el antebrazo
            k=np.clip(np.arange(n)-lag*60,0,n-1);a=k.astype(int);w=(k-a)[:,None,None];F=D[l+'ForeArm'];D[l+'Hand']=orto(F[a]*(1-w)+F[np.minimum(a+1,n-1)]*w)
        if encorva:
            for b,u in(('Spine',.3),('Spine1',.65),('Spine2',1.),('Neck',.5),('Head',.2))+tuple((l+b,1.) for l in LA for b in BR):D[b]=eje([1,0,0],np.full(n,encorva*u))@D[b]
        ch=pecho(D)
        for l in LA:
            R=q if l in manos else q*0
            for b in BR:D[l+b]=orto(ch@IDLE[l+b]*(1-R)+D[l+b]*R)
        D['dos']=0.;return D
    def patea(cap,pat,t0,ti,t1,esp=False,vuelve=.4,dos=1.): # patada con la espada en guardia; esp = en espejo
        D=captura.guardia(clip(cap,pat,t0,t1,ti,esp=esp),IDLE,0.);D['dos']=dos;return D if vuelve is None else regresa(D,vuelve)
    def gira(D,R): # todo el cuerpo alrededor de la cadera
        x=D['_'];h=x['h'];ro=lambda v:np.einsum('nij,nj->ni',R,v)
        for b in Q:D[b]=R@D[b]
        for L in LA:x['P'][L]=h+ro(x['P'][L]-h);x['ps'][L]=h+ro(x['ps'][L]-h);x['pol'][L]=ro(x['pol'][L])
        return D
    def baja(D,g):n=len(D['_']['h']);i=D['imp'];return gira(D,eje([1,0,0],curva(n,(0,g*.2),(i-12,g*.4),(i,g),(n*2,g)))) # se inclina hacia el rival
    def alza(D,k):
        x=D['_'];x['h'][:,1]+=k
        for L in LA:x['P'][L][:,1]+=k;x['ps'][L][:,1]+=k
        return D
    def rasa(D,L,k):q=D['_']['P'][L];d=np.maximum(0,q[:,1]-REP['P'][L][1])*(1-k);q[:,1]-=d;D['_']['ps'][L][:,1]-=d;return D # baja una patada
    def recoge(D,L,k=.75,sub=.42): # una pierna doblada bajo el cuerpo, para los golpes en el aire
        x=D['_'];h=x['h'];n=len(h);d=x['P'][L]*(1-k)+(h+np.array([.1 if L=='Left' else -.1,-sub,-.12]))*k
        x['ps'][L]=x['ps'][L]+d-x['P'][L];x['P'][L]=d;c,s=np.cos(.7),np.sin(.7);G=np.array([[1,0,0],[0,c,-s],[0,s,c]])
        for b in('Foot','ToeBase'):D[L+b]=orto(D[L+b]*(1-k)+np.repeat(G[None],n,0)*k)
        return D
    def pierna(D,L,obj,k,pie=.7): # lleva un tobillo a un punto respecto a la cadera; k = cuánto, por cuadro
        x=D['_'];k=k[:,None];c,s=np.cos(pie),np.sin(pie);G=np.array([[1,0,0],[0,c,-s],[0,s,c]]);x['P'][L]=x['P'][L]+(x['h']+np.array(obj)-x['P'][L])*k
        for b in('Foot','ToeBase'):D[L+b]=orto(D[L+b]*(1-k[:,:,None])+G*k[:,:,None])
        x['ps'][L]=x['P'][L]+np.einsum('nij,j->ni',D[L+'Foot'],p0(L+'ToeBase')-p0(L+'Foot'));x['pol'][L]=un(x['pol'][L]*(1-k)+np.array([0,0,1.])*k);return D
    return SimpleNamespace(regresa=regresa,puno=puno,garra=garra,dosm=dosm,daga=daga,patea=patea,gira=gira,baja=baja,alza=alza,rasa=rasa,recoge=recoge,pierna=pierna,empaca=lambda D:captura.empaca(D,Q,cuat))
