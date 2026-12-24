# Esqueleto, pesos y grietas de The Vow, el jefe final: llega sin huesos y con la espalda apagada.
import numpy as np
from ropa import rampa
# Articulaciones medidas sobre el modelo. Lado izquierdo (+x); el derecho es su espejo
CENTRO=[('Hips',0,.5,-.01),('Spine',0,.555,-.01),('Spine1',0,.63,-.01),('Spine2',0,.71,-.02),('Neck',0,.84,0),('Head',0,.875,.02),('HeadTop_End',0,1,.03)]
LADO=dict(UpLeg=(.085,.47,-.01),Leg=(.122,.275,.012),Foot=(.145,.065,-.035),ToeBase=(.163,.02,.06),Toe_End=(.17,.016,.14),Shoulder=(.05,.8,-.03),Arm=(.175,.775,-.03),ForeArm=(.255,.6,-.024),Hand=(.285,.445,.03),
    HandIndex=((.301,.385,.09),(.292,.347,.104),(.275,.324,.098),(.252,.318,.09)),HandMiddle=((.312,.383,.064),(.303,.344,.072),(.28,.32,.062),(.253,.32,.053)),HandRing=((.314,.383,.036),(.305,.348,.036),(.28,.327,.029),(.256,.33,.022)),
    HandPinky=((.31,.383,.006),(.303,.354,.002),(.283,.337,.001),(.262,.338,.0)),HandThumb=((.252,.44,.062),(.234,.422,.08),(.224,.398,.09),(.221,.365,.09)))
def pesos(P,q,hu):
    n=len(P);D=np.zeros((n,len(hu)));id={h[0]:i for i,h in enumerate(hu)};b={h[0]:np.array(h[2:]) for h in hu};x,y,z=P.T;ax=np.abs(x);pierna=np.isin(q,[7,13,28])
    H=['Hips','Spine','Spine1','Spine2','Neck'];T=np.stack([np.interp(y,[.55,.605,.67,.755,.88],np.eye(5)[i]) for i in range(5)],1)
    # el yelmo es rígido: se separa del cuello por una línea que baja hacia la barbilla
    ca=rampa(y-np.clip(.82+(.09-z),.823,.888),-.004,.008)*(ax<.06);T=np.c_[T*(1-ca)[:,None],ca];H.append('Head')
    pi=np.where(pierna,rampa(-y,-.5,-.4),0.);bo=np.interp(y,[.5,.68,.72,.77,.83],[.17,.166,.155,.135,.11]);an=np.interp(y,[.66,.73],[.004,.032]);a=rampa((ax-bo)/an,-1,1)*(y>.3)*~pierna
    for l,s in(('Left',1),('Right',-1)):
        m=rampa(x*s,-.022,.022);B=lambda k:b[l+k]
        ro=rampa(-y,-B('Leg')[1]-.05,-B('Leg')[1]+.045);to=rampa(-y,-.088,-.05);de=rampa(z,.035,.075)*to
        for k,w in(('UpLeg',1-ro),('Leg',ro*(1-to)),('Foot',to*(1-de)),('ToeBase',de)):D[:,id[l+k]]+=pi*m*w
        U,F,Ha=B('Arm'),B('ForeArm'),B('Hand');u=lambda p,r:(r-p)/np.linalg.norm(r-p);co=rampa((P-F)@u(U,Ha),-.05,.04);mu=rampa((P-Ha)@u(F,B('HandMiddle1')),-.03,.02);A=a*(x*s>0)
        D[:,id[l+'Arm']]+=A*(1-co);D[:,id[l+'ForeArm']]+=A*co*(1-mu);D[:,id[l+'Hand']]+=A*co*mu
        h=rampa(ax,.03,.13)*rampa(y,.68,.79)*rampa(-y,-.89,-.84)*.6*(x*s>0)*(1-a)*(1-ca);D[:,id[l+'Shoulder']]+=h;T*=(1-h/np.maximum(1-a,1e-6))[:,None]
        man=np.where((a>.99)&(mu>.99)&(x*s>0)&(y<.43))[0];Q=P[man];best=np.full(len(man),9.);jj=np.zeros(len(man),int);tt=np.zeros(len(man))
        for d in('Thumb','Index','Middle','Ring','Pinky'):
            for i in(1,2,3):
                p,r=B(f'Hand{d}{i}'),B(f'Hand{d}{i+1}');v=r-p;t=np.clip((Q-p)@v/(v@v),-.6,1.2);e=np.linalg.norm(Q-p-v*np.clip(t,0,1)[:,None],axis=1);k=e<best;best[k]=e[k];jj[k]=id[f'{l}Hand{d}{i}'];tt[k]=t[k]
        w=rampa(tt,-.4,.3);pr=np.array([hu[k][0].endswith('1') for k in jj]);an2=np.where(pr,id[l+'Hand'],jj-1);w=w*np.where(pr,rampa(-best,-.032,-.02),1)
        D[man]=0;D[man,jj]=w;D[man,an2]+=1-w
    for i,k in enumerate(H):D[:,id[k]]+=T[:,i]*(1-pi)*(1-a)
    return D/np.maximum(D.sum(1,keepdims=True),1e-9),id
def mapa(U,I,V,L):
    # Vuelca atributos por vértice (posición, normal) a la textura
    S=np.zeros((L,L,V.shape[1]),np.float32);X=U%1*L-.5
    for t in I:
        (x0,y0),(x1,y1),(x2,y2)=X[t];d=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2)
        a,b,c,e=int(min(x0,x1,x2))-1,int(max(x0,x1,x2))+3,int(min(y0,y1,y2))-1,int(max(y0,y1,y2))+3
        if abs(d)<1e-9 or b-a>L/2 or e-c>L/2:continue
        a,c=max(a,0),max(c,0);gx,gy=np.meshgrid(np.arange(a,min(b,L)),np.arange(c,min(e,L)));u=((y1-y2)*(gx-x2)+(x2-x1)*(gy-y2))/d;v=((y2-y0)*(gx-x2)+(x0-x2)*(gy-y2))/d;w=1-u-v;m=(u>-.15)&(v>-.15)&(w>-.15);z=np.s_[c:c+gx.shape[0],a:a+gx.shape[1]]
        S[z][m]=u[m,None]*V[t[0]]+v[m,None]*V[t[1]]+w[m,None]*V[t[2]]
    return S
def grietas(P,N,U,I,q,L):
    # Grietas de lava en la espalda, donde el modelo no trae: bordes de celdas de Voronoi en 3D, sin costuras
    M=mapa(U,I,np.c_[P,N,(q==2)*1.],L);x,y,z=M[...,0],M[...,1],M[...,2];p=M[...,:3]
    donde=(M[...,6]>.5)&(y>.565)&~((np.abs(x)<.06)&(y>.87))&~((np.abs(x)>.18)&(y<.605));k=rampa(-M[...,5],.0,.45)*donde
    R=np.random.default_rng(7);vi=np.where((q==2)&(P[:,1]>.55))[0];s=P[R.choice(vi,150,False)]+R.normal(0,.008,(150,3));r=np.zeros((L,L),np.float32);ii=np.argwhere(k>.01)
    for o in range(0,len(ii),60000):
        f=ii[o:o+60000];Q=p[f[:,0],f[:,1]];Q=Q+.006*np.sin(Q[:,[1,2,0]]*170)+.0025*np.sin(Q[:,[2,0,1]]*520);d=np.sort(np.sqrt(((Q[:,None]-s[None])**2).sum(2)),1)[:,:2]
        ro=np.sin(Q[:,0]*37+1)+np.sin(Q[:,1]*31+Q[:,2]*23)+np.sin((Q[:,0]+Q[:,1])*61);an=.0012+.0022*rampa(ro,-.6,1.6);e=d[:,1]-d[:,0];r[f[:,0],f[:,1]]=(1-rampa(e,an*.35,an))*rampa(ro,-1.1,.1)+.22*(1-rampa(e,0,an*4))*rampa(ro,-.6,.6)
    return r*k
