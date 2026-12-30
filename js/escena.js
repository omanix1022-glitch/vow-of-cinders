// Escenarios, cámara, efectos y acabado de imagen.

/* ---------- partículas ---------- */
const PART_V=`attribute vec3 iPos;attribute vec3 iVel;attribute vec4 iCol;attribute vec3 iTam;varying vec4 vC;varying vec2 vU;varying float vS;
void main(){vC=iCol;vS=fract(float(gl_InstanceID)*.61803);vU=position.xy;vec4 c=viewMatrix*vec4(iPos,1.);vec2 d=(viewMatrix*vec4(iVel,0.)).xy;float l=length(d);d=l>.001?d/l:vec2(1.,0.);
c.xy+=d*position.x*(iTam.x+l*iTam.y)+vec2(-d.y,d.x)*position.y*iTam.x;gl_Position=projectionMatrix*c;}`;
// Lengua de fuego: se va deshaciendo con ruido a medida que muere
const LLAMA_F=`varying vec4 vC;varying vec2 vU;varying float vS;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 q=vU;float vida=vC.a;vec2 s=vec2(vS*61.,vS*37.);q.y+=(n(vec2(q.x*1.7-vida*3.,0.)+s)-.5)*.7;
float ancho=mix(.85,.12,smoothstep(-.6,1.,q.x));float d=max(0.,1.-length(vec2(q.x,q.y/ancho*.8)));
float r=n(q*vec2(1.8,3.2)+s+vec2(vida*2.5,0.))*.65+n(q*vec2(4.,7.)+s)*.35;d=max(0.,d*1.7-r*(1.25-vida*.75));d=min(d,1.);
gl_FragColor=vec4(vC.rgb*mix(vec3(.55,.3,.2),vec3(1.5,1.9,2.2),d*d),1.);float a=smoothstep(0.,.4,d)*min(1.,vida*1.6);gl_FragColor=vec4(gl_FragColor.rgb*a*.8,a*.55);}`;
class Particulas{
  constructor(n,aditivo,frag,clase){ // clase: shaders de js/llamaradas.js
    this.n=n;this.i=0;this.d=new Float32Array(n*8);// vida, vidaTotal, gravedad, freno, tam, tamFin, estira, alfa
    const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
    const at=(k,s)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a};
    this.P=at('iPos',3);this.V=at('iVel',3);this.C=at('iCol',4);this.S=at('iTam',3);this.g=g;
    this.m=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:PART_V,fragmentShader:frag||`varying vec4 vC;varying vec2 vU;void main(){float r=max(0.,1.-length(vU));float a=${aditivo?'r*r*(.35+r*1.6)':'r*r*(3.-2.*r)'};gl_FragColor=vec4(vC.rgb,vC.a*a);}`,
      transparent:true,depthWrite:false,blending:frag?THREE.CustomBlending:aditivo?THREE.AdditiveBlending:THREE.NormalBlending,blendSrc:frag?THREE.OneFactor:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,...clase}));
    this.m.frustumCulled=false;this.m.renderOrder=aditivo?6:4;
  }
  emite(x,y,z,vx,vy,vz,col,vida,tam,o={}){
    const i=this.i;this.i=(i+1)%this.n;this.P.setXYZ(i,x,y,z);this.V.setXYZ(i,vx,vy,vz);this.C.setXYZW(i,col[0],col[1],col[2],1);
    this.d.set([vida,vida,o.g||0,o.f||0,tam,o.fin===undefined?0:o.fin,o.e||0,o.a||1],i*8);this.S.array[i*3+2]=(o.c??(Math.min(...col)<.05?1:0))+Math.random()*.999;
  }
  paso(dt){
    const d=this.d,P=this.P.array,V=this.V.array,C=this.C.array,S=this.S.array;
    for(let i=0;i<this.n;i++){const k=i*8;if(d[k]<=0){S[i*3]=0;C[i*4+3]=0;continue}
      d[k]-=dt;const u=Math.max(0,d[k]/d[k+1]),fr=Math.exp(-d[k+3]*dt),j=i*3;
      V[j]*=fr;V[j+1]=V[j+1]*fr-d[k+2]*dt;V[j+2]*=fr;for(let q=0;q<3;q++)P[j+q]+=V[j+q]*dt;
      if(P[j+1]<.015&&d[k+2]>0){P[j+1]=.015;V[j+1]*=-.35}
      S[j]=d[k+5]+(d[k+4]-d[k+5])*u;S[j+1]=d[k+6];C[i*4+3]=d[k+7]*Math.min(1,u*2.2)}
    this.P.needsUpdate=this.V.needsUpdate=this.C.needsUpdate=this.S.needsUpdate=true;
  }
}
const COL={fuego:[4.2,1.35,.28],fuego2:[2.6,.55,.1],oro:[4,2.5,1],blanco:[3.6,3.3,2.9],hielo:[.7,2.6,3.8],hielo2:[2.4,3.8,4.4],polvo:[.2,.17,.145],ceniza:[.07,.06,.055],nieve:[.4,.5,.56],arena:[.46,.22,.08],musgo:[.1,.115,.06],runa:[1.9,1.05,4.4],runa2:[3.2,2.7,4.8],tinta:[.035,.02,.075],veneno:[.95,3.5,.4],veneno2:[2.6,4.2,1.1],bruma:[.09,.2,.045],luna:[.55,1.5,4.2],pena:[3.4,1.3,2.1],rosa:[4.2,.8,2.3],rosa2:[4,2.5,3.4],trueno:[3.4,.5,.6],petalo:[2.4,1.1,1.5],luz:[2.5,1.75,.72],luz2:[1.9,1.15,2.3]};
ANILLO_DE=[[COL.pena,8],[COL.luna,9],[COL.fuego,10],[COL.runa,11],[COL.oro,12],[COL.hielo,13],[COL.blanco,14],[COL.veneno,15],[COL.luz,12]];
const TONO={kaelor:COL.fuego,vornak:COL.hielo,vaelen:COL.runa,astrid:COL.veneno,voto:COL.fuego,lobo:COL.luna,lynk:COL.oro,isolde:COL.pena,paula:COL.rosa,maia:COL.trueno,emma:COL.luz},TONO_EL={luz:[1.3,.82,.3],trueno:COL.trueno,mazo:COL.rosa,campana:COL.oro,luna:COL.luna,puno:COL.oro,fuego:COL.fuego,hielo:COL.hielo,garra:COL.hielo2,corte:COL.oro,runa:COL.runa,veneno:COL.veneno};
const BOOM_C=[1.15,.29,.04],BROTE_C=[1.5,.38,.05];
const az=(a,b)=>a+(b-a)*Math.random();

const texEstrella=canvasTex(256,256,g=>{g.translate(128,128);for(let i=0;i<14;i++){g.rotate(Math.PI*2/14+(i%3)*.05);const l=i%2?122:70,q=g.createLinearGradient(0,0,l,0);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.beginPath();g.moveTo(0,-7);g.lineTo(l,0);g.lineTo(0,7);g.fill()}
  const q=g.createRadialGradient(0,0,0,0,0,60);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(-60,-60,120,120)});
const texAro=canvasTex(256,256,g=>{const q=g.createRadialGradient(128,128,60,128,128,126);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.8,'rgba(255,255,255,.03)');q.addColorStop(.93,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,256,256)});

// Estrella de cinco puntas redondeadas, para Paula
const texPetalo=canvasTex(128,128,g=>{const q=g.createLinearGradient(0,20,0,116);q.addColorStop(0,'#fff');q.addColorStop(.6,'#ffd9e4');q.addColorStop(1,'#ff9dba');g.fillStyle=q;g.beginPath();g.moveTo(64,116);g.bezierCurveTo(14,88,22,34,50,16);g.lineTo(64,32);g.lineTo(78,16);g.bezierCurveTo(106,34,114,88,64,116);g.fill()}); // pétalo de cerezo
const texZarpa=canvasTex(256,256,g=>{for(const[b,a]of[[18,.5],[0,1]]){g.shadowColor='#fff';g.shadowBlur=b;g.fillStyle=`rgba(255,255,255,${a})`;g.beginPath();g.arc(88,128,104,-1.25,1.25);g.arc(56,128,116,1.03,-1.03,true);g.fill()}}); // corte en media luna
// La flor de luz de Emma y media polilla
const texFlor=canvasTex(512,512,g=>{g.translate(256,256);g.shadowColor='#fff';for(const[n,r,w,a]of[[8,236,.3,.4],[8,170,.34,.7],[6,96,.4,1]])for(let i=0;i<n;i++){g.save();g.rotate(i*Math.PI*2/n+(r===170?Math.PI/8:0));g.globalAlpha=a;g.shadowBlur=10;const q=g.createLinearGradient(0,0,r,0);q.addColorStop(0,'rgba(255,255,255,.05)');q.addColorStop(1,'rgba(255,255,255,.5)');g.fillStyle=q;g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.moveTo(14,0);g.bezierCurveTo(r*.35,-r*w,r*.8,-r*w,r,0);g.bezierCurveTo(r*.8,r*w,r*.35,r*w,14,0);g.fill();g.stroke();g.restore()}});
const texPolilla=canvasTex(256,256,g=>{g.translate(0,128);g.shadowColor=g.fillStyle=g.strokeStyle='#fff';const ala=()=>{g.beginPath();g.moveTo(6,0);g.bezierCurveTo(50,-90,190,-130,236,-92);g.bezierCurveTo(226,-40,130,-4,60,6);g.bezierCurveTo(140,8,176,44,132,104);g.bezierCurveTo(108,82,40,60,6,0)};g.shadowBlur=14;g.globalAlpha=.42;ala();g.fill();g.globalAlpha=1;g.lineWidth=6;ala();g.stroke();g.lineWidth=3;for(const[x,y]of[[220,-90],[170,-60],[125,92]]){g.beginPath();g.moveTo(8,0);g.quadraticCurveTo(x*.5,y*.7,x,y);g.stroke()}g.beginPath();g.arc(168,-68,14,0,7);g.fill()});
const texLucero=canvasTex(256,256,g=>{g.translate(128,128);const pinta=(r,c,w)=>{g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.52:r;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath();g.lineJoin='round';g.lineWidth=w;g.strokeStyle=g.fillStyle=c;g.stroke();g.fill()};
  g.shadowColor='#fff';g.shadowBlur=26;pinta(66,'rgba(255,255,255,.55)',26);g.shadowBlur=0;pinta(48,'#fff',14)});

const texSombra=canvasTex(128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=8;i++){const u=i/8;q.addColorStop(u,`rgba(255,255,255,${(1-u*u)**2})`)}g.fillStyle=q;g.fillRect(0,0,128,128)});

// Marca del impacto, dibujada por fórmula y girada hacia donde va el golpe.
// tipo 0 estallido, 1 tajo, 2 zarpazo, 3 cristales de hielo. u baja de 1 a 0
const MARCA_F=`uniform vec3 c;uniform float u,tipo,s;varying vec2 q;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float t=1.-u,a=0.,cen=0.,r=length(q);vec2 d=q/max(r,.001);
if(tipo<.5){float p=n(d*3.2+s*23.)*.65+n(d*9.+s*11.)*.45,L=mix(.22,1.,p*p)*(.72+.28*d.x)*(.55+.45*min(1.,t*4.));a=smoothstep(L,L*.25,r)*smoothstep(t*.75-.28,t*.75,r)*u;cen=smoothstep(.2,0.,r)*u*.5;}
else if(tipo<1.5){float w=.075*(1.-q.x*q.x)*(.25+.75*u)+.0001,y=abs(q.y-.3*q.x*q.x+.12);a=smoothstep(w,w*.15,y)*step(q.x,t*9.-1.)*min(1.,u*1.8);cen=smoothstep(w*.45,0.,y)*a;a+=smoothstep(w*4.,0.,y)*.16*a+smoothstep(.3,0.,y)*(1.-q.x*q.x)*.07*u;}
else if(tipo<2.5){for(int i=0;i<3;i++){float f=float(i)-1.,x=q.x*1.08+f*.12,w=.055*max(0.,1.-x*x)*(.3+.7*u)+.0001,y=abs(q.y-f*.3-.2*q.x*q.x+.08+(n(vec2(q.x*7.,f+s*9.))-.5)*.05);float b=smoothstep(w,w*.1,y)*step(x,t*9.-1.-f*.25)*min(1.,u*1.8);a+=b;cen+=smoothstep(w*.5,0.,y)*b;}}
else{float k=11.,g=atan(q.y,q.x)/6.2832*k+s,i=floor(g),m=abs(fract(g)-.5),L=(.35+.65*h(vec2(mod(i,k),floor(s*7.))))*min(1.,t*7.),b=step(m,.42*(1.-r/L))*step(r,L);a=b*(.35+.65*step(fract(g),.5))*u;cen=smoothstep(.18,0.,r)*u*.5;}
a*=1.-smoothstep(.9,1.,max(abs(q.x),abs(q.y)));gl_FragColor=vec4(mix(c,vec3(max(c.r,max(c.g,c.b))),min(1.,cen))*(a+cen*.6),1.);}`;
// Hacia dónde corta cada golpe, en radianes (0 = recto, positivo = hacia arriba)
const ANGULO={HP:-.8,cHP:1.2,cHK:-.06,jH:-.9,LP:-.18,cLP:.05,jL:-.45,colmillo:1.3,rosa:1.3,dedos:-1.2,gjete:-1.1,paso:-1,zarpa:-.65,super:-.15,TH:-.5,tinta:1.3,alba:1.3,picada:-1.1,velo:.1};
const texGrieta=canvasTex(512,512,g=>{let k=7;const r=()=>(k=(k*16807)%2147483647)/2147483647;g.strokeStyle='#fff';g.lineCap='round';
  const rama=(x,y,a,l,w)=>{while(l>0&&w>.5){const p=8+r()*16;a+=(r()-.5)*.8;const nx=x+Math.cos(a)*p,ny=y+Math.sin(a)*p;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke();x=nx;y=ny;l-=p;w*=.93;if(r()<.24)rama(x,y,a+(r()<.5?-1:1)*(.5+r()*.6),l*.5,w*.7)}};
  for(let i=0;i<10;i++)rama(256,256,i/10*6.28+r()*.4,130+r()*100,9)});
const texEscarcha=canvasTex(512,512,g=>{let k=31;const r=()=>(k=(k*16807)%2147483647)/2147483647;const q=g.createRadialGradient(256,256,0,256,256,240);q.addColorStop(0,'rgba(255,255,255,.5)');q.addColorStop(.6,'rgba(255,255,255,.22)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,512,512);g.strokeStyle='rgba(255,255,255,.75)';
  for(let i=0;i<26;i++){const a=i/26*6.28+r()*.2,l=110+r()*130;for(let d=20;d<l;d+=13){const x=256+Math.cos(a)*d,y=256+Math.sin(a)*d,s=(1-d/l)*26;g.lineWidth=2.4*(1-d/l)+.4;for(const z of[-1,0,1]){g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a+z*.9)*(z?s:14),y+Math.sin(a+z*.9)*(z?s:14));g.stroke()}}}});

// Sello de Vaelen: dos círculos, una estrella y seis letras
const texSello=canvasTex(512,512,g=>{g.translate(256,256);g.strokeStyle='#fff';g.shadowColor='#fff';g.shadowBlur=9;for(const[r,w]of[[240,6],[176,3],[84,3]]){g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,7);g.stroke()}
  g.lineWidth=3;for(const a of[0,Math.PI]){g.beginPath();for(let i=0;i<3;i++)g.lineTo(Math.sin(a+i*2.0944)*174,-Math.cos(a+i*2.0944)*174);g.closePath();g.stroke()}
  for(let i=0;i<6;i++){g.save();g.rotate(i*1.0472+.5236);g.drawImage(RUNAS[i].image,-27,-235,54,54);g.restore()}g.drawImage(RUNAS[2].image,-52,-52,104,104)});
const texColumna=canvasTex(64,256,g=>{const q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.65,'rgba(255,255,255,.4)');q.addColorStop(1,'rgba(255,255,255,1)');g.fillStyle=q;for(let i=0;i<16;i++){g.globalAlpha=.25+.75*((i*37%16)/16);g.fillRect(i*4,(i*53%16)*7,4,256)}});

class Efectos{
  constructor(){
    this.g=group();this.luz=new Particulas(1500,true);this.humo=new Particulas(500,false,null,FX&&{uniforms:{tHu:{value:FX.humo},tm:RELOJ},vertexShader:HUMO_V,fragmentShader:HUMO_F});this.fuego=new Particulas(900,true,LLAMA_F,FX&&{uniforms:{tLl:{value:FX.llama},tm:RELOJ},vertexShader:LLAMA_V,fragmentShader:LLAMA_LF});this.g.add(this.fuego.m,this.humo.m,this.luz.m);
    if(FX){this.rayos=new Particulas(90,true,ARCO_F,{uniforms:{tAr:{value:FX.arcos},tm:RELOJ},vertexShader:ARCO_V,blending:THREE.AdditiveBlending});this.g.add(this.rayos.m)}
    this.dest=[];for(let i=0;i<16;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texEstrella,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,transparent:true}));s.visible=false;s.renderOrder=8;this.g.add(s);this.dest.push({s,v:0})}
    this.aros=[];for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:texAro,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));m.rotation.x=-Math.PI/2;m.position.y=.03;m.visible=false;this.g.add(m);this.aros.push({m,v:0})}
    const plano=new THREE.PlaneGeometry(2,2);
    this.marcas=[];for(let i=0;i<10;i++){const m=new THREE.Mesh(plano,new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Vector3()},u:{value:0},tipo:{value:0},s:{value:0}},vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:MARCA_F,side:THREE.DoubleSide,transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending}));m.visible=false;m.renderOrder=7;this.g.add(m);this.marcas.push({m,v:0})}
    // huellas en el piso: grietas que se enfrían y escarcha que se derrite
    this.suelos=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(plano,new THREE.ShaderMaterial({uniforms:{t:{value:texGrieta},c:{value:new THREE.Vector3()},b:{value:new THREE.Vector3()},u:{value:0}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'uniform sampler2D t;uniform vec3 c,b;uniform float u;varying vec2 q;void main(){vec4 m=texture2D(t,q);float a=m.a*m.r,r=length(q-.5)*2.;float k=smoothstep(.35,1.,u)*smoothstep(1.,.1,r);gl_FragColor=vec4(b+c*k*k,a*min(1.,u*2.5)*(1.-smoothstep(.75,1.,r)));}',transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.visible=false;m.renderOrder=1;this.g.add(m);this.suelos.push({m,v:0})}
    const mh=new THREE.MeshStandardMaterial({color:0x9fdcee,roughness:.1,metalness:.1,transparent:true,opacity:.82,flatShading:true,emissive:0x2a86a8,emissiveIntensity:.7}),gc=new THREE.ConeGeometry(.16,1,5).translate(0,.5,0);
    this.crist=[];for(let i=0;i<16;i++){const m=new THREE.Mesh(gc,mh);m.visible=false;m.castShadow=true;this.g.add(m);this.crist.push({m,v:0,r:0})}
    this.foco=new THREE.PointLight(0xffffff,0,7,1.6);this.g.add(this.foco);
    this.ola=new THREE.PointLight(0xff7426,0,5,1.6);this.g.add(this.ola);
    // letras sueltas, columnas de luz, rastros de bala y los proyectiles de cada lado
    const brillo=(map,color=[1,1,1],op=1)=>new THREE.MeshBasicMaterial({map,color:new THREE.Color(...color),opacity:op,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),pl=new THREE.PlaneGeometry(1,1);
    this.letras=[];for(let i=0;i<26;i++){const m=new THREE.Mesh(pl,brillo(RUNAS[i%6]));m.visible=false;m.renderOrder=7;this.g.add(m);this.letras.push({m,v:0})}
    this.hojas=[];for(let i=0;i<(LIGERO?22:48);i++){const m=new THREE.Mesh(pl,brillo(texPetalo));m.material.blending=THREE.NormalBlending;m.visible=false;m.renderOrder=7;this.g.add(m);this.hojas.push({m,v:0})}
    this.astros=[];for(let i=0;i<24;i++){const m=new THREE.Mesh(pl,brillo(texLucero));m.material.blending=THREE.NormalBlending;m.visible=false;m.renderOrder=7;this.g.add(m);this.astros.push({m,v:0})}
    const gcol=new THREE.CylinderGeometry(.36,.46,1,18,1,true).translate(0,.5,0);
    this.cols=[];for(let i=0;i<6;i++){const m=group(this.g),a=new THREE.Mesh(gcol,brillo(texColumna,COL.runa)),b=new THREE.Mesh(gcol,brillo(texColumna,COL.runa2));b.scale.set(.5,1.1,.5);m.add(a,b);a.renderOrder=b.renderOrder=6;m.visible=false;this.cols.push({m,a,b,v:0})}
    this.trazas=[];for(let i=0;i<5;i++){const m=new THREE.Mesh(pl,brillo(T.glow,COL.veneno2));m.visible=false;m.renderOrder=6;this.g.add(m);this.trazas.push({m,v:0})}
    this.tiros=[0,1].map(()=>{
      const o={},G=()=>{const g=group(this.g);g.visible=false;return g};
      o.glifo=G();const aro=new THREE.Mesh(pl,brillo(texSello,[1.05,.5,2.6]));aro.scale.setScalar(1.05);const L=new THREE.Mesh(pl,brillo(RUNAS[0],[1.5,1.15,2.5]));L.scale.setScalar(.62);L.position.z=.04;const h=new THREE.Mesh(pl,brillo(T.glow,[.7,.3,1.9],.16));h.scale.setScalar(1.7);o.glifo.add(h,aro,L);o.glifo.userData={aro,L};
      o.disco=G();{const a=new THREE.Mesh(pl,brillo(texSello,[2.6,1.5,.45])),b=new THREE.Mesh(pl,brillo(texAro,[3,2,.8],.8)),h=new THREE.Mesh(pl,brillo(T.glow,[1.6,.85,.2],.28));a.scale.setScalar(.95);b.scale.setScalar(1.15);h.scale.setScalar(1.8);o.disco.add(h,a,b);o.disco.userData={a}}
      o.rayo=G();{for(const s of[1,-1])for(const[k,col,z]of[[1.35,[3.2,.3,.45],0],[1.15,[4,2.6,2.8],.01]]){const a=new THREE.Mesh(pl,brillo(texZarpa,col));a.scale.set(k*.8,k,1);a.rotation.z=s*.62;a.position.z=z;o.rayo.add(a)}const h=new THREE.Mesh(pl,brillo(T.glow,[2.4,.3,.4],.6));h.scale.setScalar(1.8);o.rayo.add(h)}
      o.lucero=G();{const a=new THREE.Mesh(pl,brillo(texLucero,[4,1.1,2.5])),b=new THREE.Mesh(pl,brillo(texLucero,[4,3.2,3.7])),h=new THREE.Mesh(pl,brillo(T.glow,[2.6,.5,1.4],.7));a.scale.setScalar(1.05);b.scale.setScalar(.55);h.scale.setScalar(1.9);b.position.z=.01;o.lucero.add(h,a,b);o.lucero.userData={a,b}}
      o.luz=G();{const h=new THREE.Mesh(pl,brillo(T.glow,[.6,.36,.12],.5)),n=new THREE.Mesh(pl,brillo(T.glow,[1.5,1.25,.8],.9)),A=[1,-1].map(s=>{const g=group(o.luz),a=new THREE.Mesh(pl,brillo(texPolilla,[1.5,.95,.36]));a.position.x=s*.35;a.scale.set(s*.7,.9,1);g.add(a);return g});h.scale.setScalar(1.8);n.scale.set(.2,.62,1);o.luz.add(h,n);o.luz.userData={A}}
      o.flor=G();{const s=new THREE.Mesh(pl,brillo(texFlor,[1.7,1.15,.5]));s.rotation.x=-Math.PI/2;o.flor.add(s);o.flor.position.y=.03;o.flor.userData={s}}
      o.flecha=G();{const f=flechaLuz();o.flecha.add(f);for(const[w,h,x,k]of[[1.9,.3,-.55,.5],[.7,.22,.36,.9]]){const m=new THREE.Mesh(pl,brillo(T.glow,[2.6,1.6,.55],k));m.scale.set(w,h,1);m.position.x=x;o.flecha.add(m)}f.rotation.y=Math.PI/2}
      o.sello=G();const s=new THREE.Mesh(pl,brillo(texSello,COL.runa));s.rotation.x=-Math.PI/2;o.sello.add(s);o.sello.position.y=.03;o.sello.userData={s};
      o.bala=G();const b=new THREE.Mesh(pl,brillo(T.glow,COL.veneno2)),k=new THREE.Mesh(pl,brillo(T.glow,COL.blanco));b.scale.set(1.5,.2,1);b.position.x=-.45;k.scale.set(.42,.15,1);o.bala.add(b,k);
      o.frasco=G();const vid=new THREE.MeshStandardMaterial({color:0x9fd08a,roughness:.08,metalness:.1,transparent:true,opacity:.75,emissive:0x3f9a1c,emissiveIntensity:1.1}),v=new THREE.Mesh(new THREE.SphereGeometry(.105,14,10),vid),cu=new THREE.Mesh(new THREE.CylinderGeometry(.034,.045,.12,10),vid),co=new THREE.Mesh(new THREE.CylinderGeometry(.036,.03,.05,8),new THREE.MeshStandardMaterial({color:0x5a3f26,roughness:.9}));cu.position.y=.14;co.position.y=.21;v.castShadow=true;o.frasco.add(v,cu,co);
      return o});
    this.nubes=[0,1].map(()=>new THREE.PointLight(0x7dff4a,0,3.4,1.7));this.g.add(...this.nubes);
    this.cintas=[0,1,2,3].map(()=>{const g=new THREE.BufferGeometry(),n=54;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*4),2));const ix=[];for(let i=0;i<n-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(ix);
      const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Vector3(1,1,1)},c2:{value:new THREE.Vector3(1,1,1)},garra:{value:0},fue:{value:0},tm:{value:0}},side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
        vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
        fragmentShader:'uniform vec3 c,c2;uniform float garra,fue,tm;varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){if(fue>.5){float z=n(vec2(vU.x*5.-tm*7.,vU.y*4.))*.6+n(vec2(vU.x*13.-tm*11.,vU.y*9.))*.4,k=smoothstep(z*.95,z*.95+.4,vU.x*vU.x*(.35+vU.y*.95));gl_FragColor=vec4(mix(c2,c*1.25,k*vU.y),k*.95);return;}float hilo=.6+.4*sin(vU.y*37.)*sin(vU.y*91.+1.);float b=garra>.5?smoothstep(0.,.95,vU.y):vU.y*vU.y*.3*hilo+smoothstep(.86,.97,vU.y)*(1.-smoothstep(.97,1.,vU.y))*.9;if(garra>.5)b*=pow(abs(sin(vU.y*10.5)),3.)*1.7;float a=vU.x*vU.x;gl_FragColor=vec4(mix(c2,c,vU.y*vU.x),b*a*.85);}'}));
      m.frustumCulled=false;m.renderOrder=5;this.g.add(m);return m});
    this.ll=FX&&new Llamaradas(this.g);this.est=new Estallidos(this.g);
    // capa 1: lo que devuelve el piso. Las marcas del suelo y el humo, no
    this.g.traverse(o=>{o.layers.enable(1);if(o.isLight)o.layers.enable(2)});for(const m of[this.humo.m,...this.aros.map(d=>d.m),...this.suelos.map(d=>d.m)])m.layers.set(0);
  }
  // Arcos eléctricos alrededor de un punto
  arcos(x,y,n,k=1,col=COL.luna,ax=.4,ay=.7){if(this.rayos)for(let i=0;i<n;i++)this.rayos.emite(x+az(-ax,ax),y+az(-ay,ay),az(.05,.5),0,0,0,col,az(.07,.2),az(.14,.34)*k,{fin:az(.14,.3)*k})}
  destello(x,y,tam,col,vida=.16,tex=texEstrella){if(tex===texAro&&this.ll)return this.ll.placa(this.ll.anillo(col),x,y,tam*1.25,col.map(v=>v*1.5),vida*1.15,{z:.5,crece:.55});const d=this.dest.find(d=>d.v<=0)||this.dest[0];d.v=d.t=vida;d.k=tam;d.s.material.map=tex;d.s.material.color.setRGB(...col);d.s.material.rotation=Math.random()*6;d.s.position.set(x,y,.35);d.s.visible=true}
  aro(x,tam,col,vida=.45){if(this.ll)return this.ll.placa(this.ll.anillo(col),x,0,tam*1.1,col.map(v=>v*.75),vida*1.15,{piso:true,z:0,crece:.9});const a=this.aros.find(a=>a.v<=0)||this.aros[0];a.v=a.t=vida;a.k=tam;a.m.material.color.setRGB(...col);a.m.position.x=x;a.m.visible=true}
  marca(x,y,tam,ang,dir,tipo,col,vida=.2,k=.5){const d=this.marcas.find(d=>d.v<=0)||this.marcas.reduce((a,b)=>a.v<b.v?a:b),m=d.m,u=m.material.uniforms;d.v=d.t=vida;m.position.set(x,y,.42);m.rotation.z=ang*dir;m.scale.set(tam*dir,tam,1);u.c.value.set(col[0]*k,col[1]*k,col[2]*k);u.tipo.value=tipo;u.s.value=Math.random();u.u.value=1;m.visible=true}
  suelo(x,z,tam,tex,col,base,vida){const d=this.suelos.find(d=>d.v<=0)||this.suelos.reduce((a,b)=>a.v<b.v?a:b),m=d.m,u=m.material.uniforms;d.v=d.t=vida;m.position.set(x,.011,z);m.rotation.z=Math.random()*6.28;m.scale.setScalar(tam);u.t.value=tex;u.c.value.set(...col);u.b.value.set(...base);u.u.value=1;m.visible=true}
  grieta(x,tam,col=[0,0,0],vida=3.5,z=0){this.suelo(x,z,tam,FX?FX.grieta:texGrieta,col,[.012,.01,.009],vida)}
  escarcha(x,tam,vida=4,z=0){this.suelo(x,z,tam,texEscarcha,[.5,1.5,2],[.3,.48,.56],vida)}
  cristal(x,z,alto,ret=0,vida=.75){const d=this.crist.find(d=>d.v<=0);if(!d)return;d.v=d.t=vida;d.r=ret;d.h=alto;d.m.position.set(x,-.05,z);d.m.rotation.set(az(-.28,.28),az(0,6),az(-.38,.2));d.m.visible=false}
  rescoldos(x,y,n,col=COL.fuego){for(let i=0;i<n;i++)this.luz.emite(x+az(-.6,.6),y+az(-.5,.5),az(-.4,.5),az(-.5,.5),az(.3,1.3),az(-.2,.2),col,az(.7,1.9),az(.006,.014),{f:.7,g:-.12})}
  cascotes(x,n,k=1,col=[.09,.08,.075]){for(let i=0;i<n;i++)this.humo.emite(x+az(-.3,.3),.05,az(-.3,.5),az(-2.2,2.2)*k,az(1.4,4.2)*k,az(-.6,.8),col,az(.5,1),az(.02,.05),{g:9,f:.4,fin:.02,a:1,c:2})}
  // Letras de Vaelen que salen volando y se borran
  glifos(x,y,n,k=1,col=COL.runa,abre=1.6){for(let i=0;i<n;i++){const d=this.letras.find(d=>d.v<=0);if(!d)return;const a=az(0,6.28);d.v=d.t=az(.45,.95);d.vx=Math.cos(a)*az(.3,1)*abre;d.vy=Math.sin(a)*az(.3,1)*abre+.7;d.w=az(-2.5,2.5);d.k=az(.16,.34)*k;d.m.material.map=RUNAS[Math.random()*6|0];d.m.material.color.setRGB(...col);d.m.position.set(x+az(-.15,.15),y+az(-.15,.15),az(.1,.5));d.m.rotation.set(0,0,az(-.6,.6));d.m.visible=true}}
  // La flor de Emma: una columna clara, la flor abierta en el suelo y luz que sube
  florece(x,k=1){const d=this.cols.find(d=>d.v<=0)||this.cols.reduce((a,b)=>a.v<b.v?a:b);d.v=d.t=.5;d.k=k;d.a.material.color.setRGB(.9,.58,.2);d.b.material.color.setRGB(.8,.45,.9);d.m.position.set(x,0,0);d.m.visible=true;this.suelo(x,0,2.3*k,texFlor,[1.8,1.2,.5],[.16,.12,.06],1.3);this.astro(x,.7,7,.24*k,3.4,COL.luz);this.chispas(x,.2,1,COL.luz,12,5);this.chispas(x,.2,-1,COL.luz2,12,5);this.fogonazo(x,1,COL.luz,7*k);this.aro(x,2.6*k,COL.luz.map(v=>v*.6),.45);
    for(let i=0;i<26;i++){const a=az(0,6.28),r=az(0,.45)*k;this.luz.emite(x+Math.cos(a)*r,az(0,.5),Math.sin(a)*r+.1,Math.cos(a)*.5,az(1.4,4.6),0,i%3?COL.luz:COL.luz2,az(.35,.8),az(.01,.024),{f:1.4})}}
  columna(x,k=1,z=0){const d=this.cols.find(d=>d.v<=0)||this.cols.reduce((a,b)=>a.v<b.v?a:b);d.v=d.t=.5;d.k=k;d.a.material.color.setRGB(...COL.runa);d.b.material.color.setRGB(...COL.runa2);d.m.position.set(x,0,z);d.m.visible=true;this.glifos(x,.7,Math.round(6*k),k,COL.runa2,2.4);this.chispas(x,.2,1,COL.runa,16,5);this.chispas(x,.2,-1,COL.runa,16,5);this.fogonazo(x,1,COL.runa,20*k);this.aro(x,2.8*k,COL.runa.map(v=>v*.7),.4);this.grieta(x,.8*k,[1.6,.8,3.8],2.4);
    for(let i=0;i<10;i++)this.humo.emite(x+az(-.3,.3),az(.1,1.6),az(-.2,.3),az(-.7,.7),az(.6,2.2),0,COL.tinta,az(.4,.9),az(.08,.16),{f:2,fin:az(.25,.4),a:.55})}
  traza(x,y,dir,l){const d=this.trazas.find(d=>d.v<=0)||this.trazas[0];d.v=d.t=.11;d.m.position.set(x+dir*l/2,y,.1);d.m.scale.set(l*1.25,.16,1);d.m.visible=true}
  // Pistola: fogonazo en la boca del cañón y humo que se queda
  disparo(x,y,dir,k=1){this.destello(x+dir*.08,y,1.15*k,COL.veneno2.map(v=>v*.45),.09);this.destello(x+dir*.05,y,.5*k,COL.blanco,.07,T.glow);this.marca(x+dir*.28,y,.6*k,0,dir,0,COL.oro,.11,.4);this.chispas(x,y,dir,COL.oro,16,8);this.fogonazo(x,y,[4,3.6,1.8],24*k);
    for(let i=0;i<9;i++)this.humo.emite(x+dir*az(0,.3),y+az(-.04,.06),az(0,.2),dir*az(.2,2.4),az(.1,.7),az(-.2,.2),i%3?[.26,.27,.24]:COL.bruma,az(.5,1.1),az(.04,.08),{f:3,fin:az(.2,.38),a:.4})}
  miasma(x,y,n,k=1,vx=0){for(let i=0;i<n;i++)this.humo.emite(x+az(-.3,.3)*k,y+az(-.25,.25)*k,az(-.35,.4),az(-.5,.5)*k+vx,az(0,.5),az(-.1,.1),COL.bruma,az(.6,1.2),az(.1,.18)*k,{f:1.6,fin:az(.3,.5)*k,a:.4});for(let i=0;i<n*.5;i++)this.luz.emite(x+az(-.4,.4)*k,y+az(-.3,.3)*k,az(-.2,.5),az(-.4,.4),az(.2,1),0,COL.veneno,az(.4,.9),az(.008,.016),{f:.8})}
  // Paso de Sombra: el humo se la traga
  sombra(x){for(let i=0;i<30;i++){const h=az(.05,1.8);this.humo.emite(x+az(-.28,.28),h,az(-.25,.4),az(-1.3,1.3),az(-.1,.8),az(-.2,.2),i%3?[.022,.03,.022]:COL.bruma,az(.45,1),az(.16,.26),{f:2.6,fin:az(.35,.6),a:.75})}this.miasma(x,1,6);this.aro(x,2.4,COL.veneno.map(v=>v*.4),.4)}
  vidrio(x,y,n=16){for(let i=0;i<n;i++)this.luz.emite(x,y,az(-.1,.3),az(-2.6,2.6),az(.8,3.8),az(-.6,.8),i%2?COL.veneno2:COL.blanco.map(v=>v*.5),az(.25,.6),az(.01,.022),{g:9,f:.8,e:.03})}
  // Bloqueo justo a tiempo
  perfecto(e){if(this.ll)this.ll.placa(18,e.x,e.y,1.9,COL.oro.map(v=>v*.4),.32,{gira:false,z:.52,crece:.4});this.marca(e.x,e.y,1,0,-e.dir,0,COL.blanco,.26,.34);this.destello(e.x,e.y,2.1,COL.oro.map(v=>v*.2),.32,texAro);this.destello(e.x,e.y,.9,COL.blanco.map(v=>v*.6),.12);this.chispas(e.x,e.y,-e.dir,COL.oro,46,7);this.chispas(e.x,e.y,e.dir,COL.blanco,14,5);this.fogonazo(e.x,e.y,COL.oro,24);this.aro(e.x,3,COL.oro.map(v=>v*.5),.4)}
  fogonazo(x,y,col,i){this.foco.position.set(x,y,1.1);this.foco.color.setRGB(col[0]/4,col[1]/4,col[2]/4);this.foco.intensity=i}
  chispas(x,y,dir,col,n,v){for(let i=0;i<n;i++){const a=az(-1.15,1.15),s=az(.25,1)*v;this.luz.emite(x,y,az(-.05,.3),dir*Math.cos(a)*s,Math.sin(a)*s+.8,az(-.4,.6)*s*.5,col,az(.18,.55),az(.008,.02),{g:7,f:2.2,e:.045})}}
  polvo(x,n,k=1,col=COL.polvo){for(let i=0;i<n;i++)this.humo.emite(x+az(-.25,.25),az(.02,.12),az(-.3,.4),az(-1.1,1.1)*k,az(.1,.6)*k,az(-.3,.3),col,az(.4,.9),az(.08,.16),{f:2.5,fin:az(.25,.45),a:.32})}
  golpe(e){
    const el=e.el,c=TONO_EL[el]||COL.blanco,f=e.ko?1.6:e.esp?1.35:e.heavy?1:.65;
    const id=e.g?e.g.id:'',ang=(ANGULO[id]??0)+az(-.14,.14),filo=e.g&&e.g.tr==='S',varios=e.g&&e.g.golpesEn;
    if(el==='corte'||el==='luna'||el==='trueno'||el==='luz'||filo&&el==='fuego')this.marca(e.x,e.y,(e.heavy?1.25:.8)*Math.min(1.3,f),ang,e.dir,1,c,.26,.34);else if(el==='garra'||el==='hielo'&&e.g&&e.g.garra)this.marca(e.x,e.y,(e.heavy?1.05:.68)*Math.min(1.25,f),ang,e.dir,2,COL.hielo2,.28,.32);
    if(el==='runa'){if(filo||e.g&&e.g.tr==='R'&&!e.tipo)this.marca(e.x,e.y,(e.heavy?1.15:.75)*Math.min(1.3,f),ang,e.dir,2,COL.runa,.3,.42);this.glifos(e.x,e.y,e.pot?8:e.esp||e.heavy?4:1,e.esp?1.15:.8,COL.runa2);for(let i=0;i<8*f;i++)this.humo.emite(e.x,e.y+az(-.2,.2),az(-.1,.3),e.dir*az(.2,2.8),az(-.5,1.8),0,COL.tinta,az(.3,.7),az(.04,.1),{f:2,g:3,fin:az(.1,.22),a:.7})}
    if(el==='veneno'){this.miasma(e.x,e.y,varios?3:9,.9,e.dir*.5);if(e.tipo==='frasco')this.vidrio(e.x,e.y,20)}
    if(el==='golpe'||el==='puno'||el==='mazo'||e.heavy&&!varios)this.marca(e.x,e.y,(e.heavy?1.05:.62)*f,el==='golpe'||el==='puno'?ang*.4:0,e.dir,0,c,e.heavy?.2:.14,.24);
    if(el==='hielo')this.marca(e.x,e.y,.95*f,0,e.dir,3,COL.hielo,.3,.26);
    if(this.ll){if(el==='fuego'&&!varios)this.ll.boom(e.x+e.dir*.12,e.y,(e.heavy||e.esp?1.25:.8)*Math.min(1.35,f),BOOM_C,.55);if(e.ko||e.contra||e.esp&&!varios)this.ll.placa(e.ko?5:4,e.x,e.y,1.5*f,c.map(v=>v*.3),.26,{z:.38})}
    // el dibujo propio de cada elemento
    if(this.ll&&!varios){const p=(n,t,k,v,o)=>this.ll.placa(n,e.x,e.y,t*f,c.map(q=>q*k),v,{z:.46,crece:.35,...o}),F=e.heavy||e.esp||e.ko;
      if(el==='luna'||el==='trueno'){p(16,F?1.7:1,.55,.2);this.arcos(e.x,e.y,F?9:3,1.15,c)}
      else if(el==='luz'){p(8,F?1.6:1,.2,.3);if(F){this.destello(e.x,e.y,1.35*f,[.6,.38,.14],.34,texFlor);this.astro(e.x,e.y,4,.17,2.4,COL.luz)}}
      else if(el==='runa'&&F)p(21,1.35,.32,.34,{giro:-e.dir*5});
      else if(el==='veneno'&&F)p(15,1.3,.22,.36,{giro:-e.dir*7});
      else if((el==='hielo'||el==='garra')&&F)p(19,1.5,.3,.22);
      else if(el==='corte'&&F)p(17,1.45,.3,.2,{gira:false,dir:e.dir});
      else if((el==='puno'||el==='golpe')&&F){this.ll.placa(20,e.x,e.y,1.25*f,[.2,.17,.145],.34,{z:.4,op:.8,crece:.55});if(el==='puno')p(14,1.3,.16,.26)}
      else if(el==='campana')p(8,1.7,.3,.42)}
    if(e.contra||e.ko)this.destello(e.x,e.y,2.4*f,c.map(v=>v*.16),.34,texAro);if(el==='fuego')this.rescoldos(e.x,e.y,varios?6:16);else if(e.heavy&&el==='corte')this.rescoldos(e.x,e.y,5,COL.oro);else if(el==='puno')this.rescoldos(e.x,e.y,e.heavy?14:5);
    if(e.ko){this.chispas(e.x,e.y,e.dir,COL.blanco,50,11);this.rescoldos(e.x,e.y,30,c)}
    this.destello(e.x,e.y,.8*f,c.map(v=>v*.22),.1+.03*f);this.destello(e.x,e.y,.34*f,COL.blanco.map(v=>v*.6),.07,T.glow);if(e.heavy)this.destello(e.x,e.y,1.1*f,c.map(v=>v*.1),.2,texAro);
    this.chispas(e.x,e.y,e.dir,c,Math.round(26*f),6.5*f);this.chispas(e.x,e.y,e.dir,COL.blanco,Math.round(9*f),8*f);this.fogonazo(e.x,e.y,c,(el==='luz'?9:16)*f);
    if(el==='fuego')for(let i=0;i<22*f;i++)this.llama(e.x+az(-.2,.2),e.y+az(-.25,.25),e.dir*az(0,2.2),az(.2,2.2),1.1);
    if(el==='mazo')this.astro(e.x,e.y,e.ko?9:e.esp?varios?3:6:e.heavy?3:1,.3*Math.min(1.3,f),3.2*f);
    if(el==='hielo')this.esquirlas(e.x,e.y,Math.round(20*f),e.dir);if(el==='luna')this.rescoldos(e.x,e.y,e.heavy||e.esp?12:4,COL.luna);
  }
  // Puñetazo al piso: la piedra se abre y sale fuego
  quema(x,k=1){this.grieta(x,1.15*k,[7,1.9,.25],4.2,az(-.1,.2));this.cascotes(x,Math.round(20*k),1.05*k);this.polvo(x,10,1.4*k);this.rescoldos(x,.5,Math.round(24*k));this.aro(x,4.4*k,COL.fuego.map(v=>v*.7),.45);this.fogonazo(x,.7,COL.fuego,22*k);
    if(this.ll){this.ll.boom(x,.55*k,1.5*k,BOOM_C,.75,{z:-.1});this.ll.placa(3,x,.5*k,2.1*k,[.16,.13,.11],.5,{op:1,gira:false,dir:Math.random()<.5?-1:1});this.ll.placa(1,x,0,3.4*k,[.2,.15,.12],.6,{piso:true,op:.5,z:.1,crece:.8});this.ll.placa(0,x,0,2*k,[0,0,0],3.6,{piso:true,op:.8,z:.1,crece:0});for(let i=0;i<3;i++)this.ll.brote(x+(i-1)*.42*k+az(-.1,.1),az(1.1,1.7)*k,BROTE_C,az(.5,.75),{z:az(-.25,.2),espera:i*.04})}
    for(let i=0;i<(this.ll?9:20)*k;i++)this.llama(x+az(-.4,.4)*k,az(0,.3),az(-1.3,1.3),az(1.4,4.6)*k,1.4*k)}
  llama(x,y,vx,vy,k=1){this.fuego.emite(x,y,az(-.15,.22),vx,vy,az(-.2,.2),[az(.9,1.7),az(.2,.42),.04],az(.25,.6),az(.15,.27)*k,{f:1.6,g:-2.2,fin:.1*k,e:.075})}
  esquirlas(x,y,n,dir=0){for(let i=0;i<n;i++)this.luz.emite(x+az(-.15,.15),y+az(-.3,.3),az(-.2,.3),dir*az(0,3.5)+az(-2,2),az(-.5,3.8),az(-1,1),Math.random()<.4?COL.hielo2:COL.hielo,az(.3,.8),az(.012,.032),{g:8,f:1,e:.02})
    for(let i=0;i<n*.4;i++)this.humo.emite(x,y+az(-.3,.2),az(-.2,.2),az(-.8,.8)+dir,az(-.1,.5),0,COL.nieve,az(.4,.9),.1,{f:2,fin:.4,a:.22})}
  bloqueo(e){this.marca(e.x,e.y,e.heavy?.75:.5,0,-e.dir,0,COL.oro,.14,.3);this.destello(e.x,e.y,e.heavy?1:.7,COL.blanco.map(v=>v*.5),.1,texAro);this.destello(e.x,e.y,.6,COL.oro.map(v=>v*.6),.1);this.chispas(e.x,e.y,-e.dir*.6,COL.oro,e.heavy?16:9,4.5);this.fogonazo(e.x,e.y,COL.oro,6)}
  // Estrellitas de Paula: salen, giran y se apagan
  petalo(x,y,n=1,v=1){for(let i=0;i<n;i++){const d=this.hojas.find(d=>d.v<=0);if(!d)return;const a=az(0,6.28),s=v*az(.3,1);Object.assign(d,{v:az(.9,1.7),k:az(.09,.17),vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7+.5,w:az(-4,4),o:az(3,8),fa:az(0,6)});d.t=d.v;d.m.position.set(x,y,az(.15,.6));d.m.rotation.z=a;d.m.material.color.setRGB(...(i%4?[1.25,.62,.8]:[1.35,1,1.08]));d.m.visible=true}}
  astro(x,y,n=1,tam=.3,v=0,col){for(let i=0;i<n;i++){const d=this.astros.find(d=>d.v<=0);if(!d)return;const a=az(0,6.28),s=v*az(.5,1);Object.assign(d,{v:az(.5,.95),k:tam*az(.7,1.3),vx:Math.cos(a)*s+az(-.2,.2),vy:Math.sin(a)*s+az(.3,.9),w:az(-5,5)});d.t=d.v;d.m.position.set(x,y,az(.15,.5));d.m.rotation.z=a;d.m.material.color.setRGB(...(col?col.map(q=>q*(i%3?.42:.55)):i%3?[1.5,.42,.95]:[1.6,1.05,1.4]));d.m.visible=true}}
  // Cinta luminosa que sigue la hoja o la garra
  cinta(k,actor,f,e=actor.estela){
    if(k<2)this.cinta(k+2,actor,f,actor.estela2);
    const m=this.cintas[k];m.visible=e.length>2;if(!m.visible)return;
    const T=actor.tipo,fuego=f.rojo||f.mv&&f.mv.el==='fuego',[c,c2]=T==='vornak'?[COL.hielo,[.05,.35,.6]]:T==='vaelen'?[COL.runa,[.3,.06,.8]]:T==='astrid'?[[.95,1.2,.7],[.1,.36,.08]]:T==='voto'&&!fuego?[[1.7,.62,.2],[.4,.07,.01]]:fuego?[COL.fuego,[1.6,.2,.02]]:T==='lobo'?[f.dos||f.mv&&f.mv.el==='luna'?[.55,1.25,2.6]:[.75,1,1.4],[.06,.2,.7]]:T==='lynk'?[f.pot||f.mv&&f.mv.sup?[2.4,1.6,.6]:[1.35,1.15,.8],[.55,.3,.05]]:T==='isolde'?[[1.5,1,1.2],[.5,.14,.28]]:T==='paula'?[f.mv&&f.mv.esp?[2.6,.9,1.7]:[1.5,.85,1.15],[.75,.08,.4]]:T==='maia'?[f.mv&&f.mv.esp?[2.8,.7,.75]:[1.6,1.05,1.05],[.8,.05,.09]]:T==='emma'?[f.mv&&f.mv.esp?[1.5,1.08,.5]:[1.1,.85,.48],[.5,.2,.45]]:[[1.15,.95,.74],[.35,.22,.12]];
    m.material.uniforms.c.value.set(...c);m.material.uniforms.c2.value.set(...c2);m.material.uniforms.garra.value=T!=='astrid'&&T!=='voto'&&f.mv&&f.mv.tr==='R'?1:0;m.material.uniforms.fue.value=fuego&&T==='kaelor'||T==='voto'?1:0;m.material.uniforms.tm.value=actor.t%60;
    const P=m.geometry.attributes.position,U=m.geometry.attributes.uv,sub=4,n=Math.min(54,(e.length-1)*sub+1),cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
    for(let i=0;i<54;i++){const j=Math.min(i,n-1),q=Math.min(j/sub|0,e.length-2),t=j/sub-q,g=x=>e[Math.max(0,Math.min(e.length-1,x))],A=g(q-1),B=g(q),C=g(q+1),D=g(q+2);
      ['a','b'].forEach((w,s)=>{P.setXYZ(i*2+s,cr(A[w].x,B[w].x,C[w].x,D[w].x,t),cr(A[w].y,B[w].y,C[w].y,D[w].y,t),cr(A[w].z,B[w].z,C[w].z,D[w].z,t));U.setXY(i*2+s,j/(n-1),s)})}
    P.needsUpdate=U.needsUpdate=true;
  }
  // Emisiones continuas según lo que hace cada peleador
  ambiente(sim,dt){
    const n=k=>{const v=k*dt*60;return(v|0)+(Math.random()<v%1?1:0)};
    for(const f of sim.f){const g=f.mv,c=f.cara,t=f.t;
      if(f.rojo)for(let i=n(.5);i--;)this.luz.emite(f.x+c*az(.2,1),f.y+az(.9,1.8),az(0,.5),az(-.2,.2),az(.4,1.1),0,COL.fuego,az(.4,.9),az(.008,.02),{f:.5});
      if(f.ven>0){for(let i=n(.35);i--;)this.humo.emite(f.x+az(-.3,.3),f.y+az(.5,1.7),az(.1,.4),az(-.15,.15),az(.2,.6),0,COL.bruma,az(.5,1),az(.05,.1),{f:1,fin:az(.16,.28),a:.42});for(let i=n(.22);i--;)this.luz.emite(f.x+az(-.3,.3),f.y+az(.4,1.7),.35,0,az(.3,.8),0,COL.veneno,az(.4,.8),az(.008,.016),{f:.4})}
      if(f.runas>=3)for(let i=n(.3);i--;)this.luz.emite(f.x+az(-.4,.4),f.y+az(.8,1.9),az(0,.4),0,az(.3,.9),0,COL.runa,az(.4,.8),az(.008,.016),{f:.5});
      if(f.egida>=3)for(let i=n(.3);i--;)this.luz.emite(f.x+f.cara*az(.1,.6),f.y+az(.8,1.7),az(0,.4),0,az(.3,.9),0,COL.oro,az(.4,.8),az(.008,.016),{f:.5});
      if(f.estrellas>0)for(let i=n(f.estrellas>2?.3:.04*f.estrellas);i--;)this.luz.emite(f.x+az(-.4,.4),f.y+az(.2,1.5),az(0,.4),0,az(.3,.9),0,COL.rosa,az(.4,.8),az(.008,.016),{f:.5}); // Paula, con sus estrellas
      if(f.truenos>0)for(let i=n(f.truenos>2?.3:.04*f.truenos);i--;)this.arcos(f.x,f.y+1.2,1,.7,COL.trueno,.45,.7); // Maia, con sus tambores
      if(f.luces>0)for(let i=n(f.luces>2?.3:.04*f.luces);i--;)this.luz.emite(f.x+az(-.4,.4),f.y+az(.3,1.6),az(0,.4),0,az(.2,.7),0,COL.luz,az(.4,.8),az(.007,.015),{f:.5}); // Emma, con sus polillas
      if(f.d.carga&&Math.max(...f.carga)>=CARGA)for(let i=n(.6);i--;){const a=az(0,6.3);this.luz.emite(f.x+Math.cos(a)*.5,f.y+.05,Math.sin(a)*.3+.2,0,az(.6,1.5),0,f.tipo==='maia'?COL.trueno:COL.luna,az(.3,.6),az(.007,.014),{f:.5})} // carga lista
      if(f.d.carga&&f.st!=='down'){const m=f.st==='atk'&&(g.el==='luna'||g.el==='trueno'||g.sup)&&t<g.st+g.ac;if(m||f.dos||Math.max(...f.carga)>=CARGA)for(let i=n(m?.75:.13);i--;)this.arcos(f.x+(m?c*.45:0),f.y+1.1,1,m?1.25:.85,f.tipo==='maia'?(m?COL.trueno:[2.2,.3,.4]):m?COL.luna:[.35,.95,2.6],m?.6:.38,.75)} // Fenric, cargado de luna
      // concentración: tinta y ceniza que suben alrededor, más densas cuanto más carga
      if(f.st==='foco'){const q=t>=FOCO3?3:t>=FOCO2?2:1;for(let i=n(1.2+q*.7);i--;){const a=az(0,6.28),r=az(.45,.95);this.humo.emite(f.x+Math.cos(a)*r,az(.05,1.3),Math.sin(a)*.35,-Math.cos(a)*.7,az(.5,1.7),0,[.02,.018,.022],az(.35,.75),az(.05,.13),{f:1.6,fin:az(.12,.26),a:.62})}
        for(let i=n(.7*q);i--;){const a=az(0,6.28),r=az(.6,1.2);this.luz.emite(f.x+Math.cos(a)*r,1.15+Math.sin(a)*r,az(0,.5),-Math.cos(a)*2.4,-Math.sin(a)*2.4,0,q>2?COL.oro:COL.blanco,.32,.013,{e:.05})}}
      if(f.st!=='atk'){f.fxE=0;continue}
      this.propio(f,g,t,c,sim.f[f===sim.f[0]?1:0],sim);
      if(f.tipo==='paula'&&g.esp){const k=g.sup||f.pot?1.7:1; // la luz rosa: cintas que suben en espiral y estrellas que se sueltan
        for(let i=n(2.6*k);i--;){const h=Math.random(),a=t*.3+h*7+(i%2)*3.14,r=.34+h*.22;this.luz.emite(f.x+Math.cos(a)*r,f.y+h*1.6,Math.sin(a)*r,-Math.sin(a)*1.1,az(.5,1.3),Math.cos(a)*1.1,Math.random()<.65?COL.rosa:COL.rosa2,az(.3,.6),az(.009,.022)*Math.sqrt(k),{f:1.4,e:.02})}
        if(n(.13*k))this.astro(f.x+az(-.6,.6),f.y+az(.4,1.6),1,.17*k)}
      if(f.tipo==='maia'&&g.esp){const k=g.sup||f.pot?1.6:1,mu=g.id==='petalos'||g.sup||g.ultra; // pétalos que arrastra el corte y chispas de trueno
        if(n((mu?.7:.22)*k))this.petalo(f.x+c*az(-.5,mu?1.5:.6),f.y+az(.3,1.8),1,1.6);
        if(g.id==='iai'&&t>4&&t<g.st+g.ac)for(let i=n(4*k);i--;)this.luz.emite(f.x-c*az(-.3,.9),f.y+az(.2,1.6),az(-.1,.5),-c*az(1,5),az(-.1,.1),0,COL.trueno,az(.15,.35),az(.008,.018),{e:.12})}
      if(f.tipo==='emma'&&g.esp){const k=g.sup||f.pot?1.6:1; // polvo de luz que cae de las alas
        for(let i=n(1.7*k);i--;)this.luz.emite(f.x-c*az(-.3,.7),f.y+az(.7,1.8),az(-.35,.2),-c*az(0,.8),az(-.7,.3),0,Math.random()<.65?COL.luz:COL.luz2,az(.35,.75),az(.007,.017)*Math.sqrt(k),{f:1.2,g:.6});
        if(g.id==='velo'&&(g.golpesEn?g.golpesEn.includes(t):t===g.st)){if(f.fxV!==t){f.fxV=t;this.destello(f.x,f.y+1.05,1.9*k,[.42,.27,.1],.32,texAro);this.destello(f.x,f.y+1.05,1.5*k,[.5,.32,.14],.36,texFlor);this.aro(f.x,3*k,COL.luz.map(v=>v*.35),.4)}}else f.fxV=0;
        if(g.id==='velo'&&t>6&&t<24)for(let i=n(5*k);i--;){const a=t*.42+(i%2)*3.14+az(-.3,.3);this.luz.emite(f.x+Math.cos(a)*1.1,f.y+az(.5,1.7),Math.sin(a)*.6,-Math.sin(a)*3,az(0,.6),Math.cos(a)*1.5,i%2?COL.luz:COL.luz2,az(.2,.45),az(.009,.02),{f:1.6,e:.05})}
        if(g.id==='picada'&&t>g.st-4&&f.y>.05)for(let i=n(4*k);i--;)this.luz.emite(f.x+az(-.25,.25),f.y+az(.3,1.4),az(-.1,.3),-c*az(.2,1),az(1,3),0,COL.luz,az(.2,.45),az(.009,.02),{e:.08})}
      if(g.ex)for(let i=n(2.4);i--;)this.luz.emite(f.x+c*az(-.4,.7),f.y+az(.2,2),az(0,.5),-c*az(.2,1.6),az(.3,1.6),0,COL.oro,az(.2,.5),az(.01,.022),{f:1,e:.05});
      if(g.foco&&t<g.st+g.ac)for(let i=n(3);i--;)this.humo.emite(f.x+c*az(.1,1),az(.7,1.7),az(-.1,.4),c*az(.5,2.6),az(-.2,.7),0,[.02,.018,.022],az(.3,.6),az(.06,.13),{f:2,fin:az(.14,.26),a:.65});
      if(g.ultra)for(let i=n(3);i--;)this.luz.emite(f.x+c*az(-.6,.6),f.y+az(.2,2.1),az(-.1,.5),-c*az(.6,3),az(-.2,.9),0,TONO[f.tipo],az(.25,.55),az(.012,.026),{f:1,e:.06});
      if(g.id==='tinta'&&t>4&&t<20)for(let i=n(4);i--;){this.humo.emite(f.x+c*az(.3,.9),f.y+az(.4,2.4),az(-.1,.4),c*az(-.3,.8),az(.6,2.6),0,COL.tinta,az(.3,.7),az(.07,.14),{f:2,g:2,fin:az(.16,.3),a:.75});this.luz.emite(f.x+c*az(.3,1),f.y+az(.4,2.3),az(0,.5),c*az(-.4,.8),az(.5,2.4),0,COL.runa,az(.2,.5),az(.01,.026),{f:1,e:.03})}
      if((g.id==='glifo'||g.id==='sello'||g.id==='flor'||g.id==='destello')&&t<g.proy.en)for(let i=n(2);i--;){const a=az(0,6.28),r=az(.3,.7);this.luz.emite(f.x+c*.65+Math.cos(a)*r,f.y+1.15+Math.sin(a)*r,.3,-Math.cos(a)*r*4,-Math.sin(a)*r*4,0,f.tipo==='emma'?COL.luz:COL.runa,.22,.016,{e:.03})}
      if(g.tp&&f.tipo==='maia'){if(t>3&&t<g.tp&&n(.9))this.petalo(f.x+az(-.3,.3),az(.2,1.7),1,1.2)}else if(g.tp&&t>3&&t<g.tp-4)for(let i=n(4);i--;)this.humo.emite(f.x+az(-.3,.3),az(.05,1.7),az(-.1,.4),az(-.3,.3),az(.2,.8),0,[.022,.03,.022],az(.3,.6),az(.12,.2),{f:2,fin:az(.25,.42),a:.7});
      if(g.id==='colmillo'&&t>5&&t<24)for(let i=n(4);i--;)this.llama(f.x+c*az(.2,.8),f.y+az(.6,2.3),c*az(-.3,.6),az(0,1.2),1.1);
      if(g.id==='paso'&&t>2&&t<18)for(let i=n(4);i--;)this.llama(f.x-c*az(-.1,.5),az(.05,1.4),-c*az(0,1.5),az(.1,.8),.9);
      if(g.id==='ola'&&t>8&&t<20)for(let i=n(3);i--;)this.llama(f.x+c*az(.4,1.2),az(.1,1.2),c*az(.3,2),az(.2,1.4));
      if(g.id==='embate'&&t>3&&t<g.st+g.ac)for(let i=n(5);i--;)this.luz.emite(f.x+c*az(-.3,.9),f.y+az(.5,1.7),az(-.1,.5),-c*az(.5,3),az(-.2,.3),0,COL.luna,az(.2,.45),az(.008,.018),{e:.06});
      if((g.id==='luna'||g.id==='remolino'||g.id==='salto')&&t>4&&t<g.st+g.ac)for(let i=n(2.5);i--;)this.luz.emite(f.x+c*az(-.3,1.2),f.y+az(.4,2.2),az(-.2,.5),c*az(-1,1),az(.2,2),0,COL.luna,az(.2,.5),az(.008,.018),{e:.04});
      if(g.id==='zarpa'&&t>6)for(let i=n(2.5);i--;)this.luz.emite(f.x+c*az(.2,1.1),f.y+az(.6,1.7),az(-.1,.5),-c*az(0,1),az(-.4,.4),0,COL.hielo,az(.2,.6),az(.012,.035),{g:2});
      if(g.id==='embestida'&&t>11&&t<33){for(let i=n(2);i--;)this.humo.emite(f.x-c*.3,az(.03,.3),az(-.2,.4),-c*az(.3,1.5),az(.1,.7),0,COL.nieve,az(.4,.9),.12,{f:2,fin:.45,a:.28});for(let i=n(1.5);i--;)this.luz.emite(f.x+c*az(.5,1),az(1,1.9),az(0,.5),-c*az(1,3),az(-.3,.3),0,COL.hielo,az(.15,.35),.014,{e:.04})}
      if(g.id==='puno'&&t<20)for(let i=n(3.5);i--;){const a=az(0,6.3),r=az(.3,.9);this.luz.emite(f.x+c*.2+Math.cos(a)*r,f.y+1.9+Math.sin(a)*r,az(0,.4),-Math.cos(a)*r*3,-Math.sin(a)*r*3,0,COL.fuego,.3,.02,{e:.03})}
      if(g.id==='carga'&&t>12&&t<37){for(let i=n(5);i--;)this.llama(f.x+c*az(-.4,.7),f.y+az(.3,2.1),-c*az(.3,2),az(.1,1.2),1.25);for(let i=n(1.5);i--;)this.humo.emite(f.x-c*.3,az(.03,.3),az(-.2,.4),-c*az(.3,1.5),az(.1,.7),0,COL.polvo,az(.4,.9),.12,{f:2,fin:.45,a:.3})}
      if(g.id==='furia')for(let i=n(t<26?5:9);i--;)t<26?this.luz.emite(f.x+az(-1.4,1.4),az(0,2.6),az(-.3,.5),0,az(.6,2),0,COL.fuego,az(.3,.6),.02,{e:.03}):this.llama(f.x+az(-.9,.9),az(0,2),az(-2,2),az(.8,3),1.6);
      if(g.id==='campanada'&&t>3&&t<16)for(let i=n(3);i--;)this.luz.emite(f.x+c*az(.1,.9),f.y+az(.5,2.8),az(-.1,.4),c*az(-.4,.4),az(.8,2.6),0,COL.pena,az(.2,.45),az(.008,.018),{e:.04});
      if(g.id==='doblar'&&t<22)for(let i=n(2);i--;){const a=az(0,6.28),r=az(.4,.9);this.luz.emite(f.x+c*.6+Math.cos(a)*r,f.y+1.2+Math.sin(a)*r,.3,-Math.cos(a)*r*4,-Math.sin(a)*r*4,0,COL.pena,.22,.014,{e:.03})}
      if(g.lluvia&&t>10&&t<g.st){const x=f.x+c*f.dx,u=t/g.st;for(let i=n(1+u*3);i--;){const a=az(0,6.28);this.luz.emite(x+Math.cos(a)*.5,.04,Math.sin(a)*.35+.1,0,az(.3,1+u*1.6),0,COL.pena,az(.2,.45),az(.007,.015),{e:.03})}} // avisa dónde cae
      if(g.id==='abrazo'&&t<12)for(let i=n(2);i--;)this.luz.emite(f.x+c*az(.3,1.2),az(.8,1.9),az(0,.5),0,az(-.3,.5),0,COL.hielo,az(.2,.5),.02);
      if(g.sup&&(!g.ultra||g.fin&&g.id==='super')){
        // el estallido, una sola vez por súper
        if(t<11)f.fxSup=0;else if(!f.fxSup){f.fxSup=1;
          if(f.tipo==='kaelor'){for(let i=0;i<5;i++)this.grieta(f.x+c*(.9+i*.8),1.25-i*.09,[7,1.9,.25],4.5,az(-.15,.25));this.cascotes(f.x+c*1,26,1.2);this.cascotes(f.x+c*2.6,20,1);this.rescoldos(f.x+c*2,1,60);if(this.ll)for(let i=0;i<5;i++){const x=f.x+c*(.9+i*.8),w=i*.045;this.ll.boom(x,.65,1.5-i*.08,[.6,.15,.02],.8,{espera:w,z:-.15});this.ll.brote(x+az(-.15,.15),az(2,2.7),BROTE_C,.8,{espera:w,z:az(-.2,.15)});this.ll.placa(0,x,0,1.9,[0,0,0],4,{piso:true,op:.8,z:.1,crece:0,espera:w})}this.aro(f.x+c*1,7,COL.fuego,.6);this.estalla&&this.estalla(f,COL.fuego)}
          else if(f.tipo==='vaelen'){this.aro(f.x+c*1.6,8,COL.runa,.7);this.glifos(f.x+c*1,1.3,12,1.5,COL.runa2,3.4);for(let i=0;i<3;i++)this.suelo(f.x+c*(1+i*1.35),0,1.25,texSello,[2.4,1.2,5],[.12,.05,.3],2.2);if(this.ll)this.ll.placa(23,f.x+c*1.9,0,4.6,COL.runa.map(v=>v*.42),2.3,{piso:true,z:.1,crece:.12,giro:c*.5});this.estalla&&this.estalla(f,COL.runa)}
          else if(f.tipo==='astrid'){this.sombra(f.x);this.aro(f.x,7,COL.veneno,.7);if(this.ll)this.ll.placa(15,f.x,1.05,2.6,COL.veneno.map(v=>v*.28),.6,{z:-.1,op:.35,crece:-.6,giro:c*9});this.miasma(f.x+c*.6,.6,16,1.3);this.estalla&&this.estalla(f,COL.veneno)}
          else if(f.tipo==='voto'){f.fxK=0;this.aro(f.x+c*1,8,COL.fuego,.7);this.estalla&&this.estalla(f,COL.fuego)}
          else if(f.tipo==='lobo'||f.tipo==='lynk'||f.tipo==='isolde'||f.tipo==='paula'||f.tipo==='maia'||f.tipo==='emma'){const C=TONO[f.tipo],P=(n,x,y,t,k,v,o)=>this.ll.placa(n,x,y,t,C.map(q=>q*k),v,o);this.aro(f.x+c*1,8,C,.7);
            if(this.ll){if(f.tipo==='lobo'||f.tipo==='maia'){P(22,f.x+c*.8,0,4.2,.6,1.9,{piso:true,z:.1,crece:.1});P(16,f.x+c*.4,1.3,3.2,.4,.28,{z:-.1});this.arcos(f.x+c*.4,1.2,22,1.7,C,1,1)}
              else if(f.tipo==='lynk'){P(12,f.x,1.35,3,.3,.75,{z:-.25,crece:.3,giro:c*1.6});P(18,f.x+c*.2,1.45,2.6,.28,.4,{gira:false,z:-.1})}
              else for(let i=0;i<3;i++)P(8,f.x+c*.3,1.5,2.2+i*1.1,.3,.6,{z:-.15,crece:.6,espera:i*.12})}
            if(f.tipo==='paula')this.astro(f.x+c*.3,1.1,12,.36,4.5);
            if(f.tipo==='maia')this.petalo(f.x+c*.4,1.2,26,3.6);
            if(f.tipo==='emma'){this.suelo(f.x+c*1,0,4.6,texFlor,[2.6,2,1.1],[.14,.1,.05],2.4);this.astro(f.x+c*.3,1.2,12,.26,4.5,COL.luz)}
            this.estalla&&this.estalla(f,C)}
          else{if(!f.fxH)for(let i=0;i<14;i++){const u=i/14;this.cristal(f.x+c*(.75+u*2.9)+az(-.15,.15),i%2?az(.25,.7):az(-.75,-.3),az(.7,1.25)*(1.25-u*.45),u*.16,az(.7,1))}for(let i=0;i<4;i++)this.escarcha(f.x+c*(.3+i*1.05),1.5,5.5,az(-.2,.2));this.aro(f.x,9,COL.hielo,.7);this.estalla&&this.estalla(f,COL.hielo)}}
        if(f.tipo==='kaelor'){if(t<12)for(let i=n(6);i--;){const a=az(0,6.3),r=az(.5,1.3);this.luz.emite(f.x+Math.cos(a)*r,f.y+1.6+Math.sin(a)*r,az(-.3,.4),-Math.cos(a)*2.5,-Math.sin(a)*2.5+.6,0,COL.fuego,.35,.02,{e:.03})}
          else if(t<34){const fr=Math.min(1,(t-11)/16)*4.2;for(let i=n(13);i--;){const x=az(.5,fr);this.llama(f.x+c*x,az(0,.25),c*az(.2,1.4),az(1.5,5.5)*(1-Math.abs(x/fr-.75)*.5),1.7)}this.fogonazo(f.x+c*fr*.7,1,COL.fuego,22)}}
        else if(f.tipo==='vaelen'){if(t<12){for(let i=n(6);i--;){const a=az(0,6.3),r=az(.6,1.9);this.luz.emite(f.x+Math.cos(a)*r,1.4+Math.sin(a)*r,az(-.3,.4),-Math.cos(a)*3-Math.sin(a)*2,-Math.sin(a)*3+Math.cos(a)*2,0,COL.runa,.45,.02,{e:.04})}if(n(.5))this.glifos(f.x+az(-.9,.9),az(.7,2.2),1,1.2,COL.runa2,.4)}
          else if(t<44){const k=g.golpesEn.filter(v=>t>=v-1).length;if(k>(f.fxCol&&f.fxCol[0]===f.fxN?f.fxCol[1]:0)){f.fxCol=[f.fxN,k];this.columna(f.x+c*(.55+k*.95),1.15+k*.14)}}else f.fxN=(f.fxN||0)+1}
        else if(f.tipo==='voto'){if(t<12)for(let i=n(7);i--;){const a=az(0,6.3),r=az(.6,1.9);this.luz.emite(f.x+Math.cos(a)*r,1.7+Math.sin(a)*r,az(-.3,.4),-Math.cos(a)*3,-Math.sin(a)*3,0,COL.fuego,.4,.022,{e:.04})}
          else{const k=g.golpesEn.filter(v=>t>=v).length;if(k>f.fxK){f.fxK=k;this.quema(f.x+c*(.4+k*.95),1+k*.2);esc.sacudir(.05+k*.025);esc.onda(f.x+c*k,.6,.7,.4)}if(t<44)for(let i=n(9);i--;)this.llama(f.x+c*az(-.6,.6+k*1.2),az(0,.3),c*az(-.5,1),az(1.2,4.4),1.6)}}
        else if(f.tipo==='lobo'||f.tipo==='lynk'||f.tipo==='isolde'||f.tipo==='paula'||f.tipo==='maia'||f.tipo==='emma'){const C=TONO[f.tipo];if(f.tipo==='emma'){const k=g.golpesEn?g.golpesEn.filter(v=>t>=v).length:0;if(t<12)f.fxF=0;else if(k>(f.fxF||0)){f.fxF=k;this.florece(f.x+c*(k<5?-.5+k*.75:1.4),k<5?.9:1.7)}}if(t<12)for(let i=n(6);i--;){const a=az(0,6.3),r=az(.5,1.6);this.luz.emite(f.x+Math.cos(a)*r,f.y+1.5+Math.sin(a)*r,az(-.3,.4),-Math.cos(a)*3,-Math.sin(a)*3,0,C,.38,.018,{e:.05})}else if(t<g.st+g.ac)for(let i=n(3);i--;)this.luz.emite(f.x+c*az(.2,1.8),f.y+az(.3,2),az(-.1,.5),c*az(.5,4),az(-.6,1.6),0,C,az(.2,.5),az(.01,.02),{f:2,e:.05})}
        else if(f.tipo==='astrid'){if(t<12)for(let i=n(4);i--;)this.miasma(f.x+az(-.7,.7),az(.1,1.8),1,.9)}
        else if(t<12)for(let i=n(5);i--;){const a=az(0,6.3),r=az(.6,1.8);this.luz.emite(f.x+Math.cos(a)*r,1.6+Math.sin(a)*r,az(-.3,.4),-Math.cos(a)*3,-Math.sin(a)*3,0,COL.hielo,.4,.018,{e:.04})}
        else if(t<30)for(let i=n(10);i--;){const a=az(-.5,.9);this.luz.emite(f.x+c*az(.1,.6),1.7,az(-.3,.4),c*Math.cos(a)*az(3,8),Math.sin(a)*4-1,az(-1,1),Math.random()<.5?COL.hielo:COL.hielo2,az(.3,.6),az(.015,.04),{f:1,e:.05})}
      }}
    this.ola.intensity=0;for(const o of this.tiros)for(const k in o)o[k].visible=false;this.nubes.forEach(l=>l.intensity*=Math.exp(-dt*6));
    for(const p of sim.proy){const c=p.cara,mia=sim.f[p.de].tipo==='emma',q=this.tiros[p.de][mia&&p.tipo==='sello'?'flor':p.tipo],s=p.g.proy;
      if(p.ex)for(let i=n(2.2);i--;)this.luz.emite(p.x+az(-.3,.3),(p.tipo==='sello'?.3:p.y||.7)+az(-.4,.4),az(0,.4),-c*az(.3,2),az(-.2,1),0,COL.oro,az(.2,.5),az(.01,.022),{e:.05});
      if(q){q.visible=true;q.position.x=p.x;if(p.tipo!=='sello')q.position.y=p.y;if(p.tipo!=='bala'){this.ola.color.set(p.tipo==='frasco'?0x7dff4a:p.tipo==='disco'||p.tipo==='flecha'?0xffb84a:p.tipo==='lucero'?0xff6fc0:p.tipo==='rayo'?0xff3348:mia?0xffe9b8:0x9a78ff);this.ola.position.set(p.x,p.tipo==='sello'?.5:p.y,.7);this.ola.intensity=mia?1.4:p.tipo==='sello'?3+p.t/s.mecha*5:5}}
      if(p.tipo==='glifo'){const u=q.userData,k=(p.pot?1.55:1)*Math.min(1,.4+p.t/10);q.scale.setScalar(k);u.aro.rotation.z=-c*p.t*.11;u.L.material.map=RUNAS[(p.t/14|0)%6];u.L.scale.setScalar(.6+.05*Math.sin(p.t*.4));
        for(let i=n(p.pot?3:1.6);i--;)this.luz.emite(p.x-c*az(0,.3),p.y+az(-.35,.35)*k,az(-.1,.3),-c*az(.2,1.4),az(-.3,.5),0,COL.runa,az(.25,.6),az(.01,.024),{f:1});for(let i=n(1);i--;)this.humo.emite(p.x-c*.2,p.y+az(-.3,.3),az(-.2,.1),-c*az(.1,.8),az(-.2,.4),0,COL.tinta,az(.3,.7),az(.08,.14),{f:1,fin:.24,a:.5});continue}
      if(p.tipo==='disco'){const k=(p.pot?1.5:1)*Math.min(1,.4+p.t/8);q.scale.set(k*.62,k,k);q.userData.a.rotation.z=-c*p.t*.16;for(let i=n(p.pot?3.5:2);i--;)this.luz.emite(p.x-c*az(0,.3),p.y+az(-.45,.45)*k,az(-.1,.3),-c*az(.3,1.8),az(-.3,.5),0,COL.oro,az(.2,.5),az(.008,.02),{f:1});continue}
      if(p.tipo==='lucero'){const k=(p.pot?1.6:1)*Math.min(1,.4+p.t/8);q.scale.setScalar(k*(1+.07*Math.sin(p.t*.35)));q.userData.a.rotation.z=q.userData.b.rotation.z=-c*p.t*.15;
        for(let i=n(p.pot?4:2.4);i--;)this.luz.emite(p.x-c*az(.1,.4),p.y+az(-.35,.35)*k,az(-.1,.3),-c*az(.3,1.8),az(-.4,.6),0,Math.random()<.7?COL.rosa:COL.rosa2,az(.3,.7),az(.009,.024),{f:1.2});if(n(.16))this.astro(p.x-c*.25,p.y+az(-.25,.25)*k,1,.2);continue}
      if(p.tipo==='rayo'){const k=(p.pot?1.6:1)*Math.min(1,.4+p.t/8);q.scale.set(c*k*(1+.06*Math.sin(p.t*1.3)),k,k);
        for(let i=n(p.pot?4:2.4);i--;)this.luz.emite(p.x-c*az(0,.4),p.y+az(-.5,.5)*k,az(-.1,.3),-c*az(.5,3),az(-.3,.3),0,COL.trueno,az(.15,.4),az(.008,.02),{e:.08});for(let i=n(.3);i--;)this.arcos(p.x-c*.1,p.y,1,.9*k,COL.trueno,.3,.4);if(n(.12))this.petalo(p.x-c*.3,p.y+az(-.3,.3),1,.8);continue}
      if(p.tipo==='luz'){const k=(p.pot?1.6:1)*Math.min(1,.4+p.t/10),a=.35+.75*Math.abs(Math.sin(p.t*.23));q.scale.setScalar(k);q.rotation.z=-c*.35+Math.sin(p.t*.11)*.12;q.position.y=p.y+Math.sin(p.t*.11)*.07;q.userData.A.forEach((w,i)=>w.rotation.y=(i?1:-1)*a);
        for(let i=n(p.pot?3.4:1.8);i--;)this.luz.emite(p.x-c*az(0,.35),p.y+az(-.3,.3)*k,az(-.1,.2),-c*az(.1,.9),az(-.6,.2),0,Math.random()<.65?COL.luz:COL.luz2,az(.35,.8),az(.007,.018),{f:1.1,g:.4});continue}
      if(p.tipo==='flecha'){const k=p.pot?1.5:1;q.rotation.y=c<0?Math.PI:0;q.scale.set(k,k*1.15,k*1.15);for(let i=n(p.pot?5:3);i--;)this.luz.emite(p.x-c*az(.2,1),p.y+az(-.05,.05)*k,az(-.06,.06),-c*az(.2,1.4),az(-.35,.35),0,Math.random()<.7?COL.oro:COL.blanco,az(.15,.45),az(.006,.016),{f:2});continue}
      if(p.tipo==='toque'){const k=p.pot?1.5:1;this.ola.color.set(0xff9dbc);this.ola.position.set(p.x,.5,.7);this.ola.intensity=5; // el tañido corre por el suelo en anillos
        if((p.t/7|0)!==((p.t-dt*60)/7|0)||p.t<2)this.destello(p.x,.42,1.25*k,COL.pena.map(v=>v*.4),.3,texAro);
        for(let i=n(3.5);i--;){const h=Math.random()*.95*k;this.luz.emite(p.x+c*(.24*Math.cos(h*2.4)+az(-.05,.05)),h,az(-.1,.35),-c*az(.2,1.4),az(.1,.7),0,COL.pena,az(.18,.42),az(.008,.02),{f:1.5})}
        for(let i=n(1.6);i--;)this.humo.emite(p.x-c*.15,az(.03,.2),az(-.2,.4),-c*az(.2,1),az(.3,1),0,COL.polvo,az(.35,.7),az(.07,.12),{f:2,fin:.3,a:.3});continue}
      if(p.tipo==='sello'){const u=Math.min(1,p.t/s.mecha),m=q.userData.s,k=(p.pot?1.9:1.4)*(.35+.65*Math.min(1,p.t/9));m.scale.set(k,k*.9,1);m.rotation.z=p.t*.045;m.material.opacity=p.t>s.mecha+s.brota?.4:.35+.65*u*(u>.7?.75+.25*Math.sin(p.t*1.7):1);
        for(let i=n(.6+u*2);i--;){const a=az(0,6.28);this.luz.emite(p.x+Math.cos(a)*k*.45,.05,Math.sin(a)*k*.4,0,az(.5,1.2+u*2),0,mia?COL.luz:COL.runa,az(.25,.6),az(.008,.018),{e:.03})}continue}
      if(p.tipo==='bala'){q.rotation.z=Math.atan2(p.vy,p.vx);q.scale.setScalar(1);for(let i=n(2);i--;)this.luz.emite(p.x-p.vx*az(0,3),p.y-p.vy*az(0,3),.05,0,az(-.1,.3),0,COL.veneno,az(.15,.4),az(.006,.014),{});continue}
      if(p.tipo==='frasco'){q.rotation.z=-c*p.t*.24;for(let i=n(1.2);i--;)this.luz.emite(p.x,p.y,az(0,.1),az(-.2,.2),az(-.1,.3),0,COL.veneno,az(.3,.6),az(.008,.016),{g:1});continue}
      if(p.tipo==='nube'){const v=Math.min(1,p.vida/45,p.t/8+.3),l=this.nubes[p.de];l.position.set(p.x,.7,.5);l.intensity=3.4*v;for(let i=n(1.9*v);i--;)this.humo.emite(p.x+az(-1,1)*s.radio,az(.05,.65),az(-.4,.5),az(-.25,.25),az(.02,.32),0,Math.random()<.3?[.15,.34,.06]:COL.bruma,az(.8,1.5),az(.14,.24),{f:1,fin:az(.32,.55),a:.34*v});for(let i=n(.5*v);i--;)this.luz.emite(p.x+az(-1,1)*s.radio,az(0,.4),az(0,.5),az(-.1,.1),az(.3,.9),0,COL.veneno,az(.5,1),az(.008,.017),{f:.3});continue}
      this.ola.color.set(0xff7426);this.ola.position.set(p.x,.7,.6);this.ola.intensity=7;
      for(let i=n(7);i--;){const h=Math.random();this.llama(p.x+c*(.3*Math.sin(h*3)-.05),h*1.15,c*az(-1.2,.2)-c*h*.3,az(.3,1.7),1.35)}
      for(let i=n(1.5);i--;)this.luz.emite(p.x,az(.05,.5),az(0,.4),-c*az(.5,2.5),az(.5,2.2),0,COL.fuego,az(.3,.7),.014,{g:4,e:.03})}
  }
  // El estallido propio de cada peleador (js/estallidos.js). Lo que acompaña al súper sale ya en la pausa, mientras la cámara lo rodea
  propio(f,g,t,c,o,sim){
    if(t<2){f.fxE=0;return}
    const S=g.sup&&(!g.ultra||g.fin&&g.id==='super'),E=this.est,q=f.tipo,lejos=limita(Math.abs(o.x-f.x),.9,2.6),ya=n=>t>=n&&(f.fxE||0)<n&&(f.fxE=n);
    if(S){
      if(q==='kaelor'&&ya(3))E.pon('kaelor',f.x,.12,4.3,2.3,{z:-.3,pecho:(esc.puestos[f===sim.f[0]?0:1]||{}).m,dx:-c*.1,entra:.25,sale:.4});
      if(q==='lynk'&&ya(3))E.pon('lynk',0,0,4.2,1.7,{z:-.35,sigue:f,entra:.3,sale:.5});
      if(q==='emma'&&ya(3))E.pon('emma',0,1.15,3.7,2.2,{z:-.4,sigue:f,cara:c,entra:.35,sale:.5});
      if(q==='vornak'&&ya(11))f.fxH=[1.1,2.1,3.1].map((d,i)=>E.pon('vornak',f.x+c*d,0,[2.5,3.2,3.9][i],1.75,{z:i%2?-.45:-.25,espera:i*.09,cara:i%2?-1:1,entra:.03}))[0];
      if(q==='vaelen'&&ya(11))E.pon('vaelen',f.x+c*(lejos+.35),1.35,3.9,1.5,{z:-.55,cara:c,entra:.22,sale:.45});
      if(q==='maia'&&ya(11))E.pon('maia',f.x+c*lejos,0,4.2,.95,{z:-.12,entra:.03,sale:.3});
      if(q==='astrid'&&ya(11))E.pon('astrid',f.x+c*lejos,0,3.1,1.25,{z:.12,entra:.1,sale:.3});
      if(q==='isolde'&&ya(11))E.pon('isolde',0,0,5,1.35,{z:.35,sigue:f,dx:c*.6,op:.42});
      if(q==='voto'&&ya(15))E.pon('voto',f.x+c*lejos,0,4.6,1.7,{z:-.3,entra:.05,sale:.3});
    }else if(!g.ultra){
      if(q==='voto'&&g.id==='puno'&&ya(g.st))E.pon('voto',f.x+c*1.25,0,3.4,1.35,{z:-.25,entra:.05,sale:.3});
      if(q==='lobo'&&g.id==='remolino'&&ya(8))E.pon('lobo',0,0,4.6,1,{z:.4,sigue:f,entra:.15,sale:.35,op:.75});
      if(q==='paula'&&g.id==='dedos'&&ya(g.st))E.pon('paula',f.x+c*.85,0,2.5,1.15,{z:-.2,entra:.03,sale:.3});
    }
  }
  paso(dt){
    this.luz.paso(dt);this.humo.paso(dt);this.fuego.paso(dt);this.est.paso(dt);if(this.ll){this.ll.paso(dt);this.rayos.paso(dt)}
    for(const d of this.dest)if(d.v>0){d.v-=dt;const u=Math.max(0,d.v/d.t);d.s.scale.setScalar(d.k*(1.25-u*.55));d.s.material.opacity=u;d.s.visible=d.v>0}
    for(const d of this.marcas)if(d.v>0){d.v-=dt;d.m.material.uniforms.u.value=Math.max(0,d.v/d.t);d.m.visible=d.v>0}
    for(const d of this.suelos)if(d.v>0){d.v-=dt;d.m.material.uniforms.u.value=Math.max(0,d.v/d.t);d.m.visible=d.v>0}
    for(const d of this.crist)if(d.v>0){if(d.r>0){d.r-=dt;continue}d.v-=dt;const u=1-d.v/d.t,k=Math.min(1,u*7),s=k*(1+.18*Math.sin(k*3.14));d.m.scale.set(d.h*(.6+.4*k),d.h*s,d.h*(.6+.4*k));d.m.visible=d.v>0;if(d.v<=0)this.esquirlas(d.m.position.x,d.h*.5,9)}
    for(const a of this.aros)if(a.v>0){a.v-=dt;const u=Math.max(0,a.v/a.t);a.m.scale.setScalar(a.k*(1-u*u*.9));a.m.material.opacity=u;a.m.visible=a.v>0}
    for(const d of this.letras)if(d.v>0){d.v-=dt;const u=Math.max(0,d.v/d.t),f=Math.exp(-dt*1.8);d.vx*=f;d.vy*=f;d.m.position.x+=d.vx*dt;d.m.position.y+=d.vy*dt;d.m.rotation.z+=d.w*dt*.4;d.m.scale.setScalar(d.k*Math.min(1,(1-u)*7+.3)*(.7+.3*u));d.m.material.opacity=Math.min(1,u*1.8);d.m.visible=d.v>0}
    for(const d of this.hojas)if(d.v>0){d.v-=dt;const f=Math.exp(-dt*2.4);d.fa+=dt*d.o;d.vx*=f;d.vy=d.vy*f-dt*1.5;d.m.position.x+=(d.vx+Math.sin(d.fa*.6)*.35)*dt;d.m.position.y=Math.max(.03,d.m.position.y+d.vy*dt);d.m.rotation.z+=d.w*dt;d.m.scale.set(d.k,d.k*(.25+.75*Math.abs(Math.cos(d.fa))),1);d.m.material.opacity=Math.min(1,d.v*3);d.m.visible=d.v>0}
    for(const d of this.astros)if(d.v>0){d.v-=dt;const u=Math.max(0,d.v/d.t),f=Math.exp(-dt*2.2);d.vx*=f;d.vy*=f;d.m.position.x+=d.vx*dt;d.m.position.y+=d.vy*dt;d.m.rotation.z+=d.w*dt;d.m.scale.setScalar(d.k*Math.min(1,(1-u)*8+.3)*(.35+.65*u));d.m.material.opacity=Math.min(1,u*2);d.m.visible=d.v>0}
    for(const d of this.cols)if(d.v>0){d.v-=dt;const u=Math.max(0,d.v/d.t),k=Math.min(1,(1-u)*6);d.m.scale.set(d.k*(.35+.65*Math.sqrt(u)),d.k*2.7*k,d.k*(.35+.65*Math.sqrt(u)));d.m.rotation.y+=dt*7;d.a.material.opacity=u*.26;d.b.material.opacity=u*u*.3;d.m.visible=d.v>0}
    for(const d of this.trazas)if(d.v>0){d.v-=dt;d.m.material.opacity=Math.max(0,d.v/d.t);d.m.visible=d.v>0}
    this.foco.intensity*=Math.exp(-dt*16);
  }
}

/* ---------- escenarios ---------- */
const conDueno=rt=>{rt.texture.dueno=rt;return rt.texture}; // un reflejo solo se libera desde su lienzo
function envFor(renderer,warm,cool,fondo){
  const s=new THREE.Scene();s.background=new THREE.Color(0x0b0b0d);
  const q=(c,i,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  q(cool,5,5,2.5,0,6,1);q(warm,7,1.4,5,-6,1,1);q(cool,4,1.2,5,6,2,-2);q(0x8a8078,1.3,6,3,1,2,7);if(fondo)q(fondo,1.35,9,2.6,0,1.9,-6); // cielo bajo que se refleja en los charcos
  const p=new THREE.PMREMGenerator(renderer),t=conDueno(p.fromScene(s,.03));p.dispose();s.children.forEach(m=>{m.geometry.dispose();m.material.dispose()});return t;
}
/* ---------- cámara, bloom y dibujo ---------- */
const QUAD_V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
class Escena{
  constructor(canvas){
    const r=this.r=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
    r.shadowMap.enabled=true;r.shadowMap.type=LIGERO?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;r.toneMapping=THREE.NoToneMapping;
    this.cam=new THREE.PerspectiveCamera(30,1,.1,70);this.cx=0;this.cy=1.35;this.cd=6.4;this.ly=1.28;this.lat=0;this.sac=0;this.osc=0;this.zum=0;this.empuje=0;this.ab=0;this.apaga=0;this.fl=[1,1,1,0];this.ondas=[0,1,2].map(()=>({x:0,y:0,k:0,v:0,t:1}));this.foco=[.5,.5];
    this.fx=new Efectos();this.espejo=LIGERO?null:new Espejo();this.mira=new THREE.Vector3();
    // sombra de contacto bajo cada peleador
    this.somb=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:texSombra,color:0x000000,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.008;m.renderOrder=1;return m});this.esc={};this.t=0;this.prBase=Math.min(devicePixelRatio||1,LIGERO?Math.sqrt(75e4/(innerWidth*innerHeight||75e4)):1.5);this.auto=Graficos.auto;this.res=Graficos.v.res;this.pr=this.prBase*this.res;this.prMin=LIGERO?this.pr*.6:.6;this.ms=16;this.lento=this.largos=0;
    const o={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
    this.rt=new THREE.WebGLRenderTarget(4,4,{...o,samples:Graficos.v.aa});this.bl=[0,1,2].map(()=>[new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:false}),new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:false})]);
    const mat=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:QUAD_V,fragmentShader:'varying vec2 u;'+f,depthTest:false,depthWrite:false});
    this.mB=mat({t:{value:null}},'uniform sampler2D t;void main(){vec3 c=min(texture2D(t,u).rgb,vec3(9.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*max(0.,l-1.05)/max(l,.001),1.);}');
    this.mG=mat({t:{value:null},d:{value:new THREE.Vector2()}},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
    this.mC=mat({t:{value:null},a:{value:null},b:{value:null},c:{value:null},osc:{value:0},foco:{value:new THREE.Vector2()},tm:{value:0},gris:{value:0},ab:{value:0},asp:{value:1},fl:{value:new THREE.Vector4()},luz:{value:1},grano:{value:.022},tope:{value:1},o:{value:[0,1,2].map(()=>new THREE.Vector4())}},`uniform sampler2D t,a,b,c;uniform float osc,tm,gris,ab,asp,luz,grano,tope;uniform vec2 foco;uniform vec4 fl,o[3];
      vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+tm)*43758.5453);}
      void main(){vec2 w=u;for(int i=0;i<3;i++)if(o[i].w>0.){vec2 d=(u-o[i].xy)*vec2(asp,1.);float l=max(length(d),.0001),g=(l-o[i].z)/(.035+o[i].z*.22);w-=d/l*exp(-g*g)*o[i].w*.045*smoothstep(0.,.16,o[i].z)/vec2(asp,1.);}
        vec2 e=(u-.5)*ab;vec3 k=vec3(texture2D(t,w+e).r,texture2D(t,w).g,texture2D(t,w-e).b);float r=length((u-foco)*vec2(1.6,1.));k*=1.-osc*smoothstep(.12,.75,r)*.9;
        k+=(texture2D(a,u).rgb*.55+texture2D(b,u).rgb*.5+texture2D(c,u).rgb*.6)*luz;k*=1.95;vec3 q=k;k=aces(k);
        if(tope>1.){float m=max(q.r,max(q.g,q.b)),e=max(0.,m-1.6);e*=e;k+=mix(q/max(m,.001),vec3(1.),.3)*(tope-1.)*e/(e+36.);} // HDR: lo que en una pantalla normal se queda en blanco sigue subiendo
        k=mix(k,fl.rgb,fl.a);float v=length((u-.5)*vec2(1.05,1.));k*=1.-smoothstep(.36,.86,v)*.62;
        float g=dot(k,vec3(.3,.6,.1));k=mix(k,vec3(g)*(1.+gris*.15),.08+gris);k=pow(k,vec3(1./2.2));k+=(h(u)-.5)*grano;gl_FragColor=vec4(k,1.);}`);
    this.fin=LIGERO?null:new Acabado(mat);if(this.fin)this.rt.depthTexture=this.fin.d;this.cam.layers.enable(2);
    this.qs=new THREE.Scene();this.qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.mC);this.qm.frustumCulled=false;this.qs.add(this.qm);this.qc=new THREE.Camera();
    addEventListener('resize',()=>this.medir());this.medir();
  }
  medir(){
    const w=innerWidth||1280,h=innerHeight||720;this.r.setPixelRatio(this.pr);this.r.setSize(w,h,false);const W=Math.max(2,w*this.pr|0),H=Math.max(2,h*this.pr|0);this.rt.setSize(W,H);if(this.fin)this.fin.medir(W,H);if(this.espejo)this.espejo.medir(W,H);
    this.bl.forEach((p,i)=>p.forEach(t=>t.setSize(Math.max(2,W>>i+1),Math.max(2,H>>i+1))));this.cam.aspect=w/h;this.cam.updateProjectionMatrix();try{Graficos.lienzo()}catch(e){Graficos.falla(e)}
  }
  // Pone en marcha lo elegido en el menú de gráficos
  ajustar(){
    const v=Graficos.v;VIVO.value=v.vivo?1:0;if(this.auto!==Graficos.auto||this.res!==v.res){this.auto=Graficos.auto;this.res=v.res;this.pr=this.prBase*v.res;this.lento=0;this.ms=16;this.medir()}
    if(this.rt.samples!==v.aa&&!(Graficos.auto&&this.pr<.95)){this.rt.samples=v.aa;this.rt.dispose()}for(const k in this.esc)this.sombrear(this.esc[k]);if(this.act)Anime.revisa(this);
  }
  sombrear(e){const n=Math.min(Graficos.v.sombra,this.r.capabilities.maxTextureSize);for(const l of e.luces)if(l.castShadow&&l.shadow.mapSize.x!==n){l.shadow.mapSize.set(n,n);if(l.shadow.map){l.shadow.map.dispose();l.shadow.map=null}}}
  usar(tipo,actores){
    if(LIGERO)for(const k in this.esc)if(k!==tipo&&this.esc[k]!==this.act)this.libera(k); // el teléfono solo guarda el lugar actual y el anterior
    const e=this.esc[tipo]||(this.esc[tipo]=crearEscenario(tipo,this.r));this.act=e;this.sombrear(e);if(!e.brillo)e.brillo=reflejoDe(this.r,e.s,LUGARES[tipo].env||[0xffb070,0xa9b2cc]);e.s.add(this.fx.g,...this.somb);if(!this.listo){this.listo=true;this.r.setRenderTarget(this.rt);this.r.compile(this.fx.est.l[0].m,this.cam,e.s);this.r.setRenderTarget(null)}
    this.fx.est.prepara(this.r,[...new Set(actores.map(a=>a.tipo))]);
    for(const a of this.puestos||[]){a.G.removeFromParent();a.hielo.removeFromParent()}
    this.puestos=actores;for(const a of actores){e.s.add(a.G,a.hielo);a.G.traverse(o=>{o.layers.enable(1);if(o.isLight)o.layers.enable(2);for(const m of[].concat(o.material||[]))if(m.isMeshStandardMaterial)m.envMap=e.brillo})}
    // Una sola pasada por transparente de dos caras: con dos, three.js revisa su programa en cada cuadro
    e.s.traverse(o=>{if(o.isLight){o.layers.enable(1);o.layers.enable(2)}for(const m of[].concat(o.material||[]))if(m.transparent)m.forceSinglePass=true});Anime.revisa(this);
  }
  // Suelta un lugar de la memoria, menos lo que comparte con los que quedan
  libera(tipo){
    const junta=e=>{const R=new Set([e.brillo,e.s.environment]);e.s.traverse(o=>{if(o.geometry)R.add(o.geometry);for(const m of[].concat(o.material||[])){R.add(m);for(const v of[...Object.values(m),...Object.values(this.r.properties.get(m).uniforms||{}).map(u=>u&&u.value)])if(v&&v.isTexture)R.add(v)}});return R};
    const e=this.esc[tipo];delete this.esc[tipo];const queda=new Set;for(const k in this.esc)for(const x of junta(this.esc[k]))queda.add(x);
    for(const x of junta(e))if(x&&!queda.has(x))(x.dueno||x).dispose();
    e.s.traverse(o=>{if(o.isInstancedMesh||o.isLight)o.dispose()});
  }
  sacudir(k){this.sac=Math.max(this.sac,k*Graficos.v.temblor)}
  // Onda que deforma la imagen a partir de un punto de la pelea
  onda(x,y,k=1,vida=.4){const o=this.ondas.find(o=>o.v<=0)||this.ondas[0];Object.assign(o,{x,y,k,v:vida,t:vida})}
  fogonazo(col,k){this.fl=[col[0],col[1],col[2],Math.max(k,this.fl[3])]}
  // Reacción de la cámara a un golpe: empujón, acercamiento, onda y separación de colores
  golpea(e){
    const sup=e.g&&e.g.golpesEn,k=e.ko?1.7:e.fin?1.6:e.esp?1.15:e.heavy?.8:.22,c=e.contra&&!e.ko?1.3:1;
    this.sacudir(e.ko?.17:e.fin?.16:sup?.06:e.esp?.1:e.heavy?.062:.016);this.empuje+=e.dir*.055*k;this.zum=Math.max(this.zum,sup?.12:.3*k*c);
    if(e.heavy||e.ko)this.ab=Math.max(this.ab,.0035*k*c);if(!sup&&(e.esp||e.contra||e.ko))this.onda(e.x,e.y,e.ko?1.5:.75*c,e.ko?.7:.42);
    const q=e.el==='fuego'?[1,.55,.25]:e.el==='runa'?[.72,.58,1]:e.el==='veneno'?[.66,1,.5]:e.el==='hielo'||e.el==='garra'?[.55,.85,1]:[1,.94,.84];if(e.ko)this.fogonazo(q,.42);else if(e.heavy&&!sup)this.fogonazo(q,.05*c);if(e.ko)this.apaga=1;
  }
  camara(o,dt,ya){ // o: {x,y,d,look,lat}
    const k=ya?1:1-Math.exp(-dt*(o.r||7));this.cx+=(o.x-this.cx)*k;this.cy+=(o.y-this.cy)*k;this.cd+=(o.d-this.cd)*k;this.ly+=(o.look-this.ly)*k;this.lat+=((o.lat||0)-this.lat)*k;
    this.sac*=Math.exp(-dt*9);this.zum*=Math.exp(-dt*6);this.empuje*=Math.exp(-dt*8);const s=this.sac,q=performance.now()*.05;
    this.cam.position.set(this.cx+this.lat+this.empuje+Math.sin(q*1.3)*s,this.cy+Math.cos(q*1.7)*s*.8,this.cd-this.zum);this.cam.lookAt(this.mira.set(this.cx+Math.sin(q)*s*.5,this.ly+Math.sin(q*1.1)*s*.5,0));
  }
  camPelea(sim,dt,ya){
    const[a,b]=sim.f,asp=this.cam.aspect,sep=Math.abs(a.x-b.x),anc=Math.max(sep+2.5,5.1)/Math.min(asp,2)/.536,alto=Math.max(a.y,b.y),altos=sim.f.some(f=>f.tipo==='voto')?.8:sim.f.some(f=>f.tipo==='vornak')?.35:sim.f.some(f=>f.tipo==='lobo')?.25:0;
    let d=Math.max(5.7+altos,anc),lim=Math.max(0,LIMITE+1.1-d*.268*Math.min(asp,2));
    const base={x:limita((a.x+b.x)/2,-lim,lim),y:1.5+alto*.4,d:d+alto*.35,look:d*.196+.05+alto*.55,r:7};
    let osc=0;
    const def=sim.f.find(f=>f.st==='atk'&&f.guion>=0);
    if(sim.pausaSup>0&&sim.f[sim.supDe].mv&&sim.f[sim.supDe].mv.ultra){ // definitivo: la cámara rodea a quien lo lanza
      const f=sim.f[sim.supDe],u=1-sim.pausaSup/f.mv.pausa,s=u*u*(3-2*u);Object.assign(base,{x:f.x+f.cara*.15,y:.75+s*.75+altos*.4,d:2.9+s*1+altos,look:1.5-s*.08+altos*.7,lat:f.cara*(-.7+s*3.3),r:u<.05?30:14});osc=1}
    else if(def){const n=def.guion,ult=def.mv.fin,m=(a.x+b.x)/2; // y cambia de lado en cada golpe
      Object.assign(base,ult?{x:limita(m,-lim,lim),y:1.05,d:5.3+altos,look:1.35+altos*.4,lat:-def.cara*1.5,r:9}:{x:m,y:n%2?1:1.75,d:4.1+altos+Math.max(0,sep-1.4)*.7,look:1.25+altos*.5,lat:(n%2?-1:1)*def.cara*1.5,r:10});osc=.55}
    else if(sim.pausaSup>0){const f=sim.f[sim.supDe];Object.assign(base,{x:f.x+f.cara*.35,y:1.35,d:3.9+altos,look:1.42+altos*.6,lat:f.cara*1.1,r:11});osc=1}
    else if(sim.fase==='ko'&&sim.ganador>=0){const g=sim.f[sim.ganador];if(sim.tf>85)Object.assign(base,{x:limita(g.x,-lim,lim),y:1.3,d:4.7+altos,look:1.35+altos*.6,lat:g.cara*.7,r:2.6})}
    else if(sim.f.some(f=>f.st==='grab'&&f.mv.cmd)){const g=sim.f.find(f=>f.st==='grab');Object.assign(base,g.mv.alza?{x:g.x+g.cara*.6,d:6.9,y:1.7,look:1.72,lat:-g.cara*1.1,r:5}:{x:g.x+g.cara*.4,d:4.9,look:1.45,lat:-g.cara*.9,r:4})}
    if(sim.fase==='intro'&&sim.tf<70){base.d=Math.max(4.6,base.d-1.2);base.r=2}
    this.osc+=(osc-this.osc)*Math.min(1,dt*10);if(osc){const v=V((def||sim.f[sim.supDe]).x,1.5,0).project(this.cam);this.foco=[v.x*.5+.5,v.y*.5+.5]}
    this.camara(base,dt,ya);
  }
  dibujar(dt){
    this.t+=dt;const e=this.act,r=this.r,an=Anime.on&&Anime;if(an)an.finales(this);
    this.somb.forEach((m,i)=>{const a=this.puestos&&this.puestos[i];m.visible=!!a;if(!a)return;const p=a.G.position,h=Math.max(0,p.y),k=(1+h*.35)*(a.jefe?1.45:1);m.position.x=p.x;m.scale.set(1.9*k,.95*k,1);m.material.opacity=.8/(1+h*1.6)});e.tick(this.t,dt,this.fx);if(an)an.cada(this);this.fx.paso(dt);
    e.luces.forEach(l=>{l.intensity=l.userData.i*(l.userData.k||1)*(1-this.osc*.45);if(l.isDirectionalLight){l.position.copy(l.userData.p);l.position.x+=this.cx;l.target.position.set(this.cx,.9,0)}});
    RELOJ.value=this.t%500;const refleja=ESPEJO.k.value=this.espejo&&(Graficos.auto?this.pr>.8:Graficos.v.reflejos)?1:0;if(refleja)this.espejo.dibujar(r,e.s,this.cam,this.mira);
    const pasa=(m,t)=>{this.qm.material=m;r.setRenderTarget(t);r.render(this.qs,this.qc)},fin=this.fin&&this.fin.on&&this.fin;
    if(!fin){r.setRenderTarget(this.rt);r.render(e.s,this.cam)}
    else{ // en dos tandas: el mundo, su acabado, y encima los efectos con la misma profundidad
      const gl=r.getContext(),borra=gl.invalidateFramebuffer,fondo=e.s.background,som=r.shadowMap.autoUpdate;fin.aparta(this.fx.g);for(const a of this.puestos||[])fin.aparta(a.G);
      gl.invalidateFramebuffer=()=>{};this.cam.layers.set(0);r.setRenderTarget(this.rt);r.render(e.s,this.cam);
      r.autoClear=false;(an||fin).pasa(this,pasa);
      e.s.background=null;r.shadowMap.autoUpdate=false;this.cam.layers.set(2);r.setRenderTarget(this.rt);r.render(e.s,this.cam);
      r.autoClear=true;e.s.background=fondo;r.shadowMap.autoUpdate=som;gl.invalidateFramebuffer=borra;this.cam.layers.set(0);this.cam.layers.enable(2);
    }
    this.mB.uniforms.t.value=this.rt.texture;pasa((an||this).mB,this.bl[0][0]);
    this.bl.forEach(([a,b],i)=>{for(let k=0;k<2;k++){const w=a.width,h=a.height;this.mG.uniforms.t.value=k===0&&i?this.bl[i-1][0].texture:a.texture;this.mG.uniforms.d.value.set((1+k*.6)/w,0);pasa(this.mG,b);this.mG.uniforms.t.value=b.texture;this.mG.uniforms.d.value.set(0,(1+k*.6)/h);pasa(this.mG,a)}});
    const u=this.mC.uniforms;u.t.value=this.rt.texture;u.a.value=this.bl[0][0].texture;u.b.value=this.bl[1][0].texture;u.c.value=this.bl[2][0].texture;u.osc.value=this.osc;u.foco.value.set(...this.foco);u.tm.value=this.t%10;u.luz.value=Graficos.v.brillo;u.grano.value=Graficos.v.grano&&!an?.022:.004;u.tope.value=Graficos.tope;
    const m=this.dtReal||dt; // los destellos de pantalla no se alargan con la cámara lenta
    this.ab*=Math.exp(-m*8);this.fl[3]*=Math.exp(-m*13);this.apaga*=Math.exp(-m*1.6);u.ab.value=this.ab*2;u.gris.value=this.apaga*.6;u.asp.value=this.cam.aspect;u.fl.value.set(...this.fl);
    this.ondas.forEach((o,i)=>{if(o.v>0)o.v-=m;const q=u.o.value[i];if(o.v<=0){q.w=0;return}const p=V(o.x,o.y,.3).project(this.cam),z=1-o.v/o.t;q.set(p.x*.5+.5,p.y*.5+.5,(1-(1-z)*(1-z))*.62*Math.sqrt(o.k),o.k*(1-z))});
    pasa((an||this).mC,null);
  }
  // Si la tarjeta gráfica no alcanza, baja la resolución poco a poco
  calidad(ms){
    if(!Graficos.auto)return;
    if(ms>100){if(++this.largos<4)return;ms=Math.min(ms,250)}else this.largos=0; // un cuadro largo suelto es una carga; varios seguidos, un equipo lento
    this.ms+=(ms-this.ms)*.05;this.lento=this.ms>20?this.lento+ms:0;if(this.lento>2000&&this.pr>this.prMin){this.pr=Math.max(this.prMin,this.pr*.8);this.lento=0;this.ms=16;if(this.pr<.95&&this.rt.samples){this.rt.samples=0;this.rt.dispose()}this.medir()}}
}
