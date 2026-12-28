# La cara de Maia, llevada a su dibujo: ajusta la forma por puntos, le da su propio trozo de textura (al pie del atlas) y proyecta el retrato de frente.
# El retrato es referencias/Maia, the Thunderous Stray/ligeros/cara4.png: el dibujo recortado en (352,112) y ampliado cuatro veces.
import numpy as np,cv2
from PIL import Image
from maia_ropa import PELO
E=7000;CX,CY=450,500;ALTO=.885;K=1.83 # píxeles de trabajo por unidad del modelo; K = píxeles de trabajo por píxel del retrato
CARA,OJOS=0,[59,69];LADO=1024 # la franja nueva mide LADO de alto bajo el atlas de 4096
px=lambda P:np.stack([CX+P[:,0]*E,CY-(P[:,1]-ALTO)*E],1)
al_retrato=lambda X:np.stack([322.7+(X[:,0]-CX)/K,347+(X[:,1]-512.5)/K],1)
ss=lambda x,a,b:(lambda u:u*u*(3-2*u))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
# puntos del modelo -> dónde los tiene el dibujo (píxeles de trabajo)
PUNTOS=[((450,725),(450,746)),((378,695),(362,700)),((524,695),(531,700)),((340,826),(325,849)),((565,826),(573,849)),((450,825),(449,843)),((450,872),(449,895)),((450,795),(449,814)),((450,1004),(449,1026)),
    ((208,849),(188,849)),((695,849),(715,849)),((142,720),(130,720)),((760,720),(770,720)),((275,950),(274,958)),((630,950),(631,958))]
FIJOS=[(283,513),(617,512),(193,513),(707,513),(352,533),(552,533),(218,520),(682,520),(283,550),(617,550),(283,480),(617,480),(375,440),(525,440),(230,405),(670,405),(450,600),(450,512),(450,400),(450,150),(250,250),(650,250),
    (100,400),(800,400),(10,500),(890,500),(20,650),(880,650),(80,720),(822,720),(100,1150),(800,1150),(450,1180),(450,-50),(-150,900),(1050,900),(-200,400),(1100,400)]
def rbf(A,D):
    f=lambda r:r*r*np.log(r+1e-9);n=len(A);r=np.linalg.norm(A[:,None]-A[None],axis=2);M=np.zeros((n+3,n+3));M[:n,:n]=f(r)+np.eye(n)*30;M[:n,n]=1;M[:n,n+1:]=A;M[n,:n]=1;M[n+1:,:n]=A.T
    w=np.linalg.solve(M,np.vstack([D,np.zeros((3,D.shape[1]))]))
    return lambda X:f(np.linalg.norm(X[:,None]-A[None],axis=2))@w[:n]+w[n]+X@w[n+1:]
def lisas(P,T): # normales suaves por posición
    i=np.unique(np.round(P,5),axis=0,return_inverse=True)[1].ravel();n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);S=np.zeros((i.max()+1,3))
    for k in range(3):np.add.at(S,i[T[:,k]],n)
    S/=np.linalg.norm(S,axis=1,keepdims=True)+1e-12;return S[i]
def trama(XY,Z,T,W,H,atr): # dibuja triángulos y reparte atr por píxel; gana la Z mayor
    zb=np.full((H,W),-1e9);out=np.zeros((H,W,atr.shape[1]),np.float32);tri=np.full((H,W),-1)
    for i,t in enumerate(T):
        a,b,c=XY[t];x0,y0=np.maximum(0,np.floor(XY[t].min(0)-.5)).astype(int);x1,y1=np.minimum((W-1,H-1),np.ceil(XY[t].max(0)+.5)).astype(int);d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if x1<x0 or y1<y0 or abs(d)<1e-9:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));w1=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;w2=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;w=np.stack([1-w1-w2,w1,w2],2)
        z=w@Z[t];s=(w>=-1e-4).all(2)&(z>zb[y0:y1+1,x0:x1+1]);zb[y0:y1+1,x0:x1+1][s]=z[s];tri[y0:y1+1,x0:x1+1][s]=i;out[y0:y1+1,x0:x1+1][s]=(w@atr[t])[s]
    return out,tri
def lee(im,xy): # lectura bilineal
    h,w=im.shape[:2];x=np.clip(xy[...,0],0,w-1.001);y=np.clip(xy[...,1],0,h-1.001);i=x.astype(int);j=y.astype(int);a,b=x-i,y-j
    if im.ndim>2:a,b=a[...,None],b[...,None]
    return ((im[j,i]*(1-a)+im[j,i+1]*a)*(1-b)+(im[j+1,i]*(1-a)+im[j+1,i+1]*a)*b).astype(np.float32)
BORDE=[(344,142),(305,166),(268,188),(238,215),(212,245),(190,275),(170,295),(166,345),(152,395),(150,430),(158,470),(178,525),(214,574),(262,606),(322,617),(380,606),(428,574),(466,522),(486,465),(494,430),(490,395),(480,345),(474,295),(456,250),(432,212),(392,180)]
def retrato(ruta):
    # quita los mechones pintados (los del modelo son de verdad) y dice hasta dónde vale el dibujo
    a=np.asarray(Image.open(ruta).convert('RGB')).astype(np.uint8);h,w=a.shape[:2];lum=a.astype(float).mean(2)
    m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.array(BORDE)],255);rasgos=np.zeros((h,w),np.uint8)
    for x0,y0,x1,y1 in((172,280,290,372),(354,280,476,372),(268,430,372,478),(250,498,395,560)):rasgos[y0:y1,x0:x1]=1
    g=cv2.medianBlur(a,61).astype(float).mean(2);osc=((lum<g*.8)&(rasgos==0)&(m>0)).astype(np.uint8);osc=cv2.dilate(osc,np.ones((7,7),np.uint8))*(rasgos==0)
    cerca=cv2.dilate(m,np.ones((25,25),np.uint8))>0;b=cv2.inpaint(a,((osc>0)|(m==0)&cerca).astype(np.uint8)*255,5,cv2.INPAINT_TELEA)
    d=cv2.distanceTransform((m>0).astype(np.uint8),cv2.DIST_L2,5);return b.astype(float),ss(d,1,26)
def aplica(P,N,U,T,q,im,ruta):
    # devuelve posiciones nuevas, normales, uv, triángulos, la imagen con su franja y de qué vértice viejo sale cada uno
    A=np.array([p for p,_ in PUNTOS]+FIJOS,float);D=np.array([np.subtract(b,a) for a,b in PUNTOS]+[(0,0)]*len(FIJOS),float);X=px(P)
    s=(P[:,1]>.77)&(np.abs(P[:,0])<.14);w=ss(P[:,1],.785,.81)*ss(P[:,2],-.06,.01)*ss(-np.abs(P[:,0]),-.12,-.08);P2=P.astype(float).copy();V=np.zeros_like(X);V[s]=rbf(A,D)(X[s])*w[s,None];P2[:,0]+=V[:,0]/E;P2[:,1]-=V[:,1]/E
    # las orejas, más pegadas a la cabeza
    tope=np.interp(X[:,1],[460,720],[345,310])/E;ax=np.abs(P2[:,0]);or_=(q==CARA)&(ax>tope)&(X[:,1]>440)&(X[:,1]<740);P2[or_,0]=(np.sign(P2[:,0])*(tope+(ax-tope)*.6))[or_]
    N2=N+(lisas(P2,T)-lisas(P,T))*(w>0)[:,None];N2/=np.linalg.norm(N2,axis=1,keepdims=True)+1e-12
    # qué triángulos pasan a la franja: los de delante, y solo si nada los tapa en el desarrollo
    n=np.cross(P2[T[:,1]]-P2[T[:,0]],P2[T[:,2]]-P2[T[:,0]]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;C=P2[T].mean(1);ang=np.arctan2(C[:,0],C[:,2]+.02);fr=n[:,0]*np.sin(ang)+n[:,2]*np.cos(ang)
    ojo=np.isin(q[T[:,0]],OJOS)&(n[:,2]>.1);cara=(q[T[:,0]]==CARA)&(C[:,1]>.808)&(C[:,1]<.95)&(np.abs(ang)<1.35)&(fr>.12)
    F=np.stack([520+np.arctan2(P2[:,0],P2[:,2]+.02)*340,(.955-P2[:,1])*6800],1);r=np.hypot(P2[:,0],P2[:,2]+.02) # desarrollo cilíndrico
    for _ in range(3):
        L=np.where(cara)[0];tr=trama(F,r,T[L],1044,LADO,np.zeros((len(P),1)))[1];gana=np.bincount(tr[tr>=0],minlength=len(L));a=F[T[L]];ar=np.abs((a[:,1,0]-a[:,0,0])*(a[:,2,1]-a[:,0,1])-(a[:,1,1]-a[:,0,1])*(a[:,2,0]-a[:,0,0]))/2;cara[L[gana<ar*.7-3]]=False
    O=F.copy() # y los dos ojos, al lado
    for k,o in enumerate(OJOS):
        v=q==o;c=P2[v].mean(0);O[v]=np.stack([1300+k*420+(P2[v][:,0]-c[0])*11000,200-(P2[v][:,1]-c[1])*11000],1)
    W,H=im.size;NH=H+LADO;U2=U.astype(float)%1;U2[:,1]*=H/NH;T2=T.copy();orig=[np.arange(len(P))];UU=[U2];base=len(P)
    for sel,G in((cara,F),(ojo,O)):
        v=np.unique(T[sel]);mapa=np.zeros(len(P),int);mapa[v]=base+np.arange(len(v));T2[sel]=mapa[T[sel]];orig.append(v);UU.append(np.stack([(G[v,0]+.5)/W,(H+G[v,1]+.5)/NH],1));base+=len(v)
    orig=np.concatenate(orig);UU=np.vstack(UU);P3,N3=P2[orig],N2[orig]
    a=np.asarray(im).astype(np.float32);todo=np.zeros((NH,W,3),np.float32);dib,vale=retrato(ruta)
    piel=lambda c:ss(c[...,0],70,110)*ss(c[...,0]/(c[...,1]+1),1.1,1.2)*ss(-c[...,0]/(c[...,1]+1),-2.1,-1.85)*ss(c[...,0]/(c[...,2]+1),1.15,1.3)
    # tono: la piel de siempre se lleva a la del dibujo, para que cuello, orejas y manos no desentonen
    R1=al_retrato(px(P2));m=(q==CARA)&(P2[:,2]>.02)&(N2[:,2]>.5)&(lee(vale,R1[None])[0]>.9);c0=lee(a,(U%1*[W,H]-.5)[None])[0][m];c1=lee(dib,R1[None])[0][m];k=piel(c0)>.8;ton=np.median(c1[k],0)/np.median(c0[k],0);print('  tono de la piel',ton.round(3))
    zona=np.zeros((H,W),np.uint8);sc=(q==CARA)&((P[:,1]>.79)&(np.abs(P[:,0])<.115)|(np.abs(P[:,0])>.27))
    for t in T[sc[T].all(1)]:cv2.fillPoly(zona,[np.round(U[t]%1*[W,H]).astype(np.int32)],255)
    z=(cv2.dilate(zona,np.ones((7,7),np.uint8))/255.*piel(a))[...,None];viejo=np.clip(a*(1-z)+a*ton*z,0,255).astype(np.float32)
    # las puntas del pelo que cayeron sobre piel en la textura vuelven a ser pelo
    pelo=np.zeros((H,W),np.uint8);tp=T[np.isin(q[T[:,0]],PELO)]
    for t in tp:cv2.fillPoly(pelo,[np.round(U[t]%1*[W,H]).astype(np.int32)],255)
    pelo[zona>0]=0;c=viejo[pelo>0];md=np.median(c,0);z=cv2.GaussianBlur((pelo/255.*ss(viejo[...,0],85,120)).astype(np.float32),(0,0),2)[...,None];viejo=viejo*(1-z)+(md+(viejo.mean(2,keepdims=True)-130)*.12)*z;todo[:H]=viejo
    # pinta la franja: posición y uv vieja de cada punto
    Tn=T2[cara|ojo];Z=np.where(np.isin(q[orig],OJOS),0,np.hypot(P3[:,0],P3[:,2]+.02));o,tr=trama(UU*[W,NH]-.5-[0,H],Z,Tn,2300,LADO,np.hstack([P3,N3,U[orig]%1]));hay=tr>=0
    R=al_retrato(px(o[...,:3].reshape(-1,3)));R[:,1]-=15*ss(-R[:,1],-275,-140) # la raya del pelo del dibujo está algo más arriba
    R=R.reshape(LADO,2300,2);col=lee(dib,R);al=lee(vale,R)*ss(o[...,5],.12,.42);esojo=np.zeros_like(hay);esojo[hay]=ojo[cara|ojo][tr[hay]];al[esojo]=1
    v=lee(viejo,o[...,6:8]*[W,H]-.5);c=v[300:500,590:720].copy();b=cv2.inpaint(np.clip(c,0,255).astype(np.uint8),cv2.dilate(((c.mean(2)<118)*255).astype(np.uint8),np.ones((9,9),np.uint8)),5,cv2.INPAINT_TELEA);k=np.zeros((200,130),np.float32);cv2.ellipse(k,(66,100),(30,62),0,0,360,1,-1);k=cv2.GaussianBlur(k,(0,0),9)[...,None];v[300:500,590:720]=c*(1-k)+b*k # sien: fuera las manchas de pelo pintado
    f=v*(1-al[...,None])+col*al[...,None];f[~hay]=0;h8=hay.astype(np.float32) # y rebosa el color fuera de los bordes, para que no haya costuras
    for _ in range(12):
        s=cv2.blur(f*h8[...,None],(3,3));c=cv2.blur(h8,(3,3));n8=(h8==0)&(c>1e-3);f[n8]=s[n8]/c[n8][:,None];h8[n8]=1
    md=np.median(f[hay],0);f[h8==0]=md;todo[H:]=md;todo[H:,:2300]=f
    return P3,N3,UU,T2,Image.fromarray(np.clip(todo,0,255).astype(np.uint8)),orig
