# Esqueleto, pesos y telas de Maia: llega de una pieza por zonas y sin huesos.
import numpy as np
from ropa import rampa,cuatro,rodea,une,cerca,densa
Z=np.array([0,0,.036]) # el cuerpo venía algo adelantado
_c=lambda *p:tuple(round(float(a-b),4) for a,b in zip(p,Z))
# Articulaciones medidas sobre el modelo. Lado izquierdo (+x); el derecho es su espejo
CENTRO=[('Hips',*_c(0,.51,.036)),('Spine',*_c(0,.56,.037)),('Spine1',*_c(0,.63,.037)),('Spine2',*_c(0,.7,.034)),('Neck',*_c(0,.782,.03)),('Head',*_c(0,.818,.038)),('HeadTop_End',*_c(0,1,.03))]
LADO=dict(UpLeg=_c(.054,.475,.036),Leg=_c(.083,.236,.035),Foot=_c(.09,.06,.022),ToeBase=_c(.1,.018,.085),Toe_End=_c(.108,.014,.132),Shoulder=_c(.032,.757,.028),Arm=_c(.106,.735,.028),ForeArm=_c(.205,.636,.03),Hand=_c(.285,.553,.05),
    HandIndex=(_c(.327,.521,.076),_c(.336,.503,.077),_c(.337,.49,.077),_c(.336,.477,.077)),HandMiddle=(_c(.33,.519,.061),_c(.338,.5,.061),_c(.339,.485,.061),_c(.337,.47,.061)),HandRing=(_c(.328,.518,.045),_c(.335,.5,.044),_c(.336,.486,.043),_c(.334,.472,.042)),
    HandPinky=(_c(.323,.518,.033),_c(.329,.504,.031),_c(.33,.493,.03),_c(.329,.482,.029)),HandThumb=(_c(.283,.532,.078),_c(.289,.514,.083),_c(.292,.501,.085),_c(.295,.487,.086)))
CUERPO=0;BOMBACHO=3;FALDAR=[2,71];SODE={'Right':[1,7,9,12,13],'Left':[101,115,116,117,119]};VAINAS=[68,91,73,76,96,100,102,103,109,32,40,44];PELO=[31,24,37,41,51,53,55,58,59,60,61,62,63,64,65,66,67,69,70,72,78,79,84,85,92]
METAL=[32,48,83] # el emblema y las hebillas; el rojo es laca (convertir.py)
def pesos(P,q,hu):
    n=len(P);D=np.zeros((n,len(hu)));id={h[0]:i for i,h in enumerate(hu)};b={h[0]:np.array(h[2:]) for h in hu};x,y,z=P.T;ax=np.abs(x);alto=np.array([y[q==k].max() for k in range(q.max()+1)])[q]
    E=(q==CUERPO)&(y>.45)&(y>np.interp(ax,[.1,.16,.2,.27],[.6,.58,.45,.4]));L=(q==BOMBACHO)|(alto<.3)
    H=['Hips','Spine','Spine1','Spine2','Neck','Head'];T=np.stack([np.interp(y,[.54,.59,.65,.73,.79,.82],np.eye(6)[i]) for i in range(6)],1)
    pi=np.where(L,rampa(-y,-.5,-.41),0.);a=np.where(E,rampa(ax+(y-.7)*.25,.078,.12)*rampa(-y,-.83,-.79),0.)
    for l,s in(('Left',1),('Right',-1)):
        m=rampa(x*s,-.01,.01);B=lambda k:b[l+k]
        ro=rampa(-y,-B('Leg')[1]-.03,-B('Leg')[1]+.03);to=rampa(-y,-.085,-.05);de=rampa(z,.012,.045)*to
        for k,w in(('UpLeg',1-ro),('Leg',ro*(1-to)),('Foot',to*(1-de)),('ToeBase',de)):D[:,id[l+k]]+=pi*m*w
        U,F,Ha=B('Arm'),B('ForeArm'),B('Hand');u=lambda p,r:(r-p)/np.linalg.norm(r-p);co=rampa((P-F)@u(U,Ha),-.026,.026);mu=rampa((P-Ha)@u(F,B('HandMiddle1')),-.012,.012);A=a*(x*s>0)
        D[:,id[l+'Arm']]+=A*(1-co);D[:,id[l+'ForeArm']]+=A*co*(1-mu);D[:,id[l+'Hand']]+=A*co*mu
        h=rampa(ax,.03,.1)*rampa(y,.65,.73)*rampa(-y,-.81,-.77)*.6*(x*s>0)*(1-a);D[:,id[l+'Shoulder']]+=h;T*=(1-h/np.maximum(1-a,1e-6))[:,None]
        # dedos: cada uno sigue la cadena de huesos más próxima
        man=np.where((a>.99)&(mu>.99)&(x*s>0))[0];Q=P[man];best=np.full(len(man),9.);jj=np.zeros(len(man),int);tt=np.zeros(len(man))
        for d in('Thumb','Index','Middle','Ring','Pinky'):
            for i in(1,2,3):
                p,r=B(f'Hand{d}{i}'),B(f'Hand{d}{i+1}');v=r-p;t=np.clip((Q-p)@v/(v@v),-.6,1.2);e=np.linalg.norm(Q-p-v*np.clip(t,0,1)[:,None],axis=1);k=e<best;best[k]=e[k];jj[k]=id[f'{l}Hand{d}{i}'];tt[k]=t[k]
        w=rampa(tt,-.45,.35);pr=np.array([hu[k][0].endswith('1') for k in jj]);an=np.where(pr,id[l+'Hand'],jj-1);w=w*np.where(pr,rampa(-best,-.02,-.011),1)
        D[man]=0;D[man,jj]=w;D[man,an]+=1-w
    for i,k in enumerate(H):D[:,id[k]]+=T[:,i]*(1-pi)*(1-a)
    return D/np.maximum(D.sum(1,keepdims=True),1e-9),id
def prepara(P,q,hu,tela):
    D,id=pesos(P,q,hu);x,y,z=P.T
    def fija(l,**k):
        s=np.isin(q,l);D[s]=0
        for h,w in k.items():D[s,id[h]]=w
    fija(PELO,Head=1);fija(VAINAS,Hips=.75,Spine=.25)
    for l,g in SODE.items():fija(g,**{l+'Arm':.6,l+'Shoulder':.4})
    fija([k for k in range(q.max()+1) if k not in PELO and .73<y[q==k].min()<.85 and (q==k).sum()<1100],Spine2=1) # tirantes y nudos de los hombros (por encima ya son orejas y peinado)
    fija([17,19,21,23,25,26,22,42,47,108],Spine1=1) # nudos del costado
    J,W=cuatro(D);n=len(hu);telas=[]
    # el faldar de láminas rojas y el de escamas que asoma debajo
    f=(q==CUERPO)&(np.abs(x)<.18)&(y<.56)&(y<np.interp(np.abs(x),[.1,.18],[.6,.5]))|np.isin(q,FALDAR);telas.append(rodea('faldar',f,P,J,W,n,12,6,'Hips',.548,cierra=True,mezcla=.03,forma=.11));n+=72
    v=np.isin(q,PELO)&(y<.88)&(z<-.02);J2,W2=J.copy(),W.copy();telas.append({**tela('melena',v,P,J2,W2,n,5,6,'Head'),'forma':.4,'tope':.1});une(J,W,v,J2[v],W2[v],rampa(.88-y[v],0,.07)*rampa(-z[v],.02,.045))
    return J,W,telas
