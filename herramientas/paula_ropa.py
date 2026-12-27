# Telas de Paula: la falda con sus aberturas y la melena. El esqueleto ya viene en el modelo.
# El torso, la cara, el pelo, los brazos y la falda son una sola pieza soldada: se separan por sitio, por isla de textura y por color.
import numpy as np
from ropa import rampa,rodea,une
CUERPO=1;PANTALON=32
def islas(I,n): # trozos de malla unidos por sus índices: el pelo tiene los suyos, distintos de los del peto
    I=I.reshape(-1,3);par=np.arange(n);E=np.vstack([I[:,:2],I[:,1:]])
    while True:
        a,b=par[E[:,0]],par[E[:,1]];m=np.minimum(a,b);x=par.copy();np.minimum.at(x,a,m);np.minimum.at(x,b,m);x=x[x]
        if (x==par).all():return np.unique(par,return_inverse=True)[1]
        par=x
def melena(P,I,t): # islas castañas y oscuras de detrás de la cabeza
    u=islas(I,len(P));c=np.maximum(np.bincount(u),1);m=lambda v:np.bincount(u,v)/c;r,b=m(t[:,0]),m(t[:,2]);y0=np.full(len(c),9.);y1=-y0;x1=np.zeros(len(c))
    np.minimum.at(y0,u,P[:,1]);np.maximum.at(y1,u,P[:,1]);np.maximum.at(x1,u,np.abs(P[:,0]))
    return((r>b*1.22)&(r<92)&(y0>.69)&(y1>.745)&(x1<.135)&((m(P[:,2])<-.03)|(y0>.815)))[u]
def prepara(P,q,I,t,J,W,n,cabeza,tela,sueltas):
    x,y,z=P.T;pelo=melena(P,I,t);bajo=[k for k in range(q.max()+1) if k!=PANTALON and y[q==k].max()<.47 and y[q==k].min()>.34 and np.abs(x[q==k]).max()<.17 and (q==k).sum()<30]
    J[pelo]=cabeza;W[pelo]=[1,0,0,0] # el pelo es de la cabeza, no de los hombros
    telas=[rodea('falda',(q==CUERPO)&(np.abs(x)<.2)|np.isin(q,bajo),P,J,W,n,12,6,'Hips',.532,cierra=True,mezcla=.03,forma=.07)];n+=72
    v=pelo&(y<.87)&(z<-.02);J2,W2=J.copy(),W.copy();telas.append({**tela('melena',v,P,J2,W2,n,5,6,'Head'),'forma':.1});une(J,W,v,J2[v],W2[v],rampa(.87-y[v],0,.07)*rampa(-z[v],.02,.045))
    l=[k for k in range(q.max()+1) if k not in(CUERPO,PANTALON) and k not in bajo and y[q==k].max()<.64 and y[q==k].min()>.36 and np.abs(x[q==k]).max()<.19]
    sueltas(P,q,J,W,[CUERPO],l,fijas=.2);return telas,pelo|(q==PANTALON)|(y>.795)&(np.abs(x)<.1)
