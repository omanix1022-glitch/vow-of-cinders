// Taller de láminas: monta escenas con los modelos y lugares del juego y las fotografía junto con su profundidad.
// Lo mete herramientas/laminas.py dentro del juego abierto; no forma parte del juego.
window.Tl&&Tl.grupo.removeFromParent();
window.Tl=(()=>{
const W=2240,H=1000,pool={},grupo=new THREE.Group(),fue=new Particulas(7000,true,LLAMA_F),hum=new Particulas(2500,false),bri=new Particulas(3000,true);
let guard=null;const oscuro=new THREE.MeshStandardMaterial({color:0x0b0a0a,roughness:.85,metalness:.1});
const luces=[0,1,2,3].map(()=>new THREE.PointLight(0xffffff,0,12,1.6));
const mz=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'#include <common>\n#include <skinning_pars_vertex>\nvarying float z;void main(){\n#include <skinbase_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\n#include <project_vertex>\nz=-mvPosition.z;}',
  fragmentShader:'varying float z;void main(){float q=clamp(1./max(z,.25),0.,3.999)/4.*255.;gl_FragColor=vec4(floor(q)/255.,fract(q),0.,1.);}'});
const rz=new THREE.WebGLRenderTarget(W/4,H/4,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
const uso={};
// Un personaje: t tipo, x y z lugar, ry giro (0 mira a +x, -1.57 a la cámara, 1.57 de espaldas), clip y q cuadro de la captura, o st estado; neg: 1 silueta, 2 silueta con sus brasas, 3 gente del pueblo (de color tono), 4 sin luces propias
function actor(o){
  const k=o.t+(o.alt||0),n=uso[k]=(uso[k]??-1)+1;(pool[k]=pool[k]||[]);const a=pool[k][n]||(pool[k][n]=new Actor(o.t,o.alt||0)),m=maniqui(0,1,o.t);
  a.G.traverse(e=>{if(e.isMesh||e.isSprite||e.isLight){if(!e.userData.mo)e.userData.mo={m:e.material,v:e.visible};if(e.material)e.material=e.userData.mo.m;e.visible=e.userData.mo.v}});
  if(o.clip){MOVER[o.t].estados._l=[{c:o.clip,id:'_l',mece:[o.q,o.q],...(o.extra||{})}];m.st='_l'}else m.st=o.st||'idle';
  a.G.position.set(0,0,0);a.G.rotation.set(0,0,0);a.fresco=true;for(let i=0;i<70;i++){m.t=o.tt??i;a.actualizar(m,.016)}
  a.G.position.x+=o.x||0;a.G.position.y+=o.y||0;a.G.position.z+=o.z||0;a.G.rotation.y=o.ry||0;if(o.rz)a.G.rotation.z=o.rz;a.G.scale.setScalar(o.s||1);
  if(o.neg)a.G.traverse(e=>{if(!e.userData.mo)return;if(e.isLight){e.visible=false;return}const q=e.material;if(e.isSprite||q&&q.transparent&&q.blending===THREE.AdditiveBlending){if(o.neg!==2)e.visible=false;return}if(!q)return;
    if(o.neg>2){const f=q=>{const c=q.clone();if(c.emissive)c.emissive.set(0);if(o.tono){c.color.set(o.tono);c.onBeforeCompile=()=>{}}return c};e.material=Array.isArray(q)?q.map(f):f(q);return}
    if(o.neg===2&&q.emissive&&(q.emissiveMap||q.emissive.getHex()&&q.emissiveIntensity>.3)){const c=q.clone();c.color.multiplyScalar(.12);e.material=c;return}
    if(!q.alphaTest&&!q.alphaMap)e.material=oscuro;else{const c=q.clone();c.color.set(0x0b0a0a);if(c.emissive)c.emissive.set(0);e.material=c}});
  if(o.sinArma)a.G.traverse(e=>{if(e.userData.arma)e.visible=false});[a.m.sword,a.m.sword2].forEach(h=>{if(h)h.visible=!o.sinArma});(a.m.tambores||[]).forEach(h=>h.visible=!o.sinArma&&(o.clip||'m')[0]==='m');
  grupo.add(a.G);if(!o.sinSombra){const s=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1),new THREE.MeshBasicMaterial({map:texSombra,color:0,transparent:true,opacity:.75,depthWrite:false}));s.rotation.x=-1.571;s.position.set(o.x||0,(o.y||0)+.012,o.z||0);grupo.add(s)}return a}
// Deja lista el arma de un personaje aunque él no salga en la escena
const arma=t=>{(pool[t+0]=pool[t+0]||[])[0]||(pool[t+0][0]=new Actor(t,0))};
// Piezas sueltas con los materiales del juego
const fl={value:1},M={},mat=(n,o={})=>{const k=n+JSON.stringify(o);return M[k]||(M[k]=materia(n,{...o,fl}))};
function piezas(fn,prof=()=>1){const t=new Taller(),g=new THREE.Group();fn(t);t.fin(g,prof,null);grupo.add(g);return g}
const add=(m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{m.position.set(x,y,z);m.rotation.set(rx,ry,rz);grupo.add(m);return m};
const brillo=(c,s,x,y,z,op=.5)=>{const g=glow(grupo,0xffffff,s,x,y,z,op);g.material.color.setRGB(...c);return g};
// Fuego que ya lleva rato ardiendo, humo quieto y motas
const COLF=()=>[az(1,1.7),az(.24,.42),.05];
function fuego(x,y,z,an=.3,k=1,n=60,col=COLF){n=Math.ceil(n*.55);for(let i=0;i<n;i++){const u=Math.random()**1.35,v=az(.35,.8),j=fue.i,q=Math.sin(u*5+x*3)*an*.22*u,t=1-u*.62;fue.emite(x+q+az(-an,an)*(1-u)**.8*(.55+.45*Math.random()),y+u*k*1.3,z+az(-an,an)*.5,az(-.08,.08),az(.6,1.35)*k,0,col(),v,az(.1,.27)*k*t,{fin:.05*k,e:.08});fue.d[j*8]=v*(1-u*.85)}}
function humo(x,y,z,an,al,n,col,tam,a=.4){for(let i=0;i<n;i++)hum.emite(x+az(-an,an),y+az(0,al),z+az(-an,an)*.5,0,.05,0,col,9,az(.6,1.2)*tam,{fin:tam,a})}
function motas(n,col,tam,c){for(let i=0;i<n;i++)bri.emite(az(c[0],c[1]),az(c[2],c[3]),az(c[4],c[5]),az(-.1,.1),.1,0,col,9,az(.25,.8)*tam,{fin:tam*.5,e:.02})}
function letras(n,x,y,z,r,col=[1.9,1.05,4.4],k=.22){for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:RUNAS[i%6],color:new THREE.Color(...col).multiplyScalar(az(.35,1)),transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending})),a=az(0,6.28),q=r*Math.sqrt(az(.1,1));m.scale.setScalar(k*az(.6,1.3));add(m,x+Math.cos(a)*q,y+Math.sin(a)*q*.7,z+az(-r,r)*.6,0,az(-.5,.5),az(-.5,.5))}}
// Página del voto. arde = renglón que alguien cambió
const VOTO=['I write this in my own hand,','that the fire shall never die.','Let the winter be held beneath the ice,','and its keeper be the chain.','Let twelve stand before the flame.','When they fall, let twelve more stand.','Let it warm the hearth and the hall.','Let it ask for no more than it is given,','and give back no more than it is asked.','Let no king put it out,','nor any knight, nor any winter.','Signed with a face.'],CAMBIO=8,LINEA='and let it burn away all that is sick.';
function hoja({texto=VOTO,arde=-1,cambio='',firma=true,tam=54}={}){
  const w=1024,h=1400,pinta=(g,luz)=>{g.font=tam+'px Gotica';g.textAlign='left';texto.forEach((l,i)=>{const q=i===arde;if(luz&&!q||!l)return;g.save();g.translate(110,190+i*92);g.rotate(Math.sin(i*7)*.004);g.fillStyle=luz?'#fff':q?'#ff7a20':'#24140c';if(luz){g.shadowColor='#fff';g.shadowBlur=26}g.fillText(q&&cambio?cambio:l,0,0,810);g.restore()})};
  const c=canvasTex(w,h,g=>{g.fillStyle='#b89a66';g.fillRect(0,0,w,h);blotch(g,w,h,150,20,190,.3,['92,60,28','232,208,150','120,84,44','60,36,16']);const q=g.createRadialGradient(w/2,h/2,300,w/2,h/2,900);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(30,14,4,.85)');g.fillStyle=q;g.fillRect(0,0,w,h);
    g.strokeStyle='#5a1c10';g.lineWidth=5;g.strokeRect(62,72,w-124,h-150);g.lineWidth=2;g.strokeRect(74,84,w-148,h-174);pinta(g,false);
    if(firma){g.strokeStyle='rgba(36,20,12,.6)';g.lineWidth=4;g.beginPath();g.ellipse(800,1220,44,60,.1,0,7);g.stroke();g.beginPath();g.moveTo(778,1212);g.lineTo(792,1210);g.moveTo(808,1210);g.lineTo(822,1212);g.stroke()}},true);
  const g=new THREE.PlaneGeometry(1,1.37,24,30),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i);P.setZ(i,.05*x*x+.015*Math.sin(y*4+x*2)+(Math.abs(x)>.42&&y<-.5?.45*(Math.abs(x)-.42):0))}g.computeVertexNormals();
  const o=new THREE.Group(),m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:c,roughness:.95,side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;o.add(m);
  if(arde>=0){const b=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:canvasTex(w,h,q=>pinta(q,true)),color:new THREE.Color(3.4,.95,.16),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));b.position.z=.004;b.renderOrder=4;o.add(b)}
  grupo.add(o);return o}
const metal=(c,r=.38)=>new THREE.MeshStandardMaterial({color:c,metalness:.85,roughness:r,bumpMap:T.metalBump,bumpScale:1});
function corona(){const g=new THREE.Group(),m=metal(0x9a7434),p=(ge,x,y,z,rx=0,ry=0,rz=0)=>{const q=new THREE.Mesh(ge,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.castShadow=true;g.add(q)};m.side=THREE.DoubleSide;
  p(new THREE.TorusGeometry(.16,.018,8,36),0,0,0,1.571);p(new THREE.CylinderGeometry(.166,.158,.07,36,1,true),0,.035,0);p(new THREE.TorusGeometry(.166,.012,8,36),0,.07,0,1.571);for(let i=0;i<9;i++){const a=i/9*6.283,l=i%3?.12:.22;p(new THREE.ConeGeometry(.024,l,4),Math.sin(a)*.166,.07+l/2,Math.cos(a)*.166,.12*Math.cos(a),0,-.12*Math.sin(a))}return g}
function coronaEspadas(){const g=new THREE.Group(),m=metal(0x7d766c,.42),h=new THREE.Shape([[-.02,0],[.02,0],[.018,.2],[0,.27],[-.018,.2]].map(p=>new THREE.Vector2(...p)));
  for(const y of[0,.05]){const a=new THREE.Mesh(new THREE.TorusGeometry(.17,.02,7,30),m);a.rotation.x=1.571;a.position.y=y;g.add(a)}
  for(let i=0;i<11;i++){const a=i/11*6.283,e=new THREE.Mesh(new THREE.ExtrudeGeometry(h,{depth:.008,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1}),m);e.position.set(Math.sin(a)*.17,.03,Math.cos(a)*.17);e.rotation.set(.16*Math.cos(a),a,-.16*Math.sin(a)+Math.sin(i*5)*.08);e.scale.y=.75+.5*azar3(i,1,2);e.castShadow=true;g.add(e)}return g}
function limpia(){
  for(const k in uso)delete uso[k];while(grupo.children.length)grupo.remove(grupo.children[0]);for(const p of[fue,hum,bri,esc.fx.luz,esc.fx.humo,esc.fx.fuego])for(let i=0;i<p.n;i++)p.d[i*8]=0;for(const l of[...esc.fx.letras,...esc.fx.crist,...esc.fx.suelos]){l.v=0;l.m.visible=false}
  if(guard){const{e,fog,i,bg,oc}=guard;e.s.fog.color.copy(fog.color);e.s.fog.near=fog.near;e.s.fog.far=fog.far;e.s.background=bg;e.luces.forEach((l,k)=>l.userData.i=i[k]);guard.ci.forEach(([m,c])=>m.material.color.copy(c));oc.forEach(o=>o.visible=true)}}
// o: {lugar,cam,mira,fov,gira,luz:[factor de cada luz del lugar],fog:[color,cerca,lejos],puntos:[[color,fuerza,x,y,z,alcance]],pon(),oculta(malla),t}
function escena(o){
  limpia();esc.usar(o.lugar,[]);const e=esc.act;guard={e,fog:e.s.fog.clone(),i:e.luces.map(l=>l.userData.i),bg:e.s.background,oc:[],ci:[]};
  if(o.fog){e.s.fog.color.set(o.fog[0]);e.s.background=new THREE.Color(o.fog[0]);if(o.fog[1])e.s.fog.near=o.fog[1];if(o.fog[2])e.s.fog.far=o.fog[2]}
  if(o.luz)e.luces.forEach((l,k)=>l.userData.i*=o.luz[k]??1);
  if(o.cielo)e.s.traverse(m=>{if(m.isMesh&&m.material.isMeshBasicMaterial&&m.position.z<-20){guard.ci.push([m,m.material.color.clone()]);m.material.color.multiply(new THREE.Color(...o.cielo))}});
  e.s.children.forEach(m=>{if(m===grupo||!m.visible)return;let p=false;m.traverse(q=>{if(q.isSkinnedMesh)p=true});if(p){m.visible=false;guard.oc.push(m)}}); // los peleadores del juego
  if(o.oculta)e.s.children.forEach(m=>{if(m!==grupo&&m.visible&&!m.isLight&&o.oculta(m)){m.visible=false;guard.oc.push(m)}});
  e.s.add(grupo);grupo.add(fue.m,hum.m,bri.m,...luces);luces.forEach((l,k)=>{const p=(o.puntos||[])[k];l.intensity=0;if(p){l.color.set(p[0]);l.intensity=p[1];l.position.set(p[2],p[3],p[4]);l.distance=p[5]||10}});
  seed=o.seed||77;const c=esc.cam;c.fov=o.fov||30;esc.osc=esc.sac=esc.ab=esc.apaga=0;esc.fl[3]=0;esc.cx=o.mira[0];
  esc.t=o.t||12;for(let i=0;i<24;i++){e.tick(esc.t+i*.05,.05,esc.fx);esc.fx.paso(.03)}if(o.sinFuego)for(let i=0;i<esc.fx.fuego.n;i++)esc.fx.fuego.d[i*8]=0;
  if(o.pon)o.pon();c.position.set(...o.cam);c.up.set(Math.sin(o.gira||0),Math.cos(o.gira||0),0);c.lookAt(...o.mira);for(const p of[fue,hum,bri])p.paso(.0001);
}
function foto(o){
  escena(o);const r=esc.r;r.setPixelRatio(1);r.setSize(W,H,false);esc.rt.setSize(W,H);esc.bl.forEach((p,i)=>p.forEach(t=>t.setSize(W>>i+1,H>>i+1)));esc.cam.aspect=W/H;esc.cam.updateProjectionMatrix();
  bri.m.visible=esc.fx.luz.m.visible=false;esc.act.s.traverse(m=>{if(m.material&&m.material.isPointsMaterial)m.visible=false}); // lo que flota lo pone el vídeo, en movimiento
  esc.dibujar(.001);esc.dibujar(.001);const img=r.domElement.toDataURL('image/jpeg',.95);
  const s=esc.act.s,oc=[],bg=s.background;s.traverse(m=>{if(m.visible&&(m.isSprite||m.isPoints||(m.isMesh&&[].concat(m.material).some(k=>k.transparent||k.blending===THREE.AdditiveBlending)))){m.visible=false;oc.push(m)}});
  s.overrideMaterial=mz;s.background=new THREE.Color(0);r.setRenderTarget(rz);r.render(s,esc.cam);s.overrideMaterial=null;s.background=bg;oc.forEach(m=>m.visible=true);const w=W/4,h=H/4,b=new Uint8Array(w*h*4);r.readRenderTargetPixels(rz,0,0,w,h,b);r.setRenderTarget(null);
  let z='';for(let y=h-1;y>=0;y--)for(let x=0;x<w;x++){const i=(y*w+x)*4;z+=String.fromCharCode(b[i],b[i+1])}return JSON.stringify([img.split(',')[1],btoa(z),w,h,o.tono||''])}
return{actor,arma,piezas,mat,add,brillo,fuego,humo,motas,letras,hoja,corona,coronaEspadas,metal,foto,grupo,VOTO,CAMBIO,LINEA}})();
