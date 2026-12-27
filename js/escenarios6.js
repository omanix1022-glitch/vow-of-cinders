// El Campanario: el hogar de Isolde. Lo alto de una torre rota de la catedral, de noche, con la tormenta encima.
// Cielo, nubes, lluvia y rayo salen de ruido; la piedra, el bronce y la ciudad quemada de abajo se construyen aquí.

const RELAMPAGO={luz:{value:0},x:{value:0},ya:0}; // cuánto alumbra el rayo ahora mismo y de qué lado del cielo cae
const TORMENTA_G=RUIDO_G+`
  vec3 tormenta(vec3 d,float t,float ra,float rx){
    float e=max(d.y,0.);vec2 p=d.xz/(e+.2)*vec2(1.15,.9)+vec2(t*.085,t*.03);p+=(vec2(n(p*.7+t*.02),n(p*.7+9.))-.5)*1.5;
    float f=n(p)*.5+n(p*2.1+vec2(t*.05,3.))*.27+n(p*4.4+7.)*.15+n(p*9.3)*.08,q=n(p+vec2(.22,-.3))*.5+n(p*2.1+vec2(t*.05+.3,2.6))*.27+.1,l=clamp((f-q)*2.2+.35,0.,1.),c=smoothstep(.3,.75,f);
    vec3 k=mix(vec3(.01,.015,.027),vec3(.085,.115,.165),l*.85+(1.-c)*.3);k=mix(k,vec3(.105,.15,.2),exp(-e*11.)*.7);k+=vec3(.17,.22,.29)*pow(1.-c,2.5)*smoothstep(.03,.15,e)*.8;
    float a=atan(d.x,-d.z)-rx,m=exp(-a*a*5.-e*2.5);k+=ra*(vec3(.42,.5,.72)*(.12+.5*l)*(.35+.65*m)+vec3(1.05,1.15,1.5)*m*(.2+.8*pow(1.-c*.8,2.)));return k;}`;
function reflejosTormenta(renderer){ // lo que ven los metales: cielo revuelto y una franja clara en el horizonte
  const s=new THREE.Scene(),p=new THREE.PMREMGenerator(renderer);
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 w;'+TORMENTA_G+'void main(){vec3 d=normalize(w),k=tormenta(d,0.,.12,.3)*2.1;k+=vec3(.55,.68,.9)*smoothstep(.35,1.,d.y)*.5+vec3(.75,.7,.68)*smoothstep(.2,.95,d.z)*smoothstep(-.1,.3,d.y)*.55+vec3(1.4,.62,.22)*smoothstep(.93,1.,dot(d,normalize(vec3(-.8,.25,-.5))))*1.4;k=mix(k,vec3(.05,.06,.075)*(.7+.5*n(d.xz*6.)),smoothstep(.02,-.05,d.y));gl_FragColor=vec4(k,1.);}'})));
  const t=conDueno(p.fromScene(s,.012));p.dispose();s.children.forEach(m=>{m.geometry.dispose();m.material.dispose()});return t;
}

/* ---------- piedra mojada ---------- */
// El agua corre por las paredes y se junta arriba de lo que mira al cielo
const suMojado=(t,q=.5)=>({k:'mojado',un:{t,uMo:{value:q}},cab:'uniform float t,uMo;'+RUIDO_G,cu:`
  vec2 a=vec2(vMun.x+vMun.z*.8,vMun.y);float ch=n(vec2(a.x*5.5,a.y*.5+3.))*.6+n(vec2(a.x*17.,a.y*.9))*.4,ba=smoothstep(.42,.72,ch*.8+uMo*.35+max(0.,wn.y)*.4+(n(a*1.3)-.5)*.5);
  float hi=smoothstep(.62,.9,n(vec2(a.x*26.,a.y*2.2+t*2.6))*.6+n(vec2(a.x*61.,a.y*5.+t*4.5))*.4)*ba*(1.-abs(wn.y));
  float mu=smoothstep(.55,.75,n(a*1.7+5.)*.6+n(a*6.)*.3+(1.-smoothstep(0.,2.2,vMun.y))*.18);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.045,.026)*(.6+.8*n(a*30.))*vColor,mu*.55);
  diffuseColor.rgb*=mix(1.,.55,ba);roughnessFactor=mix(roughnessFactor,.3+.3*roughnessFactor,ba);roughnessFactor=mix(roughnessFactor,.16,hi*.8);`});
// Losas encharcadas: las gotas abren anillos y el agua devuelve el cielo, el rayo y los faroles
const suLluvia=t=>({k:'lluvia',un:{t,uRa:RELAMPAGO.luz,uRx:RELAMPAGO.x},cab:'uniform float t,uRa,uRx;'+SUELO_G+TORMENTA_G.slice(RUIDO_G.length)+`
  vec2 gota(vec2 p,float s){vec2 c=floor(p),f=fract(p)-.5-(vec2(h(c+s),h(c+s+5.))-.5)*.5;float a=t*(.9+.5*h(c+s+2.))+h(c+s+8.)*9.,u=fract(a);f+=(vec2(h(c+floor(a)),h(c+floor(a)+3.))-.5)*.2;
    float d=length(f)+1e-4,r=u*.42;return f/d*sin((d-r)*70.)*smoothstep(.09,0.,abs(d-r))*(1.-u);}`,cu:SUELO_C+`
  float ju=smoothstep(.55,.95,roughnessFactor),an=texture2D(roughnessMap,vRoughnessMapUv,4.).g,cal=capas(p*.52+vec2(5.1,1.7));
  float ag=smoothstep(.57,.64,cal*.92+ju*.1+(an-.5)*.14+(n(p*8.)-.5)*.05-smoothstep(.75,.1,abs(p.y))*.02);
  vec2 g=(gota(p*2.6,1.)+gota(p*3.7+7.,20.)*.8+gota(p*5.3+3.,40.)*.6)*lejos+(vec2(n(p*4.+vec2(t*1.1,0.)),n(p*4.+vec2(5.,t*.9)))-.5)*.22;
  vec3 lo=wn;wn=normalize(mix(mix(lo,vec3(0.,1.,0.),.25),normalize(vec3(-g.x*.16,1.,-g.y*.22)),ag));`+pone+`
  float hu=.45+.4*n(p*1.7+2.);diffuseColor.rgb*=mix(1.,.5,hu);diffuseColor.rgb*=.8+.4*n(p*.9+8.);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.3+vec3(.004,.006,.009),ag);
  roughnessFactor=mix(mix(.42,.86,ju)-.12*hu,.3,ag);
  vec3 r=reflect(v,wn);r.y=abs(r.y);float fr=fres(v,wn);vec3 ci=tormenta(normalize(vec3(r.x,r.y*.8+.03,r.z)),t,uRa*.8,uRx)*1.25;
  vec2 q=pega(vMun,r,-5.6);float fa=0.;for(int i=0;i<4;i++){float x=i==0?-7.2:i==1?-3.9:i==2?3.6:7.4;fa+=exp(-abs(q.x-x)*3.4)*smoothstep(4.2,1.5,q.y)*smoothstep(.2,1.4,q.y);}ci+=vec3(1.5,.62,.2)*fa*.9;
  totalEmissiveRadiance+=ci*fr*(ag*1.5+(1.-ag)*(1.-ju)*.28*hu)*vColor;`});

/* ---------- cielo abajo: nubes que corren y la ciudad quemada ---------- */
// Bancos de nube oscura, uno detrás de otro, que el rayo enciende por dentro
function nubarrones(s,tiempo){
  const N=LIGERO?5:9,P=[],U=[],I=[];
  for(let i=0;i<N;i++){const u=1-i/(N-1),z=-8.5-Math.pow(u,1.4)*42,w=11-z*.95,b=i*4,y=3.6+u*4;P.push(-w,-12,z,w,-12,z,-w,y,z,w,y,z);for(let k=0;k<4;k++)U.push(u,i*5.13);I.push(b,b+1,b+2,b+1,b+3,b+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('capa',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:tiempo,ra:RELAMPAGO.luz,rx:RELAMPAGO.x},vertexShader:'attribute vec2 capa;varying vec2 c;varying vec3 w;void main(){c=capa;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float t,ra,rx;varying vec2 c;varying vec3 w;'+RUIDO_G+`
      float copo(vec2 p){return n(p)*.5+n(p*2.03+3.)*.26+n(p*4.1+vec2(9.,t*.12))*.14+n(p*8.3+vec2(t*.2,5.))*.07;}
      float dens(vec2 p,float to,float e){vec2 q=p/e;q+=(vec2(n(q*.8+c.y),n(q*.8+c.y+40.))-.5)*1.1;return (to-p.y)/e*.5+(copo(q*vec2(.7,1.2)+c.y)-.5)*2.3;}
      void main(){float e=mix(1.1,3.2,c.x);vec2 p=vec2(w.x+t*mix(1.5,1.1,c.x)+c.y*3.,w.y);
        float to=mix(-2.1,-.5,c.x)+(n(vec2(p.x/e*.3,c.y))-.45)*e*1.7,d=dens(p,to,e),a=smoothstep(.02,.55,d);if(a<.004)discard;
        float l=clamp((d-dens(p+vec2(.1,.28)*e,to,e))*1.4+.1,0.,1.),x=atan(w.x,-w.z)-rx,m=exp(-x*x*4.);
        vec3 k=mix(vec3(.014,.02,.032),vec3(.085,.115,.16),l);k=mix(k,vec3(.085,.12,.16),c.x*.5);k+=vec3(.2,.08,.03)*smoothstep(1.,3.,d)*(1.-c.x)*.35;
        k+=ra*vec3(.62,.72,1.)*(.1+.5*l+.4*c.x)*(.3+.9*m);gl_FragColor=vec4(k,a*mix(.72,.95,c.x));}`}));m.frustumCulled=false;m.renderOrder=-1;s.add(m);
}
// Tejados, torres y agujas de la ciudad, muy abajo. Quedan ventanas encendidas y algún rescoldo que no se apaga
function ciudad(s,tiempo){
  const P=[],C=[],I=[],mete=(g,k)=>{const p=g.attributes.position,b=P.length/3;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));C.push(k)}for(const i of g.index.array)I.push(b+i)};
  const caja=(x,y,z,w,h,d,k)=>mete(new THREE.BoxGeometry(w,h,d).translate(x,y+h/2,z),k),punta=(x,y,z,r,h,n,k)=>mete(new THREE.ConeGeometry(r,h,n,1,true).rotateY(Math.PI/n).translate(x,y+h/2,z),k);
  const techo=(x,y,z,w,h,d,k)=>{const g=new THREE.CylinderGeometry(.001,w*.72,h,4,1,true).rotateY(Math.PI/4).scale(1,1,d/w).translate(x,y+h/2,z);mete(g,k)};
  for(let i=0;i<(LIGERO?70:170);i++){const z=-17-Math.pow(rnd(),.8)*36,w=8-z*.75,x=rr(-w,w);if(Math.abs(x-1.5)<3.2&&z>-32)continue;const k=rnd(),b=-9.5+rr(-1,1),a=rr(1.6,3)*(1-z*.012),h=rr(3.4,5.6)-z*.05;caja(x,b,z,a,h,a*rr(.8,1.4),k);if(rnd()<.72)techo(x,b+h,z,a,rr(1,2),a,k)}
  for(const[x,z,a,h,p]of[[-10.5,-25,2.2,11.5,5.5],[-6.4,-34,1.9,13,6.5],[13.5,-31,2.4,14,5],[19,-38,2,16,7],[-19,-37,2.6,15,6],[4.8,-45,2.2,14,8],[-1.6,-50,1.8,12.5,6],[-27,-46,3,17,7],[27,-47,2.6,18,8]]){const k=rnd();caja(x,-9.5,z,a,h,a,k);if(k>.25)punta(x,-9.5+h,z,a*.68,p,8,k);for(const[q,w]of[[-1,-1],[1,-1],[-1,1],[1,1]]){caja(x+q*a*.46,-9.5+h-.6,z+w*a*.46,a*.16,1.3,a*.16,k);punta(x+q*a*.46,-8.8+h,z+w*a*.46,a*.13,.9,4,k)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('casa',new THREE.Float32BufferAttribute(C,1));g.setIndex(I);const G=g.toNonIndexed();G.computeVertexNormals();
  const m=new THREE.Mesh(G,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:tiempo,ra:RELAMPAGO.luz,rx:RELAMPAGO.x},vertexShader:'attribute float casa;varying float q;varying vec3 w,nn;void main(){q=casa;w=position;nn=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float t,ra,rx;varying float q;varying vec3 w,nn;'+TORMENTA_G+`void main(){vec3 v=normalize(w-cameraPosition),N=normalize(nn);if(dot(N,v)>0.)N=-N;float D=-w.z;vec2 a=vec2(w.x+w.z,w.y);
      vec3 k=vec3(.03,.036,.048)*(.6+.8*n(a*vec2(3.,5.)))*(.6+.7*max(0.,N.y));k+=vec3(.12,.15,.2)*max(0.,dot(N,normalize(vec3(rx*2.,1.,-.6))))*.4;k+=ra*vec3(.5,.6,.85)*pow(max(0.,dot(N,normalize(vec3(rx*3.,1.2,-1.)))),1.5)*.7;
      if(abs(N.y)<.1){vec2 c=vec2(abs(N.z)>.5?w.x:w.z,w.y)*vec2(1.7,1.15),i=floor(c),f=abs(fract(c)-.5);float on=step(.9,h(i+q*31.))*step(f.x,.17)*step(f.y,.28);k=mix(k,vec3(1.5,.62,.16)*(.7+.3*sin(t*2.+h(i)*40.)*n(vec2(t*3.,h(i)*9.))),on*.9);}
      k+=vec3(.9,.26,.05)*smoothstep(.72,.9,n(w.xz*.16+3.))*smoothstep(-3.5,-8.,w.y)*(.6+.4*n(vec2(t*1.4,w.x)));
      k=mix(k,tormenta(normalize(vec3(v.x,.02,v.z)),t,ra,rx)*.9,smoothstep(12.,60.,D)*.86);gl_FragColor=vec4(k,1.);}`}));m.frustumCulled=false;m.renderOrder=-2;s.add(m);
}

/* ---------- agua ---------- */
// Lluvia: agujas que caen inclinadas por el viento, de detrás de los arcos a delante de la cámara. Cada una se calcula sola en la tarjeta
function lluvia(s,tiempo,sesgo){
  const N=LIGERO?800:3000,A=new Float32Array(N*4),B=new Float32Array(N);for(let i=0;i<N;i++){const z=i%12?rr(-9,2.2):rr(2.4,4.3);A.set([rr(-1,1),rnd(),z,rr(.8,1.25)],i*4);B[i]=rnd()}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('a',new THREE.InstancedBufferAttribute(A,4));g.setAttribute('b',new THREE.InstancedBufferAttribute(B,1));g.instanceCount=N;
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{t:tiempo,se:sesgo,ra:RELAMPAGO.luz},
    vertexShader:`attribute vec4 a;attribute float b;uniform float t,se;varying vec2 u;varying float k;void main(){u=position.xy;float H=8.,v=11.*a.w,q=fract(a.y+t*v/H),y=6.4-q*H;vec3 d=normalize(vec3(-se*(.8+.4*b),1.,.05));float c=cameraPosition.z-a.z;
      vec3 p=vec3(cameraPosition.x+a.x*(2.+c*.62)+se*(6.4-y)*.9-se*2.5,y,a.z),o=normalize(cross(d,p-cameraPosition));p+=d*u.y*mix(.32,.62,b)+o*u.x*(.0022+.00042*c)*(a.z>2.3?1.5:1.);
      k=(a.z>2.3?.3:.55)*smoothstep(-.02,.25,y)*mix(.5,1.,b);if(y<0.&&a.z>-5.8)k=0.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:'uniform float ra;varying vec2 u;varying float k;void main(){float f=(1.-u.x*u.x)*smoothstep(0.,.25,u.y)*smoothstep(1.,.35,u.y);gl_FragColor=vec4(vec3(.42,.53,.68)*(.42+1.1*ra)*f*k,1.);}'}));m.frustumCulled=false;m.renderOrder=4;s.add(m);
  // salpicaduras: cada gota que da en la losa levanta una corona y desaparece; la siguiente cae en otro sitio
  const M=LIGERO?160:620,S=new Float32Array(M*2);for(let i=0;i<M*2;i++)S[i]=rnd()*50;const e=new THREE.InstancedBufferGeometry();e.setAttribute('position',g.attributes.position);e.setIndex([0,1,2,0,2,3]);e.setAttribute('a',new THREE.InstancedBufferAttribute(S,2));e.instanceCount=M;
  const c=new THREE.Mesh(e,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:tiempo,ra:RELAMPAGO.luz},
    vertexShader:'attribute vec2 a;uniform float t;varying vec2 u;varying float f;'+RUIDO_G+'void main(){u=position.xy;float q=t*(2.6+h(a))+a.x;f=fract(q);vec2 c=vec2(floor(q),a.y);vec3 p=vec3(cameraPosition.x+(h(c)-.5)*17.,.004,mix(-5.4,2.7,h(c+3.)));float e=.035+.04*h(c+8.);vec4 w=viewMatrix*vec4(p,1.);w.xy+=vec2(u.x,u.y*1.5)*e*(.45+.8*sqrt(f));gl_Position=projectionMatrix*w;}',
    fragmentShader:'uniform float ra;varying vec2 u;varying float f;void main(){float x=u.x,y=u.y,d=0.;for(int i=0;i<5;i++){float a=(float(i)-2.)*.36,v=1.3-abs(a)*.5,q=f*1.25;vec2 g=vec2(a*(.35+q*1.1),v*q*2.4-q*q*2.3+.06);d+=smoothstep(.085,.0,length((vec2(x,y)-g)*vec2(1.3,.8)));}d+=.5*smoothstep(.16,0.,abs(x))*smoothstep(.5*sin(min(1.,f*1.8)*3.14),0.,y)*step(.01,y);gl_FragColor=vec4(vec3(.46,.56,.7)*(.4+.9*ra)*d*(1.-f)*.8,1.);}'}));c.frustumCulled=false;c.renderOrder=3;s.add(c);
}
// Chorros que caen de cornisas y gárgolas: [x, y de arriba, y de abajo, z, ancho, empuje hacia fuera]
function chorros(s,tiempo,sesgo,L){
  for(const[x,y0,y1,z,w,em]of L){const g=new THREE.PlaneGeometry(1,1,1,14),P=g.attributes.position,U=g.attributes.uv;for(let i=0;i<P.count;i++){const v=1-U.getY(i);P.setXYZ(i,x+(U.getX(i)-.5)*w*(1+v*.9)+em*Math.sqrt(v)*.5,y0+(y1-y0)*v*v*.75+(y1-y0)*v*.25,z+.12*Math.sqrt(v))}
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:tiempo,se:sesgo,ra:RELAMPAGO.luz},vertexShader:'uniform float se;varying vec2 u;void main(){u=uv;vec3 p=position;p.x+=(1.-u.y)*(1.-u.y)*se*.7;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader:`uniform float t,ra;varying vec2 u;${RUIDO_G}void main(){float v=1.-u.y,c=v*v*.7+v*.3,x=abs(u.x-.5)*2.,f=n(vec2(u.x*5.+${(x*3.1+40).toFixed(1)},c*4.-t*4.6))*.55+n(vec2(u.x*13.,c*11.-t*8.))*.45;float a=smoothstep(.3+.32*v,.85,f)*smoothstep(1.,.45,x)*smoothstep(0.,.04,v)*smoothstep(1.,.86,v);gl_FragColor=vec4(vec3(.4,.5,.64)*(.55+1.1*ra)*a*.75,1.);}`}));m.frustumCulled=false;m.renderOrder=2;s.add(m)}
}

/* ---------- el rayo ---------- */
// Cada pocos segundos: un rayo quebrado con sus ramas y un resplandor que se apaga despacio, con un segundo aliento más débil
function rayos(s){
  const g=new THREE.BufferGeometry(),MAX=220,P=new Float32Array(MAX*18),A=new Float32Array(MAX*6);g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('b',new THREE.BufferAttribute(A,1));
  const op={value:0},m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{op},vertexShader:'attribute float b;varying float k;void main(){k=b;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'uniform float op;varying float k;void main(){float e=1.-abs(k);gl_FragColor=vec4(vec3(1.5,1.7,2.4)*smoothstep(0.,.8,e)*op,1.);}'}));m.frustumCulled=false;m.renderOrder=-2;m.visible=false;s.add(m);
  const br=glow(s,0x9fb8ff,26,0,4,-52,0);br.renderOrder=-2;
  let n=0;const seg=(x0,y0,x1,y1,w0,w1,z)=>{if(n>=MAX)return;const i=n*18;P.set([x0-w0,y0,z,x0+w0,y0,z,x1+w1,y1,z,x0-w0,y0,z,x1+w1,y1,z,x1-w1,y1,z],i);A.set([-1,1,1,-1,1,-1],n*6);n++};
  const rama=(x,y,dx,w,fin,z,h)=>{while(y>fin&&w>.012){const l=.35+Math.random()*.9,X=x+dx*l+(Math.random()-.5)*l*1.3,Y=y-l*(.7+.3*Math.random()),W=w*(h?.86:.985);seg(x,y,X,Y,w,W,z);if(!h&&Math.random()<.3)rama(X,Y,(Math.random()-.5)*2.6,w*.5,Y-5,z,1);x=X;y=Y;w=W}};
  return{cae(){const a=(Math.random()-.5)*.62,z=-50;n=0;RELAMPAGO.x.value=a;rama(Math.tan(a)*56,17,(Math.random()-.5)*.35,.085,-6,z,0);g.setDrawRange(0,n*6);g.attributes.position.needsUpdate=g.attributes.b.needsUpdate=true;br.position.set(Math.tan(a)*58,5,-52)},
    brilla(v,b){op.value=b;m.visible=b>.01;br.material.opacity=v*.5}};
}

/* ---------- bronce ---------- */
// Campana de boca r = 1: hombro, cordones y labio grueso. La cruz y las letras van en relieve
const CORTE=[[-1.86,.9,.9],[-1.88,.98,.98],[-1.84,1,1],[-1.7,.93,.93],[-1.5,.8,.8],[-1.2,.67,.67],[-.85,.59,.59],[-.5,.55,.55],[-.28,.5,.5],[-.16,.4,.4],[-.1,.22,.22],[-.08,.04,.04]];
function campanaGrande(mat,seg=56){
  const G=new THREE.Group(),pon=(g,y=0)=>{const m=new THREE.Mesh(g,mat);m.position.y=y;m.castShadow=!LIGERO;G.add(m);return m};
  pon(loft(CORTE,'y',{seg,rows:LIGERO?34:64,deform:(p,a,v)=>{const c=Math.pow(Math.max(0,Math.cos(a*8)),10)*suav(-1.02,-.95,p.y)*(1-suav(-.62,-.56,p.y))*.012;p.x*=1+c;p.z*=1+c}}));
  pon(loft([[-1.86,.9,.9],[-1.6,.74,.74],[-1.1,.58,.58],[-.4,.46,.46],[-.2,.1,.1]],'y',{seg:30,rows:12}));
  for(const[y,r,k]of[[-1.62,.885,.016],[-1.56,.84,.011],[-1.08,.645,.012],[-1.03,.636,.012],[-.52,.555,.013],[-.46,.549,.013]])pon(new THREE.TorusGeometry(r,k,6,seg).rotateX(Math.PI/2),y);
  for(let i=0;i<4;i++){const a=i*1.571+.785;pon(taper([V(Math.cos(a)*.12,-.1,Math.sin(a)*.12),V(Math.cos(a)*.2,.03,Math.sin(a)*.2),V(Math.cos(a)*.1,.16,Math.sin(a)*.1)],.035,.035,{seg:8,rad:6}))}
  // cruz de relieve al frente
  for(const[w,h,y]of[[.05,.3,-.78],[.19,.05,-.72]]){const b=pon(new THREE.BoxGeometry(w,h,.03),y);b.position.z=.578;b.rotation.x=-.08}
  const c=G.userData.b=new THREE.Group();c.position.y=-.2;c.add(new THREE.Mesh(taper([V(0,0,0),V(0,-1.45,0)],.035,.045,{seg:4,rad:7}),mat));const q=new THREE.Mesh(new THREE.SphereGeometry(.13,16,12).scale(1,1.2,1),mat);q.position.y=-1.5;c.add(q);const z=new THREE.Mesh(new THREE.CylinderGeometry(.05,.035,.22,8),mat);z.position.y=-1.7;c.add(z);G.add(c);return G;
}
// Luto por los doce: una campana bordada en hilo gastado sobre paño negro
function lutoIsolde(w,h){
  return canvasTex(w,h,g=>{
    g.fillStyle='#2a1420';g.fillRect(0,0,w,h);blotch(g,w,h,40,40,170,.4,['20,8,16','70,28,44','12,8,14']);for(let i=0;i<w;i+=3){g.fillStyle=`rgba(0,0,0,${rr(0,.2)})`;g.fillRect(i,0,1.4,h)}for(let i=0;i<h;i+=3){g.fillStyle=`rgba(0,0,0,${rr(0,.2)})`;g.fillRect(0,i,w,1.4)}
    g.fillStyle=g.strokeStyle='#806c4e';g.fillRect(w*.04,0,w*.018,h);
    g.save();g.translate(w/2,h*.36);const e=Math.min(w,h)/460;g.scale(e,e);
    g.beginPath();g.moveTo(-104,92);g.quadraticCurveTo(-70,62,-64,-6);g.quadraticCurveTo(-60,-84,0,-92);g.quadraticCurveTo(60,-84,64,-6);g.quadraticCurveTo(70,62,104,92);g.closePath();g.fill();g.fillRect(-9,-116,18,30);g.beginPath();g.arc(0,112,17,0,7);g.fill();
    g.fillStyle='#2a1420';g.fillRect(-7,-58,14,104);g.fillRect(-32,-30,64,13);g.fillRect(-90,70,180,6);
    g.fillStyle='#806c4e';for(let i=0;i<12;i++){const a=(i/11-.5)*Math.PI*1.25-Math.PI/2;g.save();g.translate(Math.cos(a)*168,Math.sin(a)*168);g.rotate(a+Math.PI/2);if(i===11)g.globalAlpha=.25;g.fillRect(-4,-26,8,50);g.fillRect(-13,-12,26,7);g.restore()}
    g.restore();blotch(g,w,h,200,3,30,.6,['20,8,14','60,40,40','8,6,10']);
  },true)}

/* ---------- el campanario ---------- */
// El borde de atrás se vino abajo: la losa termina en dientes y lo demás es aire
const borde=x=>-5.95+.35*(ruido3(x*.9+4,1,2)-.5)+(Math.abs(x+.2)<3?.5*suav(3,.6,Math.abs(x+.2)):0),terraza=(x,z)=>{const k=1-Math.exp(-Math.pow(z/.9,4));return k*(.05*ruido3(x*.7+2,3,z*.9)-.025)-suav(0,.25,borde(x)-z)*9};
function campanario(s,t,fl,tiempo){
  const sesgo={value:.2},frio=[.42,.56,.9],calor=[1,.52,.17],mo=suMojado(tiempo,.55);
  const suelo=materia('losa',{rep:.4,tinte:0xa8b2c2,extra:suLluvia(tiempo),fl}),muro=materia('muro',{rep:.5,tinte:0xa2acbc,extra:mo,fl}),canto=materia('roca',{rep:.7,tinte:0x98a2b2,extra:mo,fl}),lisa=materia('losa',{rep:.7,tinte:0x9aa4b6,extra:mo,fl}),pizarra=materia('losa',{rep:1.5,tinte:0x5a6678,extra:mo,fl}),
    madera=materia('corteza',{rep:.8,tinte:0x7a6656,extra:mo,fl}),hierro=metal({tinte:0x5c6068,rug:.5,oxido:.6},fl),bronce=metal({tinte:0x7a5c38,rug:.46,oxido:.14,color:[.045,.085,.07],hondo:[.025,.04,.034]},fl),neg=new THREE.MeshStandardMaterial({color:0x05060a,roughness:1,vertexColors:true,side:THREE.DoubleSide});neg.userData={rep:1};
  { const o=suelo.onBeforeCompile;suelo.onBeforeCompile=(c,g)=>{o(c,g);c.fragmentShader=c.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularF90*=.1;material.specularColor*=.12;')} } // el contraluz no debe quemar la losa mojada
  const estatua=n=>materia(n,{tinte:0xaab4c4,extra:mo,fl}),llamas=[],telas=[];
  { const g=new THREE.PlaneGeometry(44,10,LIGERO?130:260,LIGERO?40:80).rotateX(-Math.PI/2).translate(0,0,-2),P=g.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,terraza(P.getX(i),P.getZ(i)));g.computeVertexNormals();t.pon(g,suelo,0,0,0,0,0,0,{max:9}) }
  const cl=new THREE.Mesh(new THREE.PlaneGeometry(190,70),new THREE.ShaderMaterial({uniforms:{t:tiempo,ra:RELAMPAGO.luz,rx:RELAMPAGO.x},depthWrite:false,vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader:'varying vec3 w;uniform float t,ra,rx;'+TORMENTA_G+'void main(){gl_FragColor=vec4(tormenta(normalize(w-cameraPosition),t,ra,rx),1.);}'}));cl.position.set(0,8,-58);cl.renderOrder=-3;s.add(cl);
  ciudad(s,tiempo);nubarrones(s,tiempo);const rayo=rayos(s);

  const S=[1,2,3,4,5,6].map(sillar),bl=(x,y,z,w,h,d,o={})=>t.pon(S[Math.abs(Math.round(x*7+y*13+z*5))%6],o.m||canto,x,y,z,o.rx||0,o.ry||0,o.rz||0,{s:[w,h,d],tono:o.tono||rr(.75,1.1),max:3,suelta:1});
  /* canto del piso roto: hiladas que asoman hacia el vacío */
  for(let x=-9;x<9;x+=.62){const w=rr(.5,.72),z=borde(x);bl(x,-.17,z+.12,w,.34,.7,{ry:rr(-.1,.1),tono:.8});if(ruido3(x,2,1)>.35)bl(x+.2,-.5,z+.2+rr(-.1,.1),w,.3,.6,{ry:rr(-.15,.15),tono:.6})}

  /* arquería: cuatro pilares; los arcos del centro cayeron y quedan los arranques */
  const pi=[[-7.7,-5.35,3,.72],[-4,-5.35,3,.72],[3.85,-5.35,3,.72],[7.6,-5.35,3,.72]];for(const[x,z,h,e]of pi)pilar(t,muro,x,z,h,e);
  const arco=(x0,x1,alto,ys=3.05)=>{const cx=(x0+x1)/2,a=(x1-x0)/2-.42,l=ojiva(cx,a,ys,ys,1.35);t.pon(extruye([[x0,ys],...l,[x1,ys],...alto],.8),muro,0,0,-5.75);for(const[r,d]of[[.085,.04],[.06,.2]])moldura(t,muro,l.map(([x,y])=>[cx+(x-cx)*(1+d/a),ys+(y-ys)*(1+d/a)]),-4.93,r)};
  arco(-7.7,-4,[[-3.6,3.3],[-3.15,3.75],[-3.25,4.2],[-2.75,4.7],[-3.1,5.3],[-3.9,5.6],[-5,6.4],[-7.7,6.4]]);arco(3.85,7.6,[[7.6,6.4],[6.6,6.4],[5.9,5.7],[5.1,5.75],[4.4,5.1],[3.5,4.9],[3.2,4.3],[3.45,3.7]]);arco(-11.4,-7.7,[[-7.7,6.4],[-11.4,6.4]]);arco(7.6,11.3,[[11.3,6.4],[7.6,6.4]]);
  // antepecho calado entre los pilares, vencido hacia el centro
  const trebol=(cx,cy,r)=>{const l=[];for(let i=0;i<24;i++){const a=i/24*6.283,q=r*(.72+.28*Math.abs(Math.cos(a*2)));l.push([cx+Math.cos(a)*q,cy+Math.sin(a)*q])}return l.reverse()};
  const pretil=(x0,x1,z)=>{const n=Math.round((x1-x0)/.62),w=(x1-x0)/n;t.pon(extruye([[x0,0],[x1,0],[x1,.86],[x0,.86]],.2,Array.from({length:n},(_,i)=>trebol(x0+w*(i+.5),.45,.21))),muro,0,0,z);t.pon(new THREE.BoxGeometry(x1-x0,.1,.34),lisa,(x0+x1)/2,.9,z+.1);t.pon(new THREE.BoxGeometry(x1-x0,.13,.36),lisa,(x0+x1)/2,.065,z+.1);for(let x=x0;x<x1;x+=.5)t.huella(x,z+.35,.4,.5)};
  pretil(-7.2,-4.5,-5.5);pretil(4.35,7.1,-5.5);pretil(-10.9,-8.2,-5.5);pretil(8.1,10.8,-5.5);pretil(-3.5,-2.5,-5.5);pretil(3,3.4,-5.5);
  for(const[x,y,z,e,g,r]of[[-2.15,.16,-5.1,.55,.4,.2],[-1.5,.12,-5.25,.42,1.3,-.1],[2.5,.16,-5.05,.56,2.1,.25],[1.85,.1,-5.2,.4,.6,-.3],[2.9,.13,-4.4,.44,.9,.15],[-2.75,.12,-4.55,.4,2.6,.2],[-6.6,.14,-3.5,.5,.3,-.15],[7.9,.13,-3.3,.46,1.8,.2],[6.2,.12,-4.4,.42,.8,.3],[-9.2,.15,-3.4,.52,2.4,.1],[9.7,.15,-3.7,.52,.2,.2]]){bl(x,y+terraza(x,z),z,e*1.35,e*.72,e*.85,{ry:g,rz:r,rx:-r*.6});t.huella(x,z,e*.8,.6)}
  { const R=[0,1,2,3].map(()=>piedra(2));for(let i=0;i<(LIGERO?50:120);i++){const x=rr(-10,10),z=rr(-5.1,-1.2),k=rr(.018,.065);t.pon(R[i%4],canto,x,k*.3,z,rr(-.4,.4),rnd()*6,0,{s:[k*1.35,k*.75,k],suelta:1})} }
  // losas levantadas
  for(let i=0;i<(LIGERO?10:20);i++){const x=(i/20-.5)*19+rr(-.4,.4),z=rr(-4.6,-1.7),e=rr(.45,.7);bl(x,rr(-.035,0),z,e*1.2,.12,e,{ry:rr(-.4,.4),rx:rr(-.07,.07),rz:rr(-.08,.08),tono:rr(.6,.85),m:lisa});t.huella(x,z,e*.55,.35)}

  /* la nave de la catedral, abajo: su tejado se aleja de la torre con la crestería y la aguja rota */
  t.en(1.4,0,0,{},()=>{
    for(const q of[-1,1]){const g=new THREE.PlaneGeometry(6.6,24,LIGERO?22:44,LIGERO?40:90),P=g.attributes.position;for(let i=0;i<P.count;i++){const u=(P.getX(i)+3.3)/6.6,z=-7.6-(P.getY(i)+12);P.setXYZ(i,q*u*4.2,-.35-u*5.6-.12*suav(.5,.8,ruido3(u*9,z*.8,q+2)),z)}if(q>0)g.index.array.reverse();g.computeVertexNormals();t.pon(g,pizarra)}
    for(let z=-7.8;z>-31;z-=.62){t.pon(loft([[0,.05,.05],[.12,.04,.04],[.18,.1,.05],[.26,.04,.03],[.36,.003,.003]],'y',{seg:7,rows:9}),hierro,0,-.4,z);t.pon(new THREE.BoxGeometry(.13,.1,.64),hierro,0,-.38,z)}
    for(const z of[-10.5,-15,-20,-25.5])for(const q of[-1,1]){t.en(q*2.1,-3.2,z,{},()=>{t.pon(new THREE.BoxGeometry(.7,1.5,1.2),muro,0,.3,0);t.pon(loft([[1,.55,.75],[2,.02,.02]],'y',{seg:4,rows:3}),pizarra)})}
    t.en(0,-.6,-21.5,{rz:.07},()=>{t.pon(loft([[0,1.25,1.25],[1.7,1.15,1.15],[1.8,1.35,1.35],[2,1.3,1.3],[2.1,1,1],[6.4,.34,.34]],'y',{seg:8,rows:30,deform:(p,a,v)=>{if(v>.9)p.y-=(ruido3(a*2,1,3))*1.6*suav(.9,1,v)}}),pizarra);for(let i=0;i<8;i++){const a=i*.785;t.pon(new THREE.BoxGeometry(.34,1,.1),neg,Math.sin(a)*1.13,.9,Math.cos(a)*1.13,0,a)}}) });

  /* la torre gemela, a la derecha, con su campana todavía colgada y una luz que nadie ha apagado */
  t.en(8.6,-9,-15.5,{ry:-.28},()=>{ const w=2.1,H=13.2;
    for(let c=0;c<4;c++)t.en(0,0,0,{ry:c*Math.PI/2},()=>{t.pon(extruye([[-w,0],[w,0],[w,H],[1.2,H+.2],[.7,H-.7],[-.3,H-.35],[-1.1,H+.5],[-w,H+.3]],.45,[ojiva(-.82,.52,9.2,11.3,1.5).reverse(),ojiva(.82,.52,9.2,11.3,1.5).reverse()]),muro,0,0,w-.45);
      t.pon(new THREE.BoxGeometry(w*2+.3,.22,.3),lisa,0,8.9,w);t.pon(new THREE.BoxGeometry(w*2+.3,.18,.3),lisa,0,12.7,w);for(const q of[-.82,.82])for(let i=0;i<5;i++)if((i+c)%4)t.pon(new THREE.BoxGeometry(1.04,.07,.34),madera,q,9.5+i*.36,w-.2,.5)});
    for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){t.pon(new THREE.BoxGeometry(.62,H+.4,.62),muro,a*w,(H+.4)/2,b*w);const r=a*b>0;t.pon(loft([[0,.36,.36],[.9,.3,.3],[.95,.42,.42],[1.1,.3,.3],[r?1.7:3.2,r?.16:.02,r?.16:.02]],'y',{seg:8,rows:18}),muro,a*w,H+.35,b*w)}
    t.luz(0,10.2,0,calor,26,4.4);t.luz(-1.5,10.5,4.2,calor,7,3.5);t.pon(loft(CORTE,'y',{seg:26,rows:20}),bronce,0,11.6,0,0,0,.12) });
  glow(s,0xff8a34,3.4,8.2,1.4,-13.2,.2);

  /* el castillo de vigas de la campana mayor */
  const bx=-1.05,bz=-4.05,by=4.18,vig=(x0,y0,z0,x1,y1,z1,r=.115)=>{const g=new THREE.BoxGeometry(r*2,V(x0,y0,z0).distanceTo(V(x1,y1,z1)),r*2,1,10,1),d=V(x1-x0,y1-y0,z1-z0),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize());g.applyQuaternion(q);t.pon(g,madera,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,0,0,0,{suelta:1})};
  for(const q of[-1,1])for(const l of[-1,1]){const x=bx+q*1.82,z=bz+l*.8;vig(x,-.05,z,x,4.3,z,.13);t.huella(x,z,.32,.7);vig(x+q*.75,-.05,z,x,1.7,z,.08);vig(x,2.9,z,x-q*.72,4.02,z,.08);for(const y of[.5,2.75])t.pon(new THREE.BoxGeometry(.3,.09,.3),hierro,x,y,z);t.pon(new THREE.BoxGeometry(.44,.22,.44),lisa,x,.08,z)}
  for(const l of[-1,1]){vig(bx-2.25,4.18,bz+l*.8,bx+2.25,4.18,bz+l*.8,.14);t.pon(new THREE.BoxGeometry(.34,.13,.34),hierro,bx,4.38,bz+l*.8)}for(const q of[-1,1]){vig(bx+q*1.82,4.42,bz-1.15,bx+q*1.82,4.42,bz+1.15,.11);vig(bx+q*1.82,.75,bz-.8,bx+q*1.82,3.6,bz+.8,.06)}
  const laton=(c,ox)=>gasta(new THREE.MeshStandardMaterial({color:c,roughness:.5,metalness:1,bumpMap:T.metalBump,bumpScale:.35,side:THREE.DoubleSide,envMapIntensity:1.35}),{oxido:ox,color:[.035,.07,.056],hondo:[.02,.034,.028],es:2.2}),mB=laton(0x6a4d2c,.24),mV=new THREE.MeshStandardMaterial({color:0x4a3c32,roughness:.7,metalness:0,map:TX.corteza,normalMap:TX.corteza_n});
  const mece=[],cuelga=(x,y,z,e,v,am,f,rueda)=>{const G=new THREE.Group(),c=campanaGrande(mB,rueda?64:40);c.scale.setScalar(e);G.add(c);
    const h=new THREE.Mesh(new THREE.BoxGeometry(e*.36,e*.3,rueda?1.9:e*1.9),mV);h.position.y=.14*e;h.castShadow=!LIGERO;G.add(h);
    if(rueda){ // rueda de tiro, con la cuerda enrollada
      const r=1.02,w=new THREE.Group();w.position.set(0,.05,-.98);for(const k of[r,r*.9])w.add(new THREE.Mesh(new THREE.TorusGeometry(k,.035,6,48),mV));for(let i=0;i<8;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.075,r*1.92,.05),mV);b.rotation.z=i*.393;w.add(b)}for(const o of w.children)o.castShadow=!LIGERO;G.add(w)}
    G.position.set(x,y,z);s.add(G);mece.push([G,c.userData.b,v,am,f])};
  cuelga(bx,by,bz,.98,1.55,.115,0,true);
  // las hermanas, bajo los arcos
  const viguita=(x0,x1,y,z)=>vig(x0,y,z,x1,y,z,.09);viguita(-7.4,-4.3,4.02,-5.35);viguita(4.15,7.3,4.02,-5.35);viguita(-11,-8.1,4.02,-5.35);viguita(8,10.9,4.02,-5.35);
  cuelga(-6.35,4,-5.35,.62,2.05,.15,1.2);cuelga(-5.02,4,-5.35,.42,2.6,.19,2.7);cuelga(5.1,4,-5.35,.5,2.35,.17,.6);cuelga(6.5,4,-5.35,.38,2.8,.21,3.9);cuelga(-9.5,4,-5.35,.6,2.1,.15,4.2);cuelga(9.4,4,-5.35,.6,2.1,.15,5.1);

  /* la que cayó la noche del incendio: partida y medio hundida en las losas */
  t.en(4.7,.6,-3.35,{ry:.5,rz:1.92,rx:.15},()=>{const k=.92,mella=(p,a,v)=>{const d=Math.abs(Math.atan2(Math.sin(a-1.1),Math.cos(a-1.1))),q=suav(-.9,-1.88,p.y),w=.035+.12*q+.03*Math.sin(p.y*17);if(q>0&&d<w*2.4){const f=1-.34*(1-suav(w*.7,w*2.4,d))*q;p.x*=f;p.z*=f}if(d<.5&&p.y<-1.6)p.y+=.22*(1-suav(.1,.5,d))};
    for(const[c,m]of[[CORTE,bronce],[CORTE.map(([y,a,b])=>[y+.05,a*.9,b*.9]),neg]])t.pon(loft(c,'y',{seg:LIGERO?40:80,rows:LIGERO?30:60,deform:mella}),m,0,.95,0,0,0,0,{s:k});for(const[y,r]of[[-1.62,.885],[-1.08,.645],[-.5,.555]])t.pon(new THREE.TorusGeometry(r,.014,6,50).rotateX(Math.PI/2),bronce,0,.95+y*k,0,0,0,0,{s:k})});
  t.huella(4.7,-3.2,1.25,.75);for(let i=0;i<(LIGERO?8:14);i++){const a=i*.45+.2,r=rr(.85,1.3);const x=4.7+Math.cos(a)*r*1.2,z=-3.35+Math.sin(a)*r*.8;bl(x,.05,z,rr(.25,.5),.12,rr(.22,.4),{ry:rnd()*3,rx:rr(-.4,.4),rz:rr(-.4,.4),m:lisa,tono:.8})}
  cadena(t,hierro,V(3.9,.9,-3.3),V(2.35,.05,-2.6),.12,1.5);cadena(t,hierro,V(2.35,.05,-2.6),V(1.5,.045,-3),.0,1.5);

  /* estatuas y gárgolas */
  const an=estatua('m_angel'),pe=estatua('m_penitente');for(const[x,z,g,e]of[[-7.9,-3.95,.55,1]]){t.en(x,0,z,{ry:g},()=>{t.pon(new THREE.BoxGeometry(1,.5,.9),lisa,0,.25,0);t.pon(new THREE.BoxGeometry(1.14,.1,1.04),lisa,0,.52,0);talla(t,an,'angel',0,.56,0,0,e)});t.huella(x,z,.8,.7)}
  t.en(7.75,0,-3.9,{ry:-.5},()=>{t.pon(new THREE.BoxGeometry(1,.42,.9),lisa,0,.21,0);talla(t,pe,'penitente',0,.42,0,0,1.05)});t.huella(7.75,-3.9,.8,.7);
  const gar=(x,y,z,ry)=>t.en(x,y,z,{ry},()=>{ // cuello estirado, orejas y fauces abiertas por donde sale el agua
    t.pon(loft([[-.3,.2,.2],[.1,.18,.17],[.4,.15,.15,0,.04],[.68,.13,.14,0,.08],[.82,.16,.16,0,.1],[.98,.13,.11,0,.09],[1.12,.08,.05,0,.1],[1.15,.02,.02,0,.1]],'z',{seg:16,rows:34,deform:(p,a,v)=>{const e=1+.12*(ruido3(p.x*9,p.y*9,p.z*9)-.5);p.x*=e;p.y*=e}}),canto);
    t.pon(loft([[.72,.1,.05,0,-.06],[.95,.08,.035,0,-.12],[1.08,.03,.02,0,-.12]],'z',{seg:10,rows:10}),canto);for(const q of[-1,1]){t.pon(taper([V(q*.1,.2,.78),V(q*.2,.36,.66),V(q*.2,.46,.5)],.05,.006,{seg:8,rad:6}),canto);t.pon(taper([V(q*.14,-.02,.05),V(q*.34,.2,-.02),V(q*.3,.5,-.3)],.09,.012,{seg:9,rad:6}),canto);t.pon(taper([V(q*.12,-.1,.4),V(q*.2,-.26,.5),V(q*.15,-.34,.62)],.06,.03,{seg:7,rad:6}),canto)}});
  gar(-4,3.35,-4.75,.28);gar(3.85,3.35,-4.75,-.28);gar(-7.7,3.35,-4.75,.2);gar(7.6,3.35,-4.75,-.2);

  /* once faroles encendidos y uno apagado, uno por cada caballero */
  const base=junta([[loft([[0,.13,.13],[.03,.15,.15],[.05,.1,.1]],'y',{seg:6,rows:5}),0xffffff],[loft([[.31,.17,.17],[.34,.16,.16],[.43,.07,.07],[.47,.05,.05],[.5,.06,.06],[.56,.002,.002]],'y',{seg:6,rows:10}),0xffffff],[taper([V(0,.5,0),V(0,1,0)],.008,.008,{seg:2,rad:5}),0xffffff],...Array.from({length:6},(_,i)=>{const a=i*1.047+.52;return[taper([V(Math.sin(a)*.095,.04,Math.cos(a)*.095),V(Math.sin(a)*.122,.32,Math.cos(a)*.122)],.011,.011,{seg:1,rad:4}),0xffffff]})]),
    mF=new THREE.MeshStandardMaterial({color:0x3a3634,roughness:.5,metalness:.8,vertexColors:true}),vi=new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,1.25,.42)}),vn=new THREE.MeshStandardMaterial({color:0x11161c,roughness:.2}),gv=new THREE.CylinderGeometry(.105,.082,.26,6,1,true).translate(0,.18,0),faros=[];
  const FA=[[-7.25,3,-4.72],[-4.42,2.75,-4.7],[-3.55,3.05,-4.75],[3.45,3.05,-4.75],[4.3,2.7,-4.7],[7.15,3,-4.7],[8.1,2.75,-4.72],[-8.2,2.75,-4.72],[-2.87,3.55,-3.2],[.77,3.55,-3.2],[-10.6,3,-4.7],[10.7,3,-4.7]];
  FA.forEach(([x,y,z],i)=>{const on=i!==9,G=new THREE.Group();G.position.set(x,y,z);const c=new THREE.Mesh(base,mF),v=new THREE.Mesh(gv,on?vi:vn);c.position.y=v.position.y=-1;c.castShadow=!LIGERO;G.add(c,v);let g=null;if(on){g=glow(G,0xff8434,1.15,0,-.8,.08,.5);t.luz(x,y-.8,z+.28,calor,5.2,4.4)}s.add(G);faros.push([G,g,i*1.7]);t.pon(taper([V(x,y+.02,z-.5),V(x,y+.1,z-.2),V(x,y,z)],.022,.016,{seg:8,rad:6}),hierro)});
  // velas al abrigo del ángel, del penitente y de la campana caída
  const cera=new THREE.MeshStandardMaterial({color:0xd8c8a8,roughness:.6,vertexColors:true,emissive:0x5a2a10,emissiveIntensity:.6});cera.userData={rep:1};velas(t,cera,llamas,-7.35,.02,-3.35,9,.32,.9);velas(t,cera,llamas,7.2,.02,-3.3,8,.3,.9);velas(t,cera,llamas,5.95,.02,-3.55,6,.24,.7);velas(t,cera,llamas,-3.45,.02,-4.7,6,.24,.7);
  t.luz(-2,4.5,-8,frio,9,7);t.luz(3,4.8,-8,frio,9,7);t.luz(0,1.5,-7,frio,4,5);t.luz(6,3,-9.5,frio,12,8);t.luz(1.4,3,-16,frio,16,12);

  /* sogas de tañer, cadenas y paños de luto */
  const sogas=[],mS=new THREE.MeshStandardMaterial({color:0x8a7a62,roughness:1,bumpMap:T.cloth,bumpScale:.5}),soga=(x,y,z,l,f,g=.02)=>{const o=new THREE.Group();o.position.set(x,y,z);const m=new THREE.Mesh(taper([V(0,0,0),V(.02,-l*.5,0),V(0,-l,0)],g,g,{seg:14,rad:6}),mS);m.castShadow=!LIGERO;o.add(m);for(const[q,r]of[[0,.036],[.12,.05],[.55,.045]]){const n=new THREE.Mesh(new THREE.SphereGeometry(r*g/.02,9,7).scale(1,1.4,1),mS);n.position.y=-l+q*g/.02;o.add(n)}s.add(o);sogas.push([o,f,l])};
  soga(bx+1.02,4.1,bz-.98,3.1,.3);soga(-5.7,3.95,-5.05,2.5,1.4);soga(5.8,3.95,-5.05,2.7,2.6);soga(-9.6,3.95,-5,2.6,.9);soga(9.7,3.95,-5,2.5,3.1);
  cadena(t,hierro,V(-3.4,4.2,-5.2),V(bx-1.82,4.45,-4.9),.35,1.2);cadena(t,hierro,V(bx+1.82,4.45,-4.9),V(3.3,4.1,-5.2),.55,1.2);
  const eL=lutoIsolde(420,1024),eM=lutoIsolde(700,420),tL=contraluz(new THREE.MeshStandardMaterial({map:eL,alphaMap:T.torn,alphaTest:.5,roughness:.75,side:THREE.DoubleSide}),.3),tM=contraluz(new THREE.MeshStandardMaterial({map:eM,alphaMap:rasgada(512,320),alphaTest:.5,roughness:.75,side:THREE.DoubleSide,bumpMap:T.cloth,bumpScale:.6}),.3),vuelan=[];
  for(const[x,y,z,l,f]of[[-7.7,2.85,-4.72,1.9,0],[7.6,2.85,-4.72,1.9,1.7],[-4,2.85,-4.72,1.8,3],[3.85,2.85,-4.72,1.8,4.1]]){t.pon(new THREE.CylinderGeometry(.024,.024,.86,7),hierro,x,y+.02,z,0,0,Math.PI/2);const b=mesh(cloth(.34,.33,l,.45,.08,8,14,6),tL,s,x,y,z);b.rotation.y=Math.PI;b.scale.z=-1;b.castShadow=false;b.frustumCulled=false;telas.push([b,f,.3])}
  for(const[x,y,z,h,w,a,rz,f]of[[2.45,0,-4.75,3.7,1.9,1.05,-.09,1],[-5.95,0,-3.75,3.3,1.7,.95,.08,3.4],[9.1,0,-3.6,3.6,1.8,1,-.05,5]]){t.en(x,-.05,z,{rz},()=>{t.pon(taper([V(0,0,0),V(.02,h*.5,0),V(0,h,0)],.04,.027,{seg:12,rad:7}),madera);t.pon(loft([[0,.03,.03],[.06,.05,.05],[.1,.02,.02],[.17,.055,.018],[.36,.002,.002]],'y',{seg:8,rows:16}),hierro,0,h-.02,0)});t.huella(x,z,.2,.5);const b=mesh(bandera(w,a),tM,s,x-Math.sin(rz)*(h-.3),Math.cos(rz)*(h-.08),z);b.rotation.z=rz;b.castShadow=!LIGERO;b.frustumCulled=false;vuelan.push([b,f])}
  for(const[x,z,ry,rx,rz,e]of[[-2.6,-3.05,.4,.1,-.16,1.15],[3.15,-3.7,-.5,-.08,.16,1.15],[-4.95,-3.3,.2,.06,.12,1.1],[8.85,-2.9,-.3,.06,.2,1.15]]){espadaClavada(t,hierro,madera,x,.02,z,ry,rx,rz,e);t.huella(x,z,.16,.45)}

  /* agua: cortinas de los arcos rotos, gárgolas, y vapor de lluvia */
  chorros(s,tiempo,sesgo,[[-3.72,3.38,0,-3.75,.13,.3],[3.57,3.38,0,-3.75,.13,-.3],[-7.5,3.38,0,-3.75,.12,.15],[7.4,3.38,0,-3.75,.12,-.15],[-3.12,3.75,.02,-5,.34,0],[3.35,3.7,.02,-5,.3,0],[-2.95,4.7,.02,-5.3,.2,0],[5.4,5.7,.9,-4.86,.5,0],[-5.2,6,.9,-4.86,.6,0],[bx+2.1,4.02,0,bz+.95,.1,0],[bx-2.12,4.02,0,bz+.95,.12,0]].slice(0,LIGERO?7:11));
  bruma(s,tiempo,-7,-.2,36,3,[.13,.17,.23],.34,-1.3);bruma(s,tiempo,-5.2,.25,30,1.6,[.17,.22,.29],.26,-1.7);bruma(s,tiempo,-2.6,.12,28,.7,[.24,.3,.38],.24,-2);bruma(s,tiempo,1.2,.2,24,.7,[.22,.28,.36],.13,-2.3);
  lluvia(s,tiempo,sesgo);

  /* primer plano: un trozo de pretil y dos sogas que cuelgan junto a la cámara */
  const cerca=new THREE.Group(),mN=new THREE.MeshStandardMaterial({color:0x1a2029,roughness:.55,map:TX.muro,normalMap:TX.muro_n});s.add(cerca);
  for(const[x,h,q]of[[-6.4,.62,1],[-5.2,.4,2],[6.2,.6,3],[5.05,.36,4],[-7.7,.7,5],[7.5,.7,6]]){const m=new THREE.Mesh(S[q-1],mN);m.scale.set(1.15,h,.6);m.position.set(x,h*.35-.1,0);m.rotation.set(0,q*.7,(q%2?1:-1)*.09);cerca.add(m)}
  soga(-4.5,5,0,2.55,5.2,.034);soga(4.75,5,0,2.2,.8,.034);const cs=sogas.slice(-2);for(const[o]of cs)cerca.add(o);

  // cuervos empapados bajo los arcos, y dos que pelean con el viento
  const vuela=bandada(s,[[-6.1,.95,-5.42,.5,1.2],[-5.75,.95,-5.42,-.3,1.1],[5.5,.95,-5.42,.2,1.2],[8.8,.95,-5.42,-.6,1.15],[bx-1.5,4.33,bz+.8,.4,1.2],[2.9,.31,-4.4,-.7,1.15]].slice(0,LIGERO?3:6),[[1.5,4.2,-11.5,6,2.2,.4,0],[2,5.4,-15,7,2.6,-.34,2.4],[-1,3.8,-13,5,2,.46,4.1]].slice(0,LIGERO?1:3).map(([x,y,z,rx,rz,v,f])=>({x,y,z,rx,rz,v,f,s:1.4})),[]);

  let ka=null,viento=0,susto=0,rafa=.2,prox=1.6,edad=99,fz=1,tr=0;const D=s.children.filter(o=>o.isDirectionalLight),d0=D.map(l=>l.userData.i),fg=s.fog.color.clone(),fr=new THREE.Color(0x5a6c90);
  const anima=k=>{
    const dt=ka===null?0:Math.min(.1,Math.max(0,k-ka));ka=k;const E=typeof esc==='object'&&esc;susto=Math.max(susto*Math.exp(-dt*1.4),E?Math.min(1,(E.ab||0)*170):0);
    const g=Math.min(1.3,.35+.65*Math.pow(Math.max(0,Math.sin(k*.47+.8*Math.sin(k*.17))),3)+susto*.35);rafa+=(g-rafa)*Math.min(1,dt*2.2);viento+=dt*(.8+2.2*rafa);sesgo.value=.12+.3*rafa;
    // el rayo: sube de golpe, se apaga despacio y repite una vez, más débil. Nunca más de dos destellos seguidos
    prox-=dt;edad+=dt;if(prox<0||RELAMPAGO.ya){RELAMPAGO.ya=0;prox=5.5+Math.random()*6;edad=0;fz=.65+Math.random()*.35;rayo.cae();tr=fz;if(E&&E.act&&E.act.s===s&&typeof Sonido==='object'&&Sonido.trueno)Sonido.trueno(fz,RELAMPAGO.x.value)}
    const a=edad,luz=fz*(Math.min(1,a/.035)*Math.exp(-a*5.2)+(a>.3?.55*Math.min(1,(a-.3)/.05)*Math.exp(-(a-.3)*2.6):0));RELAMPAGO.luz.value=luz;rayo.brilla(luz,fz*Math.exp(-a*7)*1.3);
    D[1].userData.i=d0[1]*(1+1.5*luz);D[2].userData.i=d0[2]*(1+1.3*luz);D[0].userData.i=d0[0]*(1+.22*luz);s.fog.color.copy(fg).lerp(fr,Math.min(1,luz)*.45);
    for(const[o,b,v,am,f]of mece){const A=am*(1+.9*rafa+1.1*susto),q=A*Math.sin(k*v+f);o.rotation.z=q;b.rotation.z=-q*.55+A*.8*Math.sin(k*v+f-1.25)}
    for(const[o,f,l]of sogas){o.rotation.z=.03+.07*rafa*(1+.5*Math.sin(k*1.7+f))+.035*Math.sin(k*2.3/Math.sqrt(l/2.5)+f);o.rotation.x=.03*Math.sin(k*1.6+f*2)}
    for(const[o,g,f]of faros){o.rotation.z=.05+.16*rafa*(.7+.5*Math.sin(k*2.9+f))+.05*Math.sin(k*4.3+f*2);o.rotation.x=.06*Math.sin(k*3.1+f);if(g)g.material.opacity=.42+.07*Math.sin(k*11+f*3)+.05*Math.sin(k*17.3+f)}
    for(const[m,f]of vuelan)ondea(m,k*.9+viento*.22,f);if(E&&E.cam)cerca.position.z=Math.max(1.6,E.cam.position.z-3.4);vuela(k)};
  return{fuegos:[],telas,llamas,piso:suelo,anima,sombras:!LIGERO,prof:(x,y,z)=>(.66+.34*suav(-.1,1.1,y+(z>-3.4?1.5:0)))*(1-.35*suav(8,13,Math.abs(x)))}
}

LUGARES.torre={arma:(...a)=>campanario(...a),seed:57,fog:0x1a2430,lejos:44,cielo:reflejosTormenta,luz:[0xdfe6f4,0x9fbcf2,0x7f9fe0,0xff8a44],pi:3.2,
  fz:[2,3.6,2.6],pos:[,[-3.6,5.4,-8],[5,4,-5]],contra:1,mota:[160,.018,[.5,.62,.85],-1,2.6,1.6]};
