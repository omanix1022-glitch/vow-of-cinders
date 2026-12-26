# Esqueleto, pesos y telas de Lynk: llega de una pieza y sin huesos.
import numpy as np
from ropa import rampa,cuatro,rodea,une,cerca,densa
Z=np.array([0,0,.045]) # el cuerpo venía algo adelantado
_c=lambda *p:tuple(round(float(a-b),4) for a,b in zip(p,Z))
# Articulaciones medidas sobre el modelo. Lado izquierdo (+x); el derecho es su espejo
CENTRO=[('Hips',*_c(0,.545,.045)),('Spine',*_c(0,.595,.044)),('Spine1',*_c(0,.665,.04)),('Spine2',*_c(0,.74,.036)),('Neck',*_c(0,.83,.036)),('Head',*_c(0,.872,.05)),('HeadTop_End',*_c(0,1,.055))]
LADO=dict(UpLeg=_c(.055,.51,.047),Leg=_c(.077,.268,.052),Foot=_c(.085,.06,.018),ToeBase=_c(.1,.018,.092),Toe_End=_c(.107,.015,.145),Shoulder=_c(.03,.79,.034),Arm=_c(.115,.772,.035),ForeArm=_c(.187,.65,.032),Hand=_c(.24,.535,.08),
    HandIndex=(_c(.266,.487,.128),_c(.264,.471,.134),_c(.258,.457,.138),_c(.25,.444,.138)),HandMiddle=(_c(.268,.486,.113),_c(.267,.469,.117),_c(.261,.453,.12),_c(.253,.437,.12)),HandRing=(_c(.268,.485,.098),_c(.267,.469,.101),_c(.262,.454,.103),_c(.255,.44,.103)),
    HandPinky=(_c(.263,.484,.083),_c(.265,.47,.085),_c(.264,.457,.087),_c(.262,.444,.088)),HandThumb=(_c(.232,.515,.115),_c(.231,.496,.13),_c(.23,.483,.135),_c(.229,.47,.138)))
BRAZO=[0,57,2,59];PIERNA=[3,49,9,61,6,7,8,10,12,56,58,60,62];CABEZA=[24,31,46,35,33,50,29,51,28,38];CUELGA=[26,13,11,48,20,18,21,19,23];MOCHILA=[36,25,39,53,40]
def pesos(P,q,hu):
    n=len(P);D=np.zeros((n,len(hu)));id={h[0]:i for i,h in enumerate(hu)};b={h[0]:np.array(h[2:]) for h in hu};x,y,z=P.T;ax=np.abs(x);E=np.isin(q,BRAZO);L=np.isin(q,PIERNA)
    H=['Hips','Spine','Spine1','Spine2','Neck','Head'];T=np.stack([np.interp(y,[.575,.625,.69,.765,.84,.872],np.eye(6)[i]) for i in range(6)],1)
    pi=np.where(L,rampa(-y,-.53,-.43),0.);a=np.where(E,rampa(ax,.078,.122),0.)
    for l,s in(('Left',1),('Right',-1)):
        m=rampa(x*s,-.012,.012);B=lambda k:b[l+k]
        ro=rampa(-y,-B('Leg')[1]-.035,-B('Leg')[1]+.03);to=rampa(-y,-.085,-.05);de=rampa(z,.012,.045)*to
        for k,w in(('UpLeg',1-ro),('Leg',ro*(1-to)),('Foot',to*(1-de)),('ToeBase',de)):D[:,id[l+k]]+=pi*m*w
        U,F,Ha=B('Arm'),B('ForeArm'),B('Hand');u=lambda p,r:(r-p)/np.linalg.norm(r-p);co=rampa((P-F)@u(U,Ha),-.03,.026);mu=rampa((P-Ha)@u(F,B('HandMiddle1')),-.012,.014);A=a*(x*s>0)
        D[:,id[l+'Arm']]+=A*(1-co);D[:,id[l+'ForeArm']]+=A*co*(1-mu);D[:,id[l+'Hand']]+=A*co*mu
        h=rampa(ax,.03,.105)*rampa(y,.69,.77)*rampa(-y,-.86,-.82)*.65*(x*s>0)*(1-a);D[:,id[l+'Shoulder']]+=h;T*=(1-h/np.maximum(1-a,1e-6))[:,None]
        man=np.where((a>.99)&(mu>.99)&(x*s>0))[0];Q=P[man];best=np.full(len(man),9.);jj=np.zeros(len(man),int);tt=np.zeros(len(man))
        for d in('Thumb','Index','Middle','Ring','Pinky'):
            for i in(1,2,3):
                p,r=B(f'Hand{d}{i}'),B(f'Hand{d}{i+1}');v=r-p;t=np.clip((Q-p)@v/(v@v),-.6,1.2);e=np.linalg.norm(Q-p-v*np.clip(t,0,1)[:,None],axis=1);k=e<best;best[k]=e[k];jj[k]=id[f'{l}Hand{d}{i}'];tt[k]=t[k]
        w=rampa(tt,-.45,.35);pr=np.array([hu[k][0].endswith('1') for k in jj]);an=np.where(pr,id[l+'Hand'],jj-1);w=w*np.where(pr,rampa(-best,-.022,-.012),1)
        D[man]=0;D[man,jj]=w;D[man,an]+=1-w
    for i,k in enumerate(H):D[:,id[k]]+=T[:,i]*(1-pi)*(1-a)
    return D/np.maximum(D.sum(1,keepdims=True),1e-9),id
def prepara(P,q,I,hu,rojo,piezas,sueltas,tela):
    # rojo = vértices pintados de granate; así se separa el paño que cuelga de la mochila
    D,id=pesos(P,q,hu)
    def fija(l,**k):
        s=np.isin(q,l);D[s]=0
        for h,w in k.items():D[s,id[h]]=w
    fija(CABEZA,Head=1);fija([30],Neck=.6,Spine2=.4);fija([54],LeftArm=.7,LeftShoulder=.3);fija(MOCHILA,Spine1=.5,Spine2=.5);fija([16,4,14],Hips=.8,Spine=.2)
    x,y,z=P.T;s=q==1;k=rampa(-x[s],.075,.15)[:,None];r=np.zeros((s.sum(),len(hu)));r[:,id['RightArm']]=.8;r[:,id['RightShoulder']]=.2;t=np.zeros_like(r);t[:,id['Spine2']]=.55;t[:,id['RightShoulder']]=.45;D[s]=r*k+t*(1-k)
    for l,g in(('Right',[9,6]),('Left',[49,61])):fija(g,**{l+'Leg':.6,l+'UpLeg':.4}) # rodilleras
    J,W=cuatro(D);n=len(hu);telas=[]
    # el faldón de malla y los pantalones vienen unidos solo por la cintura: por debajo son piezas distintas
    T=I.reshape(-1,3);m=(q[T[:,0]]==3)&(y[T].max(1)<.54);c=piezas(P,T[m].ravel());v=np.unique(T[m]);malla=np.zeros(len(P),bool)
    for a in np.unique(c[v]):
        w=v[c[v]==a]
        if y[w].min()>.3:malla[w]=True
    f=malla|(q==5);telas.append(rodea('faldon',f,P,J,W,n,12,6,'Hips',.545,cierra=True,mezcla=.05,forma=.09));n+=72
    p=(q==36)&rojo&(y<.8);J2,W2=J.copy(),W.copy();telas.append({**tela('pano',p,P,J2,W2,n,4,6,'Spine2'),'forma':.14});une(J,W,p,J2[p],W2[p],rampa(y[p].max()-y[p],.01,.08))
    sueltas(P,np.where(f,999,q),J,W,[999],CUELGA,fijas=.3);ya=set(BRAZO+PIERNA+CABEZA+CUELGA+MOCHILA+[1,5,30,54,16,4,14])
    sueltas(P,q,J,W,[5],[k for k in range(q.max()+1) if k not in ya]);sueltas(P,q,J,W,[3],[7,8,10,12,56,58,60,62])
    return J,W,telas
