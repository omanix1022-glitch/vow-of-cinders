# Esqueleto y pesos para modelos que llegan sin ellos (Astrid), y telas que rodean el cuerpo (faldas y abrigos).
import numpy as np
rampa=lambda x,a,b:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
def cerca(P,Q,n=1):
    # Índice del punto de Q más próximo a cada punto de P
    r=np.empty(len(P),int)
    for i in range(0,len(P),400):r[i:i+400]=((P[i:i+400,None]-Q[None])**2).sum(2).argmin(1)
    return r
def cuatro(D):
    # De una matriz densa vértice × hueso a los cuatro pesos mayores
    J=np.argsort(-D,1)[:,:4];W=np.take_along_axis(D,J,1);return J,W/np.maximum(W.sum(1,keepdims=True),1e-9)
def densa(J,W,n):
    D=np.zeros((len(J),n));np.add.at(D,(np.repeat(np.arange(len(J)),4),J.ravel()),W.ravel());return D
def rodea(nom,sel,P,J,W,base,cols,filas,hueso,y1,centro=0.,tope=np.pi,cierra=False,mezcla=0.,**extra):
    # Tela alrededor del cuerpo. El ángulo se mide desde la espalda; tope = hasta dónde llega por cada lado
    s=sel&(P[:,1]<y1);Q=P[s];y0=Q[:,1].min();v=np.clip((y1-Q[:,1])/(y1-y0),0,1);t=np.arctan2(Q[:,0],-(Q[:,2]-centro));r=np.hypot(Q[:,0],Q[:,2]-centro);nod=[];fuera=[]
    pa=2*np.pi/cols if cierra else 2*tope/(cols-1);ini=-np.pi if cierra else -tope
    for f in range(filas):
        for c in range(cols):
            a=ini+c*pa;fv=f/(filas-1);dt=np.abs((t-a+np.pi)%(2*np.pi)-np.pi);k=np.argsort((dt*.12)**2+((v-fv)*(y1-y0))**2)[:24];q=r[k].mean();nod.append([round(float(x),5) for x in(np.sin(a)*q,y1-(y1-y0)*fv,centro-np.cos(a)*q)]);fuera.append([round(float(np.sin(a)),3),round(float(-np.cos(a)),3)])
    gu=(t-ini)/pa;gu=gu%cols if cierra else np.clip(gu,0,cols-1);gv=v*(filas-1);cu=np.minimum(gu.astype(int),cols-1 if cierra else cols-2);fv=np.minimum(gv.astype(int),filas-2);a=gu-cu;b=gv-fv;cd=(cu+1)%cols
    Jn=np.stack([base+fv*cols+cu,base+fv*cols+cd,base+(fv+1)*cols+cu,base+(fv+1)*cols+cd],1);Wn=np.stack([(1-a)*(1-b),a*(1-b),(1-a)*b,a*b],1);une(J,W,s,Jn,Wn,rampa(y1-Q[:,1],0,mezcla) if mezcla else None)
    print('  tela',nom,int(s.sum()),'vértices');return{'nombre':nom,'base':base,'cols':cols,'filas':filas,'hueso':hueso,'p':nod,'fuera':fuera,**({'cierra':True} if cierra else {}),**extra}
def une(J,W,s,Jn,Wn,k):
    # Cambia los pesos de s por los nuevos; con k < 1 conserva parte de los que había
    if k is None:J[s]=Jn;W[s]=Wn;return
    n=max(J.max(),Jn.max())+1;J[s],W[s]=cuatro(densa(J[s],W[s],n)*(1-k)[:,None]+densa(Jn,Wn,n)*k[:,None])

# Articulaciones de Astrid, medidas sobre el modelo. Lado izquierdo (+x); el derecho es su espejo
CENTRO=[('Hips',0,.555,-.005),('Spine',0,.605,-.008),('Spine1',0,.675,-.006),('Spine2',0,.745,-.01),('Neck',0,.83,-.018),('Head',0,.875,-.006),('HeadTop_End',0,1,.004)]
LADO=dict(UpLeg=(.056,.53,-.005),Leg=(.084,.272,-.02),Foot=(.095,.066,-.04),ToeBase=(.107,.018,.024),Toe_End=(.114,.016,.07),Shoulder=(.03,.8,-.016),Arm=(.1,.785,-.026),ForeArm=(.163,.648,-.03),Hand=(.212,.535,.0),
    HandIndex=((.24,.482,.038),(.2405,.466,.046),(.236,.45,.05),(.229,.433,.053)),HandMiddle=((.242,.48,.025),(.2415,.462,.031),(.235,.446,.034),(.228,.428,.037)),HandRing=((.24,.478,.012),(.236,.46,.016),(.231,.446,.02),(.224,.431,.023)),
    HandPinky=((.234,.476,-.001),(.23,.461,.002),(.226,.452,.005),(.221,.443,.008)),HandThumb=((.212,.515,.025),(.211,.497,.038),(.21,.48,.047),(.209,.461,.055)))
def esqueleto(orden,CENTRO=CENTRO,LADO=LADO):
    # orden = [(nombre, padre)] del esqueleto de Mixamo de otro personaje
    pos={n:(x,y,z) for n,x,y,z in CENTRO}
    for l,s in(('Left',1),('Right',-1)):
        for k,p in LADO.items():
            for i,q in enumerate(p if isinstance(p[0],tuple) else [p]):pos[l+k+(str(i+1) if isinstance(p[0],tuple) else '')]=(s*q[0],q[1],q[2])
    return[[n,pa,*pos[n]] for n,pa in orden]
def pesos(P,c,hu,suaves):
    # Pesos por zonas: el cuerpo, la ropa pegada y las extremidades; las piezas sueltas copian a lo que tienen debajo
    n=len(P);D=np.zeros((n,len(hu)));id={h[0]:i for i,h in enumerate(hu)};b={h[0]:np.array(h[2:]) for h in hu};x,y,z=P.T;ax=np.abs(x)
    # columna
    H=['Hips','Spine','Spine1','Spine2','Neck','Head'];Y=[.56,.62,.69,.77,.85,.885]
    T=np.stack([np.interp(y,Y,np.eye(6)[i]) for i in range(6)],1)
    # piernas
    pi=rampa(-y,-.575,-.475)
    a=rampa(ax-np.interp(y,[.3,.5,.56,.6,.62,.69,.8,.86],[.175,.165,.15,.118,.112,.098,.082,.075]),-.016,.022)*(y>.4)
    for l,s in(('Left',1),('Right',-1)):
        m=rampa(x*s,-.01,.01);B=lambda k:b[l+k]
        ro=rampa(-y,-B('Leg')[1]-.032,-B('Leg')[1]+.032);to=rampa(-y,-.088,-.045);de=rampa(z,.0,.034)*to
        for k,w in(('UpLeg',1-ro),('Leg',ro*(1-to)),('Foot',to*(1-de)),('ToeBase',de)):D[:,id[l+k]]+=pi*m*w
        # brazo
        U,F,Ha=B('Arm'),B('ForeArm'),B('Hand');u=lambda p,q:(q-p)/np.linalg.norm(q-p);co=rampa((P-F)@u(U,Ha),-.022,.022);mu=rampa((P-Ha)@u(F,B('HandMiddle1')),-.014,.012);A=a*(x*s>0)
        D[:,id[l+'Arm']]+=A*(1-co);D[:,id[l+'ForeArm']]+=A*co*(1-mu);D[:,id[l+'Hand']]+=A*co*mu
        # el hombro acompaña al brazo
        h=rampa(ax,.025,.1)*rampa(y,.7,.78)*rampa(-y,-.86,-.82)*.65*(x*s>0)*(1-a);D[:,id[l+'Shoulder']]+=h;T*=(1-h/np.maximum(1-a,1e-6))[:,None]
        # dedos: cada uno sigue la cadena de huesos más próxima
        man=np.where((a>.99)&(mu>.99)&(x*s>0))[0];Q=P[man];best=np.full(len(man),9.);jj=np.zeros(len(man),int);tt=np.zeros(len(man))
        for d in('Thumb','Index','Middle','Ring','Pinky'):
            for i in(1,2,3):
                p,q=B(f'Hand{d}{i}'),B(f'Hand{d}{i+1}');v=q-p;t=np.clip((Q-p)@v/(v@v),-.6,1.2);e=np.linalg.norm(Q-p-v*np.clip(t,0,1)[:,None],axis=1);k=e<best;best[k]=e[k];jj[k]=id[f'{l}Hand{d}{i}'];tt[k]=t[k]
        w=rampa(tt,-.45,.35);primero=np.array([hu[k][0].endswith('1') for k in jj]);an=np.where(primero,id[l+'Hand'],jj-1);w=w*np.where(primero,rampa(-best,-.02,-.011),1)
        D[man]=0;D[man,jj]=w;D[man,an]+=1-w
    for i,k in enumerate(H):D[:,id[k]]+=T[:,i]*(1-pi)*(1-a)
    return D/np.maximum(D.sum(1,keepdims=True),1e-9),id
