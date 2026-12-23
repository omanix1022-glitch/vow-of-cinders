# Genera las texturas de los escenarios (piedra, roca, nieve, corteza, vitrales, cielo) en js/texturas.js
# Uso: python herramientas/texturas.py [carpeta donde guardar también los .jpg]
import os,io,sys,json,base64
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
RAIZ=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');N=1024;az=np.random.default_rng(7)
Y,X=np.mgrid[0:N,0:N]/N
def ruido(b=2.,lo=1,hi=400,ex=1.,ey=1.,n=N,m=None):
    # ruido fractal que se repite sin costuras; ex/ey lo estiran
    m=m or n;fy=np.fft.fftfreq(n)[:,None]*n*ey;fx=np.fft.fftfreq(m)[None]*m*ex;f=np.hypot(fx,fy);a=np.where((f>=lo)&(f<=hi),np.maximum(f,1e-6)**(-b/2-.5),0)
    r=np.fft.ifft2(a*np.exp(2j*np.pi*az.random((n,m)))).real;return r/r.std()
def u01(a):lo,hi=np.percentile(a,[1,99]);return np.clip((a-lo)/(hi-lo),0,1)
def suave(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def lee(a,x,y):return a[np.floor(y*N).astype(int)%N,np.floor(x*N).astype(int)%N]
def worley(c,wx=0,wy=0):
    # distancia al punto más cercano y al segundo, e identificador de celda
    P=az.random((c,c,2));x=(X+wx)*c;y=(Y+wy)*c;ix=np.floor(x).astype(int);iy=np.floor(y).astype(int);d1=np.full((N,N),9.);d2=d1.copy();id=np.zeros((N,N),int)
    for j in(-1,0,1):
        for i in(-1,0,1):
            a=(ix+i)%c;b=(iy+j)%c;q=P[b,a];d=np.hypot(ix+i+q[...,0]-x,iy+j+q[...,1]-y);k=b*c+a
            m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));id=np.where(m,k,id);d1=np.where(m,d,d1)
    return d1,d2,id
def normal(h,k):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;n=np.stack([-gx,gy,np.ones_like(h)],-1);return n/np.linalg.norm(n,axis=-1,keepdims=True)*.5+.5
def desenfoque(a,s):
    f=np.exp(-2*(np.pi*s)**2*(np.fft.fftfreq(a.shape[0])[:,None]**2+np.fft.fftfreq(a.shape[1])[None]**2));return np.fft.ifft2(np.fft.fft2(a)*f).real
def oclusion(h,k=2.2):return np.clip(1-np.maximum(0,desenfoque(h,9)-h)*k-np.maximum(0,desenfoque(h,3)-h)*k*1.5,.15,1)
def color(t,*c):
    p=np.linspace(0,1,len(c));c=np.array(c,float);return np.stack([np.interp(t,p,c[:,i]) for i in range(3)],-1)
SAL={}
def guarda(nom,a,q=86,tam=None,modo='RGB'):
    im=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8),modo) if not isinstance(a,Image.Image) else a
    if tam:im=im.resize(tam,Image.LANCZOS)
    b=io.BytesIO();im.save(b,'JPEG',quality=q,subsampling=0 if nom.endswith('_n') else 2);SAL[nom]='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode();print(nom,len(b.getvalue())//1024,'KB')
    if len(sys.argv)>1:im.save(os.path.join(sys.argv[1],'tx_'+nom+'.jpg'))
def material(nom,col,h,rug,k,ao=2.2):guarda(nom,col/255*oclusion(h,ao)[...,None]);guarda(nom+'_n',normal(h,k),88);guarda(nom+'_r',rug,80,(512,512),'L')

def sillares(filas,anchos,junta,irreg):
    # piedras en hiladas: distancia al borde (m), y número de piedra
    w1,w2=ruido(2.2,2,60)*irreg,ruido(2.2,2,60)*irreg;x,y=(X+w1)%1,(Y+w2)%1;al=np.cumsum([0]+list(filas));al=al/al[-1];d=np.full((N,N),9.);id=np.zeros((N,N),int);k=1
    for f in range(len(filas)):
        n=anchos[f];c=np.cumsum([0]+list(az.uniform(.7,1.3,n)));c=c/c[-1];x2=(x+az.random())%1;m=(y>=al[f])&(y<al[f+1])
        for j in range(n):
            q=m&(x2>=c[j])&(x2<c[j+1]);dd=np.minimum(np.minimum(x2-c[j],c[j+1]-x2),np.minimum(y-al[f],al[f+1]-y));d=np.where(q,dd,d);id=np.where(q,k,id);k+=1
    return d-junta,id,k
def grietas(c,ancho,cuanto):
    w=ruido(2,3,120)*.012;v=ruido(2,3,120)*.012;a,b,_=worley(c,w,v);return suave(ancho,0,b-a)*suave(cuanto,cuanto+.5,ruido(2,1,8))

# --- losas del piso
fino=ruido(1.1,20,500);med=ruido(1.8,3,200);gr=ruido(2,1,6)
d,id,k=sillares([1,.8,1.15,.95],[3,4,3,4],.004,.0035);tono=az.random(k);inc=az.uniform(-1,1,(k,2))
borde=suave(-.002,.02+0*d,d+med*.0035);cr=np.maximum(grietas(5,.045,.25),grietas(11,.05,.9)*.7)
h=borde*.62+tono[id]*.10+(inc[id,0]*np.sin(2*np.pi*X)+inc[id,1]*np.sin(2*np.pi*Y))*.012+med*.028+fino*.012-cr*.28;pic=suave(1.5,2.6,ruido(1.4,30,160));h-=pic*.09
t=np.clip(.42+(tono[id]-.5)*.42+med*.10+fino*.035,0,1);c=color(t,(42,37,34),(92,84,77),(150,140,128));pol=suave(.35,0,borde)+suave(.3,1.6,gr+med*.4)*.45
c=c*(1-pol[...,None]*.75)+np.array([44,38,34])*pol[...,None]*.75;c*=(1-cr*.65)[...,None]
material('losa',c,h,np.clip(.58+(1-borde)*.3+pol*.3+fino*.05-suave(0,1.5,-gr)*.24,.2,1),7)
# --- muro de sillares
d,id,k=sillares([1]*6,[3,4,3,3,4,3],.0025,.0022);tono=az.random(k);fino=ruido(1.1,20,500);med=ruido(1.7,3,200)
borde=suave(-.001,.012,d+med*.003);cr=grietas(4,.03,.7);h=borde*.5+tono[id]*.16+med*.045+fino*.02-cr*.25-suave(1.4,2.4,ruido(1.4,25,140))*.12
esc=suave(-.2,1.8,ruido(2,1,60,ex=.14,ey=1.3)*.7+med*.3);t=np.clip(.45+(tono[id]-.5)*.35+med*.12+fino*.04,0,1);c=color(t,(48,43,40),(104,95,87),(158,147,134))
c*=(1-esc*.5)[...,None];c*=(1-cr*.6)[...,None];material('muro',c,h,np.clip(.82+med*.05,.4,1),6)
# --- roca
w=ruido(2.4,1,30)*.03;a,b,id=worley(6,w,np.roll(w,300,0));a2,b2,_=worley(17,w,np.roll(w,200,1));f=1-np.abs(ruido(2,2,300))/2;h=a*.55+a2*.18+f*.3+ruido(1.2,20,500)*.02-suave(.05,0,b-a)*.12
t=u01(f*.5+ruido(1.6,2,300)*.3);c=color(t,(40,37,35),(92,86,80),(146,138,128));material('roca',c,h,np.clip(.85+ruido(1.5,4,200)*.05,.4,1),6)
# --- nieve con tierra helada
g=ruido(2.2,2,40);gran=ruido(.6,60,500);du=ruido(2.6,2,20,ex=1,ey=1);h=u01(du)*.5+g*.05+gran*.006;tierra=suave(.75,1.7,ruido(1.9,2,120)-du*.25)
a,b,_=worley(26,g*.004,0);h=h*(1-tierra*.55)+tierra*(suave(.6,.1,a)*.16+ruido(1.3,10,400)*.02);c=color(u01(du*.6+g*.4),(150,172,190),(196,212,224),(226,235,241));suelo=color(u01(ruido(1.5,3,300)),(38,40,42),(66,67,68),(98,100,100))
c=c*(1-tierra[...,None]*.88)+suelo*tierra[...,None]*.88;c+=gran[...,None]*3;material('nieve',c,h,np.clip(.72-suave(.8,1.6,gran)*.35-tierra*.25,.15,1),5,1.4)
# --- corteza (la veta sube por el tronco)
w=ruido(2.2,2,40)*.02;r1=np.abs(ruido(1.7,3,260,ex=.55,ey=3.));r2=np.abs(ruido(1.6,8,400,ex=.6,ey=2.4));h=u01(np.minimum(r1,1.4))*.7+u01(np.minimum(r2,1.4))*.25+ruido(1.2,30,500)*.015
c=color(u01(h+ruido(2,1,30)*.05),(20,18,18),(62,56,53),(122,115,110));material('corteza',c,h,np.clip(.9-h*.1,.4,1),6)

# --- vitrales: vidrio con plomo; la tracería de piedra queda en negro
def vidrio(w,h,celdas,semilla):
    a=np.random.default_rng(semilla);P=a.random((celdas,2))*[w,h];y,x=np.mgrid[0:h,0:w];d1=np.full((h,w),1e9);d2=d1.copy();id=np.zeros((h,w),int)
    for k,p in enumerate(P):
        d=np.hypot(x-p[0],y-p[1]);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));id[m]=k;d1=np.where(m,d,d1)
    return suave(1.2,3.2,d2-d1),id,a
def pinta(id,a,pal,pes):
    n=id.max()+1;return np.array(pal,float)[a.choice(len(pal),n,p=pes)][id]*a.uniform(.55,1.15,n)[id][...,None]
S=1024;pl,id,a=vidrio(S,S,900,3);y,x=(np.mgrid[0:S,0:S]-S/2+.5)/(S/2);r=np.hypot(x,y);an=np.arctan2(y,x)
ORO=[(255,186,84),(246,134,40),(214,72,22),(150,28,16),(70,104,120)]
calor=pinta(id,a,ORO,[.34,.32,.2,.1,.04]);rojo=pinta(id,a,ORO,[.05,.15,.35,.35,.1])
pet=np.abs(((an/(2*np.pi)*12)%1)-.5)*2;zona=((r>.36)&(r<.66)&(pet>.45));c=np.where(zona[...,None],rojo,calor);c=np.where((r>.72)[...,None],rojo*.6+calor*.4,c)
nz=u01(ruido(2,1,200));c*=(.55+.75*nz)[...,None]*pl[...,None];c*=(1.25-.55*r)[...,None]
im=Image.new('L',(S,S),0);g=ImageDraw.Draw(im);C=S/2
def aro(q,e):g.ellipse([C-q*C,C-q*C,C+q*C,C+q*C],outline=255,width=int(e*C))
for q,e in((1.02,.07),(.70,.035),(.345,.035),(.15,.03)):aro(q,e)
for i in range(12):
    t=i*np.pi/6;g.line([C+.14*C*np.cos(t),C+.14*C*np.sin(t),C+.68*C*np.cos(t),C+.68*C*np.sin(t)],fill=255,width=13)
    for t2,q,ra in((t+np.pi/12,.585,.105),(t,.84,.135),(t+np.pi/12,.93,.05)):
        cx,cy=C+q*C*np.cos(t2),C+q*C*np.sin(t2);g.ellipse([cx-ra*C,cy-ra*C,cx+ra*C,cy+ra*C],outline=255,width=9)
tr=np.asarray(im.filter(ImageFilter.GaussianBlur(1)))/255.;c*=(1-tr)[...,None]
roto=suave(.95,1.35,ruido(1.7,3,60))*(r>.2);c=c*(1-roto[...,None])+np.array([255,205,140])*roto[...,None]*(1-tr)[...,None]*.55;guarda('roseton',np.clip(c/255,0,1)*(r<1)[...,None],86)
W,H=384,1024;pl,id,a=vidrio(W,H,420,5);c=pinta(id,a,ORO,[.36,.3,.2,.1,.04]);nz=np.resize(u01(ruido(2,1,200)),(H,W));yy=np.linspace(0,1,H)[:,None];c*=((.5+.7*nz)*(1.15-.6*yy)*pl)[...,None]
im=Image.new('L',(W,H),0);g=ImageDraw.Draw(im);g.line([W/2,240,W/2,H],fill=255,width=20);g.rectangle([0,0,W-1,H-1],outline=255,width=16)
for q in range(300,H,120):g.line([0,q,W,q],fill=255,width=6)
g.ellipse([W/2-92,120,W/2+92,304],outline=255,width=16);g.ellipse([W/2-44,168,W/2+44,256],outline=255,width=8)
for s in(-1,1):g.arc([W/2+s*92-92,270,W/2+s*92+92,560],180,360,fill=255,width=14)
tr=np.asarray(im.filter(ImageFilter.GaussianBlur(1)))/255.;roto=suave(.9,1.25,np.resize(ruido(1.7,3,60),(H,W)));c=c*(1-roto[...,None])+np.array([250,190,120])*roto[...,None]*.5;guarda('vitral',c/255*(1-tr)[...,None],86)

# --- cielo del bosque: luna rota, nubes, montañas y una fortaleza en ruinas
W,H=2048,1024;y,x=np.mgrid[0:H,0:W].astype(float);nb=lambda b,lo,hi,ex,ey:ruido(b,lo,hi,ex,ey,H,W)
LX,LY,R=1330,330,122;dl=np.hypot(x-LX,y-LY);c=color(y/H,(5,10,17),(11,25,37),(26,56,72),(48,88,104),(48,88,104));luz=np.exp(-dl/250)
est=(az.random((H,W))>.9994)*az.random((H,W));c+=np.asarray(Image.fromarray((est*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)))[...,None]*1.6
# disco con mares, cráteres y una grieta que lo parte
q=(x-LX)/R;p=(y-LY)/R;ro=np.hypot(q,p);z=np.sqrt(np.clip(1-ro**2,0,1));alt=np.zeros((H,W))
for i in range(230):
    a,b=az.uniform(0,6.283),np.sqrt(az.random())*.97;s=.012+.15*az.random()**5;cx,cy=b*np.cos(a),b*np.sin(a);e=np.hypot((q-cx)/max(.35,np.sqrt(1-b*b)),(p-cy))/s;alt+=s*(np.exp(-((e-1)/.22)**2)*.5-suave(1.05,.4,e)*.55)
alt+=nb(1.6,8,500,.5,1)*.007;gy,gx=np.gradient(alt);mares=suave(.1,1.2,nb(2.2,4,90,.5,1));l=.62+.3*z+(gx*-.7+gy*-.7)*8;l*=1-mares*.5;l*=.93+nb(1.2,20,500,.5,1)*.03
gri=np.abs(q*.86+p*.5-.18+nb(1.7,3,300,.5,1)*.028);corte=suave(.030,.012,gri*(1.25-.45*p));lado=(q*.86+p*.5>.18)
dis=suave(1.004,.985,ro)*(1-corte)*np.where((np.hypot(q-1.02,p-.42)<.34+nb(1.6,4,300,.5,1)*.03),0,1);disco=np.stack([l*226,l*238,l*244],-1);c=c*(1-dis[...,None])+disco*dis[...,None]
im=Image.new('L',(W,H),0);g=ImageDraw.Draw(im)
for i in range(46): # trozos que se desprenden
    a=az.uniform(-.25,.95);b=az.uniform(.95,1.75);s=az.uniform(2,13)*(1.9-b);cx,cy=LX+R*b*np.cos(a),LY+R*b*np.sin(a);t0=az.uniform(0,6);g.polygon([(cx+s*az.uniform(.6,1.2)*np.cos(t0+k*1.05),cy+s*az.uniform(.6,1.2)*np.sin(t0+k*1.05)) for k in range(6)],fill=int(az.uniform(110,215)))
tz=np.asarray(im)/255.;c=np.where(tz[...,None]>0,tz[...,None]*np.array([215,230,238])*(.75+.12*nb(1.5,30,400,.5,1))[...,None],c)
c+=(np.exp(-np.maximum(0,dl-R)/70)*.42*(1-dis)+luz*.5)[...,None]*np.array([84,132,152])
nub=nb(2.1,2,300,1.5,.6)+nb(1.8,6,400,1.2,.7)*.35;n1=suave(.1,1.9,nub)*suave(90,420,y+0*x);c=c*(1-n1[...,None]*.72)+(np.array([22,42,54])+np.array([150,190,205])*(luz*1.1)[...,None])*n1[...,None]*.72
def capa(per,col,niebla):
    global c;m=suave(-1.2,1.2,y-per);k=np.array(col,float)+np.clip((y-per)/260,0,1)[...,None]*np.array(niebla,float);c=c*(1-m[...,None])+k*m[...,None]
lin=lambda b,lo,hi:ruido(b,lo,hi,1,1,8,W)[0]
capa(np.tile(575+lin(2.4,2,240)*42-np.exp(-((np.arange(W)-420)/210)**2)*150,(H,1)),(30,56,70),(26,42,50))
per=640+lin(2.4,3,240)*20;p2=per.copy();e=np.arange(W) # fortaleza
def torre(cx,an,alto,pico):
    global p2;m=np.abs(e-cx)<an;p2=np.where(m,np.minimum(p2,650-alto-((e//5)%2)*5*(pico==0)-np.where(np.abs(e-cx)<an,(1-np.abs(e-cx)/an)*pico,0)),p2)
for t in((560,150,48,0),(470,17,150,54),(530,26,205,96),(590,14,130,0),(640,20,175,70),(700,13,92,0),(735,17,120,46),(405,12,84,30),(790,60,30,0)):torre(*t)
p2+=np.where(np.abs(e-590)<14,np.abs(e-583)*1.6,0);capa(np.tile(p2,(H,1)),(20,40,51),(34,56,66))
def bosque(base,alto,paso,col,nie):
    im=Image.new('L',(W,H),0);g=ImageDraw.Draw(im);xx=-20.
    while xx<W+20:
        hh=alto*az.uniform(.5,1.25);b=base+az.uniform(-8,8)
        if az.random()<.55: # abeto
            for k in range(9):
                f=k/9;wd=hh*.17*(f+.12)*az.uniform(.8,1.15);yy=b-hh*(1-f);g.polygon([(xx,yy-hh*.05),(xx-wd,yy+hh*.13),(xx+wd*az.uniform(.8,1.1),yy+hh*.13)],fill=255)
            g.line([xx,b-hh,xx,b+20],fill=255,width=max(1,int(hh*.02)))
        else:
            def rama(x0,y0,a,l,w,n):
                x1,y1=x0+np.cos(a)*l,y0+np.sin(a)*l;g.line([x0,y0,x1,y1],fill=255,width=max(1,int(w)))
                if n:[rama(x0+(x1-x0)*f,y0+(y1-y0)*f,a+az.uniform(-.85,.85),l*az.uniform(.45,.7),w*.55,n-1) for f in(.55,.8,1)]
            rama(xx,b+10,-1.57+az.uniform(-.1,.1),hh*.42,hh*.03,4)
        xx+=paso*az.uniform(.5,1.5)
    g.rectangle([0,base,W,H],fill=255);m=np.asarray(im.filter(ImageFilter.GaussianBlur(.7)))/255.;global c;k=np.array(col,float)+np.clip((y-base+alto*.8)/(alto*1.3),0,1)[...,None]*np.array(nie,float);c=c*(1-m[...,None])+k*m[...,None]
bosque(720,95,17,(19,37,47),(38,60,70));bosque(790,170,34,(12,25,33),(34,56,66));ban=suave(560,760,y)*suave(.0,1.6,nb(2.2,2,60,2.2,.5)+.4)*.4;c=c*(1-ban[...,None])+np.array([74,112,126])*ban[...,None];guarda('cielo',c/255,88)

# ===== Archivo Sellado y Plaza de la Peste: azar propio, para que tocar esto no cambie las de arriba
az=np.random.default_rng(11)
# --- adoquines con charcos
d,id,k=sillares([1]*15,[13,14,12,14,13,14,12,13,14,13,12,14,13,14,13],.0035,.0032);tono=az.random(k);fino=ruido(1.1,20,500);med=ruido(1.8,3,200)
borde=suave(-.004,.019,d+med*.0025);h=np.sqrt(borde)*.5+tono[id]*.13+med*.035+fino*.012;agua=suave(.55,.95,ruido(2.3,1,14)-tono[id]*.35-borde*.2);t=np.clip(.42+(tono[id]-.5)*.55+med*.09+fino*.04,0,1)
c=color(t,(38,38,32),(84,82,70),(138,134,116));mus=suave(.4,0,borde)*suave(-.4,1.2,ruido(2,1,20));c*=(1-suave(.35,0,borde)*.6)[...,None];c=c*(1-mus[...,None]*.7)+np.array([48,58,26])*mus[...,None]*.7
c*=(1-agua*.62)[...,None];h=h*(1-agua)+.42*agua;material('adoquin',c,h,np.clip(.62+(1-borde)*.25+fino*.05-agua*.58,.05,1),7)
# --- tablas viejas (la veta sube)
n=6;w=ruido(2.2,1,20)*.0016;xx=(X+w)*n;ip=np.floor(xx).astype(int)%n;fx=xx%1;tt=az.random(n);v=ruido(1.6,2,300,ex=.35,ey=6.);v2=ruido(1.2,20,500,ex=.4,ey=9.);bd=np.minimum(fx,1-fx);junta=suave(.0,.045,bd)
nudo=np.zeros((N,N))
for i in range(9):
    cx,cy=(az.integers(n)+az.uniform(.3,.7))/n,az.random();e=np.hypot((X-cx)*30,((Y-cy+.5)%1-.5)*13);nudo=np.maximum(nudo,np.exp(-e*e));v+=np.sin(e*7)*np.exp(-e*.55)*1.1
raja=suave(1.5,2.3,ruido(1.6,4,300,ex=.3,ey=8.));h=junta*.45+tt[ip]*.12+v*.045+v2*.022-raja*.2-nudo*.05
t=np.clip(.45+(tt[ip]-.5)*.4+v*.12+v2*.06,0,1);c=color(t,(34,27,21),(86,69,53),(142,120,95))*((1-raja*.6)*(1-nudo*.45)*(.35+.65*junta))[...,None]
for i in range(n):
    for y0 in(.06,.56):
        for q in(.25,.75):e=np.hypot(X-(i+q)/n,Y-y0);m=suave(.0062,.0045,e);c=c*(1-m[...,None])+np.array([30,26,24])*m[...,None];h+=m*.12
MIL=((768,768),(384,384))
def mediana(nom,col,h,rug,k,ao=2):guarda(nom,col/255*oclusion(h,ao)[...,None],82,MIL[0]);guarda(nom+'_n',normal(h,k),86,MIL[0]);guarda(nom+'_r',rug,78,MIL[1],'L')
mediana('tablas',c,h,np.clip(.8+v2*.05-t*.12,.4,1),5)
# --- revoque enfermo: manchas, chorreras y ladrillo a la vista
d,id,k=sillares([1]*18,[9]*18,.003,.002);tono=az.random(k);med=ruido(1.8,3,200);fino=ruido(1,30,500);cae=suave(.95,1.12,ruido(1.9,2,90));gr=grietas(4,.02,.2);br=suave(-.001,.006,d);hl=br*.25+tono[id]*.06+fino*.02;hy=.62+med*.03+fino*.008-gr*.12
cl=color(np.clip(tono[id]*.8+med*.1,0,1),(58,36,28),(98,62,46),(120,86,66))*(.4+.6*br)[...,None];cy=color(np.clip(.55+ruido(2,1,60)*.17+fino*.03,0,1),(92,86,64),(146,138,108),(186,178,146))
cho=suave(.1,1.9,ruido(1.7,2,200,ex=.12,ey=4.))*suave(-1,1.5,ruido(2,1,8));cy*=(1-cho*.55)[...,None];moho=suave(.7,2,ruido(2,1,50))[...,None]*.5;cy=cy*(1-moho)+np.array([62,70,36])*moho;cy*=(1-gr*.55)[...,None]
c=cy*(1-cae[...,None])+cl*cae[...,None];mediana('revoque',c,hy*(1-cae)+hl*cae,np.clip(.88+fino*.03,.4,1),5)
# --- tejas de pizarra en hiladas
f=12;m=10;yy=Y*f;iy=np.floor(yy).astype(int)%f;fy=yy%1;xx=X*m+(iy%2)*.5;ix=np.floor(xx).astype(int)%m;fx=xx%1;t0=az.random((f,m))[iy,ix];lar=.86+.14*az.random((f,m))[iy,ix]-.2*(np.abs(fx-.5)*2)**4;fuera=fy>lar
j=suave(0,.05,np.minimum(fx,1-fx));med=ruido(1.8,3,250);h=np.where(fuera,.05,(.25+fy*.55)*(.55+.45*j)+(t0-.5)*.16)+med*.025;t=np.clip(.4+(t0-.5)*.6+med*.1,0,1);c=color(t,(30,32,30),(66,70,66),(112,114,104))*((.3+.7*j)*np.where(fuera,.3,1))[...,None]
mus=suave(.5,1.7,ruido(2,1,60)+fy*.4);c=c*(1-mus[...,None]*.65)+np.array([66,76,32])*mus[...,None]*.65;mediana('tejas',c,h,np.clip(.72+mus*.2+med*.05,.3,1),6)
# --- lomos de libros: 16 columnas y 2 filas; las dos últimas son hojas y tapa
im=Image.new('RGB',(N,N));al=Image.new('L',(N,N),90);g=ImageDraw.Draw(im);ga=ImageDraw.Draw(al);PIEL=[(74,26,24),(28,52,56),(66,44,28),(30,28,32),(96,74,46),(52,34,66),(44,56,40),(112,96,70),(88,42,22),(34,40,62)];LATON=(176,136,66);mezcla=lambda c,k:tuple(int(min(255,v*k)) for v in c)
for q in range(32):
    x0,y0=(q%16)*64,(q//16)*512
    if q==30:
        for i in range(0,64,2):s=int(az.integers(-34,20));g.rectangle([x0+i,y0,x0+i+1,y0+511],fill=(150+s,134+s,102+s));ga.rectangle([x0+i,y0,x0+i+1,y0+511],fill=90+s)
        continue
    p=mezcla(PIEL[int(az.integers(len(PIEL)))],az.uniform(.75,1.2));g.rectangle([x0,y0,x0+63,y0+511],fill=p)
    if q==31:continue
    n=int(az.integers(3,6));ys=[int(512*(i+.9)/(n+.8)) for i in range(n)];osc=mezcla(p,.55);oro=LATON if az.random()<.75 else mezcla(p,1.7)
    for yb in ys:
        g.rectangle([x0,y0+yb-7,x0+63,y0+yb+7],fill=mezcla(p,1.15));ga.rectangle([x0,y0+yb-7,x0+63,y0+yb+7],fill=190)
        for s in(-12,12):g.line([x0,y0+yb+s,x0+63,y0+yb+s],fill=oro,width=2)
        g.line([x0,y0+yb+8,x0+63,y0+yb+8],fill=osc,width=2)
    for y1 in(6,498):g.rectangle([x0,y0+y1,x0+63,y0+y1+6],fill=oro if az.random()<.6 else osc)
    a0,b0=ys[0]+22,ys[1]-22 # título en runas
    if az.random()<.55:g.rectangle([x0+7,y0+a0,x0+56,y0+b0],fill=osc,outline=oro,width=2)
    for yr in range(a0+10,b0-14,22):g.line([x0+32,y0+yr,x0+32,y0+yr+14],fill=oro,width=3);g.line([(x0+int(az.integers(18,46)),y0+yr+int(az.integers(0,14))) for _ in range(3)],fill=oro,width=3)
    for i in range(1,n-1):
        cy=y0+(ys[i]+ys[i+1])//2;r=int(az.integers(6,13));cx=x0+32
        if az.random()<.5:g.ellipse([cx-r,cy-r,cx+r,cy+r],outline=oro,width=3)
        else:g.polygon([(cx,cy-r-4),(cx+r,cy),(cx,cy+r+4),(cx-r,cy)],outline=oro)
c=np.asarray(im).astype(float);h=np.asarray(al.filter(ImageFilter.GaussianBlur(3)))/255.;med=ruido(1.7,3,300);fino=ruido(1,40,500);gas=suave(.7,1.9,med);c=c*(.82+med*.13+fino*.05)[...,None]+gas[...,None]*np.array([34,26,18]);bx=np.minimum((X*16)%1,1-(X*16)%1);c*=(.45+.55*suave(0,.16,bx))[...,None]
mediana('lomos',c,h+med*.02+fino*.008,np.clip(.72+gas*.2-suave(120,190,c.max(-1))*.3,.25,1),5,0)
# --- cielo de la peste: sol enfermo tras el humo, tejados torcidos y la torre del reloj
W,H=2048,1024;y,x=np.mgrid[0:H,0:W].astype(float);LX,LY=1120,470;dl=np.hypot((x-LX)*.8,y-LY);dr=np.hypot(x-LX,y-LY);c=color(y/H,(20,24,17),(44,48,28),(92,92,46),(150,138,66),(128,112,56),(90,80,44));luz=np.exp(-dl/230)
nub=nb(2.1,2,300,1.8,.55)+nb(1.8,6,400,1.3,.7)*.35;c+=(luz*.75)[...,None]*np.array([190,190,92]);sol=suave(62,55,dr+nb(1.8,3,60,1,1)*1.5)[...,None]*.85;c=c*(1-sol)+np.array([252,244,176])*sol
n1=suave(-.1,1.8,nub)*suave(620,260,y);c=c*(1-n1[...,None]*.78)+(np.array([30,34,24])+np.array([170,164,80])*(luz*.9)[...,None])*n1[...,None]*.78
def humo(x0,y0,ancho):
    global c;s=np.clip((y0-y)/y0,0,1);eje=x0+s*260+np.sin(s*7+x0)*26*s;m=(np.exp(-((x-eje)/(ancho*(.25+s*2.6)))**2)*suave(0,.03,s)*suave(1,.45,s)*(.55+.4*nub.clip(-1,1.2)))[...,None]*.8;c=c*(1-m)+np.array([34,37,24])*m
def pueblo(base,e,col,nie,luces,torre=None):
    global c;im=Image.new('L',(W,H),0);g=ImageDraw.Draw(im);g.rectangle([0,base-22*e,W,H],fill=255);L=Image.new('L',(W,H),0);gl=ImageDraw.Draw(L);x0=-40.
    while x0<W+40:
        w=az.uniform(46,92)*e;hh=az.uniform(50,130)*e;inc=az.uniform(-9,9)*e;yb=base-hh;pico=w*az.uniform(.7,1.35)
        g.polygon([(x0,H),(x0+inc,yb),(x0+w+inc,yb),(x0+w,H)],fill=255);g.polygon([(x0+inc-7*e,yb+3),(x0+w*az.uniform(.35,.65)+inc*2,yb-pico),(x0+w+inc+7*e,yb+3)],fill=255)
        if az.random()<.6:cx=x0+w*az.uniform(.15,.8)+inc;g.rectangle([cx,yb-pico*.8,cx+8*e,yb],fill=255)
        if az.random()<.2:g.polygon([(x0+w*.3,yb-pico*.4),(x0+w*.5+inc*3,yb-pico-az.uniform(60,150)*e),(x0+w*.7,yb-pico*.4)],fill=255)
        for i in range(3):
            if az.random()<luces:wx,wy=x0+w*az.uniform(.2,.75)+inc,yb+hh*az.uniform(.15,.8);gl.rectangle([wx,wy,wx+5*e,wy+9*e],fill=int(az.uniform(120,255)))
        x0+=w*az.uniform(.72,1.05)
    if torre:
        cx,yt,a=torre;g.polygon([(cx-a,H),(cx-a*.92,yt),(cx+a*.92,yt),(cx+a,H)],fill=255);g.rectangle([cx-a*1.18,yt-10,cx+a*1.18,yt+8],fill=255);g.rectangle([cx-a*1.05,yt+a*2.5,cx+a*1.05,yt+a*2.5+9],fill=255);g.line([cx+a*.12,yt-a*5.1,cx+a*.12,yt-a*4.4],fill=255,width=4)
        g.polygon([(cx-a*1.1,yt-8),(cx-a*.5,yt-a*1.5),(cx+a*.12,yt-a*4.6),(cx+a*.55,yt-a*1.5),(cx+a*1.1,yt-8)],fill=255)
        for s in(-1,1):g.polygon([(cx+s*a*1.18-9,yt),(cx+s*a*1.18,yt-a*1.3),(cx+s*a*1.18+9,yt)],fill=255)
        for t in(-.6,0,.6):g.ellipse([cx+t*a-a*.17,yt+a*2.75,cx+t*a+a*.17,yt+a*3.6],fill=0)
    m=(np.asarray(im.filter(ImageFilter.GaussianBlur(.8)))/255.)[...,None];k=np.array(col,float)+np.clip((y-base+150*e)/(260*e),0,1)[...,None]*np.array(nie,float);c=c*(1-m)+k*m;l=lambda r:(np.asarray(L.filter(ImageFilter.GaussianBlur(r)))/255.)[...,None];c+=l(1)*np.array([190,220,80])+l(9)*np.array([90,120,40])
    if torre: # esfera del reloj
        cy=yt+a*1.25;e=np.hypot(x-cx,y-cy);r=a*.74;es=suave(r,r-2,e)[...,None];an=np.arctan2(y-cy,x-cx);ma=(np.abs(((an/6.2832*12)%1)-.5)>.42)&(e>r*.72)&(e<r*.93);c=c*(1-es)+np.array([226,226,132])*(1-.35*(e/r))[...,None]*es;c[ma|((e>r*.95)&(e<r*1.12))]=(20,24,16)
        q=Image.new('L',(W,H),0);gq=ImageDraw.Draw(q);gq.line([cx,cy,cx-r*.42,cy-r*.3],fill=255,width=6);gq.line([cx,cy,cx+r*.1,cy-r*.8],fill=255,width=4);qq=(np.asarray(q)/255.)[...,None];c=c*(1-qq)+np.array([16,18,12])*qq;c+=np.exp(-np.maximum(0,e-r)/55)[...,None]*(1-es)*np.array([52,58,22])
pueblo(690,.62,(92,90,50),(44,40,20),0);humo(560,640,46);humo(1540,650,60);pueblo(735,.9,(54,56,34),(56,54,28),.12,(865,372,58));humo(300,700,60);humo(1900,680,50);pueblo(820,1.25,(27,31,21),(48,48,26),.3)
im=Image.new('L',(W,H),0);g=ImageDraw.Draw(im) # cuervos
for i in range(34):cx,cy,s,a=az.uniform(500,1700),az.uniform(140,520),az.uniform(3,10),az.uniform(-.4,.5);g.line([(cx-s*1.6,cy-s*a),(cx-s*.6,cy-s*.7),(cx,cy),(cx+s*.7,cy-s*.7),(cx+s*1.6,cy-s*a*.5)],fill=255,width=max(1,int(s*.32)))
q=(np.asarray(im.filter(ImageFilter.GaussianBlur(.6)))/255.)[...,None];c=c*(1-q)+np.array([16,18,12])*q;ban=(suave(600,830,y)*suave(-.2,1.6,nb(2.2,2,60,2.2,.5)+.4)*.5)[...,None];c=c*(1-ban)+np.array([120,116,62])*ban;guarda('cieloplaga',c/255,86)
open(os.path.join(RAIZ,'js','texturas.js'),'w',encoding='utf8').write('// Generado por herramientas/texturas.py\nconst TEXTURAS='+json.dumps(SAL)+';\n')
