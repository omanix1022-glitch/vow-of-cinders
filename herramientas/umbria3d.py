# Junta las piezas del bosque sin sol (salidas de umbria_blender.py) en js/modelos3d/umbria.js
# Uso: python herramientas/umbria3d.py
import base64,io,json,os,sys
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from plaza3d import malla,jpg,R
D=os.path.join(R,'assets','escenarios','bosque')
def pieza(n,hoja=False):
    z=np.load(os.path.join(D,f'exp_{n}.npz'));p,N,u,t,a=(z[k] for k in 'pnuta')
    if hoja: # las hojas no se dan sombra entre ellas: solo se oscurece el pie, y la luz les llega de arriba
        r=np.hypot(p[:,0],p[:,1]);h=p[:,2]/p[:,2].max();a=np.clip(h*1.1+r/r.max()*.7-.12,0,1);a=.42+.58*a if n[:3] in('pas','ace') else .12+.88*a;N=N*.75+np.array([0,0,1.])*.45;N/=np.linalg.norm(N,axis=1,keepdims=True)
    else:a=.3+.7*np.clip(a,0,1)
    return malla(p,N,u,a,t)
def abre(n,t=1024,m='RGB'):return Image.open(os.path.join(D,*n.split('/'))).convert(m).resize((t,t),Image.LANCZOS)
def webp(im,q=82):b=io.BytesIO();im.save(b,'WEBP',quality=q,exact=True,method=6);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def sangra(im): # el color de las hojas se extiende por debajo de lo transparente para que no salga borde oscuro
    x=np.asarray(im,float);a=x[...,3:]/255;c=x[...,:3]*a;w=a.copy();P=[(c,w)]
    while min(P[-1][0].shape[:2])>2:
        c,w=P[-1];h,l=c.shape[0]//2*2,c.shape[1]//2*2;f=lambda v:(v[:h:2,:l:2]+v[1:h:2,:l:2]+v[:h:2,1:l:2]+v[1:h:2,1:l:2])/4;P.append((f(c),f(w)))
    s=P[-1][0]/np.maximum(P[-1][1],1e-4)
    for c,w in P[-2::-1]:
        h,l=c.shape[:2];y=np.minimum(np.arange(h)//2,s.shape[0]-1);k=np.minimum(np.arange(l)//2,s.shape[1]-1);g=s[y][:,k];q=np.clip(w*3,0,1);s=c/np.maximum(w,1e-4)*q+g*(1-q)
    return Image.fromarray(np.concatenate([s.clip(0,255),x[...,3:]],2).astype('u1'))
def foto(n,alto):
    im=Image.open(os.path.join(D,f'foto_{n}.png')).convert('RGBA');return sangra(im.resize((round(im.width*alto/im.height),alto),Image.LANCZOS))
if __name__=='__main__':
    G={k:pieza(k,k[:3] in('hel','mat','pas','ace','ort')) for k in('helecho_a','helecho_b','helecho_c','helecho_d','mata_a','mata_c','tronco','tocon','piedra1','piedra2','piedra3','piedra4','piedra6','lobo',
        *('pasto_'+c for c in 'abcdef'),'acedera_a','acedera_b','acedera_e','ortiga_a','ortiga_b','rama_a','rama_b','rama_c','tronco2','raiz','tocon2')};X={}
    for k,t,q in(('bark_brown_02',1024,80),('forrest_ground_01',1024,80),('mossy_rock',1024,78),('mud_forest',1024,78)):
        n={'bark_brown_02':'u_corteza','forrest_ground_01':'u_musgo','mossy_rock':'u_roca','mud_forest':'u_barro'}[k]
        X[n]=jpg(abre(f'tex/{k}/d.jpg',t),q);X[n+'_n']=jpg(abre(f'tex/{k}/n.jpg',t),74)
        if n!='u_corteza' and n!='u_roca':X[n+'_r']=jpg(abre(f'tex/{k}/r.jpg',512),70)
    for k,n,t in(('dead_tree_trunk_02','u_tronco',1024),('rock_moss_set_01','u_piedras',1024),('tree_stump_01','u_tocon',768)):
        X[n]=jpg(abre(f'{k}/textures/{k}_diff_1k.jpg',t),78);X[n+'_n']=jpg(abre(f'tex/{k}_n.jpg',t),74)
    for k,n in(('fern_02','u_helecho'),('shrub_02','u_mata')):
        im=abre(f'{k}/textures/{k}_diff_1k.jpg');im.putalpha(abre(f'{k}/textures/{k}_alpha_1k.png',m='L'));X[n]=webp(sangra(im),80)
    for k,n,t in(('grass_medium_01','u_pasto',1024),('shrub_sorrel_01','u_acedera',512),('nettle_plant','u_ortiga',512)):
        im=abre(f'{k}/textures/{k}_diff_1k.jpg',t);im.putalpha(abre(f'{k}/textures/{k}_alpha_1k.png',t,'L'));X[n]=webp(sangra(im),80)
    for k,d,n,t in(('dry_branches_medium_01','dry_branches_medium_01_diff_1k.jpg','u_ramas',512),('dead_tree_trunk','dead_tree_trunk_diff_1k.jpg','u_tronco2',1024),('tree_stump_02','tree_stump_02_diff_1k.jpg','u_tocon2',768),('pine_roots','pine_roots_a_diff_1k.png','u_raiz',512)):
        X[n]=jpg(abre(f'{k}/textures/{d}',t),78);X[n+'_n']=jpg(abre(f'tex/{k}_n.jpg',t),74)
    for k,h in(('abeto_a',1280),('abeto_b',1024),('abeto_c',1024),('joven_a',896),('joven_b',896),('joven_c',768),('rama_a',384),('rama_b',384),('rama_c',384)):X['u_'+k]=webp(foto(k,h))
    f=os.path.join(R,'js','modelos3d','umbria.js');open(f,'w',encoding='utf8').write('// Hecho por herramientas/umbria3d.py. Autores y licencias en CREDITS.txt\nconst UMBRIA3D='+json.dumps(G,separators=(',',':'))+';\nObject.assign(TEXTURAS,'+json.dumps(X)+');\n')
    print(os.path.getsize(f)//1024,'KB',{k:len(v)//1024 for k,v in X.items()})
    s=Image.new('RGB',(2400,1000),(110,120,110));x=0
    for k in('abeto_a','abeto_b','abeto_c','joven_a','joven_b','joven_c','rama_a','rama_b','rama_c'):
        i=foto(k,900 if k[0]!='r' else 300);i.thumbnail((400,900));s.paste(i,(x,20),i);x+=i.width-20
    if len(sys.argv)>1:s.save(sys.argv[1],quality=88)
