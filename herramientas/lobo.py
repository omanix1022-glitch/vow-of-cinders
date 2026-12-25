# El caballero lobo llega con esqueleto de Unreal: aquí se pasa a los huesos de Mixamo que usa el juego, y se separan capa y faldón.
import numpy as np
from ropa import rodea,une,rampa,cuatro,densa
CENTRO=np.array([.00977,0,.075]) # el modelo venía algo corrido
UE=dict(Hips='pelvis',Spine='spine_01',Spine1='spine_03',Spine2='spine_05',Neck='neck_01',Head='head')
PELO=[12,62,31,49,28,92] # pelaje, tela y cuero: nada de esto brilla como metal
for l,s in(('Left','_l'),('Right','_r')):
    UE.update({l+a:b+s for a,b in dict(Shoulder='clavicle',Arm='upperarm',ForeArm='lowerarm',Hand='hand',UpLeg='thigh',Leg='calf',Foot='foot',ToeBase='ball').items()})
    UE.update({f'{l}Hand{d}{i}':f'{d.lower()}_0{i}{s}' for d in('Thumb','Index','Middle','Ring','Pinky') for i in(1,2,3)})
def une_huesos(n):
    # A qué hueso del juego van los que sobran (giros, vértebras y palma)
    if n.startswith('spine_02'):return 'Spine'
    if n.startswith('spine_04'):return 'Spine1'
    if n=='neck_02':return 'Neck'
    if n=='root':return 'Hips'
    s='Left' if n.endswith('_l') else 'Right'
    for a,b in(('upperarm','Arm'),('lowerarm','ForeArm'),('thigh','UpLeg'),('calf','Leg'),('ik_foot','Foot'),('ik_hand','Hand')):
        if n.startswith(a):return s+b
    if 'metacarpal' in n:return s+'Hand'
    raise KeyError(n)
def prepara(P,q,J,W,ue,orden,tela):
    # orden = [(nombre, padre)] de Mixamo; ue = huesos del archivo
    inv={v:k for k,v in UE.items()};pos={inv[h[0]]:np.array(h[2:])-CENTRO for h in ue if h[0] in inv}
    for l in('Left','Right'):
        for d in('Thumb','Index','Middle','Ring','Pinky'):a,b=pos[f'{l}Hand{d}2'],pos[f'{l}Hand{d}3'];pos[f'{l}Hand{d}4']=b+(b-a)*.9
        pos[l+'Toe_End']=pos[l+'ToeBase']+np.array([0,-.002,.055])
    pos['HeadTop_End']=pos['Head']+np.array([0,.12,0]);hu=[[n,pa]+[round(float(x),5) for x in pos[n]] for n,pa in orden];id={h[0]:i for i,h in enumerate(hu)}
    mapa=np.array([id[inv.get(h[0]) or une_huesos(h[0])] for h in ue]);D=densa(mapa[J],W,len(hu))
    J,W=cuatro(D);n=len(hu);telas=[];y,z=P[:,1],P[:,2];ax=np.abs(P[:,0])
    s=(q==12)&(y<.69)&(z<-.055)&~((ax>.17)&(y>.56));J2,W2=J.copy(),W.copy();telas.append({**tela('capa',s,P,J2,W2,n,8,9,'Spine2'),'forma':.1});une(J,W,s,J2[s],W2[s],rampa(.69-y[s],0,.07));n+=72
    fal=np.array([k for k in np.unique(q) if P[q==k,1].min()>.27 and P[q==k,1].max()<.555 and ax[q==k].max()<.19 and k!=53]);telas.append(rodea('falda',np.isin(q,fal),P,J,W,n,12,6,'Hips',.475,cierra=True,mezcla=.05,forma=.1))
    return hu,J,W,telas
