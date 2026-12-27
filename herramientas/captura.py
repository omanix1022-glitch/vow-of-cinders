# Lector de capturas de movimiento reales: C3D (marcadores con esqueleto Plug-In Gait) y BVH. Las pasa al cuerpo del juego.
# animaciones.py lo usa para las patadas de Fenric. Fuentes: karate Kyokushin (CC0) y ACCAD Ohio State (CC-BY 3.0).
import struct,base64
import numpy as np
import fbx
def c3d(p):
    b=open(p,'rb').read();n3,na=struct.unpack('<HH',b[2:6]);f0,f1=struct.unpack('<HH',b[6:10]);esc,=struct.unpack('<f',b[12:16]);ini,app=struct.unpack('<HH',b[16:20]);fps,=struct.unpack('<f',b[20:24])
    q=(b[0]-1)*512;proc=b[q+3];q+=4;G={};Pm=[]
    assert proc==84,proc
    while 1:
        n=struct.unpack('b',b[q:q+1])[0];g=struct.unpack('b',b[q+1:q+2])[0]
        if n==0:break
        n=abs(n);nom=b[q+2:q+2+n].decode('latin1');o=q+2+n;sig,=struct.unpack('<H',b[o:o+2])
        if g<0:G[-g]=nom
        else:
            t=struct.unpack('b',b[o+2:o+3])[0];nd=b[o+3];d=list(b[o+4:o+4+nd]);k=int(np.prod(d)) if d else 1;x=b[o+4+nd:o+4+nd+k*abs(t)]
            v=[x[i*d[0]:(i+1)*d[0]].decode('latin1').strip() for i in range(k//d[0])] if t==-1 and len(d)==2 else x.decode('latin1').strip() if t==-1 else np.frombuffer(x,{1:'i1',2:'<i2',4:'<f4'}[t])
            Pm.append((g,nom,v))
        if sig==0:break
        q=o+sig
    P={(G.get(g,'?').upper(),n.upper()):v for g,n,v in Pm}
    lab=list(P['POINT','LABELS'])
    k=2
    while('POINT',f'LABELS{k}') in P:lab+=P['POINT',f'LABELS{k}'];k+=1
    D=b[(ini-1)*512:]
    if esc<0:
        w=n3*4+na;nf=len(D)//4//w;A=np.frombuffer(D,'<f4',nf*w).reshape(nf,w)[:,:n3*4].reshape(nf,n3,4);X=A[:,:,:3].astype(float);r=A[:,:,3]
    else:
        w=n3*4+na;nf=len(D)//2//w;A=np.frombuffer(D,'<i2',nf*w).reshape(nf,w)[:,:n3*4].reshape(nf,n3,4);X=A[:,:,:3]*esc;r=A[:,:,3].astype(float)
    N=int(f1)-int(f0)+1
    if N>0 and N<nf and nf-N<200:X=X[:N];r=r[:N]
    X=X.copy();X[r<0]=np.nan;X[(X==0).all(2)]=np.nan
    return [l.split(':')[-1] for l in lab],X,fps
un=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def marco(d,l):
    d=un(d);l=un(l-d*(l*d).sum(-1,keepdims=True));return np.stack([d,l,np.cross(d,l)],-1)
def sv(x,s): # suaviza en el tiempo
    n=int(s*3)+1;k=np.exp(-.5*(np.arange(-n,n+1)/s)**2);k/=k.sum()
    y=np.concatenate([np.repeat(x[:1],n,0),x,np.repeat(x[-1:],n,0)]);f=y.reshape(len(y),-1)
    return np.stack([np.convolve(f[:,i],k,'valid') for i in range(f.shape[1])],1).reshape(x.shape)
def orto(M):
    U,_,V=np.linalg.svd(M);D=np.linalg.det(U@V);U=U.copy();U[...,:,2]*=np.asarray(D)[...,None];return U@V
def tapa(X): # rellena huecos
    X=X.copy();n=np.arange(len(X))
    for i in range(X.shape[1]):
        for k in range(3):
            m=np.isnan(X[:,i,k])
            if m.any() and not m.all():X[m,i,k]=np.interp(n[m],n[~m],X[~m,i,k])
    return X
ZY=np.array([[1.,0,0],[0,0,1],[0,-1,0]])
def karate(ruta):
    l,X,f=c3d(ruta);X=tapa(X)@ZY.T;g=lambda n:X[:,l.index(n)]
    ej=lambda s,k:un(g(s+k)-g(s+'O'))
    d=dict(fps=f,pel=np.stack([ej('PEL','L'),ej('PEL','P'),ej('PEL','A')],-1),tor=np.stack([-ej('TRX','L'),-ej('TRX','P'),ej('TRX','A')],-1),cab0=np.stack([ej('HED','L'),ej('HED','P'),ej('HED','A')],-1))
    for s,L in(('R','Right'),('L','Left')):
        d[L]=dict(H=g(s+'FEP'),K=g(s+'FEO'),A=g(s+'TIO'),pie0=np.stack([ej(s+'FO','L'),ej(s+'FO','A'),-ej(s+'FO','P')],-1),polo=ej(s+'FE','A'),S=g(s+'CLO'),E=g(s+'HUO'),W=g(s+'RAO'))
    return d
def delante(p,z): # una rodilla no apunta hacia atrás de la cadera: si la captura lo dice (pierna casi recta), se le da la vuelta. De ella sale también el giro del pie
    d=(p*z).sum(-1,keepdims=True);return un(np.where(d<0,p-2*d*z,p)+z*np.clip(.3-np.abs(d),0,1)*(d<0))
def bvh(ruta):
    T=open(ruta,encoding='latin1').read().split();i=0;J=[];pila=[]
    while T[i]!='MOTION':
        if T[i] in('ROOT','JOINT'):J.append(dict(n=T[i+1],p=pila[-1] if pila else -1,ch=[]));pila.append(len(J)-1);i+=3
        elif T[i]=='End':J.append(dict(n=J[pila[-1]]['n']+'_fin',p=pila[-1],ch=[]));pila.append(len(J)-1);i+=3
        elif T[i]=='OFFSET':J[pila[-1]]['o']=np.array(list(map(float,T[i+1:i+4])));i+=4
        elif T[i]=='CHANNELS':k=int(T[i+1]);J[pila[-1]]['ch']=T[i+2:i+2+k];i+=2+k
        elif T[i]=='}':pila.pop();i+=1
        else:i+=1
    n=int(T[i+2]);dt=float(T[i+5]);D=np.array(list(map(float,T[i+6:]))).reshape(n,-1);c=0;W={};X={}
    for q,j in enumerate(J):
        R=np.repeat(np.eye(3)[None],n,0);o=np.repeat(j['o'][None],n,0)
        for h in j['ch']:
            v=D[:,c];c+=1
            if h.endswith('position'):
                if h[0]=='X' and j['p']<0:o=np.zeros((n,3))
                o=o.copy();o[:,'XYZ'.index(h[0])]=v
            else:R=R@fbx.eje(np.radians(v),'XYZ'.index(h[0]))
        if j['p']<0:W[q],X[q]=R,o
        else:W[q]=W[j['p']]@R;X[q]=X[j['p']]+np.einsum('nij,nj->ni',W[j['p']],o)
    ix={j['n']:q for q,j in enumerate(J)};a=(X[ix['Head']]-X[ix['Hips']]).mean(0);C=np.eye(3) if abs(a[1])>abs(a[2]) else ZY
    x=lambda a:X[ix[a]]@C.T
    w=lambda a:C@W[ix[a]]
    lat=un(x('LeftUpLeg')-x('RightUpLeg'));up=x('Spine1')-(x('LeftUpLeg')+x('RightUpLeg'))/2;pel=marco(lat,up)
    cu=x('Neck')-x('Spine');tt=marco(cu,x('LeftArm')-x('RightArm'));tor=np.stack([tt[...,1],tt[...,0],np.cross(tt[...,1],tt[...,0])],-1)
    d=dict(fps=1/dt,pel=pel,tor=tor,cabR=w('Head'))
    for L in('Right','Left'):
        H,K,A=x(L+'UpLeg'),x(L+'Leg'),x(L+'Foot');b=K-(H+A)/2;lk=np.linalg.norm(b,axis=1,keepdims=True)/np.linalg.norm(H-A,axis=1,keepdims=True);u=np.clip(lk*12,0,1)
        d[L]=dict(H=H,K=K,A=A,pieR=w(L+'Foot'),polo=delante(un(un(b)*u+pel[...,2]*(1-u)),pel[...,2]),S=x(L+'Arm'),E=x(L+'ForeArm'),W=x(L+'Hand'))
    return d
def espejo(c): # la captura vista en un espejo: lo que hacía la izquierda lo hace la derecha
    m=np.array([-1.,1,1]);M=np.diag(m);d=dict(c)
    for k in('pel','tor','cab0','cabR'):
        if k in c:d[k]=M@c[k]@M
    for a,b in(('Right','Left'),('Left','Right')):d[a]={k:M@v@M if v.ndim==3 else v*m for k,v in c[b].items()}
    return d
def yaw(v): # giro que lleva +z a v
    a=np.arctan2(v[0],v[2]);c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def largo(cap):
    return np.median([np.linalg.norm(cap[L]['H']-cap[L]['K'],axis=1)+np.linalg.norm(cap[L]['K']-cap[L]['A'],axis=1) for L in('Right','Left')])
def clip(cap,ref,brazo,pat,t0,t1,ti,fps=120,esp=False,giro=0.,vuelve=True):
    # ref = pose de reposo de Mixamo; brazo = base['brazo']; pat = pierna que patea; ti = segundo del impacto; de t0 a t1 segundos; giro = grados que se corrige el rumbo; vuelve = al final regresa a su sitio
    p0=lambda b:ref['P0'][ref['nombres'].index(b)]
    f=cap['fps'];r=int(t0*f);ii=int(ti*f);H=(cap['Right']['H']+cap['Left']['H'])/2
    v=(cap[pat]['A'][ii]-H[ii])*[1,0,1];g=np.radians(giro);G=yaw([np.sin(g),0,np.cos(g)])@yaw(un(v)).T
    n=int(round((t1-t0)*fps/2))+1;q=np.clip((t0+np.arange(n)*2/fps)*f,0,len(H)-1.001);q0=q.astype(int);k=(q-q0)
    def pt(x):
        x=x@G.T;return x[q0]*(1-k)[:,None]+x[q0+1]*k[:,None]
    def gi(M):
        M=G@M;return orto(M[q0]*(1-k)[:,None,None]+M[q0+1]*k[:,None,None])
    L0=np.linalg.norm(p0('LeftUpLeg')-p0('LeftLeg'))+np.linalg.norm(p0('LeftLeg')-p0('LeftFoot'));e=L0/largo(cap)
    D={'Hips':gi(cap['pel'])};to=gi(cap['tor'])
    for b,u in(('Spine',.3),('Spine1',.65),('Spine2',1.)):D[b]=orto(D['Hips']*(1-u)+to*u)
    if 'cab0' in cap:D['Head']=gi(cap['cab0'])
    else:
        R=cap['cabR'];fr=un(cap['tor'][r][:,2]*[1,0,1]);D['Head']=gi(R@(R[r].T@yaw(fr)))
    D['Head']=orto(D['Head']*.45+np.eye(3)*.55);D['Neck']=orto(D['Spine2']*.5+D['Head']*.5) # la cabeza mira al rival
    P={};ps={};pol={};y0=min(np.percentile(cap[L]['A'][:,1],5) for L in('Right','Left'))
    for L in('Right','Left'):
        c=cap[L];a=pt(c['A']);a[:,1]-=y0;a*=e;a[:,1]+=p0(L+'Foot')[1];P[L]=a;pol[L]=sv(un(pt(c['polo'])),1.5)
        if 'pie0' in c:D[L+'Foot']=gi(c['pie0'])
        else: # el pie apoyado del principio dice cuál es su giro de reposo
            R=c['pieR'];s=r+int(np.argmin(np.linalg.norm(np.gradient(c['A'],axis=0),axis=1)[r:r+max(4,int(.3*f))]));fr=un(c['polo'][s]*[1,0,1]);D[L+'Foot']=gi(R@(R[s].T@yaw(fr)))
        D[L+'ToeBase']=D[L+'Foot'];ps[L]=a+np.einsum('nij,j->ni',D[L+'Foot'],p0(L+'ToeBase')-p0(L+'Foot'))
    h=pt(H);h[:,1]-=y0;h*=e;h[:,1]+=p0('LeftFoot')[1];h=h+np.einsum('nij,j->ni',D['Hips'],p0('Hips')-(p0('RightUpLeg')+p0('LeftUpLeg'))/2)
    for L in('Right','Left'):
        sg=1. if L=='Right' else -1.;c=cap[L];S_,E,W=pt(c['S']),pt(c['E']),pt(c['W']);U,F=un(E-S_),un(W-E);nn=sv(np.cross(U,F),2);B=brazo[L];h0=np.array([0,sg,0])
        D[L+'Shoulder']=D['Spine2'].copy();D[L+'Arm']=marco(U,nn)@marco(np.array(B['U']),h0).T;D[L+'ForeArm']=marco(F,nn)@marco(np.array(B['F']),h0).T;D[L+'Hand']=D[L+'ForeArm'].copy()
    o=h[0].copy();o[1]=0;h=h-o
    for L in P:P[L]=P[L]-o;ps[L]=ps[L]-o
    if esp:
        M=np.diag([-1.,1,1]);ot=lambda b:b.replace('Right','#').replace('Left','Right').replace('#','Left');m=np.array([-1.,1,1])
        D={ot(b):M@x@M for b,x in D.items()};P={ot(b):x*m for b,x in P.items()};ps={ot(b):x*m for b,x in ps.items()};pol={ot(b):x*m for b,x in pol.items()};h=h*m
    # al recoger la pierna el cuerpo vuelve a su sitio: si no, el luchador avanzaría
    i=(ti-t0)*fps;u=np.clip((np.arange(n)*2-i-8)/(n*2-i-8),0,1);w=(u*u*(3-2*u)*h[-1,2]*vuelve)[:,None]*[0,0,1];h=h-w
    for L in P:P[L]=P[L]-w;ps[L]=ps[L]-w
    D['_']=dict(h=h,P=P,ps=ps,pol=pol);D['imp']=(ti-t0)*fps;return D
def deco(c,Q): # giros de un clip ya hecho
    A=np.frombuffer(base64.b64decode(c['d']),'<i2').reshape(c['n'],-1)/32000.;D={}
    for i,b in enumerate(Q):
        x,y,z,w=un(A[:,22+i*4:26+i*4]).T;D[b]=np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],1).reshape(-1,3,3)
    return D
def guardia(D,IDLE,real=0.,lag=3):
    # brazos en guardia de Fenric, llevados por el pecho con un poco de retraso; real = cuánto queda del brazo capturado
    ch=orto(sv(D['Spine2']@IDLE['Spine2'].T,lag))
    for l in('Right','Left'):
        for b in('Shoulder','Arm','ForeArm','Hand'):
            g=ch@IDLE[l+b];x=real if b!='Hand' else real*.5;D[l+b]=orto(g*(1-x)+D[l+b]*x)
    return D
def empaca(D,Q,cuat):
    x=D['_'];S=[x['h']]
    for l in('Right','Left'):S+=[x['P'][l],x['ps'][l]]
    A=np.concatenate([np.concatenate(S,1)*8000,np.concatenate([x['pol'][l] for l in('Right','Left')],1)*32000,np.full((len(x['h']),1),D.get('dos',0.)*32000)]+[cuat(D[b])*32000 for b in Q],1)
    A=np.clip(np.round(A),-32767,32767).astype('<i2');return{'i':0,'n':len(A),'a':0,'d':base64.b64encode(A.tobytes()).decode()}
