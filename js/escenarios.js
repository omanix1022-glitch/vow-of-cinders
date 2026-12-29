// Lugares de pelea: Catedral de Ceniza y Bosque de la Luna Muerta. El Archivo y la Plaza están en js/escenarios2.js; el Desierto, en js/escenarios3.js.
// Las texturas salen de js/texturas.js. La luz de velas, braseros y vitrales se calcula una vez al cargar y queda guardada en los vértices.

const TX={};for(const n in TEXTURAS){const t=TX[n]=textura(TEXTURAS[n],!/_[nr]$/.test(n));t.flipY=true}
// Pasado el borde, el cielo repite en vaivén su última quinta parte (así no sale otra luna)
const anchoCielo=(w,h)=>{const g=new THREE.PlaneGeometry(w*3,h,30),u=g.attributes.uv,z=d=>.2-Math.abs(d%.4-.2);for(let i=0;i<u.count;i++){const x=Math.round(u.getX(i)*30)/10-1;u.setX(i,x<0?z(-x):x>1?1-z(x-1):x)}return g};
const suav=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const azar3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
function ruido3(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z),m=(a,b,t)=>a+(b-a)*t,h=(i,j,k)=>azar3(X+i,Y+j,Z+k);
  return m(m(m(h(0,0,0),h(1,0,0),u),m(h(0,1,0),h(1,1,0),u),v),m(m(h(0,0,1),h(1,0,1),u),m(h(0,1,1),h(1,1,1),u),v),w)}

/* ---------- materiales ---------- */
// rep: repeticiones por metro. nativo: usa las coordenadas propias de la pieza. nieve: cuánta se junta en las caras de arriba. capa: su color
function materia(nom,{rep=.4,tinte=0xffffff,rug=1,met=0,nk=1,nativo=false,nieve=0,capa=[.38,.47,.54],lado=THREE.FrontSide,brillo=1,extra,fl}={}){ // brillo: cuánto devuelve la luz fija; extra: lo que le pone encima js/superficies.js
  const m=new THREE.MeshStandardMaterial({color:tinte,map:TX[nom],normalMap:TX[nom+'_n'],roughnessMap:TX[nom+'_r']||null,roughness:rug,metalness:met,vertexColors:true,side:lado});m.normalScale.set(nk,nk);m.userData={rep,nativo};
  const liso=!LIGERO&&extra&&!extra.mate&&extra.cu.startsWith(SUELO_C); // los suelos devuelven a los peleadores, salvo la tierra y el pasto (mate)
  m.onBeforeCompile=s=>{s.uniforms.uFl=fl;s.uniforms.uBr={value:brillo};if(extra)Object.assign(s.uniforms,extra.un);if(liso)Object.assign(s.uniforms,{tEsp:ESPEJO.t,uEsp:ESPEJO.m,uEk:ESPEJO.k});s.uniforms.uNv={value:nieve};s.uniforms.uCp={value:V(...capa)};
    s.vertexShader='attribute vec3 aLuz,aDir;varying vec3 vLuz,vDir,vMun;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLuz=aLuz;vDir=aDir;vMun=position;');
    s.fragmentShader='uniform float uFl,uNv,uBr;uniform vec3 uCp;varying vec3 vLuz,vDir,vMun;\n'+(liso?ESPEJO_G:'')+(extra?extra.cab+'\n':'')+s.fragmentShader
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        ${extra?`{vec3 wn=inverseTransformDirection(normal,viewMatrix);${extra.cu}${liso?ESPEJO_C:''}}`:''}
        if(uNv>0.){vec3 wn=inverseTransformDirection(normal,viewMatrix);float gr=texture2D(map,vMun.xz*.31+vMun.y*.17).g,sn=smoothstep(1.02-uNv*.55,1.12-uNv*.42,wn.y+(gr-.35)*.45)*smoothstep(.02,.3,wn.y);
          diffuseColor.rgb=mix(diffuseColor.rgb,uCp*(.75+gr*.6)*vColor,sn);roughnessFactor=mix(roughnessFactor,.75,sn);}`)
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        {vec3 dl=normalize((viewMatrix*vec4(vDir+vec3(0.,1e-4,0.),0.)).xyz);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vLuz*uFl*(.3+.95*max(0.,dot(normal,dl)));
        reflectedLight.indirectSpecular+=vLuz*uFl*uBr*.16*pow(max(0.,dot(normal,normalize(dl+geometryViewDir))),mix(60.,6.,roughnessFactor))*(1.-roughnessFactor);}`).replace('#include <opaque_fragment>',liso?ESPEJO_F:'#include <opaque_fragment>')};
  m.customProgramCacheKey=()=>'escenario'+(extra?extra.k:'');return m;
}

// Tela a contraluz: lo que llega por detrás la atraviesa teñido de su color, menos donde la trama o el doblez la hacen gruesa
function contraluz(m,k=1){
  m.onBeforeCompile=s=>{s.uniforms.uTe={value:k};s.uniforms.tTr={value:T.cloth};
    // El recorte de los rotos va al final: el relieve compara píxeles vecinos y en Android, si ya están descartados, da un color inválido que ennegrece a los peleadores
    s.fragmentShader='uniform float uTe;uniform sampler2D tTr;\n'+s.fragmentShader.replace('#include <alphatest_fragment>','').replace('#include <opaque_fragment>','#include <alphatest_fragment>\n#include <opaque_fragment>').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS>0
      {float fino=uTe*(.45+1.1*texture2D(tTr,vMapUv*2.5).g)*(.3+.7*abs(dot(normal,geometryViewDir)));vec3 paso=pow(diffuseColor.rgb,vec3(.8));
        for(int i=0;i<NUM_DIR_LIGHTS;i++){vec3 l=directionalLights[i].direction;float d=max(0.,dot(-normal,l)),f=pow(max(0.,dot(-geometryViewDir,l)),6.);reflectedLight.directDiffuse+=paso*directionalLights[i].color*(d*.32+f*.3)*fino;}}
      #endif`)};
  m.customProgramCacheKey=()=>'contraluz';return m;
}

/* ---------- taller: junta piezas, reparte la textura y calcula la luz fija ---------- */
class Taller{
  constructor(){this.l=new Map();this.pisadas=[];this.luces=[];this.base=null}
  en(x,y,z,o,fn){const b=this.base,m=new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0)),V(1,1,1).multiplyScalar(o.s||1));this.base=b?b.clone().multiply(m):m;fn();this.base=b}
  punto(x,y,z){const p=V(x,y,z);return this.base?p.applyMatrix4(this.base):p}
  pon(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0,o={}){
    const e=o.s||1,m=new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),Array.isArray(e)?V(...e):V(e,e,e));if(this.base)m.premultiply(this.base);
    if(!this.l.has(mat))this.l.set(mat,[]);this.l.get(mat).push({geo,m,o})}
  huella(x,z,r,k=.6){const p=this.punto(x,0,z);this.pisadas.push([p.x,p.z,r,k])} // sombra suave donde algo toca el piso
  luz(x,y,z,c,i,r){const p=this.punto(x,y,z);this.luces.push([p.x,p.y,p.z,c[0]*i,c[1]*i,c[2]*i,r*r])}
  ilumina(P,N,L,D,n){
    for(let i=0;i<n;i++){const j=i*3,x=P[j],y=P[j+1],z=P[j+2],a=N[j],b=N[j+1],c=N[j+2];let r=0,g=0,h=0,dx=0,dy=0,dz=0;
      for(const q of this.luces){const X=q[0]-x,Y=q[1]-y,Z=q[2]-z,d2=X*X+Y*Y+Z*Z;if(d2>q[6])continue;const d=Math.sqrt(d2)+1e-4,l=(a*X+b*Y+c*Z)/d*.75+.25;if(l<=0)continue;const v=1-d2/q[6],k=l*v*v/(.35+d2);
        r+=q[3]*k;g+=q[4]*k;h+=q[5]*k;const w=(q[3]+q[4]+q[5])*k/d;dx+=X*w;dy+=Y*w;dz+=Z*w}
      L[j]=r;L[j+1]=g;L[j+2]=h;D[j]=dx;D[j+1]=dy;D[j+2]=dz}
  }
  fin(escena,prof,suelo){
    const salida=[],q=V(0,0,0),nm=new THREE.Matrix3();
    for(const[mat,lista]of this.l){
      const P=[],N=[],U=[],C=[],I=[],{rep,nativo}=mat.userData;
      const vert=(x,y,z,a,b,c,u,v,t)=>{P.push(x,y,z);N.push(a,b,c);U.push(u,v);const k=t*prof(x,y,z);C.push(k,k,k)};
      for(const{geo,m,o}of lista){
        const p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv,ix=geo.index,t=o.tono||1,max=(o.max||.8)**2,ds=o.suelta?[rnd(),rnd()]:[0,0];nm.getNormalMatrix(m);
        const W=new Float32Array(p.count*3),M=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i).applyMatrix4(m).toArray(W,i*3);q.fromBufferAttribute(n,i).applyMatrix3(nm).normalize().toArray(M,i*3)}
        if(o.propio){const b=P.length/3,A=geo.attributes.sombra,[ku,kv]=o.uv||[rep,rep],rev=m.determinant()<0?2:0;for(let i=0;i<p.count;i++)vert(W[i*3],W[i*3+1],W[i*3+2],M[i*3],M[i*3+1],M[i*3+2],uv.getX(i)*ku+ds[0],uv.getY(i)*kv+ds[1],t*A.getX(i));for(let i=0;i<ix.count;i++)I.push(b+ix.getX(rev?i-i%3+2-i%3:i));continue} // modelo de Blender: trae su dibujo en metros y su sombra
        if(nativo){const b=P.length/3,[ku,kv]=o.uv||[1,1];for(let i=0;i<p.count;i++)vert(W[i*3],W[i*3+1],W[i*3+2],M[i*3],M[i*3+1],M[i*3+2],uv.getY(i)*ku+ds[0],uv.getX(i)*kv+ds[1],t);const c=ix?ix.count:p.count;for(let i=0;i<c;i++)I.push(b+(ix?ix.getX(i):i));continue}
        const lee=k=>[W[k*3],W[k*3+1],W[k*3+2],M[k*3],M[k*3+1],M[k*3+2]],medio=(a,b)=>a.map((v,i)=>(v+b[i])/2),d2=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2,c=ix?ix.count:p.count;
        const tri=(a,b,c,eje)=>{
          const x=d2(a,b),y=d2(b,c),z=d2(c,a),g=Math.max(x,y,z);
          if(g>max){if(g===x){const w=medio(a,b);tri(a,w,c,eje);tri(w,b,c,eje)}else if(g===y){const w=medio(b,c);tri(a,b,w,eje);tri(a,w,c,eje)}else{const w=medio(c,a);tri(a,b,w,eje);tri(w,b,c,eje)}return}
          for(const v of[a,b,c]){I.push(P.length/3);vert(...v,(eje===0?v[2]:v[0])*rep+ds[0],(eje===1?-v[2]:v[1])*rep+ds[1],t)}};
        for(let i=0;i<c;i+=3){const a=lee(ix?ix.getX(i):i),b=lee(ix?ix.getX(i+1):i+1),e=lee(ix?ix.getX(i+2):i+2);
          const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=e[0]-a[0],vy=e[1]-a[1],vz=e[2]-a[2],nx=Math.abs(uy*vz-uz*vy),ny=Math.abs(uz*vx-ux*vz),nz=Math.abs(ux*vy-uy*vx);if(nx+ny+nz<1e-9)continue;
          tri(a,b,e,ny>=nx&&ny>=nz?1:nx>nz?0:2)}
      }
      const n=P.length/3,L=new Float32Array(n*3),D=new Float32Array(n*3);this.ilumina(P,N,L,D,n);
      if(mat===suelo)for(let i=0;i<n;i++){let k=1;const x=P[i*3],z=P[i*3+2];for(const h of this.pisadas){const d=Math.hypot(x-h[0],z-h[1]);if(d<h[2]*2)k*=1-h[3]*(1-suav(h[2]*.6,h[2]*2,d))}C[i*3]*=k;C[i*3+1]*=k;C[i*3+2]*=k;L[i*3]*=k;L[i*3+1]*=k;L[i*3+2]*=k}
      const g=new THREE.BufferGeometry(),at=(k,a,s)=>g.setAttribute(k,new THREE.BufferAttribute(a instanceof Float32Array?a:new Float32Array(a),s));at('position',P,3);at('normal',N,3);at('uv',U,2);at('color',C,3);at('aLuz',L,3);at('aDir',D,3);g.setIndex(new THREE.BufferAttribute(new Uint32Array(I),1));
      const e=new THREE.Mesh(g,mat);e.receiveShadow=mat===suelo;escena.add(e);salida.push(e)}
    return salida;
  }
}

/* ---------- piezas ---------- */
function suaviza(g){ // promedia normales de vértices que comparten posición
  g.computeVertexNormals();const P=g.attributes.position,N=g.attributes.normal,m=new Map();for(let i=0;i<P.count;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*1e4)).join();if(!m.has(k))m.set(k,[0,0,0,[]]);const e=m.get(k);e[0]+=N.getX(i);e[1]+=N.getY(i);e[2]+=N.getZ(i);e[3].push(i)}
  for(const e of m.values()){const l=Math.hypot(e[0],e[1],e[2])||1;for(const i of e[3])N.setXYZ(i,e[0]/l,e[1]/l,e[2]/l)}return g}
function piedra(det=4,caras=9){ // bloque tallado a golpes: esfera recortada por planos y con ruido
  const g=new THREE.IcosahedronGeometry(1,det),P=g.attributes.position,p=V(0,0,0),pl=[],s=rnd()*50;for(let i=0;i<caras;i++)pl.push([V(rr(-1,1),rr(-1,1),rr(-1,1)).normalize(),rr(.5,.8)]);
  for(let i=0;i<P.count;i++){p.fromBufferAttribute(P,i);for(const[n,d]of pl){const e=p.dot(n)-d;if(e>0)p.addScaledVector(n,-e*.94)}p.multiplyScalar(.9+.24*ruido3(p.x*2.3+s,p.y*2.3,p.z*2.3)+.07*ruido3(p.x*7+s,p.y*7,p.z*7));P.setXYZ(i,p.x,p.y,p.z)}
  return suaviza(g)}
function ojiva(cx,a,yb,ys,k=1.6,n=9){ // contorno de arco apuntado, de abajo a la izquierda a abajo a la derecha
  const r=a*k,f=Math.acos((r-a)/r),l=[];for(let i=0;i<=n;i++){const t=f*i/n;l.push([cx-a+r-r*Math.cos(t),ys+r*Math.sin(t)])}
  const d=l.slice(0,-1).reverse().map(([x,y])=>[2*cx-x,y]);if(yb<ys){l.unshift([cx-a,yb]);d.push([cx+a,yb])}return l.concat(d)}
const extruye=(pts,prof,huecos=[],bisel=0)=>{const v=l=>l.map(p=>new THREE.Vector2(p[0],p[1])),s=new THREE.Shape(v(pts));for(const h of huecos)s.holes.push(new THREE.Path(v(h)));return new THREE.ExtrudeGeometry(s,{depth:prof,bevelEnabled:bisel>0,bevelSize:bisel,bevelThickness:bisel,bevelSegments:1,steps:1})};
const moldura=(t,mat,pts,z,r,seg=34)=>t.pon(taper(pts.map(p=>V(p[0],p[1],z)),r,r,{seg,rad:6}),mat);
function pilar(t,mat,x,z,h,s=1,roto=0){
  t.en(x,0,z,{},()=>{const H=roto||h,cap=!roto;t.huella(0,0,.95*s,.6);
    t.pon(loft([[0,.8*s,.8*s],[.2,.8*s,.8*s],[.24,.7*s,.7*s],[.42,.72*s,.72*s],[.5,.58*s,.58*s],[.62,.6*s,.6*s],[.68,.46*s,.46*s]],'y',{seg:16,rows:18}),mat);
    const punta=(p,a,v)=>{if(roto&&v>.93)p.y+=(ruido3(p.x*6+x,2,p.z*6)-.5)*.9};
    t.pon(loft([[.5,.4*s,.4*s],[H,.4*s,.4*s]],'y',{seg:14,rows:9,deform:punta}),mat);
    for(let i=0;i<8;i++){const a=i*Math.PI/4+.39,q=roto?H*rr(.55,1.02):H;t.pon(loft([[.5,.105*s,.105*s],[q,.105*s,.105*s]],'y',{seg:7,rows:8}),mat,Math.cos(a)*.42*s,0,Math.sin(a)*.42*s)}
    if(cap){t.pon(loft([[h-.62,.46*s,.46*s],[h-.55,.58*s,.58*s],[h-.5,.47*s,.47*s],[h-.3,.56*s,.56*s],[h-.1,.8*s,.8*s]],'y',{seg:32,rows:14,deform:(p,a,v)=>{const k=1+.11*Math.sin(a*8)*suav(.35,.8,v);p.x*=k;p.z*=k}}),mat);t.pon(new THREE.BoxGeometry(1.5*s,.18,1.5*s),mat,0,h,0,0,0,0)}
    else t.pon(new THREE.CircleGeometry(.4*s,14),mat,0,H-.12,0,-Math.PI/2)})
}
function vano(t,mat,x0,x1,z,ys,k=1.6,alto=8.5,g=.8){ // arco apuntado entre dos pilares
  const cx=(x0+x1)/2,a=(x1-x0)/2-.42,l=ojiva(cx,a,ys,ys,k);t.pon(extruye([[x0,ys],...l,[x1,ys],[x1,alto],[x0,alto]],g),mat,0,0,z-g/2);
  for(const[r,d]of[[.1,.02],[.075,.2]]){const f=l.map(([x,y])=>[cx+(x-cx)*(1+d/a),ys+(y-ys)*(1+d/a)]);moldura(t,mat,f,z+g/2+.02,r)}}
const vela=(t,cera,llamas,x,y,z,h,r=.03)=>{t.pon(loft([[0,r*1.25,r*1.25],[h*.15,r,r],[h*.96,r*.95,r*.95],[h,r*.6,r*.6]],'y',{seg:6,rows:4,deform:(p,a,v)=>{p.x+=v*v*.012*Math.sin(x*90)}}),cera,x,y,z);llamas.push(t.punto(x,y+h+.035,z))};
function velas(t,cera,llamas,x,y,z,n,r,i=1){for(let k=0;k<n;k++){const a=k*2.4,q=r*Math.sqrt((k+.3)/n);vela(t,cera,llamas,x+Math.cos(a)*q,y,z+Math.sin(a)*q*.7,rr(.07,.3),rr(.02,.034))}t.luz(x,y+.4,z+.1,[1,.47,.16],2.2*i,3.6)}
// Pieza de js/modelos3d/mapas.js con su propio dibujo
const talla=(t,mat,nom,x=0,y=0,z=0,ry=0,s=1,o={})=>t.pon(pieza3d(MAPAS3D[nom]||MAPAS3D.tumbas[nom]),mat,x,y,z,o.rx||0,ry,o.rz||0,{s,propio:1,tono:o.tono||1,uv:o.uv||[1,1]});
function espadaClavada(t,mat,puno,x,y,z,ry,rx,rz,s){t.en(x,y,z,{ry,rx,rz,s},()=>{for(const[k,m]of[['metal',mat],['puno',puno]])t.pon(pieza3d(MAPAS3D.espada[k]),m,0,-.16,0,0,0,0,{propio:1,uv:[1.6,1.6]})})}

/* ---------- aire: haces de luz y bruma ---------- */
const RUIDO_G='float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}';
const aire=(frag,u)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'varying vec2 u;varying vec3 w;uniform float t,op;uniform vec3 col;'+RUIDO_G+frag,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
function haz(s,tiempo,a,b,w0,w1,col,op){ // de la ventana (a) al piso (b)
  const g=new THREE.PlaneGeometry(1,1,1,8),P=g.attributes.position;for(let i=0;i<P.count;i++){const v=.5-P.getY(i),x=P.getX(i);P.setXYZ(i,a[0]+(b[0]-a[0])*v+x*(w0+(w1-w0)*v),a[1]+(b[1]-a[1])*v,a[2]+(b[2]-a[2])*v)}
  const m=new THREE.Mesh(g,aire('void main(){float x=abs(u.x-.5)*2.,b=(1.-smoothstep(.35,1.,x))*smoothstep(0.,.3,u.y)*smoothstep(1.,.9,u.y);b*=.35+.8*n(vec2(u.x*9.+t*.05,3.))*(.6+.6*n(vec2(u.x*26.-t*.08,u.y*1.5)));gl_FragColor=vec4(col*b*op,1.);}',{t:tiempo,op:{value:op},col:{value:new THREE.Vector3(...col)}}));m.renderOrder=2;m.frustumCulled=false;s.add(m)}
function bruma(s,tiempo,z,y,w,alto,col,op,v){
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,alto),aire(`void main(){vec2 p=vec2(w.x*.28+t*${v.toFixed(3)},w.y*.75)+w.z*3.1;float f=n(p)*.55+n(p*2.3+t*.05)*.3+n(p*5.1)*.15;float b=smoothstep(.28,.85,f)*smoothstep(0.,.35,u.y)*smoothstep(1.,.35,u.y)*smoothstep(0.,.08,u.x)*smoothstep(1.,.92,u.x);gl_FragColor=vec4(col,b*op);}`,{t:tiempo,op:{value:op},col:{value:new THREE.Vector3(...col)}}));
  m.material.blending=THREE.NormalBlending;m.position.set(0,y,z);m.renderOrder=1;s.add(m)}
function llamitas(s,P){ // todas las velas en un solo dibujo
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('p',new THREE.InstancedBufferAttribute(new Float32Array(P.flatMap(v=>v.toArray())),3));g.instanceCount=P.length;
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{t:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute vec3 p;uniform float t;varying vec2 u;void main(){u=position.xy;float s=p.x*7.+p.z*13.;vec4 c=viewMatrix*vec4(p,1.);float e=.9+.14*sin(t*11.+s)+.08*sin(t*23.+s*2.);c.x+=position.x*.075+max(0.,position.y+.4)*.012*sin(t*7.+s);c.y+=position.y*.085*e+.012;gl_Position=projectionMatrix*c;}',
    fragmentShader:'varying vec2 u;void main(){float a=u.y*.5+.5,w=mix(.34,.03,smoothstep(.25,1.,a))*smoothstep(0.,.22,a);float d=1.-smoothstep(w*.35,w+.02,abs(u.x));float g=max(0.,1.-length(u*vec2(1.,.9)));gl_FragColor=vec4(vec3(3.4,1.75,.55)*d*smoothstep(0.,.3,a)+vec3(1.,.38,.09)*g*g*.45,1.);}'}));m.frustumCulled=false;m.renderOrder=3;s.add(m);return m.material.uniforms.t}

/* ---------- Catedral de Ceniza ---------- */
function catedral(s,t,fl,tiempo){
  const muro=materia('muro',{rep:.42,tinte:0xb9ada2,fl}),roca=materia('roca',{rep:.7,tinte:0xaa9e94,fl}),piso=materia('losa',{rep:.27,tinte:0xa89c92,rug:1.05,nk:.8,extra:suCeniza(tiempo),fl}),hierro=metal({tinte:0x8a8078,rug:.55,oxido:.52,polvo:.75},fl),
    cera=materia('roca',{rep:.3,tinte:0xffe2b8,rug:.6,nk:.2,fl}),banco=materia('m_banco',{tinte:0x75665c,rug:.8,fl}),cuero=materia('roca',{rep:1,tinte:0x4a2c20,rug:.8,fl}),reina=materia('m_reina',{tinte:0x9c8c7c,rug:.95,fl}),penitente=materia('m_penitente',{tinte:0x5e544c,rug:.95,fl});
  const llamas=[],fuegos=[],telas=[],X=[2.9,6.4,9.9,13.4];
  { const g=new THREE.PlaneGeometry(36,19.4,1,1).rotateX(-Math.PI/2);t.pon(g,piso,0,0,-5,0,0,0,{max:.24}) }
  // dos hileras de arcos: la del frente tiene un tramo caído
  for(const[z,ys]of[[-6.2,2.75],[-9.7,2.95]])for(const l of[-1,1]){
    X.forEach((x,i)=>{const caido=z>-7&&l>0&&i===2;pilar(t,muro,l*x,z,ys,1,caido?1.55:0)});
    for(let i=0;i<3;i++)if(!(z>-7&&l>0&&i>0))vano(t,muro,Math.min(l*X[i],l*X[i+1]),Math.max(l*X[i],l*X[i+1]),z,ys)}
  for(const z of[-9.7])vano(t,muro,-2.9,2.9,z,2.95,1.12);
  { const l=ojiva(8.15,1.33,2.75,2.75).slice(0,7);t.pon(taper(l.map(p=>V(p[0]-.1,p[1],-6.2)),.34,.2,{seg:12,rad:7}),muro) }
  // muro del fondo con el rosetón y las ventanas
  const RY=4.2,aro=n=>Array.from({length:40},(_,i)=>[Math.cos(-i/40*6.283)*n,RY+Math.sin(-i/40*6.283)*n]),vx=[];for(const l of[-1,1])for(const b of[4.65,8.15,11.65])for(const d of[-.68,.68])vx.push(l*b+d);
  t.pon(extruye([[-18,0],[18,0],[18,9],[-18,9]],.55,[aro(1.72),...vx.map(x=>ojiva(x,.5,1.55,4.3))]),muro,0,0,-13.6);
  for(const[r,g]of[[1.78,.13],[2.02,.07],[2.2,.045]])t.pon(new THREE.TorusGeometry(r,g,6,48),muro,0,RY,-13.03);
  for(const x of vx){moldura(t,muro,ojiva(x,.55,1.55,4.3),-13.02,.06,26);t.pon(new THREE.BoxGeometry(1.3,.14,.4),muro,x,1.5,-12.95)}
  t.pon(new THREE.BoxGeometry(36,.22,.35),muro,0,1.15,-12.95);
  const vid=(n,w,h,x,y,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:TX[n],color:new THREE.Color(k,k*.66,k*.42),fog:false}));m.position.set(x,y,-13.5);s.add(m)};
  vid('roseton',3.56,3.56,0,RY,1.55);for(const x of vx)vid('vitral',1.04,3.7,x,3.36,Math.abs(x)<6?1.05:.8);
  // costados: cierran las naves
  for(const l of[-1,1])t.en(l*14.7,0,-7.4,{ry:-l*Math.PI/2},()=>{t.pon(new THREE.BoxGeometry(14,9,.5),muro,0,4.5,-.25);t.pon(new THREE.BoxGeometry(14,.22,.35),muro,0,1.15,.1);
    for(const x of[-3.6,0,3.6]){moldura(t,muro,ojiva(x,.8,1.55,4),.06,.09,26);t.pon(new THREE.BoxGeometry(1.9,.14,.4),muro,x,1.5,.12);const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,3.9),new THREE.MeshBasicMaterial({map:TX.vitral,color:new THREE.Color(.62,.36,.2),fog:false}));m.position.copy(t.punto(x,3.45,.03));m.rotation.y=-l*Math.PI/2;s.add(m);t.luz(x,3,1.2,[1,.42,.16],4,6)}});
  // altar: la reina de piedra queda a contraluz del rosetón
  [[7,3.4],[5.8,2.8],[4.6,2.2]].forEach(([w,d],i)=>t.pon(new THREE.BoxGeometry(w,.2,d),muro,0,.1+i*.2,-11.4));t.huella(0,-11.2,3.6,.5);
  t.pon(loft([[0,.95,.75],[.1,.95,.75],[.14,.82,.64],[.5,.8,.62],[.55,.92,.72],[.66,.92,.72]],'y',{seg:8,rows:14}),muro,0,.6,-11.6);talla(t,reina,'reina',0,1.25,-11.6,0,1.55);
  for(const l of[-1,1]){t.huella(l*6.4,-4.75,.9,.6);t.pon(new THREE.BoxGeometry(1.75,.24,1.6),muro,l*6.4,.12,-4.75,0,-l*.25);talla(t,penitente,'penitente',l*6.4,.23,-4.75,-Math.PI/2-l*.25,1.1);velas(t,cera,llamas,l*6.4,0,-3.55,9,.55)}
  // velas
  for(let i=0;i<3;i++)for(const l of[-1,1])velas(t,cera,llamas,l*(1.55+i*.62),.6-i*.2,-10.35+i*.3,6,.3,.8);
  for(const[x,z,n]of[[-2.9,-5.25,9],[2.9,-5.25,9],[-9.6,-5.2,8],[4.5,-6.6,6],[-4.4,-7.2,7]])velas(t,cera,llamas,x,0,z,n,.5);
  for(const l of[-1,1])t.en(l*4.65,3.28,-5.1,{ry:.4,rz:l>0?.05:-.02},()=>{t.pon(new THREE.TorusGeometry(.62,.03,5,28),hierro,0,0,0,Math.PI/2);for(let i=0;i<3;i++)t.pon(new THREE.CylinderGeometry(.018,.018,1.24,5),hierro,0,0,0,0,i*Math.PI/3,Math.PI/2);for(let i=0;i<8;i++){const a=i*.785;t.pon(new THREE.CylinderGeometry(.06,.03,.05,7),hierro,Math.cos(a)*.62,.05,Math.sin(a)*.62);vela(t,cera,llamas,Math.cos(a)*.62,.07,Math.sin(a)*.62,rr(.1,.18),.026)}
    for(let i=0;i<34;i++)t.pon(new THREE.TorusGeometry(.036,.011,4,7),hierro,0,.05+i*.062,0,0,i%2*1.57,0,{s:[.75,1.1,1]});for(let i=0;i<4;i++){const a=i*1.57;t.pon(taper([V(Math.cos(a)*.6,0,Math.sin(a)*.6),V(0,.75,0)],.012,.012,{seg:2,rad:4}),hierro)}t.luz(0,-.1,.2,[1,.48,.17],4,4.4)});
  // braseros
  for(const[x,z]of[[-3.7,-3.35],[3.8,-3.4],[-8.2,-3.5],[8.3,-3.2]]){t.en(x,0,z,{ry:x},()=>{t.huella(0,0,.5,.6);for(let i=0;i<3;i++){const a=i*2.094;t.pon(taper([V(Math.cos(a)*.4,0,Math.sin(a)*.4),V(Math.cos(a)*.13,.42,Math.sin(a)*.13),V(Math.cos(a)*.3,.88,Math.sin(a)*.3)],.03,.024,{seg:9,rad:5}),hierro)}
      t.pon(new THREE.TorusGeometry(.17,.018,5,16),hierro,0,.42,0,Math.PI/2);t.pon(loft([[.72,.06,.06],[.76,.2,.2],[.86,.33,.33],[.96,.37,.37]],'y',{seg:18,rows:8}),hierro);t.pon(new THREE.TorusGeometry(.37,.026,6,22),hierro,0,.96,0,Math.PI/2);for(let i=0;i<8;i++){const a=i*.785;t.pon(new THREE.ConeGeometry(.024,.17,5),hierro,Math.cos(a)*.38,1.04,Math.sin(a)*.38)}
      for(let i=0;i<7;i++)t.pon(piedra(1,6),roca,rr(-.2,.2),.93,rr(-.2,.2),0,rnd()*6,0,{s:.09,tono:.25});t.luz(0,1.5,.1,[1,.42,.12],11,7)});fuegos.push([x,1,z,1]);glow(s,0x9a5230,2.6,x,1.4,z-.1,.2)}
  // escombros, columna caída, espadas y bancas
  const R=[0,1,2,3,4,5].map(()=>piedra(3)),cae=(x,z,k,y=.32)=>{t.pon(R[rnd()*6|0],roca,x,k*y,z,rnd()*6,rnd()*6,rnd()*6,{s:[k,k*rr(.6,.95),k*rr(.7,1.1)],suelta:1,tono:rr(.75,1.1)});if(k>.1)t.huella(x,z,k*1.1,.5)};
  for(let i=0;i<26;i++){const a=rnd()*6.3,q=Math.sqrt(rnd())*1.9;cae(8.5+Math.cos(a)*q*1.25,-5.5+Math.sin(a)*q*.75,rr(.14,.52)*(1.25-q*.4),.5)}for(let i=0;i<70;i++){const x=rr(-12,12),z=rr(-8,-1.9);cae(x,z,rr(.02,.13)*(z<-3?1.5:.7))}for(let i=0;i<12;i++)cae(-12+rnd()*2.4,rr(-5.4,-3.6),rr(.12,.4));
  t.en(9.6,.36,-3.75,{ry:.32,rz:Math.PI/2+.02},()=>{t.pon(loft([[-1.5,.38,.38],[1.1,.38,.38]],'y',{seg:16,rows:8,deform:(p,a,v)=>{if(v<.02||v>.98)p.y+=(ruido3(p.x*7,1,p.z*7)-.5)*.35}}),muro);for(let i=0;i<8;i++){const a=i*.785;t.pon(loft([[-1.4,.08,.08],[rr(.6,1.05),.08,.08]],'y',{seg:6,rows:5}),muro,Math.cos(a)*.37,0,Math.sin(a)*.37)}t.pon(new THREE.CircleGeometry(.4,16),roca,0,1.08,0,-Math.PI/2);t.pon(new THREE.CircleGeometry(.4,16),roca,0,-1.48,0,Math.PI/2)});for(let i=-2;i<3;i++)t.huella(9.6+i*.55,-3.6-i*.16,.6,.45);
  for(let i=0;i<17;i++){const l=i%2?1:-1,x=l*rr(1.3,9),z=rr(-5.1,-2.3);if(Math.abs(Math.abs(x)-6.4)<1.1&&z<-3.6)continue;espadaClavada(t,hierro,cuero,x,0,z,rnd()*3,rr(-.2,.2),rr(-.26,.26),rr(1,1.3));t.huella(x,z,.16,.4)}
  for(const[x,z,ry,rz]of[[-4.45,-4.85,.2,0],[4.5,-5,-.25,.04],[-8.7,-4.9,.3,0]])t.en(x,0,z,{ry,rz},()=>{t.huella(0,0,.8,.45);talla(t,banco,'banco')});
  // estandartes
  const em=canvasTex(256,1024,(g,w,h)=>{g.fillStyle='#4a120e';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=2){g.fillStyle=`rgba(0,0,0,${rr(0,.25)})`;g.fillRect(i,0,1,h)}blotch(g,w,h,40,30,110,.4,['20,8,6','110,34,20']);g.strokeStyle=g.fillStyle='#a8783a';g.lineWidth=7;g.strokeRect(16,-20,w-32,h+60);g.lineWidth=2;g.strokeRect(27,-20,w-54,h+60);
    g.translate(w/2,340);g.lineWidth=6;g.beginPath();g.arc(0,0,44,0,7);g.stroke();for(let i=0;i<16;i++){g.rotate(Math.PI/8);g.beginPath();g.moveTo(-6,-54);g.lineTo(0,i%2?-80:-98);g.lineTo(6,-54);g.fill()}g.beginPath();g.moveTo(-7,-30);g.lineTo(7,-30);g.lineTo(5,150);g.lineTo(0,175);g.lineTo(-5,150);g.fill();g.fillRect(-34,-8,68,9);g.setTransform(1,0,0,1,0,0);blotch(g,w,h,160,3,22,.5,['14,7,5','52,16,12'])},true);
  const rojo=contraluz(new THREE.MeshStandardMaterial({map:em,color:0xc8b0a4,roughness:.95,alphaMap:T.torn,alphaTest:.5,side:THREE.DoubleSide,emissive:0x3a1408,emissiveMap:em}),.6);
  for(const[x,z,y]of[[-2.9,-5.28,2.62],[2.9,-5.28,2.62],[-9.9,-5.28,2.62],[-4.65,-9.2,4.4],[4.65,-9.2,4.4]]){const b=mesh(cloth(.4,.36,1.95,.45,.12,8,12,6),rojo,s,x,y,z);b.rotation.y=Math.PI;b.scale.z=-1;b.castShadow=false;telas.push([b,x+z]);t.pon(new THREE.CylinderGeometry(.03,.03,1.05,6),hierro,x,y+.02,z+.08,0,0,Math.PI/2)}
  // luz que entra por los vitrales
  t.luz(0,4.2,-12.4,[1,.46,.17],22,11);for(const x of vx)t.luz(x,3.2,-12.4,[1,.42,.16],3.4,6);t.luz(0,2.6,-8,[1,.52,.24],7,7);
  haz(s,tiempo,[0,5.6,-13],[-.6,0,-5],3.2,6.4,[1,.47,.17],.15);haz(s,tiempo,[0,5.2,-13],[1.8,0,-3.6],2.4,4.4,[1,.42,.14],.1);
  for(const l of[-1,1]){haz(s,tiempo,[l*4.65,4.9,-12.9],[l*3.1,0,-6.8],2,3,[1,.4,.13],.12);haz(s,tiempo,[l*8.15,4.9,-12.9],[l*6.2,0,-7],2,3.2,[1,.4,.13],.1)}
  { const m=new THREE.Mesh(new THREE.PlaneGeometry(4.6,8.5),new THREE.MeshBasicMaterial({map:TX.roseton,color:new THREE.Color(.34,.2,.11),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(0,.012,-5.6);m.renderOrder=1;s.add(m) }
  glow(s,0xa8602c,9,0,RY,-12.8,.16).material.fog=false;bruma(s,tiempo,-11.9,1.7,36,4.6,[.22,.10,.05],.3,.05);bruma(s,tiempo,-7.9,1.1,34,3,[.20,.105,.065],.42,-.06);bruma(s,tiempo,-4.3,.5,30,1.7,[.14,.085,.06],.34,.09);
  return{fuegos,telas,llamas,piso,prof:(x,y,z)=>(z<-4?1-.62*suav(-4,-12,z):1)*(.62+.38*suav(0,1.2,y+(z>-2?2:0)))*(1-.45*suav(6,13,Math.abs(x)))}
}

/* ---------- Bosque de la Luna Muerta ---------- */
const lomas=(x,z)=>{const b=suav(-1.7,-4.6,z);return b?b*(ruido3(x*.42+9,0,z*.5)*.42+ruido3(x*1.3,4,z*1.3)*.11-.1)+suav(-5,-14,z)*(.35+ruido3(x*.16,7,z*.2)*.9):0};
function bosque(s,t,fl,tiempo){
  const suelo=materia('nieve',{rep:.2,tinte:0x71828e,nk:1.1,extra:suNieve(),fl}),corteza=materia('corteza',{nativo:true,tinte:0x7f8a92,nieve:.62,fl}),roca=materia('roca',{rep:.6,tinte:0x62809a,nieve:.95,fl}),muro=materia('muro',{rep:.42,tinte:0x8a949a,nieve:.9,fl}),hierro=metal({tinte:0x66727a,oxido:.44,nieve:.5},fl),cera=materia('roca',{rep:.3,tinte:0xffe2b8,rug:.6,nk:.2,fl});
  const llamas=[];
  { const g=new THREE.PlaneGeometry(38,21.5,190,107).rotateX(-Math.PI/2).translate(0,0,-6.15),P=g.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,lomas(P.getX(i),P.getZ(i)));g.computeVertexNormals();t.pon(g,suelo,0,0,0,0,0,0,{max:9}) }
  const cielo=new THREE.Mesh(anchoCielo(47,23.5),new THREE.MeshBasicMaterial({map:TX.cielo,color:new THREE.Color(1.25,1.25,1.25),fog:false}));cielo.position.set(-3.6,2.35,-26);s.add(cielo);
  // árboles: pocos y retorcidos cerca, muchos y finos al fondo; el claro deja ver la luna y la fortaleza
  const seco=materia('m_arbol',{tinte:0x7f8a92,nieve:.62,fl}),arbol=(nom,x,z,h,ry,e=1)=>{const y=lomas(x,z)-(nom==='arbol2'?.12:.7)*h/7;t.huella(x,z,h*.12,.6);t.pon(pieza3d(MAPAS3D[nom]),nom==='arbol2'?seco:corteza,x,y,z,0,ry,0,{s:nom==='arbol2'?[h*.1*e,h/7,h*.1]:[h/7*e,h/7,h/7],propio:1,uv:nom==='arbol2'?[1,1]:[2,1]})}; // e negativo: el mismo árbol en espejo
  const viejo=LIGERO?'arbol1l':'arbol1';
  for(const[n,x,z,h,ry,e]of[[viejo,-9.4,-4.2,8.4,.4,1],['arbol2',-4.9,-5.2,7.4,1.1,1],[viejo,7.6,-4.7,8.6,2.2,-1],['arbol2',10.8,-5.2,8,-.6,-1]])arbol(n,x,z,h,ry,e);
  for(const[n,x,z,h,ry,e]of[['arbol2',-12.5,-7.5,9,2.4,1],[viejo,-7.4,-8.2,9.4,3.6,-1],['arbol1l',-2.7,-8.8,8,1.2,1],['arbol2',5.6,-8.4,8,3.3,1],['arbol1l',9.4,-8.4,9.5,.5,1],['arbol2',13,-7.6,9,1.9,-1]])arbol(n,x,z,h,ry,e);
  aparte(()=>{for(let i=0;i<17;i++){const x=(i-8)*2.1+rr(-.8,.8);if(x<-.2||x>5.4)arbol(i%3?'arbol1l':'arbol2',x,-rr(11,15),rr(7,10.5),rnd()*6.3,(i%2?1:-1)*rr(.85,1.1))}});
  // capilla en ruinas
  t.en(-7.1,lomas(-7,-6.6)-.1,-6.7,{ry:.14},()=>{for(let i=-3;i<4;i++)t.huella(i*.9,0,.8,.5);
    t.pon(extruye([[-2.7,0],[2.5,0],[2.45,1.5],[2.1,1.7],[2.05,2.3],[1.6,2.5],[1.55,3.3],[1.25,3.6],[.9,4.5],[.2,4.7],[-.3,4.35],[-1,4.4],[-1.3,3.5],[-1.9,3.2],[-2,2.2],[-2.6,1.9]],.5,[ojiva(0,.62,1.1,2.75),ojiva(-1.75,.24,.9,1.55)]),muro,0,0,-.25);
    moldura(t,muro,ojiva(0,.68,1.1,2.75),.28,.07);
    for(const[x,q]of[[-2.62,[[0,0],[3.4,0],[3.4,.9],[2.7,1.2],[2.4,2],[1.5,2.2],[1.1,2.9],[0,2.6]]],[2.02,[[0,0],[3,0],[3,.5],[2.1,.8],[1.7,1.5],[.7,1.7],[.4,2.2],[0,2.2]]]])t.pon(extruye(q,.44),muro,x,0,-.2,0,Math.PI/2);t.luz(.6,2.4,1.9,[.35,.62,.85],7,5.5);t.pon(new THREE.BoxGeometry(1.7,.14,.75),muro,0,1.05,0);t.pon(new THREE.BoxGeometry(.07,1.7,.12),muro,0,1.95,0);for(const x of[-2.6,2.4])t.pon(loft([[0,.42,.5],[.9,.4,.48],[1,.3,.38],[1.7,.28,.36],[1.85,.1,.2]],'y',{seg:4,rows:10}),muro,x,0,.2,0,.785)});
  // puerta gótica sola en el claro
  t.en(1,lomas(1,-10)-.1,-10,{ry:-.12},()=>{for(const x of[-1.75,1.75])pilar(t,muro,x,0,2.5,.72);const l=ojiva(0,1.4,2.55,2.55);t.pon(extruye([[-2,2.55],...l,[2,2.55],[2.05,3.3],[1.5,3.9],[1.3,4.5],[.6,4.9],[.1,5.5],[-.5,5],[-1.2,4.55],[-1.75,3.6]],.6),muro,0,0,-.3);moldura(t,muro,ojiva(0,1.45,2.55,2.55),.32,.09)});
  // tumbas
  const lapida=materia('m_tumbas',{tinte:0x7f98aa,nieve:.85,fl});
  [[-3.3,-3.5,1,1],[-6.1,-3.3,0,1.05],[-1.5,-4.6,2,1.15],[1.2,-4.1,0,.95],[2.6,-5.4,3,1.2],[5.9,-3.5,1,1.1],[-7.9,-4.5,3,1.1],[8.9,-3.6,0,1],[-.2,-6.4,1,1.1],[4.1,-7,0,1.2],[-10.2,-3.4,2,1.1],[-4,-6.3,0,1.2]].forEach(([x,z,k,e])=>t.en(x,lomas(x,z),z,{ry:rr(-.4,.4),rx:rr(-.12,.05),rz:rr(-.15,.15),s:e*1.12},()=>{t.huella(0,0,.55,.55);const[n,a]=[['lapida',.72],['sarcofago',.5],['rota',.44],['cruz',.46]][k];talla(t,lapida,n,0,-.1,0,k===1?1.2:0,a)}));
  for(const[x,z]of[[-3.1,-3],[1.4,-3.65],[5.6,-3.05],[-7.6,-4]]){t.en(x,lomas(x,z),z,{},()=>velas(t,cera,llamas,0,-.02,0,5,.22,1));glow(s,0x7a4a22,1.5,x,lomas(x,z)+.25,z,.3)}
  t.en(4,lomas(4,-4.4)-.08,-4.5,{ry:-.35},()=>{t.huella(0,0,.95,.6);t.pon(new THREE.BoxGeometry(1.5,.5,1.4),muro,0,.2,0);talla(t,materia('m_angel',{tinte:0x8fa6b4,rug:.95,nieve:.7,fl}),'angel',0,.44,0,0,1.18)});
  // reja
  for(const[a,b,z]of[[-12,-8.2,-5.5],[6.4,12.4,-6]]){for(let x=a;x<b;x+=.27){if(azar3(x,1,2)<.16)continue;const y=lomas(x,z)-.1,r=(azar3(x,3,1)-.5)*.16;t.pon(new THREE.CylinderGeometry(.018,.018,1.45,5),hierro,x,y+.7,z,0,0,r);t.pon(new THREE.ConeGeometry(.036,.17,5),hierro,x-r*.75,y+1.48,z,0,0,r)}for(const h of[.35,1.2])t.pon(taper([V(a,lomas(a,z)+h,z),V((a+b)/2,lomas((a+b)/2,z)+h-.06,z),V(b,lomas(b,z)+h,z)],.02,.02,{seg:10,rad:4}),hierro)}
  // rocas y hielo
  const R=[0,1,2,3,4,5].map(()=>piedra(3));for(let i=0;i<46;i++){const x=rr(-12,12),z=rr(-8,-2),k=rr(.05,.3)*(z<-3.4?1.5:.8);t.pon(R[i%6],roca,x,lomas(x,z)+k*.15,z,rr(-.4,.4),rnd()*6,rr(-.4,.4),{s:[k*1.25,k*rr(.6,.9),k],suelta:1});t.huella(x,z,k*1.2,.45)}
  const hielo=new THREE.MeshStandardMaterial({color:0x3f7f9c,roughness:.1,metalness:.1,flatShading:true,vertexColors:true});hielo.userData={rep:1};hielo.onBeforeCompile=c=>{c.vertexShader=c.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vHi;').replace('#include <begin_vertex>','#include <begin_vertex>\nvHi=position;');c.fragmentShader=c.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vHi;').replace('#include <color_fragment>',`#include <color_fragment>
    {vec3 q=vHi*vec3(9.,4.,9.);q+=sin(q.yzx*1.7)*.8+sin(q.zxy*3.1)*.35;float n=sin(q.x)*sin(q.y)*sin(q.z),v=1.-smoothstep(0.,.07,abs(n+.12));diffuseColor.rgb*=mix(.18,1.1,smoothstep(-.6,.7,n));diffuseColor.rgb+=v*vec3(.3,.4,.45)*smoothstep(-.3,.5,sin(vHi.y*7.+vHi.x*5.));}`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float f=1.-abs(dot(normal,normalize(vViewPosition)));totalEmissiveRadiance+=vec3(.09,.3,.4)*f*f*f*1.2+vec3(.006,.05,.08)*vColor.g;}')};
  for(const[x,z,n,e]of[[-1.9,-2.9,8,.8],[3,-3.3,9,1],[7,-3,8,1.05],[-5.2,-3.7,8,.95],[-8.8,-3,7,.9],[10.4,-3.7,8,1.1],[.3,-7.6,9,1.4]]){const y=lomas(x,z);t.huella(x,z,.5*e,.35);for(let k=0;k<n;k++){const a=k*2.4,q=.3*e*Math.sqrt(k/n),h=e*rr(.35,1.05)*(1.15-k/n),r=h*rr(.1,.15);t.pon(loft([[-.1,r*.9,r*.9],[h*.4,r*1.05,r*1.05],[h*rr(.66,.84),r*.9,r*.82],[h,.002,.002,r*rr(-.5,.5),r*rr(-.4,.4)]],'y',{seg:5+k%3,rows:3}),hielo,x+Math.cos(a)*q,y,z+Math.sin(a)*q*.7,Math.sin(a)*q*1.5,rnd()*3,-Math.cos(a)*q*1.7)}t.luz(x,y+.5,z+.2,[.25,.75,1],1.1*e,2.6)}
  // pasto seco que asoma entre la nieve
  { const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.008,0,0,.008,0,0,-.005,.55,.05,.005,.55,.05,0,1,.2],3));g.setIndex([0,1,2,1,3,2,2,3,4]);g.computeVertexNormals();const n=2600,m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,side:THREE.DoubleSide}),n),d=new THREE.Object3D(),c=new THREE.Color();let i=0;
    while(i<n){const x=rr(-13,13),z=rr(-9,-1.75),k=4+rnd()*20|0;for(let j=0;j<k&&i<n;j++,i++){const X=x+rr(-.22,.22),Z=z+rr(-.16,.16),e=rr(.14,.5);d.position.set(X,lomas(X,Z)-.02,Z);d.rotation.set(rr(-.35,.35),rnd()*6.3,rr(-.35,.35));d.scale.set(1.3,e,e);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,c.set(rnd()<.4?0x5d6a70:0x353330).multiplyScalar(rr(.5,1)))}}
    m.frustumCulled=false;s.add(m) }
  t.luz(4.5,8,-13,[.45,.8,1],24,16);
  bruma(s,tiempo,-17,2.2,46,7,[.11,.2,.245],.85,.03);bruma(s,tiempo,-10.6,1.4,40,4.4,[.10,.185,.225],.62,.045);bruma(s,tiempo,-7.3,1,36,3,[.095,.17,.205],.5,-.055);bruma(s,tiempo,-3.9,.45,30,1.6,[.09,.155,.185],.42,.09);
  haz(s,tiempo,[5.6,8.5,-16],[1.5,0,-7],2.4,6.5,[.42,.72,.85],.09);haz(s,tiempo,[6,8.5,-16],[6.2,0,-6.4],1.6,4,[.42,.72,.85],.05);
  arboledaHielo(s,t,tiempo);
  return{fuegos:[],telas:[],llamas,piso:suelo,prof:(x,y,z)=>z<-3.4?1-.5*suav(-3.4,-11,z):1}
}

// Ambiente de cada lugar. luz: principal, dos contraluces y la del centro. mota: [cantidad, tamaño, color, sentido, prisa, viento]
// Opcionales: fz y pos, fuerza y lugar de las tres luces; contra, cuál da la sombra; hojas y arena, lo que arrastra el viento; cielo, hace los reflejos en vez de env
const LUGARES={
  fuego:{arma:(...a)=>catedral(...a),seed:41,fog:0x1c1210,lejos:27,env:[0xff9a55,0xb9b4bd],luz:[0xffdcb8,0xff8a4a,0xb7a9b8,0xff9048],pi:7,titila:1,mota:[260,.036,[2.4,.75,.2],1,1]},
  hielo:{arma:(...a)=>bosque(...a),seed:97,fog:0x14242d,lejos:25,env:[0x9fc7d6,0x9cc4dc],luz:[0xdcebf0,0x63cfee,0x8fc3dd,0x5fc8ea],pi:6,mota:[420,.042,[.8,1,1.1],-1,1.4]},
  runa:{arma:(...a)=>archivo(...a),seed:63,fog:0x12101f,lejos:27,env:[0xa884ff,0xa9b2cc],luz:[0xf3e2d4,0x9468ff,0x58c8c4,0x7c50ff],pi:7,mota:[240,.034,[1.1,.75,2.4],1,.6]},
  peste:{arma:(...a)=>plaza(...a),seed:29,fog:0x34291a,lejos:32,env:[0xe0aa5c,0xb4ac9c,0xf0b868],luz:[0xf8ead2,0xffa840,0x8ccc60,0x9ad848],pi:5.5,mota:[300,.036,[.8,1.35,.3],1,.45]}};
function crearEscenario(tipo,renderer){
  const s=new THREE.Scene(),A=LUGARES[tipo],[c0,c1,c2,c3]=A.luz,fog=A.fog;seed=A.seed;
  s.background=new THREE.Color(fog);s.fog=new THREE.Fog(fog,8.5,A.lejos);s.environment=A.cielo?A.cielo(renderer):envFor(renderer,...A.env);
  const L=(c,i,x,y,z)=>{const l=new THREE.DirectionalLight(c,i);l.position.set(x,y,z);l.userData={i,p:V(x,y,z)};s.add(l,l.target);return l};
  const fz=A.fz||[2.5,3.6,2.8],luces=[c0,c1,c2].map((c,i)=>L(c,fz[i],...(A.pos&&A.pos[i]||[[2.4,4.6,4.4],[-3.4,2.6,-3.4],[3.8,3,-3.2]][i]))),sol=luces[A.contra||0];
  sol.castShadow=true;sol.shadow.mapSize.set(LIGERO?1024:2048,LIGERO?1024:2048);{const k=sol.shadow.camera;k.left=-4.6;k.right=4.6;k.top=3.6;k.bottom=-2.4;k.near=.5;k.far=16;if(A.contra){k.left=-7;k.right=7;k.top=4.6;k.bottom=-3.4;k.far=24}sol.shadow.bias=-.0006;sol.shadow.normalBias=.02}
  const tiempo={value:0},fl={value:1},t=new Taller(),e=A.arma(s,t,fl,tiempo);for(const m of t.fin(s,e.prof,e.piso))if(e.sombras&&m.material!==e.piso&&!m.material.userData.sinSombra)m.castShadow=true;const tv=llamitas(s,e.llamas);if(FX)for(const q of e.fuegos)hoguera(s,...q);
  const pl=new THREE.PointLight(c3,9,8,1.7);pl.position.set(0,1.5,-3);pl.userData.i=A.pi;s.add(pl);luces.push(pl);
  // brasas, nieve, motas o esporas
  const[n,tam,cm,va,pr,vi=0]=A.mota,P=new Float32Array(n*3),D=[];for(let i=0;i<n;i++)D.push([rr(-9,9),rnd()*5,rr(-6,2.4),rr(.12,.42),rnd()*6]);
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(P,3));
  const pts=new THREE.Points(pg,new THREE.PointsMaterial({size:tam,map:T.glow,color:new THREE.Color(...cm),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));pts.frustumCulled=false;pts.renderOrder=3;s.add(pts);
  if(FX&&A.hojas)hojarasca(s,tiempo,A.hojas,fog,A.lejos);if(FX&&A.arena)ventisca(s,tiempo,A.arena);
  const tick=(k,dt,fx)=>{
    tiempo.value=tv.value=k;fl.value=1+Math.sin(k*9)*.05+Math.sin(k*15.7)*.045+Math.sin(k*3.1)*.03;pl.userData.k=A.titila?fl.value:1;if(e.anima)e.anima(k);
    D.forEach((d,i)=>{const f=(d[1]+k*d[3]*pr)%5,y=va>0?f:5-f;P[i*3]=(vi?(d[0]+9+k*vi*(.6+d[3]))%18-9:d[0])+Math.sin(k*.7+d[4])*.25;P[i*3+1]=y;P[i*3+2]=d[2]});pg.attributes.position.needsUpdate=true;
    for(const q of e.fuegos)if(Math.random()<dt*(FX?4:42)){const z=q[3];fx.fuego.emite(q[0]+az(-.2,.2)*z,q[1]+az(.02,.12),q[2]+az(-.12,.12),az(-.08,.08),az(.6,1.35)*z,0,q[4]?[az(.3,.55),az(.85,1.4),.06]:[az(1,1.6),az(.26,.42),.05],az(.35,.8),az(.13,.24)*z,{fin:.06,e:.08})}
    for(const q of e.telas)wave(q[0],k*(q[2]?1.4:.6)+q[1],q[2]||.12);
  };
  return{s,tick,luces,sol};
}
