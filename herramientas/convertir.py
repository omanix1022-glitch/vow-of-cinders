# Convierte los .glb de referencias/ en archivos .js que el juego puede abrir con doble clic.
# Uso: python herramientas/convertir.py
import json,struct,io,base64,os
import numpy as np
from PIL import Image,ImageDraw
import sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ropa import rodea,esqueleto,pesos,cuatro,densa,cerca,une
import coloso,lobo,lynk,isolde_ropa,paula_ropa,maia_ropa,emma_ropa
from lugares import busca
RAIZ=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
TIPO={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32};N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
b64=lambda a:base64.b64encode(a.tobytes() if hasattr(a,'tobytes') else a).decode()
def leer(ruta):
    b=open(ruta,'rb').read();l=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+l]);return g,b[28+l:]
def acc(g,bin,i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];n=N[a['type']];t=np.dtype(TIPO[a['componentType']]);o=v.get('byteOffset',0)+a.get('byteOffset',0);paso=v.get('byteStride',0) or n*t.itemsize
    if paso==n*t.itemsize:return np.frombuffer(bin,t,a['count']*n,o).reshape(-1,n)
    return np.stack([np.frombuffer(bin,t,n,o+k*paso) for k in range(a['count'])])
def piezas(P,I):
    # Número de pieza suelta de cada vértice (une los que comparten posición)
    inv=np.unique(np.round(P,5),axis=0,return_inverse=True)[1].ravel();par=np.arange(inv.max()+1);t=inv[I.reshape(-1,3)];E=np.vstack([t[:,:2],t[:,1:]])
    while True:
        a,b=par[E[:,0]],par[E[:,1]];m=np.minimum(a,b);q=par.copy();np.minimum.at(q,a,m);np.minimum.at(q,b,m);q=q[q]
        if (q==par).all():return par[inv]
        par=q
BOCA=lambda z:.738-.5*z # línea que separa el cráneo de la mandíbula
rampa=lambda x,a,b:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
def tela(nom,sel,P,J,W,base,cols,filas,hueso):
    # Reparte los vértices de una tela entre una rejilla de nodos que el juego mueve con física
    Q=P[sel];y1,y0=Q[:,1].max()-.004,Q[:,1].min();v=np.clip((y1-Q[:,1])/(y1-y0),0,1);vs=np.linspace(0,1,24);cx=np.median(Q[:,0]) if cols==1 else 0
    an=np.array([np.percentile(np.abs(Q[np.abs(v-k)<.07][:,0]-cx),96) if (np.abs(v-k)<.07).sum()>4 else .02 for k in vs]);u=np.clip((Q[:,0]-cx)/np.interp(v,vs,an),-1,1)*.5+.5
    nod=[]
    for f in range(filas):
        for c in range(cols):
            fv=f/(filas-1);fu=c/(cols-1) if cols>1 else .5;x=cx+(fu*2-1)*np.interp(fv,vs,an) if cols>1 else cx;y=y1-(y1-y0)*fv
            d=(Q[:,0]-x)**2+(Q[:,1]-y)**2;k=np.argsort(d)[:14];nod.append([round(float(x if cols>1 else Q[k,0].mean()),5),round(float(y),5),round(float(Q[k,2].mean()),5)])
    gu=u*(cols-1);gv=v*(filas-1);cu=np.minimum(gu.astype(int),max(cols-2,0));fv=np.minimum(gv.astype(int),filas-2);a=gu-cu if cols>1 else gu*0;b=gv-fv;d=1 if cols>1 else 0
    J[sel]=np.stack([base+fv*cols+cu,base+fv*cols+cu+d,base+(fv+1)*cols+cu,base+(fv+1)*cols+cu+d],1);W[sel]=np.stack([(1-a)*(1-b),a*(1-b),(1-a)*b,a*b],1)
    print('  tela',nom,int(sel.sum()),'vértices');return{'nombre':nom,'base':base,'cols':cols,'filas':filas,'hueso':hueso,'p':nod}
def a_hueso(J,W,k,w):
    # Pasa una fracción w del peso de cada vértice al hueso k
    W*=(1-w)[:,None];i=W.argmin(1);r=np.arange(len(W));quita=(w>0);J[r[quita],i[quita]]=k;W[r[quita],i[quita]]=w[quita]
def huesos(g,bin):
    k=g['skins'][0];padre={c:i for i,q in enumerate(g['nodes']) for c in q.get('children',[])};nd=g['nodes'];jj=k['joints'];nh=[nd[j].get('name','').replace('mixamorig:','') for j in jj]
    M=np.linalg.inv(acc(g,bin,k['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1));return[[nh[i],jj.index(padre[j]) if padre.get(j) in jj else -1]+[round(float(x),5) for x in M[i][:3,3]] for i,j in enumerate(jj)]
def sueltas(P,q,J,W,base,lista,fijas=.09):
    # Las piezas pequeñas (hebillas, llaves, frascos) copian los pesos de lo que tienen debajo; las rígidas, un solo promedio
    b=np.where(np.isin(q,base))[0];n=J.max()+1
    for k in lista:
        s=np.where(q==k)[0];c=b[cerca(P[s],P[b])]
        if np.ptp(P[s],0).max()<fijas:D=densa(J[c],W[c],n).mean(0,keepdims=True);a,w=cuatro(D);J[s]=a;W[s]=w
        else:J[s]=J[c];W[s]=W[c]
METAL={'isolde':isolde_ropa.METAL,'campana':range(99),'voto':[0,1,3,4,5,6,8,9,10,11,14,15,16,17,18,20,21,22,24,25,26,27,30,31,32,33,34,35,36,37,38,39,40],'astrid':[5,8,9,14,20,21,25,40,45,54,61,72,80,105,106,112,119,137,140],'vaelen':[13,15,16,17,18,19,20,21,24,27,28,29,30,31,33,35,38,39,41,42,43,44,45,46,49,51,53,61,63,64,72,80,81,82,86,87,88,89,91,96,97,98,99,100,101,102,106,107,110,113,115,124,125,126,127,128,129,130,131,132,133,136,137,138,139,140,141,142,143,144,145,146,147,148,149,151,152,153]}
def convertir(nom,lado):
    g,bin=leer(busca({'vaelen':'Vaelen','astrid':'Astrid','voto':'the-vow','lobo':'personaje_sin_espadas','filo1':'espada_2_cadera','filo2':'espada_1_espalda','lynk':'LYNK, THE LOST SENTRY','tajo':'lynk_espada','egida':'lynk_escudo','isolde':'female knight 3d model','paula':'Paula, Crusher of Toes 3d model','maia':'Maia, the Thunderous Stray3d model','emma':'Emma, the Stray of Light 3d model','alas':'Emma, the Stray of Light 3d model'}.get(nom,nom)+'.glb'));p=g['meshes'][0]['primitives'][0];A=p['attributes']
    P=acc(g,bin,A['POSITION']);Q=acc(g,bin,A['NORMAL']);U=acc(g,bin,A['TEXCOORD_0']);I=acc(g,bin,p['indices']).ravel()
    if nom=='lobo':P=P-lobo.CENTRO
    if nom=='lynk':P=P-lynk.Z
    if nom=='maia':P=P-maia_ropa.Z
    def imagen(k): # textura del material: 0 = color, 1 = rugosidad y metal
        if 'textures' not in g:j=0
        else:j=g['textures'][g['materials'][p.get('material',0)]['pbrMetallicRoughness'][('baseColorTexture','metallicRoughnessTexture')[k]]['index']]['source']
        v=g['bufferViews'][g['images'][j]['bufferView']];o=v.get('byteOffset',0);return Image.open(io.BytesIO(bin[o:o+v['byteLength']])).convert('RGB')
    if nom=='maia': # la cara del dibujo (maia_cara.py necesita cv2); las piezas se numeran con la malla original
        import maia_cara;P0,q0=P,np.unique(piezas(P,I),return_inverse=True)[1].ravel();P,Q,U,T2,cara,orig=maia_cara.aplica(P,Q,U,I.reshape(-1,3),q0,imagen(0),busca('cara4.png'));I=T2.ravel()
    if nom=='katana': # venía con el mango y la hoja el doble de anchos que una de verdad, y el mango se comía los dedos: se encoge hacia su línea central
        y=P[:,1]*1.3;eje=np.interp(y,[0,.12,.17,.22,.27,.33,.4,.47,.55,.62,.78,.83,.97,1.07,1.22,1.3],[.025,.018,.013,.009,.0055,.0035,0,-.001,-.005,-.0065,-.0065,-.004,.003,.0145,.0285,.05])/1.3
        P=np.stack([eje+(P[:,0]-eje)*.6,np.where(y<.38,.38-(.38-y)*.82,y)/1.3,P[:,2]*.6],1);Q=Q*[1/.6,1,1/.6];Q=Q/np.linalg.norm(Q,axis=1)[:,None]
    lo,hi=P.min(0),P.max(0);ulo,uhi=U.min(0),U.max(0)
    if nom=='alas': # solo las alas, con su trozo de textura
        t=I.reshape(-1,3);v=emma_ropa.alas(P,np.unique(piezas(P,I),return_inverse=True)[1],I);v&=~((np.abs(P[:,0])<.045)&(P[:,2]>.02));t=t[v[t].all(1)];k=np.unique(t);I=np.searchsorted(k,t).ravel();P,Q,U=P[k],Q[k],U[k];lo,hi=P.min(0),P.max(0);recorte=U.min(0),U.max(0);U=(U-recorte[0])/(recorte[1]-recorte[0]);ulo,uhi=U.min(0),U.max(0)
    d={'min':lo.tolist(),'tam':(hi-lo).tolist(),'umin':ulo.tolist(),'utam':(uhi-ulo).tolist(),
       'P':b64(np.round((P-lo)/(hi-lo)*65535).astype(np.uint16)),'N':b64(np.round(np.clip(Q,-1,1)*127).astype(np.int8)),'U':b64(np.round((U-ulo)/(uhi-ulo)*65535).astype(np.uint16)),
       'I':b64(I.astype(np.uint16 if len(P)<65536 else np.uint32)),'n':len(P)}
    c=piezas(P,I);en=lambda lo,hi:np.array([k for k in np.unique(c) if (P[c==k].min(0)>=lo).all() and (P[c==k].max(0)<=hi).all()])
    if nom!='maia':q0=np.unique(c,return_inverse=True)[1]
    q=q0
    if nom=='astrid': # llega sin esqueleto: se lo ponemos aquí
        hu=esqueleto([h[:2] for h in huesos(*leer(busca('Vaelen.glb')))]);D,id=pesos(P,q,hu,None)
        def fija(l,**k):
            s=np.isin(q,l);D[s]=0
            for h,w in k.items():D[s,id[h]]=w
        fija([33,48,51,60,61,62,63,80,81,82,83,84,86,89,59,52,56,77,90,93,58],Head=1)
        for l,a in(('Left',[110,115,116]),('Right',[15,36,38])):fija(a,**{l+'Arm':.6,l+'Shoulder':.4})
        fija([14],Hips=1);fija([126,118],LeftArm=1);fija([13,17],RightArm=1);J,W=cuatro(D);n=len(hu);d['telas']=[]
        d['telas'].append(rodea('abrigo',q==12,P,J,W,n,11,6,'Hips',.545,tope=2.62,mezcla=.03,forma=.1));n+=66
        x,z=P[:,0],P[:,2]
        for nm,sel in(('trenza',(q==58)&(z>.0)&(P[:,1]<.835)&(x>.03)|np.isin(q,[96,100,101,107])),('trenza2',(q==58)&(z<-.03)&(P[:,1]<.835)|np.isin(q,[108,109,111,113]))):
            J2,W2=J.copy(),W.copy();d['telas'].append({**tela(nm,sel,P,J2,W2,n,1,6,'Head'),'forma':.16});une(J,W,sel,J2[sel],W2[sel],rampa(.835-P[sel,1],0,.03));n+=6
        blandas=[12,26,53,88,16,10,130,0,131];ya=blandas+[14,33,48,51,60,61,62,63,80,81,82,83,84,86,89,59,52,56,77,90,93,58,110,115,116,15,36,38,126,118,13,17,96,100,101,107,108,109,111,113,42]+[k for k in range(q.max()+1) if np.abs(P[q==k][:,0]).min()>.185]
        sueltas(P,q,J,W,blandas,[k for k in range(q.max()+1) if k not in ya]);d['huesos']=hu
    elif nom=='voto': # el jefe final, también sin esqueleto
        hu=esqueleto([h[:2] for h in huesos(*leer(busca('Vaelen.glb')))],coloso.CENTRO,coloso.LADO);D,id=coloso.pesos(P,q,hu)
        def fija(l,**k):
            s=np.isin(q,l);D[s]=0
            for h,w in k.items():D[s,id[h]]=w
        fija([22,24,25],Head=1);fija([23],Spine2=1);fija([14,16,17,20,21,26,27,31,32,34],Hips=1);fija([3,4,5,6,8,9,10,11],RightArm=.6,RightShoulder=.4);fija([35,36,40],LeftArm=.75,LeftShoulder=.25)
        fija([15,18],Spine2=.6,RightShoulder=.4);fija([30,33],Spine2=.6,LeftShoulder=.4);fija([0,1],RightForeArm=1);fija([37,38,39],LeftForeArm=1);J,W=cuatro(D)
        d['telas']=[rodea('faldon',np.isin(q,[12,19,29]),P,J,W,len(hu),12,6,'Hips',.488,cierra=True,mezcla=.03,forma=.08)];d['huesos']=hu
    elif nom=='lynk':
        hu=esqueleto([h[:2] for h in huesos(*leer(busca('Vaelen.glb')))],lynk.CENTRO,lynk.LADO);a=np.asarray(imagen(0).resize((2048,2048))).astype(float);a=a[(U[:,1]%1*2047).astype(int),(U[:,0]%1*2047).astype(int)]
        J,W,d['telas']=lynk.prepara(P,q,I,hu,a[:,0]>a[:,1]*2.2,piezas,sueltas,tela);d['huesos']=hu
    elif nom=='maia':
        hu=esqueleto([h[:2] for h in huesos(*leer(busca('Vaelen.glb')))],maia_ropa.CENTRO,maia_ropa.LADO);J,W,d['telas']=maia_ropa.prepara(P0,q0,hu,tela);J,W=J[orig],W[orig];q0=q0[orig];d['huesos']=hu
    elif nom=='lobo':
        W=acc(g,bin,A['WEIGHTS_0']).astype(float).copy();J=acc(g,bin,A['JOINTS_0']).astype(int);W/=np.maximum(W.sum(1,keepdims=True),1e-9)
        d['huesos'],J,W,d['telas']=lobo.prepara(P,q,J,W,huesos(g,bin),[h[:2] for h in huesos(*leer(busca('Vaelen.glb')))],tela)
    elif 'skins' in g:
        d['telas']=[];hu=huesos(g,bin);nh=[h[0] for h in hu];W=acc(g,bin,A['WEIGHTS_0']).astype(float).copy();J=acc(g,bin,A['JOINTS_0']).astype(int).copy();W/=np.maximum(W.sum(1,keepdims=True),1e-9)
        if nom=='vornak':hu.append(['Mandibula',nh.index('Head'),0,.745,-.004])
        n=len(hu)
        def pon(nm,sel,co,fi,h):
            nonlocal n;d['telas'].append(tela(nm,sel,P,J,W,n,co,fi,h));n+=co*fi
        if nom=='kaelor':
            for nm,lo,hi,co,fi,h in(('capa',[-.24,.05,-.2],[.24,.76,.05],7,9,'Spine2'),('faldon',[-.07,.17,.1],[.07,.48,.15],3,6,'Hips')):pon(nm,np.isin(c,en(lo,hi)) & np.isin(c,[k for k in np.unique(c) if (c==k).sum()>1500]),co,fi,h)
        if nom=='vornak':
            grande=np.bincount(c).argmax()
            pon('taparrabos',np.isin(c,[k for k in np.unique(c) if 500<(c==k).sum()<700 and P[c==k][:,1].min()<.17]),3,7,'Hips')
            pon('cadena',(c!=grande)&(P[:,0]>.215)&(P[:,0]<.265)&(P[:,1]<.4)&(P[:,2]<-.055)&(P[:,2]>-.1),1,6,'LeftForeArm')
            # pezuñas: el hueso de la punta venía mal puesto; se recoloca en el menudillo
            for s2 in('Left','Right'):
                x=1 if s2=='Left' else -1;t=nh.index(s2+'ToeBase');f=nh.index(s2+'Foot');hu[t][2:]=[x*.085,.034,-.068];sel=(P[:,0]*x>0)&(P[:,1]<.1)&(J<len(hu)).all(1);w=rampa(-P[:,1],-.052,-.03)
                J[sel]=[f,t,0,0];W[sel]=np.stack([1-w,w,w*0,w*0],1)[sel]
            # mandíbula
            kj=len(hu)-1
            w=rampa(BOCA(P[:,2])-P[:,1],0,.006)*rampa(P[:,2],-.002,.022)*(np.abs(P[:,0])<.045)*(P[:,1]>.6);a_hueso(J,W,kj,w);d['jaw']=kj
        if nom=='vaelen':
            d['telas'].append(rodea('falda',q==7,P,J,W,n,12,7,'Hips',.548,cierra=True,mezcla=.03,forma=.06));n+=84
            s5=(q==5)&(P[:,1]<.745)&(P[:,2]<-.035);J2,W2=J.copy(),W.copy();d['telas'].append(tela('manto',s5,P,J2,W2,n,7,8,'Spine2'));une(J,W,s5,J2[s5],W2[s5],rampa(.745-P[s5,1],0,.05));n+=56
            g5=[0,1,2,3,4,5,7,8,32,103,154,156,157,158];sueltas(P,q,J,W,[3,5,7,32],[k for k in range(q.max()+1) if k not in g5])
        if nom=='isolde':d['telas']=isolde_ropa.prepara(P,q,J,W,n,tela,sueltas)
        if nom=='paula':
            a=np.asarray(imagen(0).resize((2048,2048))).astype(float);d['telas'],mate=paula_ropa.prepara(P,q,I,a[(U[:,1]%1*2047).astype(int),(U[:,0]%1*2047).astype(int)],J,W,n,nh.index('Head'),tela,sueltas)
        if nom=='emma':
            P=P.copy();a=np.asarray(imagen(0).resize((2048,2048))).astype(float);d['telas'],joya,al=emma_ropa.prepara(P,q,I,a[(U[:,1]%1*2047).astype(int),(U[:,0]%1*2047).astype(int)],J,W,n,nh.index('Head'),tela,sueltas);t=I.reshape(-1,3);I=t[~al[t].any(1)].ravel()
        d['huesos']=hu
    if 'telas' in d:
        w=np.floor(W*255+1e-6).astype(int);w[np.arange(len(w)),W.argmax(1)]+=255-w.sum(1);d.update(J=b64(J.astype(np.uint8)),W=b64(w.astype(np.uint8)))
    elif nom=='espada': # espada: hoja, resto y runas en grupos separados
        t=I.reshape(-1,3);cc=c[t[:,0]];y=P[t][:,:,1].mean(1);run=np.isin(cc,[k for k in np.unique(c) if np.abs(P[c==k][:,0]).max()<.0135 and P[c==k][:,1].max()<.7]);z=np.where(run,2,np.where(y<.735-.0*y,0,1))
        o=np.argsort(z,kind='stable');I=t[o].ravel();d['grupos']=[int((z==i).sum())*3 for i in range(3)];print('  grupos',d['grupos'])
    elif nom=='tajo': # las runas y las gemas van aparte, para que brillen
        t=I.reshape(-1,3);cc=c[t[:,0]];z=np.where(np.isin(cc,[k for k in np.unique(c) if P[c==k][:,1].max()<.72 and np.ptp(P[c==k],0).max()<.09]),1,0);o=np.argsort(z,kind='stable');I=t[o].ravel();d['grupos']=[int((z==i).sum())*3 for i in range(2)];print('  grupos',d['grupos'])
    elif nom=='baston': # el cristal, las hojas y las gotas van aparte, para que brillen
        t=I.reshape(-1,3);a=np.asarray(imagen(0).resize((1024,1024))).astype(float);m=a[(U[t][:,:,1].mean(1)%1*1023).astype(int),(U[t][:,:,0].mean(1)%1*1023).astype(int)];y=P[t][:,:,1].mean(1);r=np.hypot(P[t][:,:,0].mean(1),P[t][:,:,2].mean(1))
        z=np.where((y>.86)&(r<.07)|(y<.085)&(r<.03),1,0);o=np.argsort(z,kind='stable');I=t[o].ravel();d['grupos']=[int((z==i).sum())*3 for i in range(2)];print('  grupos',d['grupos'])
    d['I']=b64(I.astype(np.uint16 if len(P)<65536 else np.uint32))
    t=cara if nom=='maia' else imagen(0);print(nom,'textura',t.size,'uv',ulo,uhi)
    if nom=='alas': # se recorta; el castaño del pelo que manchaba la raíz se vuelve nácar
        w,h=t.size;t=t.crop([int(recorte[0][0]*w),int(recorte[0][1]*h),int(np.ceil(recorte[1][0]*w)),int(np.ceil(recorte[1][1]*h))]);a=np.asarray(t).astype(float);k=np.clip((190-a[...,2])/40,0,1)[...,None];t=Image.fromarray((a*(1-k)+np.array([222,220,236])*k).astype(np.uint8))
    if max(t.size)>lado:t=t.resize((lado,lado*t.size[1]//t.size[0]),Image.LANCZOS)
    if nom=='voto':
        gr=coloso.grietas(P,Q,U,I.reshape(-1,3),q0,lado)[...,None];a=np.asarray(t).astype(float)/255;t=Image.fromarray((np.clip(a*(1-gr*.75)+gr*np.array([1.,.34,.06])*.95,0,1)*255).astype(np.uint8))
    def jpg(im,q=90):
        f=io.BytesIO();im.save(f,'JPEG',quality=q);return 'data:image/jpeg;base64,'+b64(f.getvalue())
    d['tex']=jpg(t)
    # metal y rugosidad (los grises son acero; lo saturado es tela, cuero o piel) y brillo de las brasas
    q=np.asarray(t.resize((1024,1024),Image.LANCZOS)).astype(float)/255;mx=q.max(2);sat=(mx-q.min(2))/np.maximum(mx,.02);lum=q.mean(2)
    met=np.clip((.42-sat)/.25,0,1)*.8 if nom!='vornak' else sat*0;rug=np.clip((.78 if nom!='vornak' else .82)-met*.32-(lum-.4)*.3,.3,1)
    if nom in METAL: # el metal se pinta pieza por pieza
        m=Image.new('L',(1024,1024));dr=ImageDraw.Draw(m)
        for t3 in I.reshape(-1,3)[np.isin(q0[I.reshape(-1,3)[:,0]],METAL[nom])]:dr.polygon([tuple(v) for v in (U[t3]%1*1024).tolist()],fill=255,outline=255)
        k=np.asarray(m)/255.;met=k*.78;rug=np.clip(.86-(lum-.3)*.35,.6,1)*(1-k)+k*(.52-(lum-.3)*.3)
    if nom=='lobo':
        m=Image.new('L',(1024,1024));dr=ImageDraw.Draw(m)
        for t3 in I.reshape(-1,3)[~np.isin(q0[I.reshape(-1,3)[:,0]],lobo.PELO)]:dr.polygon([tuple(v) for v in (U[t3]%1*1024).tolist()],fill=255,outline=255)
        k=np.asarray(m)/255.*np.clip((.42-sat)/.2,0,1);met=k*.8;rug=np.clip(.9-(lum-.4)*.25,.65,1)*(1-k)+k*(.5-(lum-.35)*.3)
    if nom=='paula': # el acero va soldado al cuerpo: lo gris es metal, menos el pelo, la cara y el pantalón
        m=Image.new('L',(1024,1024));dr=ImageDraw.Draw(m)
        for t3 in I.reshape(-1,3)[~mate[I.reshape(-1,3)[:,0]]]:dr.polygon([tuple(v) for v in (U[t3]%1*1024).tolist()],fill=255,outline=255)
        k=np.asarray(m)/255.*np.clip((.4-sat)/.14,0,1);met=k*.8;rug=np.clip(.86-(lum-.3)*.35,.6,1)*(1-k)+k*(.5-(lum-.3)*.3)
    if nom in('emma','alas'): # tela, piel y pelo son mates; solo las joyas de plata llevan algo de metal
        m=Image.new('L',(1024,1024));dr=ImageDraw.Draw(m)
        if nom=='emma':
            for t3 in I.reshape(-1,3)[np.isin(q0[I.reshape(-1,3)[:,0]],joya)]:dr.polygon([tuple(v) for v in (U[t3]%1*1024).tolist()],fill=255,outline=255)
        k=np.asarray(m)/255.*np.clip((.3-sat)/.12,0,1);met=k*.55;rug=np.clip(.88-(lum-.3)*.25,.68,1)*(1-k)+k*.45
    if nom=='maia': # la laca roja brilla sin ser metal; el emblema y las hebillas sí lo son
        r1,g1=q[...,0],q[...,1];laca=rampa(r1/np.maximum(g1,.02),1.7,2.6)*rampa(r1,.16,.3);laca[int(1024*.8):]=0 # la franja de abajo es la cara
        m=Image.new('L',(1024,1024));dr=ImageDraw.Draw(m)
        for t3 in I.reshape(-1,3)[np.isin(q0[I.reshape(-1,3)[:,0]],maia_ropa.METAL)]:dr.polygon([tuple(v) for v in (U[t3]%1*1024).tolist()],fill=255,outline=255)
        k=np.asarray(m)/255.;met=k*.75+laca*.22*(1-k);rug=np.clip(.88-(lum-.3)*.3,.62,1)*(1-laca)+laca*.44;rug=rug*(1-k)+k*.45
    if nom in('lynk','tajo'): # estos traen su propio mapa
        k=np.asarray(imagen(1).resize((1024,1024),Image.LANCZOS))/255.;rug,met=k[...,1],k[...,2]*.85
    d['orm']=jpg(Image.fromarray((np.stack([sat*0+1,rug,met],2)*255).astype(np.uint8)),85)
    if nom in('kaelor','voto'):
        q=np.asarray(t.resize((2048,2048),Image.LANCZOS)).astype(float)/255;r,g2,b2=q[...,0],q[...,1],q[...,2];m=rampa(r-b2,.42,.7)*rampa(g2,.22,.42);d['luz']=jpg(Image.fromarray((np.clip(q*m[...,None],0,1)*255).astype(np.uint8)),85)
    if nom.startswith('filo'): # las runas azules son la única luz de la hoja
        q=np.asarray(t.resize((1024,1024),Image.LANCZOS)).astype(float)/255;m=rampa(q[...,2]-q[...,0],.16,.4)*rampa(q[...,2],.4,.7);d['luz']=jpg(Image.fromarray((np.clip(q*m[...,None],0,1)*255).astype(np.uint8)),88)
    if nom=='egida': # runas doradas
        q=np.asarray(t.resize((1024,1024),Image.LANCZOS)).astype(float)/255;m=rampa(q[...,0]-q[...,2],.24,.42)*rampa(q[...,0],.45,.65);d['luz']=jpg(Image.fromarray((np.clip(q*m[...,None]*1.2,0,1)*255).astype(np.uint8)),88)
    s=f"(window.MODELOS3D=window.MODELOS3D||{{}}).{nom}={json.dumps(d,separators=(',',':'))};\n";os.makedirs(os.path.join(RAIZ,'js','modelos3d'),exist_ok=True)
    open(os.path.join(RAIZ,'js','modelos3d',nom+'.js'),'w').write(s);print(nom,len(s)//1024,'KB')
for n,l in(('kaelor',2048),('vornak',2048),('espada',1024),('vaelen',2048),('astrid',2048),('voto',2048),('lobo',2048),('filo1',1024),('filo2',1024),('lynk',2048),('tajo',1024),('egida',1536),('isolde',2048),('paula',2048),('mazo',1024),('maia',2048),('katana',1024),('campana',1024),('emma',2048),('alas',1024),('baston',1024)):
    if len(sys.argv)<2 or n in sys.argv[1:]:convertir(n,l)
