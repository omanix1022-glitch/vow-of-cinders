// Da vida a los modelos: captura de movimiento (movimientos.js) o poses propias (datos.js), más inercia, telas y estelas.

const ESC=['hy','hz','lp','tw','ro','hp','hd','j','rx','ry'],VEC=['R','L','FR','FL','S'],I={};
ESC.forEach((k,i)=>I[k]=i);VEC.forEach((k,i)=>I[k]=10+i*3);
const aplana=p=>{const a=new Float32Array(25);ESC.forEach((k,i)=>a[i]=p[k]||0);VEC.forEach((k,i)=>a.set(p[k]||[0,1,0],10+i*3));return a};
const suave=u=>u*u*(3-2*u),limita=(v,a,b)=>Math.max(a,Math.min(b,v));
// Cuadros que cada parte se adelanta (+) o se retrasa (-): el golpe nace en los pies y la cadera, y termina en el arma
const LEAD=new Float32Array(25);
for(const[k,v]of Object.entries({hy:1.2,hz:1.6,tw:1.5,lp:.8,ro:.8,hp:-1,hd:-1.5,FR:1,FL:1,S:-.7}))for(let i=0;i<(I[k]>9?3:1);i++)LEAD[I[k]+i]=v;

// Curvas: cada pose guarda también la velocidad con la que se pasa por ella, para no frenar en cada una
function curva(keys){
  const r=keys.map(([t,p])=>({t,p,m:new Float32Array(25)}));
  for(let i=1;i<r.length-1;i++){const a=r[i-1],b=r[i],c=r[i+1],h0=b.t-a.t,h1=c.t-b.t;
    for(let k=0;k<25;k++){const d0=(b.p[k]-a.p[k])/h0,d1=(c.p[k]-b.p[k])/h1;
      if(Math.abs(c.p[k]-b.p[k])<1e-4)b.m[k]=d0*.6; // llega al golpe con fuerza y se pasa un poco
      else if(d0*d1>0){const m=(d0*h1+d1*h0)/(h0+h1),x=3*Math.min(Math.abs(d0),Math.abs(d1));b.m[k]=limita(m,-x,x)}}}
  return r;
}
const ANIM={};
for(const[tipo,d]of Object.entries(DATOS)){
  const st=d.poses.stand,poses={},mov={};
  for(const[n,p]of Object.entries(d.poses))poses[n]=aplana({...st,...p});
  for(const[id,g]of Object.entries(d.golpes)){
    const nb=/^c[LH]/.test(id)?'crouch':id[0]==='j'?'air':'stand',base={...st,...d.poses[nb]},b=aplana(base);
    const arma=(k,fin)=>{const r=[[0,b],...k.map(([t,o])=>[t,aplana({...base,...o})])];if(fin)r.push([fin,b]);return curva(r)};
    mov[id]=arma(g.k,g.salta||id[0]==='j'?0:g.st+g.ac+g.rc);
    if(g.gk)mov[id+'_g']=arma(g.gk,g.gt);
  }
  ANIM[tipo]={poses,mov};
}
function muestra(r,t,out){
  const n=r.length-1;
  for(let k=0;k<25;k++){
    const q=t+LEAD[k];let i=0;while(i<n&&r[i+1].t<=q)i++;
    if(i===n){out[k]=r[n].p[k];continue}
    const a=r[i],b=r[i+1],h=b.t-a.t,u=Math.max(0,(q-a.t)/h),u2=u*u,u3=u2*u;
    out[k]=(2*u3-3*u2+1)*a.p[k]+(u3-2*u2+u)*h*a.m[k]+(3*u2-2*u3)*b.p[k]+(u3-u2)*h*b.m[k];
  }
}

const _a=V(0,0,0),_b=V(0,0,0),_c=V(0,0,0),_d=V(0,0,0);
// Codo o rodilla: dobla dos segmentos hacia el lado indicado por polo. Ajusta fin si queda fuera de alcance.
// Deja en _a la dirección inicio-fin y en _b hacia dónde apunta la articulación.
function doblar(ini,fin,l1,l2,polo,mid){
  _a.copy(fin).sub(ini);let L=_a.length();const mx=(l1+l2)*.998,mn=Math.abs(l1-l2)+.02;
  if(L>mx||L<mn){const q=limita(L,mn,mx);_a.multiplyScalar(q/(L||1));fin.copy(ini).add(_a);L=q}
  _a.divideScalar(L);const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));
  _b.copy(polo).addScaledVector(_a,-polo.dot(_a)).normalize();
  return mid.copy(ini).addScaledVector(_a,x).addScaledVector(_b,h);
}
// Resorte con rebote: el peso del cuerpo al caer, pegar o recibir un golpe
class Resorte{
  constructor(k,c){this.k=k;this.c=c;this.x=this.v=0}
  paso(dt){for(let n=2;n--;){this.v+=(-this.k*this.x-this.c*this.v)*dt/2;this.x+=this.v*dt/2}}
}
// Rapidez (por segundo) con la que el cuerpo entra en cada estado
const ENTRA={hit:27,block:42,launch:22,down:30,getup:16,prejump:40,land:36,run:15,back:26,air:20,crouch:20,thrown:22,win:6,foco:22,dash:24,derrumbe:16};

/* ---------- Captura de movimiento ---------- */
const N3=MOV3D.base.q.length,QI={};MOV3D.base.q.forEach((n,i)=>QI[n]=i);
for(const c of Object.values(MOV3D.clips)){const b=bytes(c.d);c.v=new Int16Array(b.buffer,0,b.length>>1);c.w=c.v.length/c.n;c.fin=c.i+(c.n-1)*2;delete c.d}
// Pose completa: v = cadera(3) tobillos(6) rodillas(6) espada(3) dos manos(1) mandíbula(1); q = giro de cada hueso respecto a su reposo
const NV=20,PIE={'-1':3,1:6},ROD={'-1':9,1:12},ESP=15,DOS=18,JAW=19;
const pose=()=>({v:new Float32Array(NV),q:Array.from({length:N3},()=>new THREE.Quaternion())});
// Reloj del clip: pasa por cada [cuadro del juego, cuadro del clip] sin frenar de golpe
function reloj(k){
  const n=k.length,m=new Array(n).fill(0),d=i=>(k[i+1][1]-k[i][1])/(k[i+1][0]-k[i][0]);if(n>1){m[0]=d(0);m[n-1]=d(n-2)*.5}
  for(let i=1;i<n-1;i++){const a=d(i-1),b=d(i);m[i]=a*b>0?2*a*b/(a+b):0}
  return t=>{if(t<=k[0][0])return k[0][1];if(t>=k[n-1][0])return k[n-1][1];let i=0;while(k[i+1][0]<=t)i++;const h=k[i+1][0]-k[i][0],u=(t-k[i][0])/h,u2=u*u,u3=u2*u;
    return(2*u3-3*u2+1)*k[i][1]+(u3-2*u2+u)*h*m[i]+(3*u2-2*u3)*k[i+1][1]+(u3-u2)*h*m[i+1]};
}
for(const M of Object.values(MOVER))for(const g of[M.estados,M.golpes])for(const e in g){g[e]=[].concat(g[e]);g[e].forEach((x,i)=>{x.id=e+i;if(x.k)x.reloj=reloj(x.k)})}
const _q1=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_v=V(0,0,0);
// Giro como vector (eje por ángulo), por el camino corto
function logq(q,o,i){const s=q.w<0?-1:1,l=Math.hypot(q.x,q.y,q.z),k=l<1e-6?2*s:2*Math.atan2(l,Math.abs(q.w))/l*s;o[i]=q.x*k;o[i+1]=q.y*k;o[i+2]=q.z*k}
function expq(o,i,q){const a=Math.hypot(o[i],o[i+1],o[i+2]),k=a<1e-6?.5:Math.sin(a/2)/a;return q.set(o[i]*k,o[i+1]*k,o[i+2]*k,Math.cos(a/2)).normalize()}
const GRUPO={torso:['Hips','Spine','Spine1','Spine2','Neck','Head'],pecho:['Spine','Spine1','Spine2','Neck','Head'],brazos:[],piernas:['RightFoot','RightToeBase','LeftFoot','LeftToeBase']};
for(const l of['Right','Left'])for(const b of['Shoulder','Arm','ForeArm','Hand'])GRUPO.brazos.push(l+b);
// Cuánto le toca a cada parte de una inclinación del torso
const REPARTO=MOV3D.base.q.map(n=>n==='Hips'?.12:n==='Spine'?.38:n==='Spine1'?.7:/Foot|Toe/.test(n)?0:1);
const _t3=[0,0,0],_s=V(0,0,0),_g=V(0,0,0),_mv=V(0,0,0),_gr=V(0,-11,0);

class Actor{
  constructor(tipo,alt){
    this.tipo=tipo;this.alt=alt;this.d=DATOS[tipo];this.vk=tipo==='vornak';this.jefe=tipo==='voto';this.pv=this.vk?1.1:this.jefe?1.3:1;this.abre=this.vk?1.25:this.jefe?1.3:1;
    const m=this.m=new Figura(tipo,alt);
    this.G=group();this.Y=group(this.G);this.Y.rotation.y=Math.PI/2;this.Y.add(m.B);
    this.p=new Float32Array(25);this.luzG=0;this.colG=[1,1,1];
    this.z=pose();this.zm=pose();this.zp=pose();this.zc=pose();this.za=pose();
    this.off=new Float32Array(NV+N3*3);this.ov=new Float32Array(NV+N3*3);this.vel=new Float32Array(NV+N3*3);
    this.w=14;this.clave='';this.tAnt=0;this.v=0;this.ac=0;this.xAnt=0;this.yAnt=0;this.t=Math.random()*9;this.estela=[];this.estela2=[];this.calorV=0;this.baja=0;this.tp=0;this.fresco=true;
    this.entra=this.mete=0;this.puno={R:{vornak:.12,vaelen:.22,astrid:1.3}[tipo]??1.25,L:.3};this.mago=tipo==='vaelen';
    this.res={lp:new Resorte(170,13),tw:new Resorte(190,14),hy:new Resorte(260,17),hp:new Resorte(120,9),hd:new Resorte(130,10),ro:new Resorte(150,12)};
    // De la pose en T de la captura a la pose de reposo de este modelo
    const B=MOV3D.base,h=m.id,f=a=>V(...a);this.A={};
    for(const[s,l]of[[-1,'Right'],[1,'Left']]){const b=B.brazo[l],dir=(x,y)=>h[l+y].b.clone().sub(h[l+x].b).normalize();
      this.A[QI[l+'Arm']]=new THREE.Quaternion().setFromUnitVectors(dir('Arm','ForeArm'),f(b.U));this.A[QI[l+'ForeArm']]=new THREE.Quaternion().setFromUnitVectors(dir('ForeArm','Hand'),f(b.F));
      this.A[QI[l+'Hand']]=marco(f(b.H),f(b.nud),new THREE.Quaternion()).multiply(m.dedos[l[0]].inv)}
    this.pisoPie=this.vk?h.LeftToeBase.b.y+.008:h.LeftFoot.b.y;this.esc=(h.Hips.b.y-this.pisoPie)/(B.cadera-(this.vk?B.dedo:B.tobillo));
    // prisión de hielo
    const im=new THREE.MeshStandardMaterial({color:0x8fd4e8,roughness:.08,metalness:.1,transparent:true,opacity:.55,flatShading:true,emissive:0x1f6f8c,emissiveIntensity:.5,depthWrite:false});
    this.hielo=group();const s=this.vk?1.25:this.jefe?1.5:1;
    for(let i=0;i<11;i++){const a=i/11*6.28,r=.3*s;mesh(new THREE.ConeGeometry((.13+.05*(i%3))*s,(1+.35*(i*7%4))*s,5).translate(0,.4*s,0),im,this.hielo,Math.cos(a)*r,0,Math.sin(a)*r,Math.sin(a)*.22,i,-Math.cos(a)*.22)}
    this.hielo.visible=false;
  }
  // Recuerda el cuadro anterior para suavizar en pantallas de más de 60 Hz
  guarda(f){this.pr={x:f.x,y:f.y,t:f.t,st:f.st,mv:f.mv,paso:f.paso}}

  /* --- de dónde sale el movimiento --- */
  // Elige el clip del momento. Si no hay, el golpe usa las poses de datos.js
  elige(f,t){
    const M=MOVER[this.tipo],E=M.estados,ultimo=l=>{let r=l[0];for(const x of l)if(t>=(x.desde||0))r=x;return r};let l;
    if(f.st==='atk')l=M.golpes[f.mv.ultra===1?'ultra':f.mv.ultra===2&&f.mv.id==='super'?'superU':f.mv.id];else if(f.st==='grab')l=M.golpes[f.mv.id+'_g'];
    else if(f.st==='walk'){if(f.paso!==this.pasoA)this.dirA=f.paso>=(this.pasoA??0)?'adelante':'atras';this.pasoA=f.paso;l=E[this.dirA||'adelante']}
    else if(f.st==='hit'){const q=f.bajo?'hitc':f.alto===false?'hitm':'hit';l=f.combo%2===0&&E[q+'2']||E[q]}
    else if(f.st==='block')l=E[f.bajo?'blockc':'block'];
    else if(f.st==='win'){if(this.stA!=='win')this.gana=!this.gana;l=!this.gana&&E.win2||E.win} // quien tiene dos festejos los alterna
    else l=E[f.st];
    this.stA=f.st;return l&&ultimo(l);
  }
  cuadroDe(e,f,t,paso){
    const c=MOV3D.clips[e.c],L=c.fin-c.i,vuelta=x=>c.i+(x-Math.floor(x))*L;
    if(e.ciclo)return vuelta(this.t*60/L);
    if(e.mece){const[a,b]=e.mece;return a+(b-a)*(.5-.5*Math.cos(this.t*1.75))}
    if(e.amp)return vuelta(paso/(c.a*this.esc*e.amp));
    if(e.carrera)return vuelta(t*e.carrera/(c.a*this.esc));
    if(e.vuelo){const u=limita(.5-f.vy/.26,0,1);return e.vuelo[0]+(e.vuelo[1]-e.vuelo[0])*u}
    if(e.rec){const D=f.st==='land'?f.rec||4:f.aturd||16,r=e.rec,u=limita(t/D,0,1);return r.length===2?r[0]+(r[1]-r[0])*u:u<.3?r[0]+(r[1]-r[0])*Math.sin(u/.3*1.571):r[1]+(r[2]-r[1])*suave((u-.3)/.7)}
    if(e.vaiven){const[a,b]=e.vaiven,T=(b-a)*2,x=(t-e.desde)*.7%T;return a+(b-a)*(.5-.5*Math.cos(x/T*6.283))}
    if(e.pausa){if(f.t<f.mv.pausaEn)this.pp=0;else if(f.t>f.mv.pausaEn)t=Math.max(t,f.mv.pausaEn+1)} // al salir de la pausa sigue desde donde quedó
    const x=e.reloj(t);if(e.pausa&&this.tp>0&&f.t===f.mv.pausaEn){const p=this.pp=limita(this.tp/(f.mv.pausa/60-.06),0,1);return e.pausa[0]+(e.pausa[1]-e.pausa[0])*suave(p)}
    return x;
  }
  // Lee un clip y lo pasa a las medidas de este personaje
  clip(nombre,q,o,espejo){
    const c=MOV3D.clips[nombre],B=MOV3D.base,u=limita((q-c.i)/2,0,c.n-1),i=Math.min(u|0,c.n-1),j=Math.min(i+1,c.n-1),k=u-i,a=i*c.w,b=j*c.w,D=c.v,g=n=>(D[a+n]+(D[b+n]-D[a+n])*k),e=this.esc,v=o.v;
    const y0=this.vk?B.dedo:B.tobillo,P=n=>g(n)/8000;
    v[0]=P(0)*e;v[1]=this.pisoPie+(P(1)-y0)*e;v[2]=P(2)*e;
    for(const[s,n]of[[-1,3],[1,9]]){const w=this.vk?n+3:n,x=PIE[s];v[x]=P(w)*e*this.abre;v[x+1]=this.pisoPie+Math.max(this.vk?-.02:-.03,P(w+1)-y0)*e;v[x+2]=(P(w+2)-(this.vk?.13:0))*e}
    for(let n=0;n<6;n++)v[9+n]=g(15+n);v[DOS]=g(21)/32000;v[JAW]=0;
    for(let n=0;n<N3;n++){const x=22+n*4;_q1.set(D[a+x],D[a+x+1],D[a+x+2],D[a+x+3]).normalize();_q2.set(D[b+x],D[b+x+1],D[b+x+2],D[b+x+3]).normalize();o.q[n].copy(_q1).slerp(_q2,k)}
    if(espejo)this.espejar(o);
    _v.fromArray(B.espada).applyQuaternion(o.q[QI.RightHand]);v[ESP]=_v.x;v[ESP+1]=_v.y;v[ESP+2]=_v.z;
    for(const n in this.A)o.q[n].multiply(this.A[n]);
    return o;
  }
  // El mismo movimiento visto en un espejo: lo que hacía la derecha lo hace la izquierda
  espejar(o){
    const v=o.v,cambia=(a,b)=>{for(let i=0;i<3;i++){const x=v[a+i];v[a+i]=v[b+i];v[b+i]=x}v[a]=-v[a];v[b]=-v[b]};
    v[0]=-v[0];cambia(PIE[-1],PIE[1]);cambia(ROD[-1],ROD[1]);v[DOS]=0;
    for(const n of MOV3D.base.q)if(n.startsWith('Right')){const a=o.q[QI[n]],b=o.q[QI[n.replace('Right','Left')]];_q1.copy(a);a.copy(b);b.copy(_q1)}
    for(const q of o.q){q.y=-q.y;q.z=-q.z}
  }
  inclina(o,lp,tw=0,ro=0){for(let n=0;n<N3;n++){const k=REPARTO[n];if(k)o.q[n].premultiply(giro(lp*k,tw*k,ro*k,_q1))}_v.fromArray(o.v,ESP).applyQuaternion(giro(lp,tw,ro,_q1)).toArray(o.v,ESP)}
  copia(o,d,g){for(const n of GRUPO[g])o.q[QI[n]].copy(d.q[QI[n]]);const r=g==='piernas'?[0,15]:g==='brazos'?[ESP,DOS+1]:null;if(r)for(let i=r[0];i<r[1];i++)o.v[i]=d.v[i]}
  meta3(f,t,paso){
    const e=this.elige(f,t),o=this.zm,P=this.p;this.e=e;this.objetivo(f,t,P);
    if(!e){this.resolver(f,o);return}
    this.clip(e.c,this.cuadroDe(e,f,t,paso),o,e.espejo);const v=o.v;
    if(e.amp){v[5]*=e.amp;v[8]*=e.amp} // pasos más largos, para que el pie no patine
    if(e.piernas)this.copia(o,this.clip(e.piernas,MOV3D.clips[e.piernas].i+20,this.zc),'piernas');
    if(e.arriba){const c=MOV3D.clips[e.arriba];this.clip(e.arriba,c.i+(this.t*60)%(c.fin-c.i),this.zc);this.copia(o,this.zc,'pecho');this.copia(o,this.zc,'brazos')}
    if(e.pieY){const y=v[4],y0=this.pisoPie;v[4]=y0+(y-y0)*e.pieY}
    if(e.hy)v[1]+=e.hy;if(e.lp)this.inclina(o,e.lp);if(e.dos)v[DOS]=1;
    // respira: el pecho sube un poco después que la cadera, y el peso se balancea a otro ritmo para que no parezca un bucle
    if(e.mece){const s=this.t;v[1]+=Math.sin(s*1.75-.6)*.011;v[2]+=Math.sin(s*.8)*.014;this.inclina(o,.03+Math.sin(s*1.75+2.2)*.035,Math.sin(s*.8+1)*.045,Math.sin(s*.57)*.015)}
    if(e.proc){this.resolver(f,this.zc);for(const g of e.proc.split(' '))this.copia(o,this.zc,g)}
    if(f.y>0&&e.aire){const d=(e.aire-v[1])*(f.vy<0?1:limita(f.y/.3,0,1));v[1]+=d;v[4]+=d;v[7]+=d}
    v[JAW]=P[I.j];
  }
  // Poses de datos.js, para lo que no tiene captura
  objetivo(f,t,o){
    const A=ANIM[this.tipo],P=A.poses,cae=limita(-f.vy/.12,0,1),sube=limita(f.vy/.12,0,1);
    switch(f.st){
      case'atk':muestra(A.mov[f.mv.id],t,o);break;
      case'grab':muestra(A.mov[f.mv.id+'_g'],t,o);break;
      case'block':o.set(f.bajo?P.blockc:P.block);break;
      case'hit':{const base=f.bajo?P.crouch:P.stand,k=1-suave(limita((t-f.aturd*.4)/(f.aturd*.6),0,1)),h=f.bajo||f.alto===false?P.hitc:P.hit;for(let i=0;i<25;i++)o[i]=base[i]+(h[i]-base[i])*k;break}
      default:o.set(P[f.st]||P.stand);
    }
    if(this.vk&&!f.mv)o[I.j]+=Math.sin(this.t*1.55-.6)*.1;
  }
  // Convierte una pose de datos.js en giros de huesos
  resolver(f,o){
    const p=this.p,m=this.m,h=m.id,vk=this.vk,v3=k=>V(p[I[k]],p[I[k]+1],p[I[k]+2]),hy=p[I.hy],hz=p[I.hz],lp=p[I.lp]-(vk?.06:0),tw=p[I.tw],ro=p[I.ro],v=o.v,S=v3('S').normalize();
    const C=h.Hips;giro(lp*.12,tw*.5,ro*.3+(p[I.FR+1]-p[I.FL+1])*.12,C.q);C.p.set(0,hy,hz);C.p.toArray(v,0);
    for(const[n,a,b]of[['Spine',.26,.2],['Spine1',.31,.38],['Spine2',.31,.42]])m.sigue(h[n]).q.multiply(giro(lp*a,tw*.5*b,ro*.33,_q));
    const cab=p[I.hp]-(vk?.2:0),lado=p[I.hd];
    m.sigue(h.Neck).q.multiply(giro(cab*.4-lp*.25,lado*.4,-ro*.4,_q));m.sigue(h.Head).q.multiply(giro(cab*.6-lp*.3,lado*.6,-ro*.4,_q));
    for(const s of[-1,1]){
      const M=m.miembros[s],k=s<0?'R':'L',D=m.dedos[k],fin=v3(k);fin.y+=hy;fin.z+=hz;
      // el hombro acompaña a la mano
      m.sigue(M.C);m.sigue(M.U);_a.copy(fin).sub(M.U.p).normalize();const sube=suave(limita((_a.y+.35)/1.35,0,1))*.42,ad=limita(_a.z,-.6,1)*.24;
      M.C.q.premultiply(giro(0,-s*ad,s*sube,_q));m.sigue(M.U);
      const sh=M.U.p,e=doblar(sh,fin,M.L1,M.L2,_c.set(s*(vk?.8:.6),-1,-.55).normalize(),V(0,0,0)),n=_b.clone().cross(_a),dir=fin.clone().sub(e).normalize();
      M.U.q.copy(marco(_d.subVectors(e,sh),n,_q)).multiply(M.u);M.F.q.copy(marco(dir,n,_q)).multiply(M.f);
      if(s<0&&m.sword){ // la mano se acomoda al mango
        const co=dir.dot(S),q=dir.clone().addScaledVector(S,-co);if(q.lengthSq()<.02)q.set(0,-1,0).addScaledVector(S,S.y);q.normalize();
        const an=limita(Math.acos(limita(co,-1,1)),.85,2.3),hd=S.clone().multiplyScalar(Math.cos(an)).addScaledVector(q,Math.sin(an)),nud=S.clone().addScaledVector(hd,-S.dot(hd));
        M.H.q.copy(marco(hd,nud,_q)).multiply(D.inv);
      }else{M.H.q.copy(M.F.q).multiply(_q.setFromAxisAngle(D.eje,vk?.1:.05));if(vk)M.H.q.multiply(_q.setFromAxisAngle(D.dir,-s*.7))}
      const ft=v3(s<0?'FR':'FL'),x=PIE[s],alza=limita((ft.y-.13)/.25,0,1);ft.y+=vk?.008:.017;ft.toArray(v,x);_v.set(s*.2,.1,1).normalize().toArray(v,ROD[s]);
      giro(-1.1*alza,s*.16+tw*.12,0,M.A.q);M.X.q.copy(M.A.q);
    }
    S.toArray(v,ESP);v[DOS]=0;v[JAW]=p[I.j];
    for(let n=0;n<N3;n++)o.q[n].copy(h[MOV3D.base.q[n]].q);
    // caída del cuerpo entero alrededor de su centro
    const rx=p[I.rx];if(rx||p[I.ry]){const R=giro(rx,0,0),pv=this.pv;for(const i of[0,3,6]){_v.fromArray(v,i);_v.y-=pv;_v.applyQuaternion(R);_v.y+=pv+p[I.ry];_v.toArray(v,i)}for(const i of[9,12,ESP])_v.fromArray(v,i).applyQuaternion(R).toArray(v,i);for(const q of o.q)q.premultiply(R)}
  }

  // La espada gira por el arco más corto y con un tope de rapidez: nunca salta de un lado al otro
  filo(meta,dt,k='sd'){
    const d=this[k]||(this[k]=meta.clone()),a=d.angleTo(meta),mx=dt*45;if(a<=mx)return d.copy(meta);
    const eje=V(0,0,0).crossVectors(d,meta);if(a>3)eje.set(-1,0,0).addScaledVector(d,d.x);
    return d.applyAxisAngle(eje.normalize(),mx).normalize();
  }
  // El mazo de Paula: la cara del mazo mira hacia donde va el golpe y la cabeza nunca se hunde en el piso. h = altura de la mano
  cabeza(F,h,dt,r=22){
    const w=this.cara||(this.cara=V(0,0,1)),A=this.fAnt||(this.fAnt=F.clone()),va=_c.subVectors(F,A).divideScalar(Math.max(dt,.004)),n=va.length();A.copy(F);
    if(n>4)w.lerp(va.divideScalar(n),Math.min(1,dt*r));else w.lerp(_c.set(0,-.7,.7),Math.min(1,dt*3));
    w.addScaledVector(F,-w.dot(F));if(w.lengthSq()<.01)w.set(-F.y*.3+.2,F.x,.3).addScaledVector(F,-w.dot(F));w.normalize();
    const min=((w.y<0?-.55:.8)*w.y+.27*Math.abs(F.y)+.02-h)/1.03;if(F.y<min){const c=limita(1-Math.hypot(F.x,F.z)*4,0,1);F.x+=.1*c;F.z+=.3*c; // colgando recto no hay lado al que apartarse: elige siempre el mismo
      const q=Math.sqrt(Math.max(.001,1-min*min)/Math.max(.001,F.x*F.x+F.z*F.z));F.set(F.x*q,min,F.z*q)}
    return w;
  }
  // Empujones al cuerpo según lo que acaba de pasar
  evento(f,antes){
    const r=this.res;
    switch(f.st){
      case'hit':{const k=f.bajo||f.alto===false?1:-1,s=.7+Math.min(.8,(f.aturd||16)/28);r.lp.v+=k*2*s;r.hp.v+=k*4*s;r.tw.v-=2*s;r.hd.v+=(Math.random()<.5?-2.5:2.5)*s;r.hy.v-=.5*s;r.ro.v+=(Math.random()-.5)*2.5*s;break}
      case'derrumbe':r.lp.v+=3;r.hp.v+=4;r.hy.v-=1.6;r.hd.v+=2.5;break;
      case'block':r.lp.v-=2;r.hy.v-=.5;r.hp.v+=1.6;break;
      case'land':r.hy.v-=this.jefe?2.2:this.vk?1.6:1.2;r.lp.v+=1.2;r.hp.v+=1.8;break;
    }
  }
  destella(col,k){this.colG=col;this.luzG=k}
  actualizar(f,dt,alfa=1,quieto=false){
    this.luzG*=Math.exp(-(quieto?.01:Math.max(dt,.004))*16);this.m.golpe.value.fromArray(this.colG).multiplyScalar(this.luzG);
    const pr=this.pr||f,mismo=pr.st===f.st&&pr.mv===f.mv&&f.t>=pr.t,entre=(a,b)=>a+(b-a)*alfa;
    const t=mismo?entre(pr.t,f.t):f.t,x=entre(pr.x,f.x),y=entre(pr.y,f.y),paso=entre(pr.paso??f.paso,f.paso),hielo=f.st==='frozen';
    this.tp=f.mv&&f.mv.pausa&&quieto&&f.t===f.mv.pausaEn?this.tp+dt:f.mv&&f.t===f.mv.pausaEn?this.tp:0;
    if(hielo)dt=0;else this.t+=dt;
    if(!hielo){
      this.meta3(f,t,paso);const m=this.zm,z=this.z,clave=f.st+(f.mv?f.mv.id:'')+(this.e?this.e.id:'')+(f.mv&&f.mv.pausa&&f.t>f.mv.pausaEn&&this.pp<1?'x':''),estado=f.st+(f.mv?f.mv.id:''),rep=(f.st==='hit'||f.st==='block')&&f.t<this.tAnt-1;
      if(this.fresco){this.fresco=false;this.clave=clave;this.estado=estado;this.off.fill(0);this.ov.fill(0);this.vel.fill(0);this.sd=this.sd2=null}
      else if(clave!==this.clave||rep||f.st==='atk'&&f.t<this.tAnt-1){ // el movimiento nuevo parte de donde iba el cuerpo, con su misma velocidad
        const q=f.st==='hit'||f.st==='launch'?.35:.8;
        for(let i=0;i<NV;i++){this.off[i]=z.v[i]-m.v[i];this.ov[i]=limita(this.vel[i],-5,5)*q}
        for(let n=0;n<N3;n++){const i=NV+n*3;logq(_q1.copy(m.q[n]).invert().premultiply(z.q[n]),this.off,i);for(let k=0;k<3;k++)this.ov[i+k]=limita(this.vel[i+k],-10,10)*q}
        this.w=f.mv?limita(this.e&&this.e.desde?this.e.w||16:240/f.mv.st,14,42):ENTRA[f.st]||12;if(estado!==this.estado||rep)this.evento(f,this.estado);this.clave=clave;this.estado=estado;
      }
      this.tAnt=f.t;
      const w=this.w,e=Math.exp(-w*dt),O=this.off,U=this.ov,a=this.za;for(let i=0;i<NV;i++)a.v[i]=z.v[i];for(let n=0;n<N3;n++)a.q[n].copy(z.q[n]);
      for(let i=0;i<O.length;i++){const o=O[i],b=U[i]+w*o;O[i]=(o+b*dt)*e;U[i]=(U[i]-w*b*dt)*e}
      for(let i=0;i<NV;i++)z.v[i]=m.v[i]+O[i];for(let n=0;n<N3;n++)z.q[n].copy(m.q[n]).premultiply(expq(O,NV+n*3,_q1));
      if(dt>.002){const V6=this.vel;for(let i=0;i<NV;i++)V6[i]+=((z.v[i]-a.v[i])/dt-V6[i])*.6;for(let n=0;n<N3;n++){const i=NV+n*3;logq(_q1.copy(a.q[n]).invert().premultiply(z.q[n]),_t3,0);for(let k=0;k<3;k++)V6[i+k]+=(_t3[k]/dt-V6[i+k])*.6}}
      for(const k in this.res)this.res[k].paso(Math.min(dt,.033));
    }
    const salto=Math.abs(x-this.xAnt)>.8;if(salto)this.estela2=[];const mov=salto?0:(x-this.xAnt)*f.cara,dy=salto?0:y-this.yAnt;this.xAnt=x;this.yAnt=y;
    if(dt>.002&&!quieto){const a=limita(mov/dt,-6,6)-this.v;this.v+=a*Math.min(1,dt*10);this.ac+=(limita(a*.04,-.09,.09)-this.ac)*Math.min(1,dt*8)}
    const tiembla=quieto&&(f.st==='hit'||f.st==='launch'||f.st==='derrumbe'||f.st==='block')?Math.sin(performance.now()*.09)*(f.st==='block'?.02:.042):0;
    // paso al golpe: si el arma no alcanza a un rival que la caja sí toca, el cuerpo se mete lo que falta y vuelve al recuperarse
    if(!quieto){
      const g=f.st==='atk'&&f.mv,L=g&&g.box&&(LLEGA[this.tipo]||{})[g.id],o=L&&J.sim&&J.sim.f[f.i]===f&&J.sim.f[1-f.i];let q=0;
      if(L&&o){const s=g.st+1;if(f.t<=s){const d=(o.x-f.x)*f.cara,a=o.d.ancho*.95;this.mete=d>0&&d<=g.box[1]+a?limita(d-a-L,0,.75):0}q=f.t>s-7&&f.t<g.st+g.ac+3?this.mete:0}
      this.entra+=(q-this.entra)*(1-Math.exp(-dt*(q>this.entra?26:7)));
    }
    this.G.position.set(x+tiembla+this.entra*f.cara,y,0);this.G.scale.x=f.cara;this.G.rotation.y=f.giro||0;
    this.montar(f,t,dt,mov,dy,y);
    this.hielo.visible=hielo;if(hielo){this.hielo.position.set(x,0,0);this.hielo.scale.setScalar(Math.min(1,.4+f.t*.12))}
    this.rastro(f,t,dt,quieto);
  }
  // La rodilla nunca se dobla al revés: si la captura duda (pierna casi recta), apunta hacia donde miran el pie y la cadera
  rodilla(polo,T,fin,pie,cadera){
    const eje=_v.subVectors(fin,T).normalize(),ca=_d.set(0,0,1).applyQuaternion(cadera),fr=_g.set(0,0,1).applyQuaternion(pie);fr.multiplyScalar(limita(fr.dot(ca)*1.5,0,1)).addScaledVector(ca,.6); // un pie que mira hacia atrás no manda
    fr.addScaledVector(eje,-fr.dot(eje));polo.addScaledVector(eje,-polo.dot(eje)).normalize();if(fr.length()<.25)return polo;
    const d=polo.dot(fr.normalize());if(d<.3)polo.addScaledVector(fr,(.3-d)*1.3).normalize();return polo;
  }
  // Escribe la pose final en los huesos: inercia, pies en el piso, manos en el mango, telas
  montar(f,t,dt,mov,dy,y){
    const m=this.m,r=this.res,h=m.id,vk=this.vk,v=this.z.v,Q=n=>this.z.q[QI[n]],N=MOV3D.base.q,C=h.Hips;
    const de=limita(_v.set(0,1,0).applyQuaternion(Q('Hips')).y*1.4-.2,0,1),lp=(r.lp.x+this.ac)*de,tw=r.tw.x*.6*de,ro=r.ro.x*de;
    const suma=(b,k=REPARTO[QI[b.n]])=>b.q.copy(giro(lp*k,tw*k,ro*k,_q1)).multiply(Q(b.n));
    suma(C);C.p.set(v[0],v[1]+r.hy.x*de,v[2]);const pies={};let falta=0;
    for(const s of[-1,1]){
      const M=m.miembros[s],ft=V(0,0,0).fromArray(v,PIE[s]);m.sigue(M.T);if(f.y<=0)ft.y=Math.max(ft.y,this.pisoPie-.035);const alza=Math.max(limita((ft.y-.13)/.25,0,1),1-de);let fin=ft,up=null;
      if(vk){up=V(0,.78,-.62).lerp(_b.copy(M.T.p).sub(ft).normalize(),alza*.6).normalize();fin=ft.clone().addScaledVector(up,M.P3)}
      const L=(M.P1+M.P2)*.992,dx=fin.x-M.T.p.x,dz=fin.z-M.T.p.z;if(ft.y<.2&&de>.6&&f.y<=0)falta=Math.max(falta,M.T.p.y-fin.y-Math.sqrt(Math.max(.02,L*L-dx*dx-dz*dz)));
      pies[s]={M,ft,fin,up,alza};
    }
    this.baja+=(Math.min(falta,.2)-this.baja)*Math.min(1,dt*30);C.p.y-=this.baja;
    for(const n of['Spine','Spine1','Spine2','Neck'])suma(m.sigue(h[n]));
    suma(m.sigue(h.Head)).premultiply(giro(r.hp.x,r.hd.x*.6,0,_q2));
    // el cuello no da la vuelta: pasados 70°, la cabeza va volviendo con el pecho mientras el cuerpo gira
    const pq=h.Spine2.q,tor=pq.angleTo(h.Head.q);if(tor>1.22){const cq=_q2.copy(pq).slerp(h.Head.q,1.22*(Math.PI-tor)/1.92/tor);h.Neck.q.copy(pq).slerp(cq,.5);m.sigue(h.Head).q.copy(cq)}
    if(m.jaw)m.sigue(m.jaw).q.multiply(giro(limita(v[JAW]*.5-.12,-.15,.55),0,0,_q));
    // brazos
    const g=f.mv,atk=f.st==='atk'||f.st==='grab',dos=m.sword&&!m.sword2?limita(v[DOS],0,1):0,cierra=this.jefe?(f.st==='grab'||atk&&g.agarre?-.25:.62):this.mago?.22+(atk?-.12:0):vk?(atk&&g.tr==='R'?-.1:f.st==='grab'||atk&&g.agarre?.55:.2):Math.max(m.sword2||m.escudo||m.campana?1.25:dos*1.25,atk&&/^c?LP$/.test(g.id)?1.1:.32);
    this.puno.L+=(cierra-this.puno.L)*Math.min(1,dt*18);if(this.jefe)m.furia=f.furia||0;if(vk||this.mago||this.jefe)this.puno.R=this.puno.L;
    if(this.mago){m.nRunas=f.runas||0;m.magia+=((atk&&f.t<g.st+g.ac+4?g.esp?1:.6:0)-m.magia)*Math.min(1,dt*12)}if(m.canon)m.cargaV=(f.balas??3)/3;const pu=giro(lp,tw,ro),S=_s.fromArray(v,ESP).applyQuaternion(pu).normalize(),mango=_g;
    for(const s of[-1,1]){
      const M=m.miembros[s],k=s<0?'R':'L',D=m.dedos[k];suma(m.sigue(M.C));suma(m.sigue(M.U));suma(m.sigue(M.F));suma(m.sigue(M.H));
      if(s<0&&m.sword){const c=m.punto(M.H,D.centro,V(0,0,0)),F=this.filo(S.clone(),m.mazo&&f.st==='win'?dt*.22:dt).clone();aim(m.sword,c,c.clone().add(F),m.mazo?this.cabeza(F,c.y+y,dt,f.st==='win'?4:22):m.acero?this.corta(F,dt,'R'):Math.abs(F.x)>.85?V(0,1,.2):V(-1,0,.15));mango.copy(c).addScaledVector(F,-.19)}
      if(s>0&&m.sword2)this.segunda(f,dt,M,D);
      if(s>0&&dos>.01){ // la izquierda se cierra sobre el pomo
        const fin=_v.copy(D.centro).sub(M.H.b).applyQuaternion(M.H.q).negate().add(mango).lerp(M.H.p,1-dos).clone(),polo=_c.copy(M.F.p).sub(M.U.p).clone(),vF=_d.copy(M.H.p).sub(M.F.p).normalize().clone(),vU=polo.clone().normalize();
        const e=doblar(M.U.p,fin,M.L1,M.L2,polo,V(0,0,0));M.U.q.premultiply(_q.setFromUnitVectors(vU,_d.subVectors(e,M.U.p).normalize()));M.F.p.copy(e);M.F.q.premultiply(_q.setFromUnitVectors(vF,_d.subVectors(fin,e).normalize()));M.H.p.copy(fin);
      }
      // el antebrazo absorbe parte del giro de la muñeca
      _q.copy(M.F.q).invert().multiply(M.H.q);let a=2*Math.atan2(_q.x*D.dir.x+_q.y*D.dir.y+_q.z*D.dir.z,_q.w);if(a>Math.PI)a-=6.283;if(a<-Math.PI)a+=6.283;
      M.F.q.multiply(_q.setFromAxisAngle(D.dir,limita(a,-1.6,1.6)*.45));
      m.cerrar(k,this.puno[k]);
      if(s>0&&m.fuego){m.punto(M.H,D.centro,m.fuego.position);m.fuego.scale.setScalar(Math.max(.001,1-dos*1.02))}
    }
    // piernas
    for(const s of[-1,1]){
      const{M,ft,fin,up,alza}=pies[s];m.sigue(M.T);const T=M.T.p,polo=this.rodilla(_c.fromArray(v,ROD[s]).normalize(),T,fin,Q(M.A.n),Q('Hips')),kn=doblar(T,fin,M.P1,M.P2,polo,V(0,0,0)),n=_b.clone().cross(_a),df=fin.clone().sub(kn);if(n.x<0&&de>.5)n.negate();
      M.T.q.copy(marco(_d.subVectors(kn,T),n,_q)).multiply(M.t);M.N.p.copy(kn);M.N.q.copy(marco(df,n,_q)).multiply(M.s);M.A.p.copy(fin);
      if(vk){ft.copy(fin).addScaledVector(up,-M.P3);const q=_d.subVectors(ft,fin).normalize();M.A.q.copy(marco(q,n,_q)).multiply(M.c);M.X.p.copy(ft);giro(-Math.atan2(q.z,-q.y)*alza*.8,s*.1,0,M.X.q)}
      else{M.A.q.copy(Q(M.A.n));m.sigue(M.X);M.X.q.copy(Q(M.X.n))}
    }
    for(const n of['HeadTop_End','LeftToe_End','RightToe_End'])m.sigue(h[n]);
    // telas
    if(m.mariposas)m.vuelo=['air','launch'].includes(f.st)||y>.05?1:f.st==='win'?.45:f.st==='run'||f.st==='back'||f.st==='atk'&&f.mv.esp?.8:f.paso?.25:0;
    m.anim.forEach(g=>g(this.t));
    const suelo=q=>{const w=y+q.y;if(w<.025)q.y+=.025-w},mi=m.miembros;
    const J=this.jefe,ch=[[C.p,h.Spine1.p,J?.26:vk?.17:.19],[h.Spine1.p,h.Neck.p,J?.28:vk?.17:.18]];for(const s of[-1,1])ch.push([mi[s].T.p,mi[s].N.p,J?.23:vk?.13:.125,1],[mi[s].N.p,mi[s].A.p,J?.17:vk?.08:.1,1]);if(m.mazo||m.acero||m.baculo)for(const q of ch)q[2]*=m.mazo?.7:m.baculo?.72:.8;
    if(m.pelo)m.pelo.paso(dt,this.t,_mv.set(0,dy,mov));
    for(const T of m.telas)T.paso(dt,this.t,_mv.set(0,dy,mov),_gr,T.t.nombre==='cadena'?[]:ch,suelo);
    if(m.runas){ // espada al rojo
      this.calorV+=((f.rojo?1:0)-this.calorV)*Math.min(1,dt*4);const k=this.calorV,l=.85+Math.sin(this.t*9)*.1;
      m.runas.emissiveIntensity=1.2+Math.sin(this.t*1.8+1)*.35+(f.calor||0)*.7+k*2.2;m.hoja.emissiveIntensity=k*2.4*l;m.brillo.forEach(b=>b.material.opacity=k*.42*l+(f.calor||0)*.05);m.mat.emissiveIntensity*=1+k;
    }
    if(m.arco){ // arco de luz: la espada y el escudo se deshacen, y la cuerda sigue a la mano derecha hasta que la suelta
      const si=atk&&g.id==='arco',t=f.t,v=si?limita((t-1)/8,0,1)*limita((g.st+g.ac+g.rc-2-t)/8,0,1):0,A=m.arco;m.sword.visible=m.escudo.visible=v<.45;A.visible=false;
      if(v>.01){
        const a=m.punto(m.miembros[1].H,m.dedos.L.centro,V(0,0,0)),d=a.clone().sub(m.punto(m.miembros[-1].H,m.dedos.R.centro,V(0,0,0))),L=d.length(),antes=t<g.st,w=t-g.st,u=limita((t-5)/6,0,1);if(antes)this.dirA=d.normalize();
        const tira=antes?.2+(limita(L,.2,.95)-.2)*u:.2+.12*Math.exp(-w*.3)*Math.cos(w*1.9),Z=V(0,0,1).lerp(this.dirA||d,antes?limita((t-4)/8,0,1):Math.exp(-w*.12)).normalize(),X=V(0,1,0).cross(Z).normalize();
        A.position.copy(a);A.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Z.clone().cross(X),Z));A.pon(v,tira,antes);
      }
    }
    if(m.escudo){ // las runas del escudo suben con cada golpe parado y pasan a la espada cuando está lleno
      const n=f.egida||0,lleno=n>=3||f.pot&&atk;this.calorV+=((lleno?1:n*.24)-this.calorV)*Math.min(1,dt*6);const x=this.calorV,l=.5+.5*Math.sin(this.t*(lleno?7:2.2));
      m.disco.emissiveIntensity=.45+l*.15+x*3.2;m.gema.emissiveIntensity=.8+l*.3+(lleno?2.4:0);m.brilloE.material.opacity=x*(.3+.1*l);
    }
    if(m.campana)m.campana.paso(this,f,t,dt,mov,dy,y);
    if(m.aura){ // la luz rosa de Paula: entera en los especiales, un hilo por cada estrella ganada
      const q=atk&&g.esp?(g.sup?1.5:f.pot||g.ex?1.3:1):f.st==='win'?.45:(f.estrellas||f.truenos||f.luces||0)*.1;this.calorV+=(q-this.calorV)*Math.min(1,dt*(q>this.calorV?16:5));
      const k=this.calorV,c=m.colAura,z=m.mariposas?.16:.8;m.aura(k,this.t);if(m.raijin)m.raijin(f.truenos||0,k,this.t);if(m.mariposas)m.mariposas(f.luces||0,this.t);m.golpe.value.x+=c.r*k*z;m.golpe.value.y+=c.g*k*z;m.golpe.value.z+=c.b*k*z; // Emma va de blanco: con más se quema

    }
    m.sube();
  }
  // Las katanas de Maia: el filo mira hacia donde va el corte
  corta(F,dt,k){const o=this['co'+k]||(this['co'+k]={w:V(0,-.7,.7),A:F.clone()}),va=F.clone().sub(o.A).divideScalar(Math.max(dt,.004)),n=va.length();o.A.copy(F);if(n>4)o.w.lerp(va.divideScalar(n),Math.min(1,dt*22));else o.w.lerp(V(0,-.7,.7),Math.min(1,dt*3));o.w.addScaledVector(F,-o.w.dot(F));if(o.w.lengthSq()<.01)o.w.set(-F.y*.3+.2,F.x,.3).addScaledVector(F,-o.w.dot(F));o.w.normalize();return V(0,0,0).crossVectors(F,o.w)}
  // La segunda espada de Fenric, en la mano izquierda. Las runas de las dos se encienden con cada golpe fuerte
  segunda(f,dt,M,D){
    const m=this.m,W=m.sword2,c=m.punto(M.H,D.centro,V(0,0,0)),E=MOV3D.base.espada,F=this.filo(V(-E[0],E[1],E[2]).applyQuaternion(_q2.copy(this.A[QI.LeftHand]).invert()).applyQuaternion(M.H.q).normalize(),dt,'sd2');
    if(m.acero){aim(W,c,c.clone().add(F),this.corta(F.clone(),dt,'L'));return}
    aim(W,c,c.clone().add(F),Math.abs(F.x)>.85?V(0,1,.2):V(-1,0,.15));
    const l=.5+.5*Math.sin(this.t*2.4);this.calorV+=((f.dos>0?1:(f.marcas||0)*.2)-this.calorV)*Math.min(1,dt*5);const x=this.calorV;
    for(const w of[m.sword,W]){w.mat.emissiveIntensity=.8+l*.3+x*2.6;w.brillo.forEach(g=>g.material.opacity=x*(.2+.08*l))}m.mat.emissiveIntensity=1.3+l*.4+x*1.4;
  }
  rastro(f,t,dt,quieto){
    const g=f.mv,tr=f.st==='atk'&&g&&g.tr,on=tr&&t>=g.st-4&&t<=g.st+g.ac+3;
    if(!quieto)for(const E of[this.estela,this.estela2]){E.forEach(e=>e.v-=dt);while(E.length&&E[0].v<=0)E.shift()}
    if(on&&this.m.sword2){this.G.updateMatrixWorld(true);const w=this.m.sword2,q=this.m.filoR||[.3,1.04],a=w.localToWorld(V(0,-q[0],0)),b=w.localToWorld(V(0,-q[1],0)),E=this.estela2,u=E[E.length-1];if(!(quieto&&u&&u.b.distanceTo(b)<.03)){E.push({a,b,v:.19});if(E.length>14)E.shift()}}
    if(on){this.G.updateMatrixWorld(true);const m=this.m,a=V(0,0,0),b=V(0,0,0);
      if(tr==='S'){const w=m.filoR||[.3,f.rojo?1.4:1.15];m.sword.localToWorld(a.set(0,-w[0],0));m.sword.localToWorld(b.set(0,-w[1],0))}
      else{const[q,w]=tr==='R'?m.garra:m.astas;q.getWorldPosition(a);w.getWorldPosition(b)}
      const u=this.estela[this.estela.length-1];if(quieto&&u&&u.b.distanceTo(b)<.03)return;
      this.estela.push({a,b,v:.19});if(this.estela.length>14)this.estela.shift()}
  }
}
