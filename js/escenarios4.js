// Bosque sin sol: el hogar de Fenric. Es de día, pero las copas apenas dejan pasar unos hilos de luz y la niebla se come los troncos.
// Pastos, helechos, matas, troncos caídos, tocones, ramas y piedras son modelos escaneados (js/modelos3d/umbria.js); los abetos de lejos son fotos de los modelos, en capas.

const cauce=x=>-2.95+.3*Math.sin(x*.45+1)+.14*Math.sin(x*1.1),ancho=x=>.36+.1*Math.sin(x*.8+2);
// Donde pisan los peleadores (z = 0) el suelo queda parejo; un paso más atrás o más adelante ya hay montículos
const bulto=(x,z)=>(1-Math.exp(-Math.pow(z/.75,4)))*(.2*ruido3(x*.55+2,3.1,z*.75)+.13*ruido3(x*1.5,8,z*1.7)-.1);
const loma=(x,z)=>{const k=suav(-1.9,-6,z),a=Math.abs(x),d=(z-cauce(x))/ancho(x);return k*(.12+.55*ruido3(x*.22+4,1.7,z*.24)+.16*ruido3(x*.8,5,z*.8)+.5*suav(4,12,a))+suav(-8,-16,z)*.5+suav(-4.3,-7.2,z)*(1.15*suav(3.6,8.5,a)+.3*Math.sin(x*.9+2)*suav(2,5,a))-.17*Math.exp(-d*d)+bulto(x,z)};
// El sol se cuela por ratos: el claro cruza el bosque de lado a lado (la misma cuenta va en los sombreadores)
const claro=(k,x)=>{const a=.5+.5*Math.sin(k*.42-x*.3)*Math.cos(k*.13+x*.07);return a*a*(3-2*a)};
const CLARO_G='float claro(float x){float a=.5+.5*sin(t*.42-x*.3)*cos(t*.13+x*.07);return a*a*(3.-2.*a);}';

/* ---------- superficies ---------- */
// Suelo: musgo, tierra revuelta y hojas podridas. Es mate a propósito: ni la tierra ni el pasto devuelven reflejos. Unas manchas de sol se mueven con las copas
const suUmbria=t=>({k:'umbria',mate:true,un:{t,tBa:{value:TX.u_barro},tBn:{value:TX.u_barro_n}},cab:'uniform sampler2D tBa,tBn;uniform float t;'+SUELO_G+CLARO_G+`
  float alto(vec2 p){float a=n(p*1.9+3.),b=n(p*5.3+1.),c=n(p*13.);return a*.09+b*b*.05+c*c*.026+n(p*31.)*.009;}`,cu:SUELO_C+`
  float cal=capas(p*.42+vec2(3.7,6.1)),se=smoothstep(2.,.2,abs(p.y+.1)),ba=smoothstep(.46,.66,cal*.8+se*.2+(n(p*6.)-.5)*.22-smoothstep(3.,8.,abs(p.x))*.08);
  vec2 q=vec2(p.x,-p.y)*.36;vec3 b=texture2D(tBa,q).rgb,m=texture2D(tBn,q).xyz*2.-1.;
  float h0=alto(p);vec2 g=vec2(alto(p+vec2(e,0.))-h0,alto(p+vec2(0.,e))-h0)/e;float hue=smoothstep(.03,.115,h0);
  vec3 k=diffuseColor.rgb*(.3+.75*n(p*.9+2.));k=mix(k,k*vec3(.5,.86,.42),n(p*2.3)*.85);
  wn=normalize(mix(wn,vec3(m.x,m.z,-m.y),ba)-vec3(g.x,0.,g.y)*mix(.55,1.,ba));`+pone+`
  b*=vec3(.74,.64,.5)*(.55+.7*n(p*1.7+5.));float mg=smoothstep(.5,.72,n(p*1.5+11.)*.6+n(p*6.5)*.25+hue*.22)*(.4+.6*smoothstep(.3,.9,wn.y));
  vec3 mu=mix(vec3(.022,.04,.012),vec3(.075,.11,.03),n(p*24.)*.6+n(p*7.)*.4)*vec3(.78,.86,.6)*clamp(.45+sampledDiffuseColor.g*3.6,.45,1.35);
  diffuseColor.rgb=mix(k,b*vColor,ba);diffuseColor.rgb=mix(diffuseColor.rgb,mu*vColor*1.3,mg*.8);diffuseColor.rgb*=(.36+.85*hue)*(.62+.5*n(p*17.)+.28*n(p*43.));roughnessFactor=1.;
  float ce=-2.95+.3*sin(p.x*.45+1.)+.14*sin(p.x*1.1),an=.36+.1*sin(p.x*.8+2.),dc=abs(p.y-ce)/an+(n(p*3.)-.5)*.4;diffuseColor.rgb*=1.-.45*smoothstep(1.7,.5,dc);
  float so=smoothstep(.56,.68,n(p*vec2(.8,1.15)+vec2(sin(t*.17)*.4+4.,t*.02))*.66+n(p*2.9+vec2(sin(t*.5)*.12,t*.05))*.34),lu=claro(p.x);diffuseColor.rgb*=1.+so*(.3+1.*lu)*vec3(1.55,1.4,.6);`});
// Musgo: cubre lo que mira arriba, trepa por la cara del norte y se queda en los huecos. q: cuánto, h: hasta qué altura trepa
const suMusgo=(q=.5,h=2.6)=>({k:'musgo',un:{uMu:{value:q},uMh:{value:h}},cab:'uniform float uMu,uMh;'+RUIDO_G,cu:`
  vec2 a=vMun.xy*1.9+vMun.z*vec2(1.3,.6);float r=n(a)*.5+n(a*2.7)*.3+n(a*9.)*.2,f=mix(.5,n(vMun.xz*70.+vMun.y*50.),1.-smoothstep(.004,.012,length(fwidth(vMun))));
  float mu=smoothstep(.5,.68,r*.62+uMu*.42+max(wn.y,0.)*.5-wn.x*.12-smoothstep(0.,uMh,vMun.y)*.32+(1.-sampledDiffuseColor.g)*.08);
  vec3 v=mix(vec3(.026,.042,.013),vec3(.088,.118,.032),r*.8+f*.35)*(.55+.6*max(0.,wn.y+.3));diffuseColor.rgb=mix(diffuseColor.rgb*(.8+.4*n(a*.6)),v*vColor*1.35,mu*.9);roughnessFactor=mix(roughnessFactor,1.,mu);`});
// Hojas con transparencia que el aire mece; sin cara oscura por detrás
const MECE='uniform float t,ra;\n';
function hojas(nom,tiempo,tinte,mece=1,rafa={value:0}){
  const m=new THREE.MeshPhysicalMaterial({specularIntensity:0,map:TX[nom],color:tinte,alphaTest:.38,side:THREE.DoubleSide,roughness:1,envMapIntensity:.45});
  m.onBeforeCompile=s=>{s.uniforms.t=tiempo;s.uniforms.ra=rafa;s.vertexShader='attribute float sombra;varying float vSo;'+MECE+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vSo=sombra;{float q=instanceMatrix[3].x*1.7+instanceMatrix[3].z,k=transformed.y*transformed.y*${(.09*mece).toFixed(3)};transformed.x+=(sin(t*.9+q)+.5*sin(t*2.1+q*2.3)+ra*(2.6+1.6*sin(t*6.+q*3.)))*k;transformed.z+=cos(t*.7+q*1.4)*k;}`);
    s.fragmentShader='varying float vSo;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vSo;').replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};
  m.customProgramCacheKey=()=>'hojas'+mece;return m;
}
function siembra(s,geo,mat,lista){ // lista: [x,z,escala,giro,tono]
  const m=new THREE.InstancedMesh(geo,mat,lista.length),d=new THREE.Object3D(),c=new THREE.Color();
  lista.forEach(([x,z,e,g,k,y=loma(x,z)-.03],i)=>{d.position.set(x,y,z);d.rotation.set(rr(-.12,.12),g,rr(-.12,.12));d.scale.setScalar(e);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,c.setRGB(k*rr(.85,1.15),k,k*rr(.7,1)))});m.frustumCulled=false;m.receiveShadow=true;s.add(m);return m;
}

// Ramas y copas que se balancean desde su base; más cuando sopla. n: cuánto; base: cuenta de 0 a 1 en el sombreador
function balancea(m,tiempo,rafa,n,base,fase){m.onBeforeCompile=s=>{s.uniforms.t=tiempo;s.uniforms.ra=rafa;s.vertexShader=MECE+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {float q=${fase},k=${base};k*=k*${n.toFixed(3)};transformed.x+=k*(sin(t*.8+q)+.4*sin(t*1.9+q*2.)+ra*(1.6+sin(t*4.3+q*3.)));}`)};m.customProgramCacheKey=()=>'mece'+n+base+fase;return m}

/* ---------- árboles ---------- */
// Una capa de fotos a la misma distancia. lista: [foto,x,alto,espejo,y]. clar: cuánto color conserva; la niebla de la escena hace el resto
function capa(s,z,lista,tinte,tiempo,rafa){
  const G={};for(const[n,x,h,e=1,y=loma(x,z)]of lista){const im=TX['u_'+n].image;(G[n]=G[n]||[]).push([x,h,e,y])}
  for(const n in G){const m=new THREE.MeshBasicMaterial({map:TX['u_'+n],color:tinte,transparent:true,depthWrite:false,alphaTest:.02}),P=[],U=[],I=[],k=FORMA[n];
    G[n].forEach(([x,h,e,y],i)=>{const w=h*k/2*e,b=y-h*.012-z*0;P.push(x-w,b,0,x+w,b,0,x+w,b+h,0,x-w,b+h,0);U.push(0,0,1,0,1,1,0,1);I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);m.side=THREE.DoubleSide;balancea(m,tiempo,rafa,.16,'uv.y','position.x*.12');
    const q=new THREE.Mesh(g,m);q.position.z=z+rr(-.2,.2);q.renderOrder=1;q.frustumCulled=false;s.add(q)}
}
const FORMA={abeto_a:.347,abeto_b:.4,abeto_c:.4365,joven_a:.571,joven_b:.624,joven_c:.727}; // ancho entre alto de cada foto
// Tronco viejo: se abre en contrafuertes que acaban en raíces
function troncon(t,mat,x,z,r,h,o={}){
  const y=Math.min(loma(x,z),loma(x,z+r*2),loma(x-r*1.5,z+r),loma(x+r*1.5,z+r))-.25,n=o.n||6,g0=rnd()*6,ne=[...Array(n)].map((_,i)=>[g0+i*6.283/n+rr(-.3,.3),rr(.65,1.25)]),inc=o.inc||0;
  const nervio=a=>{let k=0;for(const[b,f]of ne){const d=Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));k=Math.max(k,f*Math.exp(-d*d*9))}return k};
  const g=loft([[0,r,r],[h*.33,r*.9,r*.9,inc*.3],[h*.66,r*.78,r*.78,inc*.75],[h,r*.68,r*.68,inc*1.3]],'y',{seg:LIGERO?28:52,rows:LIGERO?26:54,uv:[Math.max(2,Math.round(r*4.4)),h*.62],deform:(p,a)=>{
    const f=Math.exp(-p.y*1.55),c=inc*suav(0,h,p.y),k=1+f*(.16+1.05*nervio(a))+.13*(ruido3(Math.cos(a)*1.6+x,p.y*.5,Math.sin(a)*1.6)-.5)+.12*(ruido3(Math.cos(a)*4+x,p.y*.35,Math.sin(a)*4+z)-.5);p.x=c+(p.x-c)*k;p.z*=k}});
  const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i),u.getX(i));t.pon(g,mat,x,y,z);t.huella(x,z,r*2.1,.7);
  for(const[a,f]of ne){if(Math.sin(a)<-.5)continue;const L=r*(1.7+f*1.5),v=rr(-.5,.5),q=[.95,1.35,1.9,2.5].map((d,i)=>{const s=a+v*i*.22,X=x+Math.cos(s)*r*d*(.6+f*.45),Z=z+Math.sin(s)*r*d*(.6+f*.45);return V(X,(i===3?-.3:[.34,.1,-.02][i]*r*1.3)+loma(X,Z),Z)});t.pon(taper(q,r*.27*f,r*.05,{seg:LIGERO?9:16,rad:8,rough:.09}),mat,0,0,0,0,0,0,{uv:[1.2,L*.6]});t.huella(q[1].x,q[1].z,r*.6,.4)}
}

/* ---------- hongos ---------- */
// Sombrero, láminas y pie en una sola malla, con el color en los vértices. forma: perfil del sombrero [radio, altura], del centro al borde
function hongo(forma,pie,lomo,borde,lamina,talle,verrugas=0){
  const P=[],N=[],C=[],n=18,A=new THREE.Color(lomo),B=new THREE.Color(borde),L=new THREE.Color(lamina),T=new THREE.Color(talle),[R,Y]=forma[forma.length-1];
  const torno=pr=>new THREE.LatheGeometry(pr.map(([r,y])=>new THREE.Vector2(r,y)),n),c=new THREE.Color(),mt=(g,col)=>{const h=g.toNonIndexed(),p=h.attributes.position,m=h.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(m.getX(i),m.getY(i),m.getZ(i));const c=col(p.getX(i),p.getY(i),p.getZ(i));C.push(c.r,c.g,c.b)}};
  mt(torno(forma.slice().reverse()),(x,y,z)=>{const u=Math.hypot(x,z)/R;return c.copy(A).lerp(B,u*u)});
  mt(torno([[pie*.8,Y+.05],[R*.55,Y+.035],[R,Y]]),(x,y,z)=>c.copy(L).multiplyScalar(Math.round(Math.atan2(z,x)/6.283185*n)%2?1:.5));
  mt(torno([[pie*1.35,-.08],[pie*1.2,.06],[pie*.9,.3],[pie*.85,Y+.06]]),(x,y)=>c.copy(T).multiplyScalar(.55+.45*Math.min(1,y*2+.2)));
  for(let i=0;i<verrugas;i++){const u=Math.sqrt((i+.4)/verrugas)*.86,a=i*2.4,k=u*(forma.length-1),j=Math.floor(k),f=k-j,[r0,y0]=forma[j],[r1,y1]=forma[Math.min(j+1,forma.length-1)],r=r0+(r1-r0)*f;mt(new THREE.IcosahedronGeometry(.03+.0045*((i*7)%5),0).scale(1,.55,1).translate(Math.cos(a)*r,y0+(y1-y0)*f+.004,Math.sin(a)*r),()=>c.setRGB(.62,.56,.44))} // verrugas claras
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g;
}
function hongos(s,troncos){
  const m=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:1,specularIntensity:.15,side:THREE.DoubleSide}),d=new THREE.Object3D(),c=new THREE.Color();
  const reparte=(g,l)=>{const o=new THREE.InstancedMesh(g,m,l.length);l.forEach(([x,y,z,e,h,k,a],i)=>{d.position.set(x,y,z);d.rotation.set(rr(-a,a),rnd()*6.3,rr(-a,a));d.scale.set(e,h,e);d.updateMatrix();o.setMatrixAt(i,d.matrix);o.setColorAt(i,c.setScalar(k))});o.frustumCulled=false;o.receiveShadow=true;s.add(o)};
  const T3=[hongo([[.001,1],[.14,.985],[.27,.93],[.38,.83],[.44,.71],[.45,.66]],.075,0x8a1c0c,0xa8401a,0xc8b890,0xb8a888,26), // matamoscas
    hongo([[.001,.8],[.17,.785],[.32,.73],[.43,.63],[.47,.52],[.45,.47]],.13,0x4a2a12,0x8a5a2c,0xa88c54,0x9a8058), // pardo y gordo
    hongo([[.001,1],[.07,.97],[.15,.89],[.21,.79],[.235,.74]],.035,0x8a6a38,0xc0a878,0xa89468,0xb0a080)]; // de racimo, fino
  // corros: [x, z, clase, cuántos, radio]. Junto a troncos, tocones y raíces, y algunos sueltos cerca de la pelea
  const L=[[],[],[]];for(const[x,z,k,q,r]of[[-4.1,-2.05,2,12,.28],[-6.4,-2.2,1,5,.35],[.1,-2.2,2,11,.25],[2.2,-2.15,0,4,.3],[4,-2.3,2,13,.3],[5.5,-2.35,1,5,.3],[-2.3,-3.1,1,5,.35],[-3.5,-3.15,2,10,.25],[6.7,-1.9,2,10,.28],[8.5,-1.85,0,5,.35],[-8.4,-1.7,0,5,.35],[-7.2,-1.95,2,9,.25],[7.9,-2.75,1,4,.3],[-5.1,-4,0,5,.45],[5.7,-4.9,0,5,.4],[-1.7,-1.25,0,3,.22],[3.1,-1.15,1,3,.2],[-4.8,-1.05,1,4,.22],[5.4,-1,0,3,.22],[1.1,-1.5,2,8,.18],[-3.2,1.35,0,3,.22],[2.4,1.5,1,3,.22],[4.3,1.4,2,9,.2],[-5.4,1.4,2,9,.2],[.2,1.9,2,6,.16],[-.6,-4,0,4,.35]])
    for(let i=0,n=LIGERO?Math.ceil(q*.6):q;i<n;i++){const a=i*2.4+x,w=r*Math.sqrt((i+.3)/n),X=x+Math.cos(a)*w,Z=z+Math.sin(a)*w*.7,e=[rr(.11,.21),rr(.09,.18),rr(.07,.15)][k]*(1-.3*i/n);L[k].push([X,loma(X,Z)-.006,Z,e,e*rr(.85,1.2),rr(.55,.95),.16])}
  T3.forEach((g,k)=>reparte(g,L[k]));
  // repisas: hongos de media luna que crecen en la corteza, unos encima de otros
  const g=new THREE.CylinderGeometry(1,.55,.26,20,2),p=g.attributes.position,C=[],Q=[];for(let i=0;i<p.count;i++){const q=Math.hypot(p.getX(i),p.getZ(i));c.set(0x4a3018).lerp(new THREE.Color(0xc0a880),p.getY(i)<0?1:suav(.6,1,q));C.push(c.r,c.g,c.b);if(p.getY(i)>0)p.setY(i,.13+.16*(1-q*q))}g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();
  for(const[x,z,r]of troncos)for(let i=0;i<9;i++){const a=Math.PI/2-x*.07+rr(-.42,.42),e=rr(.09,.19)*(1.15-i*.06);Q.push([x+Math.cos(a)*r*.93,loma(x,z)+.8+i*.15+rr(-.05,.05),z+Math.sin(a)*r*.93,e,e*1.5,rr(.4,.7),.16])}
  reparte(g,Q);
}

function umbria(s,t,fl,tiempo){
  const rafa={value:0},rayos=[],rayo=(...a)=>{haz(s,tiempo,...a);const m=s.children[s.children.length-1].material;rayos.push([m.uniforms.op,a[5],(a[0][0]+a[1][0])/2])};
  const suelo=materia('u_musgo',{rep:.34,tinte:0x6c725c,extra:suUmbria(tiempo),fl}),corteza=materia('u_corteza',{nativo:true,tinte:0x8c8a7c,nk:1.5,extra:suMusgo(.5,3.4),fl}),roca=materia('u_piedras',{tinte:0x9aa094,extra:suMusgo(.62,3),fl}),tallada=materia('u_roca',{rep:.55,tinte:0x9aa39a,nk:.8,extra:suMusgo(.3,4.4),fl}),
    leno=materia('u_tronco',{tinte:0xa8a598,extra:suMusgo(.5,2),fl}),tocon=materia('u_tocon',{tinte:0xb8b8a4,extra:suMusgo(.42,1.4),fl}),
    leno2=materia('u_tronco2',{tinte:0xa09a8a,extra:suMusgo(.48,1.2),fl}),tocon2=materia('u_tocon2',{tinte:0xa8a490,extra:suMusgo(.46,1.2),fl}),raiz=materia('u_raiz',{tinte:0x8a8474,extra:suMusgo(.4,1),fl}),seca=materia('u_ramas',{tinte:0x9a9080,extra:suMusgo(.25,.6),fl});
  { const g=new THREE.PlaneGeometry(44,25,LIGERO?110:200,LIGERO?64:114).rotateX(-Math.PI/2).translate(0,0,-7.9),P=g.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,loma(P.getX(i),P.getZ(i)));g.computeVertexNormals();t.pon(g,suelo,0,0,0,0,0,0,{max:9}) }
  { const o=suelo.onBeforeCompile;suelo.onBeforeCompile=(c,g)=>{o(c,g);c.fragmentShader=c.fragmentShader.replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
material.specularF90=0.;material.specularColor=vec3(0.);`)} } // tierra y pasto: nada de brillo
  corteza.userData.sinSombra=roca.userData.sinSombra=leno.userData.sinSombra=true; // su sombra, tan recta, parecía un corte en el suelo
  const M=UMBRIA3D,pz=(n,mat,x,z,ry,e,o={})=>{if(o.k!==0)t.huella(x,z,(o.r||1)*(Array.isArray(e)?e[0]:e),o.k||.6);t.pon(pieza3d(M[n]),mat,x,Math.min(loma(x,z),loma(x,z+.7*(Array.isArray(e)?e[0]:e)))+(o.y||0),z,o.rx||0,ry,o.rz||0,{s:e,propio:1,uv:[1,1]})};
  // claridad del fondo: más viva donde se abren las copas, con troncos que ya no se distinguen
  const cielo=new THREE.Mesh(new THREE.PlaneGeometry(130,34),new THREE.ShaderMaterial({fog:false,uniforms:{t:tiempo},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'varying vec3 w;uniform float t;'+RUIDO_G+CLARO_G+`
    float tr(float x,float a,float k){float c=floor(x*k),f=fract(x*k)-.5,r=h(vec2(c,a));return smoothstep(.13+.1*r,.02,abs(f+(r-.5)*.5+sin(w.y*.3+r*9.)*.03))*step(.25,r);}
    void main(){vec2 p=w.xy;float l=exp(-pow((p.x-1.5)/8.5,2.))*exp(-pow((p.y-5.)/5.,2.)),l2=exp(-pow((p.x+11.)/3.5,2.))*.45;l=l+l2*exp(-pow((p.y-4.)/5.,2.));
      vec3 k=mix(vec3(.035,.055,.05),vec3(.5,.55,.33)*(.6+.65*claro(p.x)),l);float a=n(p*vec2(.35,.55)+t*.01)*.6+n(p*vec2(1.1,1.3))*.4,co=smoothstep(3.,8.5,p.y+a*3.2-1.6);
      k*=1.-.2*tr(p.x,1.,.55)-.13*tr(p.x+3.3,2.,.9);k*=1.-.55*co*(.6+.6*n(p*3.));k=mix(k,vec3(.05,.07,.06)+vec3(.3,.34,.22)*l,smoothstep(2.6,-1.,p.y)*.7);gl_FragColor=vec4(k,1.);}`}));cielo.position.set(0,7,-27);s.add(cielo);
  // capas de abetos: los de atrás casi se borran
  const F=['abeto_a','abeto_b','abeto_c'],J3=['joven_a','joven_b','joven_c'];
  capa(s,-21,[...Array(18)].map((_,i)=>[F[i%3],(i-8.5)*2.5+rr(-.8,.8),rr(15,20),i%2?1:-1]),0x7d8f80,tiempo,rafa);
  bruma(s,tiempo,-19.5,3,62,10,[.23,.285,.225],.75,.02);
  capa(s,-17,[...Array(12)].map((_,i)=>[F[(i*2+1)%3],(i-5.5)*3.1+rr(-1,1),rr(14,19),i%2?-1:1]),0x5c6e60,tiempo,rafa);
  bruma(s,tiempo,-15.6,2.2,56,7,[.2,.25,.2],.72,-.026);
  capa(s,-13.4,[['abeto_b',-12.6,16],['joven_a',-9.3,7.4],['abeto_a',-6.1,18,-1],['joven_c',-3.7,4.6],['abeto_c',4.6,17],['joven_b',6.9,7,-1],['abeto_a',9.6,17],['joven_a',12.8,8],['abeto_c',-15.5,16,-1],['abeto_b',15.8,17]],0x3c4a3e,tiempo,rafa);
  bruma(s,tiempo,-12,1.6,48,5,[.17,.215,.17],.66,.04);
  capa(s,-10.6,[['joven_b',-11.4,7.4],['abeto_c',-8.2,16],['joven_c',7.4,5,-1],['abeto_b',10.9,15,-1],['joven_a',13.6,7],['abeto_b',2.9,17]],0x222c24,tiempo,rafa);
  // claro: la cabeza del lobo que alguien talló, y las piedras que la rodean
  pz('lobo',tallada,-.9,-8.3,.62,3.5,{y:-.42,r:.62,k:.8,rz:-.07});
  for(const[x,z,h,g,i]of[[-4,-7.7,1.25,.3,.07],[2.2,-8.9,1.35,-.4,-.1],[4.1,-7.5,1.05,.9,.16]])t.en(x,loma(x,z)-.35,z,{ry:g,rz:i},()=>{t.huella(0,0,.75,.7);t.pon(pieza3d(M.piedra3),roca,0,1.03*h,0,0,0,Math.PI/2,{s:[h,h*.8,h*.42],propio:1,uv:[1,1]})});
  for(const[n,x,z,g,e,y]of[['piedra4',-3.1,-6.4,.4,.42,-.1],['piedra1',1.5,-6.7,2.2,.4,-.12],['piedra2',3.1,-5.3,1,.42,-.14],['piedra6',-7.2,-4.3,2.6,.5,-.3],['piedra2',8,-5.1,3.4,.75,-.25],['piedra1',-11.5,-5.6,.2,.9,-.3],['piedra4',11.3,-4.1,1.3,.55,-.2],['piedra6',-2.1,-4.7,4.1,.26,-.07],['piedra4',5.3,-3.6,5.2,.25,-.13],['piedra6',4.7,-4.85,1.2,.33,-.12],['piedra1',.4,-3.7,3.3,.17,-.05]])pz(n,roca,x,z,g,e,{y});
  pz('tronco',leno,3.6,-4.5,.3,1.15,{y:-.4,rz:-.075,r:.9,k:.55});t.huella(2.2,-4.3,.7,.55);t.huella(5,-4.8,.7,.55);
  pz('tocon',tocon,-2.9,-3.7,.5,.82,{y:-.09,r:.75});pz('tocon',tocon,7.4,-3.3,2.4,.7,{y:-.08,r:.75});
  // troncos viejos a los lados; los del borde cierran el claro
  for(const[x,z,r,h,o]of[[-5.5,-5.4,.62,9.5,{inc:-.5}],[6.4,-6.3,.7,10,{inc:.6,n:7}],[-9.3,-4.2,.78,9,{inc:.3,n:7}],[10.2,-5.7,.66,9.5,{inc:-.4}],[-7.9,-8.2,.5,10,{inc:.4}],[-13,-6.5,.8,10,{}],[14,-6,.85,10,{}]])troncon(t,corteza,x,z,r,h,o);
  // un gigante vencido que se quedó apoyado en los otros, y raíces que cruzan la orilla
  t.pon(taper([V(9.6,.3,-5.2),V(7.9,2.4,-6.3),V(5.9,4.9,-7.7),V(3.4,8.2,-9.6)],.52,.36,{seg:LIGERO?18:34,rad:LIGERO?12:20,rough:.12}),corteza,0,0,0,0,0,0,{uv:[3,6]});
  for(const[x,z,g,L]of[[-4.6,-3.9,.5,2.6],[5.6,-4.3,2.75,2.8],[-8.2,-3.4,.2,2.4],[8.6,-3.2,3,2.2],[-1.2,-4.6,2.9,1.7]]){const q=[0,.25,.5,.75,1].map((u,i)=>{const X=x+Math.cos(g)*L*u+Math.sin(u*6)*.16,Z=z+Math.sin(g)*L*u*.55+Math.cos(u*7)*.12;return V(X,loma(X,Z)+[-.05,.17,.05,.12,-.12][i],Z)});t.pon(taper(q,.15,.05,{seg:18,rad:8,rough:.1}),corteza,0,0,0,0,0,0,{uv:[1,L*.7]})}
  // más troncos caídos, tocones y raíces, medio hundidos
  for(const[x,z,g,e,y,rz=0]of[[-5.2,-2.35,.16,1.5,-.12],[1.1,-2.5,-.22,1.15,-.1,.03],[7.6,-2.2,.5,1.45,-.12],[-9.6,-2.1,-.3,1.6,-.12],[-3.5,-5.2,.5,1.7,-.14],[11.4,-2.6,-.15,1.6,-.12]]){pz('tronco2',leno2,x,z,g,e,{y,rz,k:0});for(const d of[-1,-.35,.35,1])t.huella(x+Math.cos(g)*d*e*1.2,z-Math.sin(g)*d*e*1.2,.42,.45)}
  pz('tocon2',tocon2,4.7,-2.75,.8,.85,{y:-.09,r:.8});pz('tocon2',tocon2,-7.3,-2.6,3.3,.95,{y:-.1,r:.8});pz('tocon2',tocon2,1.45,-5.5,2,.9,{y:-.1,r:.8});
  for(const[x,z,g,e]of[[-3.9,-1.7,.3,1.15],[2.9,-1.65,2.9,1.05],[6.6,-1.35,.5,1.2],[-6.9,-1.3,3.4,1.2],[-1.3,-2.05,.1,.9],[-4.6,1.7,.2,1.1],[4.9,1.8,3,1.1]])pz('raiz',raiz,x,z,g,e,{y:-.045,r:.6,k:.3});
  // ramas secas tiradas
  for(let i=0,n=LIGERO?16:38;i<n;i++)pz('rama_'+'abc'[i%3],seca,(i/n-.5)*21+rr(-.6,.6),i%4===3?rr(.95,2.3):rr(-3.4,-.95),rnd()*6.3,rr(.6,1.15),{y:-.035,r:.3,k:.25});
  // piedras: las escaneadas, chicas, con su piedrecilla alrededor
  const R=[0,1,2,3].map(()=>piedra(2)),PS=[1,2,4,6],china=(j,x,z,k)=>t.pon(R[j%4],tallada,x,loma(x,z)+k*.1,z,rr(-.4,.4),rnd()*6,0,{s:[k*1.3,k*.7,k],suelta:1});
  for(let i=0,n=LIGERO?14:34;i<n;i++){const x=(i/n-.5)*22+rr(-.7,.7),z=i%4===1?rr(.95,2.4):rr(-3.3,-1),e=rr(.05,.13)*(z<-2?1.5:1);pz('piedra'+PS[i%4],roca,x,z,rnd()*6,e,{y:-e*.22,r:1.3,k:.5});for(let j=0;j<4;j++){const Z=z+rr(-.3,.3);if(Math.abs(Z)>.35)china(j,x+rr(-.5,.5),Z,rr(.018,.05))}}
  for(let i=0;i<(LIGERO?60:150);i++){const x=rr(-11,11);china(i,x,i%3?rr(-7,-.9):cauce(x)+rr(-.3,.3),rr(.03,.12))}
  // helechos y matas en grupos, siempre fuera de donde se pelea
  const pie=[],ma=[];for(const[x,z,n,a]of[[-5.4,-4.2,7,1.1],[-7.7,-3.4,6,1],[-10,-3,6,1.2],[6,-5,7,1.1],[8.6,-3.9,7,1.2],[10.9,-3.3,5,1],[-3.6,-6.4,5,.9],[2.2,-6.6,6,1],[4.6,-5.5,5,.9],[-1.2,-6.5,4,.8],[-6.5,-7,6,1.3],[8,-7.6,7,1.5],[-11.6,-7.6,5,1.4],[.7,-5.2,3,.6],[-3.7,-3.3,3,.5],[3.3,-3.2,3,.6]])
    for(let i=0;i<(LIGERO?Math.ceil(n*.5):n);i++){const q=rnd()*6.3,d=Math.sqrt(rnd())*a;pie.push([x+Math.cos(q)*d,Math.min(-3.35,z+Math.sin(q)*d*.7),rr(.75,1.5),rnd()*6.3,rr(.5,1)])}
  for(const[x,z]of[[-6.6,-5.4],[5.2,-6.8],[-4.6,-7.6],[9.6,-6.6],[-9,-6.4],[3.4,-7.4],[7.5,-5.4],[-12,-4.4],[12.4,-5]])ma.push([x,z,rr(.8,1.25),rnd()*6.3,rr(.55,.9)]);
  const vH=hojas('u_helecho',tiempo,0x86a84c,1,rafa),vM=hojas('u_mata',tiempo,0x5c6438,.6,rafa),K=LIGERO?['a','d']:['b','c','a','d'],nk=K.length;
  K.forEach((k,j)=>siembra(s,pieza3d(M['helecho_'+k]),vH,pie.filter((_,i)=>i%nk===j).map(q=>[q[0],q[1],q[2]*(k==='a'||k==='d'?1.35:1),q[3],q[4]])));
  siembra(s,pieza3d(M.mata_a),vM,ma.filter((_,i)=>i%2));siembra(s,pieza3d(M.mata_c),vM,ma.filter((_,i)=>!(i%2)));
  // pasto: crece a manchas. Corto donde se pelea, más alto cuanto más lejos de ahí
  { const vP=hojas('u_pasto',tiempo,new THREE.Color(1.25,1.55,.62),7,rafa),L={},pon=(n,z0,z1,ks,e0,e1,umb)=>{n*=LIGERO?.3:1;for(let v=0,i=0;i<n&&v<n*12;v++){const x=rr(-11.5,11.5),z=rr(z0,z1),d=ruido3(x*.75+3,9,z*1.1)*.7+ruido3(x*2.3,2,z*2.6)*.3;if(d<umb)continue;const c=ks[i++%ks.length];(L[c]=L[c]||[]).push([x,z,rr(e0,e1)*(.65+.9*(d-umb)),rnd()*6.3,rr(.55,1.05),loma(x,z)-.018])}},T=LIGERO?'abdf':'abdcabdef';
    pon(950,-3.6,-.75,T,1.2,2.1,.4);pon(700,-7.5,-3.4,'abdab',1.8,3,.38);pon(700,-.75,.75,'fdbf',.5,.9,.46);pon(850,.75,3,T,.9,1.5,.4);for(const c in L)siembra(s,pieza3d(M['pasto_'+c]),vP,L[c]) }
  // acederas y ortigas, en corros
  { const vA=hojas('u_acedera',tiempo,new THREE.Color(.7,.95,.42),6,rafa),vO=hojas('u_ortiga',tiempo,new THREE.Color(.6,.85,.36),5,rafa),A=[[],[],[]],O=[[],[]];
    for(let i=0;i<(LIGERO?9:26);i++){const x=rr(-10,10),z=i%3?rr(-3,-.8):rr(.8,2);for(let j=0;j<8;j++){const X=x+rr(-.32,.32),Z=z+rr(-.2,.2);A[j%3].push([X,Z,rr(1.8,3.2),rnd()*6.3,rr(.6,1.05),loma(X,Z)-.012])}}
    for(const[x,z]of[[-6.2,-2.9],[-3.1,-2.75],[2.2,-3.3],[6,-2.9],[9.3,-2.6],[-8.8,-2.7],[-1,-4.2],[4.1,-3.9]])for(let j=0;j<(LIGERO?4:9);j++){const X=x+rr(-.5,.5),Z=z+rr(-.3,.3);O[j%2].push([X,Z,rr(1.7,2.9),rnd()*6.3,rr(.6,1),loma(X,Z)-.02])}
    ['a','b','e'].forEach((c,i)=>siembra(s,pieza3d(M['acedera_'+c]),vA,A[i]));['a','b'].forEach((c,i)=>siembra(s,pieza3d(M['ortiga_'+c]),vO,O[i])) }
  hongos(s,[[-5.5,-5.4,.62],[6.4,-6.3,.7],[-9.3,-4.2,.78],[10.2,-5.7,.66]]);
  // hojas caídas que ya no se mueven
  { const n=LIGERO?350:1300,g=new THREE.PlaneGeometry(1,2,2,3),P=g.attributes.position,m=new THREE.InstancedMesh(g,new THREE.MeshPhysicalMaterial({side:THREE.DoubleSide,roughness:1,specularIntensity:0}),n),d=new THREE.Object3D(),c=new THREE.Color();
    for(let i=0;i<P.count;i++){const y=P.getY(i),x=P.getX(i)*(Math.sqrt(Math.max(0,1-y*y))*.9+.02);P.setXYZ(i,x,y,Math.abs(x)*.5+y*y*.25)}g.rotateX(-Math.PI/2);g.computeVertexNormals();
    for(let i=0;i<n;i++){const x=rr(-11,11),z=i%3?rr(-4,2.4):rr(-1.2,1.2);d.position.set(x,loma(x,z)+.006,z);d.rotation.set(rr(-.25,.25),rnd()*6.3,rr(-.25,.25));d.scale.setScalar(rr(.02,.042));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,c.set([0x4a3014,0x5c3c18,0x3a2a16,0x6a4c1c,0x4c4a1e][i%5]).multiplyScalar(rr(.6,1.1)))}
    m.frustumCulled=false;m.receiveShadow=true;s.add(m) }
  // ramas que cierran el techo, a contraluz
  { const g=new THREE.PlaneGeometry(1,1,1,4).translate(0,.5,0),B=[];for(let i=0;i<(LIGERO?40:84);i++){const x=-9.5+19*(i+rnd())/(LIGERO?40:84),l=1-Math.exp(-Math.pow((x-1)/3.4,2));B.push([x,rr(4.35,4.8)-l*.45+(1-l)*.35,rr(-5.6,-2.6),rr(.8,1.5),Math.PI+rr(-1.1,1.1),i%3])}
    for(let i=0;i<(LIGERO?10:26);i++){const l=i%2?1:-1;B.push([l*rr(2.9,7.5),rr(3.35,3.7),rr(.9,1.9),rr(.8,1.35),Math.PI+l*rr(-.2,.9),i%3])} // y otras delante, cerca de la cámara
    for(const j of[0,1,2]){const L=B.filter(b=>b[5]===j),m=new THREE.InstancedMesh(g,balancea(new THREE.MeshBasicMaterial({map:TX['u_rama_'+'abc'[j]],color:0x182018,transparent:true,depthWrite:false,alphaTest:.02,side:THREE.DoubleSide}),tiempo,rafa,.07,'uv.y','instanceMatrix[3].x*2.'),L.length),d=new THREE.Object3D();m.frustumCulled=false;m.renderOrder=2;s.add(m);
      L.forEach(([x,y,z,e,a],i)=>{d.position.set(x,y,z);d.rotation.set(rr(-.4,.4),rr(-.5,.5),a);d.scale.set(e*.9,e,1);d.updateMatrix();m.setMatrixAt(i,d.matrix)})} }
  // hilos de luz: uno cae sobre el lobo
  const c=[1,.9,.55];rayo([2.4,10,-10.5],[-1.2,.6,-8.2],.7,1.9,c,.3);rayo([3.6,10,-11.5],[.9,0,-9.4],.35,.9,c,.2);rayo([-3,10,-12],[-6.6,0,-9.6],.5,1.3,c,.16);rayo([8.6,10,-12],[5.4,0,-9.8],.4,1.2,c,.15);rayo([4.4,8,-5],[1.6,0,-3.2],.2,.7,c,.08);rayo([-1.4,8,-5.4],[-4.3,0,-3.6],.25,.8,c,.1);rayo([7.6,9,-7],[3.4,0,-4.8],.4,1.3,c,.12);rayo([1.2,9,-7.4],[-3,0,-5.6],.3,1,c,.11);
  t.luz(.6,4.6,-6.9,[.85,.95,.62],26,6);t.luz(-6,4.5,-8.2,[.7,.85,.6],10,6);t.luz(5.6,4.5,-8.6,[.7,.85,.6],10,6);
  bruma(s,tiempo,-9.4,1.1,42,3.6,[.155,.195,.155],.55,-.13);bruma(s,tiempo,-6.9,.75,36,2.5,[.135,.17,.135],.66,.17);bruma(s,tiempo,-3.5,.4,30,1.5,[.115,.145,.115],.6,-.24);bruma(s,tiempo,-1.5,.18,26,.8,[.1,.125,.1],.38,.07);
  // primer plano: helechos oscuros que asoman por el borde de abajo, y jirones de niebla por delante de los pies
  let cerca;{ const L=[];for(const[x,n]of[[-7.4,5],[-5.2,4],[-3.1,3],[3.3,3],[5.1,4],[7.3,5]])for(let i=0;i<(LIGERO?Math.ceil(n/2):n);i++)L.push([x+rr(-.8,.8),rr(-.3,.3),rr(.75,1.05),rnd()*6.3,rr(.5,.8),-.06]);cerca=siembra(s,pieza3d(M['helecho_'+K[0]]),hojas('u_helecho',tiempo,0x2c3a1a,1.3,rafa),L) }
  bruma(s,tiempo,.95,.76,24,1.5,[.13,.16,.125],.2,.3);
  // hojas que caen dando vueltas y salen corriendo con cada ráfaga
  const NH=LIGERO?36:110,H=[];for(let i=0;i<NH;i++)H.push({x:rnd()*20,y:rnd()*5.2,z:i%5?rr(-6.5,-.6):rr(.5,2),v:rr(.35,.75),f:rnd()*6.3,e:rr(.045,.085),g:rr(1.2,3)});
  const hf=new THREE.Shape();hf.moveTo(0,-1);hf.quadraticCurveTo(.75,-.1,0,1);hf.quadraticCurveTo(-.75,-.1,0,-1);const hg=new THREE.ShapeGeometry(hf,5);{const P=hg.attributes.position;for(let i=0;i<P.count;i++)P.setZ(i,Math.abs(P.getX(i))*.7);hg.computeVertexNormals()}
  const hm=new THREE.InstancedMesh(hg,new THREE.MeshStandardMaterial({color:0xffffff,side:THREE.DoubleSide,roughness:1}),NH),hd=new THREE.Object3D(),hc=new THREE.Color();H.forEach((h,i)=>hm.setColorAt(i,hc.set([0x9a6a22,0x7a4a1c,0x8a8a34,0xb08a34][i%4])));hm.frustumCulled=false;s.add(hm);
  // ojos entre los árboles: miran un rato, parpadean y se van a otro sitio. Solo en lo oscuro
  const OJ=[[-6.7,-6.6],[-3,-9.4],[3.2,-9.6],[7.9,-7.4],[-10.4,-6.6],[10.9,-7],[-5,-10.2],[5.6,-10]],ojos=[0,1,2].map(()=>{const g=new THREE.Group();for(const l of[-1,1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(.17,.12),new THREE.MeshBasicMaterial({map:T.glow,color:new THREE.Color(3,1.9,.5),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));q.position.x=l*.075;q.rotation.z=l*.3;q.renderOrder=3;g.add(q)}s.add(g);return g});
  const vuela=bandada(s,[],[[1,5.2,-11.5,6.5,2.4,.42,0],[.4,4.5,-12.5,5.5,2,.45,.5],[2,5.6,-14.5,7,2,-.36,2.6]].slice(0,LIGERO?1:3).map(([x,y,z,rx,rz,v,f])=>({x,y,z,rx,rz,v,f,s:1.45})),[]);
  let ka=null,viento=0,susto=0;const contra=s.children.filter(o=>o.isDirectionalLight)[1],c0=contra.userData.i;
  const anima=k=>{
    const dt=ka===null?0:Math.min(.1,Math.max(0,k-ka));ka=k;
    susto=Math.max(susto*Math.exp(-dt*1.6),typeof esc==='object'&&esc?Math.min(1,(esc.ab||0)*170):0); // un golpe fuerte también levanta aire
    const ra=Math.min(1.3,Math.pow(Math.max(0,Math.sin(k*.37+.6*Math.sin(k*.11))),5)+susto*.7);rafa.value+=(ra-rafa.value)*Math.min(1,dt*3);viento+=dt*(.18+3.1*rafa.value);
    for(const[u,op,x]of rayos)u.value=op*(.35+1.9*claro(k,x));contra.userData.i=c0*(.7+.75*claro(k,0));
    H.forEach((h,i)=>{const c=(h.y+k*h.v)%5.2;hd.position.set((h.x+viento*(.7+h.v*.6))%20-10+Math.sin(k*h.g+h.f)*.28,5.1-c+Math.sin(k*h.g*2+h.f)*.05+rafa.value*.25*Math.sin(k*2+h.f),h.z+Math.cos(k*h.g*.8+h.f)*.2);hd.rotation.set(Math.sin(k*h.g+h.f)*1.1+k*.4,h.f+k*h.g*.5,Math.cos(k*h.g+h.f)*.9);hd.scale.setScalar(h.e);hd.updateMatrix();hm.setMatrixAt(i,hd.matrix)});hm.instanceMatrix.needsUpdate=true;
    ojos.forEach((g,i)=>{const L=9+i*2.3,n=Math.floor(k/L+i*.37),v=(k/L+i*.37-n)*L,[x,z]=OJ[(n*3+i*5)%OJ.length],b=v%3.1;g.position.set(x+Math.sin(k*.3+i)*.08,loma(x,z)+.78+i*.07,z);const a=suav(1,2,v)*(1-suav(L-2.4,L-1.6,v))*(1-.75*claro(k,x));g.scale.y=Math.max(.02,Math.min(1,Math.abs(b-1.5)*14));g.children.forEach(q=>q.material.opacity=a)});
    if(typeof esc==='object'&&esc&&esc.cam)cerca.position.z=Math.max(1.3,esc.cam.position.z-3.75);vuela(k)}; // siempre justo en el borde del cuadro
  arboledaUmbria(s,t,tiempo,rafa);
  return{fuegos:[],telas:[],llamas:[],piso:suelo,anima,sombras:!LIGERO,prof:(x,y,z)=>(z<-3.4?1-.3*suav(-3.4,-9,z):1)*(1-.45*suav(6,11,Math.abs(x)))}
}

LUGARES.umbria={hojas:{n:46,col:[[.34,.42,.13],[.46,.4,.12],[.5,.27,.08],[.22,.32,.12]],viento:.42,cae:.3},arma:(...a)=>umbria(...a),seed:58,fog:0x39473c,lejos:30,env:[0xb9c8a2,0xa8b8a8,0x9fb090],luz:[0xd8e4dc,0xffe6a4,0x9cc4bc,0xb6cc9c],pi:3.2,fz:[1.35,5,1.7],pos:[,[3.4,7.4,-8]],contra:1,mota:[230,.03,[.95,1.05,.6],1,.28,.5]};
