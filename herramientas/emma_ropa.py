# Telas de Emma: la falda, la melena y las alas. El esqueleto ya viene en el modelo.
# El cuerpo, la falda y las piernas son una sola pieza soldada, y las alas vienen soldadas al pelo: se separan por isla de textura y por color.
import numpy as np
from ropa import rampa,rodea,une
from paula_ropa import islas
PELO=1;CUERPO=2;ALAS=[1577,4505,4456];COLAS=[15,197] # islas de las alas y las dos cintas que cuelgan de ellas
CENTRO=.06 # el cuerpo queda algo adelantado respecto al origen
alas=lambda P,q,I:np.isin(islas(I,len(P)),ALAS)|np.isin(q,COLAS)
def piernas(P,q,I,t): # la piel es más rojiza que la tela; lo que baja hasta el tobillo también es pierna
    u=islas(I,len(P));c=np.maximum(np.bincount(u),1);rat=np.bincount(u,t[:,0])/np.maximum(np.bincount(u,t[:,2]),1);z=np.bincount(u,P[:,2])/c;ym=np.zeros(len(c));np.maximum.at(ym,u,P[:,1])
    return(q==CUERPO)&(P[:,1]<.56)&(((rat>1.1)&(z>0)|(ym<.13))[u])
def afina(P,pi,k=.34): # el muslo se estrecha bajo la falda para que no la atraviese al doblar la rodilla
    for s in(-1,1):
        v=pi&(P[:,0]*s>0)&(P[:,1]>.2);y=P[v,1];b=np.arange(.2,.58,.03)
        for e in(0,2):
            c=np.array([np.mean([P[v,e][np.abs(y-h)<.03].min(),P[v,e][np.abs(y-h)<.03].max()]) if (np.abs(y-h)<.03).any() else np.nan for h in b]);o=~np.isnan(c);P[v,e]+=(np.interp(y,b[o],c[o])-P[v,e])*k*rampa(y,.23,.31)
def prepara(P,q,I,t,J,W,n,cabeza,tela,sueltas):
    al=alas(P,q,I);pi=piernas(P,q,I,t);afina(P,pi);x,y,z=P.T;N=q.max()+1;ax=np.abs(x);m=lambda v:np.bincount(q,v,N)/np.maximum(np.bincount(q,minlength=N),1)
    r,b=m(t[:,0]),m(t[:,2]);cx=m(x);lo=np.array([P[q==k].min(0) for k in range(N)]);hi=np.array([P[q==k].max(0) for k in range(N)])
    mechon=[k for k in range(N) if k not in(PELO,CUERPO) and r[k]>b[k]*1.18 and r[k]<125 and lo[k,1]>.5 and np.abs([lo[k,0],hi[k,0]]).max()<.2 and hi[k,2]-lo[k,2]<.12]
    corona=[k for k in range(N) if k not in(PELO,CUERPO) and k not in mechon and lo[k,1]>.765 and np.abs([lo[k,0],hi[k,0]]).max()<.12]
    pelo=(q==PELO)&~al|np.isin(q,mechon+corona);J[pelo]=cabeza;W[pelo]=[1,0,0,0] # el pelo y la corona son de la cabeza, no de los hombros
    J[al]=0;W[al]=[1,0,0,0]
    bajo=[k for k in range(N) if k not in(PELO,CUERPO) and k not in COLAS and k not in mechon and hi[k,1]<.532 and lo[k,1]>.3 and np.abs([lo[k,0],hi[k,0]]).max()<.2]
    telas=[rodea('falda',(q==CUERPO)&~pi&(ax<.3)|np.isin(q,bajo),P,J,W,n,12,7,'Hips',.532,centro=CENTRO,cierra=True,mezcla=.03,forma=.07)];n+=84
    v=((q==PELO)&~al|np.isin(q,mechon))&(y<.87);s=np.isin(q,mechon)[v];J2,W2=J.copy(),W.copy();telas.append({**tela('melena',v,P,J2,W2,n,5,6,'Head'),'forma':.25,'tope':.12});une(J,W,v,J2[v],W2[v],rampa(.87-y[v],0,.07)*np.where(s,rampa(.8-y[v],0,.1),rampa(-z[v],-.005,.03)))
    l=[k for k in range(N) if k not in(PELO,CUERPO) and k not in COLAS+mechon+corona+bajo and hi[k,1]<.765 and lo[k,1]>.45 and np.abs([lo[k,0],hi[k,0]]).max()<.19]
    print('  mechones',len(mechon),'corona',len(corona),'adornos de la falda',len(bajo),'sueltas',len(l),'piernas',int(pi.sum()),'alas',int(al.sum()));sueltas(P,q,J,W,[CUERPO],l,fijas=.12);return telas,l+bajo+corona,al
