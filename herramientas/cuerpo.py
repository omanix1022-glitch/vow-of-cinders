# Movimientos de cuerpo entero (guardia, caminar, correr, caer...) a partir de capturas reales.
# Los brazos se colocan aparte con brazo(), para que las armas queden siempre bien puestas. Las funciones trabajan sobre
# el mismo diccionario D que captura.clip(): giros de cada hueso y, en D['_'], cadera, tobillos, puntas y rodillas.
import base64
import numpy as np
import captura
from captura import un,marco,sv,orto
LA=('Right','Left');cad=lambda c:(c['Right']['H']+c['Left']['H'])/2
ang=lambda q:np.degrees(np.arctan2(q[0],q[2]));ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def eje(a,g): # giro de g grados (uno por cuadro) sobre un eje
    a=un(np.array(a,float));K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);g=np.radians(np.atleast_1d(np.asarray(g,float)))[:,None,None];return np.eye(3)+np.sin(g)*K+(1-np.cos(g))*(K@K)
def abre(clip,Q): # clip ya empaquetado -> diccionario de captura
    D=captura.deco(clip,Q);a=np.frombuffer(base64.b64decode(clip['d']),'<i2').reshape(clip['n'],-1)[:,:22]/8000.
    D['_']=dict(h=a[:,:3],P=dict(Right=a[:,3:6],Left=a[:,9:12]),ps=dict(Right=a[:,6:9],Left=a[:,12:15]),pol=dict(Right=un(a[:,15:18]),Left=un(a[:,18:21])));D['dos']=a[:,21:]/4;return D
def _todo(D,f): # aplica f a cada curva del clip
    x=D['_'];r={b:f(D[b]) for b in D if b not in('_','dos','imp','a')};r['_']=dict(h=f(x['h']),**{q:{l:f(x[q][l]) for l in LA} for q in('P','ps','pol')});d=D.get('dos',0.);r['dos']=f(d) if np.size(d)>1 else d;return r
def quieto(D,n,i=0):return _todo(D,lambda v:np.repeat(v[i:i+1],n,0)) # la pose i sostenida n cuadros
def alreves(D):return _todo(D,lambda v:v[::-1].copy())
class Cuerpo:
    def __init__(s,ref,base,Q,cuat):
        s.ref=ref;s.base=base;s.Q=Q;s.cuat=cuat;s.p0=lambda b:ref['P0'][ref['nombres'].index(b)];E=np.array(base['espada']);s.E0=dict(Right=E,Left=E*[-1,1,1])
    # de t0 a t1 segundos. mira = hacia dónde queda el rival: 'cadera' (hacia donde mira el cuerpo entre a y b), 'avance', 'retroceso' o un vector
    def toma(s,cap,t0,t1,mira='cadera',giro=0.,fps=60,a=None,b=None,cabeza=0.):
        f=cap['fps'];C=cad(cap);i,j=int((t0 if a is None else a)*f),min(len(C)-1,max(int((t1 if b is None else b)*f),int(t0*f)+1))
        v=cap['pel'][i:j,:,2].mean(0) if mira=='cadera' else C[j]-C[i] if mira=='avance' else C[i]-C[j] if mira=='retroceso' else np.array(mira,float)
        k=int(t0*f);D=captura.clip(cap,s.ref,s.base['brazo'],'Right',t0,t1,t0,fps=fps,giro=ang((cap['Right']['A'][k]-C[k])*[1,0,1])-ang(v*[1,0,1])+giro,vuelve=False)
        if cabeza:D['Head']=orto(D['Head']*(1-cabeza)+D['Spine2']*cabeza);D['Neck']=orto(D['Spine2']*.5+D['Head']*.5) # tumbado o de cabeza no mira al rival
        return D
    def mueve(s,D,o): # traslada el cuerpo entero (un vector por cuadro)
        x=D['_'];x['h']=x['h']+o
        for L in LA:x['P'][L]=x['P'][L]+o;x['ps'][L]=x['ps'][L]+o
        return D
    def ancla(s,D,k=1.):h=D['_']['h'];return s.mueve(D,-(h-h[0])*[1,0,1]*k) # sin avanzar por su cuenta
    def recta(s,D): # caminar de biblioteca: quita el avance parejo y lo apunta en 'a'
        x=D['_'];n=len(x['h']);d=(x['h'][-1]-x['h'][0])*[1,0,1];s.mueve(D,-np.arange(n)[:,None]/(n-1)*d);s.mueve(D,-np.array([x['h'][:,0].mean(),0,x['h'][:,2].mean()]));D['a']=d[2];return D
    def suelo(s,D,salto=0.): # los pies al suelo; salto = cuánto del salto capturado se queda
        P=D['_']['P'];m=np.minimum(P['Right'][:,1],P['Left'][:,1]);return s.mueve(D,-np.maximum(0,sv(m[:,None],2)-.1)*(1-salto)*[0,1,0])
    def zanca(s,D,dz=0.,dy=0.,dx=0.): # separa los pies (el de delante más adelante, dz) y baja la cadera (dy)
        x=D['_'];q={l:x['P'][l][:,2].mean() for l in LA};de=max(q,key=q.get)
        for l in LA:
            o=np.array([dx*(1 if l=='Left' else -1),0,dz*(1 if l==de else -1)]);x['P'][l]=x['P'][l]+o;x['ps'][l]=x['ps'][l]+o
        x['h']=x['h']-np.array([0,dy,0]);return D
    def gira(s,D,R): # todo el cuerpo alrededor de la cadera
        x=D['_'];h=x['h'];n=len(h);R=np.broadcast_to(R,(n,3,3));ro=lambda v:np.einsum('nij,nj->ni',R,v)
        for b in s.Q:D[b]=R@D[b]
        for L in LA:x['P'][L]=h+ro(x['P'][L]-h);x['ps'][L]=h+ro(x['ps'][L]-h);x['pol'][L]=ro(x['pol'][L])
        return D
    def tronco(s,D,g=0.,t=0.): # inclina (g) y tuerce (t) solo la espalda
        for b,k in(('Spine',.35),('Spine1',.7),('Spine2',1.),('Neck',.5),('Head',.25)):
            R=eje([0,1,0],np.asarray(t)*k)@eje([1,0,0],np.asarray(g)*k);D[b]=R@D[b]
        for l in LA:
            for b in('Shoulder','Arm','ForeArm','Hand'):D[l+b]=eje([0,1,0],t)@eje([1,0,0],g)@D[l+b]
        return D
    # Coloca un brazo respecto al pecho. U = brazo, F = antebrazo, S = hoja (x hacia fuera, y arriba, z hacia el rival). k = cuánto, por cuadro
    # firme = cuánto se quedan antebrazo y hoja quietos respecto al rival en vez de moverse con el pecho
    def brazo(s,D,l,U,F,S,k=1.,lag=3,firme=.5,hombro=0.,mano=None): # mano = hacia dónde apunta; si no, sigue al antebrazo
        n=len(D['_']['h']);m=np.array([1. if l=='Left' else -1.,1,1]);h0=np.array([0,-m[0],0]);k=np.broadcast_to(np.asarray(k,float),(n,))[:,None,None];B=s.base['brazo'][l]
        T=orto(sv(D['Spine2'],lag));X=orto(T*(1-firme)+np.eye(3)*firme);v=lambda x:un(np.broadcast_to(np.asarray(x,float)*m,(n,3)));r=lambda R,x:np.einsum('nij,nj->ni',R,x)
        u,f,q=r(T,v(U)),r(X,v(F)),r(X,v(S));nn=un(np.cross(u,f));H=marco(q,un(f+np.array([0,-.3,0])) if mano is None else r(X,v(mano)))@marco(s.E0[l],np.array(B['H'])).T
        G={'Shoulder':D['Spine2']@eje([0,0,1],hombro*m[0]),'Arm':marco(u,nn)@marco(np.array(B['U']),h0).T,'ForeArm':marco(f,nn)@marco(np.array(B['F']),h0).T,'Hand':H}
        for b in G:D[l+b]=orto(D[l+b]*(1-k)+G[b]*k)
        return D
    def hoja(s,D,l,dir,a=.5,lag=1.5): # brazo capturado: la hoja sigue al antebrazo (a) y a una dirección fija
        B=s.base['brazo'][l];m=np.array([1. if l=='Left' else -1.,1,1]);F=np.einsum('nij,j->ni',D[l+'ForeArm'],np.array(B['F']));S=un(sv(un(F*a+un(np.array(dir,float)*m)*(1-a)),lag))
        D[l+'Hand']=marco(S,un(F+np.array([0,-.3,0])))@marco(s.E0[l],np.array(B['H'])).T;return D
    # Bucle perfecto: busca entre a y b el tramo (de p0 a p1 segundos) cuyo final más se parece al principio, y funde la unión
    def bucle(s,cap,a,b,p0,p1,mira='cadera',giro=0.,funde=.2,avanza=False,minimo=0.,**k): # minimo = lo menos que avanza, en largos de pierna
        f=cap['fps'];C=cad(cap);pel=cap['pel'][:,:,2]*[1,0,1];X=np.stack([cap[l][q]-C*[1,0,1] for l in LA for q in('H','K','A','S','E','W')],1);X=np.concatenate([X,np.gradient(X,axis=0)*f*.12],1)
        mejor=(1e9,0,0);i1=min(int(b*f),len(C)-2);pa=max(1,int(f/30));E=captura.largo(cap)
        for i in range(int(a*f),i1,pa):
            for j in range(i+int(p0*f),min(i1,i+int(p1*f))+1,pa):
                if minimo and np.linalg.norm((C[j]-C[i])*[1,0,1])<minimo*E:continue
                d=np.linalg.norm(X[i]-X[j],axis=1).mean()+np.linalg.norm(un(pel[i])-un(pel[j]))*E*.3
                if d<mejor[0]:mejor=(d,i/f,j/f)
        d,t0,t1=mejor;N=int(round((t1-t0)*30));c=max(2,int(funde*30));fin=min(t0+(N+c)/30,(len(C)-2)/f);D=s.toma(cap,t0,fin,mira,giro,a=t0,b=t1,**k);x=D['_'];n=len(x['h']);c=min(c,n-N-1)
        dr=(x['h'][N]-x['h'][0])*[1,0,1];s.mueve(D,-np.arange(n)[:,None]/N*dr);w=ss(np.arange(c+1)/max(1,c))
        def une(y,giro=False):
            y=y.copy();W=w.reshape((-1,)+(1,)*(y.ndim-1));y[:c+1]=y[N:N+c+1]*(1-W)+y[:c+1]*W
            if giro:y[:c+1]=orto(y[:c+1])
            return np.concatenate([y[:N],y[:1]])
        for q in s.Q:D[q]=une(D[q],True)
        x['h']=une(x['h'])
        for q in('P','ps','pol'):
            for l in LA:x[q][l]=une(x[q][l])
        s.mueve(D,-np.array([x['h'][:,0].mean(),0,x['h'][:,2].mean()]))
        D['a']=dr[2] if avanza else 0.;print('   bucle %.2f-%.2f s, diferencia %.1f%%, avance %.2f (lado %.2f)'%(t0,t1,d/E*100,dr[2],dr[0]));return D
    def empaca(s,D):q=captura.empaca(D,s.Q,s.cuat);q['a']=round(float(D.get('a',0.)),4);return q
