// La Aldea de las Polillas: el hogar de Emma. Casas de seda que cuelgan de un árbol blanco enorme, en lo más alto de la montaña, de noche y con aurora.
// No queda nadie: las polillas de luz son las que mantienen encendidos los faroles. Con cada golpe fuerte se espantan y después vuelven.
// El suelo y el pasto son mates a propósito: nada de reflejos.

const AURORA={esp:{value:0},jun:{value:0},sx:{value:0}}; // susto de las polillas, cuánto van en bandada y dónde fue el golpe

/* ---------- cielo: cortinas de luz que se pliegan ---------- */
// d: dirección de la mirada. Cada cortina se dobla sobre sí misma; donde se dobla, brilla más
const BOREAL_G=RUIDO_G+`
  vec3 cortina(vec2 q,float t,float b,float s,float k){
    float x=q.x*4.6*(1.-.35*q.y)+s*5.,f=x*1.9+t*.06*k+n(vec2(x*.8+t*.025,s))*3.4,g=f*2.7+t*.13;
    float u=x+.36*sin(f)+.1*sin(g),du=abs(1.+.68*cos(f)+.5*cos(g));
    float y=q.y-b-.05*sin(x*1.2+s*3.+t*.035)-.075*n(vec2(u*1.3,s+t*.03)),al=.05+.13*n(vec2(u*1.9,t*.08+s));
    float r=n(vec2(u*7.+t*.14,s))*.5+n(vec2(u*19.-t*.22,s+3.))*.33+n(vec2(u*47.,s))*.17;
    float i=smoothstep(-.016,.018,y)*exp(-max(y,0.)/al)*(.05+3.6*r*r*r)/(.42+du)*smoothstep(.2,.62,n(vec2(x*.6-t*.05,s+9.+t*.02))),h1=clamp(y/al*.62,0.,1.);
    return i*mix(vec3(.12,1.,.5),mix(vec3(.12,.5,.85),vec3(2.1,.2,1.15),smoothstep(.25,.8,h1)),smoothstep(.12,.55,h1));}
  vec3 boreal(vec3 d,float t){
    float e=max(d.y,0.);vec2 q=d.xy/max(.2,abs(d.z));
    vec3 k=mix(vec3(.012,.036,.085),vec3(.004,.008,.035),smoothstep(0.,.42,e));k+=vec3(.008,.04,.05)*exp(-e*9.);
    vec2 c=floor(q*150.),f=fract(q*150.)-.5-(vec2(h(c+3.),h(c+8.))-.5)*.6;float a=h(c),br=smoothstep(.965,1.,a);k+=vec3(.75,.85,1.1)*br*br*1.5*smoothstep(.34,.02,length(f))*(.65+.35*sin(t*(1.+3.*h(c+1.))+a*400.))*smoothstep(.02,.12,e);
    float vi=q.x*.55+q.y-.12;k+=vec3(.05,.06,.11)*exp(-vi*vi*30.)*(n(q*9.)*.6+n(q*24.)*.4);
    k+=cortina(q,t,.075,.31,1.)*1.05+cortina(q,t+40.,.135,1.7,-.8)*.8${LIGERO?'':'+cortina(q,t+90.,.04,2.9,.6)*.42'};
    return k;}`;
function reflejosAurora(renderer){
  const s=new THREE.Scene(),p=new THREE.PMREMGenerator(renderer);
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 w;'+BOREAL_G+'void main(){vec3 d=normalize(w),k=boreal(d,12.)*1.3;k+=vec3(.12,.3,.27)*smoothstep(.1,.9,d.y)+vec3(.2,.22,.3)*smoothstep(.1,.9,d.z)*smoothstep(-.1,.3,d.y);k+=vec3(1.,.55,.2)*exp(-pow(d.y*5.,2.))*.35;k=mix(k,vec3(.05,.06,.075),smoothstep(.02,-.08,d.y));gl_FragColor=vec4(k,1.);}'})));
  const t=conDueno(p.fromScene(s,.012));p.dispose();s.children.forEach(m=>{m.geometry.dispose();m.material.dispose()});return t;
}

/* ---------- texturas propias ---------- */
// Seda devanada: hilos que dan la vuelta al capullo, unos encima de otros. De los hilos sale también el relieve
function hazSeda(){
  if(TX.seda)return;aparte(()=>{const N=512,L=document.createElement('canvas');L.width=L.height=N;const g=L.getContext('2d');g.fillStyle='#6c6c6c';g.fillRect(0,0,N,N);
    for(let i=0;i<(LIGERO?420:760);i++){const y=rnd()*N,a=rr(-70,70),b=rr(-26,26),w=rr(.8,3.4),v=Math.round(rr(70,250));g.strokeStyle=`rgba(${v},${v},${v},${rr(.25,.8)})`;g.lineWidth=w;for(const d of[-N,0,N]){g.beginPath();g.moveTo(-4,y+d);g.bezierCurveTo(N*.33,y+a+d,N*.66,y-a+b+d,N+4,y+d);g.stroke()}}
    const D=g.getImageData(0,0,N,N),A=D.data,n=document.createElement('canvas');n.width=n.height=N;const m=n.getContext('2d'),E=m.createImageData(N,N),al=(x,y)=>A[(((y+N)%N)*N+(x+N)%N)*4]/255;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,X=(al(x-1,y)-al(x+1,y))*1.6,Y=(al(x,y+1)-al(x,y-1))*1.6,l=Math.hypot(X,Y,1);E.data[i]=127+127*X/l;E.data[i+1]=127+127*Y/l;E.data[i+2]=127+127/l;E.data[i+3]=255}m.putImageData(E,0,0);
    for(let i=0;i<A.length;i+=4){const v=A[i]/255;A[i]=176+72*v;A[i+1]=172+72*v;A[i+2]=180+70*v}g.putImageData(D,0,0);
    const T2=(c,s)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(s)t.colorSpace=THREE.SRGBColorSpace;return t};TX.seda=T2(L,true);TX.seda_n=T2(n)})}
// Hojas del árbol blanco: largas, plateadas, en ramitos
const texFronda=()=>canvasTex(LIGERO?256:512,LIGERO?256:512,g=>{const e=LIGERO?.5:1;g.scale(e,e);
  const hoja=(x,y,l,a,c)=>{g.save();g.translate(x,y);g.rotate(a);const q=g.createLinearGradient(0,0,0,-l);q.addColorStop(0,c[0]);q.addColorStop(.6,c[1]);q.addColorStop(1,c[2]);g.fillStyle=q;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-l*.3,-l*.3,-l*.2,-l*.75,0,-l);g.bezierCurveTo(l*.2,-l*.75,l*.3,-l*.3,0,0);g.fill();g.strokeStyle='rgba(70,90,120,.45)';g.lineWidth=1.6;g.beginPath();g.moveTo(0,0);g.lineTo(0,-l*.92);g.stroke();g.restore()};
  const P=[[[256,480],[250,330],[262,150],[250,60]],[[254,360],[170,300],[110,230],[70,150]],[[258,330],[340,280],[400,200],[440,130]],[[256,420],[170,400],[110,370],[50,330]],[[256,400],[350,390],[410,350],[465,300]]];
  for(const[k,c]of[[0,['#4c5c78','#7488a4','#94a8be']],[1,['#7d90aa','#aebfd0','#cfdde8']],[2,['#a4b6c8','#dbe6ee','#fbfdff']]])for(const p of P){const u=new THREE.CatmullRomCurve3(p.map(([x,y])=>V(x,y,0)));if(!k){g.strokeStyle='#8e98a8';g.lineWidth=5;g.beginPath();u.getPoints(20).forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.stroke()}
    for(let i=0;i<11;i++){const w=(i+rnd())/11,q=u.getPoint(w),d=u.getTangent(w),a=Math.atan2(d.x,-d.y);hoja(q.x,q.y,rr(50,88)*(1-.25*w),a+(i%2?1:-1)*rr(.45,1.15),c)}}},true);
// Ala de polilla grande: ocelos y bandas. Media ala; la otra es su espejo
const texAla=()=>canvasTex(256,256,g=>{const v=(c,f)=>{g.fillStyle=c;g.beginPath();f();g.fill()},ala=()=>{g.moveTo(6,120);g.bezierCurveTo(50,60,130,6,246,14);g.bezierCurveTo(238,70,200,110,150,132);g.bezierCurveTo(176,160,150,206,112,250);g.bezierCurveTo(98,214,70,196,46,186);g.bezierCurveTo(20,172,8,150,6,120)};
  v('#dff0e4',ala);g.save();g.beginPath();ala();g.clip();const q=g.createRadialGradient(6,120,10,6,120,240);q.addColorStop(0,'#fff6dc');q.addColorStop(.35,'#cfe8dc');q.addColorStop(.75,'#9cc8c4');q.addColorStop(1,'#b490b4');g.fillStyle=q;g.fillRect(0,0,256,256);
  g.lineWidth=5;g.strokeStyle='rgba(120,70,110,.75)';g.beginPath();g.moveTo(6,116);g.bezierCurveTo(60,54,140,16,250,14);g.stroke();g.lineWidth=2;g.strokeStyle='rgba(90,120,130,.5)';for(let i=0;i<9;i++){g.beginPath();g.moveTo(8,122);g.quadraticCurveTo(70+i*8,60+i*16,240-i*18,20+i*28);g.stroke()}
  for(const[x,y,r]of[[150,64,17],[92,170,13]]){v('#5c3a5c',()=>g.arc(x,y,r,0,7));v('#f6d478',()=>g.arc(x,y,r*.75,0,7));v('#241830',()=>g.arc(x,y,r*.42,0,7));v('#fff',()=>g.arc(x-r*.2,y-r*.2,r*.16,0,7))}g.restore()},true);
const texTelar=()=>canvasTex(256,320,g=>{ // lo que alguien tejía: el árbol y las polillas. Se quedó a medias
  g.clearRect(0,0,256,320);g.fillStyle='#d8d2e0';g.fillRect(0,96,256,224);g.save();g.translate(128,212);g.strokeStyle=g.fillStyle='#4a5a94';g.lineWidth=9;g.beginPath();g.moveTo(0,90);g.lineTo(0,-20);for(const[x,y]of[[-60,-60],[-84,-14],[60,-60],[84,-14],[0,-86]]){g.moveTo(0,20);g.quadraticCurveTo(x*.3,y*.2,x,y)}g.stroke();
  g.fillStyle='#d49a3c';for(const[x,y,e]of[[-62,-66,1],[62,-66,1],[-88,-14,1],[88,-14,1],[0,-92,1.2],[-48,44,1.3],[48,44,1.3]]){g.save();g.translate(x,y);g.scale(e,e);for(const l of[-1,1]){g.beginPath();g.moveTo(0,0);g.lineTo(l*18,-14);g.lineTo(l*12,2);g.lineTo(l*12,13);g.fill()}g.restore()}g.restore();
  g.fillStyle='#4a5a94';for(let i=0;i<13;i++){g.beginPath();g.moveTo(i*20,316);g.lineTo(i*20+10,302);g.lineTo(i*20+20,316);g.fill()}for(let i=0;i<320;i+=3){g.fillStyle=`rgba(20,16,40,${rr(.02,.2)})`;g.fillRect(0,Math.max(96,i),256,1.3)}
  for(let i=2;i<256;i+=6){g.fillStyle='rgba(226,222,236,.95)';g.fillRect(i,0,1.7,102)}},true);

/* ---------- suelo: tierra y musgo de altura con nieve en polvo ---------- */
const orilla=x=>-7.4-8.6*suav(-3,-.6,x)*(1-suav(6.4,8.8,x))-1.2*suav(8.8,11,x)+.8*(ruido3(x*.7,2,4)-.5);
const altozano=(x,z)=>{const k=1-Math.exp(-Math.pow(z/.8,4)),d=(x-2.7)*(x-2.7)+(z+12)*(z+12);return k*(.13*ruido3(x*.6+7,2,z*.8)+.06*ruido3(x*1.8,5,z*1.9)-.09)+1.15*Math.exp(-d/22)*suav(-3,-7,z)+suav(1.4,3.4,z)*.08*ruido3(x*.8,7,z)-suav(0,.55,orilla(x)-z)*10};
const suAldea=t=>({k:'aldea',mate:true,un:{t,tBa:{value:TX.u_barro},tBn:{value:TX.u_barro_n}},cab:'uniform sampler2D tBa,tBn;uniform float t;'+SUELO_G+`
  float alto(vec2 p){float a=n(p*1.9+3.),b=n(p*5.3+1.),c=n(p*13.);return a*.07+b*b*.05+c*c*.024+n(p*31.)*.009;}`,cu:SUELO_C+`
  float cal=capas(p*.4+vec2(5.1,2.4)),ba=smoothstep(.45,.63,cal*.85+(n(p*6.)-.5)*.2+smoothstep(1.6,.2,abs(p.y))*.09);
  vec2 q=vec2(p.x,-p.y)*.36;vec3 b=texture2D(tBa,q).rgb,m=texture2D(tBn,q).xyz*2.-1.;
  float h0=alto(p);vec2 g=vec2(alto(p+vec2(e,0.))-h0,alto(p+vec2(0.,e))-h0)/e;float hue=smoothstep(.03,.11,h0);
  vec3 k=diffuseColor.rgb*(.4+.8*n(p*.9+2.));k=mix(k,k*vec3(.55,.95,.8),n(p*2.3)*.8);b*=vec3(.66,.62,.66)*(.5+.7*n(p*1.7+5.));
  // nieve en polvo: se junta en lo hondo y lejos de donde se pisa
  float nv=smoothstep(.5,.66,capas(p*.62+vec2(1.3,7.7))*.9+(.5-hue)*.2+(n(p*19.)-.5)*.16+smoothstep(1.,3.6,abs(p.y))*.12-smoothstep(1.4,.3,abs(p.y))*.05);
  wn=normalize(mix(wn,vec3(m.x,m.z,-m.y),ba)-vec3(g.x,0.,g.y)*mix(.9,.3,nv));`+pone+`
  diffuseColor.rgb=mix(k,b*vColor,ba)*(.42+.85*hue)*(.64+.5*n(p*17.)+.26*n(p*43.));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.215,.32)*(.72+.3*n(p*7.)+.12*gn)*vColor,nv*.88);roughnessFactor=1.;
  // la aurora resbala por el suelo
  float au=n(vec2(p.x*.24-t*.09,p.y*.18+t*.02))*.65+n(vec2(p.x*.6+t*.13,p.y*.3))*.35;diffuseColor.rgb*=mix(vec3(.86,1.08,1.02),vec3(1.14,.92,1.12),smoothstep(.38,.62,au))*(.8+.45*au);`});
// Corteza blanca: vetas oscuras acostadas como en los abedules, y savia que late muy despacio en lo hondo de las grietas
const suBlanca=t=>({k:'blanca',un:{t},cab:'uniform float t;'+RUIDO_G,cu:`
  float l=dot(diffuseColor.rgb,vec3(.3,.5,.2)),gr=smoothstep(.34,.1,sampledDiffuseColor.g);vec2 a=vec2(atan(wn.z,wn.x)*2.2,vMun.y);
  float ve=smoothstep(.62,.78,n(a*vec2(3.,26.)))*smoothstep(.5,.7,n(a*vec2(1.3,2.2)+7.));
  diffuseColor.rgb=mix(diffuseColor.rgb,l*vec3(.94,.98,1.1),.9)*(.62+.55*n(vMun.xy*1.3+vMun.z))*(1.-.72*ve);diffuseColor.rgb=min(diffuseColor.rgb,vec3(.4,.43,.52));
  float sa=n(vec2(vMun.y*.5-t*.12,vMun.x*.4+vMun.z*.3));totalEmissiveRadiance+=vec3(.5,.82,.75)*gr*smoothstep(.45,.8,sa)*.16*vColor;`});

/* ---------- lejos ---------- */
function nevados(s,tiempo){
  const P=[],I=[],pico=(x,z,a,h)=>{const g=new THREE.CylinderGeometry(.02,a,h,LIGERO?26:70,LIGERO?20:56,true),q=g.attributes.position,b=P.length/3;for(let i=0;i<q.count;i++){const X=q.getX(i),Y=q.getY(i),Z=q.getZ(i),v=Y/h+.5,A=Math.atan2(Z,X),c=Math.cos(A),e=Math.sin(A),
      ar=1-Math.abs(2*ruido3(c*2.1+x,e*2.1+z,v*1.2)-1),fi=ruido3(c*6+x,e*6,v*10)*.7+ruido3(c*13+x,e*13,v*24)*.3,R=a*(.05+.95*Math.pow(Math.max(0,1-v),.92))*(.5+.6*ar+.36*fi)*Math.min(1,(1-v)*9);P.push(x+c*R+a*.35*(ruido3(x,z,v*2.4)-.5)*v,-9+v*h*(.86+.24*ruido3(c*1.4+x,e*1.4,3)),z+e*R)}for(const i of g.index.array)I.push(b+i)};
  for(const[x,z,a,h]of[[-13,-30,9,14.6],[-22,-37,12,18.5],[-5.4,-42,10,14.8],[14,-33,9,14.4],[23,-39,13,20],[5,-50,11,15.4],[36,-46,14,22],[-37,-47,15,22],[-14,-52,13,18]])pico(x,z,a,h);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:tiempo},vertexShader:'varying vec3 w,nn;void main(){w=position;nn=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float t;varying vec3 w,nn;'+RUIDO_G+`void main(){vec3 v=normalize(w-cameraPosition),N=normalize(nn);if(dot(N,v)>0.)N=-N;float D=-w.z;vec2 a=vec2(w.x+w.z*.6,w.y);
      float r=n(a*vec2(1.3,.7))*.45+n(a*vec2(3.7,2.1))*.33+n(a*8.7)*.22;vec3 M=normalize(N+(vec3(n(a*2.2),n(a*2.2+5.),n(a*2.2+9.))-.5)*.7);
      float nv=smoothstep(.34,.56,M.y*.62+N.y*.3+(r-.5)*.55+w.y*.016);vec3 k=mix(vec3(.022,.03,.055)*(.5+r),vec3(.2,.27,.42)*(.7+.4*r),nv);
      float x=n(vec2(w.x*.09-t*.05,t*.03)),l=max(0.,dot(M,normalize(vec3(-.45,.8,.45)))),c=max(0.,dot(M,normalize(vec3(.7,.6,-.1))));k*=.16+.5*l;k+=mix(vec3(.03,.2,.12),vec3(.2,.05,.15),smoothstep(.35,.7,x))*c*(.25+nv)*.9;
      k=mix(k,vec3(.018,.055,.1)+mix(vec3(.0,.05,.03),vec3(.04,.0,.03),smoothstep(.35,.7,x)),smoothstep(16.,74.,D)*.7);k=mix(k,vec3(.02,.042,.08),smoothstep(2.4,-2.4,w.y-D*.03+(n(w.xz*.4+t*.1)-.5)*1.6)*.85);gl_FragColor=vec4(k,1.);}`}));m.frustumCulled=false;m.renderOrder=-2;s.add(m);
}

/* ---------- casas de seda ---------- */
// Junta piezas en una sola malla. l: [geometría, color o función(p,uv)→[r,g,b], matriz, brillo o función(p)]
function empaca(l){
  const P=[],N=[],U=[],C=[],B=[],I=[],p=V(0,0,0),n=V(0,0,0),nm=new THREE.Matrix3(),c=new THREE.Color();
  for(const[g,co,m,br=0]of l){const b=P.length/3,A=g.attributes,M=m||new THREE.Matrix4();nm.getNormalMatrix(M);const f=typeof co==='function';if(!f)c.set(co);
    for(let i=0;i<A.position.count;i++){p.fromBufferAttribute(A.position,i).applyMatrix4(M);n.fromBufferAttribute(A.normal,i).applyMatrix3(nm).normalize();P.push(p.x,p.y,p.z);N.push(n.x,n.y,n.z);const u=A.uv?A.uv.getX(i):0,v=A.uv?A.uv.getY(i):0;U.push(u,v);if(f)C.push(...co(p,u,v));else C.push(c.r,c.g,c.b);B.push(typeof br==='function'?br(p,u,v):br)}
    if(g.index)for(const i of g.index.array)I.push(b+i);else for(let i=0;i<A.position.count;i++)I.push(b+i)}
  const g=new THREE.BufferGeometry();for(const[k,a,s]of[['position',P,3],['normal',N,3],['uv',U,2],['color',C,3],['br',B,1]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));g.setIndex(I);return g}
const capullo=y=>{const v=Math.min(1,Math.max(0,(y+1.15)/2.4));return .95*Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(v,.84))),.7)}; // radio de la casa a esa altura
function casaSeda(tipo){ // mira hacia +z; el centro está a media altura. tipo 1: sin escala y con la puerta más ancha
  const L=[],q=LIGERO?.55:1,luces=[[0,-.36,.62],[.78,.18,.3],[-.72,.34,.26]],cerca=p=>{let k=0;for(const[x,y,r]of luces){const z=Math.sqrt(Math.max(0,capullo(y)**2-x*x)),d=Math.hypot(p.x-x,p.y-y,p.z-z);k=Math.max(k,Math.exp(-Math.pow(d/r,2)*1.1))}return k};
  L.push([loft([...Array(15)].map((_,i)=>{const y=-1.15+i/14*2.4;return[y,capullo(y),capullo(y)*.96]}),'y',{seg:Math.round(56*q),rows:Math.round(64*q),uv:[5,9],deform:(p,a)=>{const k=1+.05*(ruido3(p.x*2.3+tipo*5,p.y*2.3,p.z*2.3)-.5)+.014*Math.sin(p.y*46+a*2)+.02*Math.sin(p.y*17-a*3);p.x*=k;p.z*=k}}),p=>{const k=.62+.38*suav(-1.2,.5,p.y);return[k*.96,k*.94,k]},null,p=>.13+.5*cerca(p)+.1*suav(.6,-1,p.y)]);
  const frente=(g,cx,cy,ry,sale)=>{const P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i)+cy,r=capullo(y)*.98+sale+P.getZ(i),a=cx+x/Math.max(.3,capullo(cy));P.setXYZ(i,Math.sin(a)*r,y,Math.cos(a)*r)}g.computeVertexNormals();return g};
  // puerta: arco de ramas trenzadas y luz adentro
  const an=tipo?.36:.3,al=.5;{const g=new THREE.PlaneGeometry(2,2,12,16),P=g.attributes.position;for(let i=0;i<P.count;i++){const v=P.getY(i)*.5+.5;P.setXY(i,P.getX(i)*an*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,v-.45)/.55,2))),-.52+v*(al*2))}
    L.push([frente(g,0,-.3,0,.02),0xffc070,null,(p,u,v)=>1.5-.75*Math.abs(u-.5)*2+.25*(1-v)])}
  const arco=(cx,cy,w,h,r)=>{for(const o of[0,2.1,4.2]){const p=[];for(let i=0;i<=30;i++){const a=i/30*6.283-Math.PI/2,x=Math.cos(a)*w,y=cy+(Math.sin(a)<0&&h>w?Math.max(-.5/al,Math.sin(a)*1.5):Math.sin(a))*h,R=capullo(y)+.02+Math.cos(a*7+o)*r*.8,b=cx+(x+Math.sin(a*7+o)*r*.8)/Math.max(.3,capullo(cy));p.push(V(Math.sin(b)*R,y,Math.cos(b)*R))}L.push([taper(p,r,r,{seg:Math.round(60*q),rad:5}),0x8a7c7c])}};
  arco(0,-.32,an+.03,.5,.028);
  for(const[x,z]of[[-.1,.03],[.12,.03]])L.push([frente(new THREE.BoxGeometry(.022,.92,.02,1,10,1).translate(x,0,0),0,-.32,0,z),0x4a3a34]);L.push([frente(new THREE.BoxGeometry(an*1.9,.022,.02,10,1,1),0,-.28,0,.035),0x4a3a34]);
  // ventanas redondas
  for(const[a,y,r]of[[.95,.2,.15],[-.88,.36,.12]]){const g=new THREE.CircleGeometry(r,16);L.push([frente(g,a,y,0,.02),0xffc070,null,1.15]);arco(a,y,r+.012,r+.012,.018);for(const w of[0,1])L.push([frente(new THREE.BoxGeometry(w?r*2:.016,w?.016:r*2,.014,6,6,1),a,y,0,.032),0x4a3a34])}
  // techo de alas: tres vueltas de láminas que caen, con el borde oscuro
  const tj=(w,l,cae)=>{const g=new THREE.PlaneGeometry(2,1,LIGERO?8:18,LIGERO?8:16),P=g.attributes.position;for(let i=0;i<P.count;i++){const u=P.getX(i),v=.5-P.getY(i),k=w*Math.pow(Math.sin(Math.PI*Math.min(1,.12+v*.8)),.6);P.setXYZ(i,u*k,-cae*v*v-.09*u*u*k*4*v+.02*Math.cos(u*9)*v,v*l)}g.computeVertexNormals();return g};
  for(const[y,n,w,l,cae,f]of[[.42,11,.33,.62,.5,0],[.74,9,.3,.6,.46,.35],[1.0,7,.24,.5,.42,.1]])for(let i=0;i<n;i++){const a=(i+f+rr(-.1,.1))/n*6.283,r=capullo(y)*.86;L.push([tj(w,l*rr(.92,1.1),cae),(p,u,v)=>{const o=Math.hypot((u-.5)*1.5,v-.42),k=v<.1||Math.abs(u-.5)>.43?.4:o<.07?.16:o<.14?.95:.62+.25*v;return o<.14&&o>.07?[.8,.6,.32]:[k*.92,k*.88,k]},coloca(Math.sin(a)*r,y,Math.cos(a)*r,rr(-.05,.08),a,rr(-.06,.06)),.03])}
  // corredor de tablas con su baranda de soga
  for(let i=-4;i<=4;i++)L.push([new THREE.BoxGeometry(.13,.035,.5-.03*Math.abs(i)*Math.abs(i)*.5),i%2?0x6a5a58:0x7c6a62,coloca(i*.14,-.85,.92-.018*i*i,0,0,rr(-.02,.02))]);
  for(const i of[-1,1])for(const[x,z]of[[.3,1.12],[.56,.9]])L.push([new THREE.CylinderGeometry(.014,.018,.34,6),0x6a5a58,coloca(i*x,-.68,z)]);for(const i of[-1,1])L.push([taper([V(i*.3,-.53,1.12),V(i*.44,-.58,1.03),V(i*.56,-.53,.9),V(i*.72,-.5,.62)],.011,.011,{seg:10,rad:5}),0xd8d0d4]);
  for(const i of[-1,1])L.push([taper([V(i*.42,-.87,.95),V(i*.3,-1.02,.55),V(i*.1,-1.12,.12)],.03,.02,{seg:10,rad:5}),0x6a5a58]);
  if(!tipo){for(const i of[-1,1])L.push([new THREE.CylinderGeometry(.009,.009,1.3,5),0xcac2c8,coloca(i*.13,-1.5,1.13)]);for(let i=0;i<6;i++)L.push([new THREE.CylinderGeometry(.013,.013,.3,5),0x7c6a62,coloca(0,-1.02-i*.2,1.13,0,0,Math.PI/2)])}
  // hebras sueltas abajo, y el cabo del que cuelga
  for(let i=0;i<7;i++){const a=i*2.4,r=.1+.05*i;L.push([taper([V(Math.cos(a)*r*1.3,-1.0,Math.sin(a)*r*1.3),V(Math.cos(a)*r*.9,-1.3,Math.sin(a)*r*.8),V(Math.cos(a)*r*.8+.03,-1.55-.07*i,Math.sin(a)*r*.7)],.014,.002,{seg:9,rad:4}),0xd6d2de,null,.08])}
  for(const o of[0,2.1,4.2]){const p=[];for(let i=0;i<=24;i++){const y=1.12+i/24*(tipo?.9:3.4),a=y*7+o,r=.05+.1*Math.exp(-(y-1.12)*7);p.push(V(Math.cos(a)*r,y,Math.sin(a)*r))}L.push([taper(p,.036,.03,{seg:Math.round(70*q),rad:5}),0xc6c0cc])}
  return empaca(L)}

/* ---------- lo que cuelga y lo que vuela se calcula en la tarjeta ---------- */
const MECIDO=`uniform float t,ra;vec3 mecido(vec3 p,float l,float f){vec2 a=vec2(.045*sin(t*1.25+f)+ra*(.13+.09*sin(t*2.7+f*1.7)),.04*cos(t*1.05+f*2.3));float y=-p.y;return vec3(p.x*cos(a.x)+y*sin(a.x),-y*cos(a.x)*cos(a.y)+p.x*sin(a.x),p.z+y*sin(a.y));}`;
function faroles(s,tiempo,rafa,L){ // L: [x, y del cabo, z, largo, tamaño, tono]
  const M=[];M.push([loft([[-.17,.02,.02],[-.14,.075,.075],[-.04,.118,.118],[.05,.105,.105],[.13,.05,.05],[.17,.012,.012]],'y',{seg:16,rows:14,deform:(p,a)=>{const k=1+.05*Math.sin(p.y*90+a);p.x*=k;p.z*=k}}),0xffffff,null,1]);
  for(let i=0;i<5;i++){const a=i*1.2566;M.push([taper([V(Math.cos(a)*.03,.17,Math.sin(a)*.03),V(Math.cos(a)*.125,.0,Math.sin(a)*.125),V(Math.cos(a)*.03,-.17,Math.sin(a)*.03),V(0,-.24,0)],.007,.005,{seg:10,rad:4}),0x3a2c2a])}
  const N=L.length,A=new Float32Array(N*4),B=new Float32Array(N*3);L.forEach(([x,y,z,l,e,k=1],i)=>{A.set([x,y,z,x*3.1+z*1.7],i*4);B.set([l,e,k],i*3)});
  const arma=(g0,mat)=>{const g=new THREE.InstancedBufferGeometry();for(const k in g0.attributes)g.setAttribute(k,g0.attributes[k]);g.setIndex(g0.index);g.setAttribute('a',new THREE.InstancedBufferAttribute(A,4));g.setAttribute('b',new THREE.InstancedBufferAttribute(B,3));g.instanceCount=N;const m=new THREE.Mesh(g,mat);m.frustumCulled=false;s.add(m);return m},un={t:tiempo,ra:rafa,esp:AURORA.esp};
  arma(empaca(M),new THREE.ShaderMaterial({uniforms:un,vertexShader:'attribute vec4 a;attribute vec3 b,color;attribute float br;varying vec3 c,p0;varying float k,f;'+MECIDO+'void main(){c=color;k=br*b.z;f=a.w;p0=position;vec3 p=position*b.y;p.y-=b.x;gl_Position=projectionMatrix*viewMatrix*vec4(a.xyz+mecido(p,b.x,a.w),1.);}',
    fragmentShader:'uniform float t,esp;varying vec3 c,p0;varying float k,f;void main(){float q=.86+.09*sin(t*3.1+f*3.)+.06*sin(t*7.3+f*5.),r=1.-smoothstep(.0,.16,length(p0*vec3(1.,.8,1.)+vec3(.02*sin(t*2.+f),.03+.03*sin(t*1.3+f),0.)));vec3 l=mix(vec3(1.15,.5,.13),vec3(2.5,1.7,.8),r*.5+.35*(1.-smoothstep(0.,.13,abs(p0.y))))*q*(.84+.16*sin(p0.y*95.+atan(p0.z,p0.x)*2.));gl_FragColor=vec4(k>.01?l*k*(1.-.6*esp):c*vec3(.05,.035,.03),1.);}'}));
  arma(new THREE.CylinderGeometry(.004,.004,1,4).translate(0,-.5,0),new THREE.ShaderMaterial({uniforms:un,vertexShader:'attribute vec4 a;attribute vec3 b;'+MECIDO+'void main(){vec3 p=position;p.y*=b.x-.15*b.y;gl_Position=projectionMatrix*viewMatrix*vec4(a.xyz+mecido(p,b.x,a.w),1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.16,.16,.2,1.);}'}));
  const h=arma(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{...un,m:{value:T.glow}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute vec4 a;attribute vec3 b;varying vec2 u;varying float k;'+MECIDO+'void main(){u=uv;k=b.z*(.9+.1*sin(t*3.1+a.w*3.));vec4 c=viewMatrix*vec4(a.xyz+mecido(vec3(0.,-b.x,0.),b.x,a.w),1.);c.xy+=position.xy*b.y*.85;c.z+=.12;gl_Position=projectionMatrix*c;}',fragmentShader:'uniform sampler2D m;uniform float esp;varying vec2 u;varying float k;void main(){gl_FragColor=vec4((1.-.7*esp)*vec3(1.,.5,.16)*texture2D(m,u).a*.24*k,1.);}'}));h.renderOrder=3}
// Polillas de luz. Cada una ronda su sitio; por ratos se juntan en un río que sube alrededor del árbol, y con un golpe fuerte salen disparadas
const VUELO=`attribute vec4 a;attribute vec4 b;uniform float t,esp,jun,sx;varying float br;
  vec3 senda(float u){float k=min(1.,u/.55),j=max(0.,(u-.55)/.45),c=.75+j*8.;vec3 p=vec3(mix(-11.5,5.3,k),1.75+.65*sin(k*8.)+.5*k,mix(-2.6,-9.4,k*k));return u<.55?p:vec3(2.7+3.55*cos(c),2.25+.65*sin(8.)+j*7.5,-12.+3.8*sin(c));}
  vec3 vuelo(float T){float f=a.w*6.2832;vec3 o=vec3(sin(T*b.x+f)+.45*sin(T*b.x*2.3+f*3.),.6*sin(T*b.x*1.4+f*5.)+.25*sin(T*b.x*3.3+f),cos(T*b.x*.9+f*2.)+.4*sin(T*b.x*2.7+f*4.))*b.y,p=a.xyz+o;
    float u=fract(a.w*7.31+T*.032),J=smoothstep(a.w*.45,a.w*.45+.55,jun);vec3 q=senda(u)+vec3(sin(T*1.7+f*9.),sin(T*2.1+f*4.),cos(T*1.3+f*7.))*(.22+.34*fract(a.w*31.));p=mix(p,q,J);br=mix(1.,smoothstep(0.,.05,u)*smoothstep(1.,.88,u),J);
    vec3 d=p-vec3(sx,1.1,0.);float D=length(d);p+=(d/max(D,.1)+vec3(0.,.45,0.))*esp*(1.6+3.4*fract(a.w*13.))*exp(-D*.05);p.y=max(p.y,.1);return p;}`;
function polillas(s,tiempo,H){ // H: [x, y, z, radio] sitios que rondan
  const N=LIGERO?55:120,A=new Float32Array(N*4),B=new Float32Array(N*4);for(let i=0;i<N;i++){const h=H[i%H.length];A.set([h[0],h[1],h[2],(i*.618034)%1],i*4);B.set([rr(.55,1.35),h[3]*rr(.45,1.25),rr(.032,.062)*(i%11===0?1.7:1),rr(15,24)],i*4)}
  const un={t:tiempo,...AURORA},arma=(g0,mat,o)=>{const g=new THREE.InstancedBufferGeometry();for(const k in g0.attributes)g.setAttribute(k,g0.attributes[k]);g.setIndex(g0.index);g.setAttribute('a',new THREE.InstancedBufferAttribute(A,4));g.setAttribute('b',new THREE.InstancedBufferAttribute(B,4));g.instanceCount=N;const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=o;s.add(m)};
  // dos alas que baten; x: a lo ancho, y: hacia delante
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0,0,-1,0,-1,-1,0,-1,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3,4,6,5,4,7,6]);
  arma(g,new THREE.ShaderMaterial({uniforms:un,side:THREE.DoubleSide,transparent:true,depthWrite:false,vertexShader:VUELO+`varying vec2 u;void main(){u=position.xy;vec3 p=vuelo(t),d=vuelo(t+.06)-p;vec3 F=normalize(d+vec3(.0001,.001,.0)),X=normalize(cross(F,vec3(0.,1.,.25))),Y=cross(X,F);
      float w=.25+.95*sin(t*b.w*(1.+.5*esp)+a.w*50.);p+=(X*position.x*cos(w)+Y*abs(position.x)*sin(w)+F*position.y*.8)*b.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:'varying vec2 u;varying float br;void main(){float x=abs(u.x),y=u.y,f=x-(.95*smoothstep(-.35,.75,y)*smoothstep(1.,.72,y+.0*x)+.0),g=x-.7*sqrt(max(0.,1.-pow((y+.42)/.5,2.)));float d=min(max(f,-y-.2),g),a=smoothstep(.06,-.06,d);a=max(a,smoothstep(.12,.05,x)*step(abs(y),.6));if(a*br<.02)discard;vec3 c=mix(vec3(2.4,1.75,.85),vec3(1.5,1.35,1.05),x);c*=1.-.45*smoothstep(.12,.05,abs(d+.16));gl_FragColor=vec4(c,a*br);}'}),4);
  arma(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{...un,m:{value:T.glow}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:VUELO+'varying vec2 u;void main(){u=uv;vec4 c=viewMatrix*vec4(vuelo(t),1.);c.xy+=position.xy*b.z*2.6;gl_Position=projectionMatrix*c;}',fragmentShader:'uniform sampler2D m;varying vec2 u;varying float br;void main(){gl_FragColor=vec4(vec3(1.,.66,.26)*texture2D(m,u).a*.34*br,1.);}'}),3)}
// Polillas grandes, quietas sobre la corteza y los techos: abren y cierran las alas despacio
function lunas(s,tiempo,L){ // L: [x, y, z, giro x, giro y, giro z, tamaño]
  const g=new THREE.BufferGeometry(),P=[],U=[],I=[],K=6;for(const l of[-1,1])for(let i=0;i<=K;i++)for(const y of[-1,1]){P.push(l*i/K,y,0);U.push(i/K,y*.5+.5)}for(let k=0;k<2;k++)for(let i=0;i<K;i++){const b=k*(K+1)*2+i*2;I.push(b,b+1,b+2,b+1,b+3,b+2)}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(P.length).map((v,i)=>i%3===2?1:0),3));g.setIndex(I);
  const m=new THREE.MeshStandardMaterial({map:aparte(texAla),alphaTest:.5,side:THREE.DoubleSide,roughness:1,emissive:0xffffff,emissiveIntensity:.3});m.emissiveMap=m.map;
  m.onBeforeCompile=c=>{c.uniforms.t=tiempo;c.uniforms.esp=AURORA.esp;c.vertexShader='uniform float t,esp;\n'+c.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;{float f=instanceMatrix[3].x*3.7+instanceMatrix[3].y*2.1,w=.12+.5*pow(.5+.5*sin(t*.9+f),3.)+esp*(.4+.6*sin(t*26.+f));float x=abs(position.x);transformed.x*=cos(w);transformed.z+=x*sin(w)+.03;}')};
  const q=new THREE.InstancedMesh(g,m,L.length),d=new THREE.Object3D();L.forEach(([x,y,z,a,b,c,e],i)=>{d.position.set(x,y,z);d.rotation.set(a,b,c,'YXZ');d.scale.setScalar(e);d.updateMatrix();q.setMatrixAt(i,d.matrix)});q.frustumCulled=false;s.add(q)}

function frondas(s,L,tiempo,rafa,brillo=1){ // L: [posición, hacia fuera, tamaño, tono]
  const a=new THREE.PlaneGeometry(1,1),g=new THREE.BufferGeometry(),P=[...a.attributes.position.array],U=[...a.attributes.uv.array],b=a.clone().rotateY(Math.PI/2);P.push(...b.attributes.position.array);U.push(...U);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(24).map((v,i)=>i%3===1?1:0),3));g.setIndex([0,2,1,2,3,1,4,6,5,6,7,5]);
  const D=new Float32Array(L.length*3),m=new THREE.MeshStandardMaterial({map:frondas.t||(frondas.t=aparte(texFronda)),alphaTest:.4,side:THREE.DoubleSide,roughness:1,envMapIntensity:.8});
  m.onBeforeCompile=c=>{c.uniforms.t=tiempo;c.uniforms.ra=rafa;c.uniforms.uB={value:brillo};c.vertexShader='attribute vec3 fuera;uniform float t,ra;varying vec3 vF,vQ;\n'+c.vertexShader.replace('#include <defaultnormal_vertex>','vec3 transformedNormal=normalMatrix*normalize(fuera*vec3(1.,.6,1.)+vec3(0.,.42,.35));vF=fuera;').replace('#include <project_vertex>',`
      vec4 mvPosition=instanceMatrix*vec4(transformed,1.);{float q=instanceMatrix[3].x*1.3+instanceMatrix[3].y*.9;mvPosition.x+=.022*sin(t*1.1+q)+ra*(.05+.04*sin(t*4.1+q*2.7)+.02*sin(t*9.+q*5.));mvPosition.y+=.016*sin(t*1.6+q*1.9)+ra*.022*sin(t*5.3+q*3.);vQ=mvPosition.xyz;}
      mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
    c.fragmentShader='uniform float t,uB;varying vec3 vF,vQ;\n'+RUIDO_G+'\n'+c.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0')).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float o=n(vec2(vQ.x*.28-t*.1,vQ.z*.2+t*.03));totalEmissiveRadiance+=diffuseColor.rgb*mix(vec3(.07,.24,.17),vec3(.17,.1,.16),smoothstep(.35,.65,o))*uB*(.45+.8*max(0.,vF.y)+.5*max(0.,-vF.z));}')};
  const q=new THREE.InstancedMesh(g,m,L.length),d=new THREE.Object3D(),c=new THREE.Color();L.forEach(([p,f,e,k],i)=>{d.position.copy(p);d.rotation.set(rr(-.8,.8),rnd()*6.3,rr(2.2,4.1));d.scale.setScalar(e);d.updateMatrix();q.setMatrixAt(i,d.matrix);q.setColorAt(i,c.setRGB(k*.52*rr(.92,1),k*.6,k*.6*rr(.94,1.04)));f.toArray(D,i*3)});
  g.setAttribute('fuera',new THREE.InstancedBufferAttribute(D,3));q.frustumCulled=false;s.add(q);return q}
// Flores de cristal: tallo, hojas y pétalos tallados. Laten cuando pasa una polilla
function floresCristal(s,tiempo,rafa,L){ // L: [x, y, z, tamaño, color]
  const pe=(l,w)=>{const g=new THREE.CylinderGeometry(0,w,l*.62,5,1).translate(0,l*.31,0),h1=new THREE.CylinderGeometry(w,.004,l*.38,5,1).translate(0,-l*.19,0);return[g,h1].map(q=>{const r=q.toNonIndexed().translate(0,l*.38,0).scale(1,1,.55);r.computeVertexNormals();return r})},M=[];
  M.push([taper([V(0,0,0),V(.05,.35,.03),V(-.02,.72,0),V(0,1,.02)],.022,.014,{seg:9,rad:5}),0x5a7a80,null,.05]);
  for(const[n,l,w,ab,y,f]of[[6,.42,.075,.95,1,0],[5,.34,.06,.45,1.02,.5]])for(let i=0;i<n;i++)for(const g of pe(l,w))M.push([g,(p)=>{const k=Math.min(1,Math.hypot(p.x,p.z,(p.y-1))*2.4);return[.55+.45*(1-k),.8+.2*(1-k),1]},new THREE.Matrix4().compose(V(0,y,0),new THREE.Quaternion().setFromEuler(new THREE.Euler(ab+rr(-.12,.12),(i+f)/n*6.283,0,'YXZ')),V(1,1,1)),p=>.35+.65*Math.exp(-Math.hypot(p.x,p.y-1,p.z)*5)]);
  M.push([new THREE.IcosahedronGeometry(.05,0).toNonIndexed(),0xffe0a0,coloca(0,1.07,0),1.6]);for(const[a,y]of[[.4,.12],[2.5,.24],[4.4,.18]])for(const g of pe(.4,.05))M.push([g,0x78b0b0,new THREE.Matrix4().compose(V(0,y,0),new THREE.Quaternion().setFromEuler(new THREE.Euler(.8,a,0,'YXZ')),V(1,1,1)),.14]);
  const g=empaca(M),m=new THREE.MeshStandardMaterial({color:new THREE.Color(.42,.46,.6),vertexColors:true,roughness:.22,metalness:0,envMapIntensity:1.5,side:THREE.DoubleSide,transparent:!LIGERO,opacity:.93});
  m.onBeforeCompile=c=>{c.uniforms.t=tiempo;c.uniforms.ra=rafa;c.uniforms.esp=AURORA.esp;c.vertexShader='attribute float br;uniform float t,ra;varying float vB,vG;\n'+c.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vB=br;vG=instanceMatrix[3].x*1.9+instanceMatrix[3].z*2.3;float k=position.y*position.y*.05;transformed.x+=k*(sin(t*1.3+vG)+ra*(2.+1.4*sin(t*4.+vG*2.)));transformed.z+=k*cos(t*1.1+vG);}');
    c.fragmentShader='uniform float t,esp;varying float vB,vG;\n'+c.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float l=pow(.5+.5*sin(t*.7+vG),4.),fr=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.);totalEmissiveRadiance+=vColor*(vB*(.16+.5*l+.9*esp)+fr*.35);}')};
  const q=new THREE.InstancedMesh(g,m,L.length),d=new THREE.Object3D(),c=new THREE.Color();L.forEach(([x,y,z,e,k],i)=>{d.position.set(x,y,z);d.rotation.set(rr(-.2,.25),rnd()*6.3,rr(-.22,.22));d.scale.set(e,e*rr(.8,1.25),e);d.updateMatrix();q.setMatrixAt(i,d.matrix);q.setColorAt(i,c.set(k))});q.frustumCulled=false;s.add(q);return q}

/* ---------- la aldea ---------- */
function aldea(s,t,fl,tiempo){
  hazSeda();const M=UMBRIA3D,rafa={value:.2},oro=[1,.55,.18],telas=[],din=(g,m,p,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const q=mesh(g,m,p,x,y,z,rx,ry,rz);q.castShadow=!LIGERO;q.receiveShadow=false;return q};
  const suelo=materia('u_musgo',{rep:.34,tinte:0x5c6a66,extra:suAldea(tiempo),fl}),blanca=materia('u_corteza',{nativo:true,tinte:new THREE.Color(.85,.9,1.08),nk:1.5,extra:suBlanca(tiempo),fl}),roca=materia('roca',{rep:.6,brillo:.3,tinte:0x8a90a4,nieve:.75,capa:[.42,.5,.64],fl}),laja=materia('losa',{rep:.7,brillo:0,tinte:0x8c92a4,nieve:.3,capa:[.42,.5,.64],fl}),risco=materia('u_piedras',{tinte:0x8c94a4,nieve:.7,capa:[.42,.5,.64],fl}),
    madera=materia('tablas',{rep:.7,tinte:0x9a8c8c,fl}),oscura=materia('tablas',{rep:.7,tinte:0x5a4c4c,fl}),soga=materia('seda',{nativo:true,tinte:0xb4aebc,fl}),lana=materia('seda',{rep:2.2,tinte:0xa8a0c4,fl});
  { const g=new THREE.PlaneGeometry(44,21,LIGERO?130:250,LIGERO?74:140).rotateX(-Math.PI/2).translate(0,0,-6.5),P=g.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,altozano(P.getX(i),P.getZ(i)));g.computeVertexNormals();t.pon(g,suelo,0,0,0,0,0,0,{max:9}) }
  { const o=suelo.onBeforeCompile;suelo.onBeforeCompile=(c,g)=>{o(c,g);c.fragmentShader=c.fragmentShader.replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
material.specularF90=0.;material.specularColor=vec3(0.);`)} } // ni la tierra ni la nieve brillan
  blanca.userData.sinSombra=risco.userData.sinSombra=true;

  /* cielo, montañas y mar de nubes */
  const cl=new THREE.Mesh(new THREE.PlaneGeometry(190,70),new THREE.ShaderMaterial({uniforms:{t:tiempo},depthWrite:false,vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'varying vec3 w;uniform float t;'+BOREAL_G+'void main(){gl_FragColor=vec4(boreal(normalize(w-cameraPosition),t),1.);}'}));cl.position.set(0,8,-58);cl.renderOrder=-3;s.add(cl);
  nevados(s,tiempo);marDeNubes(s,tiempo);{const m=s.children[s.children.length-1].material;m.fragmentShader=m.fragmentShader.replace(/\}\s*$/,'float lu=dot(gl_FragColor.rgb,vec3(.3,.45,.25)),au=n(vec2(w.x*.07-t*.05,t*.03+c.y));gl_FragColor.rgb=lu*vec3(.36,.6,1.05)*.42+lu*mix(vec3(.02,.42,.24),vec3(.4,.08,.32),smoothstep(.35,.68,au))*.5;}')}

  /* el árbol: tronco, raíces y ramas que tapan medio cielo */
  const TX0=2.7,TZ0=-12,F=[],q1=LIGERO?.55:1;{ const r=1.75,h=11,ne=[...Array(8)].map((_,i)=>[.3+i*.785+rr(-.22,.22),rr(.7,1.25)]),y0=altozano(TX0,TZ0)-.9;
    const nervio=a=>{let k=0;for(const[b,f]of ne){const d=Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));k=Math.max(k,f*Math.exp(-d*d*8))}return k};
    const g=loft([[0,r,r],[h*.33,r*.82,r*.82,-.12],[h*.66,r*.72,r*.72,.25],[h,r*.62,r*.62,.8]],'y',{seg:Math.round(84*q1),rows:Math.round(90*q1),uv:[7,h*.5],deform:(p,a)=>{const f=Math.exp(-p.y*.85),tw=a+p.y*.16,k=1+f*(.12+1.05*nervio(a))+.16*Math.pow(nervio(tw),1.5)*(1-f)+.12*(ruido3(Math.cos(a)*1.7,p.y*.45,Math.sin(a)*1.7)-.5);p.x*=k;p.z*=k}});const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i),u.getX(i));t.pon(g,blanca,TX0,y0,TZ0);t.huella(TX0,TZ0,r*2,.7);
    for(const[a,f]of ne){if(Math.sin(a)<-.45)continue;const w=rr(-.6,.6),lr=r*(1.5+1.1*f),p=[.7,1.15,1.7,2.4,3.1].map((d,i)=>{const b=a+w*i*.16,X=TX0+Math.cos(b)*r*d*(.6+.4*f),Z=TZ0+Math.sin(b)*r*d*(.6+.4*f);return V(X,altozano(X,Z)+[.95,.42,.2,.1,-.3][i]*r*.5,Z)});t.pon(taper(p,r*.3*f,r*.05,{seg:Math.round(30*q1),rad:LIGERO?7:12,rough:.05}),blanca,0,0,0,0,0,0,{uv:[2,lr*.7]});for(const i of[1,2,3])t.huella(p[i].x,p[i].z,r*.5,.5)} }
  // rama con hijas; al final, los ramitos de hojas
  const ho=(p,e=1,k=1,c=V(TX0,3.2,TZ0+2))=>{const f=p.clone().sub(c).multiply(V(.5,1,.5)).normalize();F.push([p,f,rr(.6,1)*e,rr(.55,.95)*k*(.75+.25*suav(-.6,.7,f.y))])};
  const rama=(p,a,b,niv,e=1,k=1)=>{const c=new THREE.CatmullRomCurve3(p),L=c.getLength();t.pon(taper(p,a,b,{seg:Math.max(5,Math.round(L*(a>.15?6:4)*q1)),rad:a>.15?(LIGERO?8:14):LIGERO?4:6,rough:a>.15?.035:.05}),blanca,0,0,0,0,0,0,{uv:[Math.max(1,Math.round(a*7)),L*.6]});
    if(niv>0){const n=Math.max(2,Math.round(L*(niv>1?1.15:1.5)*(LIGERO?.7:1)));for(let i=0;i<n;i++){const u=.22+.78*(i+rnd())/n,q=c.getPointAt(Math.min(1,u)),T1=c.getTangentAt(Math.min(1,u)),l=Math.min(2.4,L*rr(.24,.42))*(1.2-u*.5),d=T1.clone().multiplyScalar(.55).add(V(rr(-.7,.7),rr(-.35,.6),rr(-.7,.7))).normalize(),r=Math.max(.012,(a+(b-a)*u)*.5);
        rama([q,q.clone().addScaledVector(d,l*.5).add(V(0,.08*l,0)),q.clone().addScaledVector(d,l).add(V(0,-.1*l,0))],r,r*.3,niv-1,e,k)}}
    if(niv<2){const n=Math.ceil(L*(LIGERO?2.1:4.2));for(let i=0;i<n;i++)ho(c.getPointAt(.25+.75*(i+rnd())/n).add(V(rr(-.16,.16),rr(-.26,.1),rr(-.16,.16))),e*(niv?.8:1),k)}};
  rama([V(1.9,3.5,-11.3),V(-.6,5.25,-10.2),V(-3.8,5.55,-9),V(-7.4,5.7,-8.2)],.62,.14,2);rama([V(3.6,3.7,-11.2),V(5.6,5.1,-9.8),V(8.2,5.2,-8.4),V(11,5.3,-7.6)],.56,.13,2);
  rama([V(2.6,4.4,-10.9),V(1.8,5.4,-8.6),V(-.3,5.05,-6.6),V(-2.8,4.75,-5.6)],.42,.08,2,.85);rama([V(3.2,4.6,-10.9),V(4.4,5.3,-8.4),V(6,4.75,-6.2),V(7.6,4.6,-5)],.4,.08,2,.85);
  rama([V(1.7,3.8,-12.6),V(-2.6,6.6,-14.6),V(-7.4,6.9,-16),V(-12.5,6.6,-17)],.62,.16,2,1.4,.72);rama([V(3.9,4.4,-12.6),V(7.6,5.8,-14.4),V(12.4,6.4,-15.4)],.6,.16,2,1.4,.72);rama([V(2.4,6,-12),V(.6,7.4,-12),V(-2,8,-11.6)],.5,.14,2,1.2,.8);rama([V(3.4,6,-12),V(5.4,7.2,-11.6),V(8,7.6,-11.2)],.5,.14,2,1.2,.8);
  // ramas que lloran: hilos largos de hojas que bajan de lo alto
  { for(const[x,y,z,l,n]of[[-7.6,5.9,-8.3,2.5,4],[-5,5.75,-8.7,1.5,3],[-.6,5.2,-6.7,1.1,3],[1.7,5.5,-8.4,1.0,3],[4.4,5.4,-8.2,1.2,3],[6.1,5,-6.4,1.4,3],[7.6,4.9,-5.1,1.5,3],[9.4,5.4,-8,1.9,3],[11,5.4,-7.6,2.6,3],[-10,6.2,-9,3.2,3],[-7,7.2,-16,2,3],[7.6,6.2,-14,1.6,3]])for(let j=0;j<n;j++){const X=x+rr(-.6,.6),Z=z+rr(-.4,.4),L1=l*rr(.55,1.1),p=[V(X,y+.3,Z),V(X+rr(-.06,.06),y-L1*.5,Z),V(X+rr(-.12,.12),y-L1,Z)];t.pon(taper(p,.016,.004,{seg:6,rad:4}),blanca,0,0,0,0,0,0,{uv:[1,2]});const m=Math.ceil(L1*(LIGERO?5:10));for(let i=0;i<m;i++){const q=(i+rnd())/m;ho(V(X+rr(-.09,.09),y+.2-(L1+.25)*q,Z+rr(-.09,.09)),.62*(1.1-.45*q),.95)}} }
  frondas(s,F,tiempo,rafa);
  // escalera de tablas que sube en espiral por el tronco
  const fa=[];for(let i=0;i<19;i++){const a=2.45-i*.125,y=1.05+i*.23,R=1.9-.03*i;t.en(TX0+Math.cos(a)*R,y,TZ0+Math.sin(a)*R,{ry:-a},()=>{t.pon(new THREE.BoxGeometry(1,.06,.24),madera,.18,0,0,rr(-.03,.03),rr(-.06,.06),rr(-.03,.03),{suelta:1});t.pon(taper([V(-.35,-.42,0),V(.1,-.22,0),V(.52,-.04,0)],.035,.025,{seg:6,rad:5}),oscura);if(i%3===1){t.pon(new THREE.CylinderGeometry(.022,.028,.85,6),oscura,.6,.42,0)}});if(i===7){const p=V(TX0+Math.cos(a)*(R+.62),y+.86,TZ0+Math.sin(a)*(R+.62));fa.push([p.x,p.y+.06,p.z,.14,.62,1])}}

  /* casas: [x, y, z, tamaño, giro, cuánto se mece, luz]. Donde no vive ninguna polilla, están a oscuras */
  const CS=[[-3.5,2.75,-9.7,.86,.18,1,1],[-6.7,3.1,-10.6,.8,.42,1,.85],[-.2,2.9,-15.5,.8,.05,1,.8],[6.95,2.85,-9.3,.9,-.3,1,1],[10,2.5,-11.5,.95,-.5,1,.08],[-9.8,1.7,-15,1.05,.5,1,.75],[-5.2,.7,-18,1,.1,1,.6],[5.9,5.6,-12.8,.8,-.25,1,.9],[-13.5,3.9,-17.5,1.05,.55,1,.7],[13.5,1.6,-15.5,1.1,-.5,1,.65],[-.9,5.9,-13,.75,.1,1,.08]],
    CT=[[-5.35,1.32,-5.75,1.22,.36,0,1.05],[8.75,1.12,-5.7,1.12,-.42,0,.05]];
  const mC=new THREE.MeshStandardMaterial({color:new THREE.Color(.23,.25,.34),map:TX.seda,normalMap:TX.seda_n,vertexColors:true,roughness:.92,side:THREE.DoubleSide,envMapIntensity:.8});mC.normalScale.set(.45,.45);
  mC.onBeforeCompile=c=>{c.uniforms.t=tiempo;c.uniforms.esp=AURORA.esp;c.vertexShader='attribute float br,enc;varying float vB,vE;\n'+c.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=br;vE=enc;');
    c.fragmentShader='uniform float t,esp;varying float vB,vE;\n'+c.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float f=.9+.07*sin(t*2.3+vE*40.)+.05*sin(t*5.9+vE*70.);totalEmissiveRadiance+=(diffuseColor.rgb/diffuse)*vB*vE*f*mix(vec3(1.05,.5,.17),vec3(1.9,.98,.34),smoothstep(.7,1.4,vB))*(1.-.5*esp);}')};
  const pone9=(l,tipo)=>{const g=aparte(()=>casaSeda(tipo)),m=new THREE.InstancedMesh(g,mC,l.length);g.setAttribute('enc',new THREE.InstancedBufferAttribute(new Float32Array(l.map(c=>c[6])),1));m.castShadow=false;m.frustumCulled=false;s.add(m);return m},mCS=pone9(CS,0),mCT=pone9(CT,1),dq=new THREE.Object3D(),pivo=V(0,3.4,0);
  const mece=k=>{CS.forEach(([x,y,z,e,g],i)=>{const f=i*1.9,a=.022*Math.sin(k*.7+f)+rafa.value*(.03+.025*Math.sin(k*1.3+f)),b=.018*Math.sin(k*.57+f*2);dq.rotation.set(b,g+.05*Math.sin(k*.31+f),a,'YXZ');dq.scale.setScalar(e);dq.position.copy(pivo).multiplyScalar(-e).applyEuler(dq.rotation).add(V(x,y+3.4*e,z));dq.updateMatrix();mCS.setMatrixAt(i,dq.matrix)});mCS.instanceMatrix.needsUpdate=true};
  CT.forEach(([x,y,z,e,g],i)=>{dq.position.set(x,y+altozano(x,z)*.5,z);dq.rotation.set(-.03,g,i?-.07:.03,'YXZ');dq.scale.setScalar(e);dq.updateMatrix();mCT.setMatrixAt(i,dq.matrix);t.huella(x,z,1.25,.8);t.huella(x+Math.sin(g)*1.1,z+Math.cos(g)*1.1,.7,.5)});mece(0);
  for(const[x,y,z,e,g,,k]of[...CS,...CT])if(k>.3&&z>-13)t.luz(x+Math.sin(g)*1.3*e,y-.3*e,z+Math.cos(g)*1.3*e,oro,7*k,4.4);
  // la casa de Emma: escalones de tronco, zapatos de cuatro tamaños en la puerta (los suyos no están) y leña
  t.en(-5.35,0,-5.75,{ry:.36},()=>{for(const[z,h,r]of[[1.62,.2,.3],[1.98,.09,.33]])t.pon(new THREE.CylinderGeometry(r,r*1.06,h+.3,12),oscura,.05,h/2-.1,z);for(const y of[0,1])for(let i=0;i<5-y;i++)t.pon(taper([V(-.3,0,0),V(.3,0,0)],.07,.065,{seg:3,rad:8}),oscura,-1.6,.09+y*.12,.62+i*.145+y*.07)});
  { const zap=(x,y,z,g,e,c)=>t.en(x,y,z,{ry:g,s:e},()=>{for(const l of[-1,1])t.pon(loft([[-.12,.03,.035,l*.055,.035],[-.08,.045,.05,l*.055,.045],[0,.042,.04,l*.055,.035],[.09,.048,.03,l*.055,.026],[.14,.02,.012,l*.055,.02]],'z',{seg:12,rows:12}),c,0,0,0,0,l*.08)}),z0=.29;for(const[x,e,c]of[[-.42,1.5,oscura],[-.12,1.25,lana],[.18,1,oscura],[.42,.72,lana]]){const p=V(-5.35,0,-5.75).add(V(x,0,1.18).applyEuler(new THREE.Euler(0,.36,0)));zap(p.x,z0,p.z,.36+rr(-.2,.2),e,c)} }

  /* faroles: en las ramas, en sogas de casa a casa y en varas junto al sendero */
  const cuerda=(A,B,cae,n,e,l=.3)=>{const f=q=>V(A.x+(B.x-A.x)*q,A.y+(B.y-A.y)*q-cae*4*q*(1-q),A.z+(B.z-A.z)*q),p=[...Array(9)].map((_,i)=>f(i/8));t.pon(taper(p,.012,.012,{seg:LIGERO?14:28,rad:4}),soga,0,0,0,0,0,0,{uv:[1,8]});for(let i=0;i<n;i++){const q=f((i+.6)/(n+.2));fa.push([q.x,q.y,q.z,l*rr(.6,1.3),e*rr(.85,1.15),1])}};
  cuerda(V(-5.4,3.15,-5.6),V(-1.2,3.9,-6.4),.55,3,.8);cuerda(V(-1.2,3.9,-6.4),V(3.4,3.5,-9.4),.5,2,.85);cuerda(V(4.2,3.3,-9.6),V(8.75,2.9,-5.9),.55,3,.85);
  for(const[x,y,z,l,e]of[[-1.9,4.4,-7.6,1.1,1.05],[-7.9,4.9,-8.4,1.7,1],[4.9,4.7,-7.6,1.35,1.05],[9.9,4.7,-7.7,1.5,1],[-10.6,5,-9.4,2.2,1]])fa.push([x,y,z,l,e,1]);
  const vara=(x,z,h,g,e=1.1)=>{const y=altozano(x,z);t.pon(taper([V(0,-.15,0),V(.03,h*.55,0),V(.02,h*.92,0),V(.16,h*1.02,0),V(.34,h*.95,0)],.036,.016,{seg:16,rad:6,rough:.05}),blanca,x,y,z,0,g,0,{uv:[1,2]});const p=V(.33,0,0).applyEuler(new THREE.Euler(0,g,0));fa.push([x+p.x,y+h*.95,z+p.z,.3,e,1]);t.huella(x,z,.16,.5)};
  vara(-3.55,-4.15,1.75,.3);vara(3.75,-4.6,1.8,2.7);vara(6.9,-3.7,1.65,2.9);vara(10.6,-4.2,1.7,2.8);
  faroles(s,tiempo,rafa,fa);for(const[x,y,z,l,e]of fa)if(z>-10)t.luz(x,y-l,z,oro,3.1*e,3.4);

  /* sendero de lajas hasta el árbol, y el corro de piedras donde bailaban en el solsticio */
  const S=[1,2,3,4].map(sillar);for(const[x,z,e]of[[-3.9,-3.35,.5],[-3.1,-3.1,.44],[-2.35,-3.4,.5],[-1.5,-3.65,.52],[-.7,-4.1,.46],[-.1,-4.7,.52],[.35,-5.4,.5],[.75,-6.15,.54],[1.1,-7.0,.5],[1.4,-7.9,.56],[3,-3.5,.48],[2.2,-3.9,.5],[1.4,-4.4,.46],[4,-3.3,.5],[5,-3.4,.46],[6,-3.2,.5],[-6.2,-3.4,.46]]){t.pon(S[Math.abs(Math.round(x*5))%4],laja,x,altozano(x,z)+.015,z,rr(-.04,.04),rnd()*6,rr(-.04,.04),{s:[e*1.25,.12,e*.9],max:3,suelta:1});t.huella(x,z,e*.55,.35)}
  /* telar con la labor a medias */
  t.en(2.55,altozano(2.55,-5.2),-5.25,{ry:-.3},()=>{for(const l of[-1,1]){t.pon(taper([V(l*.62,-.1,0),V(l*.6,.9,-.04),V(l*.58,1.72,-.1)],.045,.034,{seg:10,rad:7,rough:.05}),blanca);t.pon(taper([V(l*.62,.7,-.02),V(l*.64,-.05,-.5)],.028,.028,{seg:5,rad:6}),blanca);t.huella(l*.6,0,.22,.5)}for(const y of[.3,1.6])t.pon(new THREE.CylinderGeometry(.034,.034,1.4,9),madera,0,y,.02,0,0,Math.PI/2);t.pon(new THREE.BoxGeometry(.36,.035,.05),madera,.2,1.0,.09,0,0,.12);
    t.pon(loft([[0,.17,.17],[.03,.18,.18],[.3,.16,.16],[.33,.17,.17]],'y',{seg:16,rows:10}),oscura,-.95,0,.25);for(const[x,z,k]of[[-1,.2,.09],[-.88,.3,.08],[-.95,.36,.07]])t.pon(new THREE.IcosahedronGeometry(k,2),lana,x,.36,z)});
  { const m=contraluz(new THREE.MeshStandardMaterial({color:0x8c8880,map:aparte(texTelar),transparent:false,alphaTest:.4,roughness:1,side:THREE.DoubleSide}),.4),q=din(cloth(.54,.54,1.28,.1,.01,10,12,5),m,s,2.55,altozano(2.55,-5.2)+1.58,-5.22,0,Math.PI-.3,0);q.scale.z=-1;q.castShadow=false;telas.push([q,1.3,.03]) }
  /* cuna de capullo que se mece sola */
  const cu=new THREE.Group();{ const x=-1.75,z=-5.35,y=altozano(x,z);t.pon(taper([V(-.5,-.1,0),V(-.42,.9,0),V(0,1.32,0),V(.42,.9,0),V(.5,-.1,0)],.035,.035,{seg:24,rad:7,rough:.04}),blanca,x,y,z,0,.25,0,{uv:[1,4]});for(const l of[-.45,.45])t.huella(x+l,z,.2,.5);t.huella(x,z,.4,.4);
    const g=empaca([[loft([[-.4,.02,.02],[-.34,.12,.12],[-.1,.21,.2],[.15,.2,.19],[.36,.1,.11],[.42,.02,.03]],'z',{seg:22,rows:22,uv:[2,2],deform:(p,a)=>{if(p.y>.04&&p.z>-.16)p.y=.04-(p.y-.04)*.55}}),0xf0ecf4,null,.12],[new THREE.SphereGeometry(.1,14,10).scale(1,.42,.7),0xc4b8e0,coloca(0,-.02,-.22)],[loft([[-.05,.15,.05],[.12,.17,.06],[.3,.1,.05]],'z',{seg:14,rows:8}),0x6c78b4,coloca(0,-.05,.02)],...[-1,1].map(l=>[taper([V(l*.05,.86,0),V(l*.12,.3,-.2),V(l*.14,.06,-.28)],.007,.007,{seg:8,rad:4}),0xc8c2d0]),...[-1,1].map(l=>[taper([V(l*.05,.86,0),V(l*.12,.3,.2),V(l*.13,.04,.26)],.007,.007,{seg:8,rad:4}),0xc8c2d0])]);
    g.setAttribute('enc',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(.8),1));const m=din(g,mC,cu,0,-.86,0,0,1.2,0);cu.position.set(x,y+1.3,z);cu.rotation.y=.25;s.add(cu) }

  /* borde de la terraza, peñas y piedras */
  { const R=[0,1,2,3].map(()=>piedra(LIGERO?3:4));for(let x=-13;x<14;x+=.8){const z=orilla(x),e=rr(.4,.8);if(z<-13)continue;t.pon(R[Math.abs(Math.round(x*3))%4],roca,x+rr(-.2,.2),altozano(x,z+.4)+rr(-.25,.02),z+rr(-.05,.25),rnd()*3,rnd()*6,0,{s:[e*1.3,e*rr(.7,1.1),e],suelta:1,max:3});t.pon(R[Math.abs(Math.round(x*5))%4],roca,x,-1.2,z-.25,rnd()*3,rnd()*6,0,{s:[1,1.2,.8],suelta:1,tono:.55,max:3})}
    for(const[n,x,z,g,e,y]of[['piedra1',-9.6,-5.6,2.2,.9,-.3],['piedra2',-2.9,-6.6,1,.5,-.12],['piedra6',11.4,-5,2.6,.7,-.25],['piedra4',5.6,-7.2,.4,.55,-.15],['piedra2',-11.6,-4.2,3.4,.8,-.25],['piedra1',6.4,-5.3,.9,.42,-.1],['piedra4',-.4,-8.6,1.3,.5,-.12]]){t.huella(x,z,e*1.1,.6);t.pon(pieza3d(M[n]),risco,x,altozano(x,z)+y,z,0,g,0,{s:e,propio:1,uv:[1,1]})}
    for(let i=0;i<(LIGERO?50:130);i++){const x=rr(-11,11),z=i%4?rr(-6.4,-.9):rr(.9,2.8),k=rr(.015,.06);t.pon(R[i%4],roca,x,altozano(x,z)+k*.2,z,rr(-.4,.4),rnd()*6,0,{s:[k*1.35,k*.75,k],suelta:1})} }

  /* pasto escarchado, matas y flores de cristal */
  const FL=[];{ const vP=hojas('u_pasto',tiempo,new THREE.Color(.95,1.35,1.35),9,rafa),L={},T2=LIGERO?'abdf':'abdcabdef',pon=(n,z0,z1,ks,e0,e1,umb)=>{n*=LIGERO?.32:1;for(let v=0,i=0;i<n&&v<n*12;v++){const x=rr(-11.5,11.5),z=rr(z0,z1),d=ruido3(x*.8+23,9,z*1.2)*.7+ruido3(x*2.5,2,z*2.8)*.3;if(d<umb||z<orilla(x)+.3||Math.hypot(x+5.35,z+5.75)<1.3||Math.hypot(x-8.75,z+5.7)<1.1)continue;const c=ks[i++%ks.length];(L[c]=L[c]||[]).push([x,z,rr(e0,e1)*(.6+1*(d-umb)),rnd()*6.3,rr(.6,1.1),altozano(x,z)-.018])}};
    pon(800,-3.6,-.8,T2,1.1,2,.42);pon(900,-7.2,-3.5,'abdab',1.7,2.9,.38);pon(200,-10,-7,'abdab',1.9,3,.36);pon(420,-.75,.75,'fdbf',.45,.8,.5);pon(650,.8,3,T2,.9,1.6,.42);for(const c in L)siembra(s,pieza3d(M['pasto_'+c]),vP,L[c]);
    const vM=hojas('u_mata',tiempo,new THREE.Color(.62,.8,.86),1,rafa),B=[[-8.4,-4.9,.8],[-2.6,-5.9,.5],[4.6,-6.2,.62],[10.7,-4.9,.8],[-10.8,-4.9,.9],[6.5,-6.6,.6],[-7.4,-6.4,.7]].map(([x,z,e])=>[x,z,e,rnd()*6.3,rr(.6,.95),altozano(x,z)-.05]);siembra(s,pieza3d(M.mata_a),vM,B.filter((_,i)=>i%2));siembra(s,pieza3d(M.mata_c),vM,B.filter((_,i)=>!(i%2)));
    const vH=hojas('u_helecho',tiempo,new THREE.Color(.5,.8,.82),1,rafa),Q=[];for(const[x,z,n]of[[-6.9,-4.5,4],[-3.9,-5.4,3],[4.3,-5.4,4],[7.2,-4.7,4],[-9.3,-3.6,4],[9.6,-3.9,4],[.2,-7.2,3],[2.2,-8.4,4]])for(let i=0;i<(LIGERO?Math.ceil(n/2):n);i++){const X=x+rr(-.6,.6),Z=z+rr(-.35,.35);Q.push([X,Z,rr(.7,1.25),rnd()*6.3,rr(.5,.95),altozano(X,Z)-.02])}siembra(s,pieza3d(M.helecho_a),vH,Q);
    const K=[0xffffff,0xcff0ff,0xffd4ee,0xd8d0ff];for(const[x,z,n,e]of[[-4.35,-4.0,6,.42],[-2.7,-4.75,6,.4],[-.9,-5.3,5,.36],[1.7,-5.3,5,.34],[3.4,-4.1,7,.42],[5.2,-4.7,7,.46],[7.4,-4.2,6,.42],[-6.6,-3.55,7,.38],[-8.7,-4.3,6,.48],[9.5,-4.6,7,.5],[-1.9,-2.9,3,.24],[2.1,-2.95,4,.24],[-3.4,-2.5,3,.22],[4.7,-2.6,4,.24],[-5.6,1.7,4,.2],[3.6,1.75,3,.18],[6.2,1.6,4,.2],[-2.9,1.9,3,.18],[-10.6,-3.2,5,.4],[.1,-6.6,4,.4],[3.3,-7.6,5,.46]])for(let i=0;i<(LIGERO?Math.ceil(n*.6):n);i++){const X=x+rr(-.5,.5),Z=z+rr(-.28,.28);FL.push([X,altozano(X,Z)-.02,Z,e*rr(.55,1.2),K[(i+Math.round(Math.abs(x)))%4]])}
    floresCristal(s,tiempo,rafa,FL) }
  // hojas blancas caídas
  { const n=LIGERO?160:620,m=new THREE.InstancedMesh(new THREE.CircleGeometry(1,6).scale(.42,1,1),new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:1,envMapIntensity:.6}),n),d=new THREE.Object3D(),c=new THREE.Color();for(let i=0;i<n;i++){const x=rr(-10.5,10.5),z=i%5?rr(-6.5,2.4):rr(-1,1);d.position.set(x,altozano(x,z)+.014,z);d.rotation.set(-1.571+rr(-.4,.4),rr(-.4,.4),rnd()*6.3);d.scale.setScalar(rr(.028,.055));d.updateMatrix();m.setMatrixAt(i,d.matrix);const k=rr(.35,.8);m.setColorAt(i,c.setRGB(k*.4,k*.46,k*.56))}m.frustumCulled=false;m.receiveShadow=true;s.add(m) }

  /* velos de seda que cuelgan de las ramas */
  const mV=contraluz(new THREE.MeshStandardMaterial({color:0x5c6684,map:TX.seda,alphaMap:T.torn,alphaTest:.5,roughness:1,side:THREE.DoubleSide}),.6);for(const[x,y,z,w,l,g]of[[-8.6,4.9,-7.4,.34,2.6,.3],[5.4,5.1,-8.9,.26,1.9,.2],[11.1,4.9,-6.7,.5,2.8,-.3]]){const q=din(cloth(w*.8,w,l,.5,.1,8,14,6),mV,s,x,y,z,0,Math.PI+g,0);q.scale.z=-1;q.castShadow=false;telas.push([q,x+z,.2])}

  /* polillas */
  const H=fa.map(([x,y,z,l])=>[x,y-l,z+.1,.5]).concat(FL.filter((_,i)=>i%9===0).map(([x,y,z,e])=>[x,y+e+.2,z,.4]),[[-5,1.2,-4.2,.8],[-5,1.4,-4.3,.6],[7.1,2.6,-8,.7],[-3.2,2.5,-8.4,.7],[2.7,3.2,-9.4,1.9],[2.6,4.2,-9.2,2],[0,2.6,-3,2.4],[-4,2.4,-2.6,2],[4,2.5,-2.6,2],[-6.6,1.6,1.7,1.2],[6.6,1.7,1.7,1.2]]);polillas(s,tiempo,H);
  { const L=[];for(const[a,y,e]of[[1.35,1.9,.2],[1.72,2.6,.24],[1.1,3.1,.19],[1.95,3.5,.2],[1.5,4.1,.22],[.9,2.3,.17]])L.push([TX0+Math.cos(a)*1.93,y,TZ0+Math.sin(a)*1.98,-.06,Math.PI/2-a,rr(-.6,.6),e]);
    L.push([-4.6,2.66,-4.85,-.9,.5,.3,.17],[2.0,altozano(2,-5.2)+1.7,-5.05,-.5,-.3,.5,.1],[-3.52,altozano(-3.55,-4.15)+1.3,-4.1,-.2,.2,-.2,.1],[8.1,2.35,-4.75,-.9,-.4,-.4,.16],[-1.62,altozano(-1.75,-5.35)+1.36,-5.32,-.6,.3,.6,.09],[3.76,altozano(3.75,-4.6)+1.1,-4.55,-.1,-.1,.3,.1]);lunas(s,tiempo,L) }

  /* luz y aire */
  t.luz(2.7,3.2,-8.6,[.4,.65,1],3,6);t.luz(-2.5,3.4,-7.6,[.5,.85,.9],9,5);t.luz(6.6,3.2,-7,[.8,.65,1],8,5);t.luz(-8.5,2.6,-6,[.5,.8,1],8,5);t.luz(0,2.4,-3.4,[.55,.8,1],3,4.4);
  for(const[a,b,w0,w1,c,o]of[[[-1.4,7,-10],[-3.6,0,-6],.4,1.5,[.35,.9,.7],.07],[[6,7,-10],[4.4,0,-6.2],.4,1.4,[.8,.45,.8],.06],[[-8,7,-9],[-9.4,0,-6],.4,1.5,[.4,.7,.95],.07]])haz(s,tiempo,a,b,w0,w1,c,o);
  bruma(s,tiempo,-15.4,.6,44,4,[.075,.14,.21],.5,-.1);bruma(s,tiempo,-8.8,.5,38,2.6,[.08,.14,.2],.4,-.24);bruma(s,tiempo,-5.6,.4,32,1.4,[.09,.15,.2],.3,.2);bruma(s,tiempo,-2.6,.22,28,.8,[.1,.16,.21],.22,-.3);bruma(s,tiempo,1.1,.3,24,.8,[.1,.15,.2],.1,.35);

  /* primer plano: una rama con hojas y su farol arriba; pasto y flores abajo */
  const cerca=new THREE.Group();s.add(cerca);{const mR=new THREE.MeshStandardMaterial({color:0x1c222e,roughness:1}),f=[],ra=(p,a,b)=>cerca.add(new THREE.Mesh(taper(p,a,b,{seg:18,rad:6}),mR));
    ra([V(5.8,3.22,0),V(4.6,3.0,.05),V(3.6,3.08,0),V(2.7,2.9,0)],.06,.012);ra([V(4.6,3,0),V(4,2.7,.05),V(3.7,2.62,0)],.028,.007);ra([V(-5.8,3.3,0),V(-4.8,3.04,0),V(-4,3.12,0)],.05,.01);
    for(const[x,y]of[[5.3,3.1],[4.9,2.98],[4.5,3.02],[4.15,2.74],[3.8,2.66],[4,3.06],[3.4,3.02],[2.9,2.94],[-5.3,3.18],[-4.9,3],[-4.5,3.08],[-4.1,3.1]])for(let j=0;j<(LIGERO?1:2);j++)f.push([V(x+rr(-.1,.1),y+rr(-.12,.05),rr(-.12,.12)),V(0,.3,-.9),rr(.32,.5),.2]);frondas(cerca,f,tiempo,rafa,.3)}
  const abajo=new THREE.Group();s.add(abajo);{ const L=[];for(const[x,n]of[[-7.4,8],[-5.3,7],[-3.3,5],[3.4,5],[5.3,7],[7.4,8]])for(let i=0;i<(LIGERO?Math.ceil(n/2):n);i++)L.push([x+rr(-.9,.9),rr(-.3,.3),rr(2.4,3.9),rnd()*6.3,rr(.4,.7),-.05]);siembra(abajo,pieza3d(M.pasto_b),hojas('u_pasto',tiempo,new THREE.Color(.26,.4,.44),9,rafa),L);
    const Q=[];for(const[x,n]of[[-7.2,3],[7.2,3]])for(let i=0;i<n;i++)Q.push([x+rr(-.7,.7),-.05,rr(-.25,.25),rr(.26,.42),[0x9cc8e0,0xd0a8d0][i%2]]);floresCristal(abajo,tiempo,rafa,Q) }

  let ka=null,susto=0,viento=0,e0=0,rj=0;const D=s.children.filter(o=>o.isDirectionalLight),verde=new THREE.Color(0x86f0c4),rosa=new THREE.Color(0xf09ad8),{esp,jun,sx}=AURORA;
  const anima=k=>{
    const dt=ka===null?0:Math.min(.1,Math.max(0,k-ka));ka=k;const E=typeof esc==='object'&&esc,g=E?Math.min(1,(E.ab||0)*170):0;if(g>susto+.15&&E.cam)sx.value=E.cam.position.x;susto=Math.max(susto*Math.exp(-dt*.75),g);
    e0+=(susto-e0)*(1-Math.exp(-dt*(susto>e0?9:1.6)));esp.value=e0;
    // cada tanto se juntan todas y suben alrededor del árbol
    rj=suav(.25,.75,Math.sin(k*.17-1.1))*(1-.8*e0);jun.value+=(rj-jun.value)*(1-Math.exp(-dt*.9));
    const w=Math.min(1.2,.2+.6*Math.pow(Math.max(0,Math.sin(k*.37+.8*Math.sin(k*.17))),3)+susto*.45);rafa.value+=(w-rafa.value)*(1-Math.exp(-dt*1.8));
    const o=.5+.5*Math.sin(k*.23)*Math.cos(k*.11+.6);D[1].color.copy(verde).lerp(rosa,o);D[2].color.copy(rosa).lerp(verde,o);
    mece(k);cu.rotation.x=.13*Math.sin(k*1.15)*(1+rafa.value);
    if(E&&E.cam){cerca.position.z=Math.max(1.6,E.cam.position.z-3.4);cerca.position.y=E.cam.position.y-1.95;abajo.position.z=Math.max(1.3,E.cam.position.z-3.5)}};
  arboledaPolilla(s,t,tiempo,rafa);
  return{fuegos:[],telas,llamas:[],piso:suelo,anima,sombras:!LIGERO,prof:(x,y,z)=>(.68+.32*suav(-.1,1,y+(z>-3.4?1.5:0)))*(1-.3*suav(8,13,Math.abs(x)))}
}

LUGARES.polilla={arma:(...a)=>aldea(...a),seed:91,fog:0x0a1426,lejos:48,cielo:reflejosAurora,luz:[0xe6ecff,0x86f0c4,0xf09ad8,0xffa04a],pi:3.4,
  fz:[1.9,3,2.4],pos:[,[-3.6,5.2,-8],[5,4,-5]],contra:1,mota:[130,.018,[.75,.9,1.1],-1,.6,.35]};
