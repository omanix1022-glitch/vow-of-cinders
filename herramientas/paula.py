# Movimientos de Paula (mazo gigante): pasos de ballet sobre capturas reales de CMU (libres): jeté, posición de cierre, caminar, golf, hachazo, reverencia...
# Las piernas bailan y los brazos llevan el mazo de pose en pose. animaciones.py llama a crea() y guarda los clips en js/movimientos3d.js.
# Los clips hechos aquí a mano van a un cuadro guardado por cuadro de juego, así que en movimientos.js el tiempo del clip es el doble del del juego.
import numpy as np
from captura import bvh,un,orto,espejo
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
GRACIA=((.5,-.84,.2),(.05,.52,.85));ABRE=((.66,-.7,.28),(.28,.34,.9));LADO=((.93,-.1,.3),(.8,.12,.55));QUINTA=((.42,.85,.25),(-.45,.88,.1));FALDA=((.62,-.75,-.05),(.3,-.8,.35));CADERA=((.72,-.65,-.25),(-.75,-.5,.42))
LARGO=((.6,-.6,-.45),(.3,-.55,-.75),(.35,-.28,-.95)) # a la espalda, casi horizontal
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
        n=len(D['_']['h']);p=lambda x:x if isinstance(x,list) else [(0,x)];d=pista(n,p(der));K.brazo(D,'Right',*d,firme=firme,lag=lag,k=k)
        D['dos']=dos if np.isscalar(dos) else np.array(dos,float)[:,None]
        # la mano libre sigue la línea del antebrazo, llega un pelo tarde, y el pulgar queda arriba y hacia dentro; al agarrar, los nudillos se alinean con el mango
        U,A=pista(n,p(izq or GRACIA));tarde=A[np.maximum(0,np.arange(n)-3)];M=un(A+(tarde-A)*.8+np.array([0,-.14,.06]));N=np.array([-.5,.75,.42]);N=un(N-(M@N)[:,None]*M)
        K.brazo(D,'Left',U,A,un(N*(1-D['dos'])+d[2]*np.array([-1,1,1])*D['dos']),firme=firme,lag=lag,k=k,mano=M);return D
    v=lambda n,*p:np.interp(np.arange(n),[q[0] for q in p],[q[1] for q in p]) if len(p)<2 else sum((p[i+1][1]-p[i][1])*ss((np.arange(n)-p[i][0])/max(1e-6,p[i+1][0]-p[i][0])) for i in range(len(p)-1))+p[0][1]
    p0=lambda b:ref['P0'][ref['nombres'].index(b)];pie=np.linalg.norm(p0('LeftFoot')-p0('LeftHip' if 'LeftHip' in ref['nombres'] else 'LeftUpLeg'));tob=p0('LeftFoot')[1]
    centra=lambda D:K.mueve(D,-np.array([D['_']['h'][:,0].mean(),0,D['_']['h'][:,2].mean()]))
    # guardia: de pie, con un pie cruzado detrás del otro, el mazo al hombro y la mano en la cintura
    F['p_guardia']=brazos(centra(K.bucle(C('05_12'),2.2,8.2,2.6,3.6,giro=-38,funde=.5)),HOMBRO,CADERA,firme=.35);idle=K.empaca(F['p_guardia']);G0=abre(idle,Q)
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
    F['p_anda']=brazos(K.bucle(C('142_10'),2.2,9.,.8,1.5,mira='avance',avanza=True,minimo=.9),LARGO,CADERA,firme=.5) # paseo con la mano en la cintura
    D=K.bucle(C('104_29'),.35,3.4,.7,1.4,mira='avance',avanza=True,minimo=1.);a=D['a'];D=alreves(D);D['a']=-a;F['p_atras']=paso(puntillas(D,.35))
    F['p_corre']=brazos(K.tronco(K.bucle(C('104_37'),.1,1.2,.4,.85,mira='avance',avanza=True,funde=.1),16),COLA,((.7,-.35,.1),(.3,.3,.9)),firme=.55) # con el mazo a rastras
    # agachada: una rodilla en tierra, como en plena reverencia
    n=60;t=np.arange(n)/(n-1)*2*np.pi;D=K.toma(C('111_04'),3.8,4.,'cadera',giro=-20);D=centra(K.zanca(quieto(D,3,len(D['_']['h'])//2),.06,.36));K.mueve(D,(tob-min(D['_']['P'][l][:,1].min() for l in('Left','Right')))*Y);D=quieto(D,n)
    D['_']['h'][:,1]-=.012*(1-np.cos(t));D['_']['h'][:,0]+=.015*np.sin(t);F['p_agacha']=brazos(K.tronco(D,np.sin(t),3*np.sin(t+.6)),HOMBRO,LADO,firme=.7);ab=K.empaca(F['p_agacha']);AG=abre(ab,Q)
    # en el aire: gran jeté de la captura, con el mazo detrás
    F['p_aire']=brazos(K.ancla(K.toma(C('05_08'),2.45,2.95,'avance')),((.45,-.45,-.5),(.1,.1,-.95),(.2,.1,-.97)),LADO,firme=.4)
    F['p_salta']=brazos(K.ancla(K.suelo(K.toma(C('118_05'),1.2,3.1,'cadera',giro=-15,a=.3,b=1.),0.)),HOMBRO,LADO)
    # atrás: una vuelta de puntillas
    n=26;D=junta(pos(n),v(n,(0,0),(6,1),(18,1),(25,0)));puntillas(D,v(n,(0,0),(5,1),(19,1),(25,0)));K.mueve(D,(.07*np.sin(np.pi*np.arange(n)/(n-1)))[:,None]*Y)
    F['p_huye']=vueltas(brazos(D,HOMBRO,[(0,GRACIA),(8,QUINTA),(18,QUINTA),(25,GRACIA)],firme=0),-360*ss(np.arange(n)/(n-1)))
    # se cubre detrás de la cabeza del mazo
    n=18;t=np.arange(n)/(n-1);p=np.exp(-t*3.2)*np.sin(np.minimum(t*9,1.571))
    for q,b in(('p_tapa',G0),('p_tapab',AG)):
        D=quieto(b,n);K.tronco(D,-2-p*9);D['_']['h']=D['_']['h']-(.05+.04*p)[:,None]*Y-(.02+.07*p)[:,None]*[0,0,1];F[q]=brazos(D,MURO,None,1.,firme=.8)
    # reverencia: para cerrar el súper
    D=K.ancla(K.toma(C('113_02'),.45,3.3,'cadera',giro=-20,a=.4,b=.7,cabeza=.8));F['p_reverencia']=brazos(D,((.75,-.6,.15),(.55,-.7,.35),(.45,-.38,-.8)),((.8,-.5,.15),(.75,-.35,.5)),firme=.3,k=.92)
    D=K.ancla(abre(desplome,Q));D['dos']=0.;F['p_cede']=D
    # ---- golpes con el mazo ----
    dos=lambda n,a=4,b=8:v(n,(0,0),(a,1),(n-b,1),(n-1,0))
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
    D=golf(46,20,9);w=v(46,(0,0),(5,1),(10,1),(14,0));K.brazo(D,'Left',(.35,.75,.55),(-.1,.95,.3),(0,1,.2),k=w);D['dos']=(v(46,(0,0),(12,0),(16,1),(37,1),(45,0)))[:,None];A['p_lucero']=D # la mano izquierda lanza la estrella
    # capullo: el mismo golf, pero ella se va detrás del mazo dando dos vueltas cerradas
    n=48;D=pos(n);junta(D,v(n,(0,0),(5,.6),(47,.6)));T.pierna(D,'Left',(.08,-.45,.18),v(n,(5,0),(9,1),(30,1),(44,0)),1.3);T.pierna(D,'Right',(-.05,-.9,-.03),v(n,(6,0),(10,1),(34,1),(46,.2)),1.3);K.tronco(D,v(n,(0,0),(3,24),(9,-16),(34,-8),(47,6)))
    D=brazos(D,[(0,COLA),(3,((.15,-.85,.3),(-.2,-.8,.4),(0,-.85,.4))),(5,((.1,-.25,.95),(-.25,-.1,.95),(0,-.05,1))),(9,CIELO),(30,CIELO),(47,HOMBRO)],[(0,GRACIA),(30,QUINTA),(47,LADO)],v(n,(0,1),(30,1),(38,0)),firme=0,lag=.3);D['imp']=10;A['p_rosa']=vueltas(D,v(n,(0,-g0),(6,-g0),(34,-g0+720),(47,720)))
    # gran jeté: las piernas son de la captura; el mazo vuela por encima y cae con ella
    D=K.ancla(K.toma(C('05_06'),3.42,4.42,mira='avance',fps=120));n=len(D['_']['h']);i=43
    A['p_jete']=fin(brazos(D,[(0,HOMBRO),(12,ATRAS),(33,ATRAS),(38,ALTO),(i,FRENTE),(i+3,SUELO),(n-1,SUELO)],GRACIA,v(n,(0,0),(8,1),(n-1,1)),firme=1.,lag=.5),i,.3)
    # agarre: lo engancha con el pico
    n=29;D=pos(n);K.tronco(D,v(n,(0,0),(5,14),(9,14),(28,0)));D['imp']=10;A['p_toma']=brazos(D,[(0,HOMBRO),(5,((.1,-.2,1),(-.2,0,1),(0,.45,.9))),(10,((.1,-.2,1),(-.2,0,1),(0,.45,.9))),(28,HOMBRO)],[(0,GRACIA),(5,((.1,-.1,1),(0,.05,1))),(10,((.1,-.1,1),(0,.05,1))),(28,GRACIA)],firme=.9)
    # súper: alza el mazo de puntillas, en arabesque, y todo se detiene
    n=30;D=pos(n);k=v(n,(0,0),(9,1),(29,1));puntillas(D,k,('Left',));T.pierna(D,'Right',(-.12,-.3,-.75),k,1.3);K.tronco(D,-6*k);D['imp']=18;A['p_invoca']=brazos(D,[(0,HOMBRO),(9,((.35,.85,.2),(0,1,.1),(.05,1,-.05))),(29,((.35,.85,.2),(0,1,.1),(.05,1,-.05)))],[(0,GRACIA),(9,((.85,.25,.5),(.7,.35,.6)))],firme=.6)
    # ---- golpes escogidos: capturas reales de danza, con los brazos llevados al mazo ----
    def hacia(D,base,u): # funde el movimiento con una pose fija; u = cuánto, por cuadro
        n=len(D['_']['h']);B=quieto(base,n);u=np.asarray(u,float)[:,None];U=u[:,:,None]
        for b in Q:D[b]=orto(D[b]*(1-U)+B[b]*U)
        x,y=D['_'],B['_'];x['h']=x['h']*(1-u)+y['h']*u
        for q in('P','ps','pol'):
            for l in('Left','Right'):x[q][l]=x[q][l]*(1-u)+y[q][l]*u
        return D
    # de t0 a t1 segundos de la captura, con el golpe en ti. rumbo = qué apunta al rival: un pie, un puño (puL, puR) o la cadera; e = en espejo
    # der, izq, dos = poses de los brazos por segundo; sobre = piernas de otra pose; pre, base = de qué pose sale y a cuál vuelve
    def atk(cap,t0,ti,t1,der=None,izq=None,rumbo=None,e=False,dos=0.,suelo=True,base=None,anc=1.,firme=.6,cab=0.,sobre=None,hu=0.,ab=0.,pre=None,vuelve=.4,extra=None):
        c=espejo(C(cap)) if e else C(cap);f=c['fps'];w=rumbo or 'cadera';i=int(ti*f)
        if rumbo in('Left','Right'):w=(c[rumbo]['A'][i]-(c['Left']['H'][i]+c['Right']['H'][i])/2)*[1,0,1]
        if rumbo in('puL','puR'):l={'L':'Left','R':'Right'}[rumbo[2]];w=(c[l]['W'][i]-c[l]['S'][i])*[1,0,1]
        D=K.ancla(K.toma(c,t0,t1,w if isinstance(w,str) else list(w),fps=120,a=ti-.06,b=ti+.06,cabeza=cab),anc);n=len(D['_']['h']);fr=lambda t:(t-t0)*60;im=fr(ti)
        if suelo:K.suelo(D)
        if sobre is not None:
            B=quieto(sobre,n)
            for b in Q:
                if 'Leg' in b or 'Foot' in b or 'Toe' in b or b=='Hips':D[b]=B[b]
            D['_']=B['_'];K.tronco(D,ab)
        if hu:K.zanca(D,0,hu)
        if extra:extra(D,n,im)
        ps=lambda p:[(fr(a),b) for a,b in p] if isinstance(p,list) else p;ds=v(n,*[(fr(a),b) for a,b in dos]) if isinstance(dos,list) else dos
        if izq is None and np.isscalar(ds) and not ds:d=pista(n,ps(der) if isinstance(der,list) else [(0,der or HOMBRO)]);K.brazo(D,'Right',*d,firme=firme,lag=.6);D['dos']=0. # la izquierda, la de la captura
        else:D=brazos(D,ps(der or HOMBRO),ps(izq) if izq else GRACIA,ds,firme=firme,lag=.6)
        D['imp']=im*2
        if pre is not None:hacia(D,pre,1-ss(np.arange(n)/max(1.,im*.7)))
        a=im+(n-1-im)*vuelve;return hacia(D,G0 if base is None else base,ss((np.arange(n)-a)/max(1,n-1-a)))
    BAJA=((.08,-.45,.85),(-.22,-.35,.9),(0,-.2,.97));PREP=((.3,-.3,.9),(-.2,.05,1),(.6,.1,.7));ENG=((.1,-.2,1),(-.2,0,1),(0,.3,.95));AI=quieto(abre(K.empaca(F['p_aire']),Q),3,7)
    def media(D,n,im):vueltas(D,-360*ss(np.arange(n)/max(1,im*1.25))+360) # una vuelta que termina justo después del golpe
    def suelta(D,n,im):vueltas(D,-360*(1-ss(np.arange(n)/im)))
    A['p_mano']=atk('113_13',5.25,5.55,6.1,[(5.25,HOMBRO),(5.42,((.3,-.3,.6),(-.2,.05,1),(.1,.25,.95))),(5.55,ESTIRA),(5.64,ESTIRA),(6.1,HOMBRO)],GRACIA,rumbo='puR',dos=[(5.25,0),(5.4,1),(5.7,1),(6.05,0)],firme=.9,anc=.8) # toque con el mazo
    A['p_hacha']=atk('141_26',1.,1.5,2.5,[(1.,HOMBRO),(1.2,ATRAS),(1.4,ALTO),(1.5,FRENTE),(1.55,BAJA),(1.85,BAJA),(2.5,HOMBRO)],GRACIA,dos=[(1.,0),(1.15,1),(2.1,1),(2.45,0)],firme=1.,anc=.4,vuelve=.55) # cae sobre la rodilla
    A['p_pie']=atk('113_13',8.05,8.36,8.95,rumbo='Right',vuelve=.35) # patada frontal
    A['p_manob']=atk('113_13',5.25,5.55,6.1,HOMBRO,[(5.25,LADO),(5.42,((.4,-.8,.1),(.1,-.5,.7))),(5.55,((.1,.05,.95),(-.1,.75,.65))),(5.68,((.1,.2,.95),(-.1,.85,.5))),(6.1,LADO)],rumbo='puL',e=True,sobre=AG,base=AG,ab=4,firme=.85) # palma hacia arriba
    A['p_golf']=atk('83_61',1.75,1.95,3.,[(1.75,((.3,-.75,.1),(-.1,-.75,-.5),(.1,-.2,-.97))),(1.87,((.15,-.85,.4),(-.2,-.75,.5),(0,-.45,.85))),(1.95,((.1,-.25,.95),(-.25,-.1,.95),(0,-.05,1))),(2.03,CIELO),(2.3,((.25,.8,.1),(-.3,.9,-.1),(.05,.9,-.4))),(3.,HOMBRO)],GRACIA,dos=[(1.75,1),(2.3,1),(2.7,0)],firme=.5,suelo=False,pre=AG,vuelve=.55) # salto con giro
    A['p_piebajo']=atk('05_08',1.36,1.62,2.05,rumbo='Right',base=AG,pre=AG,hu=.32,vuelve=.3) # talón que cae
    A['p_pieaire']=atk('88_06',.3,.56,.95,rumbo='Right',suelo=False,cab=.7,base=AI,pre=AI,vuelve=.75) # mariposa
    A['p_picada']=atk('83_61',1.8,2.05,2.45,[(1.8,HOMBRO),(1.9,ESTIRA),(2.45,ESTIRA)],GRACIA,dos=[(1.8,0),(1.9,1),(2.45,1)],firme=.3,suelo=False,base=AI,vuelve=.85) # vuelta con el mazo estirado
    A['p_lanza']=atk('05_13',5.7,6.35,7.2,[(5.7,ENG),(6.,ESTIRA),(6.5,ESTIRA),(7.2,HOMBRO)],GRACIA,dos=[(5.7,1),(6.6,1),(7.,0)],firme=.3,extra=suelta,vuelve=.5) # gira y lo lanza
    A['p_dedos']=atk('05_10',2.7,3.2,4.1,[(2.7,HOMBRO),(2.925,ATRAS),(3.13,ALTO),(3.2,SUELO),(3.5,SUELO),(4.1,HOMBRO)],GRACIA,rumbo='Left',dos=[(2.7,0),(2.9,1),(3.6,1),(4.05,0)],firme=1.,extra=media,vuelve=.5)
    # pirouette en espiral: tres vueltas, el mazo empieza a ras del suelo y sube
    def espiral(D,n,im):
        b=g0;y=np.degrees(np.unwrap(np.arctan2(D['Spine2'][:,0,2],D['Spine2'][:,2,2])));a=np.interp(np.arange(n)*71/(n-1),(0,6,13,30,47,64,71),(b,b-100,0,360,720,1080+b,1080+b));vueltas(D,np.convolve(np.pad(a,3,'edge'),np.ones(7)/7,'valid')-y)
    t=lambda q:1.35+1.5*q/71
    A['p_espiral']=atk('05_11',1.35,t(13),2.85,[(t(a),b) for a,b in((0,HOMBRO),(6,PREP),(13,((.12,-.6,.8),(-.24,-.45,.85),(0,-.32,.95))),(30,ESTIRA),(47,((.1,.2,.95),(-.25,.3,.9),(0,.32,.95))),(54,((.1,.2,.95),(-.25,.3,.9),(0,.32,.95))),(71,HOMBRO))],GRACIA,e=True,dos=[(1.35,0),(t(6),1),(t(54),1),(t(66),0)],firme=0.,extra=espiral,pre=G0,vuelve=.72)
    # levantarse y las dos victorias: la captura entera, solo se coloca el mazo
    def der(c,t0,t1,p,firme=.35,mira='cadera',**k):D=K.ancla(K.toma(C(c),t0,t1,mira,**k));K.brazo(D,'Right',*pista(len(D['_']['h']),[(0,p)]),firme=firme,lag=1.);D['dos']=0.;return D
    F['p_levanta']=der('140_09',.6,5.2,((.75,-.6,.1),(.6,-.55,-.2),(.5,.16,-.85)),1.,a=4.6,b=5.)
    F['p_triunfo']=der('05_06',3.1,6.,((.45,-.45,-.5),(.1,.1,-.95),(.2,.1,-.97)),mira='avance',a=3.4,b=4.2)
    F['p_saluda']=der('05_12',8.3,10.7,HOMBRO,a=9.6,b=10.2)
    for n,D in{**F,**A}.items():h=D['_']['h'];print(n,len(h),'golpe %.1f'%D.get('imp',0),'cadera %.2f-%.2f'%(h[:,1].min(),h[:,1].max()),'avance %.2f'%D.get('a',0))
    return{**{n:K.empaca(D) for n,D in F.items()},**{n:T.empaca(D) for n,D in A.items()}}
