# Convierte las animaciones de Mixamo (referencias/*-animations/*.fbx) y las libres de Quaternius, KayKit, karate, ACCAD y CMU (assets/animaciones) en js/movimientos3d.js
# Uso: python herramientas/animaciones.py
# Guarda, a 30 cuadros por segundo, cuánto gira cada hueso respecto a la pose en T; actores.js lo pasa a cada personaje.
import os,base64,json
import numpy as np
import fbx,glb,ue,captura,fenric,kaelor,vornak,vaelen,astrid,voto,centinela,isolde,paula,maia,emma
from lugares import busca
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));K=busca('kaelor-animations')+'/';V=busca('vorna-animations')+'/';G=K+'great sword '
E=busca('Vaelen, el Escriba sin Rostro animations')+'/';A_=busca('Astrid, la Sombra de la Plaga animations')+'/pistol '
D_=R+'/assets/animaciones/descargas/';U1=D_+'Universal_Animation_Library[Standard]/Universal Animation Library[Standard]/Unreal-Godot/UAL1_Standard_RM.glb#'
U2=D_+'Universal_Animation_Library_2[Standard]/Universal Animation Library 2[Standard]/Unreal-Godot/UAL2_Standard_RM.glb#';KG=D_+'KayKit_Free_1.1/KayKit_Character_Animations_1.1/Animations/gltf/Rig_Large/Rig_Large_'
Q=['Hips','Spine','Spine1','Spine2','Neck','Head']+[l+b for l in('Right','Left')for b in('Shoulder','Arm','ForeArm','Hand','Foot','ToeBase')]
ESP=np.array([.8032,.5930,-.0562]) # eje de la espada dentro de la mano derecha, medido en la guardia
# nombre: (archivo, primer cuadro, último cuadro, avance, espejo). Cuadros a 60 por segundo.
# avance: q = quieto (se conserva el vaivén), l = quita el avance parejo (caminar), s = quita el avance suavizado
CLIPS={
 'k_idle':(G+'idle (3)',148,160,'q'),'k_anda':(G+'walk',0,82,'l'),'k_atras':(G+'run',0,44,'l'),'k_corre':(G+'run (2)',0,36,'l'),
 'k_agacha':(G+'crouching (3)',0,110,'q'),'k_levanta':(G+'crouching (2)',0,42,'s'),'k_salta':(G+'jump (2)',0,54,'q'),
 'k_golpe2':(G+'impact (2)',0,72,'q'),'k_golpe3':(G+'impact (3)',0,76,'q'),'k_golpe5':(G+'impact (5)',0,58,'q'),'k_golpe4':(G+'impact (4)',0,40,'q'),
 'k_tajo':(G+'slash',0,76,'q'),'k_tajo3':(G+'slash (3)',0,110,'q'),'k_tajo4':(G+'slash (4)',0,108,'s'),'k_tajo5':(G+'slash (5)',0,86,'q'),
 'k_salto':(G+'jump attack',0,130,'s'),
 'k_patada':(G+'kick',0,90,'q'),'k_patada2':(G+'kick (2)',0,104,'q'),'k_conjuro':(K+'spell cast',0,68,'q'),'k_invoca':(G+'casting',0,288,'q'),
 'k_muere':(K+'two handed sword death',0,144,'s'),
 'v_idle':(V+'mutant breathing idle',0,240,'q'),'v_anda':(V+'mutant walking',0,84,'l'),'v_corre':(V+'mutant run',0,52,'l'),
 'v_puno':(V+'mutant punch',0,66,'q'),'v_zarpazo':(V+'mutant swiping',0,160,'s',1),'v_salto':(V+'mutant jump attack',0,200,'s'),'v_brinca':(V+'mutant jumping',0,190,'q'),
 'v_ruge':(V+'mutant roaring',0,324,'q'),'v_muere':(V+'mutant dying',0,240,'s'),
 'v_puno2':(V+'mutant punch',0,66,'q',1),'v_directo':(V+'jump attack',144,226,'s',1),'v_flexiona':(V+'mutant flexing muscles',60,250,'q'),
 'e_idle':(E+'standing idle',0,112,'q'),'e_anda':(E+'Standing Walk Forward',0,68,'l'),'e_atras':(E+'Standing Walk Back',0,72,'l'),'e_corre':(E+'Standing Sprint Forward',0,34,'l'),'e_huye':(E+'Standing Run Back',0,37,'l'),
 'e_agacha':(E+'Crouch Idle',0,81,'q'),'e_salta':(E+'Standing Jump',0,141,'q'),'e_bloquea':(E+'Standing Block React Large',0,80,'q'),'e_golpe':(E+'Standing React Large From Front',0,82,'s'),'e_golpe1':(E+'Standing React Small From Front',0,71,'q'),
 'e_mano1':(E+'Standing 1H Magic Attack 01',0,126,'q'),'e_mano2':(E+'Standing 1H Magic Attack 02',0,122,'q'),'e_mano3':(E+'Standing 1H Magic Attack 03',0,126,'q'),'e_alza':(E+'standing 1H cast spell 01',0,110,'q'),
 'e_brota':(E+'Standing 2H Cast Spell 01',0,130,'q'),'e_empuja':(E+'Standing 2H Magic Attack 01',0,150,'q'),'e_empuja2':(E+'Standing 2H Magic Attack 02',0,146,'q'),'e_suelo':(E+'Standing 2H Magic Area Attack 01',0,163,'q'),'e_estalla':(E+'Standing 2H Magic Area Attack 02',0,180,'q'),
 'a_idle':(A_+'idle',0,80,'q'),'a_anda':(A_+'walk',0,48,'l'),'a_atras':(A_+'walk backward',0,62,'l'),'a_corre':(A_+'run',0,30,'l'),'a_huye':(A_+'run backward',0,32,'l'),'a_salta':(A_+'jump',0,120,'q'),
 'a_rodilla':(A_+'kneeling idle',0,120,'q'),'a_baja':(A_+'stand to kneel',0,60,'q'),'a_lanza':(E+'Standing 1H Magic Attack 01',0,126,'q',1),
 # Quaternius (CC0)
 'u_idle':(U1+'Sword_Idle',0,100,'q'),'u_trota':(U1+'Jog_Fwd_Loop',0,56,'l'),'u_anda':(U1+'Walk_Loop',0,80,'l'),
 'u_tajoA':(U2+'Sword_Regular_A',0,26,'s'),'u_tajoB':(U2+'Sword_Regular_B',0,32,'s'),'u_tajoC':(U2+'Sword_Regular_C',0,120,'s'),'u_combo':(U2+'Sword_Regular_Combo',0,180,'s'),'u_pesado':(U2+'Sword_Heavy_Combo',0,260,'s'),
 'u_embiste':(U2+'Sword_Dash',0,94,'s'),
 'u_vuela':(U2+'Hit_Knockback',0,50,'s'),'u_muere':(U1+'Death01',0,9999,'s'),'u_levanta':(U2+'LayToIdle',0,92,'s'),
 'u_brinca':(U2+'NinjaJump_Start',0,58,'q'),'u_aire':(U2+'NinjaJump_Idle_Loop',0,120,'q'),'u_cae':(U2+'NinjaJump_Land',0,76,'q'),
 'u_directo':(U1+'Punch_Cross',0,60,'q'),'u_jab':(U1+'Punch_Jab',0,52,'q'),'u_dispara':(U1+'Pistol_Shoot',0,38,'q'),'u_apunta':(U1+'Pistol_Idle_Loop',0,100,'q'),
 # KayKit (CC0)
 'g_dos':(KG+'CombatMelee.glb#Melee_Dualwield_Slash',0,62,'s'),'g_combo':(KG+'CombatMelee.glb#Melee_Dualwield_SlashCombo',0,96,'s'),'g_patada':(KG+'CombatMelee.glb#Melee_Unarmed_Kick',0,102,'s'),
 # Mixamo que no se usaban
 'k_idle4':(G+'idle (4)',0,200,'q'),'k_cubre':(G+'blocking',0,100,'q'),
 'v_salta':(V+'mutant jumping (2)',0,9999,'q'),
 'k_gana':(G+'idle (5)',10,280,'q'),'k_paso':(G+'walk (2)',0,9999,'q'),'k_brinco':(E+'Standing Jump',0,9999,'q'),'k_vuela':(U2+'Hit_Knockback',0,9999,'q'),'k_cede':(E+'Standing React Death Left',0,9999,'q'),
 'w_sacudeI':(E+'Standing React Small From Left',0,120,'s'),'w_sacudeD':(E+'Standing React Small From Right',0,120,'s'),'w_sacudeF':(E+'Standing React Small From Front',0,120,'s'),'w_muere':(E+'Standing React Death Backward',0,9999,'q'),
 'e_golpeI':(E+'Standing React Large From Left',0,90,'s'),'e_golpeD':(E+'Standing React Large From Right',0,90,'s'),
 'e_muere':(E+'Standing React Death Backward',0,200,'s'),'e_cubre':(E+'Standing Block Idle',0,100,'q'),
 'e_retira':(KG+'MovementAdvanced.glb#Dodge_Backwards',0,9999,'q'),'e_sacude':(KG+'General.glb#Hit_A',0,120,'s'),'e_sacudeI':(KG+'General.glb#Hit_A',0,120,'s',1),'e_cede':(E+'Standing React Death Right',0,9999,'q'),'a_cede':(E+'Standing React Death Backward',0,9999,'q'),
}
# Lynk con escudo: Quaternius y KayKit (las dos CC0) y una caída de Mixamo. centinela.py las prepara
KM=KG.replace('Large','Medium');KC=KM+'CombatMelee.glb#Melee_'
CLIPS.update({n:(a,0,9999,'q') for n,a in dict(y_idle=U2+'Idle_Shield_Loop',y_rota=U2+'Idle_Shield_Break',y_carga=U2+'Shield_Dash',y_escudo=U2+'Shield_OneShot',y_rueda=U1+'Roll',y_tajo=U1+'Sword_Attack',
 y_desA=U2+'Slide_Start',y_desB=U2+'Slide_Exit',y_punza=KC+'1H_Attack_Stab',y_hacha=KC+'1H_Attack_Jump_Chop',y_golpea=KC+'Block_Attack',y_cae=KM+'General.glb#Death_A',y_sube=KM+'Simulation.glb#Lie_StandUp',y_cede=E+'Standing React Death Forward').items()})
# Emma: las que eligió el jugador y no usaba nadie (Mixamo, Quaternius y KayKit)
CLIPS.update({'xk_anda2':(G+'walk (2)',0,9999,'l'),'xk_alto':(G+'high spin attack',0,9999,'s'),'x_cubrefin':(E+'Standing Block End',0,9999,'q'),'x_conjura1':(U1+'Spell_Simple_Enter',0,9999,'q'),
 'x_deslizaini':(U2+'Slide_Start',0,9999,'s'),'x_corta2':(KC+'1H_Attack_Jump_Chop',0,9999,'s'),'x_aire':(KM+'MovementBasic.glb#Jump_Idle',0,9999,'q'),'x_invoca':(KM+'CombatRanged.glb#Ranged_Magic_Summon',0,9999,'q')})
# Espada y escudo de Lynk (paquete de DOGUN en Fab). CC-BY 4.0, con crédito en CREDITS.txt. Van en un archivo aparte; sin él, movimientos.js usa las libres
S_='ue:AS_SWS_'
try:busca('AS_SWS_Idle_Combat.fbx');CLIPS.update({'s_idle':(S_+'Idle_Combat',0,9999,'q'),'s_cubre':(S_+'Guard_Loop',0,9999,'q'),'s_anda':(S_+'Walk_F_Loop_RM',0,9999,'l'),'s_trota':(S_+'Jog_F_Loop_RM',0,9999,'l'),
 's_combo1':(S_+'Combo_01',0,9999,'q'),'s_combo2':(S_+'Combo_02',0,9999,'q'),'s_salto':(S_+'Skill_01_JumpSlash',0,9999,'q'),'s_doble':(S_+'Skill_03_DoubleSlash',0,9999,'q'),
 's_golpe':(S_+'Hit_Light_F',0,9999,'q'),'s_esquiva':(S_+'Evade_F',0,9999,'q')})
except FileNotFoundError:pass
# Patadas de Fenric, de capturas reales. nombre: (lector, archivo, pierna, segundo del golpe, antes, después, cuánto queda del brazo grabado)
# Van a 120 cuadros por segundo, el doble que las demás, para no perder el latigazo.
REAL={
 'l_low':(captura.karate,D_+'Karate_Kyokushin_CC0/B0371_S3_T1.c3d','Right',1.77,.4,.7,.3),
 'l_barre':(captura.bvh,D_+'ACCAD_CC-BY-3.0/Male2_G13_CrescentRight.bvh','Right',.83,.4,.7,.3),
 'l_pisa':(captura.bvh,D_+'ACCAD_CC-BY-3.0/Male2_G3_SidekickLeadingRight.bvh','Right',.63,.4,.7,0),
}
def cuat(M): # matrices -> cuaterniones xyzw, continuos en el tiempo
    m=M.reshape(-1,3,3);t=np.stack([1+m[:,0,0]-m[:,1,1]-m[:,2,2],1-m[:,0,0]+m[:,1,1]-m[:,2,2],1-m[:,0,0]-m[:,1,1]+m[:,2,2],1+m[:,0,0]+m[:,1,1]+m[:,2,2]],1);k=t.argmax(1);q=np.zeros((len(m),4))
    a,b,c=m[:,2,1]-m[:,1,2],m[:,0,2]-m[:,2,0],m[:,1,0]-m[:,0,1];d,e,f=m[:,1,0]+m[:,0,1],m[:,0,2]+m[:,2,0],m[:,2,1]+m[:,1,2]
    F=np.stack([np.stack([t[:,0],d,e,a],1),np.stack([d,t[:,1],f,b],1),np.stack([e,f,t[:,2],c],1),np.stack([a,b,c,t[:,3]],1)],1);q=F[np.arange(len(m)),k];q/=np.linalg.norm(q,axis=1)[:,None]
    for i in range(1,len(q)):
        if q[i]@q[i-1]<0:q[i]*=-1
    return q
def suaviza(x,s=9):
    n=min(s*3,len(x)-1);k=np.exp(-.5*(np.arange(-n,n+1)/s)**2);k/=k.sum();return np.convolve(np.concatenate([2*x[0]-x[n:0:-1],x,2*x[-1]-x[-2:-n-2:-1]]),k,'valid')
ref=fbx.animacion(V+'mutant breathing idle.fbx');ir=ref['nombres'].index;W0,P0=ref['W0'],ref['P0']
u=lambda v:[round(float(x),4) for x in v/np.linalg.norm(v)]
base={'q':Q,'cadera':round(float(P0[ir('Hips')][1]),4),'tobillo':round(float(P0[ir('LeftFoot')][1]),4),'dedo':round(float(P0[ir('LeftToeBase')][1]),4),'espada':u(W0[ir('RightHand')]@ESP),'brazo':{}}
for l in('Right','Left'):
    p=lambda b:P0[ir(l+b)]
    base['brazo'][l]={'U':u(p('ForeArm')-p('Arm')),'F':u(p('Hand')-p('ForeArm')),'H':u(p('HandMiddle1')-p('Hand')),'nud':u(p('HandIndex1')-p('HandPinky1'))}
print(base)
M=np.diag([-1.,1,1]);otro=lambda b:b.replace('Right','#').replace('Left','Right').replace('#','Left');sal={};tot=0
for n,c in CLIPS.items():
    a=glb.animacion(*c[0].split('#'),ref) if '#' in c[0] else ue.animacion(c[0][3:]+'.fbx',ref) if c[0][:3]=='ue:' else fbx.animacion(c[0]+'.fbx');ix=a['nombres'].index;esp=len(c)>4;i1=min(c[2],a['n']-1);fr=np.arange(c[1],i1+1,2);W,P=a['W'],a['P'].copy()
    h=P[:,ix('Hips')];z=h[:,2]
    if c[3]=='l':raiz=z[c[1]]+(z[i1]-z[c[1]])*(np.arange(a['n'])-c[1])/(i1-c[1]);avance=z[i1]-z[c[1]]
    elif c[3]=='s':raiz=suaviza(z);avance=0
    else:raiz=np.full(a['n'],z[c[1]]);avance=0
    P[:,:,2]-=raiz[:,None]
    if c[3]=='s':x=suaviza(h[:,0].copy(),14);P[:,:,0]-=x[:,None]
    else:P[:,:,0]-=h[:,0].mean() if c[3]=='l' else h[c[1],0]
    P=P[fr];W=W[fr];m=lambda b:ix(otro(b) if esp else b);mr=lambda b:ir(otro(b) if esp else b);es=np.array([-1.,1,1]) if esp else np.ones(3);S=[P[:,ix('Hips')]*es]
    D=lambda b:(lambda d:M@d@M if esp else d)(W[:,m(b)]@W0[mr(b)].T)
    for l in('Right','Left'):S+=[P[:,m(l+'Foot')]*es,P[:,m(l+'ToeBase')]*es]
    pol=[D(l+'UpLeg')[:,:,2] for l in('Right','Left')]
    ma=lambda l:P[:,ix(l+'Hand')]*.05+P[:,ix(l+'HandMiddle1')]*.95
    dos=np.clip((.46-np.linalg.norm(ma('Right')-ma('Left'),axis=1))/.14,0,1) if n.startswith(('k_','xk_')) else np.zeros(len(fr))
    A=np.concatenate([np.concatenate(S,1)*8000,np.concatenate(pol,1)*32000,dos[:,None]*32000]+[cuat(D(b))*32000 for b in Q],1)
    A=np.clip(np.round(A),-32767,32767).astype('<i2');tot+=A.nbytes
    sal[n]={'i':c[1],'n':len(fr),'a':round(float(avance),4),'d':base64.b64encode(A.tobytes()).decode()};print(n,A.shape,'avance %.2f'%avance,'manos %.1f-%.1f'%(dos.min(),dos.max()),'cadera y %.2f-%.2f z %.2f-%.2f'%(S[0][:,1].min(),S[0][:,1].max(),S[0][:,2].min(),S[0][:,2].max()))
guar={b:x[0] for b,x in captura.deco(sal['u_idle'],Q).items()}
for n,(lee,arch,pie,ti,antes,des,br) in REAL.items():
    D=captura.guardia(captura.clip(lee(arch),ref,base['brazo'],pie,max(0,ti-antes),ti+des,ti),guar,br);sal[n]=captura.empaca(D,Q,cuat);print(n,sal[n]['n'],'golpe en el cuadro %.1f'%D['imp'])
sal.update(fenric.crea(ref,base,sal['u_idle'],Q,cuat,D_,sal.pop('u_muere')));sal.update(kaelor.crea(ref,base,sal['k_idle'],Q,cuat,D_,{n:sal.pop(n) for n in('k_paso','k_brinco','k_vuela','k_cede')}));sal.update(vornak.crea(ref,base,sal['v_idle'],Q,cuat,D_,sal['k_muere']));sal.update(vaelen.crea(ref,base,sal['e_idle'],Q,cuat,D_,{'e_muere':sal['e_muere'],**{n:sal.pop(n) for n in('e_retira','e_sacude','e_sacudeI','e_cede')}}));sal.update(astrid.crea(ref,base,sal['a_idle'],Q,cuat,D_,{'a_cede':sal.pop('a_cede')}));sal.update(voto.crea(ref,base,sal['v_idle'],Q,cuat,D_,{'v_muere':sal['v_muere'],**{n:sal.pop(n) for n in('w_sacudeI','w_sacudeD','w_sacudeF','w_muere')}}))
sal.update(centinela.crea(ref,base,Q,cuat,D_,{n:sal.pop(n) for n in list(sal) if n.startswith('y_')},sal.get('s_idle')))
sal.update(isolde.crea(ref,base,Q,cuat,D_,None,sal['e_muere'] if 'e_muere' in sal else sal['v_muere']))
sal.update(paula.crea(ref,base,Q,cuat,D_,sal['e_muere'] if 'e_muere' in sal else sal['v_muere']))
sal.update(maia.crea(ref,base,Q,cuat,D_,sal['e_muere'] if 'e_muere' in sal else sal['v_muere']))
sal.update(emma.crea(ref,base,Q,cuat,D_,sal['e_muere'] if 'e_muere' in sal else sal['v_muere']))
fab={n:sal.pop(n) for n in list(sal) if n.startswith('s_')}
if fab:open(R+'/js/movimientoslynk.js','w',encoding='utf8',newline='\n').write('// Generado por herramientas/animaciones.py. Animaciones de DOGUN (CC-BY 4.0), adaptadas\nObject.assign(MOV3D.clips,'+json.dumps(fab,separators=(',',':'))+');\n')
open(R+'/js/movimientos3d.js','w',encoding='utf8').write('// Generado por herramientas/animaciones.py a partir de Mixamo, Quaternius (CC0), KayKit (CC0), karate Kyokushin (CC0), ACCAD (CC-BY 3.0) y CMU. No editar a mano.\nconst MOV3D='+json.dumps({'base':base,'clips':sal},separators=(',',':'))+';\n');print('KB',tot//1024)
