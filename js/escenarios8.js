// El Santuario del Trueno: el hogar de Maia. Lo alto de su montaña, de noche, con la tormenta seca encima y un mar de nubes debajo.
// Cada rayo enciende los nueve tambores del aro, uno por uno, como quien cuenta los segundos; al llegar al último responde el grande y retumba el trueno.

const SANTUARIO={cu:{value:9},gol:{value:9},op:{value:0}}; // cuenta (0..1 recorre el aro), segundos desde el último golpe del tambor grande y brillo de las marcas
const VIOLETA='vec3 violeta(vec3 k){return k*vec3(.58,.45,.86);}';

/* ---------- la marca del trueno: tres gotas que se persiguen ---------- */
function marcaTrueno(g,r){
  for(let i=0;i<3;i++){g.save();g.rotate(i*2.0944);g.beginPath();const A=[],B=[];
    for(let j=0;j<=40;j++){const k=j/40,a=k*2.35-Math.PI/2,e=r*(.44+.34*k),w=r*.25*Math.pow(1-k,.75);A.push([Math.cos(a)*(e+w),Math.sin(a)*(e+w)]);B.push([Math.cos(a)*(e-w),Math.sin(a)*(e-w)])}
    A.concat(B.reverse()).forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();g.beginPath();g.arc(0,-r*.44,r*.25,0,7);g.fill();g.restore()}
}
// El emblema del tambor grande: la cabeza de la perra callejera, partida por un rayo, dentro de un aro
function emblemaTrueno(g,r,negro,rojo){
  const via=p=>p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)),der=[[30,-66],[92,-142],[104,-36],[134,26],[102,28],[110,68],[74,66],[44,112]],ojo=[[46,2],[92,-22],[80,14],[56,20]],hueco=[[16,-64],[-36,34],[-9,32],[-20,112],[36,4],[9,6],[34,-64]],rayo=[[18,-96],[-24,26],[2,25],[-13,86],[26,12],[0,13],[34,-96]],izq=p=>p.map(([x,y])=>[-x,y]);
  g.save();g.scale(r/178,r/178);g.fillStyle=negro;g.beginPath();for(const p of[[[0,-52],...der,[0,146],...izq(der).reverse()],ojo,izq(ojo),hueco]){via(p);g.closePath()}g.fill('evenodd');
  g.fillStyle=rojo;g.beginPath();via(rayo);g.closePath();g.fill();
  g.strokeStyle=negro;g.lineWidth=15;g.beginPath();g.arc(0,0,170.5,0,7);g.stroke();g.restore()}
const texMarca=()=>canvasTex(256,256,g=>{g.fillStyle='#000';g.fillRect(0,0,256,256);g.translate(128,128);g.fillStyle=g.strokeStyle='#fff';marcaTrueno(g,104);g.lineWidth=5;g.beginPath();g.arc(0,0,112,0,7);g.stroke()}),texEmblema=()=>canvasTex(512,512,g=>{g.fillStyle='#000';g.fillRect(0,0,512,512);g.translate(256,256);emblemaTrueno(g,218,'#fff','#fff')});
const texPiel=grande=>canvasTex(512,512,g=>{ // cuero viejo: amarillento, más oscuro donde pegan los mazos
  g.fillStyle='#c9ad82';g.fillRect(0,0,512,512);blotch(g,512,512,90,14,90,.22,['120,84,48','226,204,160','96,66,40']);g.translate(256,256);g.fillStyle='rgba(22,14,14,.93)';if(grande)emblemaTrueno(g,218,'#140d0d','#a8121e');else{marcaTrueno(g,196);g.lineWidth=9;g.strokeStyle='rgba(22,14,14,.9)';g.beginPath();g.arc(0,0,216,0,7);g.stroke()}
  const q=g.createRadialGradient(0,0,10,0,0,256);q.addColorStop(0,'rgba(236,214,168,.34)');q.addColorStop(.3,'rgba(210,180,130,.12)');q.addColorStop(.75,'rgba(60,34,20,0)');q.addColorStop(1,'rgba(40,20,12,.75)');g.fillStyle=q;g.fillRect(-256,-256,512,512);
  g.strokeStyle='rgba(70,44,26,.35)';g.lineWidth=1;for(let i=0;i<60;i++){const a=rr(0,6.28),r=rr(20,230);g.beginPath();g.moveTo(Math.cos(a)*r,Math.sin(a)*r);g.lineTo(Math.cos(a)*r+rr(-26,26),Math.sin(a)*r+rr(-26,26));g.stroke()}},true);
const texRamillete=()=>canvasTex(LIGERO?256:512,LIGERO?256:512,g=>{ // flores de cerezo apretadas; lo negro no se dibuja
  const e=LIGERO?.5:1;g.scale(e,e);const flor=(x,y,r,a,c)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(1,rr(.62,1));for(let i=0;i<5;i++){g.rotate(1.2566);const q=g.createLinearGradient(0,0,0,-r);q.addColorStop(0,c[0]);q.addColorStop(.45,c[1]);q.addColorStop(1,c[2]);g.fillStyle=q;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-r*.62,-r*.35,-r*.46,-r*.98,-r*.1,-r);g.lineTo(0,-r*.86);g.lineTo(r*.1,-r);g.bezierCurveTo(r*.46,-r*.98,r*.62,-r*.35,0,0);g.fill()}
    g.fillStyle='#8c2444';g.beginPath();g.arc(0,0,r*.13,0,7);g.fill();g.fillStyle='#f6dc9a';for(let i=0;i<6;i++){g.beginPath();g.arc(Math.cos(i*1.05)*r*.26,Math.sin(i*1.05)*r*.26,r*.045,0,7);g.fill()}g.restore()};
  g.strokeStyle='#3a2428';g.lineWidth=7;g.beginPath();g.moveTo(40,300);g.quadraticCurveTo(230,250,470,190);g.stroke();g.lineWidth=4;for(const[x,y,X,Y]of[[150,275,120,150],[260,250,320,380],[330,230,360,110],[210,262,190,400]]){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
  for(let i=0;i<58;i++){const a=rnd()*6.28,d=Math.sqrt(rnd()),k=i/58;flor(256+Math.cos(a)*d*206,256+Math.sin(a)*d*178,rr(34,50),rnd()*6,k<.4?['#8c3a58','#b45a7c','#c8789a']:k<.75?['#c05a80','#e694b0','#f2b6ca']:['#d8789a','#f8c4d4','#ffe6ee'])}},true);
const texEstandarte=()=>canvasTex(300,1024,g=>{ // rojo de Maia: la marca, los nueve segundos y el rayo
  g.fillStyle='#8e1420';g.fillRect(0,0,300,1024);blotch(g,300,1024,46,30,140,.34,['50,6,14','170,34,40','30,4,10']);for(let i=0;i<1024;i+=3){g.fillStyle=`rgba(0,0,0,${rr(0,.16)})`;g.fillRect(0,i,300,1.4)}
  g.fillStyle='#d8c6a6';g.save();g.translate(150,190);marcaTrueno(g,96);g.lineWidth=7;g.strokeStyle='#d8c6a6';g.beginPath();g.arc(0,0,112,0,7);g.stroke();g.restore();
  for(let i=0;i<9;i++){g.globalAlpha=i===8?.95:.75;g.beginPath();g.arc(150,360+i*34,i===8?13:8,0,7);g.fill()}g.globalAlpha=.9;g.beginPath();g.moveTo(178,690);g.lineTo(104,830);g.lineTo(146,830);g.lineTo(116,960);g.lineTo(204,794);g.lineTo(158,794);g.lineTo(196,690);g.fill();g.globalAlpha=1;g.fillStyle='#22080c';g.fillRect(0,0,14,1024);g.fillRect(0,0,300,14);blotch(g,300,1024,70,3,24,.5,['60,8,14','30,6,8'])},true);
const texShoji=()=>canvasTex(256,256,g=>{ // papel encendido por dentro y su celosía
  const q=g.createRadialGradient(128,170,10,128,140,190);q.addColorStop(0,'#ffe2a0');q.addColorStop(.5,'#f2a850');q.addColorStop(1,'#a8501c');g.fillStyle=q;g.fillRect(0,0,256,256);blotch(g,256,256,30,10,60,.12,['255,240,200','140,60,20']);
  g.fillStyle='#1c0c08';for(let i=0;i<=4;i++)g.fillRect(i*62-(i?3:0),0,7,256);for(let i=0;i<=6;i++)g.fillRect(0,i*42-(i?2:0),256,5);g.fillRect(0,0,256,9);g.fillRect(0,247,256,9);g.fillRect(0,0,9,256);g.fillRect(247,0,9,256)},true);

/* ---------- suelo: losas mojadas, charcos que tiemblan con el viento y pétalos pegados ---------- */
const suSantuario=t=>({k:'santuario',un:{t,uRa:RELAMPAGO.luz,uRx:RELAMPAGO.x,uGo:SANTUARIO.gol},cab:'uniform float t,uRa,uRx,uGo;'+SUELO_G+TORMENTA_G.slice(RUIDO_G.length)+VIOLETA+`
  // pétalo caído: x = cuánto cubre, y = tono
  vec2 petalo(vec2 p,float s,float hay){vec2 c=floor(p),f=fract(p)-.5-(vec2(h(c+s),h(c+s+5.))-.5)*.5;float a=h(c+s+9.)*6.283;f=mat2(cos(a),-sin(a),sin(a),cos(a))*f;f.y+=.02;
    float r=.2+.07*h(c+s+3.),w=r*.62*sqrt(max(0.,1.-f.y*f.y/(r*r)))*(1.-.35*f.y/r);float m=1.-smoothstep(0.,.05,abs(f.x)-w+smoothstep(.06,0.,abs(f.x))*smoothstep(r*.55,r,f.y)*.12);return vec2(m*step(abs(f.y),r)*step(1.-hay,h(c+s+13.)),h(c+s+21.));}`,cu:SUELO_C+`
  float ju=smoothstep(.55,.95,roughnessFactor),an=texture2D(roughnessMap,vRoughnessMapUv,4.).g,cal=capas(p*.44+vec2(2.3,8.1));
  float ag=smoothstep(.6,.67,cal*.95+ju*.1+(an-.5)*.16+(n(p*8.)-.5)*.05-smoothstep(.75,.1,abs(p.y))*.02);
  // cada golpe del tambor grande cruza los charcos en una onda
  float dt=length(p-vec2(0.,-5.4)),on=sin((dt-uGo*7.)*16.)*exp(-abs(dt-uGo*7.)*1.6)*exp(-uGo*1.1);
  vec2 g=(vec2(n(p*5.+vec2(t*1.6,0.)),n(p*5.+vec2(5.,t*1.2)))-.5)*.34+normalize(p-vec2(0.,-5.4)+1e-3)*on*1.1;
  vec3 lo=wn;wn=normalize(mix(mix(lo,vec3(0.,1.,0.),.2),normalize(vec3(-g.x*.16,1.,-g.y*.22)),ag));`+pone+`
  float hu=.4+.4*n(p*1.7+2.),mu=smoothstep(.5,.75,n(p*1.3+4.)*.6+n(p*5.)*.3+ju*.2)*(1.-ag);diffuseColor.rgb*=mix(1.,.55,hu);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.05,.026)*(.6+.8*n(p*30.))*vColor,mu*.55*ju);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.3+vec3(.006,.004,.01),ag);
  roughnessFactor=mix(mix(.46,.88,ju)-.1*hu,.3,ag);
  float ho=smoothstep(.45,.85,capas(p*.5+vec2(7.,1.)))+smoothstep(2.5,6.5,abs(p.x))*.35+smoothstep(-2.,-4.5,p.y)*.3;vec2 q1=petalo(p*10.5,1.,.02+.3*ho*ho),q2=petalo(p*13.+.37,30.,.01+.26*ho*ho);float pe=max(q1.x,q2.x)*mix(1.,.0,smoothstep(.02,.05,px)),to=q1.x>q2.x?q1.y:q2.y;
  float pl=smoothstep(.02,.05,px)*(.05+.1*ho);pe=max(pe,pl);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.5,.2,.28),vec3(.82,.5,.58),to)*vColor*(.75+.25*ju),pe*.92);roughnessFactor=mix(roughnessFactor,.8,pe);
  vec3 r=reflect(v,wn);r.y=abs(r.y);float fr=fres(v,wn);vec3 ci=violeta(tormenta(normalize(vec3(r.x,r.y*.8+.03,r.z)),t,uRa*.8,uRx))*1.25;
  vec2 q=pega(vMun,r,-4.6);float fa=0.;for(int i=0;i<4;i++){float x=i==0?-7.6:i==1?-4.75:i==2?4.85:7.5;fa+=exp(-abs(q.x-x)*3.6)*smoothstep(2.6,1.3,q.y)*smoothstep(.3,1.,q.y);}ci+=vec3(1.6,.6,.18)*fa;
  vec2 w=pega(vMun,r,-7.);ci+=vec3(1.5,.6,.18)*smoothstep(-8.6,-7.6,w.x)*smoothstep(-3.6,-4.6,w.x)*smoothstep(.7,1.2,w.y)*smoothstep(3.1,2.5,w.y)*.55;ci=mix(ci,vec3(.35,.03,.03),smoothstep(.5,.3,abs(abs(w.x-5.7)-1.45))*smoothstep(4.4,4.,w.y)*.6);
  totalEmissiveRadiance+=ci*fr*(ag*1.5+(1.-ag)*(1.-ju)*.26*hu)*(1.-pe)*vColor;`});

/* ---------- lejos: picos que asoman del mar de nubes ---------- */
function picos(s,tiempo){
  const P=[],C=[],I=[],mete=(g,k)=>{const p=g.attributes.position,b=P.length/3;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));C.push(k)}if(g.index)for(const i of g.index.array)I.push(b+i);else for(let i=0;i<p.count;i++)I.push(b+i)};
  const pico=(x,z,a,h,k)=>{const g=new THREE.CylinderGeometry(.02,a,h,LIGERO?22:56,LIGERO?18:48,true),q=g.attributes.position;for(let i=0;i<q.count;i++){const X=q.getX(i),Y=q.getY(i),Z=q.getZ(i),v=Y/h+.5,A=Math.atan2(Z,X),c=Math.cos(A),e=Math.sin(A);
    const cos=1-Math.abs(2*ruido3(c*2.6+x,e*2.6+z,v*1.6)-1),re=ruido3(c*1.2+x*3,e*1.2,v*7),fi=ruido3(c*7+x,e*7,v*15),per=.16+.84*Math.pow(Math.max(0,1-v),1.25)+.2*Math.sin(Math.PI*Math.min(1,v*1.15)),R=a*per*(.42+.55*cos+.42*re+.2*fi)*Math.min(1,(1-v)*7);
    q.setXYZ(i,x+c*R+a*.5*(ruido3(x,z,v*2.2)-.5)*v,-9+v*h*(.88+.18*ruido3(c*1.5+x,e*1.5,3)),z+e*R)}g.computeVertexNormals();mete(g,k)};
  for(const[x,z,a,h]of[[-11,-27,4,13.2],[-17.5,-33,5.4,17],[11.5,-26,3.4,12.4],[17.5,-34,5.6,18.5],[4.6,-40,4.6,14.6],[-5,-44,5.4,16],[27,-42,7,20],[-29,-43,7,19],[-1,-49,5,13],[36,-48,8,18],[-40,-49,9,20]])pico(x,z,a,h,0);
  // una pagoda de cinco techos en el pico de la izquierda, con la luz encendida
  { const x=-11.2,z=-26.6;let y=3.4;for(let i=0;i<5;i++){const a=1.15-i*.15;mete(new THREE.BoxGeometry(a,1,a).translate(x,y+.4,z),1);mete(tejado(a*1.05,a*1.05,.5,.06,{seg:LIGERO?6:10,fil:4,alza:.28}).translate(x,y+.85,z),0);y+=1}mete(new THREE.CylinderGeometry(.015,.04,1.7,5).translate(x,y+.9,z),0) }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('casa',new THREE.Float32BufferAttribute(C,1));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:tiempo,ra:RELAMPAGO.luz,rx:RELAMPAGO.x},vertexShader:'attribute float casa;varying float q;varying vec3 w,nn;void main(){q=casa;w=position;nn=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float t,ra,rx;varying float q;varying vec3 w,nn;'+TORMENTA_G+VIOLETA+`void main(){vec3 v=normalize(w-cameraPosition),N=normalize(nn);if(dot(N,v)>0.)N=-N;float D=-w.z;vec2 a=vec2(w.x+w.z*.7,w.y);
      float r=n(a*vec2(1.6,.5))*.5+n(a*vec2(4.5,1.6))*.3+n(a*9.)*.2;N=normalize(N+vec3(r-.5,(n(a*3.)-.5)*.6,0.)*.9);
      vec3 k=vec3(.026,.026,.05)*(.45+1.1*r);k+=vec3(.12,.12,.24)*max(0.,dot(N,normalize(vec3(-.5,1.,.2))))*(.3+.7*r);k=mix(k,vec3(.05,.028,.05)*(.5+n(a*11.)),smoothstep(.45,.65,n(a*.9+3.)*.6+N.y*.5)*.7);
      k+=ra*vec3(.62,.6,1.)*pow(max(0.,dot(N,normalize(vec3(rx*3.,1.1,-1.)))),1.4)*.9;if(q>.5&&abs(N.y)<.5){vec2 f=fract(w.xy*vec2(1.6,1.)+vec2(.2,.62));k=vec3(1.5,.62,.18)*(.8+.2*sin(t*2.+w.y*4.))*step(abs(f.x-.5),.36)*step(abs(f.y-.5),.3);}
      k=mix(k,violeta(tormenta(normalize(vec3(v.x,.03,v.z)),t,ra,rx)),smoothstep(14.,70.,D)*.72+.4*smoothstep(3.,-3.,w.y));gl_FragColor=vec4(k,1.);}`}));m.frustumCulled=false;m.renderOrder=-2;s.add(m);
}

/* ---------- carpintería ---------- */
// Techo a cuatro aguas con el alero curvo y las esquinas alzadas; el origen es el centro del alero. W, D = medio ancho y medio fondo; R = media cumbrera
function tejado(W,D,H,R,{seg=60,fil=14,alza=.38,lomo=0}={}){
  const P=[],U=[],I=[];for(const[lx,q]of[[0,1],[0,-1],[1,1],[1,-1]]){const b=P.length/3;
    for(let j=-1;j<=fil;j++)for(let i=0;i<=seg;i++){const v=Math.max(0,j/fil),s=i/seg*2-1,a=lx?D:W,c=lx?0:R,l=s*(a+(c-a)*v),f=(lx?W+(R-W)*v:D*(1-v))*q,canal=lomo?lomo*(Math.pow(Math.abs(Math.cos(l*Math.PI/.23)),.7)-.5)*Math.min(1,(1-Math.abs(s))*14):0;
      const y=H*(.34*v+.66*Math.pow(v,1.9))+alza*Math.pow(Math.abs(s),4)*Math.pow(1-v,2.2)+canal-(j<0?.09:0);P.push(lx?f:l,y,lx?l:f);U.push(i/seg,v)}
    const n=seg+1;for(let j=0;j<=fil;j++)for(let i=0;i<seg;i++){const e=b+j*n+i,o=[e,e+1,e+n,e+1,e+n+1,e+n];I.push(...((lx?-q:q)>0?o:o.reverse()))}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
// Viga cuyas puntas se levantan
const vigaCurva=(w,h,d,al,p=3)=>{const g=new THREE.BoxGeometry(w,h,d,28,1,1),P=g.attributes.position;for(let i=0;i<P.count;i++){const u=Math.abs(P.getX(i))/(w/2);P.setY(i,P.getY(i)+al*Math.pow(u,p))}g.computeVertexNormals();return g};
// Soga de paja de dos cabos, gorda en el centro
function soga2(t,m,A,B,cae,r){const n=LIGERO?46:84,L=A.distanceTo(B),f=q=>V(A.x+(B.x-A.x)*q,A.y+(B.y-A.y)*q-cae*4*q*(1-q),A.z+(B.z-A.z)*q);
  for(const o of[0,Math.PI]){const p=[];for(let i=0;i<=n;i++){const q=i/n,k=r*(.45+.55*Math.sin(q*Math.PI)),a=q*L*5.2+o,c=f(q);p.push(V(c.x,c.y+Math.cos(a)*k*.52,c.z+Math.sin(a)*k*.52))}t.pon(loftCurva(p,q=>r*.62*(.45+.55*Math.sin(q*Math.PI))),m)}return f}
function loftCurva(p,r){const n=p.length,c=8,P=[],I=[],d=V(0,0,0),a=V(0,0,0),b=V(0,0,0);for(let i=0;i<n;i++){d.subVectors(p[Math.min(n-1,i+1)],p[Math.max(0,i-1)]).normalize();a.set(0,0,1).cross(d).normalize();b.crossVectors(d,a);const k=r(i/(n-1));for(let j=0;j<=c;j++){const w=j/c*6.2832;P.push(p[i].x+(a.x*Math.cos(w)+b.x*Math.sin(w))*k,p[i].y+(a.y*Math.cos(w)+b.y*Math.sin(w))*k,p[i].z+(a.z*Math.cos(w)+b.z*Math.sin(w))*k);if(i<n-1&&j<c){const e=i*(c+1)+j;I.push(e,e+1,e+c+1,e+1,e+c+2,e+c+1)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();return g}
// Papel doblado en zigzag que cuelga de las sogas
const zigzag=()=>{const P=[],I=[],w=.075,h=.115;for(let i=0;i<4;i++){const x=(i%2?.05:0)+i*.012,y=-i*h*.86,b=i*4;P.push(x,y,i%2*.012,x+w,y-.022,i%2*.012,x+w,y-h-.022,.012-i%2*.012,x,y-h,.012-i%2*.012);I.push(b,b+2,b+1,b,b+3,b+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g.translate(-w*.6,0,0)};
// Farol de piedra; el origen es el suelo
function farolPiedra(t,m,fu,x,z,e,ry=0){t.en(x,0,z,{ry,s:e},()=>{
  t.pon(loft([[0,.4,.4],[.1,.4,.4],[.13,.34,.34],[.2,.32,.32],[.24,.16,.16],[.3,.135,.135],[.62,.12,.12],[.66,.15,.15],[.7,.15,.15],[.74,.12,.12],[1.02,.14,.14],[1.07,.2,.2],[1.18,.33,.33],[1.26,.33,.33],[1.27,.02,.02]],'y',{seg:6,rows:40}),m);
  for(let i=0;i<6;i++){const a=i*1.047;t.pon(new THREE.BoxGeometry(.055,.34,.055),m,Math.sin(a)*.2,1.42,Math.cos(a)*.2,0,a)}t.pon(new THREE.CylinderGeometry(.235,.235,.05,6),m,0,1.28,0);t.pon(new THREE.CylinderGeometry(.17,.15,.28,6,1,true),fu,0,1.42,0);
  t.pon(loft([[1.57,.42,.42],[1.61,.45,.45],[1.66,.33,.33],[1.74,.21,.21],[1.84,.12,.12],[1.87,.12,.12],[1.9,.07,.07],[1.95,.1,.1],[2.02,.085,.085],[2.12,.005,.005]],'y',{seg:LIGERO?24:36,rows:30,deform:(p,a)=>{const c=Math.pow(Math.abs(Math.cos(a*3)),7)*(p.y<1.72?1:0),q=p.y<1.85?.93+.07*Math.abs(Math.cos(a*3)):1;p.x*=q+c*.07;p.z*=q+c*.07;p.y+=c*.09}}),m)});
  t.huella(x,z,.42*e,.7)}

/* ---------- cerezos ---------- */
// Las flores van donde terminan las ramas del árbol escaneado. Cada ramillete son dos láminas cruzadas que se iluminan como si la copa fuera redonda
function florece(s,L,tiempo,rafa,brillo=1){ // L: [posición, hacia fuera, tamaño, tono]
  const a=new THREE.PlaneGeometry(1,.94),g=new THREE.BufferGeometry(),P=[...a.attributes.position.array],U=[...a.attributes.uv.array],b=a.clone().rotateY(Math.PI/2);P.push(...b.attributes.position.array);U.push(...U);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(24).map((v,i)=>i%3===1?1:0),3));g.setIndex([0,2,1,2,3,1,4,6,5,6,7,5]);
  const D=new Float32Array(L.length*3),m=new THREE.MeshStandardMaterial({map:florece.t||(florece.t=aparte(texRamillete)),alphaTest:.42,side:THREE.DoubleSide,roughness:1,envMapIntensity:.55,emissive:0xff9cbc,emissiveIntensity:.035*brillo});m.emissiveMap=m.map;
  m.onBeforeCompile=c=>{c.uniforms.t=tiempo;c.uniforms.ra=rafa;c.uniforms.uRa=RELAMPAGO.luz;c.vertexShader='attribute vec3 fuera;uniform float t,ra;varying vec3 vF;\n'+c.vertexShader.replace('#include <defaultnormal_vertex>','vec3 transformedNormal=normalMatrix*normalize(fuera*vec3(1.,.6,1.)+vec3(0.,.42,.35));vF=fuera;').replace('#include <project_vertex>',`
      vec4 mvPosition=instanceMatrix*vec4(transformed,1.);{float q=instanceMatrix[3].x*1.3+instanceMatrix[3].y*.9;mvPosition.x+=.02*sin(t*1.1+q)+ra*(.045+.04*sin(t*5.1+q*2.7)+.02*sin(t*11.+q*5.));mvPosition.y+=.014*sin(t*1.6+q*1.9)+ra*.022*sin(t*6.3+q*3.);}
      mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
    c.fragmentShader='uniform float uRa;varying vec3 vF;\n'+c.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0')).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(.75,.7,1.1)*uRa*(.12+.4*max(0.,-vF.z)+.25*max(0.,vF.y));')};
  const q=new THREE.InstancedMesh(g,m,L.length),d=new THREE.Object3D(),c=new THREE.Color();L.forEach(([p,f,e,k],i)=>{d.position.copy(p);d.rotation.set(rr(-.7,.7),rnd()*6.3,rr(-.7,.7));d.scale.setScalar(e);d.updateMatrix();q.setMatrixAt(i,d.matrix);q.setColorAt(i,c.setRGB(k,k*rr(.88,1),k*rr(.92,1.02)));f.toArray(D,i*3)});
  g.setAttribute('fuera',new THREE.InstancedBufferAttribute(D,3));q.frustumCulled=false;s.add(q);return q}
function cerezo(t,mat,L,x,y,z,h,ry,e,n,o={}){
  const geo=pieza3d(MAPAS3D[LIGERO||o.l?'arbol1l':'arbol1']),k=h/7,m=new THREE.Matrix4().compose(V(x,y-.5*k,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,ry,o.rz||0)),V(k*e*(o.a||1),k,k*(o.a||1)));t.huella(x,z,h*.13,.7);t.pon(geo,mat,x,y-.5*k,z,o.rx||0,ry,o.rz||0,{s:[k*e*(o.a||1),k,k*(o.a||1)],propio:1,uv:[2,1]});
  aparte(()=>{const P=geo.attributes.position,p=V(0,0,0),c=V(0,4.6,0),u=[],sep=(o.sep||.62);for(let i=0;i<n*60&&u.length<n;i++){p.fromBufferAttribute(P,Math.floor(rnd()*P.count));const r=Math.hypot(p.x,p.z),q=p.y/6.4;if(q<.4||(r<.75&&q<.8))continue;if(u.some(w=>w.distanceToSquared(p)<sep*sep*(i<n*30?1:.3)))continue;u.push(p.clone())}
    for(const p of u){const f=p.clone().sub(c).multiply(V(.6,1,.6)).normalize().transformDirection(m);for(let j=0;j<(o.j||2);j++){const w=p.clone().add(V(rr(-.34,.34),rr(-.26,.3),rr(-.34,.34))).applyMatrix4(m);L.push([w,f,rr(.62,1.02)*k*(o.g||1),rr(.7,1.05)*(.8+.2*suav(-.6,.7,f.y))*(o.tono||1)])}}})}
// Pétalos en el viento, calculados en la tarjeta. avance = cuánto ha soplado el viento hasta ahora
function petalos(s,tiempo,avance,rafa){
  const N=LIGERO?110:340,A=new Float32Array(N*4),B=new Float32Array(N*2);for(let i=0;i<N;i++){A.set([rnd(),rnd(),i%9?rr(-7,1.4):rr(2,3.8),rnd()],i*4);B.set([rr(.6,1.35),rnd()],i*2)}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('a',new THREE.InstancedBufferAttribute(A,4));g.setAttribute('b',new THREE.InstancedBufferAttribute(B,2));g.instanceCount=N;
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:tiempo,av:avance,ra:rafa,uRa:RELAMPAGO.luz},vertexShader:`attribute vec4 a;attribute vec2 b;uniform float t,av,ra;varying vec2 u;varying float k,q;
      void main(){u=position.xy;q=a.w;float c=cameraPosition.z-a.z,A=6.+c*1.5,f=a.w*6.283,H=6.2,y=H*(1.-fract(a.y+t*(.045+.05*b.y)))-.1,x=mod(a.x*A+av*b.x-cameraPosition.x,A)-A*.5;
        vec3 p=vec3(cameraPosition.x+x+.25*sin(t*1.3+f),y+.22*sin(t*(1.1+b.y)+f*3.)*(.4+ra)+.16*sin(av*1.7+f),a.z+.3*cos(t*.9+f*2.));
        float r=t*(1.6+2.6*b.y)+av*.8+f,s=t*(1.1+1.4*a.w)+f*5.;vec3 X=vec3(cos(r),sin(r),0.),Y=normalize(vec3(-sin(r)*cos(s),cos(r)*cos(s),sin(s)));float e=(a.z>1.8?.026:.036)*(.7+.6*b.y);
        p+=(X*u.x*.66+Y*u.y)*e;k=smoothstep(0.,.35,y)*smoothstep(H,H-.8,y)*(a.z>1.8?.7:1.);q=.6+.4*abs(sin(s))*a.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:'uniform float uRa;varying vec2 u;varying float k,q;void main(){float w=.95*sqrt(max(0.,1.-u.y*u.y))*(1.-.35*u.y),d=abs(u.x)-w+smoothstep(.2,0.,abs(u.x))*smoothstep(.5,1.,u.y)*.6,a=smoothstep(.08,-.12,d)*k;if(a<.01)discard;vec3 c=mix(vec3(.62,.2,.32),vec3(.95,.62,.7),smoothstep(-1.,.6,u.y))*q*(.62+1.5*uRa);gl_FragColor=vec4(c,a*.95);}'}));
  m.frustumCulled=false;m.renderOrder=4;s.add(m)}

/* ---------- el santuario ---------- */
// La cima no tiene baranda: la losa termina y debajo hay nubes. A la izquierda llega más atrás, para el templo
const cima=x=>-7.7-3.1*suav(-3,-4.2,x)+.9*suav(3.2,4.4,x)-.9*suav(4.6,5,x)*suav(6.9,6.5,x)+.5*(ruido3(x*.8+3,1,5)-.5),altoCima=(x,z)=>{const k=1-Math.exp(-Math.pow(z/.9,4));return k*(.05*ruido3(x*.7+5,3,z*.9)-.025)-suav(0,.3,cima(x)-z)*9};
function santuario(s,t,fl,tiempo){
  const papel=[],pend=[],farol8=[],calor=[1,.5,.16],frio=[.5,.5,1],mo=suMojado(tiempo,.3),rafa={value:.2},avance={value:0};
  const suelo=materia('losa',{rep:.36,tinte:0xa49eb4,extra:suSantuario(tiempo),fl}),roca=materia('roca',{rep:.6,tinte:0x8a86a0,extra:mo,fl}),piedraF=materia('roca',{rep:1.1,tinte:0xa8a4b4,extra:mo,fl}),losa=materia('losa',{rep:.7,tinte:0x9a94aa,extra:mo,fl}),
    seca=materia('losa',{rep:.7,tinte:0x807a90,fl}),rojo=materia('tablas',{rep:.55,tinte:0xc23a28,rug:.72,fl}),madera=materia('tablas',{rep:.6,tinte:0x7a5a48,rug:.9,fl}),negra=materia('tablas',{rep:.6,tinte:0x2c2428,rug:.7,fl}),teja=materia('losa',{rep:.9,tinte:0x5c5c78,rug:.75,lado:THREE.DoubleSide,fl}),yeso=materia('revoque',{rep:.5,tinte:0xb8b0a8,fl}),corteza=materia('corteza',{tinte:0x6e5a60,nativo:true,fl}),paja=materia('corteza',{rep:1.6,tinte:0xd8bc86,rug:1,fl}),hierro=metal({tinte:0x5c585c,rug:.5,oxido:.4},fl),oro=metal({tinte:0xc8963c,rug:.42,oxido:.7},fl),
    fuego=new THREE.MeshBasicMaterial({color:new THREE.Color(2.4,1.15,.38),vertexColors:false,side:THREE.DoubleSide});fuego.userData={rep:1};
  // la luz de atrás, al ras, dejaba blancas las superficies planas
  for(const[m,a]of[[suelo,.1],[seca,.12],[madera,.2],[losa,.4],[teja,.35]]){const o=m.onBeforeCompile,k=m.customProgramCacheKey?m.customProgramCacheKey():'';m.onBeforeCompile=(c,g)=>{o.call(m,c,g);c.fragmentShader=c.fragmentShader.replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>\nmaterial.specularF90*=${a};material.specularColor*=${a+.02};`)};m.customProgramCacheKey=()=>k+'mate'+a}
  { const g=new THREE.PlaneGeometry(44,14,LIGERO?130:260,LIGERO?52:104).rotateX(-Math.PI/2).translate(0,0,-4.4),P=g.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,altoCima(P.getX(i),P.getZ(i)));g.computeVertexNormals();t.pon(g,suelo,0,0,0,0,0,0,{max:9}) }
  const telas=[],vuelan=[],din=(g,m,p,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const q=mesh(g,m,p,x,y,z,rx,ry,rz);q.castShadow=!LIGERO;q.receiveShadow=false;return q},caja=(m,x,y,z,w,h,d,rx=0,ry=0,rz=0,o={})=>t.pon(new THREE.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz,{suelta:1,...o});
  const S=[1,2,3,4,5,6].map(sillar),bl=(x,y,z,w,h,d,o={})=>t.pon(S[Math.abs(Math.round(x*7+y*13+z*5))%6],o.m||roca,x,y,z,o.rx||0,o.ry||0,o.rz||0,{s:[w,h,d],tono:o.tono||rr(.75,1.1),max:3,suelta:1});

  /* cielo y mar de nubes */
  const cl=new THREE.Mesh(new THREE.PlaneGeometry(190,70),new THREE.ShaderMaterial({uniforms:{t:tiempo,ra:RELAMPAGO.luz,rx:RELAMPAGO.x},depthWrite:false,vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader:'varying vec3 w;uniform float t,ra,rx;'+TORMENTA_G+VIOLETA+'void main(){gl_FragColor=vec4(violeta(tormenta(normalize(w-cameraPosition),t,ra,rx)),1.);}'}));cl.position.set(0,8,-58);cl.renderOrder=-3;s.add(cl);
  picos(s,tiempo);nubarrones(s,tiempo);{const m=s.children[s.children.length-1].material;m.fragmentShader=VIOLETA+m.fragmentShader.replace(/\}\s*$/,'gl_FragColor.rgb=violeta(gl_FragColor.rgb)*1.12;}')}const rayo=rayos(s);

  /* borde de la cima: peñas que asoman, y algunas caídas */
  { const R=[0,1,2,3,4].map(()=>piedra(LIGERO?3:4));for(let x=-12;x<13;x+=.72){if(x>4.7&&x<6.8)continue;const z=cima(x),e=rr(.42,.8);t.pon(R[Math.abs(Math.round(x*3))%5],roca,x+rr(-.2,.2),rr(-.34,-.1),z+rr(-.1,.2),rnd()*3,rnd()*6,0,{s:[e*1.3,e*rr(.7,1.15),e],suelta:1,max:3});t.pon(R[Math.abs(Math.round(x*5))%5],roca,x,-1.1,z-.2,rnd()*3,rnd()*6,0,{s:[1,1.1,.8],suelta:1,tono:.6,max:3})}
    for(const[x,z,e]of[[-10.6,-4.6,.8],[10.6,-5.2,1],[8.6,-6.3,.7],[-9.6,-3.4,.4],[4,-6.4,.42],[9.9,-3.9,.42],[-3.5,-7.2,.5]]){t.pon(R[Math.round(e*20)%5],roca,x,e*.3,z,0,e*20,0,{s:[e*1.25,e*.85,e],suelta:1,max:3});t.huella(x,z,e*1.1,.7)}
    for(let i=0;i<(LIGERO?40:90);i++){const x=rr(-10,10),z=rr(-6,-1.3),k=rr(.015,.05);t.pon(R[i%5],roca,x,k*.3,z,0,rnd()*6,0,{s:[k*1.35,k*.75,k],suelta:1})} }

  /* el estrado y el tambor grande */
  const TY=2.02,TZ=-6.25,TR=.98;for(const[w,h,z0,z1]of[[3.3,.17,-7.6,-4.85],[2.85,.35,-7.5,-5.1]])for(let x=-w;x<w-.01;x+=w/4)for(const z of[z1-.24,z1-.24-(z1-z0)*.45])bl(x+w/8,h/2,z-(z===z1-.24?0:.35),w/4-.012,h,z===z1-.24?.5:1.7,{m:losa,tono:rr(.85,1.1)});
  for(let x=-3;x<=3;x+=.6)t.huella(x,-4.75,.4,.45);
  const cuerpo=(m,r,l)=>loft([[-l,r*.86,r*.86],[-l*.72,r*.94,r*.94],[-l*.3,r*.99,r*.99],[0,r,r],[l*.3,r*.99,r*.99],[l*.72,r*.94,r*.94],[l,r*.86,r*.86]],'z',{seg:LIGERO?26:Math.round(30+r*22),rows:14});
  const tambor=(x,y,z,r,l,{ry=0,rx=0,m=rojo,cl=LIGERO?16:Math.round(18+r*16)}={})=>t.en(x,y,z,{ry,rx},()=>{t.pon(cuerpo(m,r,l),m);for(const q of[-1,1]){t.pon(new THREE.TorusGeometry(r*.875,.02+r*.018,6,LIGERO?28:48),negra,0,0,q*l*.985);t.pon(new THREE.TorusGeometry(r*.935,.01+r*.008,5,LIGERO?28:48),oro,0,0,q*l*.74)}if(r>.3)for(let i=0;i<cl;i++){const a=(i+.5)/cl*6.283;t.pon(new THREE.SphereGeometry(.014+r*.018,6,4),hierro,Math.cos(a)*r*.915,Math.sin(a)*r*.915,l*.86)}});
  tambor(0,TY,TZ,TR,.82);
  // caballete: dos marcos en aspa con cuñas curvas que lo abrazan
  for(const z of[TZ-.45,TZ+.45]){for(const l of[-1,1]){caja(madera,l*.92,.95,z,.2,1.36,.2,0,0,l*.2);caja(negra,l*1.08,.42,z,.34,.14,.34);t.pon(extruye([[0,0],[.62,0],[.62,.62],[.5,.5],[.36,.3],[.18,.12],[0,.06]],.2),madera,l*.62-(l<0?.0:0),1.12,z-.1+(l<0?.2:0),0,l<0?Math.PI:0,0)}caja(madera,0,1.16,z,2.3,.16,.22);caja(madera,0,.6,z,2.1,.12,.16)}
  for(const l of[-1,1]){caja(madera,l*.98,.7,TZ,.13,.13,1.1);t.huella(l*1.05,TZ+.5,.3,.5)}
  // aro de los nueve tambores, como el que carga el dios del trueno
  const AR=1.6,AZ=TZ-.35,nueve=[];t.pon(new THREE.TorusGeometry(AR,.055,8,LIGERO?50:90),negra,0,TY,AZ);t.pon(new THREE.TorusGeometry(AR+.09,.018,5,LIGERO?50:90),oro,0,TY,AZ);for(const l of[-1,1]){caja(negra,l*1.42,1.05,AZ-.1,.15,1.9,.15,0,0,l*-.06);caja(losa,l*1.48,.42,AZ-.1,.42,.2,.42)}
  for(let i=0;i<9;i++){const a=Math.PI*(1.13-i*1.26/8),x=Math.cos(a)*AR,y=TY+Math.sin(a)*AR;nueve.push([x,y]);tambor(x,y,AZ+.04,.25,.14,{m:rojo});t.pon(new THREE.BoxGeometry(.05,.3,.05),oro,Math.cos(a)*(AR-.26),TY+Math.sin(a)*(AR-.26),AZ-.04,0,0,a-Math.PI/2)}
  const piel=grande=>{const pi=new THREE.MeshStandardMaterial({map:aparte(()=>texPiel(grande)),roughness:.8,envMapIntensity:.5,emissive:0xffffff,emissiveIntensity:.05,bumpMap:T.cloth,bumpScale:.15});pi.emissiveMap=pi.map;
  pi.onBeforeCompile=c=>{c.uniforms.go=SANTUARIO.gol;c.vertexShader='uniform float go;\n'+c.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float r=length(uv-.5)*2.;transformed.z+=(sin(go*62.)*cos(r*1.5708)+.5*sin(go*101.)*cos(r*4.712))*exp(-go*4.2)*.055;}')};return pi},pi=piel();
  const disco=(r)=>{const g=new THREE.CircleGeometry(r,LIGERO?28:48);return g},rg=new THREE.RingGeometry(.001,TR*.87,LIGERO?28:48,LIGERO?5:10);{const P=rg.attributes.position,U=rg.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,P.getX(i)/(TR*1.74)+.5,P.getY(i)/(TR*1.74)+.5)}
  din(rg,piel(1),s,0,TY,TZ+.825);const gp=disco(.216);for(const[x,y]of nueve)din(gp,pi,s,x,y,AZ+.19);
  // las marcas que se encienden: nueve en orden y luego la grande
  { const P=[],U=[],K=[],I=[];[...nueve.map(([x,y])=>[x,y,AZ+.215,.216]),[0,TY,TZ+.9,TR*.87]].forEach(([x,y,z,r],i)=>{P.push(x-r,y-r,z,x+r,y-r,z,x+r,y+r,z,x-r,y+r,z);U.push(0,0,1,0,1,1,0,1);K.push(i,i,i,i);const b=i*4;I.push(b,b+1,b+2,b,b+2,b+3)});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('i',new THREE.Float32BufferAttribute(K,1));g.setIndex(I);
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{m:{value:aparte(texMarca)},m2:{value:aparte(texEmblema)},cu:SANTUARIO.cu,go:SANTUARIO.gol,op:SANTUARIO.op,t:tiempo},vertexShader:`attribute float i;varying vec2 u;varying float k,e;uniform float cu,go,op;void main(){u=uv;float a=cu*9.-i;k=i>8.5?exp(-go*2.6)*.62*smoothstep(0.,.03,go):smoothstep(0.,.25,a)*(.55+.9*exp(-max(0.,a-.2)*1.8));k*=op;e=i;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      fragmentShader:'uniform sampler2D m,m2;uniform float t;varying vec2 u;varying float k,e;void main(){if(k<.004)discard;float d=length(u-.5)*2.,f=e>8.5?texture2D(m2,u).r:texture2D(m,u).r,h=e>8.5?texture2D(m2,u,4.).r:texture2D(m,u,4.).r;gl_FragColor=vec4((vec3(.62,.8,2.5)*f+vec3(.12,.14,.75)*h+vec3(.05,.05,.25)*smoothstep(1.,.2,d))*k,1.);}'}));m.frustumCulled=false;m.renderOrder=3;s.add(m) }
  const gT=glow(s,0x8a8cff,7.5,0,TY,TZ+1.1,0);
  // la manta donde dormía la perra, debajo del tambor
  t.pon(loft([[0,.52,.3],[.05,.55,.32],[.1,.44,.26],[.13,.2,.12],[.135,.01,.01]],'y',{seg:26,rows:12,deform:(p,a)=>{const k=1+.12*(ruido3(p.x*5,p.y*9,p.z*5)-.5)*2;p.x*=k;p.z*=k;p.y*=.8+.5*ruido3(p.x*4,2,p.z*6)}}),materia('roca',{rep:2.4,tinte:0x8c2a30,rug:1,nk:.4,fl}),.1,.35,TZ+.5);

  /* el soporte de las dos espadas: falta una */
  t.luz(2.3,1.2,-4.2,calor,3,1.8);t.en(2.3,.17,-4.98,{ry:-.12,s:1.5},()=>{caja(negra,0,.05,0,.95,.07,.26);for(const l of[-1,1]){caja(negra,l*.34,.3,0,.05,.5,.07);for(const y of[.3,.5])caja(negra,l*.34,y,.07,.05,.04,.12)}caja(oro,0,.09,.131,.9,.012,.006);
    const v=taper([V(-.52,.355,.08),V(-.2,.335,.08),V(.2,.335,.08),V(.42,.345,.08)],.022,.02,{seg:20,rad:8});t.pon(v,rojo);t.pon(new THREE.CylinderGeometry(.05,.05,.014,14),oro,.43,.345,.08,0,0,Math.PI/2);t.pon(taper([V(.44,.346,.08),V(.72,.372,.08)],.018,.018,{seg:8,rad:7}),negra)});t.huella(2.3,-4.9,.6,.5);

  /* el templo, a la izquierda, con la luz prendida */
  const shoji=new THREE.MeshBasicMaterial({map:aparte(texShoji),color:new THREE.Color(1.15,1,.9)});shoji.userData={rep:1,nativo:true};
  t.en(-6.35,0,-7.75,{ry:.3},()=>{ const W=2.35,D=1.5,B=.62,AL=2.95;
    for(let x=-2.9;x<2.9;x+=.58)for(const[z,d]of[[2.15,.5]])bl(x+.29,.16,z,.57,.32,d,{m:seca});caja(seca,0,.14,0,5.7,.28,4.1);for(const x of[-2.7,-1.35,0,1.35,2.7])for(const z of[1.95,-1.8])caja(madera,x,.42,z,.16,.3,.16);
    caja(madera,0,B-.04,.1,6,.1,4.4);caja(rojo,0,B-.1,2.28,6.05,.16,.08);for(let i=0;i<3;i++)caja(madera,0,.13+i*.2,3.05-i*.27,1.7,.09,.34); // tarima y escalones
    for(const x of[-W,-.95,.95,W])for(const z of[D,-D]){t.pon(new THREE.CylinderGeometry(.115,.125,AL-B,14),rojo,x,(AL+B)/2,z);t.pon(new THREE.CylinderGeometry(.13,.14,.1,14),oro,x,B+.05,z);caja(rojo,x,AL-.1,z,.5,.1,.3);caja(rojo,x,AL-.22,z,.32,.1,.26)}
    for(const z of[D,-D]){caja(rojo,0,AL,z,W*2+.7,.18,.2);caja(rojo,0,AL-.42,z,W*2+.3,.12,.12)}for(const x of[-W,W]){caja(rojo,x,AL,0,.2,.18,D*2+.7);caja(yeso,x,1.7,0,.08,2,D*2-.2);caja(rojo,x,1.75,0,.12,.1,D*2)}
    caja(yeso,0,AL-.21,D-.03,W*2,.3,.05);caja(yeso,0,1.7,-D,W*2,2,.06);
    const pa=(x,w)=>{const g=new THREE.PlaneGeometry(w,1.72);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i),u.getX(i));t.pon(g,shoji,x,B+.95,D-.04);caja(negra,x,B+.06,D-.02,w,.12,.07);caja(negra,x,B+1.82,D-.02,w,.07,.07);for(const l of[-1,1])caja(negra,x+l*w/2,B+.95,D-.02,.045,1.8,.07)};pa(-1.95+.3,1.2);pa(1.65,1.2);pa(-.62,.62);pa(.62,.62);
    // adentro, el altar: un espejo redondo y su lámpara
    caja(negra,0,1.3,-.6,1.5,1.4,.1);t.pon(new THREE.CylinderGeometry(.2,.2,.03,24).rotateX(Math.PI/2),oro,0,1.55,-.3);
    t.luz(0,1.8,.9,calor,16,4.2);t.luz(0,1.5,D+1.1,calor,15,4.6);t.luz(-2.4,1.6,D+1.1,calor,8,3.6);t.luz(2.4,1.6,D+1.1,calor,8,3.6);
    // baranda
    for(const l of[-1,1]){for(const y of[.28,.62])caja(rojo,l*2,B+y,2.15,1.9,.055,.055);for(let i=0;i<4;i++)caja(rojo,l*(1.08+i*.61),B+.34,2.15,.075,.72,.075);t.pon(loft([[0,.05,.05],[.05,.075,.075],[.13,.05,.05],[.18,.004,.004]],'y',{seg:10,rows:9}),oro,l*1.08,B+.7,2.15);for(const y of[.28,.62])caja(rojo,l*2.93,B+y,.6,.055,.055,3.1)}
    // techo: alero curvo, vigas que asoman, cumbrera y remates
    t.pon(tejado(3.75,2.95,2.15,1.75,{seg:LIGERO?84:200,fil:LIGERO?9:16,alza:.5,lomo:.055}),teja,0,AL+.12,0,0,0,0,{max:3});t.pon(tejado(3.6,2.8,1.7,1.7,{seg:24,fil:5,alza:.47}),negra,0,AL+.02,0,0,0,0,{max:3});
    for(let x=-3.3;x<=3.31;x+=.3){const c=.5*Math.pow(Math.abs(x)/3.75,4);caja(rojo,x,AL+.06+c,2.25,.075,.09,1.25,.1)}
    caja(teja,0,AL+2.3,0,3.75,.3,.26);caja(oro,0,AL+2.3,.14,3.6,.05,.02);for(const l of[-1,1]){t.pon(taper([V(l*1.75,AL+2.25,0),V(l*2.02,AL+2.42,0),V(l*2.02,AL+2.78,0),V(l*1.84,AL+2.92,0)],.15,.03,{seg:16,rad:8}),teja);for(const q of[-1,1])t.pon(taper([V(l*1.85,AL+2.02,q*.12),V(l*2.6,AL+1.0,q*1.05),V(l*3.3,AL+.44,q*2.1),V(l*3.78,AL+.62,q*2.98)],.09,.06,{seg:26,rad:7}),teja)}
    // soga gorda sobre la entrada
    const f=soga2(t,paja,V(-1.05,AL-.38,D+.24),V(1.05,AL-.38,D+.24),.16,.13);for(const q of[.22,.5,.78]){const p=f(q),w=t.punto(p.x,p.y-.08,p.z+.05);papel.push([w,.3,1.25])}
  });
  for(const[x,z,r]of[[-8.6,-6,1],[-6.7,-5.4,1.4],[-4.6,-5.7,1]])t.huella(x,z,r,.45);

  /* la puerta roja, al borde: por ella se baja al mar de nubes */
  const px=5.75,pz=-6.35;t.en(px,0,pz,{},()=>{for(const l of[-1,1]){t.pon(loft([[0,.2,.2],[.5,.19,.19],[3.7,.15,.15]],'y',{seg:18,rows:20}),rojo,l*1.42,0,0,0,0,l*.035);t.pon(loft([[0,.27,.27],[.42,.25,.25],[.46,.2,.2]],'y',{seg:18,rows:8}),negra,l*1.42,0,0);bl(l*1.42,.05,0,.8,.18,.8,{m:losa});t.huella(l*1.42,.1,.4,.75);t.pon(new THREE.CylinderGeometry(.2,.19,.09,16),negra,l*1.3,3.56,0)}
    caja(rojo,0,2.9,0,3.5,.22,.16);for(const l of[-1,1])caja(rojo,l*1.3,3.07,0,.1,.1,.3);t.pon(vigaCurva(4.1,.2,.3,.2),rojo,0,3.7,0);t.pon(vigaCurva(4.5,.2,.44,.28),rojo,0,3.88,0);t.pon(vigaCurva(4.7,.09,.54,.31),negra,0,4.03,0);caja(negra,0,3.3,.02,.5,.62,.1);caja(oro,0,3.3,.06,.42,.54,.05);caja(negra,0,3.3,.08,.35,.47,.04);
    const f=soga2(t,paja,V(-1.3,2.78,.14),V(1.3,2.78,.14),.24,.11);for(const q of[.16,.39,.61,.84]){const p=f(q),w=t.punto(p.x,p.y-.07,p.z+.04);papel.push([w,q*9,1.35])}
    for(let i=0;i<7;i++)for(const q of[-.75,0,.75])bl(q,-.1-i*.2,-.75-i*.36,.76,.2,.4,{m:losa,tono:1-i*.07})});
  din(new THREE.PlaneGeometry(.3,.3),new THREE.MeshBasicMaterial({map:canvasTex(128,128,g=>{g.fillStyle='#120a0c';g.fillRect(0,0,128,128);g.translate(64,64);g.fillStyle='#d8a040';marcaTrueno(g,54)},true)}),s,px,3.3,pz+.105).castShadow=false;

  /* tambores medianos sobre bancos, inclinados hacia quien los toca */
  for(const[x,z,ry,e]of[[-3.72,-5.3,.35,.5],[3.8,-5.3,-.35,.5],[9.1,-4.9,-.5,.55]]){t.en(x,0,z,{ry},()=>{for(const l of[-1,1]){caja(madera,l*.42,.42,0,.09,.84,.09,0,0,l*-.12);caja(madera,l*.42,.42,-.35,.09,.84,.09,0,0,l*-.12);caja(madera,l*.46,.1,-.17,.12,.1,.6)}caja(madera,0,.3,-.17,.85,.08,.08)});tambor(x,1.02,z-.1,e,.42,{ry,rx:-.35});t.en(x,1.02,z-.1,{ry,rx:-.35},()=>{const p=t.punto(0,0,.425);const q=din(disco(e*.86),pi,s,p.x,p.y,p.z);q.rotation.set(-.35,ry,0,'YXZ')});t.huella(x,z,.55,.65)}

  /* faroles de piedra */
  for(const[x,z,e,g]of[[-7.6,-4.35,1,.3],[-4.75,-4.4,.92,1],[4.85,-4.4,.92,.2],[7.55,-4.4,1,.8],[-10.7,-5.6,1,.2],[10.9,-4.2,.95,.5]]){farolPiedra(t,piedraF,fuego,x,z,e,g);t.luz(x,1.4*e,z+.42,calor,7,4.2);t.luz(x,1.5*e,z,calor,1.2,1.2);farol8.push(glow(s,0xff8a3a,1.5,x,1.42*e,z+.1,.5))}

  /* cerezos: dos grandes que enmarcan, otros detrás */
  const F=[];cerezo(t,corteza,F,8.7,0,-5.7,6.6,2.2,-1,LIGERO?70:150,{a:1.35,rz:.1});cerezo(t,corteza,F,-10,0,-5.2,6.4,.4,1,LIGERO?70:150,{a:1.35,rz:-.08});cerezo(t,corteza,F,-3.3,-.1,-8.4,5.4,1.2,1,LIGERO?50:110,{a:1.2,l:1,tono:.8});cerezo(t,corteza,F,3.6,-.2,-7.3,4.9,3.3,1,LIGERO?46:100,{a:1.2,l:1,tono:.85,rz:-.06});
  { const f=soga2(t,paja,V(-10.3,1.35,-4.86),V(-9.62,1.35,-4.86),.05,.09);papel.push([V(f(.5).x,1.22,-4.76),2,1.2]) }
  florece(s,F,tiempo,rafa);
  // montones de pétalos que el viento arrima a los escalones y a las raíces
  { const mP=new THREE.MeshStandardMaterial({map:texPetalo,alphaTest:.5,side:THREE.DoubleSide,roughness:1,envMapIntensity:.4}),N=LIGERO?220:700,q=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),mP,N),d=new THREE.Object3D(),c=new THREE.Color();
    for(let i=0;i<N;i++){const u=rnd();let x,y=.012,z;if(u<.34){x=rr(-3.5,3.5);z=-4.8+Math.pow(rnd(),2)*.5}else if(u<.5){x=rr(-3.1,3.1);y=.185;z=rr(-5.05,-4.88)}else if(u<.75){x=8.7+rr(-1.7,1.5);z=-4.6+rr(-.5,1)}else{x=-9.6+rr(-1.4,2);z=-4.2+rr(-.6,1)}d.position.set(x,y+rnd()*.012,z);d.rotation.set(-1.571+rr(-.35,.35),rr(-.35,.35),rnd()*6.3);d.scale.setScalar(rr(.045,.075));d.updateMatrix();q.setMatrixAt(i,d.matrix);const k=rr(.55,1);q.setColorAt(i,c.setRGB(k,k*.8,k*.86))}q.frustumCulled=false;s.add(q) }
  petalos(s,tiempo,avance,rafa);

  /* estandartes rojos y faroles de papel */
  const eT=aparte(texEstandarte),tE=contraluz(new THREE.MeshStandardMaterial({map:eT,roughness:.75,side:THREE.DoubleSide,bumpMap:T.cloth,bumpScale:.5}),.45);
  for(const[x,z,h,f]of[[-2.75,-7.05,4.3,0],[2.55,-7.05,4.3,1.9],[-8.75,-4.7,4,3.3],[7.75,-5.6,4.1,4.6]]){t.pon(taper([V(x,0,z),V(x+.01,h*.5,z),V(x,h,z)],.035,.024,{seg:12,rad:7}),negra);t.pon(new THREE.SphereGeometry(.055,10,8),oro,x,h+.03,z);caja(negra,x+.3,h-.12,z,.68,.03,.03);t.huella(x,z,.16,.45);const b=mesh(bandera(.62,2.35),tE,s,x+.02,h-.15,z);b.castShadow=!LIGERO;b.frustumCulled=false;vuelan.push([b,f])}
  const mL=new THREE.MeshStandardMaterial({color:0xff6a4a,emissive:0xff4a22,emissiveIntensity:1.25,roughness:.8,map:canvasTex(256,128,g=>{g.fillStyle='#fff';g.fillRect(0,0,256,128);for(let i=0;i<13;i++){g.fillStyle='rgba(60,8,4,.5)';g.fillRect(0,i*10+3,256,2.4)}g.fillStyle='#1c0606';for(const x of[64,192]){g.save();g.translate(x,64);marcaTrueno(g,34);g.restore()}},true)});mL.emissiveMap=mL.map;const mLn=new THREE.MeshStandardMaterial({color:0x181014,roughness:.6}),gL=loft([[-.24,.1,.1],[-.2,.16,.16],[-.08,.205,.205],[0,.21,.21],[.08,.205,.205],[.2,.16,.16],[.24,.1,.1]],'y',{seg:22,rows:18}),papeles=[];
  const farolillo=(x,y,z,e,f)=>{const G=group(s,x,y,z);din(new THREE.CylinderGeometry(.006,.006,.3,4),mLn,G,0,-.15,0);const c=group(G,0,-.3-.27*e,0);c.scale.setScalar(e);const b=din(gL,mL,c,0,0,0,0,-1.2);b.castShadow=false;for(const l of[-1,1])din(new THREE.CylinderGeometry(.1,.1,.05,14),mLn,c,0,l*.255,0);din(new THREE.CylinderGeometry(.018,.004,.26,6),mL,c,0,-.4,0).castShadow=false;const g=glow(G,0xff5a2a,1.25*e,0,-.3-.27*e,.1,.42);papeles.push([G,g,f]);t.luz(x,y-.6,z+.25,[1,.3,.12],3.2*e,2.8)};
  // en el alero del templo y en la puerta
  t.en(-6.35,0,-7.75,{ry:.3},()=>{for(const[x,f]of[[-2.6,0],[-1.5,1.4],[1.5,2.8],[2.6,4.2]]){const p=t.punto(x,2.86,2.35);pend.push([p.x,p.y,p.z,.95,f])}});for(const q of pend)farolillo(...q);farolillo(px-1.95,3.72,pz+.05,1.1,.7);farolillo(px+1.95,3.72,pz+.05,1.1,2.2);
  // los papeles de las sogas
  const gz=zigzag(),mz=new THREE.MeshStandardMaterial({color:0xf0ecf4,roughness:.9,side:THREE.DoubleSide,emissive:0x8a88a8,emissiveIntensity:.16}),tiras=papel.map(([p,f,e])=>{const m=din(gz,mz,s,p.x,p.y,p.z);m.scale.setScalar(e);return[m,f]});

  /* aire y luz fría que sube de las nubes */
  t.luz(0,1,-9,frio,14,7);t.luz(5.8,1.4,-8.6,frio,14,6);t.luz(-2,2.4,-9.6,frio,8,5);t.luz(10,2,-8,frio,10,6);t.luz(0,4.9,-7.4,frio,5,4);
  bruma(s,tiempo,-7.8,-.1,36,3,[.2,.17,.34],.34,-.8);bruma(s,tiempo,-4.4,.18,30,1.1,[.22,.2,.36],.2,-1.1);bruma(s,tiempo,1.2,.16,24,.6,[.24,.22,.36],.1,-1.4);

  /* primer plano: una rama en flor arriba y un farol a oscuras */
  const cerca=new THREE.Group();s.add(cerca);{const mR=new THREE.MeshStandardMaterial({color:0x140e14,roughness:.9}),f=[],ra=(p,a,b)=>{cerca.add(new THREE.Mesh(taper(p,a,b,{seg:18,rad:6}),mR))};
    ra([V(-5.6,3.15,0),V(-4.4,2.98,.05),V(-3.5,3.06,0),V(-2.7,2.86,0)],.06,.012);ra([V(-4.5,3,0),V(-4,2.62,.05),V(-3.65,2.5,0)],.03,.007);ra([V(-3.6,3.05,0),V(-3.1,3.3,0),V(-2.6,3.34,0)],.025,.006);ra([V(5.8,3.3,0),V(4.9,3.02,0),V(4.2,3.1,0)],.05,.01);
    for(const[x,y]of[[-5.1,3.12],[-4.75,2.95],[-4.35,3.08],[-4.05,2.68],[-3.7,2.52],[-3.85,3.12],[-3.3,2.98],[-2.8,2.88],[-3,3.3],[-2.6,3.34],[-4.5,2.8],[5.4,3.22],[5,3],[4.6,3.12],[4.25,3.1],[4.8,2.86]])for(let j=0;j<(LIGERO?1:2);j++)f.push([V(x+rr(-.1,.1),y+rr(-.08,.08),rr(-.12,.12)),V(0,.5,-.9),rr(.3,.46),.17]);florece(cerca,f,tiempo,rafa,.05)}

  let ka=null,susto=0,prox=1.8,edad=99,fz=1,suena=9,viento=0;const D=s.children.filter(o=>o.isDirectionalLight),d0=D.map(l=>l.userData.i),fg=s.fog.color.clone(),fr=new THREE.Color(0x6a62a0),{cu,gol,op}=SANTUARIO;
  const anima=k=>{
    const dt=ka===null?0:Math.min(.1,Math.max(0,k-ka));ka=k;const E=typeof esc==='object'&&esc,vivo=E&&E.act&&E.act.s===s&&typeof Sonido==='object';susto=Math.max(susto*Math.exp(-dt*1.4),E?Math.min(1,(E.ab||0)*170):0);
    const g=Math.min(1.3,.22+.7*Math.pow(Math.max(0,Math.sin(k*.41+.8*Math.sin(k*.19))),3)+susto*.35);rafa.value+=(g-rafa.value)*Math.min(1,dt*1.9);viento+=dt*(.6+2.2*rafa.value);avance.value+=dt*(.5+3.4*rafa.value);
    // rayo → la cuenta recorre el aro → golpe del tambor grande, justo cuando llega el trueno
    prox-=dt;edad+=dt;gol.value+=dt;if(prox<0||RELAMPAGO.ya){RELAMPAGO.ya=0;prox=6.5+Math.random()*6;edad=0;fz=.65+Math.random()*.35;suena=.45+(1-fz)*1.8;rayo.cae();if(vivo&&Sonido.trueno)Sonido.trueno(fz,RELAMPAGO.x.value)}
    const a=edad,luz=fz*(Math.min(1,a/.035)*Math.exp(-a*5.2)+(a>.3?.55*Math.min(1,(a-.3)/.05)*Math.exp(-(a-.3)*2.6):0));RELAMPAGO.luz.value=luz;rayo.brilla(luz,fz*Math.exp(-a*7)*1.3);
    if(a>=suena&&a-dt<suena){gol.value=0;if(vivo&&Sonido.retumbo)Sonido.retumbo(fz)}
    cu.value=Math.min(1.4,a/suena);op.value=1-suav(suena+.5,suena+2.2,a);gT.material.opacity=.22*Math.exp(-gol.value*3)*op.value;
    D[1].userData.i=d0[1]*(1+1.5*luz);D[2].userData.i=d0[2]*(1+1.3*luz);D[0].userData.i=d0[0]*(1+.22*luz);s.fog.color.copy(fg).lerp(fr,Math.min(1,luz)*.45);
    const R=rafa.value;for(const[o,g,f]of papeles){o.rotation.z=.04+.17*R*(.7+.5*Math.sin(k*2.7+f))+.05*Math.sin(k*3.9+f*2);o.rotation.x=.06*Math.sin(k*2.9+f);g.material.opacity=.4+.05*Math.sin(k*9+f*3)}
    for(const[m,f]of tiras){m.rotation.z=.1+.55*R*(.7+.4*Math.sin(k*5.3+f))+.08*Math.sin(k*3.1+f);m.rotation.y=.35*Math.sin(k*2.3+f*1.7)*(.4+R)}
    farol8.forEach((g,i)=>g.material.opacity=.44+.06*Math.sin(k*9.7+i*3)+.05*Math.sin(k*15.1+i));for(const[m,f]of vuelan)ondea(m,k*.8+viento*.24,f);if(E&&E.cam){cerca.position.z=Math.max(1.6,E.cam.position.z-3.4);cerca.position.y=E.cam.position.y-1.95}};
  arboledaTrueno(s,t,tiempo,rafa);
  return{fuegos:[],telas,llamas:[],piso:suelo,anima,sombras:!LIGERO,prof:(x,y,z)=>(.66+.34*suav(-.1,1.1,y+(z>-3.4?1.5:0)))*(1-.3*suav(8,13,Math.abs(x)))}
}

LUGARES.trueno={arma:(...a)=>santuario(...a),seed:91,fog:0x1e1a36,lejos:44,cielo:reflejosTormenta,luz:[0xe8dcf0,0x9c98f4,0xb48cf0,0xff7a4a],pi:3.2,
  fz:[2,3.6,2.8],pos:[,[-3.6,5.4,-8],[5,4,-5]],contra:1,mota:[120,.016,[.8,.6,.8],-1,2.2,1.2]};
