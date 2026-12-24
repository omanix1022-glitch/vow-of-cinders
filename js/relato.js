// Los vídeos de la historia: láminas pintadas (laminas/<video>.js) con fondo y frente que se mueven por separado, brasas y narrador (voz/<video>.ogg).
// Qué se dice y cuándo está en js/voces.js. Las láminas se cargan solo cuando hacen falta.
const Relato={
  datos:{},pide:{},activo:false,musica:'titulo',vistos:new Set((()=>{try{return JSON.parse(localStorage.getItem('juramento-vistos'))||[]}catch(e){return[]}})()),
  llega(v,l){this.datos[v]=l},
  carga(v){return this.pide[v]||(this.pide[v]=new Promise(ok=>{const s=document.createElement('script');s.src='laminas/'+v+'.js';s.onload=()=>{s.remove();ok(this.datos[v]||[])};s.onerror=()=>{s.remove();delete this.pide[v];ok([])};document.head.append(s)}))},

  // al: qué sigue. musica: pista de fondo. quien: guerrero que juega (el juramento toma su forma)
  ver(v,{al,musica='titulo',quien}={}){
    cerrar();$('carga')?.remove();$('elige').hidden=true;$('hud').hidden=true;$('grande').classList.remove('va');clearTimeout(J.tV);J.sim=null;J.estado='relato';J.toque=false;Entrada.limpiar();
    this.arma();this.v=v;this.al=al;this.musica=musica;this.activo=true;this.t=-.6;this.salta=0;this.sale=0;this.sub='';this.L=null;this.g=VOCES[v];
    const I=$('intro');I.className='capa voz';I.innerHTML='<p></p><small></small>';I.hidden=false;
    const a=this.a=new Audio('voz/'+v+'.ogg');a.preload='auto';a.volume=Sonido.vVoz;this.tocando=false;
    this.carga(v).then(async l=>{
      l=l.filter(e=>!/^voto_/.test(e.n)||e.n==='voto_'+quien);
      const R=await Promise.all(l.map(async(e,i)=>{try{const[a,z]=await Promise.all([this.textura(e.i),this.textura(e.z)]);return{t:e.t,a,z,m:this.motas(a.image),c:this.CAMARA[(i*2+v.length)%5]}}catch(x){return null}}));
      const B=R.filter(Boolean);if(this.a!==a||!this.activo)return B.forEach(this.tira);this.L=B;if(!B.length)this.termina();
    });
  },
  async textura(b){const i=new Image();i.src='data:image/webp;base64,'+b;await i.decode();const t=new THREE.Texture(i);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t},
  tira(l){l.a.dispose();l.z.dispose()},
  // El color de lo que flota sale del cuadro: brasas que suben con el fuego, nieve o polvo que caen en lo demás
  motas(i){
    const c=document.createElement('canvas');c.width=16;c.height=8;const x=c.getContext('2d');x.drawImage(i,0,0,16,8);const d=x.getImageData(0,0,16,8).data;
    let r=1,g=1,b=1;for(let k=0;k<d.length;k+=4){const w=Math.max(d[k],d[k+1],d[k+2])/255;r+=d[k]*w;g+=d[k+1]*w;b+=d[k+2]*w}
    const m=Math.max(r,g,b);return r===m&&b<r*.62&&g<r*.86?[1,.5,.16,1]:[.35+.65*r/m,.35+.65*g/m,.35+.65*b/m,-.35];
  },
  // De dónde a dónde va la cámara en cada lámina: x, y, acercamiento, hondura
  CAMARA:[[[0,-.008,1.05,0],[0,.008,1.15,.11]],[[-.032,0,1.08,.02],[.032,.004,1.08,.03]],[[.01,-.035,1.1,.03],[-.01,.03,1.08,.05]],[[.032,.01,1.1,.03],[-.032,0,1.07,.02]],[[.012,.006,1.16,.12],[-.012,0,1.05,.01]]],
  arma(){
    if(this.m)return;this.esc=new THREE.Scene();const v4=()=>({value:new THREE.Vector4()}),n=()=>({value:null});
    this.m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:QUAD_V,uniforms:{a:n(),az:n(),b:n(),bz:n(),ca:v4(),cb:v4(),ma:v4(),mb:v4(),k:{value:0},t:{value:0},luz:{value:0},e:{value:new THREE.Vector2()}},fragmentShader:`
#define PASOS ${LIGERO?10:18}
varying vec2 u;uniform sampler2D a,az,b,bz;uniform vec4 ca,cb,ma,mb;uniform float k,t,luz;uniform vec2 e;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
// Lo cercano se mueve más que lo lejano: se baja desde el frente hasta tocar la primera superficie
vec3 ve(sampler2D i,sampler2D z,vec2 q,vec4 c,vec4 m){
  vec2 p=(q-.5)/c.z,s,s0=p+.5;float d=1.,d0=1.,e0=0.;for(int j=0;j<=PASOS;j++){d=1.-float(j)/float(PASOS);s=.5+p*(1.-c.w*(d-.4))+c.xy*(d-.4);float g=texture2D(z,s).r-d;if(g>=0.){s=mix(s,s0,j>0?g/(g-e0):0.);break;}s0=s;e0=g;}
  s=clamp(s,.002,.998);vec3 o=texture2D(i,s).rgb;
  float f=smoothstep(.8,1.,o.r)*smoothstep(.42,.72,o.g)*smoothstep(.06,.3,o.r-o.b)*step(0.,m.w); // la llama tiembla
  s+=f*.0045*(vec2(n(vec2(s.x*26.,s.y*18.-t*2.4)),n(vec2(s.x*22.+9.,s.y*16.-t*2.1)))-.5);o=texture2D(i,clamp(s,.002,.998)).rgb;
  float w=m.w>0.?.09:.03;return o*(1.+w*(n(vec2(t*3.1,1.))-.5)*2.*smoothstep(.1,.7,o.r)+f*.12*(n(vec2(t*7.,s.x*5.))-.5));}
vec3 flota(vec2 q,vec4 m,vec2 c){
  float o=0.;for(int i=0;i<${LIGERO?2:3};i++){float l=float(i),z=3.4+l*2.6;vec2 g=vec2(q.x*2.24,q.y)*z+c*z*(1.4-l*.4);
    g.y-=t*m.w*(.55+l*.12);g.x+=sin(t*.35+l*2.)*.35;vec2 I=floor(g),f=fract(g)-.5;float r=h(I+l*17.3);if(r<.7)continue;
    f-=(vec2(h(I+3.1),h(I+7.7))-.5)*.6;float d=length(f)/z,R=.0016+.0032*h(I+1.9);o+=(smoothstep(R,R*.3,d)*.8+exp(-d/R*.9)*.16)*(.45+.55*sin(t*(1.+r*2.)+r*40.));}
  return m.rgb*max(o,0.);}
void main(){
  vec2 v=vec2(u.x,(u.y-.11)/.78),q=.5+(v-.5)*e;vec3 o=k<1.?ve(a,az,q,ca,ma)+flota(q,ma,ca.xy):vec3(0.);if(k>0.)o=mix(o,ve(b,bz,q,cb,mb)+flota(q,mb,cb.xy),k);
  vec2 r=v-.5;o*=1.-dot(r,r)*.55;o+=(h(u*917.+fract(t))-.5)*.028;gl_FragColor=vec4(max(o,0.)*luz*step(abs(v.y-.5),.5),1.);}`});
    const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.m);q.frustumCulled=false;this.esc.add(q);
  },
  // Un botón avisa y el segundo salta. Si ya se vio entero, basta con uno
  boton(){
    if(!this.L||this.sale)return;if(this.vistos.has(this.v)||this.salta>0){this.sale=1;return}
    this.salta=3;const s=$('intro').querySelector('small');s.textContent=Tactil.on?'Tap again to skip':'Press again to skip';s.classList.add('va');
  },
  quieta(){if(this.activo)this.a.pause()},
  largo(){return this.g.d+(/_fin$/.test(this.v)?1.6:.3)},
  cuadro(dt){
    const g=this.g,a=this.a,f=this.largo();
    if(!this.L){esc.r.setRenderTarget(null);esc.r.setClearColor(0x050505,1);esc.r.clear();return}
    this.t+=dt;
    if(this.t>=0&&a.paused&&!a.ended&&!a.error&&!this.tocando&&this.t<g.d-.5&&!this.sale&&Sonido.despierto()){this.tocando=true;a.play().catch(()=>{}).then(()=>{this.tocando=false})}
    if(!a.paused&&a.readyState>2&&a.currentTime>0){const e=a.currentTime-this.t;this.t+=Math.abs(e)>.35?e:e*.08} // la voz lleva el compás
    if(this.salta>0&&(this.salta-=dt)<=0)$('intro').querySelector('small').classList.remove('va');
    if(this.sale)this.sale+=dt*2.4;a.volume=Math.max(0,Math.min(1,Sonido.vVoz*(this.sale?2-this.sale:1)));
    const t=this.t,s=g.l.flatMap(l=>l.s).find(s=>t>=s[0]-.12&&t<s[1]+.2),x=s&&!this.sale?s[2]:'';
    if(x!==this.sub){this.sub=x;const p=$('intro').querySelector('p');p.textContent=x;p.style.animation='none';void p.offsetWidth;p.style.animation=''}
    if(t>=f&&!this.sale){this.vistos.add(this.v);try{localStorage.setItem('juramento-vistos',JSON.stringify([...this.vistos]))}catch(e){}return this.termina()}
    if(this.sale>=2)return this.termina();
    this.dibuja(t,f);
  },
  dibuja(t,f){
    const L=this.L,U=this.m.uniforms,F=1.1,lim=v=>Math.max(0,Math.min(1,v));let i=0;while(i<L.length-1&&t>=L[i+1].t)i++;
    const pon=(l,n)=>{const w=L[n],fin=n<L.length-1?L[n+1].t+F:f,q=lim((t-w.t)/(fin-w.t)),r=q+(q*q*(3-2*q)-q)*.45,[c,d]=w.c;U[l].value=w.a;U[l+'z'].value=w.z;U['c'+l].value.set(...c.map((v,k)=>v+(d[k]-v)*r));U['m'+l].value.set(...w.m)};
    const k=i?lim((t-L[i].t)/F):1;pon('b',i);pon('a',Math.max(0,i-1));U.k.value=k*k*(3-2*k);U.t.value=t+20;
    U.luz.value=lim((t+.5)/1.4)*lim((f-t)/(/_fin$/.test(this.v)?2:.8))*(this.sale?lim(2-this.sale):1);
    const w=innerWidth/innerHeight/.78/(1600/714);U.e.value.set(Math.min(1,w),Math.min(1,1/w));
    const s=L[i+1];if(s&&!s.ya&&k===1){s.ya=true;esc.r.initTexture(s.a);esc.r.initTexture(s.z)} // la siguiente sube antes de hacer falta
    esc.r.setRenderTarget(null);esc.r.render(this.esc,esc.qc);
  },
  termina(){
    this.activo=false;this.a.pause();(this.L||[]).forEach(this.tira);const U=this.m.uniforms;for(const k of['a','az','b','bz'])U[k].value=null;this.L=null;
    const I=$('intro');I.hidden=true;I.innerHTML='';I.className='capa';delete this.datos[this.v];delete this.pide[this.v];const al=this.al;this.al=null;if(al)al();
  },
};
