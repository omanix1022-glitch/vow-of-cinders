// La Gran Fragua: el hogar de Paula. La herrería de su padre, con la estrella sobre el fuego. Nadie la atiende desde hace siete inviernos y sigue trabajando.
// El horno respira con el fuelle, el caldero vuelca metal en el canal y el martinete golpea movido por la rueda de agua.

const FRAGUA={so:{value:0},ed:{value:9},vu:{value:0},ya:0}; // soplo del fuelle, segundos desde el último golpe del martinete y cuánto cae del caldero
const CALOR_G=RUIDO_G+`
  vec3 brasas(float k){k=clamp(k,0.,1.);return mix(mix(vec3(.012,.004,.002),vec3(.62,.075,.008),smoothstep(0.,.42,k)),mix(vec3(1.5,.36,.035),vec3(2.5,1.35,.42),smoothstep(.68,1.,k)),smoothstep(.36,.72,k));}
  float fb(vec2 p){return n(p)*.52+n(p*2.1+3.)*.27+n(p*4.3+7.)*.14+n(p*8.7)*.07;}`;
const ascua=(frag,u,o={})=>new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'varying vec2 u;varying vec3 w;uniform float t,so,ed,vu;'+CALOR_G+frag,side:THREE.DoubleSide,...o});
const SUMA={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending};

/* ---------- suelo: losas con hollín, limaduras que brillan y escoria todavía viva ---------- */
const suHollin=t=>({k:'hollin',mate:1,un:{t,uSo:FRAGUA.so},cab:'uniform float t,uSo;'+SUELO_G+LAVA_G+`
  float alto(vec2 p){return n(p*2.1)*.045+n(p*6.3)*.018+n(p*21.)*.006;}`,cu:SUELO_C+`
  float ju=smoothstep(.55,.95,roughnessFactor),cal=capas(p*.46+vec2(3.7,6.1)),ho=smoothstep(.47,.66,cal+ju*.16+smoothstep(-2.4,-5.,p.y)*.1+smoothstep(4.,9.,abs(p.x))*.08+(n(p*19.)-.5)*.09);
  float h0=alto(p);vec2 g=vec2(alto(p+vec2(e,0.))-h0,alto(p+vec2(0.,e))-h0)/e+(vec2(h(c+3.),h(c+7.))-.5)*.5*cerca;
  vec3 k=vec3(.05,.043,.04)*(.35+.8*n(p*2.4)+.35*n(p*15.)+.5*(gn-.5));vec3 lo=wn;wn=normalize(mix(lo,normalize(vec3(0.,1.,0.)-vec3(g.x,0.,g.y)),ho*.9));`+pone+`
  diffuseColor.rgb=mix(diffuseColor.rgb*(.7+.5*n(p*1.1+4.)),k*vColor,ho);roughnessFactor=mix(max(.5,roughnessFactor*.85),.95,ho);
  float li=step(.988,h(c+11.))*step(.72,fract(h(c+5.)*23.+dot(v,vec3(19.,23.,13.))))*cerca;totalEmissiveRadiance+=vec3(1.5,.75,.3)*li*(.4+.6*uSo)*(.5+.5*vColor);
  // escoria: goterones negros con el corazón rojo, más cuanto más cerca del canal
  vec2 q=p*3.1,ic=floor(q),fc=fract(q)-.5-(vec2(h(ic+2.),h(ic+6.))-.5)*.5;float r=.07+.15*h(ic+9.),d=length(fc*vec2(1.,1.25))+(n(p*17.)-.5)*.08,hay=step(.86-smoothstep(-1.2,-3.6,p.y)*.24,h(ic+1.))*step(p.y,.6),es=hay*smoothstep(r,r*.6,d);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.014,.013),es);float vi=es*smoothstep(.45,.75,n(p*26.)*.7+n(p*9.+t*.12)*.5)*(.45+.55*sin(t*(.7+h(ic))+h(ic+4.)*6.3));totalEmissiveRadiance+=vec3(1.5,.26,.025)*max(0.,vi)*smoothstep(1.,-3.,p.y);${lavaSuelo('smoothstep(-1.1,-3.1,p.y+(capas(p*vec2(.62,.4)+vec2(1.7,4.))-.5)*5.5)*step(p.y,-.2)','smoothstep(-.6,-3.2,p.y)*(.9+.35*uSo)')}`});
// Piedra ahumada: el hollín sube en lenguas y el salitre baja
const suHumo=()=>({k:'ahumado',un:{},cab:RUIDO_G,cu:`
  vec2 a=vec2(vMun.x+vMun.z*.8,vMun.y);float hu=n(vec2(a.x*.9,a.y*.35))*.5+n(vec2(a.x*3.1,a.y*.8+4.))*.3+n(a*9.)*.2,ho=smoothstep(.3,.75,hu+smoothstep(1.,5.5,vMun.y)*.35-.1);
  diffuseColor.rgb*=mix(1.05,.32,ho);roughnessFactor=mix(roughnessFactor,.97,ho);float bo=smoothstep(.35,1.,wn.y+(n(a*7.)-.5)*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.08,.074)*vColor,bo*.6);`});

/* ---------- chispas: cada una se calcula sola en la tarjeta ---------- */
// o: n, vida, vel [lado, arriba, frente], ed = uniforme de edad si es un estallido (si no, salen sin parar), fu = cuánta fuerza, gr = gravedad, tam
function chispas(s,tiempo,x,y,z,o){
  const N=Math.ceil(o.n*(LIGERO?.4:1)),A=new Float32Array(N*4);for(let i=0;i<N*4;i++)A[i]=rnd();
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('a',new THREE.InstancedBufferAttribute(A,4));g.instanceCount=N;
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({...SUMA,side:THREE.DoubleSide,uniforms:{t:tiempo,ed:o.ed||{value:0},fu:o.fu||{value:1},v:{value:V(...o.vel)},gr:{value:o.gr===undefined?6:o.gr},vi:{value:o.vida},ta:{value:o.tam||.008},an:{value:V(...(o.an||[.05,.02,.05]))}},
    vertexShader:`attribute vec4 a;uniform float t,ed,fu,gr,vi,ta;uniform vec3 v,an;varying vec2 u;varying float k;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){u=position.xy;float l=vi*(.45+.55*a.x);${o.ed?'float T=ed-a.w*.06;vec4 b=a;':'float q=t/l+a.y*7.;float T=fract(q)*l;float c=floor(q);vec4 b=vec4(h(vec2(c,a.x)),h(vec2(c,a.y+3.)),h(vec2(c,a.z+5.)),h(vec2(c,a.w+8.)));'}
        float r=b.y*6.283,f=sqrt(b.z);vec3 V0=vec3(cos(r)*f*v.x,v.y*(.35+.65*b.w),sin(r)*f*v.z)*fu,p=vec3(${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)})+(vec3(h(b.xy),h(b.yz),h(b.zx))-.5)*an*2.,w=V0-vec3(0.,gr*T,0.);
        p+=V0*T-vec3(0.,.5*gr*T*T,0.);p.x+=sin(t*3.+a.x*40.)*.05*T*step(gr,1.);if(p.y<.03){p.y=.03+(.03-p.y)*.22;w.y*=-.3;}
        k=(T<0.||T>l||fu<.02)?0.:(1.-T/l);vec3 d=normalize(w+1e-4),o=normalize(cross(d,p-cameraPosition));p+=d*u.y*(.02+length(w)*.022)+o*u.x*ta*(.5+.8*a.z);if(k<=0.)p=vec3(0.,-50.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:'varying vec2 u;varying float k;void main(){float e=(1.-u.x*u.x)*smoothstep(0.,.3,u.y)*smoothstep(1.02,.7,u.y);gl_FragColor=vec4(mix(vec3(1.4,.22,.02),vec3(3.2,1.9,.75),k*k)*e*smoothstep(0.,.35,k),1.);}'}));
  m.frustumCulled=false;m.renderOrder=4;s.add(m);return m}

/* ---------- lo que cuelga ---------- */
// Coraza de placas: peto con arista, espaldar, hombreras y faldar de launas
function coraza(m){
  const G=new THREE.Group(),pon=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.castShadow=!LIGERO;G.add(q)};
  pon(loft([[-.55,.215,.15],[-.48,.19,.135],[-.38,.215,.16],[-.2,.255,.18,0,.015],[-.08,.24,.15],[0,.15,.1],[.03,.1,.085],[.07,.105,.09]],'y',{seg:LIGERO?24:40,rows:LIGERO?18:32,deform:(p,a)=>{const f=Math.max(0,Math.sin(a));p.z+=Math.pow(f,14)*.03}}));
  for(let i=0;i<3;i++)pon(loft([[-.1,.232+i*.014,.165+i*.012],[-.02,.222+i*.013,.156+i*.01],[0,.2+i*.012,.14+i*.01]],'y',{seg:28,rows:6}),0,-.54-i*.075);
  for(const l of[-1,1])for(let i=0;i<3;i++)pon(new THREE.SphereGeometry([.15,.125,.11][i],20,10,0,6.29,0,1.5).scale(.9,.85,1),l*(.235+i*.045),-.1-i*.085,0,0,0,-l*(.5+i*.3));
  return G}
// Yelmo cerrado, con la rendija de los ojos y el pico
function yelmoFragua(m,neg){
  const G=new THREE.Group(),c=new THREE.Mesh(loft([[-.17,.1,.115],[-.1,.105,.12],[0,.118,.14],[.1,.105,.125],[.17,.06,.075],[.195,.004,.004]],'y',{seg:LIGERO?22:36,rows:LIGERO?16:28,deform:(p,a)=>{const f=Math.max(0,Math.sin(a));p.z+=Math.pow(f,6)*.05*suav(.12,-.03,p.y)*suav(-.2,-.06,p.y);if(Math.abs(p.x)<.012&&p.y>.02)p.y+=.02}}),m);c.castShadow=!LIGERO;G.add(c);
  for(const l of[-1,1]){const o=new THREE.Mesh(new THREE.BoxGeometry(.062,.013,.03),neg);o.position.set(l*.05,.035,.138);o.rotation.set(0,l*.42,l*.12);G.add(o)}return G}
// Estrella de forja: dos caras en punta con el borde martillado. La que colgaba sobre el fuego
function estrellaForja(r,g=.16){
  const P=[],I=[],N=10;for(let i=0;i<N;i++){const a=Math.PI/2+i*Math.PI/5,q=i%2?r*.42:r;P.push(Math.cos(a)*q,Math.sin(a)*q,0)}P.push(0,0,g*r,0,0,-g*r);for(let i=0;i<N;i++){const j=(i+1)%N;I.push(10,i,j,11,j,i)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setIndex(I);const n=G.toNonIndexed();n.computeVertexNormals();return n}
// Rueda dentada; el eje es z
const engranaje=(r,d,g)=>{const p=[];for(let i=0;i<d;i++)for(const[a,q]of[[0,.9],[.22,1],[.5,1],[.72,.9]]){const w=(i+a)/d*6.283;p.push([Math.cos(w)*r*q,Math.sin(w)*r*q])}const h=[];for(let k=0;k<5;k++){const l=[],c=k*1.2566;for(const[a,q]of[[.16,.3],[1.1,.3],[1.18,.72],[.08,.72]])l.push([Math.cos(c+a)*r*q,Math.sin(c+a)*r*q]);h.push(l.reverse())}return extruye(p,g,h,.012)};

/* ---------- la fragua ---------- */
function fragua(s,t,fl,tiempo){
  const lumbre=[1,.42,.1],agua=[.32,.6,.95],hu=suHumo(),U={t:tiempo,so:FRAGUA.so,ed:FRAGUA.ed,vu:FRAGUA.vu};
  const suelo=materia('losa',{rep:.34,tinte:0x9a8a80,extra:suHollin(tiempo),fl}),muro=materia('muro',{rep:.44,tinte:0xa8968a,extra:hu,fl}),canto=materia('roca',{rep:.7,tinte:0x9c8a80,extra:hu,fl}),ladrillo=materia('muro',{rep:.95,tinte:0xb08470,extra:hu,lado:THREE.DoubleSide,fl}),
    madera=materia('tablas',{rep:.6,tinte:0x6a5240,rug:.9,fl}),viga=materia('corteza',{rep:.7,tinte:0x6a5444,fl}),hierro=metal({tinte:0x6a6460,rug:.52,oxido:.56},fl),acero=metal({tinte:0xa09a94,rug:.4,oxido:.68},fl),carbon=materia('roca',{rep:2.2,tinte:0x1c1816,rug:.8,fl});
  const gm=(c,ro,ox)=>gasta(new THREE.MeshStandardMaterial({color:c,roughness:ro,metalness:1,bumpMap:T.metalBump,bumpScale:.3,side:THREE.DoubleSide,envMapIntensity:1.2}),{oxido:ox,es:2.4}),mA=gm(0x86807a,.5,.6),mH=gm(0x5c5650,.55,.52),mO=gm(0xa87c3c,.4,.66),mV=new THREE.MeshStandardMaterial({color:0x5a4636,roughness:.85,map:TX.corteza,normalMap:TX.corteza_n}),neg=new THREE.MeshBasicMaterial({color:0x050302}),mC=new THREE.MeshStandardMaterial({color:0x4a2c1c,roughness:.8,side:THREE.DoubleSide,bumpMap:T.cloth,bumpScale:.4});
  const telas=[],S=[1,2,3,4,5,6].map(sillar),bl=(x,y,z,w,h,d,o={})=>t.pon(S[Math.abs(Math.round(x*7+y*13+z*5))%6],o.m||canto,x,y,z,o.rx||0,o.ry||0,o.rz||0,{s:[w,h,d],tono:o.tono||rr(.75,1.1),max:3,suelta:1});
  const caja=(m,x,y,z,w,h,d,rx=0,ry=0,rz=0,o={})=>t.pon(new THREE.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz,o),din=(g,m,p,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const q=mesh(g,m,p,x,y,z,rx,ry,rz);q.castShadow=!LIGERO;q.receiveShadow=false;return q};
  t.pon(new THREE.PlaneGeometry(40,25,1,1).rotateX(-Math.PI/2),suelo,0,0,-8.4,0,0,0,{max:LIGERO?.6:.3});

  /* el horno: cara de sillares, boca de ladrillo con rejas en alto y la campana de la chimenea */
  const HZ=-6.35,bo=ojiva(0,1.95,.72,1.9,1.12,14),fuera=[[-3.35,0],[3.35,0],[3.2,2.2],[3.05,4.5],[2.2,5.6],[1.7,8],[-1.7,8],[-2.2,5.6],[-3.05,4.5],[-3.2,2.2]];
  t.pon(extruye(fuera,1,[bo.slice().reverse()]),muro,0,0,HZ-1);
  { const n=bo.length,K=8,P=[],I=[];for(let k=0;k<=K;k++)for(const[x,y]of bo){const u=k/K,e=1+.22*Math.sin(u*2.6);P.push(x*e,.72+(y-.72)*(1+.1*Math.sin(u*2.6)),HZ-.02-u*3.1)}for(let k=0;k<K;k++)for(let i=0;i<n-1;i++){const a=k*n+i,b=a+n;I.push(a,a+1,b,a+1,b+1,b)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();t.pon(g,ladrillo) }
  for(let i=1;i<bo.length-1;i++){const[x,y]=bo[i],a=Math.atan2(y-1.9,x);if(y<1.85)continue;bl(Math.cos(a)*2.28,1.9+(y-1.9)*1.16,HZ+.02,.4,.44,.34,{rz:a,tono:rr(.7,1)})} // dovelas
  for(const l of[-1,1])for(let y=.95;y<1.95;y+=.36)bl(l*2.26,y,HZ+.02,.5,.34,.36,{tono:rr(.7,1)});
  moldura(t,hierro,bo.map(([x,y])=>[x*.985,.72+(y-.72)*.99]),HZ+.22,.075,46);
  caja(canto,0,.62,HZ+.3,4.9,.24,1);caja(hierro,0,.76,HZ+.34,4.5,.06,.9);for(const l of[-1,1])t.pon(loft([[0,.55,.55],[.3,.55,.55],[.4,.46,.46],[4.3,.4,.4],[4.5,.55,.55],[4.75,.5,.5],[5.5,.3,.3]],'y',{seg:8,rows:26}),muro,l*3.1,0,HZ+.12);
  for(const[y,w]of[[4.62,3.15],[5.5,2.4],[6.4,2.1]]){caja(hierro,0,y,HZ+.05,w*2,.17,.16);for(let x=-w+.2;x<w;x+=.42)t.pon(new THREE.SphereGeometry(.04,7,5),hierro,x,y,HZ+.14)}
  // reja levantada: puntas que asoman arriba, como dientes
  for(let i=-4;i<=4;i++){const x=i*.4,y=1.9+Math.sqrt(Math.max(0,1.95*1.95-x*x))*.98;t.pon(loft([[-.62,.004,.004],[-.4,.05,.05],[-.34,.032,.032],[.35,.032,.032]],'y',{seg:7,rows:9}),hierro,x,y-.06-.1*(i%2?1:0),HZ-.32)}
  for(let i=0;i<(LIGERO?46:120);i++){const x=rr(-1.9,1.9),z=rr(HZ-2.8,HZ-.15),e=rr(.09,.2);t.pon(S[i%6],carbon,x,.74+rr(0,.14)+(HZ-z)*.1,z,rnd()*3,rnd()*3,0,{s:[e*1.3,e,e],max:9})}
  // el fuego: un lecho que late con el soplo y tres cortinas de llama, una detrás de otra
  mesh(new THREE.PlaneGeometry(4.6,2.9),ascua('void main(){vec2 q=vec2(w.x*3.,w.z*3.4);float c=fb(q+vec2(0.,t*.05)),g=abs(n(q*1.7+4.)-.5)*2.;float k=.34+.5*(1.-smoothstep(0.,.35,g))+.35*so*c+.25*sin(t*1.7+c*9.)*.4;gl_FragColor=vec4(brasas(k),1.);}',U),s,0,.86,HZ-1.55,-Math.PI/2+.1).castShadow=false;
  [[-2.95,1.12,0],[-2,1,3.7],[-1.05,.8,8.1]].forEach(([z,a,f],i)=>{const m=mesh(new THREE.PlaneGeometry(5,3.6),ascua(`void main(){vec2 p=vec2(w.x+${f.toFixed(1)}*3.,w.y-.75);float H=(1.35+1.5*so)*${a.toFixed(2)};p.x+=(n(vec2(p.x*1.1,p.y*.9-t*1.4))-.5)*.75*p.y;float x=abs(w.x)/2.15;
      float f=fb(vec2(p.x*1.25,p.y*.62-t*(1.7+.5*so)))*1.35+fb(vec2(p.x*3.1,p.y*1.5-t*3.1))*.4,k=f*1.08-p.y/H*.92-x*x*.42-.06;float a=smoothstep(.1,.5,k);gl_FragColor=vec4(brasas(k*1.15)*a*${i?'.8':'1.'}${i?'':'+vec3(.17,.035,.008)*(.35+fb(p*1.3+vec2(0.,-t)))*(.6+.5*so)*(1.-a)'},a*${i?'.55':'1.'});}`,U,i?{transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}:{}),s,0,2.45,HZ+z);m.castShadow=m.receiveShadow=false;m.renderOrder=1+i*.1});
  t.luz(0,1.9,HZ-1.3,lumbre,58,5.5);t.luz(0,2.1,HZ+1.25,lumbre,17,6.5);t.luz(0,4.6,HZ+1.4,lumbre,6,4);

  /* la estrella, con las cintas que ella le ataba */
  const est=group(s,0,6.05,HZ+.75),mE=new THREE.MeshStandardMaterial({color:0xe0a848,metalness:.9,roughness:.34,emissive:0xff7a28,emissiveIntensity:.55,flatShading:true}),EY=-3.14;din(estrellaForja(.5),mE,est,0,EY,0);din(new THREE.TorusGeometry(.6,.028,7,50),mO,est,0,EY,0);for(const x of[-.44,.44])for(let i=0;i<23;i++)din(new THREE.TorusGeometry(.05,.016,5,8).scale(1,1.5,1),mH,est,x*(1-i*.005),-.02-i*.115,0,0,i%2*1.57);
  const gE=glow(est,0xff8c3a,2.8,0,EY,-.1,.36);{const ct=contraluz(new THREE.MeshStandardMaterial({color:0xd8577e,map:T.cloth,roughness:.7,side:THREE.DoubleSide}),.6);[[-.45,-.4,.6,0],[.45,-.4,.7,2.1],[.33,-.5,.5,4]].forEach(([x,y,l,f])=>{const b=mesh(cloth(.045,.06,l,.4,.03,3,12,4),ct,est,x,EY+y,.04);b.castShadow=false;b.frustumCulled=false;telas.push([b,f,.34])})}

  /* canal de colada: baja del horno y corre hacia los lados por detrás de la pelea */
  const CZ=-4.35,metalF=`float K(vec2 q,float d,float bz,float en){q.y+=n(q*1.3)*.4;float c=n(q*2.1)*.5+n(q*4.7+2.)*.3+n(q*10.)*.2,g=abs(n(q*vec2(1.7,2.6)+c*.8+vec2(d*t*.03,0.))-.5)*2.;
      return 1.02-smoothstep(.12,.5,g)*smoothstep(.34,.56,c+(1.-en)*.2+bz*.14)*.72-bz*bz*.26-(1.-en)*.2+.06*so;}
    // el metal sale del horno y se reparte a los dos lados: las dos corrientes se funden en el centro
    void main(){float en=smoothstep(13.,2.,abs(w.x)),bz=abs(w.z-(${CZ.toFixed(2)}))/.4,l=smoothstep(.0,.3,${(CZ-.12).toFixed(2)}-w.z)*smoothstep(.5,.3,abs(w.x));
      float k=mix(K(vec2(w.x+t*.42,w.z*2.2),-1.,bz,en),K(vec2(w.x-t*.42,w.z*2.2+5.),1.,bz,en),smoothstep(-.7,.7,w.x));if(l>0.)k=mix(k,K(vec2(w.x*2.2+7.,w.z-t*.6),0.,abs(w.x)/.4,1.)+.1,l);
      gl_FragColor=vec4(brasas(k)*(.5+.1*so),1.);}`;
  { const g=new THREE.PlaneGeometry(26,.86,1,1).rotateX(-Math.PI/2+.27),m=ascua(metalF,U);mesh(g,m,s,0,.235,CZ).castShadow=false;mesh(new THREE.PlaneGeometry(.7,1.2).rotateX(-Math.PI/2),m,s,0,.4,CZ-.93,.16).castShadow=false }
  for(let x=-12.8;x<12.9;x+=.66)for(const l of[-1,1]){if(l<0&&Math.abs(x)<.5)continue;bl(x+rr(-.02,.02),l<0?.2:.03,CZ+l*.56,.64,l<0?rr(.44,.52):rr(.19,.25),.32,{ry:rr(-.03,.03),rz:rr(-.02,.02),tono:rr(.6,.95)})}
  for(const l of[-1,1])for(let z=CZ-.55;z>HZ+.7;z-=.5)bl(l*.5,.26,z,.3,.56,.5,{tono:.8});
  for(let x=-12;x<=12;x+=1.2)t.luz(x,.42,CZ+.05,lumbre,2.7*(1-Math.abs(x)*.035),2.7);
  for(const x of[-3.1,2.85]){for(let i=0;i<7;i++)caja(hierro,x-.42+i*.14,.3,CZ,.07,.05,1.3,.25);for(const l of[-1,1])caja(hierro,x,.3-l*.15,CZ+l*.6,1,.06,.08)} // pasarelas de reja

  /* el caldero: cuelga de su viga, se inclina y vuelca */
  const cx=-5.15,cy=3.15,cz=-4.95,cal=group(s,cx,cy,cz),M=group(cal);
  din(loft([[-.78,.02,.02],[-.76,.34,.34],[-.6,.46,.46],[-.1,.54,.54],[.2,.56,.56],[.26,.62,.62],[.33,.62,.62],[.34,.55,.55],[.2,.5,.5],[0,.48,.48]],'y',{seg:LIGERO?26:44,rows:LIGERO?26:44,deform:(p,a,v)=>{const k=Math.pow(Math.max(0,Math.cos(a)),18)*suav(.05,.33,p.y)*.2;p.x+=k;p.y-=k*.25}}),mH,M);for(const y of[-.5,-.12])din(new THREE.TorusGeometry(y<-.3?.5:.55,.035,6,44).rotateX(Math.PI/2),mH,M,0,y,0);
  const mL=ascua('void main(){vec2 q=u*4.;float c=fb(q+t*.12);gl_FragColor=vec4(brasas(.72+.35*smoothstep(.35,.6,c)),1.);}',U);const li=mesh(new THREE.CircleGeometry(.52,26).rotateX(-Math.PI/2),mL,M,0,.22,0);li.castShadow=false;
  for(const l of[-1,1]){din(new THREE.CylinderGeometry(.07,.07,.22,10),mH,cal,0,0,l*.62,Math.PI/2);din(taper([V(0,0,l*.68),V(0,.7,l*.62),V(0,1.2,l*.16),V(0,1.32,0)],.045,.04,{seg:18,rad:7}),mH,cal)}din(new THREE.TorusGeometry(.1,.03,7,16),mH,cal,0,1.42,0);
  for(let i=0;i<9;i++)din(new THREE.TorusGeometry(.07,.022,5,9).scale(1,1.5,1),mH,cal,0,1.56+i*.155,0,0,i%2*1.57);const gC=glow(cal,0xff7a28,2.6,.2,.4,.3,.4);
  // chorro: de labio a canal, con un principio y un fin que viajan
  const ch={a:{value:0},b:{value:0}},cxF=cx+1.02,chor=new THREE.Mesh(taper([V(cx+.6,cy-.02,cz+.02),V(cx+.84,cy-.2,cz+.1),V(cxF-.06,cy-1.1,CZ-.2),V(cxF,.2,CZ)],.085,.05,{seg:26,rad:8}),new THREE.ShaderMaterial({uniforms:{...U,a:ch.a,b:ch.b},transparent:true,vertexShader:'varying vec2 u;varying vec3 w;uniform float t;void main(){u=uv;vec3 p=position;p+=normal*.012*sin(uv.x*46.-t*30.);w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:'varying vec2 u;varying vec3 w;uniform float t,a,b;'+CALOR_G+'void main(){if(u.x>a||u.x<b)discard;float f=n(vec2(u.y*7.,u.x*9.-t*11.));gl_FragColor=vec4(brasas(.86+.3*f)*1.05,1.);}'}));chor.frustumCulled=false;s.add(chor);
  const gP=glow(s,0xff8a34,1.9,cxF,.3,CZ+.25,0);chispas(s,tiempo,cxF,.14,CZ+.04,{n:120,vida:.75,vel:[1.7,3.1,1.7],fu:FRAGUA.vu,gr:7.5});t.luz(cxF,.7,CZ+.2,lumbre,5,3.6);t.luz(cx,4,cz+.4,lumbre,6,3.4);
  caja(viga,cx,4.95,cz,.34,.36,4.4);caja(hierro,cx,4.75,cz,.5,.12,.4);

  /* el martinete: bastidor de vigas herradas, cilindro arriba, maza que sube despacio y cae de golpe */
  const mx=4.95,mz=-5.35;for(const l of[-1,1]){caja(viga,mx+l*.98,2.1,mz,.38,4.2,.5);for(const y of[.35,1.7,3])caja(hierro,mx+l*.98,y,mz,.45,.12,.57);caja(hierro,mx+l*.75,2.3,mz,.09,3.3,.22);t.huella(mx+l*.98,mz,.5,.6);t.pon(new THREE.BoxGeometry(.22,1.7,.22),viga,mx+l*1.42,.7,mz,0,0,l*.42)}
  caja(viga,mx,4.3,mz,2.7,.42,.62);caja(hierro,mx,4.06,mz,2.5,.1,.66);t.pon(loft([[0,.36,.36],[.1,.36,.36],[.14,.29,.29],[1,.29,.29],[1.05,.36,.36],[1.15,.34,.34],[1.25,.12,.12]],'y',{seg:22,rows:20}),hierro,mx,4.48,mz);
  bl(mx,.24,mz,1.5,.5,1.1,{tono:.8});t.pon(loft([[.45,.5,.38],[.6,.46,.34],[.7,.33,.26],[.88,.33,.26],[1,.46,.34],[1.12,.46,.34],[1.121,.01,.01]],'y',{seg:4,rows:18}).rotateY(Math.PI/4*0),acero,mx,0,mz);
  const maza=group(s,mx,2.6,mz);din(S[2],mA,maza,0,.42,0).scale.set(1.02,.74,.74);din(new THREE.BoxGeometry(1.16,.1,.8),mH,maza,0,.72,0);din(new THREE.BoxGeometry(.6,.16,.56),mA,maza,0,.02,0);din(new THREE.CylinderGeometry(.095,.095,2.3,14),mA,maza,0,1.85,0);din(estrellaForja(.2,.25),mO,maza,0,.42,.39);
  const mP=new THREE.MeshStandardMaterial({color:0x3a1a10,roughness:.7,emissive:0xff5a14,emissiveIntensity:1.3}),pieza=din(sillar(7),mP,s,mx,1.18,mz);pieza.scale.set(.64,.13,.26);const gM=glow(s,0xff8a34,2.4,mx,1.25,mz+.45,.4);t.luz(mx,1.6,mz+.7,lumbre,6.5,3.6);
  chispas(s,tiempo,mx,1.16,mz+.05,{n:340,vida:1.05,vel:[4.2,3.4,4],ed:FRAGUA.ed,gr:7,tam:.0095,an:[.3,.02,.14]});

  /* la rueda de agua, tras el arco de la derecha, y los engranajes que llevan su fuerza al martinete */
  const ru=group(s,9.15,2.1,-8.9,0,-.16),R=2.45;for(const z of[-.42,.42]){for(const k of[1,.86])din(new THREE.TorusGeometry(R*k,.07,6,56),mV,ru,0,0,z);for(let i=0;i<6;i++)din(new THREE.BoxGeometry(.13,R*1.95,.09),mV,ru,0,0,z,0,0,i*Math.PI/6)}
  for(let i=0;i<18;i++){const a=i*Math.PI/9;din(new THREE.BoxGeometry(.05,.5,.86),mV,ru,Math.cos(a)*R*.95,Math.sin(a)*R*.95,0,0,0,a-Math.PI/2+.5)}din(new THREE.CylinderGeometry(.2,.2,1.5,12),mH,ru,0,0,0,Math.PI/2);
  t.luz(9.6,3.4,-10.6,agua,34,8);t.luz(8.6,1.2,-7.4,agua,9,4.5);t.luz(11,4,-8.4,agua,16,6);
  { const a=mesh(new THREE.PlaneGeometry(2.1,6.4),aire('void main(){float x=abs(u.x-.5)*2.,f=n(vec2(u.x*11.,u.y*2.6+t*2.8))*.6+n(vec2(u.x*31.,u.y*7.+t*5.2))*.4;gl_FragColor=vec4(col*(smoothstep(.3,.85,f)+.18)*smoothstep(1.,.6,x)*op,1.);}',{t:tiempo,op:{value:.95},col:{value:V(.42,.72,1)}}),s,11.1,2.9,-9.3,0,-.3);a.castShadow=a.receiveShadow=false;a.renderOrder=2;const c=mesh(new THREE.PlaneGeometry(9,7.4),new THREE.MeshBasicMaterial({color:0x35607e,map:T.glow,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),s,10.4,3,-12);c.castShadow=c.receiveShadow=false }
  const ej=[],dien=(x,y,z,r,d,v,f=0)=>{const q=din(engranaje(r,d,.13),x<0?mO:mH,s,x,y,z);q.rotation.z=f;ej.push([q,v]);din(new THREE.CylinderGeometry(r*.16,r*.16,.3,10),mH,s,x,y,z+.07,Math.PI/2)};
  dien(6.95,3.9,-6.15,.78,20,.3);dien(5.93,4.62,-6.05,.46,12,-.5,.13);dien(7.85,4.75,-6.1,.52,13,-.46,.2);dien(-3.75,4.6,-6.0,.56,14,-.42);dien(-4.5,5.15,-5.95,.36,9,.65,.2);
  chispas(s,tiempo,6.35,4.33,-5.95,{n:16,vida:.8,vel:[.7,.5,.6],gr:6});

  /* el fuelle: dos tablas y un acordeón de cuero que se llena y se vacía */
  const FU={L:2.1,P:LIGERO?7:11,Q:LIGERO?14:22},fu=group(s,-2.75,.95,-5.3,0,.42),fg=new THREE.BufferGeometry(),fp=new Float32Array((FU.P+1)*(FU.Q+1)*3),orn=u=>{const a=u*Math.PI*2;return[-1.15-Math.cos(a)*1.0,Math.sin(a)*.56*(1-.55*suav(-1.05,-.1,-1.15-Math.cos(a)))]};
  { const I=[];for(let k=0;k<FU.P;k++)for(let i=0;i<FU.Q;i++){const a=k*(FU.Q+1)+i,b=a+FU.Q+1;I.push(a,b,a+1,b,b+1,a+1)}fg.setAttribute('position',new THREE.BufferAttribute(fp,3));fg.setIndex(I) }
  din(fg,mC,fu).frustumCulled=false;const tabla=()=>{const l=[];for(let i=0;i<24;i++){const[x,z]=orn(i/24);l.push([x*1.03,z*1.08])}return extruye(l,.07).rotateX(Math.PI/2)},t1=din(tabla(),mV,fu,0,.02),t2=din(tabla(),mV,fu,0,.07);din(taper([V(-.2,0,0),V(.25,.02,0),V(.75,.12,0)],.13,.05,{seg:8,rad:10}),mH,fu);
  const mango=din(taper([V(-1.9,.03,0),V(-2.6,.08,0)],.05,.04,{seg:4,rad:7}),mV,t2);mango.position.y=0;for(const[x,z]of[[-.5,.3],[-.5,-.3],[-1.9,.35],[-1.9,-.35]]){const p=fu.localToWorld(V(x,0,z));caja(viga,p.x,.45,p.z,.13,.95,.13)}
  const cu=group(s,-4.05,4.4,-5.2),hilo=din(new THREE.CylinderGeometry(.018,.018,1,6).translate(0,-.5,0),mV,cu);

  /* la nave: arcos a los lados y, detrás, otras fraguas que se pierden en el humo */
  for(const l of[-1,1]){for(const x of[7.3,11.3])pilar(t,muro,l*x,-6.7,3.3,.9);vano(t,muro,Math.min(l*3.5,l*7.3),Math.max(l*3.5,l*7.3),-6.7,3.3,1.25,8.5,.8);vano(t,muro,Math.min(l*7.3,l*11.3),Math.max(l*7.3,l*11.3),-6.7,3.3,1.25,8.5,.8);caja(muro,l*12.6,4,-6.7,2.2,8.5,.8)}
  for(const z of[-11,-15.5])for(const x of[-13,-8.6,-4.4,4.4])if(!(x>0&&z>-12))pilar(t,muro,x,z,3.6,.9);
  for(const z of[-11,-15.5])for(const[a,b]of[[-13,-8.6],[-8.6,-4.4]])vano(t,muro,a,b,z,3.6,1.2,8.5,.7);caja(muro,-2,4,-20.5,40,9,.5);caja(muro,13.4,4,-12,.6,9,16);
  const lejos=[],hornillo=(x,z,e,f)=>{t.en(x,0,z,{s:e},()=>{const q=ojiva(0,.9,.5,1.2,1.1);t.pon(extruye([[-1.6,0],[1.6,0],[1.4,2.8],[.7,4],[.7,6],[-.7,6],[-.7,4],[-1.4,2.8]],.5,[q.slice().reverse()]),muro);t.luz(0,1.4,1.2,lumbre,16/e,4.5*e)});
    const m=mesh(new THREE.PlaneGeometry(1.8*e,1.9*e),ascua(`void main(){float k=fb(vec2(u.x*2.4+${f.toFixed(1)},u.y*1.6-t*1.5))*1.3+.35-u.y*.75+.15*sin(t*1.3+${f.toFixed(1)});gl_FragColor=vec4(brasas(k)*.8,1.);}`,U),s,x,1.4*e,z+.1*e);m.castShadow=m.receiveShadow=false;lejos.push([glow(s,0xff6a20,4.2*e,x,1.6*e,z+1,.4),f])};
  hornillo(-6.5,-13.4,1,1.3);hornillo(-10.9,-13.8,1.05,4.1);hornillo(-6.4,-19.6,1.25,7.7);hornillo(-11.5,-19.6,1.2,2.6);hornillo(5.9,-17,1.2,5.2);
  // martinetes de fondo, siempre a destiempo
  const otros=[];for(const[x,z,f]of[[-8.6,-12.4,.3],[-4.6,-13.4,.62],[4.6,-13.6,.15]]){for(const l of[-1,1])caja(viga,x+l*.5,1.6,z,.2,3.2,.24);caja(viga,x,3.2,z,1.4,.24,.3);bl(x,.4,z,.7,.8,.6);const g=group(s,x,1.6,z);din(new THREE.BoxGeometry(.62,.5,.4),mH,g,0,.25,0);din(new THREE.CylinderGeometry(.05,.05,1.6,7),mH,g,0,1.2,0);otros.push([g,glow(s,0xff8a34,1.6,x,.95,z+.4,0),f])}

  /* techo: cerchas, poleas y cadenas */
  for(const z of[-1.6,-4.1])caja(viga,0,5.6,z,26,.34,.32);for(const x of[-9.2,-2.35,2.35,9.2])caja(viga,x,5.9,-3.3,.32,.3,7.4);for(const x of[-9.2,9.2])caja(viga,x,4.95,-2.8,.18,1.9,.18,0,0,x>0?-.75:.75);
  cadena(t,hierro,V(-9.2,5.4,-4.1),V(-5.3,5.2,-4.4),.55,1.7);cadena(t,hierro,V(1.7,5.4,-4.1),V(4.9,5.5,-4.7),.5,1.7);cadena(t,hierro,V(6.6,5.4,-4.1),V(9.6,5.4,-4.1),.7,1.7);cadena(t,hierro,V(-2.2,5.45,-4.1),V(-4.9,5.4,-4.3),.35,1.4);

  /* el taller: yunque, artesa de temple, armas por entregar y los mazos que no eran bastante grandes */
  const yunque=(x,z,ry,e)=>{t.en(x,0,z,{ry,s:e},()=>{t.pon(new THREE.CylinderGeometry(.27,.31,.46,16),viga,0,.23,0);t.pon(new THREE.TorusGeometry(.3,.025,5,22).rotateX(Math.PI/2),hierro,0,.34,0);t.en(0,.45,0,{},()=>{t.pon(loft([[0,.22,.14],[.05,.2,.13],[.11,.11,.08],[.18,.11,.08],[.22,.23,.11],[.33,.24,.11],[.332,.01,.01]],'y',{seg:20,rows:20}),acero);t.pon(new THREE.ConeGeometry(.08,.34,12),acero,.37,.27,0,0,0,-Math.PI/2)})});t.huella(x,z,.5*e,.7)};
  yunque(-7.35,-3.15,.3,1.12);yunque(7.55,-3.25,-.5,1.12);t.en(-7.4,.9,-3.1,{ry:.5},()=>t.pon(loft([[-.5,.02,.01],[-.42,.05,.012],[.3,.06,.014],[.34,.02,.02],[.6,.018,.018]],'x'==='z'?'z':'z',{seg:8,rows:14}),acero));
  t.en(-8.75,0,-3.6,{ry:.2},()=>{for(let i=0;i<12;i++){const a=i*.5236;t.pon(new THREE.BoxGeometry(.24,.78,.05),madera,Math.sin(a)*.44,.39,Math.cos(a)*.44,0,a,0,{suelta:1})}for(const y of[.16,.62])t.pon(new THREE.TorusGeometry(.475,.022,5,28).rotateX(Math.PI/2),hierro,0,y,0);for(let i=0;i<5;i++){const a=i*1.3;t.pon(new THREE.BoxGeometry(.05,1.35,.014),acero,Math.sin(a)*.2,.85,Math.cos(a)*.2,rr(-.22,.22),a,rr(-.25,.25));}});t.huella(-8.75,-3.6,.62,.75);
  const mazo=(x,z,ry,rz,e)=>{t.en(x,0,z,{ry,rz,s:e},()=>{t.pon(taper([V(0,.1,0),V(0,1.5,0)],.032,.038,{seg:6,rad:8}),madera);t.pon(S[4],acero,0,.17,0,0,0,0,{s:[.62,.34,.34],max:9});for(const l of[-1,1])t.pon(new THREE.BoxGeometry(.05,.38,.38),hierro,l*.24,.17,0)});t.huella(x,z,.35*e,.6)};
  mazo(2.75,HZ+1.15,.2,.2,.85);mazo(3.3,HZ+1.2,-.2,.16,1.05);mazo(-9.7,-4.0,.3,-.2,1.2);mazo(8.7,-3.7,-.4,.22,1.3);
  // escudos y espadas en la pared, y un armero a cada lado
  for(const[x,y,r]of[[-7.3,2.55,.44],[7.3,2.55,.44]])t.en(x,y,-6.0,{rx:-.08},()=>{t.pon(loft([[0,r,r],[.02,r*1.02,r*1.02],[.05,r*.9,r*.9],[.1,r*.3,r*.3],[.16,r*.16,r*.16],[.17,.01,.01]],'y',{seg:30,rows:16}).rotateX(Math.PI/2),acero);t.pon(estrellaForja(r*.5,.2),hierro,0,0,.1)});
  for(const x of[-10.2,10.1]){caja(madera,x,1.35,-5.3,1.9,.1,.12);caja(madera,x,.3,-5.3,1.9,.12,.4);for(let i=0;i<6;i++){t.en(x-.75+i*.3,.3,-5.2,{rx:-.08,rz:rr(-.04,.04)},()=>{t.pon(loft([[0,.004,.004],[.12,.035,.008],[1.15,.045,.011],[1.16,.02,.02],[1.2,.17,.024],[1.24,.02,.02],[1.45,.022,.022],[1.5,.035,.035],[1.54,.01,.01]],'y',{seg:8,rows:24}),acero)})}}
  // montones de carbón, lingotes y cascotes
  const monton=(x,z,r,n)=>{for(let i=0;i<n;i++){const a=rnd()*6.28,q=Math.sqrt(rnd()),e=rr(.07,.17);t.pon(S[i%6],carbon,x+Math.cos(a)*q*r,(1-q)*r*.5+e*.3,z+Math.sin(a)*q*r*.65,rnd()*3,rnd()*3,0,{s:[e*1.4,e,e*1.1],max:9})}t.huella(x,z,r,.8)};monton(-9.9,-2.7,.75,LIGERO?30:80);monton(9.9,-2.7,.8,LIGERO?30:80);monton(-4.35,-5.75,.55,LIGERO?18:44);
  t.en(6.75,0,-3.45,{ry:.25},()=>{for(let k=0;k<3;k++)for(let i=0;i<4-k;i++)t.pon(loft([[-.26,.055,.03],[.26,.055,.03]],'z',{seg:4,rows:2}),k===2?hierro:acero,(i-(3-k)/2)*.13,.04+k*.07,0)});t.huella(6.75,-3.45,.35,.6);
  { const R1=[0,1,2].map(()=>piedra(2));for(let i=0;i<(LIGERO?36:90);i++){const k=rr(.015,.05);t.pon(R1[i%3],canto,rr(-10,10),k*.3,rr(-3.7,-1.5),rr(-.4,.4),rnd()*6,0,{s:[k*1.35,k*.75,k],suelta:1})} }

  /* armaduras y cadenas que se mecen: unas al fondo, otras rozando la cámara */
  const cuelgan=[],cerca=group(s),eslabon=new THREE.TorusGeometry(.05,.0155,LIGERO?4:6,10).scale(1,1.5,1),colgar=(p,x,y,z,l,f,que,e=1,ry=0)=>{const g=group(p,x,y,z),n=Math.round(l/.115),q=new THREE.InstancedMesh(eslabon,mH,n),m4=new THREE.Matrix4();for(let i=0;i<n;i++)q.setMatrixAt(i,m4.makeRotationY(i%2*1.57).setPosition(0,-.06-i*.115,0));q.frustumCulled=false;q.castShadow=!LIGERO;g.add(q);let c=null;if(que){c=group(g,0,-l,0,0,ry);que.scale.setScalar(e);c.add(que)}cuelgan.push([g,c,f,Math.sqrt(9.8/(l+.4)),0,0]);return g};
  const gancho=()=>{const g=new THREE.Group();din(taper([V(0,.02,0),V(0,-.12,0),V(.09,-.22,0),V(.02,-.33,0),V(-.09,-.27,0),V(-.1,-.2,0)],.022,.008,{seg:20,rad:7}),mH,g);return g},arma=()=>{const g=new THREE.Group(),c=coraza(mA),y=yelmoFragua(mA,neg);c.position.y=-.52;y.position.set(0,-.24,.01);din(new THREE.CylinderGeometry(.018,.018,.62,6),mH,g,0,-.62,0,0,0,Math.PI/2);g.add(c,y);return g},celada=()=>{const g=new THREE.Group(),y=yelmoFragua(mA,neg);y.position.y=-.2;g.add(y);return g},tizona=()=>{const g=new THREE.Group();din(loft([[-1.32,.004,.003],[-1.18,.03,.007],[-.36,.042,.01],[-.35,.02,.02],[-.32,.17,.022],[-.29,.02,.02],[-.07,.021,.021],[-.03,.034,.034],[0,.01,.01]],'y',{seg:10,rows:26}),mA,g);return g};
  for(const[x,z,l,f,ry,e]of[[-6.45,-3.75,2.3,0,.35,1.12],[-8.2,-4.7,2.55,1.9,.1,1.12],[6.5,-3.75,2.3,3.2,-.4,1.12],[8.25,-4.6,2.6,4.7,-.1,1.12]].slice(0,LIGERO?3:4))colgar(s,x,5.45,z,l,f,arma(),e,ry);
  for(const[x,z,l,f]of[[-3.35,-4.0,2.1,1],[2.05,-4.1,1.5,2.7],[3.3,-4.1,2.3,4.1],[-1.5,-4.1,1.2,5.5],[-10.1,-3.9,2.7,.4]])colgar(s,x,5.45,z,l,f,gancho(),1.4);
  for(const[x,l,f,q,ry]of[[-1.5,2.45,.6,0],[-1.28,2.05,5.2,0],[1.52,2.3,2.4,0],[-3.3,2.15,3.3,1,.5],[3.35,2.15,1.4,1,-.5],[-2.75,1.2,5.9,2,.7],[2.85,1.25,3.7,2,-.7],[-4.7,2.4,4.4,0],[4.6,2.35,.2,0],[-6.2,2.1,2,1,.4],[6.2,1.2,5,2,-.4]])colgar(cerca,x,4.6,0,l,f,q===2?tizona():q?celada():gancho(),q?1.05:1.35,ry||0);

  /* aire: calor, humo y pavesas que suben del horno */
  bruma(s,tiempo,-9.8,1.6,34,4.6,[.32,.11,.04],.3,-.12);bruma(s,tiempo,-5.6,5.3,26,2.4,[.13,.085,.065],.6,.22);bruma(s,tiempo,-3.6,.35,26,1,[.36,.14,.05],.2,-.3);bruma(s,tiempo,1.3,.15,22,.6,[.22,.11,.07],.13,.35);
  chispas(s,tiempo,0,1.5,HZ-.2,{n:90,vida:3.2,vel:[.9,1.5,1.4],gr:.15,tam:.007,an:[1.6,.5,.3]});chispas(s,tiempo,0,.2,CZ,{n:LIGERO?40:80,vida:1.4,vel:[.35,1.5,.4],gr:1.4,tam:.006,an:[8,.02,.2]});
  { const v=mesh(new THREE.PlaneGeometry(1.3,2.6),aire('void main(){vec2 p=vec2(u.x*2.2,u.y*2.4-t*.5);float f=n(p*1.4)*.6+n(p*3.3)*.4,x=abs(u.x-.5)*2.;gl_FragColor=vec4(col,smoothstep(.35,.9,f)*smoothstep(1.,.2,x+.35*u.y)*smoothstep(0.,.12,u.y)*smoothstep(1.,.3,u.y)*op);}',{t:tiempo,op:{value:.5},col:{value:V(.3,.24,.21)}}),s,-8.75,2,-3.5);v.material.blending=THREE.NormalBlending;v.castShadow=v.receiveShadow=false;v.renderOrder=1 } // vapor de la artesa

  let ka=null,fase=.45,golpe=0,susto=0,rueda=0;const D=s.children.filter(o=>o.isDirectionalLight),d0=D.map(l=>l.userData.i),CI=4.2,suelta=CI*.72;
  const anima=k=>{
    const dt=ka===null?0:Math.min(.1,Math.max(0,k-ka));ka=k;const E=typeof esc==='object'&&esc;susto=Math.max(susto*Math.exp(-dt*1.5),E?Math.min(1,(E.ab||0)*170):0);
    // soplo: el fuelle se vacía rápido y se llena despacio
    const q=(k*.27)%1,ll=q<.3?1-suav(0,.3,q):suav(.3,1,q),so=Math.sin(Math.min(1,q/.42)*Math.PI);FRAGUA.so.value=so;fl.value*=.9+.24*so;D[1].userData.i=d0[1]*(.9+.3*so);
    const ang=.1+.46*ll;t2.rotation.z=-ang;t2.position.y=.07;for(let j=0;j<=FU.P;j++)for(let i=0;i<=FU.Q;i++){const[x,z]=orn(i/FU.Q),v=j/FU.P,e=1+(j%2?.0:.07)-.05,o=(j*(FU.Q+1)+i)*3;fp[o]=x*e;fp[o+1]=.03+Math.sin(ang)*-x*v;fp[o+2]=z*e}fg.attributes.position.needsUpdate=true;fg.computeVertexNormals();
    hilo.scale.y=Math.max(.2,3.35-Math.sin(ang)*2.4);
    // martinete: sube, espera, cae y rebota
    fase+=dt;if(fase>=CI)fase-=CI;const cae=fase-suelta,T=.26;let y;if(cae<0)y=suav(.55,suelta-.35,fase);else y=cae<T?1-(cae/T)**2:.05*Math.max(0,Math.sin((cae-T)*16))*Math.exp(-(cae-T)*9);
    maza.position.y=1.26+1.42*y;const dado=cae>=T;if(dado&&!golpe){FRAGUA.ed.value=0;susto=Math.max(susto,.55);for(const c of cuelgan)c[5]+=(Math.random()-.5)*.18;if(E&&E.act&&E.act.s===s&&typeof Sonido==='object'&&Sonido.martinete)Sonido.martinete()}golpe=dado;FRAGUA.ed.value+=dt;
    const z=Math.exp(-FRAGUA.ed.value*3.2);mP.emissiveIntensity=1.1+3*z;gM.material.opacity=.3+.6*z;gM.scale.setScalar(2.2+1.6*z);D[2].userData.i=d0[2]*(1+.35*z);
    rueda+=dt*.42;ru.rotation.z=-rueda;for(const[o,v]of ej)o.rotation.z+=dt*v;
    // caldero: ocho segundos entre volcada y volcada
    const c=(k*.105+.35)%1,inc=suav(.18,.34,c)*(1-suav(.72,.86,c));cal.rotation.z=.02*Math.sin(k*1.1);M.rotation.z=-1.02*inc;li.rotation.z=.98*inc;li.position.set(.16*inc,.22-.06*inc,0);ch.a.value=suav(.3,.35,c);ch.b.value=suav(.76,.81,c);const vu=c>.34&&c<.81?suav(.34,.37,c)*(1-suav(.78,.81,c)):0;FRAGUA.vu.value=vu;gP.material.opacity=vu*(.55+.08*Math.sin(k*23));gC.material.opacity=.3+.12*inc;
    est.rotation.z=.035*Math.sin(k*.9)+.05*susto*Math.sin(k*7);est.rotation.y=.22*Math.sin(k*.43);mE.emissiveIntensity=.4+.4*so;gE.material.opacity=.3+.2*so;
    // péndulos de verdad: el golpe los sacude y se calman solos
    for(const c of cuelgan){const P=c[4],w=c[3];c[5]+=(-w*w*(P-.02*Math.sin(k*.8+c[2]))-c[5]*.55)*dt;c[4]+=c[5]*dt;c[0].rotation.z=c[4]+.022*Math.sin(k*w*.96+c[2]);c[0].rotation.x=.018*Math.sin(k*w*.83+c[2]*2)+c[4]*.3;if(c[1])c[1].rotation.y=.35*Math.sin(k*.37+c[2]*1.7)+(c[6]===undefined?c[6]=c[1].rotation.y:c[6])}
    for(const[g,l,f]of otros){const u=(k/3.1+f)%1,y=u<.75?suav(.12,.7,u):Math.max(0,1-((u-.75)/.07)**2),d=(u-.82+1)%1;g.position.y=.82+1.1*y;l.material.opacity=.9*Math.exp(-d*9)}
    for(const[g,f]of lejos)g.material.opacity=.32+.1*Math.sin(k*1.3+f)+.05*Math.sin(k*9+f*3);
    if(E&&E.cam)cerca.position.z=Math.max(1.7,E.cam.position.z-3.3)};
  return{fuegos:[[-1.05,.8,HZ-.75,1.25],[.95,.8,HZ-.8,1.35],[0,.85,HZ-1.3,1.7]],telas,llamas:[V(0,-30,0)],piso:suelo,anima,sombras:!LIGERO,prof:(x,y,z)=>(z<-6.8?Math.max(.45,1-.05*(-6.8-z)):.7+.3*suav(0,1.2,y+(z>-3.6?1.4:0)))*(1-.3*suav(9,13,Math.abs(x)))}
}

LUGARES.fragua={arma:(...a)=>fragua(...a),seed:71,fog:0x1d100b,lejos:34,env:[0xff8f48,0xb8a8a0,0x6f98b8],luz:[0xffe4cc,0xff8440,0x8fb4dc,0xff8a40],pi:6,titila:1,fz:[2.3,3.8,2.5],mota:[190,.03,[2.5,.8,.2],1,1.1]};
