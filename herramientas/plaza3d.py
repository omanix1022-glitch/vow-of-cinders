# Convierte las casas y la estatua de la plaza (exportadas de Blender a assets/escenarios/plaza) en js/modelos3d/plaza.js
# Uso: python -I herramientas/plaza3d.py     Las casas usan las texturas del juego; la estatua lleva la suya, de piedra.
import base64,io,json,os
import numpy as np
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));D=os.path.join(R,'assets','escenarios','plaza')
GR=['pared','viga','tabla','teja','muro','pizarra','vid']
b64=lambda a:base64.b64encode(a.tobytes()).decode()

def malla(p,n,u,a,t):
    p=np.stack([p[:,0],p[:,2],-p[:,1]],1);n=np.stack([n[:,0],n[:,2],-n[:,1]],1)
    us=np.unique(t);q=np.concatenate([p[us]*2000,n[us]*30,u[us]*800,a[us,None]*24],1).round().astype(np.int32)
    _,pri,inv=np.unique(q,axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
    o=np.full(len(p),-1);o[us]=inv;v=us[pri];t=o[t];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]
    P,N,U=p[v],n[v],u[v]
    mn,um=P.min(0),U.min(0);tm=np.maximum(P.max(0)-mn,1e-6);ut=np.maximum(U.max(0)-um,1e-6)
    assert len(v)<65536
    return dict(min=mn.round(5).tolist(),tam=tm.round(5).tolist(),umin=um.round(5).tolist(),utam=ut.round(5).tolist(),
        P=b64(((P-mn)/tm*65535).round().astype('<u2')),N=b64((N*127).round().clip(-127,127).astype('i1')),
        U=b64(((U-um)/ut*65535).round().astype('<u2')),A=b64((a[v]*255).round().clip(0,255).astype('u1')),I=b64(t.astype('<u2')))

def casa(nom):
    z=np.load(os.path.join(D,'exp_'+nom+'.npz'));p,n,u,t,g=(z[k] for k in 'pnutg');a=.42+.58*np.clip(z['a']*1.25,0,1);s={}
    for i,k in enumerate(GR):
        T=t[g==i]
        if not len(T):continue
        if k=='pizarra': # cada losa con su tono; las de una misma losa comparten el desfase de la textura
            c=np.abs(np.sin(np.floor(p[:,2]*2.6)*12.9+np.floor(p[:,0]*1.9+np.floor(p[:,2]*2.6)%2*.5)*78.2)*43758.5)%1;a=np.where(np.isin(np.arange(len(p)),T),a*(.68+.32*c),a)
        if k=='vid':
            c=p[T].mean(1);e=np.arange(len(T)) # los cristales que se tocan o casi forman una ventana y se encienden juntos
            for _ in range(len(T)):
                f=np.array([e[(np.linalg.norm(p[T].reshape(-1,1,3)-p[T[i]][None],axis=2).min(1).reshape(-1,3).min(1)<.16)].min() for i in range(len(T))])
                if (f==e).all():break
                e=f
            h=np.abs(np.sin(c[e][:,0]*12.9+c[e][:,2]*37.7)*43758.5)%1
            for kk,m in(('vid',h<.5),('vid2',h>=.5)):
                if m.any():s[kk]=malla(p,n,u,np.ones(len(p)),T[m])
        else:s[k]=malla(p,n,u,a,T)
    print(nom,{k:len(base64.b64decode(v['I']))//6 for k,v in s.items()});return s

def ruido(p,f,sem=0):
    q=p*f+sem;i=np.floor(q).astype(np.int64);w=q-i;w=w*w*(3-2*w);r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):
                h=((i[...,0]+a)*374761393+(i[...,1]+b)*668265263+(i[...,2]+c)*2147483647+(i[...,0]+a)*(i[...,1]+b)*1274126177)&0xffffffff
                h=((h^(h>>13))*1274126177)&0xffffffff;h=(h^(h>>16))/4294967295
                r=r+h*(w[...,0] if a else 1-w[...,0])*(w[...,1] if b else 1-w[...,1])*(w[...,2] if c else 1-w[...,2])
    return r
suav=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def piedra():
    ab=lambda k:np.asarray(Image.open(os.path.join(D,'bake_'+k+'.png')).convert('RGB').resize((1024,1024),Image.LANCZOS),float)/255
    P=np.load(os.path.join(D,'bake_pos.npy'))[...,:3].astype(float);N=np.load(os.path.join(D,'bake_no.npy'))[...,:3]*2-1.
    ao=ab('ao')[...,0];alb=ab('c').mean(-1)
    fb=sum(ruido(P,f,i*17.3)*k for i,(f,k) in enumerate([(5,.4),(12,.28),(31,.2),(80,.12)]))
    gr=ruido(P,190,3)
    ch=ruido(P*[1,1,.07],34,9)*.65+ruido(P*[1,1,.1],80,4)*.35 # churretes: ruido estirado de arriba abajo
    c=np.array([.47,.475,.43])*(.62+.62*fb+.16*(gr-.5))[...,None]
    c*=(.8+.55*np.clip(alb*1.6,0,1))[...,None]                 # queda algo del claroscuro de la ropa
    osc=suav(.5,.72,ch)*suav(.5,-.1,N[...,2]);c*=(1-.5*osc)[...,None]
    cl=suav(.56,.72,ruido(P*[1,1,.09],27,40))*suav(.55,-.1,N[...,2]);c=c*(1-.3*cl)[...,None]+np.array([.62,.64,.56])*(.3*cl)[...,None]
    arr=suav(.35,.85,N[...,2]+(fb-.5)*.8);c=c*(1-.55*arr)[...,None]+np.array([.7,.71,.64])*(.55*arr*(.7+.5*gr))[...,None] # lo que cae encima
    mu=suav(.5,.78,ruido(P,6,71)*.55+ruido(P,17,13)*.3+ruido(P,45,5)*.2+.35*(1-ao)+.18*N[...,2]-.12*(P[...,2]-.5));c=c*(1-.75*mu)[...,None]+np.array([.23,.27,.13])*(.75*mu*(.6+.7*gr))[...,None]
    c*=(.2+.8*np.clip(ao*1.15,0,1)**1.2)[...,None]
    return Image.fromarray((np.clip(c,0,1)*255).astype('u1'))
def jpg(im,q):
    b=io.BytesIO();im.convert('RGB').save(b,'JPEG',quality=q,optimize=True);return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()

if __name__=='__main__':
    G={k:casa(k) for k in('lance','skod','kov','kovb')}
    z=np.load(os.path.join(D,'exp_medico.npz'));G['medico']={'medico':malla(z['p'],z['n'],z['u'],np.ones(len(z['p'])),z['t'])}
    c=piedra();c.save(os.path.join(D,'medico_piedra.png'))
    nn=Image.open(os.path.join(D,'bake_n.png')).convert('RGB').resize((1024,1024),Image.LANCZOS)
    s='// Hecho por herramientas/plaza3d.py. Autores y licencias en CREDITS.txt\nconst PLAZA3D='+json.dumps(G,separators=(',',':'))+';\nObject.assign(TEXTURAS,'+json.dumps({'medico':jpg(c,86),'medico_n':jpg(nn,84)})+');\n'
    f=os.path.join(R,'js','modelos3d','plaza.js');open(f,'w',encoding='utf8').write(s);print(os.path.getsize(f)//1024,'KB')
