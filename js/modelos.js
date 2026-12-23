// Modelos 3D provisionales. Cada constructor devuelve un esqueleto que mueve js/actores.js
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const rr=(a,b)=>a+(b-a)*rnd();

/* ---------- texturas generadas ---------- */
function canvasTex(w,h,draw,srgb){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;
  if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;
}
const blotch=(g,w,h,n,r0,r1,a,cols)=>{for(let i=0;i<n;i++){const x=rnd()*w,y=rnd()*h,r=rr(r0,r1),c=cols[rnd()*cols.length|0];
  for(const ox of[-w,0,w]){const q=g.createRadialGradient(x+ox,y,0,x+ox,y,r);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x+ox-r,y-r,2*r,2*r)}}};
const T={
  grime:canvasTex(512,512,(g,w,h)=>{g.fillStyle='#b5b0a8';g.fillRect(0,0,w,h);blotch(g,w,h,130,20,90,.3,['50,42,36','235,230,220','90,66,46']);blotch(g,w,h,700,1,7,.5,['30,25,20','240,235,225'])},true),
  metalBump:canvasTex(512,512,(g,w,h)=>{g.fillStyle='#888';g.fillRect(0,0,w,h);blotch(g,w,h,260,8,34,.28,['40,40,40','215,215,215']);
    for(let i=0;i<240;i++){g.strokeStyle=rnd()<.6?'rgba(20,20,20,.55)':'rgba(240,240,240,.4)';g.lineWidth=rr(.5,2);const x=rnd()*w,y=rnd()*h,a=rnd()*6.3,l=rr(6,70);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}}),
  skinBump:canvasTex(512,512,(g,w,h)=>{g.fillStyle='#888';g.fillRect(0,0,w,h);
    for(let i=0;i<900;i++){g.strokeStyle=rnd()<.6?'rgba(15,15,15,.4)':'rgba(240,240,240,.28)';g.lineWidth=rr(.6,3.5);let x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){x+=rr(-9,9);y+=rr(6,26);g.lineTo(x,y)}g.stroke()}}),
  cloth:canvasTex(256,256,(g,w,h)=>{g.fillStyle='#888';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=3){g.fillStyle=`rgba(0,0,0,${rr(.1,.5)})`;g.fillRect(i,0,1.4,h);g.fillRect(0,i,w,1.4)}}),
  torn:canvasTex(512,512,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#000';
    for(let x=0;x<w;x+=rr(9,34)){const d=rr(20,200)*(rnd()<.35?1.4:.6),b=rr(6,24);g.beginPath();g.moveTo(x-b,h);g.lineTo(x-b*.3,h-d*.55);g.lineTo(x+rr(-5,5),h-d);g.lineTo(x+b*.5,h-d*.4);g.lineTo(x+b,h);g.fill()}
    for(let i=0;i<14;i++){g.save();g.translate(rnd()*w,rr(.4,.9)*h);g.rotate(rr(-.3,.3));g.beginPath();g.ellipse(0,0,rr(2,8),rr(8,32),0,0,7);g.fill();g.restore()}}),
  cracks:canvasTex(512,512,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);
    const br=(x,y,a,l,t)=>{for(let k=0;k<l;k++){const nx=x+Math.cos(a)*11,ny=y+Math.sin(a)*11;
      for(const[c,m]of[['rgba(255,60,8,.22)',7],['rgba(255,95,20,.7)',2.6],['#ffd9a0',.9]]){g.strokeStyle=c;g.lineWidth=t*m;g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke()}
      x=nx;y=ny;a+=rr(-.65,.65);if(rnd()<.16&&t>.5)br(x,y,a+rr(-1.3,1.3),l*.5|0,t*.65)}};
    g.lineCap='round';for(let i=0;i<11;i++)br(rnd()*w,rnd()*h,rnd()*6.3,24,1.5)},true),
  glow:canvasTex(128,128,(g)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.4)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}),
};
const M=(color,metalness,roughness,bump,bs,o={})=>new THREE.MeshStandardMaterial({color,metalness,roughness,map:T.grime,bumpMap:bump,bumpScale:bs,side:THREE.DoubleSide,...o});
const mats=()=>({
  steel:M(0x8d8a86,.9,.42,T.metalBump,2.2),
  dark:M(0x4a4644,.85,.52,T.metalBump,2.5),
  gold:M(0xa87b3c,.95,.4,T.metalBump,1.6),
  burnt:M(0x35302d,.7,.62,T.metalBump,3,{emissive:0xffffff,emissiveMap:T.cracks,emissiveIntensity:1.5}),
  mail:M(0x2b2a2b,.7,.6,T.cloth,3),
  leather:M(0x3a2a20,.05,.8,T.skinBump,1.5),
  cape:M(0x5a1f18,0,.95,T.cloth,1.5,{alphaMap:T.torn,alphaTest:.5}),
  rag:M(0x3b3d3a,0,.95,T.cloth,1.5,{alphaMap:T.torn,alphaTest:.5}),
  skin:M(0x8b9190,.02,.68,T.skinBump,5),
  skinDark:M(0x343a3d,.02,.75,T.skinBump,5),
  bone:M(0xd8cdb2,.02,.62,T.skinBump,3.5),
  antler:M(0x8a7355,.02,.7,T.skinBump,4),
  claw:M(0x1c1b1c,.25,.32,T.skinBump,1.5),
  fur:new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95,side:THREE.DoubleSide}),
  black:new THREE.MeshBasicMaterial({color:0x030303}),
});

/* ---------- geometría ---------- */
// secs: [posición en el eje, rx, rz, centroA, centroB]; eje 'y' = vertical, 'z' = hacia el frente
function loft(secs,axis='y',{seg=36,rows=44,deform,uv=[1,1]}={}){
  const pos=[],uvs=[],idx=[],n=secs.length,p=V(0,0,0);
  const cr=(a,b,c,d,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  for(let r=0;r<=rows;r++){const f=r/rows*(n-1),i=Math.min(f|0,n-2),t=f-i,s=k=>secs[Math.max(0,Math.min(n-1,k))];
    const q=[0,1,2,3,4].map(k=>cr(s(i-1)[k]||0,s(i)[k]||0,s(i+1)[k]||0,s(i+2)[k]||0,t));
    for(let j=0;j<=seg;j++){const a=j/seg*Math.PI*2-Math.PI/2,rx=Math.max(.0005,q[1]),rz=Math.max(.0005,q[2]),x=q[3]+Math.cos(a)*rx,w=q[4]+Math.sin(a)*rz;
      axis==='y'?p.set(x,q[0],w):p.set(x,w,q[0]); deform&&deform(p,a,r/rows);
      pos.push(p.x,p.y,p.z);uvs.push(j/seg*uv[0],r/rows*uv[1]);
      if(r<rows&&j<seg){const A=r*(seg+1)+j,B=A+seg+1;idx.push(A,B,A+1,B,B+1,A+1)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(idx);g.computeVertexNormals();
  const N=g.attributes.normal,a=V(0,0,0),b=V(0,0,0);
  for(let r=0;r<=rows;r++){const i=r*(seg+1),k=i+seg;a.fromBufferAttribute(N,i);b.fromBufferAttribute(N,k);a.add(b).normalize();N.setXYZ(i,a.x,a.y,a.z);N.setXYZ(k,a.x,a.y,a.z)}
  return g;
}
function taper(points,r0,r1,{seg=26,rad=9,rough=0}={}){
  const c=new THREE.CatmullRomCurve3(points),g=new THREE.TubeGeometry(c,seg,1,rad,false),P=g.attributes.position,o=V(0,0,0),p=V(0,0,0);
  for(let i=0;i<=seg;i++){c.getPointAt(i/seg,o);const r=Math.max(.0008,(r0+(r1-r0)*Math.pow(i/seg,.85))*(1+rough*Math.sin(i*2.3)));
    for(let j=0;j<=rad;j++){const k=i*(rad+1)+j;p.fromBufferAttribute(P,k).sub(o).multiplyScalar(r).add(o);P.setXYZ(k,p.x,p.y,p.z)}}
  g.computeVertexNormals();return g;
}
const mesh=(geo,mat,parent,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=m.receiveShadow=true;parent&&parent.add(m);return m};
const group=(parent,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.set(rx,ry,rz);parent&&parent.add(g);return g};
// Coloca un segmento que cuelga en -Y desde a apuntando a b, con su +Z hacia hint
function aim(g,a,b,hint=V(0,0,1)){
  const y=a.clone().sub(b).normalize(),z=hint.clone().addScaledVector(y,-hint.dot(y)).normalize(),x=y.clone().cross(z);
  g.position.copy(a);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));return g;
}
const glow=(parent,color,size,x,y,z,op=1)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:T.glow,color,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op}));s.scale.set(size,size,1);s.position.set(x,y,z);parent.add(s);return s};
function cloth(w0,w1,len,arc,depth,cols,rows,folds){
  const g=new THREE.PlaneGeometry(1,1,cols,rows),P=g.attributes.position,b=[];
  for(let i=0;i<P.count;i++){const u=P.getX(i)*2,v=.5-P.getY(i),w=w0+(w1-w0)*v,a=u*arc;
    const fold=Math.sin(u*folds+v*1.4)*.035*(.25+v)+Math.sin(u*folds*2.3+1)*.012*v;
    const x=Math.sin(a)/Math.sin(Math.min(arc,1.57))*w,z=-Math.cos(a)*(depth+v*depth*.9)-fold;
    P.setXYZ(i,x,-v*len,z);b.push([x,-v*len,z,u,v])}
  g.computeVertexNormals();g.userData.base=b;return g;
}
const wave=(m,t,amp)=>{const P=m.geometry.attributes.position,b=m.geometry.userData.base;for(let i=0;i<b.length;i++){const q=b[i],k=q[4]*q[4]*amp;P.setXYZ(i,q[0]+Math.sin(t*1.1+q[4]*3)*k*.5,q[1],q[2]+Math.sin(t*1.7+q[3]*3+q[4]*4)*k-k*.5)}P.needsUpdate=true;m.geometry.computeVertexNormals()};
function fur(parent,mat,n,place,c0,c1,len,wid=.011){
  const g=new THREE.ConeGeometry(1,1,3,3,true);g.translate(0,.5,0);const P=g.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i);P.setZ(i,P.getZ(i)+0);P.setX(i,P.getX(i)+y*y*4)}g.computeVertexNormals();
  const m=new THREE.InstancedMesh(g,mat,n),d=new THREE.Object3D(),A=new THREE.Color(c0),B=new THREE.Color(c1),up=V(0,1,0);
  for(let i=0;i<n;i++){const[p,dir,s=1]=place(i/n);dir.normalize();d.position.copy(p);d.quaternion.setFromUnitVectors(up,dir);d.rotateY(rnd()*6.3);const l=len*s*rr(.6,1.35);d.scale.set(wid*rr(.6,1.3),l,wid*rr(.6,1.3));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,A.clone().lerp(B,rnd()*rnd()))}
  m.castShadow=m.receiveShadow=true;parent.add(m);return m;
}

/* ---------- KAELOR ---------- */
function buildKaelor(alt){
  const m=mats(),R=group(),anim=[];
  const ridge=k=>p=>{if(p.z>0)p.z+=k*Math.max(0,1-Math.abs(p.x)/.16)};
  // torso
  if(alt){m.cape.color.set(0x2c62b8);m.steel.color.multiply(new THREE.Color(1.5,1.6,1.75));m.dark.color.multiply(new THREE.Color(1.2,1.4,1.7))}const hips=group(R),torso=group(hips);
  mesh(loft([[-.02,.15,.115],[.1,.135,.1],[.2,.15,.115],[.34,.205,.155],[.46,.215,.15],[.55,.17,.115],[.6,.08,.075]],'y',{deform:ridge(.045),uv:[2,1]}),m.steel,torso);
  mesh(loft([[.09,.146,.112],[.16,.152,.12],[.25,.178,.142],[.31,.17,.135]],'y',{deform:p=>{ridge(.05)(p);if(p.z>0)p.y+=Math.max(0,.09-Math.abs(p.x)*.7)}}),m.burnt,torso);
  for(let i=0;i<3;i++)mesh(loft([[-.02-i*.05,.158+i*.012,.125+i*.01],[-.075-i*.05,.18+i*.014,.145+i*.012]],'y',{rows:6,deform:ridge(.02)}),i%2?m.dark:m.steel,torso);
  const belt=mesh(new THREE.TorusGeometry(.15,.016,10,48),m.leather,torso,0,.03,0,Math.PI/2);belt.scale.y=.84;
  mesh(new THREE.TorusGeometry(.036,.01,10,28),m.gold,torso,0,.03,.15);
  for(const s of[-1,1]){mesh(taper([V(s*.02,.27,.2),V(s*.09,.4,.185),V(s*.17,.47,.115),V(s*.2,.54,.03)],.008,.006),m.gold,torso);
    const t=group(torso,s*.12,-.12,.08,-.18,s*.5,s*.1);mesh(loft([[0,.075,.02],[-.1,.088,.026],[-.2,.07,.018],[-.27,.004,.004]],'y',{uv:[1,1]}),m.steel,t);mesh(taper([V(-.07,-.05,.024),V(0,-.075,.032),V(.07,-.05,.024)],.006,.006),m.gold,t)}
  // gola, manto, capa
  mesh(loft([[.53,.155,.13],[.58,.105,.1],[.64,.085,.085],[.665,.1,.1]],'y'),m.dark,torso);
  const collar=mesh(new THREE.TorusGeometry(.1,.008,8,40),m.gold,torso,0,.665,0,Math.PI/2);
  mesh(loft([[.44,.27,.17],[.5,.27,.19],[.57,.19,.15],[.61,.12,.12]],'y',{rows:20,deform:(p,a)=>{const f=Math.sin(a*9)*.012+Math.sin(a*17)*.007;p.x*=1+f*3;p.z*=1+f*3;p.y+=f-(p.z<0?.03:0)}}),M(alt?0x1c3c78:0x4a1b15,0,.95,T.cloth,1.5),torso);
  const capeG=group(torso,0,.56,.02),cape=mesh(cloth(.25,.52,1.5,1.25,.17,46,40,11),m.cape,capeG);
  const skirtF=mesh(cloth(.1,.14,.66,.8,-.13,16,20,7),m.cape,hips,0,-.02,0),skirtB=mesh(cloth(.15,.24,.74,1,.12,20,20,8),m.cape,hips,0,-.02,0);
  anim.push(t=>{wave(skirtF,t+1,.04);wave(skirtB,t+2,.05)});
  // yelmo
  const head=group(torso,0,.74,.02);
  const beak=p=>{if(p.z>0){const k=Math.max(0,1-Math.abs(p.x)/.1);p.z+=k*.05*(1-Math.min(1,Math.abs(p.y+.02)/.17))}};
  mesh(loft([[-.12,.082,.09],[-.07,.098,.11],[0,.106,.122],[.07,.1,.118],[.13,.07,.086],[.17,.03,.04],[.19,.001,.001]],'y',{deform:beak,uv:[2,1]}),m.steel,head);
  mesh(taper([V(0,-.12,.105),V(0,-.03,.175),V(0,.06,.15),V(0,.14,.08),V(0,.192,0),V(0,.13,-.09),V(0,0,-.125)],.009,.007),m.gold,head);
  for(const s of[-1,1]){
    mesh(taper([V(s*.012,.012,.166),V(s*.05,.02,.142),V(s*.092,.03,.075)],.0125,.008),m.black,head);
    mesh(taper([V(s*.008,.034,.168),V(s*.05,.043,.143),V(s*.1,.052,.07)],.008,.006),m.dark,head);
    mesh(new THREE.SphereGeometry(.0075,12,8),new THREE.MeshBasicMaterial({color:0xffb25a}),head,s*.042,.018,.157);
    glow(head,0xff7a22,.085,s*.042,.018,.175,.85);
    for(let i=0;i<6;i++)mesh(new THREE.SphereGeometry(.0048,8,6),m.black,head,s*(.028+(i%3)*.017),-.035-(i/3|0)*.022,.15-(i%3)*.014-(i/3|0)*.012);
  }
  // corona de espadas rotas
  mesh(new THREE.TorusGeometry(.107,.011,8,48),m.gold,head,0,.075,0,Math.PI/2).scale.y=1.12;
  const shard=(w,h)=>{const s=new THREE.Shape();s.moveTo(-w,0);s.lineTo(-w*.85,h*.8);s.lineTo(-w*.25,h*.87);s.lineTo(w*.1,h);s.lineTo(w*.5,h*.72);s.lineTo(w*.9,h*.66);s.lineTo(w,0);return new THREE.ExtrudeGeometry(s,{depth:.003,bevelEnabled:true,bevelSize:.004,bevelThickness:.003,bevelSegments:1}).translate(0,0,-.0015)};
  [.13,.2,.16,.25,.31,.24,.17,.21,.12].forEach((h,i)=>{const a=(i-4)*.36+Math.PI,g=group(head,Math.sin(a)*.108,.075,Math.cos(a)*.122,0,a,0);const b=mesh(shard(.015,h),i%3===1?m.burnt:m.steel,g,0,0,0,.2,0,rr(-.1,.1))});
  // brazos
  const arm=(s,E,H,burnt)=>{
    const A=burnt?m.burnt:m.steel;
    mesh(new THREE.SphereGeometry(.082,24,18),m.mail,torso,s*.235,.52,0);
    const u=group(R);mesh(loft([[.02,.05,.05],[-.06,.062,.064],[-.16,.058,.06],[-.27,.044,.046]],'y'),A,u);
    mesh(new THREE.SphereGeometry(.052,20,14),m.dark,u,0,-.28,0);
    const f=group(R);
    mesh(loft([[-.02,.054,.054],[-.07,.062,.064],[-.17,.048,.05],[-.235,.043,.043],[-.265,.062,.06]],'y',{deform:p=>{if(p.z>0)p.z+=.012*Math.max(0,1-Math.abs(p.x)/.05)}}),A,f);
    const wing=mesh(loft([[-.004,.05,.05],[0,.062,.062],[.004,.05,.05]],'y',{rows:8}),m.gold,f,0,-.01,0);
    mesh(new THREE.ConeGeometry(.034,.09,14),A,f,0,-.01,-.06,-1.7);
    for(const y of[-.03,-.258])mesh(new THREE.TorusGeometry(.061,.006,8,30),m.gold,f,0,y,0,Math.PI/2);
    return{u,f};
  };
  const pauld=(s,big)=>{const g=group(torso,s*.26,.565,-.005,0,0,s*(big?-.42:-.55));
    const n=big?4:2;for(let i=0;i<n;i++){const k=1+i*.05;mesh(loft([[.085,.001,.001],[.075,.06*k,.065*k],[.035,.112*k,.118*k],[-.03,.128*k,.133*k],[-.045,.133*k,.137*k]],'y',{rows:22,deform:(p,a)=>{if(p.x*s<0)p.y+=.02;p.x*=1.05}}),big?(i%2?m.dark:m.steel):m.burnt,g,s*i*.022,-i*.052,0).scale.setScalar(big?1:.84)}
    if(big){mesh(taper([V(-.13,-.03,.03),V(-.06,0,.135),V(.04,-.005,.142),V(.13,-.035,.05)],.007,.007),m.gold,g);
      for(let i=0;i<3;i++)mesh(shard(.02,.17-.03*i),m.steel,g,s*(.015+i*.045),.062-i*.02,-.02,-.15,.3*s,-s*(.12+i*.3))}
  };
  const hand=(g,y,mat,curl)=>{ // cuelga en -Y; palma hacia +Z
    const h=group(g,0,y,0);mesh(loft([[0,.036,.024],[-.04,.044,.026],[-.085,.042,.022],[-.1,.03,.015]],'y',{rows:14}),mat,h);
    for(let i=0;i<4;i++){let f=group(h,-.031+i*.0205,-.085,0,-curl*.7,0,(i-1.5)*.07);for(let k=0;k<3;k++){const l=.034-k*.005;mesh(new THREE.CapsuleGeometry(.0105-k*.0012,l,4,8),mat,f,0,-l/2,0);f=group(f,0,-l-.007,0,-curl)}}
    let t=group(h,.04,-.03,.012,-.5,0,.7);for(let k=0;k<2;k++){mesh(new THREE.CapsuleGeometry(.012,.034,4,8),mat,t,0,-.018,0);t=group(t,0,-.042,0,-.4,0,-.5)}return h};
  // derecha: espada
  const aR=arm(-1,0,0,false);pauld(-1,true);
  // izquierda: brasa
  const HL=V(0,0,0),flG=group(R),aL=arm(1,0,0,true);pauld(1,false);
  const hl=hand(aL.f,-.27,m.burnt,.38);hl.rotation.set(-.35,Math.PI,0);
  const flame=[];for(let i=0;i<9;i++)flame.push(glow(flG,i%3?0xff6a1a:0xffc06a,.2,HL.x,HL.y+.1,HL.z+.08,.6));
  const fl=new THREE.PointLight(0xff7426,2.4,2.6,1.8);fl.position.set(HL.x-.02,HL.y+.16,HL.z+.14);flG.add(fl);
  anim.push(t=>{flame.forEach((s,i)=>{const k=(t*.75+i/9)%1;s.position.set(HL.x+Math.sin(t*3+i*2)*.022,HL.y+.05+k*.26,HL.z+.08+Math.cos(t*2+i)*.015);s.scale.setScalar(.2*(1-k*.75));s.material.opacity=.65*(1-k)});fl.intensity=2.3+Math.sin(t*9)*.25+Math.sin(t*14)*.18});
  // espada
  const sword=group(R);
  const hs=hand(sword,.045,m.steel,1.25);hs.position.set(0,.05,-.028);
  mesh(new THREE.CylinderGeometry(.0165,.019,.36,14),m.leather,sword,0,.1,0);
  mesh(new THREE.IcosahedronGeometry(.036,0),m.gold,sword,0,.3,0);
  mesh(taper([V(-.17,-.13,0),V(-.09,-.085,0),V(0,-.08,0)],.008,.021),m.gold,sword);mesh(taper([V(.17,-.13,0),V(.09,-.085,0),V(0,-.08,0)],.008,.021),m.gold,sword);
  const blade=(w,L,d,mat)=>{const s=new THREE.Shape();s.moveTo(-w*.8,0);s.lineTo(-w,-.12);s.lineTo(-w*.93,-L*.42);s.lineTo(-w*.72,-L*.44);s.lineTo(-w*.9,-L*.48);s.lineTo(-w*.84,-L*.83);s.lineTo(-w*.35,-L*.9);s.lineTo(0,-L);s.lineTo(w*.45,-L*.86);s.lineTo(w*.84,-L*.78);s.lineTo(w*.9,-L*.63);s.lineTo(w*.68,-L*.61);s.lineTo(w*.92,-L*.57);s.lineTo(w,-.12);s.lineTo(w*.8,0);
    const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.012,bevelThickness:.007,bevelSegments:1});g.translate(0,0,-d/2);const U=g.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)*2.4+.5,U.getY(i)*1.1);return mesh(g,mat,sword,0,-.09,0)};
  blade(.056,1.06,.006,m.steel);
  const core=m.burnt.clone();core.emissiveIntensity=2.6;for(const z of[-1,1]){const s=new THREE.Shape();s.moveTo(-.02,0);s.lineTo(-.017,-.72);s.lineTo(0,-.8);s.lineTo(.017,-.72);s.lineTo(.02,0);const g=new THREE.ShapeGeometry(s),U=g.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)*3,U.getY(i)*1.1);mesh(g,core,sword,0,-.12,z*.0112)}
  anim.push(t=>{m.burnt.emissiveIntensity=1.35+Math.sin(t*1.8)*.4;core.emissiveIntensity=2.4+Math.sin(t*1.8+1)*.7});
  // piernas
  const leg=(s,K,A,yaw)=>{
    const u=group(R);mesh(loft([[.02,.08,.085],[-.1,.09,.096],[-.28,.074,.08],[-.42,.058,.062]],'y',{deform:p=>{if(p.z>0)p.z+=.014*Math.max(0,1-Math.abs(p.x)/.07)}}),m.steel,u);
    for(const y of[-.2,-.31])mesh(new THREE.TorusGeometry(.083-(-y-.2)*.13,.006,8,30),m.dark,u,0,y,0,Math.PI/2);
    const f=group(R);
    mesh(loft([[.075,.03,.03],[.045,.062,.068],[0,.07,.082],[-.05,.06,.07]],'y',{rows:18,deform:p=>{if(p.z>0)p.z+=.028*Math.max(0,1-Math.abs(p.x)/.06)}}),m.gold,f);
    mesh(loft([[-.03,.056,.062],[-.13,.068,.078],[-.28,.05,.056],[-.38,.044,.05],[-.42,.06,.066]],'y',{deform:p=>{if(p.z>0)p.z+=.02*Math.max(0,1-Math.abs(p.x)/.05)}}),m.steel,f);
    const b=group(R);
    mesh(loft([[-.085,.03,.03,0,.035],[-.05,.046,.05,0,.05],[.03,.052,.055,0,.055],[.12,.05,.036,0,.036],[.2,.03,.02,0,.02],[.25,.002,.003,0,.012]],'z',{rows:24}),m.dark,b);
    for(let i=0;i<4;i++)mesh(taper([V(-.05+i*.004,.02,.03+i*.04),V(0,.108-i*.02,.045+i*.04),V(.05-i*.004,.02,.03+i*.04)],.0075,.0075),m.steel,b);
    return{u,f,b};
  };
  const lL=leg(1),lR=leg(-1);
  return{B:R,hips,torso,head,aR,aL,lR,lL,sword,flG,capeG,cape,anim,m,core,rigs:[torso,head,aR.u,aR.f,aL.u,aL.f,sword,lL.u,lL.f,lL.b,lR.u,lR.f,lR.b],
    d:{pivot:1,sh:[.235,.52,0],arm:[.28,.27],hip:[.1,-.02,0],leg:[.47,.46],foot:.1}};
}

/* ---------- VORNAK ---------- */
function buildVornak(alt){
  const m=mats(),B=group(),hips=group(B),torso=group(hips),R=group(torso,0,-1.1,.13),anim=[];if(alt){m.skin.color.set(0x8d7f78);m.skinDark.color.set(0x40302e);m.fur.color.set(0xd8674e)}
  const ice=alt?0xff5030:0x74e6ff;
  // tronco encorvado: vientre hundido, caja torácica abierta
  mesh(loft([[1.02,.14,.11,0,-.13],[1.1,.19,.14,0,-.13],[1.2,.15,.105,0,-.13],[1.32,.125,.085,0,-.12],[1.45,.17,.1,0,-.08],[1.62,.25,.15,0,-.02],[1.8,.3,.18,0,.04],[1.93,.23,.16,0,.1],[2.0,.1,.1,0,.18]],'y',{rows:70,uv:[2,2],deform:(p,a)=>{const k=Math.sin(a*5+p.y*9)*.006;p.x+=k;p.z+=k}}),m.skinDark,R);
  for(let i=0;i<7;i++){const y=1.44+i*.066,w=.2+Math.sin((i+1)/7*2.3)*.105,c=-.075+i*.025,d=.165+Math.sin((i+1)/7*2.4)*.05,gap=i<2?.13-i*.03:.05;
    for(const s of[-1,1])mesh(taper([V(s*.03,y+.07,c-d*.95),V(s*w*.75,y+.06,c-d*.62),V(s*w*1.04,y+.02,c+.02),V(s*w*.82,y-.025,c+d*.72),V(s*gap,y-.02+(i<2?-.03:.01),c+d*1.06)],.018,.012,{rough:.12}),m.bone,R)}
  mesh(loft([[1.52,.004,.004,0,.13],[1.58,.026,.014,0,.155],[1.7,.034,.016,0,.185],[1.86,.04,.018,0,.215]],'y'),m.bone,R);
  for(let i=0;i<10;i++){const y=1.12+i*.09,z=-.27+Math.max(0,i-3)*.012-(i>3?.02:0);mesh(new THREE.ConeGeometry(.024,.12,7),m.bone,R,0,y,z,-1.9)}
  const heart=mesh(new THREE.IcosahedronGeometry(.058,1),new THREE.MeshBasicMaterial({color:alt?0xffc6a0:0xaaf2ff}),R,.02,1.53,.085);heart.castShadow=false;heart.userData.dyn=true;
  const hg=glow(R,ice,.55,.02,1.53,.17,.55),hl=new THREE.PointLight(alt?0xff5a30:0x4fd2f2,2.6,2,1.7);hl.position.set(.02,1.53,.3);R.add(hl);
  anim.push(t=>{const b=Math.pow(Math.max(0,Math.sin(t*2.2)),6)+.5*Math.pow(Math.max(0,Math.sin(t*2.2-.6)),6);heart.scale.setScalar(1+b*.14);hg.material.opacity=.42+b*.35;hl.intensity=2+b*2.2});
  // cuello y cráneo
  mesh(taper([V(0,1.86,.02),V(0,1.98,.16),V(0,2.05,.3),V(0,2.07,.4)],.135,.075,{rad:20}),m.skinDark,R);
  const head=group(R,0,2.09,.42,.32,.12,.06);
  mesh(loft([[-.13,.02,.02,0,.03],[-.1,.075,.07,0,.03],[-.02,.1,.088,0,.03],[.06,.094,.072,0,.022],[.13,.066,.054,0,.005],[.22,.044,.042,0,-.014],[.32,.04,.036,0,-.03],[.38,.036,.028,0,-.04],[.41,.012,.01,0,-.045]],'z',{rows:60,uv:[1.5,1],deform:p=>{
    if(p.z>.0&&p.z<.13&&p.y>.03){p.y+=.02*Math.sin((p.z)/.13*Math.PI)*Math.min(1,Math.abs(p.x)/.05)}
    if(p.z>.12&&p.y>-.01)p.x*=.82;}}),m.bone,head);
  for(const s of[-1,1]){
    const eye=mesh(new THREE.SphereGeometry(.031,20,14),m.black,head,s*.071,.032,.075);eye.scale.set(.75,.9,1.15);
    mesh(new THREE.TorusGeometry(.031,.0095,8,24),m.bone,head,s*.083,.033,.08,0,s*1.05,0);
    mesh(new THREE.SphereGeometry(.0095,10,8),new THREE.MeshBasicMaterial({color:alt?0xffe0c8:0xd8faff}),head,s*.093,.032,.088);
    glow(head,ice,.13,s*.103,.032,.1,.85);
    const no=mesh(new THREE.SphereGeometry(.012,12,8),m.black,head,s*.016,-.012,.375);no.scale.set(.8,.8,2.4);
    mesh(taper([V(s*.055,.01,.15),V(s*.075,-.008,.08),V(s*.088,-.02,0),V(s*.07,-.02,-.06)],.012,.014),m.bone,head);
    for(let i=0;i<8;i++)mesh(new THREE.ConeGeometry(.0068,i>5?.055:.03,6),m.bone,head,s*(.036-(i>5?.006:0)),-.058-(i>5?.01:0),.17+i*.028,Math.PI);
  }
  const jaw=group(head,0,-.045,.0,.3);
  mesh(loft([[-.02,.066,.03,0,-.01],[.08,.056,.026,0,-.028],[.2,.034,.018,0,-.03],[.32,.028,.015,0,-.025],[.37,.008,.006,0,-.02]],'z',{rows:30}),m.bone,jaw);
  for(const s of[-1,1])for(let i=0;i<8;i++)mesh(new THREE.ConeGeometry(.006,i>5?.045:.026,6),m.bone,jaw,s*.027,.002,.13+i*.028);
  
  // astas (una rota)
  const antler=(s,broken)=>{const main=[V(s*.05,.1,-.03),V(s*.17,.23,-.12),V(s*.36,.34,-.16),V(s*.5,.53,-.1),V(s*.5,.74,.02),V(s*.42,.9,.1)];if(broken)main.length=4;
    const c=new THREE.CatmullRomCurve3(main);mesh(taper(main,.032,broken?.02:.006,{rough:.05,seg:44}),m.antler,head);
    (broken?[[.12,.24],[.45,.3],[.78,.22]]:[[.1,.24],[.3,.3],[.47,.34],[.63,.3],[.8,.2]]).forEach(([t,l],i)=>{const p=c.getPoint(t),d=V(-s*.12+(i%2?s*.35:0),.75,i%2?.3:.62).normalize();mesh(taper([p,p.clone().addScaledVector(d,l*.5).add(V(s*.04,-.02,.05)),p.clone().addScaledVector(d,l)],.019,.003,{rough:.06}),m.antler,head)});
    for(let i=0;i<5;i++){const p=c.getPoint(.2+i*.15);const l=rr(.08,.24);mesh(taper([p,p.clone().add(V(rr(-.015,.015),-l*.5,0)),p.clone().add(V(rr(-.02,.02),-l,0))],.0045,.0015,{rad:5,seg:8}),m.rag,head)}
  };antler(1,false);antler(-1,true);
  // brazos largos
  const arm=(s,E,H,cl)=>{
    const u=group(B),L=.5;mesh(loft([[.07,.05,.05],[.02,.11,.115],[-L*.25,.088,.095],[-L*.6,.062,.07],[-L,.05,.052]],'y',{deform:(p,a)=>{p.x+=Math.sin(a*3+p.y*14)*.005},uv:[1.5,1.5]}),m.skin,u);
    const f=group(B),F=.46;mesh(loft([[.045,.03,.03],[0,.056,.058],[-F*.25,.078,.08],[-F*.65,.05,.054],[-F,.043,.04]],'y',{deform:(p,a)=>{p.x+=Math.sin(a*4+p.y*18)*.004},uv:[1.5,1.5]}),m.skin,f);
    mesh(new THREE.ConeGeometry(.028,.15,9),m.bone,f,0,.0,-.075,-1.9);
    fur(f,m.fur,260,()=>{const a=rnd()*6.3,y=-rr(.02,F*.62);return[V(Math.cos(a)*.058,y,Math.sin(a)*.06),V(Math.cos(a)*.5,-1,Math.sin(a)*.5)]},0x15181a,0x596064,.13);
    mesh(new THREE.TorusGeometry(.06,.016,8,24),m.dark,f,0,-F*.86,0,Math.PI/2);
    const h=group(f,0,-F,0);mesh(loft([[.02,.042,.036],[-.05,.062,.035],[-.11,.066,.03],[-.14,.04,.02]],'y',{rows:18}),m.skinDark,h);
    for(let i=0;i<4;i++){const x=-.052+i*.035,sp=(i-1.5)*.17,l=.15-Math.abs(i-1.4)*.014,g=group(h,x,-.115,0,0,0,sp);
      const a=V(0,0,0),b=V(0,-l*.6,-.03*cl),c=V(0,-l*1.15,.035*cl);mesh(taper([a,b,c],.0185,.013,{rough:.1}),m.skinDark,g);mesh(taper([c,V(0,-l*1.15-.08,.085*cl),V(0,-l*1.15-.14,.17*cl)],.0145,.001),m.claw,g)}
    const t=group(h,s*-.058,-.03,.01,0,0,s*-.75);mesh(taper([V(0,0,0),V(0,-.06,.02),V(0,-.1,.05)],.019,.013),m.skinDark,t);mesh(taper([V(0,-.1,.05),V(0,-.15,.1),V(0,-.17,.17)],.013,.001),m.claw,t);
    return{u,f}};
  const aR=arm(-1,0,0,1.1),
  aL=arm(1,0,0,1);
  const ch=group(B);for(let i=0;i<11;i++){const c=mesh(new THREE.TorusGeometry(.021,.0065,6,16),m.dark,ch,0,-i*.036,0,0,i%2?1.57:0,0);c.scale.y=1.35}
  anim.push(t=>{ch.rotation.z=Math.sin(t*1.4)*.09;ch.rotation.x=Math.cos(t*1.1)*.06});
  // melena
  fur(R,m.fur,3400,u=>{const a=rnd()*Math.PI*2,k=rnd(),fr=Math.sin(a)>.55;const y=1.99-k*.24+(fr?.0:.0),r=1+k*.18;
    const x=Math.cos(a)*(.13+k*.24)*r,z=.1+Math.sin(a)*(.12+k*.09)*r-(1-k)*-.06;return[V(x,y+.02,z),V(Math.cos(a)*.75,-.55-k*.4,Math.sin(a)*.6),(fr?.75:1.1)]},0x101315,0x5b6468,.2,.0095);
  fur(R,m.fur,900,()=>{const k=rnd(),a=rr(-2.7,-.44);return[V(Math.cos(a)*(.12+.1*k),1.25+k*.6,-.12+.05*k+Math.sin(a)*.12),V(Math.cos(a)*.35,-1,-.45),1]},0x101315,0x454d51,.2,.0095);
  // patas de ciervo
  const leg=(s,K,Hk,Hf)=>{const th=group(B),L=.47,hf=group(B);
    mesh(loft([[.07,.05,.05],[0,.115,.13],[-L*.4,.105,.125],[-L*.8,.066,.076],[-L-.03,.045,.05]],'y',{uv:[1.5,1]}),m.skinDark,th);
    fur(th,m.fur,700,()=>{const a=rnd()*6.3,k=rnd();return[V(Math.cos(a)*(.11-k*.04),-k*L*.85,Math.sin(a)*(.125-k*.045)),V(Math.cos(a)*.45,-1,Math.sin(a)*.45)]},0x121517,0x4d565a,.13);
    const sh=group(B),L2=.5;mesh(loft([[.04,.04,.045],[0,.06,.066],[-L2*.35,.058,.068],[-L2*.8,.034,.04],[-L2-.02,.036,.042]],'y'),m.skin,sh);
    fur(sh,m.fur,220,()=>{const a=rnd()*6.3,k=rnd()*.6;return[V(Math.cos(a)*.055,-k*L2,Math.sin(a)*.06),V(Math.cos(a)*.4,-1,Math.sin(a)*.4)]},0x121517,0x4d565a,.11);
    const mt=group(B),L3=.385;mesh(loft([[.03,.025,.025],[0,.042,.046],[-L3*.4,.029,.032],[-L3*.85,.036,.038],[-L3,.04,.042]],'y'),m.skin,mt);
    for(const q of[-1,1])mesh(loft([[-.055,.024,.026,0,.03],[0,.032,.042,0,.042],[.07,.027,.032,0,.032],[.13,.006,.009,0,.012]],'z',{rows:16}),m.claw,hf,q*.031,0,0,0,q*.13+s*.1);return{u:th,f:sh,mt,b:hf}};
  const lL=leg(1),lR=leg(-1);
  // harapos
  const rf=mesh(cloth(.12,.15,.62,.9,-.15,16,20,7),m.rag,hips,0,.03,.01),rb=mesh(cloth(.18,.26,.68,1.1,.14,20,20,8),m.rag,hips,0,.03,.01);
  anim.push(t=>{wave(rf,t,.05);wave(rb,t+1,.06)});
  mesh(taper([V(-.18,1.13,-.1),V(-.08,1.09,.03),V(.08,1.08,.03),V(.19,1.13,-.1),V(.08,1.12,-.27),V(-.08,1.12,-.27),V(-.18,1.13,-.1)],.018,.018),m.leather,R);
  for(let i=0;i<3;i++){const k=group(R,-.1+i*.09,1.03-(i%2)*.03,.045,.1,i-1,.1);mesh(new THREE.SphereGeometry(.032,14,12),m.bone,k).scale.set(.9,1.1,1);for(const s of[-1,1])mesh(new THREE.SphereGeometry(.009,8,6),m.black,k,s*.012,.002,.027)}
  return{B,hips,torso,head,jaw,aR,aL,lR,lL,ch,anim,m,rigs:[torso,head,jaw,aR.u,aR.f,aL.u,aL.f,ch,lL.u,lL.f,lL.mt,lL.b,lR.u,lR.f,lR.mt,lR.b],
    d:{pivot:1.1,sh:[.31,.73,.19],arm:[.5,.46],hip:[.14,.02,.01],leg:[.47,.5],shank:.385,foot:.08}};
}