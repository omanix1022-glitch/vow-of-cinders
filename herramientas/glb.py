# Lector de animaciones GLB (Quaternius y KayKit, las dos CC0). Devuelve lo mismo que fbx.animacion, ya con los nombres
# y la pose de reposo de Mixamo, para que animaciones.py las trate igual. Lo usa animaciones.py.
import json,struct
import numpy as np
LADO={'Right':'r','Left':'l'}
UE={'Hips':'pelvis','Spine':'spine_01','Spine1':'spine_02','Spine2':'spine_03','Neck':'neck_01','Head':'Head'}
KK={'Hips':'hips','Spine':'spine','Spine1':'spine','Spine2':'chest','Neck':'chest','Head':'head'}
for l,s in LADO.items():
    UE.update({l+a:b+'_'+s for a,b in dict(Shoulder='clavicle',Arm='upperarm',ForeArm='lowerarm',Hand='hand',HandMiddle1='middle_01',HandIndex1='index_01',HandPinky1='pinky_01',UpLeg='thigh',Leg='calf',Foot='foot',ToeBase='ball').items()})
    KK.update({l+a:b+'.'+s for a,b in dict(Shoulder='chest',Arm='upperarm',ForeArm='lowerarm',Hand='hand',HandMiddle1='handslot',UpLeg='upperleg',Leg='lowerleg',Foot='foot',ToeBase='toes').items()})
    KK[l+'Shoulder']='chest'
_mem={}
def leer(ruta):
    if ruta not in _mem:
        b=open(ruta,'rb').read();l=struct.unpack('<I',b[12:16])[0];_mem[ruta]=json.loads(b[20:20+l]),b[28+l:]
    return _mem[ruta]
def acc(g,bin,i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0)
    return np.frombuffer(bin,'<f4',a['count']*n,o).reshape(-1,n).astype(float)
def mat(q):
    x,y,z,w=(q/np.linalg.norm(q,axis=-1,keepdims=True)).T
    return np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],1).reshape(-1,3,3)
def mundo(ruta,clip,fps=60):
    # Giro y posición de cada nodo en el mundo, a fps cuadros por segundo
    g,bin=leer(ruta);nd=g['nodes'];an=next(a for a in g['animations'] if a['name']==clip);pa={c:i for i,q in enumerate(nd) for c in q.get('children',[])}
    sam=[(acc(g,bin,s['input'])[:,0],acc(g,bin,s['output'])) for s in an['samplers']];n=int(round(max(s[0][-1] for s in sam)*fps))+1;tt=np.arange(n)/fps
    can={(c['target']['node'],c['target']['path']):sam[c['sampler']] for c in an['channels']};W={};P={}
    def pon(i):
        if i in W:return
        p=pa.get(i)
        if p is not None:pon(p)
        t=np.repeat(np.array(nd[i].get('translation',[0,0,0.]))[None],n,0);q=np.repeat(np.array(nd[i].get('rotation',[0,0,0,1.]))[None],n,0)
        if(i,'translation') in can:a,b=can[i,'translation'];t=np.stack([np.interp(tt,a,b[:,k]) for k in range(3)],1)
        if(i,'rotation') in can:
            a,b=can[i,'rotation'];b=b.copy()
            for k in range(1,len(b)):
                if b[k]@b[k-1]<0:b[k]*=-1
            q=np.stack([np.interp(tt,a,b[:,k]) for k in range(4)],1)
        R=mat(q)
        if p is None:W[i],P[i]=R,t
        else:W[i]=W[p]@R;P[i]=P[p]+np.einsum('nij,nj->ni',W[p],t)
    for i in range(len(nd)):pon(i)
    ix={q.get('name'):i for i,q in enumerate(nd)};return{k:W[i] for k,i in ix.items()},{k:P[i] for k,i in ix.items()},n
un=lambda v:v/np.linalg.norm(v)
def marco(d,l): # ejes: d, lo que l tiene de perpendicular, y su cruz
    d=un(d);l=un(l-d*(l@d));return np.stack([d,l,np.cross(d,l)],1)
def arco(a,b): # giro más corto de a hasta b
    a,b=un(a),un(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def animacion(ruta,clip,ref):
    kk='KayKit' in ruta;Wt,Pt,_=mundo(ruta,'T-Pose' if kk else 'A_TPose');W,P,n=mundo(ruta,clip);return pasa(KK if kk else UE,W,P,n,Wt,Pt,ref,ruta,kk)
def pasa(N,W,P,n,Wt,Pt,ref,ruta,kk=False): # N = nombre de cada hueso; W, P = animación; Wt, Pt = pose de reposo
    ir=ref['nombres'].index;P0,W0=ref['P0'],ref['W0'];t=lambda b:Pt[N[b]][0]
    e=(P0[ir('Hips')][1]-P0[ir('LeftFoot')][1])/(t('Hips')[1]-t('LeftFoot')[1]);y0=P0[ir('LeftFoot')][1]-t('LeftFoot')[1]*e
    if t('LeftToeBase')[2]<t('LeftFoot')[2]:raise ValueError(ruta+' no mira hacia +z')
    noms=[b for b in ref['nombres'] if b in N];A=np.zeros((n,len(noms),3,3));B=np.zeros((n,len(noms),3))
    for i,b in enumerate(noms):
        C=np.eye(3);l=b[:5] if b.startswith('Right') else 'Left';p=lambda c:P0[ir(l+c)];q=lambda c:t(l+c)
        for a,z in(('Arm','ForeArm'),('ForeArm','Hand'),('UpLeg','Leg'),('Leg','Foot')):
            if b==l+a:C=arco(p(z)-p(a),q(z)-q(a))
        if b==l+'Hand':
            nd=np.array([0,0,1.]) if kk else q('HandIndex1')-q('HandPinky1') # KayKit no tiene dedos: en su pose en T la palma mira al suelo
            C=marco(q('HandMiddle1')-q('Hand') if not kk else q('Hand')-q('ForeArm'),nd)@marco(p('HandMiddle1')-p('Hand'),p('HandIndex1')-p('HandPinky1')).T
        A[:,i]=W[N[b]]@Wt[N[b]][0].T@C@W0[ir(b)];B[:,i]=P[N[b]]*e+[0,y0,0]
    return dict(nombres=noms,W=A,P=B,n=n)
