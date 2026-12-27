// Desierto de los Juramentos Rotos. Todo sale de ruido y lienzos hechos al cargar: de js/texturas.js solo usa la piedra de las ruinas.
// Arena: un naranja plano que el ruido vuelve dunas, ondas y granos. Grietas: un mapa de normales. Metal: un mapa de rugosidad con óxido y rayones.

const SOL=V(-.15,.098,-1).normalize(); // hacia dónde se ve el sol
// Cielo según la dirección en que se mira; lo usan el fondo y los reflejos del metal
const CIELO_G=RUIDO_G+`
  vec3 cielo(vec3 d,vec3 sol,float t){
    float e=max(d.y,0.),c=max(0.,dot(d,sol)),b=exp(-e*7.);
    vec3 k=mix(vec3(.075,.055,.115),vec3(.38,.115,.06),exp(-e*2.6));k=mix(k,vec3(.78,.27,.07),b);
    k+=vec3(1.1,.42,.1)*pow(c,26.)*.5+vec3(1.5,.75,.28)*pow(c,260.)*.7;
    vec2 p=vec2(d.x/(e+.16)*1.1+t*.006,e*17.);float f=n(p)*.55+n(p*vec2(2.3,2.1)+3.)*.3+n(p*vec2(5.,4.3))*.15;f=smoothstep(.5,.86,f)*smoothstep(.02,.12,e);
    return mix(k,mix(vec3(.16,.05,.055),vec3(1.5,.6,.2),pow(c,14.)),f*.62);}`;
function reflejos(renderer){ // lo que ven los metales: cielo de atardecer, arena y el sol
  const s=new THREE.Scene(),p=new THREE.PMREMGenerator(renderer);
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{sol:{value:SOL}},vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 w;uniform vec3 sol;'+CIELO_G+`void main(){vec3 d=normalize(w),k=cielo(d,sol,0.)*1.15;k+=vec3(.5,.56,.72)*smoothstep(.45,1.,d.y)*.35+vec3(.62,.5,.42)*smoothstep(.1,.9,d.z)*smoothstep(-.1,.3,d.y)*.22;
      k+=vec3(16.,8.,3.2)*smoothstep(.985,.995,dot(d,sol));k=mix(k,vec3(.3,.125,.045)*(.6+.6*n(d.xz*6.)),smoothstep(.02,-.05,d.y));gl_FragColor=vec4(k,1.);}`})));
  const t=conDueno(p.fromScene(s,.012));p.dispose();s.children.forEach(m=>{m.geometry.dispose();m.material.dispose()});return t;
}

/* ---------- mapas ---------- */
// Tierra reseca: celdas de Voronoi que se repiten. RGB = normal, A = fondo de la grieta
function mapaGrietas(N=LIGERO?384:640){
  const G=[[7,1,.05],[17,.34,.045]],alto=new Float32Array(N*N),fondo=new Float32Array(N*N).fill(1);
  for(const[n,k,an]of G){const px=[],py=[];for(let i=0;i<n*n;i++){px.push(rnd()*.8+.1);py.push(rnd()*.8+.1)}
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const u=x/N*n+.12*Math.sin(y/N*6.283*5+n),v=y/N*n+.12*Math.sin(x/N*6.283*4+n*2),X=Math.floor(u),Y=Math.floor(v);let a=9,b=9,ax=0,ay=0,bx=0,by=0;
      for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=((Y+j+n)%n)*n+(X+i+n)%n,dx=X+i+px[q]-u,dy=Y+j+py[q]-v,d=dx*dx+dy*dy;if(d<a){b=a;bx=ax;by=ay;a=d;ax=dx;ay=dy}else if(d<b){b=d;bx=dx;by=dy}}
      const l=(b-a)/(2*Math.hypot(bx-ax,by-ay)+1e-5),g=suav(an*.25,an*1.5,l),i=y*N+x; // l: lo que falta hasta el borde de la placa
      alto[i]+=k*(g+.35*Math.exp(-l*9));if(k===1||l<an)fondo[i]=Math.min(fondo[i],k===1?g:.45+.55*g)}}
  const D=new Uint8Array(N*N*4),h=(x,y)=>alto[((y+N)%N)*N+(x+N)%N];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,a=(h(x-1,y)-h(x+1,y))*2.4,b=(h(x,y-1)-h(x,y+1))*2.4,l=Math.hypot(a,b,1);D[i]=(a/l*.5+.5)*255;D[i+1]=(b/l*.5+.5)*255;D[i+2]=(1/l*.5+.5)*255;D[i+3]=fondo[y*N+x]*255}
  const t=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;
}
// Suelo de arena con placas de tierra agrietada donde el viento la destapó
function arenal(){
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,vertexColors:true,envMapIntensity:.55}),gr=grietas();for(let i=0;i<676;i++)rnd();m.userData={rep:1};
  m.onBeforeCompile=s=>{s.uniforms.tGr={value:gr};s.uniforms.uSol={value:SOL};
    s.vertexShader='varying vec3 vMun;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMun=position;');
    s.fragmentShader='varying vec3 vMun;uniform sampler2D tGr;uniform vec3 uSol;\n'+RUIDO_G+`
      float onda(vec2 p){float a=n(p*.42+3.),s=p.y*27.+p.x*5.+n(p*.6)*13.+n(p*1.9+7.)*3.2;s=sin(s+.45*sin(s));return pow(.5+.5*s,1.5)*(.35+.9*a);}
      float monte(vec2 p,float k){return onda(p)*.017*k+n(p*3.1)*.03+n(p*9.)*.007;}
    `+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {vec2 p=vMun.xz;vec3 wn=inverseTransformDirection(normal,viewMatrix);float px=length(fwidth(p)),lejos=1.-smoothstep(.05,.17,fwidth(p.y));
        // de cerca se ven los granos; de lejos, solo su promedio
        float o=onda(p),e=.012+px*.5,h0=monte(p,lejos);vec2 g=vec2(monte(p+vec2(e,0.),lejos)-h0,monte(p+vec2(0.,e),lejos)-h0)/e;
        vec2 c=floor(p*150.);float cerca=1.-smoothstep(.4,1.5,px*150.),gn=mix(.5,h(c),cerca),gm=n(p*46.);
        vec3 naranja=vec3(.62,.255,.075),k=naranja*(.62+.42*n(p*.7)+.3*n(p*2.6));k=mix(k,vec3(.86,.47,.2),o*.34*lejos+.1);k*=.72+.36*gn+.2*gm;k=mix(k,vec3(.13,.06,.035),step(.93,gn)*.5*cerca);
        g+=(vec2(h(c+3.),h(c+7.))-.5)*.42*cerca;
        // costra agrietada: la arena entra primero por las hendiduras
        vec4 q=texture2D(tGr,p*.29+vec2(.13,.4));float cal=n(p*.33+vec2(1.7,5.2))*.62+n(p*1.05)*.28+n(p*4.7)*.1,cu=smoothstep(.455,.52,cal+(1.-q.a)*.05+o*.03+smoothstep(-2.6,-4.6,p.y)*.4+(1.-wn.y)*2.);
        vec3 tierra=vec3(.33,.165,.085)*(.6+.5*n(p*1.8+3.)+.32*gm+.16*gn);tierra*=mix(.1,1.,q.a);
        vec2 gg=-(q.xy*2.-1.)/max(q.z*2.-1.,.25)*1.15+(vec2(gm,n(p*46.+9.))-.5)*.3;
        k=mix(tierra,k,cu);g=mix(gg,g,cu);
        wn=normalize(wn-vec3(g.x,0.,g.y));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);
        roughnessFactor=mix(.82+.18*gm,1.,cu);diffuseColor.rgb*=k;
        // mica: algún grano devuelve el sol según desde dónde se mire
        vec3 v=normalize(vMun-cameraPosition);totalEmissiveRadiance+=vec3(1.7,.95,.42)*step(.988,h(c+11.))*step(.8,fract(h(c+5.)*23.+dot(v,vec3(19.,23.,13.))))*cerca*cu*pow(max(0.,dot(normalize(v.xz),normalize(uSol.xz))),6.);}`)
      // la luz rasante atraviesa un poco las crestas
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n{vec3 a=normalize((viewMatrix*vec4(uSol,0.)).xyz);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.5,.2)*pow(1.-max(0.,dot(normal,geometryViewDir)),4.)*pow(max(0.,dot(-geometryViewDir,a)),4.)*1.1;}')};
  m.customProgramCacheKey=()=>'arenal';return m;
}
// Metal pulido: el mapa de rugosidad decide dónde es espejo, dónde está rayado y dónde lo comió el óxido. La arena se le junta encima
function cromo({tinte=0xc4b8ae,oxido=.6,capa=.62,rep=.55,nativo=false}={}){
  const ray=Array.from({length:150},()=>[rnd()*512,rnd()*512,rnd()*6.3,rr(10,120),rr(.4,1.5)]),man2=Array.from({length:60},()=>[rnd()*512,rnd()*512,rr(18,90),rnd()]);
  const mancha=(g,x,y,r,c,a)=>{for(const X of[-512,0,512])for(const Y of[-512,0,512]){if(x+X<-r||x+X>512+r||y+Y<-r||y+Y>512+r)continue;const q=g.createRadialGradient(x+X,y+Y,0,x+X,y+Y,r);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(.55,`rgba(${c},${a*.75})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x+X-r,y+Y-r,2*r,2*r)}};
  const orm=canvasTex(512,512,(g,w,h)=>{g.fillStyle='rgb(0,34,255)';g.fillRect(0,0,w,h);for(const[x,y,r,k]of man2)mancha(g,x,y,r,`0,${k<.6?96:14},255`,.4);for(const[x,y,a,l,q]of ray){g.strokeStyle='rgba(0,150,255,.75)';g.lineWidth=q;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}});
  const col=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(const[x,y,r,k]of man2)mancha(g,x,y,r,k<.5?'190,170,150':'255,250,245',.35)},true);
  const m=new THREE.MeshStandardMaterial({color:tinte,map:col,roughnessMap:orm,metalnessMap:orm,roughness:1,metalness:1,bumpMap:T.metalBump,bumpScale:.35,vertexColors:true,side:THREE.DoubleSide,envMapIntensity:1.25});m.userData={rep,nativo};
  m.onBeforeCompile=s=>{s.uniforms.uCa={value:capa};s.uniforms.uOx={value:oxido};s.vertexShader='varying vec3 vMun;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMun=position;');
    s.fragmentShader='varying vec3 vMun;uniform float uCa,uOx;\n'+RUIDO_G+'\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {vec3 wn=inverseTransformDirection(normal,viewMatrix);float r=n(vMun.xz*5.)*.6+n(vMun.xy*17.+vMun.z*9.)*.4,sn=smoothstep(1.3-uCa*.62,1.42-uCa*.52,wn.y+(r-.4)*.75);sn=max(sn,smoothstep(.2,0.,vMun.y-r*.16)*.8);
        // el óxido muerde a parches de borde roto, con picaduras sueltas alrededor
        vec2 a=vMun.xy+vMun.z*vec2(.7,.31);float ox=n(a*2.1+4.)*.5+n(a*6.3)*.27+n(a*19.)*.15+n(a*57.)*.08,mu=smoothstep(uOx,uOx+.045,ox),pi=smoothstep(uOx-.12,uOx,ox)*smoothstep(.68,.76,n(a*74.));mu=max(mu,pi);
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.2,.075,.028),vec3(.055,.028,.02),smoothstep(uOx+.03,uOx+.16,ox)+.3*n(a*40.)),mu);roughnessFactor=mix(roughnessFactor,.88,mu);metalnessFactor*=1.-mu*.9;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.24,.08)*(.7+.6*h(floor(vMun.xz*150.)+floor(vMun.y*150.))),sn);roughnessFactor=mix(roughnessFactor,1.,sn);metalnessFactor*=1.-sn;}`)};
  m.customProgramCacheKey=()=>'cromo';return m;
}

/* ---------- telas ---------- */
// Emblema de The Vow: una espada partida dentro de un aro de espinas
function emblema(w,h,girado){
  return canvasTex(w,h,(g)=>{
    g.fillStyle='#7d130d';g.fillRect(0,0,w,h);blotch(g,w,h,40,40,170,.35,['40,6,6','150,40,20','96,16,12']);for(let i=0;i<w;i+=3){g.fillStyle=`rgba(0,0,0,${rr(0,.16)})`;g.fillRect(i,0,1.4,h)}for(let i=0;i<h;i+=3){g.fillStyle=`rgba(0,0,0,${rr(0,.16)})`;g.fillRect(0,i,w,1.4)}
    g.strokeStyle=g.fillStyle='#c9ab7c';g.lineWidth=9;g.strokeRect(22,22,w-44,h-44);g.lineWidth=3;g.strokeRect(38,38,w-76,h-76);
    g.save();girado?g.translate(w*.42,h/2):g.translate(w/2,h*.4);const e=Math.min(w,h)/500;g.scale(e,e);
    g.lineWidth=15;g.beginPath();g.arc(0,0,128,0,7);g.stroke();for(let i=0;i<18;i++){g.save();g.rotate(i/18*6.283+.17);g.beginPath();g.moveTo(-13,-130);g.lineTo(i%2?14:-14,-180);g.lineTo(13,-130);g.fill();g.restore()}
    g.beginPath();g.moveTo(-15,-58);g.lineTo(15,-58);g.lineTo(14,18);g.lineTo(-4,4);g.lineTo(-14,30);g.fill();g.fillRect(-56,-74,112,16);g.fillRect(-7,-112,14,40);g.beginPath();g.arc(0,-116,13,0,7);g.fill();
    g.save();g.translate(12,16);g.rotate(.2);g.beginPath();g.moveTo(-14,28);g.lineTo(0,6);g.lineTo(14,20);g.lineTo(12,90);g.lineTo(0,116);g.lineTo(-12,90);g.fill();g.restore();g.restore();
    blotch(g,w,h,150,3,26,.5,['60,10,8','40,8,8','110,26,16']);
  },true);
}
const rasgada=(w,h)=>canvasTex(w,h,(g)=>{ // el lado suelto, a la derecha, está deshecho por el viento
  g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#000';for(let y=0;y<h;y+=rr(7,24)){const d=rr(12,120)*(rnd()<.22?2.1:.7),b=rr(5,17);g.beginPath();g.moveTo(w,y-b);g.lineTo(w-d*.6,y-b*.4);g.lineTo(w-d,y+rr(-5,5));g.lineTo(w-d*.5,y+b*.5);g.lineTo(w,y+b);g.fill()}
  for(let i=0;i<11;i++){g.save();g.translate(rr(.35,.95)*w,rnd()*h);g.rotate(rr(-.3,.3));g.beginPath();g.ellipse(0,0,rr(8,30),rr(2,8),0,0,7);g.fill();g.restore()}});
function bandera(w,h){const g=new THREE.PlaneGeometry(w,h,LIGERO?18:30,LIGERO?7:12);g.userData={w,h,uv:g.attributes.uv};return g}
function ondea(m,k,f){ // sujeta al asta por la izquierda; las olas corren hacia la punta
  const g=m.geometry,{w,h,uv}=g.userData,P=g.attributes.position;
  for(let i=0;i<P.count;i++){const u=uv.getX(i),v=1-uv.getY(i),a=Math.sin(u*6.2-k*5.2+f+v*.9),b=Math.sin(u*12.5-k*8.4+f*2-v*2.4),r=u*(1.3-.3*u);P.setXYZ(i,u*w*(.93+.02*b),-v*h*(1-.07*u)-u*u*w*(.17+.05*Math.sin(k*1.3+f))+b*.03*r,(a*.2+b*.055)*r*w*.72)}
  P.needsUpdate=true;g.computeVertexNormals();
}

/* ---------- desierto ---------- */
// Dunas: llano donde se pelea; detrás, crestas afiladas por el viento
const dunas=(x,z)=>{
  const b=suav(-1.9,-4.4,z);if(!b)return 0;let y=b*(ruido3(x*.34+3,1,z*.5)*.34+ruido3(x*1.1,5,z*1.2)*.08-.1);
  for(const[z0,A,f,s]of[[-7.6,.75,.21,11],[-12.2,1.7,.13,31],[-17.4,2.5,.1,57]]){const q=ruido3(x*f+s,2,s),d=z-(z0+(ruido3(x*f*1.3+s*2,3,s)-.5)*4.6);y+=b*A*(.12+1.05*q)*Math.exp(-(Math.sqrt(d*d+.09)-.3)*(1.5+(.62/A**.4-1.5)*suav(-.5,.5,d)))}
  y+=.62*Math.exp(-((x-.75)**2)/1.5-((z+9.7)**2)/.8);
  return y};
function yelmo(t,met,neg){ // casco coronado de un gigante, medio enterrado
  t.pon(loft([[-.5,.98,1.06],[0,1,1.1],[.5,1.02,1.12],[1.05,1.0,1.08],[1.5,.86,.92],[1.85,.55,.6],[2.02,.2,.22],[2.05,.002,.002]],'y',{seg:64,rows:60,deform:p=>{const c=Math.exp(-((p.x/.09)**2));if(p.z>0)p.z+=c*.1}}),met);
  t.pon(taper(Array.from({length:19},(_,i)=>{const a=(i/18-.5)*Math.PI*1.02;return V(Math.sin(a)*1.045,.98+.1*Math.cos(a*2),Math.cos(a)*1.17)}),.075,.075,{seg:36,rad:8}),met);
  t.pon(taper(Array.from({length:17},(_,i)=>{const a=(i/16-.5)*Math.PI*.8;return V(Math.sin(a)*1.05,.62-.05*Math.cos(a*2),Math.cos(a)*1.16)}),.05,.05,{seg:34,rad:8}),met);
  for(const l of[-1,1]){t.pon(new THREE.CylinderGeometry(1.035,1.03,.2,22,1,true,l>0?.13:-.99,.86),neg,0,.82,0,0,0,0,{s:[1,1,1.11]});for(let j=0;j<3;j++)for(let i=0;i<4;i++){const a=l*(.24+i*.17);t.pon(new THREE.CapsuleGeometry(.022,.1,3,6),neg,Math.sin(a)*1.03,.36-j*.2,Math.cos(a)*1.14,0,a,0)}}
  t.pon(taper([V(0,.7,1.27),V(0,.2,1.3),V(0,-.4,1.22)],.075,.05,{seg:12,rad:8}),met);
  t.pon(new THREE.TorusGeometry(.95,.07,10,60).rotateX(Math.PI/2),met,0,1.4,0,0,0,0,{s:[1,1.5,1.07]});
  for(let i=0;i<13;i++){const a=i/13*6.283+.24,h=(i%3===0?.95:.6)*rr(.8,1.1),r=i===4||i===9;t.en(Math.sin(a)*.96,1.45,Math.cos(a)*1.03,{ry:a},()=>t.pon(loft([[0,.13,.05],[h*.5,.085,.04],[r?h*.55:h,r?.05:.004,r?.03:.004]],'y',{seg:8,rows:8}),met,0,0,0,.16))}
  for(let i=0;i<20;i++){const a=i/20*6.283;t.pon(new THREE.SphereGeometry(.035,8,6),met,Math.sin(a)*1.03,.02,Math.cos(a)*1.13)}
}
function espadon(t,met,cuero){ // espada del tamaño de una torre; de la tierra al pomo mide 1
  t.pon(extruye([[-.052,-.12],[.052,-.12],[.05,.3],[.056,.34],[.048,.42],[.046,.7],[-.046,.7],[-.05,.52],[-.043,.47],[-.052,.4]],.008,[],.011),met,0,0,-.004,0,0,0,{max:.5});
  t.pon(extruye([[-.012,-.12],[.012,-.12],[.01,.66],[-.01,.66]],.03,[],.003),met,0,0,-.015);
  t.pon(taper([V(-.2,.755,0),V(-.13,.715,0),V(0,.7,0),V(.13,.715,0),V(.2,.755,0)],.024,.024,{seg:24,rad:9}),met);for(const l of[-1,1])t.pon(new THREE.SphereGeometry(.032,12,9),met,l*.2,.758,0);t.pon(new THREE.OctahedronGeometry(.045,1),met,0,.705,0);
  t.pon(loft([[.7,.019,.019],[.93,.023,.023]],'y',{seg:10,rows:26,deform:(p,a,v)=>{const k=1+.12*Math.sin(v*80+a);p.x*=k;p.z*=k}}),cuero);t.pon(new THREE.SphereGeometry(.036,14,10),met,0,.955,0);
}
const escudo=(t,met,cuero)=>{t.pon(loft([[0,.5,.5],[.03,.5,.5],[.035,.45,.45],[.07,.38,.38],[.1,.2,.2],[.105,.13,.13],[.17,.1,.1],[.2,.002,.002]],'z',{seg:44,rows:40}),met);for(let i=0;i<12;i++){const a=i*.5236;t.pon(new THREE.SphereGeometry(.02,7,5),met,Math.cos(a)*.475,Math.sin(a)*.475,.035)}t.pon(new THREE.CircleGeometry(.49,28),cuero,0,0,-.005,0,Math.PI)};
function desierto(s,t,fl,tiempo){
  const suelo=arenal(),A=[.56,.25,.085],muro=materia('muro',{rep:.42,tinte:0xf4d0b0,nieve:.8,capa:A,fl}),roca=materia('roca',{rep:.6,tinte:0xb08664,nieve:.75,capa:A,fl}),met=cromo(),viejo=cromo({tinte:0x9c8a78,oxido:.47,capa:.5,rep:.9}),grande=cromo({tinte:0xcfc4ba,oxido:.56,capa:.6,rep:.27}),
    madera=materia('corteza',{rep:.8,tinte:0x6a4a36,nieve:.3,capa:A,fl}),cuero=materia('roca',{rep:1,tinte:0x5a3420,rug:.85,fl}),neg=new THREE.MeshStandardMaterial({color:0x070403,roughness:1,vertexColors:true,side:THREE.DoubleSide});neg.userData={rep:1};
  { const g=new THREE.PlaneGeometry(44,25,LIGERO?130:220,LIGERO?84:140).rotateX(-Math.PI/2).translate(0,0,-7.8),P=g.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,dunas(P.getX(i),P.getZ(i)));g.computeVertexNormals();t.pon(g,suelo,0,0,0,0,0,0,{max:9}) }
  // cielo, sol y cordilleras de dunas perdidas en el polvo
  const cl=new THREE.Mesh(new THREE.PlaneGeometry(140,40),new THREE.ShaderMaterial({uniforms:{t:tiempo,sol:{value:SOL}},depthWrite:false,vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader:'varying vec3 w;uniform vec3 sol;uniform float t;'+CIELO_G+`void main(){vec3 d=normalize(w-cameraPosition),k=cielo(d,sol,t);vec2 q=d.xy/-d.z-sol.xy/-sol.z;float r=length(q);
      k=mix(k,vec3(2.6,1.42,.58)*(.78+.3*smoothstep(-.05,.05,q.y)),smoothstep(.0505,.0485,r));k+=vec3(1.,.4,.1)*(.04/(r+.07));
      float x=d.x/-d.z,y=d.y/-d.z;for(int i=0;i<3;i++){float f=float(i),a=n(vec2(x*(4.+f*2.)+f*9.+3.,f)),b=n(vec2(x*(11.+f*5.)+f*4.,f+7.)),l=.062-f*.017+(1.-abs(2.*a-1.))*.034+b*.008;
        vec3 c=mix(vec3(.62,.215,.075),vec3(.3,.1,.05),f*.42)*(1.+1.1*exp(-abs(x-sol.x/-sol.z)*7.));k=mix(k,c*(.82+.35*smoothstep(l-.02,l,y)),smoothstep(l+.0012,l-.0012,y));}
      gl_FragColor=vec4(k,1.);}`}));cl.position.set(0,6,-26);cl.renderOrder=-2;s.add(cl);
  // la espada del gigante contra el sol, y su yelmo
  t.en(.55,dunas(.55,-10.4)-.5,-10.4,{rz:.17,ry:-.3,rx:-.05,s:7},()=>espadon(t,grande,neg));t.huella(.55,-10.4,1.2,.5);
  t.en(5.1,dunas(5.1,-5)-.12,-5,{ry:-.62,rz:-.24,rx:.1,s:.98},()=>yelmo(t,grande,neg));t.huella(5.1,-5,1.8,.7);
  // ruinas tragadas por la arena
  for(const[x,z,h,k]of[[-11.4,-8.8,3.5,.95],[-9.3,-7,4.3,.95],[8.9,-7.6,2.9,.9],[-3.9,-9.6,1.5,.8]])t.en(x,dunas(x,z)-.75,z,{rz:rr(-.05,.05),rx:rr(-.03,.03)},()=>pilar(t,muro,0,0,5,k,h));
  t.en(-7.8,dunas(-7.8,-7)-1,-7,{rz:-.03},()=>{const l=ojiva(0,1.15,3.5,3.5,1.5);t.pon(extruye([[-1.9,3.5],...l.slice(0,13),[.55,5.6],[.1,5.35],[-.5,5.75],[-1.2,5.5],[-1.9,5.9]],.7),muro,0,0,-.35);moldura(t,muro,l.slice(0,12),.38,.08)});
  t.en(-3.2,dunas(-3.2,-5.4)+.1,-5.4,{rz:1.42,ry:.35},()=>t.pon(loft([[0,.4,.4],[1.5,.4,.4]],'y',{seg:22,rows:16,deform:(p,a,v)=>{const k=1+.05*Math.sin(a*12);p.x*=k;p.z*=k;if(v>.9)p.y+=(ruido3(p.x*6,2,p.z*6)-.5)*.5}}),muro));t.huella(-3.6,-5.3,1,.5);
  // lo que queda de los guardianes de piedra y del dragón
  const piedra3=(n,o)=>materia('m_'+n,{rug:.95,nieve:.7,capa:A,fl,...o});
  t.en(10.4,dunas(10.4,-5.2)-1.05,-5.2,{rz:.14,rx:-.06},()=>talla(t,piedra3('caballero',{tinte:0xb08c70}),'caballero',0,0,0,Math.PI/2-.5,1.35));t.huella(10.4,-5.2,1.2,.6);
  t.en(-6.6,dunas(-6.6,-10.6)-1.3,-10.6,{rz:.2,rx:-.12},()=>talla(t,piedra3('cabeza',{tinte:0xe0b898}),'cabeza',0,0,0,.45,1.3));t.huella(-6.6,-10.4,2.6,.6);
  t.en(-6.2,dunas(-6.2,-4.6)-.38,-4.6,{rz:-.12,rx:.1},()=>talla(t,piedra3('craneo',{tinte:0xf0d8b8,nieve:.45}),'craneo',0,0,0,.75,.78));t.huella(-6.2,-4.6,1.3,.6);
  for(const[x,y,z,i,r]of[[-7.6,2.4,-4.4,11,7],[-10.8,2.2,-5.4,9,6],[-3.4,1.6,-3.9,5,4],[8.4,1.4,-3.6,5,5],[-4.4,2,-7.6,6,5]])t.luz(x,y+dunas(x,z),z,[1,.6,.34],i,r); // la arena devuelve el sol a las caras en sombra
  const R=[0,1,2,3].map(()=>piedra(3));for(let i=0;i<34;i++){const x=rr(-12,12),z=rr(-8,-2.2),k=rr(.05,.26)*(z<-3.6?1.5:.7);t.pon(R[i%4],roca,x,dunas(x,z)+k*.1,z,rr(-.4,.4),rnd()*6,rr(-.4,.4),{s:[k*1.3,k*rr(.55,.85),k],suelta:1});t.huella(x,z,k*1.2,.4)}
  // armas de los que rompieron su juramento
  for(let i=0;i<30;i++){const x=(i%2?1:-1)*rr(.7,9.5),z=i<9?rr(-3.1,-2.1):rr(-7.5,-3);if(Math.hypot(x-5.1,z+5)<1.9)continue;espadaClavada(t,i%3?met:viejo,cuero,x,dunas(x,z),z,rr(-.9,.9),rr(-.24,.24),rr(-.34,.34),rr(1,1.45));t.huella(x,z,.15,.4)}
  for(const[x,z,ry,rx,e,m]of[[-2.35,-2.75,.35,-.42,.98,met],[2.9,-2.9,-.3,-.62,.86,met],[-4.3,-3.1,.5,-.3,1.05,met],[7.4,-3.1,-.7,-.5,1,viejo],[-8.2,-3.7,.6,-.7,1,viejo]]){t.en(x,dunas(x,z)+.3*e,z,{ry,rx,rz:rnd()*6,s:e},()=>escudo(t,m,neg));t.huella(x,z,.5*e,.5)}
  // estandartes de The Vow
  const telas=[],vuelan=[],emB=emblema(1024,640,true),emC=emblema(420,1024,false),tB=contraluz(new THREE.MeshStandardMaterial({map:emB,alphaMap:rasgada(512,320),alphaTest:.5,roughness:1,side:THREE.DoubleSide,bumpMap:T.cloth,bumpScale:.6}),.72),tC=contraluz(new THREE.MeshStandardMaterial({map:emC,alphaMap:T.torn,alphaTest:.5,roughness:1,side:THREE.DoubleSide}),.72);
  const asta=(x,z,h,rz)=>{t.en(x,dunas(x,z)-.2,z,{rz},()=>{t.pon(taper([V(0,0,0),V(.02,h*.5,0),V(0,h,0)],.045,.03,{seg:12,rad:7,rough:.04}),madera);t.pon(loft([[0,.03,.03],[.06,.05,.05],[.1,.02,.02],[.17,.06,.02],[.4,.002,.002]],'y',{seg:8,rows:16}),met,0,h-.02,0)});t.huella(x,z,.2,.5)};
  for(const[x,z,h,w,a,rz,f]of[[-3.95,-5.6,3.75,2.4,1.4,.05,0],[2.5,-7.4,4.05,2.3,1.35,-.06,2.1],[7.7,-8.4,4.5,2.7,1.6,.07,4.2]]){asta(x,z,h,rz);const b=mesh(bandera(w,a),tB,s,x-Math.sin(rz)*(h-.3),dunas(x,z)-.25+Math.cos(rz)*(h-.05),z);b.rotation.z=rz;b.castShadow=!LIGERO;b.frustumCulled=false;vuelan.push([b,f])}
  for(const[x,z,h]of[[-9.2,-4.6,3.7],[6.75,-4.1,3.5]]){asta(x,z,h,0);const y=dunas(x,z)+h-.62;t.pon(new THREE.CylinderGeometry(.026,.026,1.15,7),madera,x,y+.02,z+.05,0,0,Math.PI/2);const b=mesh(cloth(.46,.42,2.1,.45,.1,8,12,6),tC,s,x,y,z+.02);b.rotation.y=Math.PI;b.scale.z=-1;b.castShadow=false;telas.push([b,x+z,.2])}
  // arena que arrastra el viento
  bruma(s,tiempo,-18.5,2.4,46,6.5,[.6,.2,.06],.4,-.03);bruma(s,tiempo,-9.4,1.2,40,3.4,[.6,.235,.085],.5,-.16);bruma(s,tiempo,-6.2,.75,36,2,[.5,.2,.075],.42,-.3);bruma(s,tiempo,-2.9,.28,30,1,[.52,.22,.085],.5,-.6);
  glow(s,0xd8602c,15,-4.6,4.2,-24,.16).material.fog=false;
  return{fuegos:[],telas,llamas:[],piso:suelo,sombras:!LIGERO,anima:k=>{for(const[m,f]of vuelan)ondea(m,k,f)},prof:x=>1-.25*suav(7,14,Math.abs(x))}
}
LUGARES.sol={arena:{col:[.95,.5,.24],capas:[[-3.2,1.5,.34,.34],[-1.3,.85,.5,.3],[1.7,.7,.72,.26]]},arma:(...a)=>desierto(...a),seed:73,fog:0xb8552a,lejos:46,cielo:reflejos,luz:[0xffd6b4,0xff9448,0x9a86c8,0xff9a50],pi:3,
  fz:[1.25,7.2,1.7],pos:[,[-2,5.4,-11]],contra:1,mota:[340,.03,[1.7,.85,.3],1,.35,2.3]};
