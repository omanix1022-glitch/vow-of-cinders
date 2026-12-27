# Prepara js/vfx.js: el fuego, las explosiones, el humo y las grietas de los paquetes de efectos.
# Uso: python herramientas/efectos.py   (lee assets/animaciones/vfx_extraido)
# La licencia de Cobalt VFX deja usarlos dentro del juego, pero no repartir las texturas: js/vfx.js va en el .exe y el .apk, nunca al repositorio.
import os,io,json,base64,numpy as np
from PIL import Image,ImageFilter
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));DE=os.path.join(RAIZ,'assets','animaciones','vfx_extraido')
SAL={}
lee=lambda n:Image.open(os.path.join(DE,n+'.png'))
gris=lambda n:lee(n).convert('RGB').convert('L')
def guarda(n,im,q=84):
    b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6);SAL[n]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode();print(n,im.size,len(b.getvalue())//1024,'KB')
def celdas(im,c,f):w,h=im.width//c,im.height//f;return[im.crop((x*w,y*h,x*w+w,y*h+h))for y in range(f)for x in range(c)]
def hoja(l,c,w,h):
    o=Image.new('L',(c*w,(len(l)+c-1)//c*h))
    for i,k in enumerate(l):o.paste(k.resize((w,h),Image.LANCZOS),(i%c*w,i//c*h))
    return o
# Llama: 80 cuadros en vaivén continuo, recortados a lo que ocupa el fuego
guarda('llama',hoja([k.crop((82,36,422,996))for k in celdas(lee('T_FB_Flame_16x5_04').getchannel('R'),16,5)],16,128,352),82)
# Explosión simulada: rojo = calor, verde = luz, azul = densidad
r,g,_,a=lee('T_CVX_ExplosionSim_8x8').convert('RGBA').split();guarda('boom',Image.merge('RGB',(r,g,a)),86)
# Humo: 16 nubes de polvo, 16 volutas y 16 piedras
guarda('humo',hoja([k for n in('Dust','ShadowWisps','Rocks')for k in celdas(gris(f'T_CVX_P_{n}_4x4'),4,4)],8,192,192),82)
# Marcas del piso y estallidos: grieta, quemadura, ola de polvo, piedra que revienta, dos soles y dos llamaradas
o=celdas(gris('T_CVX_P_Shockwave_2x2'),2,2);p=celdas(gris('T_CVX_P_RockBurst_2x2'),2,2);s=celdas(gris('T_CVX_P_SunBurst_2x2'),2,2);b=celdas(gris('T_CVX_P_Burst_2x2'),2,2)
guarda('grieta',gris('T_CVX_P_GroundCracks').resize((768,768),Image.LANCZOS),84)
guarda('varios',hoja([gris('T_CVX_P_Scorch'),o[0],p[1],p[2],s[1],s[3],b[0],b[1]],4,384,384),84)
# Anillos, uno por elemento: tañido, rayo, fuego, runa, sol, hielo, ondas y remolino
q4=lambda n:celdas(gris('T_CVX_P_'+n+'_2x2'),2,2)
ri,sr,an,gl,es,lv=map(q4,('Ripples','ShockRings','Rings','GlyphRings','StarBurst','LevelBurst'))
guarda('anillos',hoja([ri[0],sr[0],an[2],gl[0],gl[2],o[1],ri[1],gris('T_CVX_P_BlackHole')],4,384,384),82)
# Chispazos: rayo, tajo de luz, estrella, estrella fina, piedra, espiral, huella del rayo y círculo de alquimia
guarda('chispazos',hoja([gris('T_CVX_P_LightningFlash'),es[2],es[0],es[3],p[0],lv[2],gris('T_CVX_P_LightningScar'),gris('T_CVX_P_MagicCircle_Alchemy')],4,512,512),82)
# Arcos eléctricos y hojas: 16 dibujos cada uno
guarda('arcos',hoja(celdas(gris('T_CVX_P_Arcs_4x4'),4,4),4,192,192),80)
guarda('hojas',hoja(celdas(gris('T_CVX_P_Leaves_4x4'),4,4),4,128,128),84)
# Arena que corre a ras del suelo
guarda('arena',gris('T_CVX_P_SandStream').resize((1024,256),Image.LANCZOS),80)
open(os.path.join(RAIZ,'js','vfx.js'),'w',encoding='utf8').write('// Generado por herramientas/efectos.py. Texturas con licencia: no publicar suelto\nconst VFX='+json.dumps(SAL)+';\n')
