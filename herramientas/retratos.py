# Hace los retratos de los peleadores y las miniaturas de las arenas para las pantallas de selección, y salen a js/retratos.js
# Uso: python herramientas/retratos.py CARPETA_DE_FOTOS   (con el juego abierto en modo de depuración, como en laminas.py)
#   Las fotos que falten en la carpeta se toman del juego. Borra una foto para repetirla.
import sys,os,io,json,base64
import numpy as np,cv2
from PIL import Image
import laminas as L

# lugar, captura y cuadro, giro, distancia, y a qué altura sobre la cabeza y qué tan a un lado mira la cámara
CARAS={
'kaelor':('fuego','k_levanta',60,-1.2,1.15,.06,0),
'vornak':('hielo','v_idle',10,-1.9,1.6,.05,-.04),
'vaelen':('runa','e_idle',10,-1.2,1.1,.03,0),
'astrid':('peste','k_levanta',60,-1.9,1.05,.05,0),
'lobo':('umbria','k_levanta',60,-1.1,1.4,.03,0),
'lynk':('alba','k_idle',154,-1.2,1.05,.04,0),
'isolde':('torre','i_idle',20,-1.2,1.05,.03,0),
'paula':('fragua','p_guardia',10,-1.2,1.05,.03,0),
'maia':('hielo','m_guardia',10,-.75,1.05,.03,0),
'emma':('alba','em_guardia',10,-1.2,1.05,.03,0),
'voto':('sol','k_levanta',60,-1.95,1.75,.05,0),
}
LUZ={'kaelor':'0xff8030','vornak':'0x5fc0ff','vaelen':'0x8a5cff','astrid':'0x7ee040','lobo':'0x4aa8ff','lynk':'0xffc04a','isolde':'0xff9dbc','paula':'0xff7ac0','maia':'0xff4a5e','emma':'0xffe2a0','voto':'0xff5a1c'}
SITIOS={'fuego':(0,1.7,7.2,0,2.1),'hielo':(0,1.7,7.2,0,2.1),'runa':(0,1.7,7.2,0,2.1),'peste':(0,1.7,7.2,0,2.1),'sol':(0,1.7,7.2,0,2.1),'umbria':(0,1.7,7.2,0,2.1),'alba':(0,1.7,7.2,0,2.1),'torre':(0,1.7,7.2,0,2.1),'fragua':(0,1.6,6.6,0,1.95),'trueno':(0,1.6,6.9,0,2.15),'polilla':(-1.2,1.6,7.4,-1.2,2.15)}

def cara(t):
    lugar,clip,q,ry,d,al,la=CARAS[t]
    return """(()=>{const o={lugar:'%s',cam:[0,1.6,3],mira:[0,1.6,0],fov:30,luz:[.7,1.4,1.3,1],puntos:[[%s,7,%s,2,-.9,5],[0xffe2c0,2.2,%s,2.3,1.6,5]],
    pon(){const a=Tl.actor({t:'%s',clip:'%s',q:%d,x:0,ry:%s,sinSombra:1});a.G.updateMatrixWorld(true);const p=a.m.B.localToWorld(a.m.id.Head.p.clone());
      o.mira=[p.x+%s,p.y+%s,p.z];o.cam=[p.x+%s,p.y+%s,p.z+%s]}};return Tl.foto(o)})()"""%(lugar,LUZ[t],1 if ry<-1.57 else -1,-.8 if ry<-1.57 else .8,t,clip,q,ry,la,al,la,al+.06,d)
def sitio(a):
    x,y,z,mx,my=SITIOS[a];return "Tl.foto({lugar:'%s',cam:[%s,%s,%s],mira:[%s,%s,0],fov:34})"%(a,x,y,z,mx,my)

def pinta(n,js,w,h,mas):
    f=os.path.join(L.FOTOS,n+'.json')
    if not os.path.exists(f):
        r=L.ev('try{%s}catch(e){"ERR "+e.stack}'%js)
        if not r or r[:3]=='ERR':raise SystemExit('No salió %s: %s'%(n,r))
        open(f,'w').write(r)
    im=cv2.imdecode(np.frombuffer(base64.b64decode(json.loads(open(f).read())[0]),np.uint8),1).astype(np.float32)/255
    H,W=im.shape[:2];c=int(H*w/h);im=im[:,(W-c)//2:(W+c)//2];im=cv2.resize(im,(w*2,h*2),interpolation=cv2.INTER_AREA)
    p=np.percentile(im.max(2),88);im=im**float(np.clip(np.log(mas)/np.log(max(p,.05)),.5,1)) if p<mas else im
    o=L.pincel(im,2);o+=(o-cv2.GaussianBlur(o,(0,0),2.2))*.8 # menos pincel que en las láminas: se ven pequeñas
    o=np.clip(L.curva(np.clip(o,0,1.2),**L.TONOS['']),0,1);o=o*.75+(o*o*(3-2*o))*.25
    o=cv2.resize(o,(w,h),interpolation=cv2.INTER_AREA);b=io.BytesIO();Image.fromarray((o[...,::-1]*255).round().astype(np.uint8)).save(b,'WEBP',quality=84,method=6)
    open(os.path.join(L.FOTOS,n+'.webp'),'wb').write(b.getvalue());return'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()

if __name__=='__main__':
    R={'cara_'+t:pinta('cara_'+t,cara(t),260,260,.62) for t in CARAS};R.update({'sitio_'+a:pinta('sitio_'+a,sitio(a),384,216,.55) for a in SITIOS})
    f=os.path.join(L.JUEGO,'js','retratos.js');open(f,'w',newline='\n').write('// Retratos y miniaturas de las pantallas de selección. Los hace herramientas/retratos.py\nconst RETRATOS=%s;\n'%json.dumps(R,separators=(',',':')));print(os.path.getsize(f)//1024,'KB')
