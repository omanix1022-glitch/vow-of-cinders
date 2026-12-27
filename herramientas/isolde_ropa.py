# Telas de Isolde: el velo con su capa corta, y la falda abierta en cuatro paños. El esqueleto ya viene en el modelo.
import numpy as np
from ropa import rampa,rodea,une
VELO=[71,29];FALDA=[19,176,22,178,128,129];BLANDO=VELO+FALDA+[34,13,0,229]
CARA=[141,151,134,153,154,170,171,172,160,163];CUERO=[83,52,168]
METAL=[k for k in range(246) if k not in VELO+FALDA+CARA+CUERO]
def prepara(P,q,J,W,n,tela,sueltas):
    y,z=P[:,1],P[:,2];telas=[rodea('falda',np.isin(q,FALDA),P,J,W,n,12,7,'Hips',.55,cierra=True,mezcla=.03,forma=.07)];n+=84
    v=np.isin(q,VELO)&(y<.82)&(z<-.03);J2,W2=J.copy(),W.copy();telas.append({**tela('velo',v,P,J2,W2,n,7,9,'Spine2'),'forma':.12});une(J,W,v,J2[v],W2[v],rampa(.82-y[v],0,.06)*rampa(-z[v],.03,.05))
    fijas=set(BLANDO+CARA+[52,83]);l=[k for k in range(q.max()+1) if k not in fijas and y[q==k].max()<.64 and y[q==k].min()>.4 and np.abs(P[q==k][:,0]).max()<.17]
    sueltas(P,q,J,W,[13,52]+FALDA,l,fijas=.06);return telas
