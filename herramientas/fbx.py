# Lector mínimo de animaciones FBX binarias (las de Mixamo). Lo usa animaciones.py.
import struct,zlib
import numpy as np
SEG=46186158000 # unidades de tiempo de FBX por segundo

def leer(ruta):
    b=open(ruta,'rb').read()
    if b[:20]!=b'Kaydara FBX Binary  ':raise ValueError(ruta+' no es FBX binario')
    v=struct.unpack_from('<I',b,23)[0];F,z=('<QQQB',25) if v>=7500 else ('<IIIB',13)
    def prop(o):
        t=chr(b[o]);o+=1
        if t in 'YCIFDL':
            f={'Y':'<h','C':'<b','I':'<i','F':'<f','D':'<d','L':'<q'}[t];return struct.unpack_from(f,b,o)[0],o+struct.calcsize(f)
        if t in 'SR':
            n=struct.unpack_from('<I',b,o)[0];return b[o+4:o+4+n],o+4+n
        n,e,c=struct.unpack_from('<III',b,o);o+=12;d={'f':'<f4','d':'<f8','l':'<i8','i':'<i4','b':'i1','c':'i1'}[t];q=np.dtype(d)
        if not e:c=n*q.itemsize
        q2=b[o:o+c];return np.frombuffer(zlib.decompress(q2) if e else q2,q,n),o+c
    def nodo(o):
        fin,n,_,l=struct.unpack_from(F,b,o)
        if not fin:return None,o+z
        o+=z;nom=b[o:o+l].decode();o+=l;P=[]
        for _ in range(n):x,o=prop(o);P.append(x)
        H=[]
        while o<fin:
            h,o=nodo(o)
            if h is None:break
            H.append(h)
        return(nom,P,H),fin
    o=27;R=[]
    while o<len(b):
        h,o=nodo(o)
        if h is None:break
        R.append(h)
    return R
hijos=lambda n,k:[h for h in n[2] if h[0]==k]
def props(n):
    return {q[1][0].decode():q[1][4:] for p in hijos(n,'Properties70') for q in p[2]}

def eje(a,k):
    c,s=np.cos(a),np.sin(a);M=np.zeros(a.shape+(3,3));i,j=(k+1)%3,(k+2)%3;M[...,k,k]=1;M[...,i,i]=c;M[...,j,j]=c;M[...,i,j]=-s;M[...,j,i]=s;return M
def euler(r): # grados, orden XYZ de FBX = Rz*Ry*Rx
    r=np.radians(np.asarray(r,float));return eje(r[...,2],2)@eje(r[...,1],1)@eje(r[...,0],0)

def animacion(ruta,fps=60):
    """Devuelve {nombres,padres,reposoR,reposoP,R[n,h,3,3],P[n,h,3]} en espacio del mundo (metros)."""
    R=dict((n[0],n) for n in leer(ruta));O=R['Objects'];con=[c[1] for c in R['Connections'][2]]
    mod={n[1][0]:n for n in O[2] if n[0]=='Model'};cn={n[1][0]:n for n in O[2] if n[0]=='AnimationCurveNode'};cu={n[1][0]:n for n in O[2] if n[0]=='AnimationCurve'}
    padre={};canal={};curvas={}
    for c in con:
        if c[0]==b'OO' and c[1] in mod and c[2] in mod:padre[c[1]]=c[2]
        if c[0]==b'OP' and c[1] in cn and c[2] in mod:canal.setdefault(c[2],{})[c[3].decode()]=c[1]
        if c[0]==b'OP' and c[1] in cu and c[2] in cn:curvas.setdefault(c[2],{})[c[3].decode()[-1]]=c[1]
    T=lambda k:hijos(k,'KeyTime')[0][1][0];Y=lambda k:hijos(k,'KeyValueFloat')[0][1][0]
    ts=[T(k) for k in cu.values()];t0=min((t[0] for t in ts),default=0);t1=max((t[-1] for t in ts),default=0);n=int(round((t1-t0)/SEG*fps))+1;tt=np.arange(n)/fps
    orden=[];hecho=set()
    def pon(i):
        if i in hecho:return
        if padre.get(i) in mod:pon(padre[i])
        hecho.add(i);orden.append(i)
    for i in mod:pon(i)
    ix={i:k for k,i in enumerate(orden)};nom=[mod[i][1][1].split(b'\0')[0].decode().split(':')[-1] for i in orden]
    W=np.zeros((n,len(orden),3,3));P=np.zeros((n,len(orden),3));W0=np.zeros((len(orden),3,3));P0=np.zeros((len(orden),3));pa=[]
    for k,i in enumerate(orden):
        q=props(mod[i]);g=lambda a:np.array([float(x) for x in q[a]]) if a in q else np.zeros(3)
        t,r,pre,pos=g('Lcl Translation'),g('Lcl Rotation'),euler(g('PreRotation')),euler(g('PostRotation'))
        def serie(nm,v):
            o=np.repeat(v[None],n,0)
            for e,kid in curvas.get(canal.get(i,{}).get(nm),{}).items():o[:,'XYZ'.index(e)]=np.interp(tt,(T(cu[kid])-t0)/SEG,Y(cu[kid]))
            return o
        L=pre@euler(serie('Lcl Rotation',r))@pos.T;L0=pre@pos.T;D=serie('Lcl Translation',t);j=ix.get(padre.get(i),-1);pa.append(j)
        if j<0:W[:,k],P[:,k],W0[k],P0[k]=L,D,L0,t
        else:W[:,k]=W[:,j]@L;P[:,k]=P[:,j]+np.einsum('nij,nj->ni',W[:,j],D);W0[k]=W0[j]@L0;P0[k]=P0[j]+W0[j]@t
    return dict(nombres=nom,padres=pa,W0=W0,P0=P0/100,W=W,P=P/100,n=n,lcl={m:props(mod[i]) for m,i in zip(nom,orden)})
