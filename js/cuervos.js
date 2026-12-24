// Cuervos de la Plaza de la Peste: miran a saltos, picotean, brincan, se sacuden, graznan, cambian de sitio y dan vueltas en el cielo.
// Todos comparten las mismas piezas (un dibujo por pieza). La postura sale solo del reloj, sin memoria, así que da igual cuándo se mire

/* ---------- piezas; z es el pico, y es arriba, 1 = medio metro de cuervo ---------- */
function junta(l){ // une geometrías con su color; l: [geo, color, matriz]
  const P=[],N=[],C=[],I=[],q=V(0,0,0),nm=new THREE.Matrix3();
  for(const[g,c,m=new THREE.Matrix4()]of l){const b=P.length/3,p=g.attributes.position,n=g.attributes.normal,k=new THREE.Color(c);nm.getNormalMatrix(m);
    for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i).applyMatrix4(m);P.push(q.x,q.y,q.z);q.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(q.x,q.y,q.z);C.push(k.r,k.g,k.b)}
    const x=g.index;for(let i=0;i<(x?x.count:p.count);i++)I.push(b+(x?x.getX(i):i))}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);return g}
function espejo(g){const o=g.clone();for(const k of['position','normal']){const a=o.attributes[k];for(let i=0;i<a.count;i++)a.setX(i,-a.getX(i))}const x=o.index.array;for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+1];x[i+1]=t}return o}
const coloca=(x=0,y=0,z=0,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),V(1,1,1));
function pluma(l,w,cae=.012){ // hoja que sale hacia -z, abombada y con la punta redonda
  const n=7,P=[],I=[];for(let i=0;i<=n;i++){const t=i/n,a=w*.5*Math.min(1,.45+t*1.6)*Math.sqrt(Math.max(.02,1-Math.pow(t,5)));for(const s of[-1,0,1])P.push(s*a,(s?0:w*.13)-cae*t*t,-l*t);if(i<n)for(const j of[0,1]){const b=i*3+j;I.push(b,b+1,b+3,b+1,b+4,b+3)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
function piezasCuervo(){
  const N=0x08090d,B=0x0d111a,G=0x050608,PI=0x17171a,cu=[],ca=[],pt=[],pl=[],ai=[],ae=[];
  // cuerpo con la cola en abanico y los calzones de pluma
  cu.push([loft([[-.14,.012,.012,0,-.004],[-.1,.034,.027,0,-.004],[-.04,.055,.05,0,0],[.03,.062,.06,0,.002],[.09,.052,.055,0,.016],[.135,.038,.044,0,.036],[.165,.016,.02,0,.05]],'z',{seg:14,rows:20}),N]);
  for(const j of[3,2,1,0])for(const s of j?[-1,1]:[1])cu.push([pluma(.19-j*.012,.04),j%2?G:N,coloca(s*j*.009,.004+(3-j)*.0025,-.1,-.05,-s*j*.075,-s*j*.06)]);
  for(const s of[-1,1])cu.push([loft([[-.055,.008,.008],[-.03,.017,.018],[.01,.026,.032],[.04,.02,.026]],'y',{seg:8,rows:7}),N,coloca(s*.026,-.035,-.01,.42)]);
  // cabeza con cuello erizado; el origen es la base del cuello
  ca.push([loft([[-.06,.02,.022,0,-.03],[-.028,.043,.05,0,-.012],[.004,.041,.047,0,.014],[.032,.035,.037,0,.026],[.055,.023,.025,0,.025],[.068,.009,.011,0,.021]],'z',{seg:14,rows:16}),N]);
  for(const s of[-1,1])for(let i=0;i<4;i++)ca.push([pluma(.05,.022),B,coloca(s*(.012+i*.009),.002-i*.013,.015,.5+i*.1,-s*(.25+i*.12),-s*(.4+i*.35))]);
  ca.push([loft([[-.012,.014,.0145],[.014,.0125,.0135,0,.001],[.042,.0085,.0095,0,-.001],[.066,.0035,.005,0,-.0065],[.076,.0006,.0006,0,-.0125]],'z',{seg:9,rows:12}),PI,coloca(0,.026,.06)]);
  for(const s of[-1,1]){ca.push([new THREE.SphereGeometry(.0068,8,6),0x2a1a08,coloca(s*.0305,.034,.043)]);ca.push([new THREE.SphereGeometry(.0024,5,4),0xfff2c8,coloca(s*.0352,.0375,.0465)])}
  const pi=[[loft([[-.01,.0115,.007],[.02,.0085,.006],[.05,.0035,.0035],[.062,.0006,.0006]],'z',{seg:8,rows:8}),PI]];
  // patas: dedos adelante y uno atrás
  for(const s of[-1,1]){pt.push([taper([V(s*.024,.078,-.004),V(s*.026,.045,-.014),V(s*.027,.006,.002)],.0062,.0048,{seg:5,rad:5}),PI]);for(const a of[-.5,0,.5])pt.push([taper([V(s*.027,.006,.002),V(s*.027+Math.sin(a)*.026,.008,.002+Math.cos(a)*.026),V(s*.027+Math.sin(a)*.046,.0015,.002+Math.cos(a)*.046)],.0046,.0016,{seg:4,rad:4}),PI]);pt.push([taper([V(s*.027,.006,.002),V(s*.027,.007,-.016),V(s*.027,.0015,-.032)],.0044,.0016,{seg:4,rad:4}),PI])}
  // ala plegada (izquierda): escudo, tres filas de coberteras y las primarias cruzadas sobre la cola
  pl.push([loft([[-.2,.004,.01,-.006,-.012],[-.14,.008,.027,-.002,-.008],[-.07,.013,.041,0,-.002],[-.01,.014,.038,0,.004],[.03,.007,.018,-.004,.008]],'z',{seg:9,rows:12}),N]);
  for(let f=0;f<3;f++)for(let i=0;i<5;i++)pl.push([pluma(.062+f*.018,.027),(i+f)%2?B:N,coloca(.0135-f*.0015,.03-i*.0145,-.0-f*.04+i*.003,.1,.03,-1.45)]);
  for(let i=0;i<5;i++)pl.push([pluma(.2-i*.018,.026),i%2?G:B,coloca(.006-i*.0012,.012-i*.009,-.075,.02+i*.02,.07,-1.25)]);
  // ala abierta: brazo con secundarias y mano con las primarias separadas como dedos
  ai.push([taper([V(0,0,.0),V(.08,.004,.022),V(.17,0,.03)],.017,.011,{seg:8,rad:7}),N]);for(let i=0;i<8;i++){const x=.008+i*.0225;ai.push([pluma(.15,.036),i%2?G:N,coloca(x,-.003-i%2*.002,.014+i*.002,.03,-i*.022)]);ai.push([pluma(.082,.032),B,coloca(x,.0045,.02+i*.002,.02,-i*.022)])}
  ae.push([taper([V(0,0,0),V(.05,.001,.004),V(.1,0,-.004)],.0115,.005,{seg:6,rad:6}),N]);for(let i=0;i<9;i++){const u=i/8,a=-.12-u*1.2;ae.push([pluma(.155+.1*Math.sin(u*2.5),.033-.009*u),i%2?G:N,coloca(.004+u*.088,-.002-i%2*.002,.002-u*.006,.02,a)]);if(i<7)ae.push([pluma(.07,.028),B,coloca(.004+u*.09,.0035,.004,.02,a)])}
  const J={cuerpo:cu,cabeza:ca,pico:pi,patas:pt,plegI:pl,braI:ai,manI:ae},r={};for(const k in J)r[k]=junta(J[k]);for(const k of['pleg','bra','man'])r[k+'D']=espejo(r[k+'I']);return r}

/* ---------- vida ---------- */
const azC=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)};
const plano=(v,d,a=.25)=>suav(0,a,v)*(1-suav(d-a,d,v)); // sube, se queda y baja
const vira=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
// Quieto en un sitio: o es la postura que se va llenando. piso: puede picotear y brincar
function posado(o,i,k,piso){
  const T=.62+azC(i,1)*.8,j=Math.floor(k/T),u=k-j*T,mira=q=>{const w=Math.floor(q*.62);return[(azC(i,w)-.5)*2.1,(azC(w,i+3)-.5)*.5,(azC(w+9,i)-.5)*.6]},a=mira(j-1),b=mira(j),f=suav(0,.12,u); // la mirada va a saltos secos, como en un ave
  o.cy=a[0]+(b[0]-a[0])*f;o.cp=a[1]+(b[1]-a[1])*f;o.cr=a[2]+(b[2]-a[2])*f;o.inc=-.42+.03*Math.sin(k*2.1+i);o.pico=o.abre=o.sacude=0;o.pata=1;o.dy=0;o.infla=1+.012*Math.sin(k*2.6+i*2);
  const S=3.6+azC(i,5)*2.6,n=Math.floor(k/S),v=k-n*S,q=azC(i+17,n);
  if(piso&&q<.42){const e=plano(v-.3,2.5),g=v>.55&&v<2.4?Math.pow(Math.abs(Math.sin((v-.55)*4.25)),3):0;o.inc+=e*.75+g*.38;o.cy*=1-e;o.cr*=1-e;o.cp=o.cp*(1-e)+e*(.55+g*.35);o.pico=e*.12} // picotea
  else if(piso&&q<.68){const w=azC(n,i)*6.28,R=.22+.2*azC(n,i+4),ida=Math.min(1,Math.max(0,(v-.3)/.9)),vta=Math.min(1,Math.max(0,(v-S+1.35)/.9)),h=t=>{const m=Math.min(t*3,2.9999),e=m|0;return[(e+suav(.1,.9,m-e))/3,Math.sin(Math.PI*(m-e))]},A=h(ida),B=h(vta),d=A[0]-B[0]; // brinca y vuelve
    o.x+=Math.sin(w)*R*d;o.z+=Math.cos(w)*R*d;o.dy=.05*((ida>0&&ida<1?A[1]:0)+(vta>0&&vta<1?B[1]:0));o.ry=vira(vira(o.ry,w,suav(0,.3,v)),w+Math.PI,suav(S-1.75,S-1.3,v));o.ry=vira(o.ry,o.ry0,suav(S-.45,S,v));o.sacude=o.dy*5;o.inc+=o.dy*2}
  else if(q<.78){const e=plano(v-.5,1.1,.15);o.sacude=e*(.45+.4*Math.sin(v*43));o.infla+=e*.13;o.cr+=e*Math.sin(v*37)*.35;o.inc+=e*.12} // se sacude
  else if(q<.9){const e=plano(v-.4,2,.2),g=v>.6&&v<2.2?Math.pow(Math.max(0,Math.sin((v-.6)*11.8)),.7):0;o.cy*=1-e;o.cp=o.cp*(1-e)-e*(.12+g*.22);o.inc+=e*.3+g*.14;o.pico=g*.5;o.dy=-g*.008;o.sacude=g*.12} // grazna
  else if(!piso){const e=plano(v-.4,S-.8,.35);o.cy=o.cy*(1-e)+e*(q>.95?2.3:-2.3);o.cp=o.cp*(1-e)+e*(.65+.12*Math.sin(v*23));o.cr*=1-e;o.pico=e*.1*(1+Math.sin(v*23));o.sacude=e*.1} // se peina el ala
}
function alas(o,k,am,vel,diedro){const f=k*vel*6.283;o.a1=diedro+am*Math.sin(f);o.a2=am*.85*Math.sin(f-1.05)-am*.12-diedro*.4;o.dy-=.035*am*Math.sin(f)} // la mano llega tarde respecto al brazo
function planea(o,c,k){ // vueltas en el cielo: ráfagas de aleteo y ratos de planeo
  const a=c.f+k*c.v,s=Math.sign(c.v);o.x=c.x+Math.cos(a)*c.rx;o.z=c.z+Math.sin(a)*c.rz;o.y=c.y+.45*Math.sin(k*.31+c.f*3);o.dy=0;o.ry=Math.atan2(-Math.sin(a)*c.rx*s,Math.cos(a)*c.rz*s);
  const T=4.6+c.f%2,v=(k+c.f*5)%T,e=plano(v,T*.62,.45);alas(o,k+c.f,.08+.62*e,2.5+(c.f*7%1)*.5,.16);o.rz=-s*(.2+.12*Math.sin(a*2))-.06*Math.sin(k*1.7+c.f);o.inc=-.05-.1*e;o.cy=o.cr=0;o.cp=.12+.1*Math.sin(k*.8+c.f);o.pico=o.sacude=0;o.pata=0;o.abre=1;o.infla=1}
// Va de un sitio a otro: se agacha, salta, aletea en arco, frena con el cuerpo alto y se posa
function viaja(o,c,i,k){
  const L=c.espera,n=Math.floor((k+c.f)/L),v=k+c.f-n*L,m=c.sitios.length,A=c.sitios[n%m],B=c.sitios[(n+1)%m],D=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),F=Math.min(4.2,1+D/2.9),t=v-(L-F);
  if(t<0){[o.x,o.y,o.z,o.ry]=A;o.ry0=o.ry;posado(o,i+n%m*7,k,!!A[4]);const w=suav(0,.5,v)*(1-suav(-.8,-.35,t));o.x=A[0]+(o.x-A[0])*w;o.z=A[2]+(o.z-A[2])*w;o.ry=vira(A[3],o.ry,w);o.inc=-.42+(o.inc+.42)*w;for(const c of['cy','cp','cr','dy','sacude','pico'])o[c]*=w;const e=suav(-.32,-.08,t);o.inc+=e*.35;o.dy-=e*.022;o.sacude=Math.max(o.sacude,e*.3);return}
  const u=t/F,s=u*u*(3-2*u)*.55+u*.45,al=Math.max(A[1],B[1])+.35+D*.14,p=q=>{const a=(1-q)*(1-q),b=2*q*(1-q),c2=q*q;return[a*A[0]+b*(A[0]+B[0])/2+c2*B[0],a*A[1]+b*al+c2*B[1],a*A[2]+b*((A[2]+B[2])/2+.5)+c2*B[2]]},P=p(s),Q=p(Math.min(1,s+.02)),R=p(Math.max(0,s-.02)),dx=Q[0]-R[0],dy=Q[1]-R[1],dz=Q[2]-R[2];
  [o.x,o.y,o.z]=P;o.dy=0;const rumbo=Math.atan2(dx,dz),fr=suav(F-.75,F-.15,t);o.ry=vira(vira(A[3],rumbo,suav(0,.28,t)),B[3],suav(F-.3,F,t));
  alas(o,k,.95-.3*suav(.5,1.1,t)+.15*fr,4.1,.12);const ag=1-suav(0,.16,t);o.abre=suav(0,.13,t)*(1-suav(F-.14,F,t));o.dy=o.dy*o.abre-ag*.022;o.inc=-.42*(1-suav(0,.3,t))+ag*.35-Math.atan2(dy,Math.hypot(dx,dz))*.6*(1-fr)*suav(0,.3,t)-.75*fr*(1-suav(F-.2,F,t))-.42*suav(F-.2,F,t);o.rz=0;
  o.cy=o.cr=0;o.cp=-o.inc*.2*fr*(1-suav(F-.2,F,t));o.pico=0;o.sacude=ag*.3;o.pata=Math.max(1-suav(0,.25,t),suav(F-.6,F-.25,t));o.infla=1}
/* s: escena. posados: [x,y,z,ry,tamaño,piso]; vuelos: {x,y,z,rx,rz,v,f,s}; viajes: {sitios:[[x,y,z,ry,piso]],espera,f,s}. Devuelve la función que los mueve */
function bandada(s,posados,vuelos,viajes){
  const mat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.6,metalness:0,envMapIntensity:.6,side:THREE.DoubleSide});
  mat.onBeforeCompile=c=>{c.vertexShader='varying vec3 vMun;\n'+c.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMun=position;'); // barbas de la pluma y brillo azul al sesgo
    c.fragmentShader='varying vec3 vMun;\n'+c.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float f=1.-abs(dot(normal,normalize(vViewPosition))),b=.5+.5*sin(vMun.z*620.+vMun.x*380.);roughnessFactor+=.16*b;diffuseColor.rgb*=.8+.4*b;totalEmissiveRadiance+=mix(vec3(.012,.022,.05),vec3(.035,.02,.055),b)*f*f*.8;}')};
  mat.customProgramCacheKey=()=>'cuervo';
  const n=posados.length+vuelos.length+viajes.length,G=piezasCuervo(),M={};for(const k in G){const m=M[k]=new THREE.InstancedMesh(G[k],mat,n);m.frustumCulled=false;m.castShadow=!LIGERO;m.receiveShadow=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);s.add(m)}
  const O=new THREE.Matrix4(),C=new THREE.Matrix4(),X=new THREE.Matrix4(),W=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ'),p=V(0,0,0),z=V(1,1,1),o={};
  const mz=(m,x,y,w,rx,ry,rz,a=1,b=a,c=a)=>m.compose(p.set(x,y,w),q.setFromEuler(e.set(rx,ry,rz)),z.set(a,b,c)),va=(k,i,base,m)=>M[k].setMatrixAt(i,W.multiplyMatrices(base,m)),no=1e-4;
  function pinta(i,t){
    mz(O,o.x,o.y+o.dy*t,o.z,0,o.ry,o.rz||0,t);va('patas',i,O,mz(X,0,.0,0,0,0,0,Math.max(no,o.pata)));
    C.multiplyMatrices(O,mz(X,0,.108,-.004,o.inc,0,0,1));va('cuerpo',i,C,mz(X,0,0,0,0,0,0,o.infla,o.infla,1));
    const cerr=Math.max(no,1-o.abre);for(const[l,d]of[['I',1],['D',-1]]){
      va('pleg'+l,i,C,mz(X,d*.051*o.infla,.012,.075,0,d*o.sacude*.22,d*o.sacude*1.1,cerr));
      if(o.abre>.01){const g=Math.max(no,o.abre),S2=X.clone().compose(p.set(d*.036,.03,.075),q.setFromEuler(e.set(0,0,d*o.a1)),z.set(g,g,g)).premultiply(C);M['bra'+l].setMatrixAt(i,S2);M['man'+l].setMatrixAt(i,W.multiplyMatrices(S2,mz(X,d*.17,0,.03,0,d*Math.max(0,o.a2)*.35,d*o.a2)))}
      else for(const k of['bra','man'])M[k+l].setMatrixAt(i,mz(X,0,-50,0,0,0,0,no))}
    // la cabeza se queda nivelada aunque el cuerpo se incline
    C.multiply(mz(X,0,.034,.128,-o.inc*.92+o.cp,o.cy,o.cr));va('cabeza',i,C,mz(X,0,0,0,0,0,0,1));va('pico',i,C,mz(X,0,.0165,.058,o.pico,0,0));
  }
  return k=>{k+=40;let i=0;
    for(const c of posados){[o.x,o.y,o.z,o.ry]=c;o.ry0=o.ry;o.rz=0;posado(o,i,k,c[5]);pinta(i++,c[4])}
    for(const c of vuelos){planea(o,c,k);pinta(i++,c.s)}
    for(const c of viajes){o.rz=0;viaja(o,c,i,k);pinta(i++,c.s)}
    for(const m in M)M[m].instanceMatrix.needsUpdate=true}
}
