# Pinta las láminas de los vídeos: el juego posa las escenas (laminas_taller.js y laminas_tomas.js), aquí se les da pincel y color
# y salen a laminas/<video>.js, cada una con su mapa de fondo para que la cámara se mueva dentro del cuadro.
# Uso: python herramientas/laminas.py CARPETA_DE_FOTOS [video ...]
#   pip install opencv-python numpy pillow websocket-client
#   Las fotos que falten en la carpeta se toman del juego: ábrelo antes con la variable OATH_DEPURAR=9333. Borra una foto para repetirla.
import os,sys,io,json,base64,urllib.request
import numpy as np,cv2
from PIL import Image
AQUI=os.path.dirname(os.path.abspath(__file__));JUEGO=os.path.dirname(AQUI);AN,AL=1600,714
VOCES=json.loads(open(os.path.join(JUEGO,'js','voces.js'),encoding='utf8').read().split('VOCES=',1)[1].rstrip(';\n'))

# Qué lámina entra en cada línea del narrador. Dentro de una línea, 'nombre@n' entra con su subtítulo n
GUION={
'intro':['rey','escriba','encadenado','doce','pozo','renglon','ardiendo','cuatro','r_kaelor r_vornak@1 r_vaelen@2 r_astrid@3','altar'],
'kaelor':['solo','tumbas corona_f@1','arde','luna_k','camina'],
'kaelor_fin':['frente','alza','no','apagado','primavera'],
'vornak':['guarda','pan','prende','bajo','suelta'],
'vornak_fin':['sopla','luna_v','deshielo','brote','pan2'],
'vaelen':['mano','trato','rostro','sellada','tinta'],
'vaelen_fin':['falsa','lee','ultima','sueltalos','espejo'],
'astrid':['ataudes','piedad','entra','cambia reino@1','fiebre balas@1'],
'astrid_fin':['duerme','marcha','agua','lampara','fila'],
'lobo':['hondura','manada','rastro','erguido','olfato'],
'lobo_fin':['sin_presa','mano_baja','baja','a_sus_pies','juntos'],
'lynk':['puerta','guardia','senal','se_van campana@1','parte'],
'lynk_fin':['vuelve','espera','sube','relevo','descansa'],
'isolde':['campanera','promesa','once cuenta@2','duda','carga'],
'isolde_fin':['colina','lapida','cuelga','toca','boda'],
'paula':['fragua','botas','altar_p','carro','gira'],
'paula_fin':['salon','palabra','vals_p','velada','estrella'],
'maia':['tambores','cerezo','oeste','clavada','dos_filos'],
'maia_fin':['cuenta_m','trueno','aguacero','devuelve','rosa'],
'emma':['cumbre_e','minuto','faro_e','tejado_rojo','cocina'],
'emma_fin':['oscuro_e','alto_e','unica','bandada','abuela'],
'juramento':['j_frase','j_altar','j_puerta','j_linea j_arrasa@1','j_solo j_levanta@1 j_sale@2'],
'juramento_fin':['f_inclina','f_pide','f_escribe f_hasta@2','f_sentado f_puerta@2','f_alba f_nieve@1'],
'voto':['sigue','voto_kaelor voto_vornak voto_vaelen voto_astrid voto_lobo voto_lynk voto_isolde voto_paula voto_maia voto_emma'], # del final entra solo el guerrero que juega
}

FOTOS=sys.argv[1];os.makedirs(FOTOS,exist_ok=True);ws=None
def ev(js):
    global ws
    if not ws:
        import websocket
        q=[p for p in json.load(urllib.request.urlopen('http://127.0.0.1:9333/json')) if p['type']=='page' and 'Cinders' in p['title']][0]
        ws=websocket.create_connection(q['webSocketDebuggerUrl'],suppress_origin=True,max_size=None)
        ev('J.manual=true;window.requestAnimationFrame=()=>0;1')
        for f in('taller','tomas'):ev(open(os.path.join(AQUI,'laminas_%s.js'%f),encoding='utf8').read()+';1')
    ws.send(json.dumps({'id':1,'method':'Runtime.evaluate','params':{'expression':js,'returnByValue':True}}))
    while 1:
        r=json.loads(ws.recv())
        if r.get('id')==1:return r['result']['result'].get('value')
def foto(n):
    f=os.path.join(FOTOS,n+'.json')
    if not os.path.exists(f):
        r=ev("Tl.foto(TOMAS['%s']())"%n)
        if not r:raise SystemExit('No salió la foto '+n)
        open(f,'w').write(r)
    im,z,w,h,tono=json.loads(open(f).read())
    z=np.frombuffer(base64.b64decode(z),np.uint8).reshape(h,w,2).astype(np.float32)
    return cv2.imdecode(np.frombuffer(base64.b64decode(im),np.uint8),1).astype(np.float32)/255,(z[...,0]+z[...,1]/255)/255*4,tono

# Pincel: cada punto toma el color del gajo más liso de los ocho que lo rodean, y el borde queda como de brochazo
def nucleos(r):
    y,x=np.mgrid[-r:r+1,-r:r+1].astype(np.float32);d=np.hypot(x,y);a=np.arctan2(y,x);g=np.exp(-d*d/(2*(r*.5)**2))*(d<=r+.3);K=[]
    for k in range(8):
        q=np.abs((a-k*np.pi/4+np.pi)%(2*np.pi)-np.pi);w=g*np.clip(1.5-q/(np.pi/8),0,1);w[r,r]=g[r,r];K.append(w/w.sum())
    return K
def pincel(im,r,q=8):
    num=np.zeros_like(im);den=np.zeros(im.shape[:2],np.float32)
    for k in nucleos(r):
        m=cv2.filter2D(im,-1,k);v=np.maximum(cv2.filter2D(im*im,-1,k)-m*m,0).sum(2)
        w=1/(1+(255*np.sqrt(v)/9)**q);num+=m*w[...,None];den+=w
    return num/den[...,None]
rng=np.random.default_rng(7)
def tela(h,w): # trama del lienzo y vetas de la brocha
    y,x=np.mgrid[0:h,0:w];t=np.sin(x*2.1)*np.sin(y*2.1)*.35
    n=cv2.GaussianBlur(rng.standard_normal((h,w)).astype(np.float32),(0,0),1.1);n/=n.std();v=cv2.GaussianBlur(rng.standard_normal((h,w)).astype(np.float32),(0,0),sigmaX=9,sigmaY=.9);v/=v.std()
    return (t+n*.5+v*.7).astype(np.float32)
TELA=tela(AL,AN)
def curva(im,s=(1,1,1),m=(1,1,1),a=(1,1,1),sat=1,luz=1): # reparte color entre sombras, medios y luces. Los tonos van en rojo, verde, azul
    L=(im@np.float32([.11,.59,.3]))[...,None];im=(L+(im-L)*sat)*luz
    p=np.clip(1-L*2.4,0,1);q=np.clip(L*1.8-.8,0,1);bgr=lambda c:np.float32(c[::-1]);return im*(p*bgr(s)+q*bgr(a)+(1-p-q)*bgr(m))
TONOS={'':dict(s=(.92,.95,1.08),a=(1.05,1,.93),sat=1.06),
'frio':dict(s=(.78,.95,1.2),m=(.74,.95,1.16),a=(.86,1,1.12),sat=.5,luz=1.08),
'ceniza':dict(s=(.95,.95,1.05),m=(1.04,.98,.93),a=(1.1,1,.88),sat=.5),
'alba':dict(s=(.98,.9,.98),m=(1.24,.98,.72),a=(1.22,1.02,.76),sat=.5,luz=1.12),
'tormenta':dict(s=(.76,.92,1.24),m=(.84,.97,1.14),a=(1.08,1.01,.92),sat=.66,luz=1.12),
'prado':dict(s=(.95,.98,1.02),m=(1.12,1.04,.8),a=(1.14,1.04,.84),sat=1.25,luz=1.1)}
def pinta(n):
    im,z,tono=foto(n);im=cv2.resize(im,(AN,AL),interpolation=cv2.INTER_AREA)
    # las tomas muy oscuras suben un poco, sin tocar los negros
    p=np.percentile(im.max(2),88);g=np.clip(np.log(.42)/np.log(max(p,.05)),.62,1) if p<.42 else 1;im=im**float(g)
    borde=cv2.GaussianBlur(im,(0,0),1.6)
    a=pincel(im,7);b=pincel(im,3)
    # la brocha gruesa manda en los fondos y la fina donde hay dibujo
    L=cv2.cvtColor(borde,cv2.COLOR_BGR2GRAY);e=np.hypot(cv2.Sobel(L,-1,1,0),cv2.Sobel(L,-1,0,1));e=cv2.GaussianBlur(np.clip(e*3.2,0,1),(0,0),3)[...,None]
    o=a*(1-e)+b*e
    o+=(o-cv2.GaussianBlur(o,(0,0),2.2))*.75 # filo de pincel seco
    L=cv2.cvtColor(np.clip(o,0,1),cv2.COLOR_BGR2GRAY);D=cv2.GaussianBlur(L,(0,0),1)-cv2.GaussianBlur(L,(0,0),2.4);o*=(1-np.clip(-D*9,0,.42))[...,None] # tinta en los contornos
    o=curva(np.clip(o,0,1.2),**TONOS[tono])
    y,x=np.mgrid[-1:1:AL*1j,-1:1:AN*1j];o*=(1-.36*np.clip((x*x*.8+y*y*.7)-.35,0,1)**1.2)[...,None].astype(np.float32)
    o*=(1+TELA*(.022+.03*np.clip(L*1.5,0,1)*(1-L)))[...,None]
    o=np.clip(o,0,1);o=o*(1-.12)+(o*o*(3-2*o))*.12
    # fondo: 1 cerca, 0 lejos. Lo cercano se ensancha un poco para que su borde no se estire
    z=cv2.dilate(z,np.ones((5,5)));u,v=np.percentile(z,4),np.percentile(z,99);z=np.clip((z-u)/max(v-u,1e-3),0,1)**.7
    z=cv2.GaussianBlur(cv2.resize(z,(400,179),interpolation=cv2.INTER_AREA),(0,0),1.4)
    def guarda(a,q):f=io.BytesIO();Image.fromarray(a).save(f,'WEBP',quality=q,method=6);return f.getvalue()
    return guarda((o[...,::-1]*255).round().astype(np.uint8),80),guarda((z*255).astype(np.uint8),70)

if __name__=='__main__':
    sal=os.path.join(JUEGO,'laminas');os.makedirs(sal,exist_ok=True);tot=0
    for v in sys.argv[2:] or GUION:
        L=[]
        for i,linea in enumerate(GUION[v]):
            for s in linea.split():
                n,_,k=s.partition('@');t=VOCES[v]['l'][i];a,z=pinta(n)
                e={'n':n,'t':round(t['s'][int(k)][0]-.3,2) if k else t['t'],'i':base64.b64encode(a).decode(),'z':base64.b64encode(z).decode()}
                L.append(e);open(os.path.join(FOTOS,n+'.webp'),'wb').write(a)
        f=os.path.join(sal,v+'.js');open(f,'w',newline='\n').write('Relato.llega(%s,%s);\n'%(json.dumps(v),json.dumps(L,separators=(',',':'))));tot+=os.path.getsize(f);print(v,len(L),os.path.getsize(f)//1024,'KB',flush=True)
    print(tot//1024,'KB')
