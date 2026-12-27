// La Última Guardia: el hogar de Lynk. Una muralla rota en lo alto de las montañas, al amanecer, sobre un mar de nubes que no se queda quieto.
// Cielo, nubes y montañas salen de ruido. Los pastos, las matas y las piedras son los modelos escaneados del bosque (js/modelos3d/umbria.js).

const ALBA=V(.17,.088,-1).normalize(); // hacia dónde se ve el sol
const ORIENTE_G=RUIDO_G+`
  vec3 oriente(vec3 d,vec3 sol,float t){
    float e=max(d.y,0.),c=max(0.,dot(d,sol));
    vec3 k=mix(vec3(.05,.13,.33),vec3(.34,.27,.42),exp(-e*4.6));k=mix(k,vec3(1.,.42,.17),exp(-e*8.)*(.42+.58*pow(c,3.)));
    k+=vec3(1.,.42,.1)*pow(c,18.)*.3+vec3(1.4,.75,.28)*pow(c,220.)*.6;
    vec2 p=vec2(d.x/(e+.2)*1.3+t*.008,e*13.);p.y+=d.x*1.6;float f=n(p)*.5+n(p*vec2(2.1,2.6)+3.)*.3+n(p*vec2(4.6,6.))*.2;f=smoothstep(.46,.8,f)*smoothstep(.03,.16,e);
    return mix(k,mix(vec3(.46,.25,.34),vec3(1.7,.78,.32),pow(c,4.)),f*.72);}`;
function reflejosAlba(renderer){ // lo que ven los metales: cielo del amanecer, nubes abajo y el sol
  const s=new THREE.Scene(),p=new THREE.PMREMGenerator(renderer);
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{sol:{value:ALBA}},vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 w;uniform vec3 sol;'+ORIENTE_G+'void main(){vec3 d=normalize(w),k=oriente(d,sol,0.);k+=vec3(.5,.56,.7)*smoothstep(.3,1.,d.y)*.4+vec3(.6,.55,.5)*smoothstep(.1,.9,d.z)*smoothstep(-.1,.3,d.y)*.3;k+=vec3(14.,8.,3.6)*smoothstep(.985,.995,dot(d,sol));k=mix(k,vec3(.2,.18,.17)*(.7+.5*n(d.xz*6.)),smoothstep(.02,-.05,d.y));gl_FragColor=vec4(k,1.);}'})));
  const t=conDueno(p.fromScene(s,.012));p.dispose();s.children.forEach(m=>{m.geometry.dispose();m.material.dispose()});return t;
}

/* ---------- suelo ---------- */
// Camino de ronda: parejo donde se pelea (z = 0), gastado a los lados, y la ladera que cae hacia las nubes detrás de la muralla
const ronda=(x,z)=>{const a=Math.abs(x),k=1-Math.exp(-Math.pow(z/.8,4)),f=suav(-4,-8.4,z);
  return k*(.1*ruido3(x*.6+3,1,z*.8)+.05*ruido3(x*1.9,4,z*2)-.06)+suav(1.4,3.4,z)*.1*ruido3(x*.8,7,z)-f*(3.4-2.9*suav(4.4,7.6,a))*(.75+.5*ruido3(x*.5+9,2,z*.5))+f*suav(5,9,a)*.5*ruido3(x*.9,3,z*.9)-suav(-8.4,-13,z)*4};
// Losas que la hierba va abriendo. Es mate: ni la tierra ni el pasto brillan, y la piedra está gastada por el viento
const suAlba=t=>({k:'alba',mate:true,un:{t,tBa:{value:TX.u_barro},tBn:{value:TX.u_barro_n}},cab:'uniform sampler2D tBa,tBn;uniform float t;'+SUELO_G+`
  float alto(vec2 p){float b=n(p*5.3+1.),c=n(p*13.);return n(p*1.9+3.)*.08+b*b*.045+c*c*.022+n(p*31.)*.008;}`,cu:SUELO_C+`
  float ju=smoothstep(.5,.92,roughnessFactor),cal=capas(p*.46+vec2(8.3,2.6)),fu=smoothstep(-3.5,-4.2,p.y),ti=smoothstep(.56,.66,cal*.92+ju*.17+fu*.7+smoothstep(1.2,3.6,abs(p.y))*.09+smoothstep(.8,.1,abs(p.y))*-.05+(n(p*9.)-.5)*.16);
  vec2 q=vec2(p.x,-p.y)*.4;vec3 b=texture2D(tBa,q).rgb,m=texture2D(tBn,q).xyz*2.-1.;
  float h0=alto(p);vec2 g=vec2(alto(p+vec2(e,0.))-h0,alto(p+vec2(0.,e))-h0)/e;float hue=smoothstep(.03,.11,h0);
  vec3 l=diffuseColor.rgb*(.74+.5*n(p*1.1+4.));l*=1.35*mix(vec3(1.),vec3(.62,.72,.44),smoothstep(.5,.75,n(p*2.1+9.)*.7+n(p*8.)*.3)*.75);l*=1.-.16*n(p*vec2(3.,40.))*n(p*4.);
  b*=vec3(1.05,.86,.62)*(.5+.7*n(p*1.7+5.));float mg=smoothstep(.42,.64,n(p*1.35+11.)*.6+n(p*6.5)*.25+hue*.22);
  vec3 mu=mix(vec3(.05,.066,.02),vec3(.15,.165,.05),n(p*24.)*.6+n(p*7.)*.4);b=mix(b,mu,mg*.85);b*=(.45+.8*hue)*(.66+.45*n(p*17.)+.25*n(p*43.));
  float bo=smoothstep(.02,.3,ti)*smoothstep(1.,.4,ti);
  diffuseColor.rgb=mix(l*(1.-.5*bo),b*vColor*1.15,ti);wn=normalize(mix(wn,normalize(vec3(m.x,m.z,-m.y)),ti*.7)-vec3(g.x,0.,g.y)*mix(.35,.95,ti));`+pone+`
  roughnessFactor=1.;
  // sombra de las nubes que cruzan el sol
  float so=smoothstep(.35,.7,n(p*.16+vec2(t*.09,t*.02))*.75+n(p*.5+vec2(t*.14,0.))*.25);diffuseColor.rgb*=mix(.8,1.18,so);`});

/* ---------- nubes y montañas ---------- */
// Bancos de nube uno detrás de otro, cada uno a su paso. El borde lo deshace el ruido y la luz sale de comparar la densidad con la de un punto más cerca del sol
function marDeNubes(s,tiempo){
  const N=LIGERO?7:13,P=[],U=[],I=[];
  for(let i=0;i<N;i++){const u=1-i/(N-1),z=-7.6-Math.pow(u,1.5)*38,w=11-z*.95,b=i*4,y=4.4+u*3;P.push(-w,-9,z,w,-9,z,-w,y,z,w,y,z);for(let k=0;k<4;k++)U.push(u,i*7.31);I.push(b,b+1,b+2,b+1,b+3,b+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('capa',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:tiempo,sol:{value:ALBA}},vertexShader:'attribute vec2 capa;varying vec2 c;varying vec3 w;void main(){c=capa;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float t;uniform vec3 sol;varying vec2 c;varying vec3 w;'+ORIENTE_G+`
      float copo(vec2 p){float a=n(p)*.5+n(p*2.03+3.)*.25+n(p*4.1+vec2(9.,t*.05))*.13+n(p*8.3+vec2(t*.09,5.))*.075${LIGERO?'':'+n(p*17.)*.03'};return a;}
      float dens(vec2 p,float to,float e){vec2 q=p/e;q+=(vec2(n(q*.8+c.y),n(q*.8+c.y+40.))-.5)*.9;return (to-p.y)/e*.62+(copo(q*vec2(.8,1.15)+c.y)-.5)*2.1;}
      void main(){float D=-w.z,e=mix(.95,2.7,c.x);vec2 p=vec2(w.x+t*mix(.2,.34,c.x)+c.y*3.,w.y);
        float to=mix(-.62,.1,c.x)+(n(vec2(p.x/e*.33,c.y))-.45)*e*1.25,d=dens(p,to,e),a=smoothstep(0.,.3,d);if(a<.004)discard;
        vec3 v=normalize(w-cameraPosition);vec2 h=normalize(vec3(sol.x*30.-w.x*.35,7.,0.)).xy;float l=clamp((d-dens(p+h*e*.24,to,e))*1.5+.12,0.,1.),bo=1.-smoothstep(.1,1.15,d),k0=max(0.,dot(normalize(vec3(v.x,0.,v.z)),normalize(vec3(sol.x,0.,sol.z)))),f=smoothstep(2.6,-.2,d);
        vec3 k=mix(vec3(.05,.045,.115),vec3(.235,.16,.27),f);k+=vec3(1.15,.5,.19)*l*l*(.4+.75*pow(k0,4.))*(.4+.6*f);k+=vec3(1.3,.62,.22)*bo*pow(k0,10.)*.55;
        k=mix(k,oriente(normalize(vec3(v.x,.02,v.z)),sol,t),smoothstep(16.,60.,D)*.5);gl_FragColor=vec4(k,a*.97);}`}));m.frustumCulled=false;m.renderOrder=-1;s.add(m);
}
// Cumbres: [x, z, altura, pendiente]
const PICOS=[[-13.5,-29,6.9,.92],[-24,-38,12.5,.95],[-4.6,-46,5.6,.62],[17.5,-34,9.6,1],[27,-30,9,.9],[33,-44,15,.9],[-36,-34,12,.8],[9.4,-50,4.6,.5],[-7.6,-23.4,1.5,.42]];
const cumbre=(x,z)=>{let y=-9;for(const[a,b,h,p]of PICOS){const d=Math.hypot(x-a,(z-b)*.9),g=Math.atan2(z-b,x-a),ar=.72+.55*Math.abs(Math.sin(g*2.5+a))+.25*Math.abs(Math.sin(g*5.5+b));y=Math.max(y,h-Math.pow(d,.88)*p*ar)}
  let r=0,e=1,f=.32;for(let i=0;i<5;i++){r+=(1-Math.abs(2*ruido3(x*f+i*7,i*3+.5,z*f)-1)-.55)*e;e*=.5;f*=2.1}return y+r*.85};
function montes(s,tiempo){
  const nx=LIGERO?150:330,nz=LIGERO?60:130,P=[],C=[],I=[];
  for(let j=0;j<=nz;j++){const z=-17-Math.pow(j/nz,1.15)*37,w=10-z*.8;for(let i=0;i<=nx;i++){const x=(i/nx*2-1)*w;P.push(x,cumbre(x,z),z);C.push(0)}}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;if(Math.max(P[a*3+1],P[b*3+1],P[a*3+4],P[b*3+4])<-3)continue;I.push(a,a+1,b,a+1,b+1,b)}
  // la muralla sigue de cresta en cresta, con sus torres y sus almenaras apagadas
  const caja=(x,y,z,w,h,d,ry)=>{const g=new THREE.BoxGeometry(w,h,d).rotateY(ry).translate(x,y+h/2,z),p=g.attributes.position,b=P.length/3;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));C.push(1)}for(const i of g.index.array)I.push(b+i)};
  const camino=[[-2.6,-20.5],[-4.4,-21.6],[-6.2,-22.6],[-7.6,-23.4],[-9,-24.6],[-10.2,-26],[-11.6,-27.4],[-13.2,-28.8]];
  for(let i=0;i<camino.length-1;i++){const[a,b]=camino[i],[c,d]=camino[i+1],L=Math.hypot(c-a,d-b),n=Math.ceil(L/.3),ry=-Math.atan2(d-b,c-a);
    for(let k=0;k<n;k++){const u=(k+.5)/n,x=a+(c-a)*u,z=b+(d-b)*u,y=cumbre(x,z)-.35,h=.72-(i===1?.25*ruido3(k,1,2):0);caja(x,y,z,L/n+.05,h,.3,ry);if(k%2)caja(x,y+h,z,.15,.12,.3,ry)}
    if(i%2===1||i===6){const y=cumbre(c,d)-.3,e=i===6?1.25:1;caja(c,y,d,.72*e,1.55*e,.72*e,ry);for(const[p,q]of[[-1,-1],[1,-1],[-1,1],[1,1]])caja(c+p*.3*e,y+1.55*e,d+q*.3*e,.2,.2,.2,ry)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('obra',new THREE.Float32BufferAttribute(C,1));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:tiempo,sol:{value:ALBA}},vertexShader:'attribute float obra;varying float ob;varying vec3 w,nn;void main(){ob=obra;w=position;nn=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float t;uniform vec3 sol;varying float ob;varying vec3 w,nn;'+ORIENTE_G+`void main(){vec3 v=normalize(w-cameraPosition),N=normalize(nn);if(dot(N,v)>0.)N=-N;vec2 a=w.xy*1.3+w.z*vec2(.9,.4);vec3 M=normalize(N+(vec3(n(a*2.),n(a*2.+5.),n(a*2.+9.))-.5)*.55+(vec3(n(a*6.),n(a*6.+5.),n(a*6.+9.))-.5)*.35);
      float D=-w.z,c=max(0.,dot(normalize(vec3(v.x,0.,v.z)),normalize(vec3(sol.x,0.,sol.z)))),nv=smoothstep(.5,.66,M.y*.6+N.y*.22+w.y*.022+(n(a*1.1)-.5)*.42)*(1.-ob);
      vec3 k=mix(vec3(.075,.068,.09)*(.6+.8*n(a*vec2(1.,3.))),vec3(.3,.33,.5),nv);k=mix(k,vec3(.15,.125,.115)*(.7+.6*h(floor(w.xy*vec2(5.,9.)))),ob);
      float l=max(0.,dot(M,normalize(sol+vec3(.35,.28,0.))));vec3 o=k*(vec3(.5,.56,.78)*(.5+.5*M.y)+vec3(2.9,1.3,.5)*l);o+=vec3(1.3,.72,.34)*pow(1.-abs(dot(N,v)),3.)*pow(c,6.)*.25;
      vec3 ai=oriente(normalize(vec3(v.x,max(.02,v.y*.45),v.z)),sol,t);o=mix(o,ai*.92,smoothstep(14.,66.,D)*.8);
      float ni=smoothstep(1.7,-1.4,w.y-D*.028+(n(w.xz*.5+t*.12)+n(w.xy*1.4+t*.1)*.6-.8)*1.5);o=mix(o,mix(vec3(.2,.155,.27),vec3(.8,.38,.17),pow(c,5.)),ni);gl_FragColor=vec4(o,1.);}`}));m.frustumCulled=false;m.renderOrder=-1;s.add(m);
}

/* ---------- cantería ---------- */
// Sillar gastado: cubo de lado 1 con las aristas comidas
function sillar(k){
  const g=new THREE.BoxGeometry(1,1,1,9,7,7),P=g.attributes.position,q=V(0,0,0),s=k*13.7;
  for(let i=0;i<P.count;i++){q.fromBufferAttribute(P,i);const a=[q.x,q.y,q.z].map(Math.abs).sort((a,b)=>b-a),f=suav(.4,.5,a[1]),e=suav(.42,.5,a[2]),c=1-f*(.004+.1*Math.pow(ruido3(q.x*5+s,q.y*5,q.z*5),2))-e*.05-.05*(ruido3(q.x*2.6+s,q.y*2.6+3,q.z*2.6)-.3);P.setXYZ(i,q.x*c,q.y*c,q.z*c)}
  return suaviza(g)}
// Emblema de la guardia: una torre con el sol detrás, sobre lino viejo
function emblemaGuardia(w,h){
  return canvasTex(w,h,g=>{
    g.fillStyle='#cdb27a';g.fillRect(0,0,w,h);blotch(g,w,h,40,40,180,.35,['150,112,60','232,208,160','120,92,58']);for(let i=0;i<w;i+=3){g.fillStyle=`rgba(40,24,8,${rr(0,.14)})`;g.fillRect(i,0,1.4,h)}for(let i=0;i<h;i+=3){g.fillStyle=`rgba(40,24,8,${rr(0,.14)})`;g.fillRect(0,i,w,1.4)}
    g.fillStyle=g.strokeStyle='#1d2742';g.fillRect(0,0,w,h*.075);g.fillRect(0,h*.925,w,h*.075);g.fillRect(0,h*.1,w,h*.014);g.fillRect(0,h*.886,w,h*.014);
    g.save();w>h?g.translate(w*.4,h*.53):g.translate(w/2,h*.42);const e=Math.min(w,h)/500;g.scale(e,e);
    for(let i=0;i<13;i++){g.save();g.rotate((i/12-.5)*Math.PI*.98);g.beginPath();g.moveTo(-9,-104);g.lineTo(0,i%2?-150:-184);g.lineTo(9,-104);g.fill();g.restore()}
    g.lineWidth=13;g.beginPath();g.arc(0,0,88,Math.PI*1.02,Math.PI*1.98);g.stroke();
    g.beginPath();g.moveTo(-34,128);g.lineTo(-30,-18);g.lineTo(-44,-26);g.lineTo(-44,-62);g.lineTo(-24,-62);g.lineTo(-24,-46);g.lineTo(-10,-46);g.lineTo(-10,-62);g.lineTo(10,-62);g.lineTo(10,-46);g.lineTo(24,-46);g.lineTo(24,-62);g.lineTo(44,-62);g.lineTo(44,-26);g.lineTo(30,-18);g.lineTo(34,128);g.fill();
    g.fillRect(-120,122,240,14);g.fillRect(-92,146,184,9);g.fillStyle='#d9c08a';g.fillRect(-5,4,10,40);g.beginPath();g.moveTo(-14,122);g.lineTo(-14,88);g.arc(0,88,14,Math.PI,0);g.lineTo(14,122);g.fill();g.restore();
    blotch(g,w,h,130,3,24,.4,['60,40,20','40,26,14','90,70,44']);
  },true)}

/* ---------- águilas ---------- */
// Alas anchas de punta abierta como dedos, cola corta en abanico y cabeza dorada. z es el pico. Planean casi siempre; cada tanto, dos o tres aletazos
function aguilas(s,l){
  const M=0x2a1a10,O=0x3c2817,D=0x8a5c26,cu=[],br=[],ma=[];
  cu.push([loft([[-.3,.02,.02],[-.2,.06,.05],[-.05,.105,.095],[.12,.1,.095,0,.005],[.23,.066,.066,0,.018],[.3,.052,.054,0,.026],[.36,.046,.048,0,.03],[.41,.026,.03,0,.026],[.425,.004,.004,0,.022]],'z',{seg:14,rows:26}),M]);
  cu.push([loft([[.2,.074,.074,0,.016],[.3,.058,.06,0,.028],[.37,.049,.051,0,.032],[.41,.024,.026,0,.03]],'z',{seg:12,rows:12}),D]);
  cu.push([taper([V(0,.03,.4),V(0,.028,.45),V(0,-.002,.476)],.021,.004,{seg:8,rad:7}),0xc89a34]);
  for(const e of[3,2,1,0])for(const q of e?[-1,1]:[1])cu.push([pluma(.3,.085),e%2?O:M,coloca(q*e*.014,.004+(3-e)*.004,-.2,0,-q*e*.13)]);
  br.push([taper([V(0,0,.02),V(.2,.012,.07),V(.44,0,.05)],.045,.024,{seg:10,rad:8}),M]);
  for(let i=0;i<11;i++){const x=.02+i*.042;br.push([pluma(.35-.02*Math.sin(i),.075),i%2?O:M,coloca(x,-.008-i%2*.004,.03+i*.002,.02,-i*.012)]);br.push([pluma(.19,.07),D,coloca(x,.01,.045+i*.002,.015,-i*.012)])}
  ma.push([taper([V(0,0,0),V(.12,.004,.008),V(.24,0,-.03)],.026,.01,{seg:8,rad:7}),M]);
  for(let i=0;i<9;i++){const u=i/8;ma.push([pluma(.36+.13*Math.sin(u*2.7),.062-.018*u),i%2?O:0x1c120b,coloca(.01+u*.21,-.004-i%2*.003,-u*.02,-.02-.1*u,-.08-u*1.22)]);if(i<7)ma.push([pluma(.17,.06),O,coloca(.01+u*.2,.008,.006,.02,-.05-u*.95)])}
  const mat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.8,metalness:0,envMapIntensity:.7,side:THREE.DoubleSide}),G=[junta(cu),junta(br),junta(ma)];G.push(espejo(G[1]),espejo(G[2]));
  const A=l.map(c=>{const o=new THREE.Group(),me=g=>{const m=new THREE.Mesh(g,mat);m.frustumCulled=false;return m},c0=me(G[0]);o.add(c0);const w=[1,-1].map(q=>{const b=new THREE.Group(),h=new THREE.Group();b.position.set(q*.07,.045,.05);h.position.set(q*.43,0,.035);b.add(me(G[q>0?1:3]),h);h.add(me(G[q>0?2:4]));o.add(b);return[b,h,q]});o.scale.setScalar(c.s);o.rotation.order='YXZ';s.add(o);return{o,w,c}});
  return k=>{for(const{o,w,c}of A){const a=c.f+k*c.v,q=Math.sign(c.v),T=9+c.f%4,v=(k+c.f*5)%T,b=suav(0,.4,v)*(1-suav(1.7,2.3,v)),F=v*8.2,am=.5*b;
    o.position.set(c.x+Math.cos(a)*c.rx,c.y+.5*Math.sin(k*.23+c.f*3)+.04*c.s*b*Math.sin(F+2.4),c.z+Math.sin(a)*c.rz);o.rotation.set(-.04-.06*b,Math.atan2(-Math.sin(a)*c.rx*q,Math.cos(a)*c.rz*q),q*(.24+.1*Math.sin(a*2))+.04*Math.sin(k*1.3+c.f));
    for(const[B,H,e]of w){B.rotation.z=e*(.13+am*Math.sin(F));H.rotation.z=e*(.07+.03*Math.sin(k*2.1+c.f)+am*.8*Math.sin(F-1));H.rotation.y=e*.14}}}
}

// La misma piedra con musgo del bosque, sin nada de brillo: con el sol tan bajo relucía como mojada
const liquen=(q,h)=>({...suMusgo(q,h),k:'liquen',mate:true});

/* ---------- la guardia ---------- */
function atalaya(s,t,fl,tiempo){
  const rafa={value:0},M=UMBRIA3D,rayos=[],rayo=(...a)=>{haz(s,tiempo,...a);rayos.push([s.children[s.children.length-1].material.uniforms.op,a[5]])};
  const suelo=materia('losa',{rep:.42,tinte:0xf2dcbc,extra:suAlba(tiempo),fl}),muro=materia('muro',{rep:.5,tinte:0xd8c0a2,extra:liquen(.07,2.6),fl}),canto=materia('roca',{rep:.7,tinte:0xc6b094,extra:liquen(-.45,2.4),fl}),risco=materia('u_roca',{rep:.4,tinte:0xb4a694,extra:liquen(.2,1),fl}),laja=materia('losa',{rep:.7,tinte:0xe6d0b0,extra:liquen(-.8,3),fl}),roca=materia('u_piedras',{tinte:0xc0b2a0,extra:liquen(.16,2),fl}),
    madera=materia('corteza',{rep:.9,tinte:0x8a6a50,fl}),hierro=metal({tinte:0x6a5f58,rug:.6,oxido:.7},fl),bronce=metal({tinte:0xa07a40,rug:.42,oxido:.25},fl),neg=new THREE.MeshStandardMaterial({color:0x0a0806,roughness:1,vertexColors:true,side:THREE.DoubleSide});neg.userData={rep:1};
  for(const m of[suelo,laja,canto,muro,roca,risco]){ const o=m.onBeforeCompile;m.onBeforeCompile=(c,g)=>{o(c,g);c.fragmentShader=c.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularF90=0.;material.specularColor=vec3(0.);')} }
  { const g=new THREE.PlaneGeometry(44,19,LIGERO?120:220,LIGERO?64:120).rotateX(-Math.PI/2).translate(0,0,-4.8),P=g.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,ronda(P.getX(i),P.getZ(i)));g.computeVertexNormals();t.pon(g,suelo,0,0,0,0,0,0,{max:9}) }
  // cielo y sol
  const cl=new THREE.Mesh(new THREE.PlaneGeometry(190,70),new THREE.ShaderMaterial({uniforms:{t:tiempo,sol:{value:ALBA}},depthWrite:false,vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader:'varying vec3 w;uniform vec3 sol;uniform float t;'+ORIENTE_G+`void main(){vec3 d=normalize(w-cameraPosition),k=oriente(d,sol,t);vec2 q=d.xy/-d.z-sol.xy/-sol.z;float r=length(q),a=atan(q.y,q.x);
      k=mix(k,vec3(3.4,2.5,1.45),smoothstep(.0325,.0295,r));k+=vec3(1.,.55,.2)*(.02/(r+.045))*(.85+.3*n(vec2(a*5.,t*.12)));gl_FragColor=vec4(k,1.);}`}));cl.position.set(0,8,-58);cl.renderOrder=-3;s.add(cl);
  montes(s,tiempo);marDeNubes(s,tiempo);

  /* muralla: hiladas de sillares; en el centro se vino abajo y se ve el vacío */
  const S=[1,2,3,4,5,6].map(sillar),bl=(x,y,z,w,h,d,o={})=>t.pon(S[Math.abs(Math.round(x*7+y*13+z*5))%6],o.m||canto,x,y,z,o.rx||0,o.ry||0,o.rz||0,{s:[w,h,d],tono:o.tono||rr(.8,1.12),max:3,suelta:1});
  const HI=.33,filas=x=>{const a=Math.abs(x+.1),b=((x+30)%2.15)<1.25?2:0;let n=x>-1.75&&x<1.75?.3+a*.35:x>2.75&&x<4.2?1.1:2+b;return n-(ruido3(x*.9+5,2,1)>.62?1.4:0)};
  const sube=[[],[],[],[]];for(let f=0;f<4;f++)for(let x=-12+(f%2)*.31;x<12;){const w=rr(.5,.78),c=x+w/2;if((f<1||sube[f-1].some(k=>Math.abs(k-c)<.3))&&filas(c)>f+.4&&!(Math.abs(c-7.4)<3&&f>1)){sube[f].push(c);bl(c,f*HI+HI*.46+ronda(c,-3.72)-.05,-3.72+rr(-.03,.03),w*.985,HI*1.04,.56,{rz:rr(-.02,.02),ry:rr(-.03,.03)})}x+=w}
  for(let x=-12;x<12;x+=.4)if(filas(x)>.8)t.huella(x,-3.55,.42,.42);
  // lo que cayó
  for(const[x,z,e,g]of[[-1.55,-3.2,.5,.4],[-.75,-3.75,.42,1.2],[1.5,-3.3,.52,2.1],[.75,-3.9,.38,.3],[2.35,-2.85,.44,.9],[-2.2,-2.75,.36,2.5],[3.4,-3.15,.4,1.7],[-4.7,-2.95,.46,.6],[-6.3,-2.8,.4,2.2],[6.4,-2.9,.5,.2],[8.6,-2.75,.46,1.1],[-8.8,-3,.52,.9],[10.4,-2.9,.5,2],[-3.4,2.2,.42,.7],[4.4,2.35,.46,2.3],[-6.4,2.1,.5,.2],[7.2,2,.42,1.5]]){bl(x,ronda(x,z)+e*.24,z,e*1.35,e*.72,e*.8,{ry:g,rx:rr(-.25,.25),rz:rr(-.3,.3)});t.huella(x,z,e*.8,.62)}
  // losas levantadas por las raíces, lejos de la línea de pelea
  for(let i=0;i<(LIGERO?26:52);i++){const x=(i/(LIGERO?26:52)-.5)*23+rr(-.3,.3),z=i%3?rr(-3.1,-1.15):rr(1.2,2.6),e=rr(.42,.72);bl(x,ronda(x,z)+rr(-.035,.02),z,e*1.25,.13,e,{ry:rr(-.35,.35),rx:rr(-.07,.07),rz:rr(-.09,.09),tono:rr(.7,.95),m:laja});t.huella(x,z,e*.6,.3)}

  /* torre de vigía, a la izquierda */
  t.en(-6.7,-.9,-6.1,{},()=>{t.huella(0,0,2.3,.7);
    const H=5.1,mella=(p,a,v)=>{const q=ruido3(Math.cos(a)*2.2+4,p.y*.8,Math.sin(a)*2.2);p.x*=1+(q-.5)*.05;p.z*=1+(q-.5)*.05;if(v>.9)p.y-=(suav(-.2,1,Math.cos(a-.35))*1.7+(ruido3(a*3,2,1)-.4)*.45)*suav(.9,1,v)};
    t.pon(loft([[0,1.95,1.95],[.5,1.82,1.82],[.62,1.62,1.62],[H*.62,1.5,1.5],[H*.64,1.6,1.6],[H*.67,1.5,1.5],[H,1.46,1.46]],'y',{seg:LIGERO?32:56,rows:LIGERO?30:60,deform:mella}),muro);
    t.pon(loft([[H*.7,1.2,1.2],[H,1.18,1.18]],'y',{seg:30,rows:12,deform:mella}),muro,0,0,0,0,0,0,{tono:.45});
    for(let i=0;i<11;i++){const a=i/11*6.283+.2;if(Math.cos(a-.35)>.15)continue;t.en(Math.cos(a)*1.5,H-.05,Math.sin(a)*1.5,{ry:-a+Math.PI/2},()=>bl(0,.2,0,.52,.62,.38))}
    for(const[a,y]of[[1.15,2.1],[1.75,3.5],[.75,3.7]]){t.pon(new THREE.BoxGeometry(.13,.68,.2),neg,Math.cos(a)*1.5,y,Math.sin(a)*1.5,0,Math.PI/2-a);bl(Math.cos(a)*1.53,y+.42,Math.sin(a)*1.53,.42,.17,.2,{ry:Math.PI/2-a})}});
  /* la última puerta, a la derecha: arco, rastrillo a medio caer y un trozo de lienzo */
  t.en(7.3,-.75,-5.6,{ry:-.2},()=>{for(let x=-2.6;x<2.7;x+=.5)t.huella(x,.4,.7,.5);
    const l=ojiva(0,1.12,0,2.35,1.5);t.pon(extruye([[-2.7,0],l[0],...l.slice(1,-1),l[l.length-1],[2.7,0],[2.75,4.2],[2.2,4.5],[1.9,5.3],[1.2,5.25],[1.05,4.85],[.35,4.75],[.1,5.2],[-.6,5.3],[-.85,4.7],[-1.5,4.45],[-1.75,3.85],[-2.35,3.7],[-2.7,3.1]],1.15),muro,0,0,-.55);
    moldura(t,muro,l.map(([x,y])=>[x*1.09,y+Math.max(0,y-2.35)*.05]),.62,.095);moldura(t,muro,l.map(([x,y])=>[x*1.22,y+Math.max(0,y-2.35)*.12]),.6,.06);
    for(const q of[-1,1])for(let f=0;f<7;f++)bl(q*(1.62+(f%2)*.06),f*.36+.18,.6,.62-(f%2)*.12,.35,.24);
    for(let i=0;i<6;i++){const x=(i-2.5)*.37,y=1.72+(i===4?.35:0);t.pon(taper([V(x,3.7,0),V(x,y+.2,0),V(x,y,0)],.034,.004,{seg:8,rad:6}),hierro)}for(const y of[2.05,2.5,2.95,3.4])t.pon(taper([V(-1.05,y,.03),V(1.05,y,.03)],.026,.026,{seg:6,rad:6}),hierro)});
  t.en(12.1,-.8,-6.4,{ry:-.5},()=>pilar(t,muro,0,0,5,1.1,3.3));

  /* un espolón que asoma entre las nubes, con otra torre vencida y el arranque de un puente */
  t.en(3.9,-5,-13.5,{},()=>{t.pon(loft([[0,3.4,2.6],[2,2.5,2],[3.7,1.75,1.5],[4.6,1.35,1.2],[4.85,.9,.8]],'y',{seg:LIGERO?26:46,rows:LIGERO?24:44,deform:(p,a,v)=>{const k=.72+.62*ruido3(Math.cos(a)*1.6+2,p.y*.55,Math.sin(a)*1.6)+.18*ruido3(Math.cos(a)*5,p.y*1.9,Math.sin(a)*5);p.x*=k;p.z*=k}}),risco);
    t.pon(loft([[4.4,.86,.86],[6.1,.78,.78],[6.2,.88,.88],[6.4,.88,.88],[7.4,.8,.8]],'y',{seg:30,rows:34,deform:(p,a,v)=>{if(v>.8)p.y-=(suav(-.5,1,Math.cos(a+.9))*1.15+ruido3(a*3,1,4)*.35)*suav(.8,1,v)}}),muro);
    t.pon(extruye([[.7,4.1],[1.5,4.6],[2.3,5.05],[3.1,5.2],[3.2,5.55],[2.6,5.72],[.6,5.7]],.7,[],.02),muro,0,0,-.35)});

  /* almenara: tres gradas, trébede y cesto de hierro con leña que no deja de arder */
  const ax=-2.95,az0=-4.35,ay=ronda(ax,az0);for(const[r,y,h]of[[.86,.02,.5],[.66,.42,.3],[.5,.68,.26]])t.pon(loft([[0,r,r],[h*.86,r*.985,r*.985],[h,r*.93,r*.93]],'y',{seg:9,rows:8,deform:(p,a)=>{const k=1+.05*(ruido3(p.x*3,p.y*3,p.z*3)-.5);p.x*=k;p.z*=k}}),canto,ax,ay+y,az0,0,r*3);t.huella(ax,az0+.4,1.1,.6);
  t.en(ax,ay+.9,az0,{},()=>{for(let i=0;i<3;i++){const a=i*2.094+.5;t.pon(taper([V(Math.cos(a)*.4,0,Math.sin(a)*.4),V(Math.cos(a)*.13,.42,Math.sin(a)*.13),V(Math.cos(a)*.3,.72,Math.sin(a)*.3)],.032,.024,{seg:12,rad:7}),hierro)}
    for(const[y,r]of[[.55,.2],[.74,.33],[1,.4]])t.pon(new THREE.TorusGeometry(r,.022,7,34).rotateX(Math.PI/2),hierro,0,y,0);for(let i=0;i<12;i++){const a=i*.5236;t.pon(taper([V(Math.cos(a)*.1,.5,Math.sin(a)*.1),V(Math.cos(a)*.3,.7,Math.sin(a)*.3),V(Math.cos(a)*.42,1.14,Math.sin(a)*.42)],.018,.01,{seg:8,rad:5}),hierro)}
    for(let i=0;i<9;i++){const a=i*2.4,r=.26;t.pon(taper([V(Math.cos(a)*r,.62+i%3*.07,Math.sin(a)*r),V(-Math.cos(a+.4)*.16,1.08+i%4*.05,-Math.sin(a+.4)*.16)],.05,.035,{seg:7,rad:7,rough:.1}),madera)}});
  const fy=ay+1.86;t.luz(ax,fy+.25,az0+.2,[1,.5,.16],9,5.5);t.luz(ax,fy-.9,az0+.7,[1,.45,.14],3.4,3);t.luz(5,2,-4,[1,.78,.52],7,6);t.luz(-5.2,2.6,-3.6,[1,.76,.5],8,6);t.luz(9.4,2,-3.6,[1,.78,.55],6,6);t.luz(.8,.9,-2.6,[1,.75,.48],2.6,4);
  // leña junto a la hoguera
  for(let i=0;i<9;i++){const f=i<5?0:i<8?1:2;t.pon(taper([V(-.42,0,0),V(0,.01,0),V(.42,0,0)],.075,.07,{seg:7,rad:8,rough:.08}),madera,-4.35+[0,.02,-.03,.01,0,.02,-.02,.01,0][i],ronda(-4.3,-3)+.08+f*.13,-3.2+(i<5?i*.15:i<8?(i-5)*.15+.075:.15),0,rr(-.06,.06),0)}t.huella(-4.35,-2.9,.55,.6);

  /* campana de la guardia en su horca de madera */
  const bx=3.5,bz=-4.15,by=ronda(bx,bz)-.1;for(const q of[-1,1]){t.pon(taper([V(q*.62,0,0),V(q*.6,1.2,0),V(q*.58,2.25,0)],.075,.062,{seg:12,rad:8,rough:.06}),madera,bx,by,bz);t.pon(taper([V(q*.98,0,.1),V(q*.62,1,.02)],.05,.045,{seg:7,rad:7,rough:.06}),madera,bx,by,bz);t.pon(taper([V(q*.58,1.75,0),V(q*.22,2.16,0)],.04,.038,{seg:6,rad:6}),madera,bx,by,bz);t.huella(bx+q*.6,bz,.3,.5)}
  t.pon(taper([V(-.88,2.24,0),V(0,2.2,0),V(.9,2.25,0)],.082,.075,{seg:14,rad:8,rough:.06}),madera,bx,by,bz);
  const cam=new THREE.Group();{ const m=new THREE.MeshStandardMaterial({color:0x8a6632,roughness:.46,metalness:1,bumpMap:T.metalBump,bumpScale:.4,side:THREE.DoubleSide,envMapIntensity:1.1}),g=loft([[-.72,.315,.315],[-.7,.325,.325],[-.64,.29,.29],[-.52,.232,.232],[-.34,.195,.195],[-.2,.17,.17],[-.13,.12,.12],[-.1,.03,.03]],'y',{seg:36,rows:40});const M0=new THREE.Mesh(g,m);M0.castShadow=!LIGERO;cam.add(M0);
    for(const[y,r]of[[-.6,.283],[-.25,.184]]){const a=new THREE.Mesh(new THREE.TorusGeometry(r,.011,6,40).rotateX(Math.PI/2),m);a.position.y=y;cam.add(a)}const b=new THREE.Mesh(new THREE.TorusGeometry(.06,.02,7,18),m);b.position.y=-.05;cam.add(b);
    const c=cam.userData.b=new THREE.Group();const p=new THREE.Mesh(taper([V(0,-.12,0),V(0,-.62,0)],.013,.013,{seg:4,rad:6}),m),q=new THREE.Mesh(new THREE.SphereGeometry(.052,12,9),m);q.position.y=-.68;c.add(p,q);cam.add(c);cam.position.set(bx,by+2.14,bz);s.add(cam) }

  /* armas y escudos de los que esperaron con él */
  for(const[x,z,ry,rx,rz,e]of[[-1.95,-2.55,.4,.1,-.2,1.15],[4.7,-2.7,-.5,-.08,.18,1.2],[5.3,-3.05,.2,.05,-.12,1.1],[-7.3,-2.6,.7,.12,.16,1.2],[8.9,-3.1,-.3,.06,.2,1.15]]){espadaClavada(t,hierro,madera,x,ronda(x,z),z,ry,rx,rz,e);t.huella(x,z,.16,.45)}
  for(const[x,z,ry,rx,e]of[[4.85,-3.3,-.2,-.35,.78],[-5.4,-3.34,.3,-.32,.82],[-8,-3.3,-.15,-.36,.76]]){t.en(x,ronda(x,z)+.36*e,z,{ry,rx:1.57+rx,s:e},()=>escudo(t,hierro,neg));t.huella(x,z,.4*e,.55)}

  /* piedras y riscos de la ladera */
  const pz=(n,x,z,g,e,y=0)=>{t.huella(x,z,e*1.1,.5);t.pon(pieza3d(M[n]),roca,x,ronda(x,z)+y,z,0,g,0,{s:e,propio:1,uv:[1,1]})};
  for(const[n,x,z,g,e,y]of[['piedra4',-4.6,-5.1,.4,.6,-.2],['piedra1',-9.4,-4.9,2.2,.95,-.3],['piedra2',4.6,-5.3,1,.6,-.2],['piedra6',9.9,-4.6,2.6,.6,-.25],['piedra2',-1.1,-5,3.4,.55,-.1],['piedra4',1.9,-4.9,1.3,.5,-.1],['piedra1',11.4,-4.3,.2,.85,-.3],['piedra6',-11.6,-4.2,4.1,.7,-.3],['piedra1',.4,-5.6,.9,.6,-.1],['piedra6',-3.1,-6,2,.6,-.1]])pz(n,x,z,g,e,y);
  { const R=[0,1,2,3].map(()=>piedra(2));for(let i=0;i<(LIGERO?60:150);i++){const x=rr(-11.5,11.5),z=i%4?rr(-3.5,-.9):rr(.9,2.8),k=rr(.018,.07);t.pon(R[i%4],canto,x,ronda(x,z)+k*.15,z,rr(-.4,.4),rnd()*6,0,{s:[k*1.35,k*.75,k],suelta:1})} }

  /* pasto entre las losas, matas al pie de la muralla y flores de montaña */
  { const vP=hojas('u_pasto',tiempo,new THREE.Color(1.75,1.6,.72),9,rafa),L={},T2=LIGERO?'abdf':'abdcabdef',pon=(n,z0,z1,ks,e0,e1,umb)=>{n*=LIGERO?.32:1;for(let v=0,i=0;i<n&&v<n*12;v++){const x=rr(-11.5,11.5),z=rr(z0,z1),d=ruido3(x*.8+13,9,z*1.2)*.7+ruido3(x*2.5,2,z*2.8)*.3;if(d<umb)continue;const c=ks[i++%ks.length];(L[c]=L[c]||[]).push([x,z,rr(e0,e1)*(.6+1*(d-umb)),rnd()*6.3,rr(.6,1.1),ronda(x,z)-.018])}};
    pon(700,-3.45,-.8,T2,1,1.9,.47);pon(520,-3.5,-2.9,T2,1.6,2.7,.34);pon(900,-6.6,-4,'abdab',1.9,3.3,.32);pon(420,-.75,.75,'fdbf',.45,.8,.54);pon(620,.8,3,T2,.9,1.6,.45);for(const c in L)siembra(s,pieza3d(M['pasto_'+c]),vP,L[c]);
    const vA=hojas('u_acedera',tiempo,new THREE.Color(1.1,1.15,.5),6,rafa),A=[[],[],[]];for(let i=0;i<(LIGERO?8:22);i++){const x=rr(-10.5,10.5),z=i%4?rr(-3.3,-1.6):rr(1.1,2.2);for(let j=0;j<7;j++){const X=x+rr(-.3,.3),Z=z+rr(-.18,.18);A[j%3].push([X,Z,rr(1.7,3),rnd()*6.3,rr(.6,1.05),ronda(X,Z)-.012])}}['a','b','e'].forEach((c,i)=>siembra(s,pieza3d(M['acedera_'+c]),vA,A[i]));
    const vM=hojas('u_mata',tiempo,new THREE.Color(.62,.6,.3),1,rafa),B=[[-4.9,-4.5,.6],[-9.2,-3.9,.8],[4.3,-4.6,.62],[10.6,-3.9,.8],[-11,-4.6,.9],[-.2,-4.9,.45]].map(([x,z,e])=>[x,z,e,rnd()*6.3,rr(.6,.9),ronda(x,z)-.05]);siembra(s,pieza3d(M.mata_a),vM,B.filter((_,i)=>i%2));siembra(s,pieza3d(M.mata_c),vM,B.filter((_,i)=>!(i%2)));
    // flores: cinco pétalos y un botón, en corros
    const f=[],q=new THREE.CircleGeometry(.42,6).scale(1,.62,1).translate(.45,0,0).rotateX(-Math.PI/2);for(let i=0;i<5;i++)f.push([q,0xffffff,coloca(0,0,0,0,i*1.2566,.35)]);f.push([new THREE.SphereGeometry(.17,7,5),0xd89a20]);f.push([taper([V(0,0,0),V(.12,-2,.05),V(0,-4.2,0)],.045,.05,{seg:4,rad:4}),0x4a5a20]);
    const g=junta(f),F=[];for(const[x,z,n,c]of[[-3.6,-2.9,9,0],[-1.2,-3.1,8,1],[2.2,-3.2,9,0],[4.9,-3.2,8,2],[-6.1,-3.1,9,1],[7.6,-3,9,0],[-8.4,-2.6,7,2],[.3,-3.35,8,0],[-2.4,1.5,6,1],[3.2,1.6,6,0],[5.9,1.7,7,2],[-5.3,1.6,7,0],[10,-3.1,8,1]])for(let i=0;i<(LIGERO?Math.ceil(n*.6):n);i++){const X=x+rr(-.45,.45),Z=z+rr(-.22,.22);F.push([X,ronda(X,Z)+rr(.1,.19),Z,rr(.028,.044),[0xf6efe0,0xf0c860,0xb8a4e0][c]])}
    const m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}),F.length),d=new THREE.Object3D(),c=new THREE.Color();F.forEach(([x,y,z,e,k],i)=>{d.position.set(x,y,z);d.rotation.set(rr(-.1,.55),rnd()*6.3,rr(-.3,.3));d.scale.setScalar(e);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,c.set(k))});m.frustumCulled=false;s.add(m) }

  /* banderas que siguen en pie */
  const vuelan=[],eA=emblemaGuardia(1024,600),eB=emblemaGuardia(420,1024),tA=contraluz(new THREE.MeshStandardMaterial({map:eA,alphaMap:rasgada(512,320),alphaTest:.5,roughness:1,side:THREE.DoubleSide,bumpMap:T.cloth,bumpScale:.6}),.35),tB=contraluz(new THREE.MeshStandardMaterial({map:eB,alphaMap:T.torn,alphaTest:.5,roughness:1,side:THREE.DoubleSide}),.35),telas=[];
  const asta=(x,y,z,h,rz)=>t.en(x,y-.1,z,{rz},()=>{t.pon(taper([V(0,0,0),V(.02,h*.5,0),V(0,h,0)],.042,.028,{seg:12,rad:7,rough:.04}),madera);t.pon(loft([[0,.03,.03],[.06,.05,.05],[.1,.02,.02],[.17,.055,.018],[.36,.002,.002]],'y',{seg:8,rows:16}),bronce,0,h-.02,0)});
  for(const[x,y,z,h,w,a,rz,f]of[[-4.95,0,-3.95,3.55,1.95,1.12,.05,0],[1.95,0,-4.05,3.15,1.7,.98,-.07,2.1],[4.75,0,-4.7,4.1,2,1.15,.03,4.2],[-7.4,3.6,-6.2,2.2,2.1,1.2,-.05,1.3]]){asta(x,y+(y?0:ronda(x,z)),z,h,rz);if(!y)t.huella(x,z,.2,.5);const Y=y||ronda(x,z),b=mesh(bandera(w,a),tA,s,x-Math.sin(rz)*(h-.3),Y-.15+Math.cos(rz)*(h-.05),z);b.rotation.z=rz;b.castShadow=!LIGERO;b.frustumCulled=false;vuelan.push([b,f])}
  for(const[x,y,z,ry]of[[-6.28,3.05,-4.42,.25],[9.15,3.1,-4.36,-.2]]){t.pon(new THREE.CylinderGeometry(.028,.028,1.2,7),madera,x,y+.02,z+.03,0,ry,Math.PI/2);const b=mesh(cloth(.46,.42,1.75,.45,.1,8,12,6),tB,s,x,y,z);b.rotation.y=Math.PI+ry;b.scale.z=-1;b.castShadow=false;telas.push([b,x+z,.14])}

  /* luz que entra por las almenas, jirones de nube que saltan el muro */
  const c=[1,.68,.34];rayo([3.4,4.6,-9],[.6,0,-2.6],.5,1.7,c,.13);rayo([1.9,4.6,-9],[-2.1,0,-2.4],.4,1.5,c,.1);rayo([6.6,5.4,-9],[5.2,0,-3],.5,1.6,c,.13);rayo([-1.4,5.2,-9],[-5.4,0,-2.8],.4,1.4,c,.09);
  bruma(s,tiempo,-9.6,-.5,40,3.6,[.5,.36,.36],.2,-.2);bruma(s,tiempo,-6.6,-.35,34,2.4,[.56,.38,.32],.24,.24);bruma(s,tiempo,-4.5,.2,30,1.5,[.62,.42,.3],.24,-.42);bruma(s,tiempo,-2.7,.22,28,.8,[.62,.5,.42],.2,.5);bruma(s,tiempo,1.1,.5,24,1.1,[.6,.48,.4],.1,.6);
  /* primer plano: sillares del parapeto de este lado y pasto que asoma por el borde */
  let cerca;{ const L=[];for(const[x,n]of[[-7.6,8],[-5.4,7],[-3.2,6],[-1,3],[1.4,3],[3.4,6],[5.3,7],[7.5,8]])for(let i=0;i<(LIGERO?Math.ceil(n/2):n);i++)L.push([x+rr(-.9,.9),rr(-.3,.3),rr(2.6,4.2),rnd()*6.3,rr(.5,.8),-.05]);cerca=siembra(s,pieza3d(M.pasto_b),hojas('u_pasto',tiempo,new THREE.Color(.42,.36,.16),9,rafa),L) }

  // semillas y pétalos que se lleva el viento
  const NH=LIGERO?34:100,H=[];for(let i=0;i<NH;i++)H.push({x:rnd()*20,y:rnd()*4.4,z:i%5?rr(-6,-.6):rr(.5,2),v:rr(.1,.4),f:rnd()*6.3,e:rr(.014,.034),g:rr(1.4,3.4)});
  const hm=new THREE.InstancedMesh(new THREE.CircleGeometry(1,6).scale(1,.6,1),new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:1,emissive:0x5a3c1c,emissiveIntensity:.5}),NH),hd=new THREE.Object3D(),hc=new THREE.Color();H.forEach((h,i)=>hm.setColorAt(i,hc.set([0xf6e8c8,0xf0cc78,0xe8d8d0][i%3])));hm.frustumCulled=false;s.add(hm);
  const vuela=aguilas(s,[{x:-1.5,y:4.5,z:-16,rx:6,rz:3,v:.24,f:.4,s:1.6},{x:3,y:6.4,z:-24,rx:9,rz:4,v:-.19,f:2.2,s:1.8},{x:-3,y:3.9,z:-12.5,rx:12,rz:2,v:.15,f:4.4,s:1.2}].slice(0,LIGERO?2:3));
  let ka=null,viento=0,susto=0,ang=0;const contra=s.children.filter(o=>o.isDirectionalLight)[1],c0=contra.userData.i;
  const anima=k=>{
    const dt=ka===null?0:Math.min(.1,Math.max(0,k-ka));ka=k;susto=Math.max(susto*Math.exp(-dt*1.6),typeof esc==='object'&&esc?Math.min(1,(esc.ab||0)*170):0);
    const ra=Math.min(1.4,.16+Math.pow(Math.max(0,Math.sin(k*.41+.7*Math.sin(k*.13))),4)+susto*.7);rafa.value+=(ra-rafa.value)*Math.min(1,dt*3);viento+=dt*(.5+2.8*rafa.value);
    const so=.5+.5*Math.sin(k*.21+1)*Math.cos(k*.09);contra.userData.i=c0*(.78+.4*so);for(const[u,op]of rayos)u.value=op*(.3+1.3*so);
    for(const[m,f]of vuelan)ondea(m,k*(.8)+viento*.12,f);
    ang=.05*Math.sin(k*2.3)*(1+3*rafa.value);cam.rotation.set(.02*Math.sin(k*1.9),0,ang);cam.userData.b.rotation.z=-ang*.7+.05*Math.sin(k*2.3-1);
    H.forEach((h,i)=>{const q=(h.y+k*h.v)%4.4;hd.position.set((h.x+viento*(.7+h.v))%20-10,4.3-q+Math.sin(k*h.g+h.f)*.22+rafa.value*.3*Math.sin(k*2+h.f),h.z+Math.cos(k*h.g*.8+h.f)*.2);hd.rotation.set(k*h.g+h.f,h.f+k*h.g*.5,Math.cos(k*h.g+h.f));hd.scale.setScalar(h.e);hd.updateMatrix();hm.setMatrixAt(i,hd.matrix)});hm.instanceMatrix.needsUpdate=true;
    if(typeof esc==='object'&&esc&&esc.cam)cerca.position.z=Math.max(1.3,esc.cam.position.z-3.5);vuela(k)};
  return{fuegos:[[ax,fy,az0,1.25]],telas,llamas:[],piso:suelo,anima,sombras:!LIGERO,prof:(x,y,z)=>(.72+.28*suav(-.1,.9,y+(z>-3.2?1.5:0)))*(1-.35*suav(8,13,Math.abs(x)))}
}

LUGARES.alba={hojas:{n:30,col:[[1.1,.5,.14],[1.2,.66,.2],[.8,.3,.12]],viento:1.1,cae:.22},arma:(...a)=>atalaya(...a),seed:91,fog:0xc79a80,lejos:46,cielo:reflejosAlba,luz:[0xffe9d2,0xffb870,0x8fa8e0,0xffa050],pi:3,
  fz:[1.7,6.2,1.9],pos:[,[3.3,5.2,-10]],contra:1,mota:[240,.024,[1.9,1.25,.6],1,.25,1.5]};
