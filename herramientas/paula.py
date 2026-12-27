# Movimientos de Paula (mazo gigante): pasos de ballet sobre capturas reales de CMU (libres): jeté, posición de cierre, caminar, golf, hachazo, reverencia...
# Las piernas bailan y los brazos llevan el mazo de pose en pose. animaciones.py llama a crea() y guarda los clips en js/movimientos3d.js.
# Los clips hechos aquí a mano van a un cuadro guardado por cuadro de juego, así que en movimientos.js el tiempo del clip es el doble del del juego.
import numpy as np
from captura import bvh,un
from armas import taller
from cuerpo import Cuerpo,abre,quieto,alreves,eje as gira,ss
# Mano derecha: brazo, antebrazo y mazo (x hacia fuera, y arriba, z hacia el rival)
HOMBRO=((.3,-.85,.3),(-.12,.5,.85),(.1,.5,-.86)) # apoyado en el hombro
ATRAS=((.35,.5,-.1),(-.25,.85,.1),(.05,.35,-.95)) # por encima de la cabeza, colgando detrás
ALTO=((.2,.8,.45),(-.25,.95,.2),(0,1,-.1))
FRENTE=((.08,-.2,.98),(-.25,-.15,.95),(0,-.3,.95))
SUELO=((.08,-.6,.8),(-.22,-.55,.8),(0,-.62,.78))
ESTIRA=((.15,-.12,1),(-.24,-.05,1),(0,-.04,1)) # los brazos rectos, para girar con él
COLA=((.55,-.7,-.45),(.1,-.75,-.6),(.25,-.55,-.8)) # bajo y atrás, a rastras
CIELO=((.12,.75,.65),(-.2,.9,.4),(0,.85,.5))
MURO=((.1,-.55,.8),(-.3,.1,.95),(.05,.86,.5)) # la cabeza del mazo por delante, como un paraguas
# Mano izquierda, cuando va libre
GRACIA=((.6,-.68,.35),(.35,.05,.93));LADO=((.93,-.1,.3),(.8,.12,.55));QUINTA=((.42,.85,.25),(-.45,.88,.1));FALDA=((.62,-.75,-.05),(.3,-.8,.35))
def crea(ref,base,Q,cuat,carpeta,desplome):
    K=Cuerpo(ref,base,Q,cuat);C=lambda n:bvh(carpeta+'CMU_Mocap/'+n+'.bvh');F={};A={};Y=np.array([0,1.,0])
    def pista(n,p): # de pose en pose: p = [(cuadro, pose), ...]
        t=[q[0] for q in p];out=[]
        for j in range(len(p[0][1])):
            v=np.array([un(np.array(q[1][j],float)) for q in p]);r=np.zeros((n,3))
            for i in range(n):
                a=max(0,np.searchsorted(t,i,'right')-1);b=min(a+1,len(t)-1);u=0. if a==b else ss((i-t[a])/(t[b]-t[a]));r[i]=v[a]*(1-u)+v[b]*u
            out.append(un(r))
        return out
    def brazos(D,der,izq=None,dos=0.,firme=.5,lag=1.,k=1.):
        n=len(D['_']['h']);p=lambda x:x if isinstance(x,list) else [(0,x)];K.brazo(D,'Right',*pista(n,p(der)),firme=firme,lag=lag,k=k)
        U,A=pista(n,p(izq or GRACIA));K.brazo(D,'Left',U,A,un(A+np.array([0,.25,0])),firme=firme,lag=lag,k=k);D['dos']=dos if np.isscalar(dos) else np.array(dos,float)[:,None];return D
    v=lambda n,*p:np.interp(np.arange(n),[q[0] for q in p],[q[1] for q in p]) if len(p)<2 else sum((p[i+1][1]-p[i][1])*ss((np.arange(n)-p[i][0])/max(1e-6,p[i+1][0]-p[i][0])) for i in range(len(p)-1))+p[0][1]
    # guardia: cuarta posición, el talón de atrás levantado, el mazo al hombro y la mano libre como si llevara la falda
    B=quieto(K.toma(C('05_07'),8.3,8.6,'cadera',giro=-34),3);x=B['_'];h=x['h'][0].copy()
    for l,z,a in(('Left',.13,.1),('Right',-.17,-.09)):
        o=np.array([h[0]+a,x['P'][l][0,1],h[2]+z])-x['P'][l][0];x['P'][l]=x['P'][l]+o;x['ps'][l]=x['ps'][l]+o
    p0=lambda b:ref['P0'][ref['nombres'].index(b)];pie=np.linalg.norm(p0('LeftFoot')-p0('LeftHip' if 'LeftHip' in ref['nombres'] else 'LeftUpLeg'));tob=p0('LeftFoot')[1]
    n=84;D=quieto(B,n);t=np.arange(n)/(n-1)*2*np.pi
    for l,al in(('Left',0.),('Right',.055)): # el pie de delante plano, el de atrás de puntillas
        yy=tob+al-D['_']['P'][l][0,1];g=gira([1,0,0],8. if l=='Left' else 34.)[0];s0=p0(l+'ToeBase')-p0(l+'Foot');rumbo=gira([0,1,0],12. if l=='Left' else -38.)[0]
        for b in('Foot','ToeBase'):D[l+b]=np.repeat((rumbo@(g if l=='Right' and b=='Foot' else np.eye(3)))[None],n,0)
        D['_']['P'][l]=D['_']['P'][l]+yy*Y;D['_']['ps'][l]=D['_']['P'][l]+D[l+'Foot'][0]@s0
        D['_']['pol'][l]=np.repeat(un(np.array([.25 if l=='Left' else -.55,0,1.]))[None],n,0)
    D['_']['h'][:,1]=tob+pie*.982-.02*(1-np.cos(t));D['_']['h'][:,0]+=.03*np.sin(t);K.tronco(D,1+2.4*np.sin(t),8*np.sin(t+.6))
    F['p_guardia']=brazos(D,HOMBRO,[(0,GRACIA),(42,((.8,-.42,.4),(.55,.3,.75))),(83,GRACIA)],firme=.35);idle=K.empaca(F['p_guardia']);G0=abre(idle,Q)
    T=taller(ref,base,idle,Q,cuat);pos=lambda n:quieto(G0,n);g0=float(np.degrees(np.arctan2(G0['Spine2'][0][0,2],G0['Spine2'][0][2,2])))
    def puntillas(D,k,L=('Right','Left'),alto=.075): # relevé: los talones suben y el cuerpo con ellos
        x=D['_'];n=len(x['h']);k=np.broadcast_to(np.asarray(k,float),(n,));x['h']=x['h']+(alto*k)[:,None]*Y
        for l in L:
            s0=p0(l+'ToeBase')-p0(l+'Foot');D[l+'Foot']=gira([1,0,0],34*k)@D[l+'Foot'];x['P'][l]=x['P'][l]+(alto*k)[:,None]*Y;x['ps'][l]=x['P'][l]+np.einsum('nij,j->ni',D[l+'Foot'],s0)
        return D
    def junta(D,k,ancho=.07): # los pies bajo la cadera, para girar sobre ellos
        x=D['_']
        for l,m in(('Left',1),('Right',-1)):
            o=(x['h']*[1,0,1]+np.array([ancho*m,0,0])-x['P'][l]*[1,0,1])*k[:,None];x['P'][l]=x['P'][l]+o;x['ps'][l]=x['ps'][l]+o
        return D
    # gira(): el cuerpo de frente al rival y vueltas enteras; ang = grados por cuadro
    def vueltas(D,a):return T.gira(D,gira([0,1,0],a))
    fin=lambda D,imp,desde=.35,sube=.05:(D.__setitem__('imp',imp*2),T.regresa(D,desde,sube))[1]
    # ---- andar, correr, saltar ----
    paso=lambda D,**q:brazos(D,HOMBRO,LADO,firme=.6,**q)
    F['p_anda']=paso(puntillas(K.bucle(C('104_29'),.35,3.4,.7,1.4,mira='avance',avanza=True,minimo=1.),.35))
    D=K.bucle(C('104_29'),.35,3.4,.7,1.4,mira='avance',avanza=True,minimo=1.);a=D['a'];D=alreves(D);D['a']=-a;F['p_atras']=paso(puntillas(D,.35))
    F['p_corre']=brazos(K.tronco(K.bucle(C('104_37'),.1,1.2,.4,.85,mira='avance',avanza=True,funde=.1),16),COLA,((.7,-.35,.1),(.3,.3,.9)),firme=.55) # con el mazo a rastras
    n=60;t=np.arange(n)/(n-1)*2*np.pi;D=quieto(dict(K.toma(C('111_08'),.55,.75,'cadera',giro=-20),dos=0.),n);K.ancla(D);D['_']['h']=D['_']['h']-.008*(1-np.cos(t))[:,None]*Y;F['p_agacha']=brazos(D,HOMBRO,FALDA,firme=.7);ab=K.empaca(F['p_agacha']);AG=abre(ab,Q)
    def vuelo(n,izq,der,tronco,brD,brI,dos=0.,pie=(1.25,1.25),k=None,firme=.45):
        u=np.arange(n)/(n-1);D=pos(n);k=ss(u/.35)*(1-.85*ss((u-.65)/.35)) if k is None else k;K.mueve(D,-D['_']['h'][:1]*[1,0,1]);vueltas(D,-g0*np.ones(n))
        for l,q,g,m in(('Left',izq,pie[0],1),('Right',der,pie[1],-1)):T.pierna(D,l,(.08*m,-.84,-.05*m),np.ones(n),.9);T.pierna(D,l,q,k,g)
        K.tronco(D,tronco*(.3+.7*k));D['imp']=0;return brazos(D,brD,brI,dos,firme)
    # en el aire: sissonne, una pierna al frente y la otra atrás
    F['p_aire']=vuelo(40,(.08,-.5,.5),(-.1,-.55,-.58),6,((.45,-.45,-.5),(.1,.1,-.95),(.2,.1,-.97)),QUINTA)
    F['p_salta']=brazos(K.ancla(K.suelo(K.toma(C('118_05'),1.2,3.1,'cadera',giro=-15,a=.3,b=1.),0.)),HOMBRO,LADO)
    # atrás: una vuelta de puntillas
    n=26;D=junta(pos(n),v(n,(0,0),(6,1),(18,1),(25,0)));puntillas(D,v(n,(0,0),(5,1),(19,1),(25,0)));K.mueve(D,(.07*np.sin(np.pi*np.arange(n)/(n-1)))[:,None]*Y)
    F['p_huye']=vueltas(brazos(D,HOMBRO,[(0,GRACIA),(8,QUINTA),(18,QUINTA),(25,GRACIA)],firme=0),-360*ss(np.arange(n)/(n-1)))
    # se cubre detrás de la cabeza del mazo
    n=18;t=np.arange(n)/(n-1);p=np.exp(-t*3.2)*np.sin(np.minimum(t*9,1.571))
    for q,b in(('p_tapa',G0),('p_tapab',AG)):
        D=quieto(b,n);K.tronco(D,-2-p*9);D['_']['h']=D['_']['h']-(.05+.04*p)[:,None]*Y-(.02+.07*p)[:,None]*[0,0,1];F[q]=brazos(D,MURO,None,1.,firme=.8)
    # reverencia: para ganar y para cerrar el súper
    D=K.ancla(K.toma(C('113_02'),.45,3.3,'cadera',giro=-20,a=.4,b=.7,cabeza=.8));F['p_reverencia']=brazos(D,((.75,-.6,.15),(.55,-.7,.35),(.35,-.72,-.6)),((.8,-.5,.15),(.75,-.35,.5)),firme=.3,k=.92)
    # se apoya en el mazo, con un pie de puntillas detrás del otro, y saluda
    n=100;D=pos(n);t=np.arange(n);K.tronco(D,3+1.5*np.sin(t*.12),6*np.sin(t*.06));w=np.sin(np.clip(t-22,0,60)*.42)*.3
    F['p_saluda']=brazos(D,[(0,HOMBRO),(9,ALTO),(18,((.6,-.75,.3),(.4,-.8,.45),(.2,-.9,.3)))],[(0,GRACIA),(16,LADO)]+[(24+i*8,((.75,.35,.3),(.25*(1 if i%2 else -1)+.1,.95,.15))) for i in range(8)]+[(99,GRACIA)],firme=.5)
    D=K.ancla(abre(desplome,Q));D['dos']=0.;F['p_cede']=D
    # ---- golpes sin mazo: el mazo sigue al hombro ----
    def pierna(base,n,ti,L,pun,br=LADO,pie=1.15,tr=-8,rel=.7): # battement: la pierna sale recta desde la cadera
        D=quieto(base,n);k=v(n,(0,0),(ti,1),(ti+3,1),(n-1,0));otra='Left' if L=='Right' else 'Right';puntillas(D,v(n,(0,0),(ti,rel),(ti+4,rel),(n-1,0)),(otra,));T.pierna(D,L,pun,k,pie);K.tronco(D,tr*k);D['imp']=ti*2
        return brazos(D,HOMBRO,[(0,GRACIA),(ti,br),(ti+4,br),(n-1,GRACIA)],firme=.35)
    A['p_pie']=pierna(G0,20,6,'Right',(-.02,-.42,.74))
    A['p_piebajo']=pierna(AG,19,5,'Right',(-.02,-.26,.8),FALDA,rel=0.,tr=-10)
    D=vuelo(20,(.08,-.42,.05),(-.02,-.42,.72),-6,HOMBRO,LADO,k=v(20,(0,0),(5,1),(13,1),(19,.25)));D['imp']=10;A['p_pieaire']=D
    n=17;D=pos(n);k=v(n,(0,0),(5,1),(8,1),(16,0));K.tronco(D,4*k,-24*k);puntillas(D,v(n,(0,0),(5,.6),(16,0)),('Right',),.05);D['imp']=10 # bofetada con el dorso de la mano
    A['p_mano']=brazos(D,HOMBRO,[(0,GRACIA),(2,((.3,-.35,.6),(-.9,.1,.4))),(5,((.05,-.02,1),(.05,.08,1))),(8,((.3,.02,1),(.3,.1,.95))),(16,GRACIA)],firme=.75,lag=.5)
    n=18;D=quieto(AG,n);k=v(n,(0,0),(5,1),(8,1),(17,0));K.tronco(D,8*k,-20*k);D['imp']=10;A['p_manob']=brazos(D,HOMBRO,[(0,FALDA),(2,((.3,-.45,.5),(-.85,.1,.45))),(5,((.05,0,1),(.05,.05,1))),(8,((.3,.02,1),(.3,.1,.95))),(17,FALDA)],firme=.75,lag=.5)
    # ---- golpes con el mazo ----
    dos=lambda n,a=4,b=8:v(n,(0,0),(a,1),(n-b,1),(n-1,0))
    # hachazo: lo sube de puntillas, lo deja caer y la pierna de atrás se le va al aire del impulso
    def hacha(n,ti,fin_,sube=.09,pierna_=(-.12,-.38,-.72),dur=12,pre=0):
        D=pos(n);a=ti*.55;puntillas(D,v(n,(0,0),(a,1),(ti-1,.8),(ti+1,0),(n-1,0)),alto=sube)
        T.pierna(D,'Right',pierna_,v(n,(ti-4,0),(ti+1,1),(ti+dur*.6,1),(ti+dur+4,0)),1.25);K.tronco(D,v(n,(0,0),(a,-20),(ti,30),(ti+6,26),(n-1,0)),v(n,(0,0),(a,14),(ti,-10),(n-1,0)));D['_']['h']=D['_']['h']-v(n,(ti-3,0),(ti,.07),(ti+7,.05),(n-1,0))[:,None]*Y
        D=brazos(D,[(0,HOMBRO),(a,ATRAS),(ti-3,ALTO),(ti,FRENTE),(ti+2,fin_),(ti+8,fin_),(n-1,HOMBRO)],GRACIA,dos(n),firme=.9,lag=.5);return fin(D,ti,.55)
    A['p_hacha']=hacha(41,13,SUELO)
    A['p_dedos']=hacha(38,15,SUELO,sube=.12,pierna_=(-.1,-.6,-.42),dur=8) # más cortito, de puntillas hasta el último momento
    # pirueta: k vueltas con los brazos estirados y un pie en la rodilla
    def pirueta(n,golpes,passe=(.1,-.47,.16),der=ESTIRA,baja=0.,base=G0,rel=1.,cierra=14):
        D=quieto(base,n);x=D['_'];t0,t1=golpes[0],golpes[-1]+6;j=v(n,(0,0),(t0-3,1),(t1,1),(min(n-1,t1+cierra),0));junta(D,j,.05);b=float(np.degrees(np.arctan2(D['Spine2'][0][0,2],D['Spine2'][0][2,2])))
        if rel:puntillas(D,j*rel,('Right',),.085);T.pierna(D,'Left',passe,j,1.3)
        P=[(0,0),(t0*.5,-105)]+[(g,-b+360*i) for i,g in enumerate(golpes)];w=360/max(8,(golpes[1]-golpes[0]) if len(golpes)>1 else 15)
        a=np.interp(np.arange(n),[q[0] for q in P]+[golpes[-1]+cierra+4],[q[1] for q in P]+[360*len(golpes)]);a[int(t0*.5):]=a[int(t0*.5):];a=np.convolve(np.pad(a,3,'edge'),np.ones(7)/7,'valid')
        K.tronco(D,-9*j);D=brazos(D,[(0,HOMBRO),(t0*.5,((.3,-.3,.9),(-.2,.05,1),(.6,.1,.7))),(t0-1,der),(t1,der),(min(n-1,t1+cierra),HOMBRO)],GRACIA,v(n,(0,0),(t0*.5,1),(t1+4,1),(min(n-1,t1+cierra),0)),firme=0,lag=.3);vueltas(D,a);D['imp']=golpes[0]*2;return D
    A['p_giro']=pirueta(39,[14])
    A['p_vals']=pirueta(71,[13,30,47])
    # barrido: agachada, una vuelta con el mazo a ras del suelo y la pierna estirada
    bajo=((.12,-.5,.88),(-.24,-.35,.9),(0,-.3,.95));D=pirueta(42,[11],der=bajo,base=AG,rel=0.);A['p_barre']=D
    # golf: de abajo hacia el cielo, y termina de puntillas con el mazo en alto
    def golf(n,ti,cola=8):
        D=pos(n);puntillas(D,v(n,(ti-2,0),(ti+3,1),(ti+cola,1),(n-1,0)));T.pierna(D,'Left',(.1,-.47,.2),v(n,(ti-1,0),(ti+4,1),(ti+cola,1),(ti+cola+8,0)),1.25);K.tronco(D,v(n,(0,0),(ti*.5,22),(ti+4,-16),(n-1,0)),v(n,(0,0),(ti*.5,-34),(ti+3,18),(n-1,0)))
        D['_']['h']=D['_']['h']-v(n,(0,0),(ti*.5,.09),(ti,.05),(ti+4,0))[:,None]*Y
        return fin(brazos(D,[(0,HOMBRO),(ti*.45,COLA),(ti-2,((.15,-.85,.4),(-.2,-.75,.5),(0,-.8,.5))),(ti,((.1,-.25,.95),(-.25,-.1,.95),(0,-.05,1))),(ti+3,CIELO),(ti+cola,((.25,.8,.1),(-.3,.9,-.1),(.05,.75,-.65))),(n-1,HOMBRO)],GRACIA,dos(n),firme=.85,lag=.5),ti,.6)
    A['p_golf']=golf(38,10)
    D=golf(46,20,9);w=v(46,(0,0),(5,1),(10,1),(14,0));K.brazo(D,'Left',(.35,.75,.55),(-.1,.95,.3),(0,1,.2),k=w);D['dos']=(v(46,(0,0),(12,0),(16,1),(37,1),(45,0)))[:,None];A['p_lucero']=D # la mano izquierda lanza la estrella
    # capullo: el mismo golf, pero ella se va detrás del mazo dando dos vueltas cerradas
    n=48;D=pos(n);junta(D,v(n,(0,0),(5,.6),(47,.6)));T.pierna(D,'Left',(.08,-.45,.18),v(n,(5,0),(9,1),(30,1),(44,0)),1.3);T.pierna(D,'Right',(-.05,-.9,-.03),v(n,(6,0),(10,1),(34,1),(46,.2)),1.3);K.tronco(D,v(n,(0,0),(3,24),(9,-16),(34,-8),(47,6)))
    D=brazos(D,[(0,COLA),(3,((.15,-.85,.3),(-.2,-.8,.4),(0,-.85,.4))),(5,((.1,-.25,.95),(-.25,-.1,.95),(0,-.05,1))),(9,CIELO),(30,CIELO),(47,HOMBRO)],[(0,GRACIA),(30,QUINTA),(47,LADO)],v(n,(0,1),(30,1),(38,0)),firme=0,lag=.3);D['imp']=10;A['p_rosa']=vueltas(D,v(n,(0,-g0),(6,-g0),(34,-g0+720),(47,720)))
    # gran jeté: las piernas son de la captura; el mazo vuela por encima y cae con ella
    D=K.ancla(K.toma(C('05_06'),3.42,4.42,mira='avance',fps=120));n=len(D['_']['h']);i=43
    A['p_jete']=fin(brazos(D,[(0,HOMBRO),(12,ATRAS),(33,ATRAS),(38,ALTO),(i,FRENTE),(i+3,SUELO),(n-1,SUELO)],GRACIA,v(n,(0,0),(8,1),(n-1,1)),firme=1.,lag=.5),i,.3)
    # en el aire, el mazo de arriba abajo con las piernas abiertas
    D=vuelo(24,(.08,-.5,.42),(-.1,-.5,-.6),0,[(0,HOMBRO),(5,ATRAS),(7,ALTO),(9,FRENTE),(12,SUELO),(18,SUELO),(23,HOMBRO)],GRACIA,v(24,(0,0),(3,1),(18,1),(23,0)),k=v(24,(0,0),(6,1),(16,1),(23,.3)),firme=.9);K.tronco(D,v(24,(0,0),(5,-18),(9,26),(16,20),(23,0)));D['imp']=18
    A['p_picada']=brazos(D,[(0,HOMBRO),(5,ATRAS),(7,ALTO),(9,FRENTE),(12,SUELO),(18,SUELO),(23,HOMBRO)],GRACIA,v(24,(0,0),(3,1),(18,1),(23,0)),firme=1.,lag=.4)
    # agarre: lo engancha con el pico y lo manda a volar con una vuelta
    n=29;D=pos(n);K.tronco(D,v(n,(0,0),(5,14),(9,14),(28,0)));D['imp']=10;A['p_toma']=brazos(D,[(0,HOMBRO),(5,((.1,-.2,1),(-.2,0,1),(0,.45,.9))),(10,((.1,-.2,1),(-.2,0,1),(0,.45,.9))),(28,HOMBRO)],[(0,GRACIA),(5,((.1,-.1,1),(0,.05,1))),(10,((.1,-.1,1),(0,.05,1))),(28,GRACIA)],firme=.9)
    A['p_lanza']=pirueta(46,[24],cierra=12)
    # súper: alza el mazo de puntillas, en arabesque, y todo se detiene
    n=30;D=pos(n);k=v(n,(0,0),(9,1),(29,1));puntillas(D,k,('Left',));T.pierna(D,'Right',(-.12,-.3,-.75),k,1.3);K.tronco(D,-6*k);D['imp']=18;A['p_invoca']=brazos(D,[(0,HOMBRO),(9,((.35,.85,.2),(0,1,.1),(.05,1,-.05))),(29,((.35,.85,.2),(0,1,.1),(.05,1,-.05)))],[(0,GRACIA),(9,((.85,.25,.5),(.7,.35,.6)))],firme=.6)
    for n,D in{**F,**A}.items():h=D['_']['h'];print(n,len(h),'golpe %.1f'%D.get('imp',0),'cadera %.2f-%.2f'%(h[:,1].min(),h[:,1].max()),'avance %.2f'%D.get('a',0))
    return{**{n:K.empaca(D) for n,D in F.items()},**{n:T.empaca(D) for n,D in A.items()}}
