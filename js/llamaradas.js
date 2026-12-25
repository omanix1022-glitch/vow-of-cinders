// Fuego simulado, explosiones, humo y polvo de los paquetes de efectos (js/vfx.js), y los reflejos del piso y de las armaduras.
// js/vfx.js no está en el repositorio (ver herramientas/efectos.py): sin él, FX es null y quedan los efectos dibujados por fórmula.

const FX=typeof VFX==='undefined'?null:{};
if(FX)for(const n in VFX){const t=FX[n]=textura(VFX[n]);t.flipY=true;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=1}
const RELOJ={value:0}; // segundos, el mismo para todas las llamas

/* ---------- la llama: 80 cuadros que se repiten sin salto ---------- */
// q: 0 a 1 dentro del cuadro; f: cuadro, con decimales. brasa() da color por calor: borde oscuro, corazón casi blanco
const LIBRO=`uniform sampler2D tLl;
vec2 cel(vec2 q,float f){f=mod(floor(f),80.);return vec2((mod(f,16.)+clamp(q.x,.02,.98))/16.,(4.-floor(f/16.)+clamp(q.y,.01,.99))/5.);}
vec2 llama(vec2 q,float f){vec2 a=cel(q,f),b=cel(q,f+1.);return mix(vec2(texture2D(tLl,a).r,textureLod(tLl,a,3.).r),vec2(texture2D(tLl,b).r,textureLod(tLl,b,3.).r),fract(f));}
vec4 brasa(vec3 c,float v,float d){float a=smoothstep(0.,.45,v);return vec4(c*mix(vec3(.5,.24,.14),vec3(1.5,1.9,2.2),d*d)*a*.85,a*.6);}`;
const PREMUL={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor};
// Siempre de pie y de cara a la cámara, aunque cuelgue de una mano. Si vuela, se inclina hacia atrás cuando la mueven
const planoLlama=new THREE.PlaneGeometry(1,1).translate(0,.5,0);
function mecha(padre,x,y,z,alto,col,o={}){
  const u={tLl:{value:FX.llama},tm:RELOJ,c:{value:new THREE.Vector3(...col)},f0:{value:Math.random()*80},v:{value:1},op:{value:o.op||1},tam:{value:new THREE.Vector2((o.ancho||.42)*alto,alto)},inc:{value:new THREE.Vector2()},cerca:{value:o.cerca||0},esp:{value:Math.random()<.5?-1:1}};
  const m=new THREE.Mesh(planoLlama,new THREE.ShaderMaterial({uniforms:u,...PREMUL,
    vertexShader:'uniform vec2 tam,inc;uniform float cerca,esp;varying vec2 q;void main(){q=vec2(.5+(uv.x-.5)*esp,uv.y);float e=length(modelMatrix[1].xyz);vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=(position.xy*tam+inc*uv.y*uv.y)*e;c.z+=cerca;gl_Position=projectionMatrix*c;}',
    fragmentShader:LIBRO+'uniform vec3 c;uniform float f0,tm,v,op;varying vec2 q;void main(){vec2 l=llama(q,f0+tm*34.);float g=1.-v,k=max(0.,l.x-g*(.35+q.y))*smoothstep(0.,.07,q.y+v*.02);gl_FragColor=brasa(c,k,clamp(l.y*1.25-q.y*.75-g*.5,0.,1.))*op;}'}));
  m.position.set(x,y,z);m.frustumCulled=false;m.renderOrder=o.orden||5;padre.add(m);m.u=u;
  if(o.vuela){
    const p=new THREE.Vector3(),w=new THREE.Vector3(),i=u.inc.value;let t=-1;
    m.onBeforeRender=()=>{
      const d=RELOJ.value-t;if(!d)return;w.setFromMatrixPosition(m.matrixWorld);
      if(d>0&&d<.2){const k=Math.min(1,d*9),l=u.tam.value.y*.8;i.x+=(limita((p.x-w.x)/d*.09,-l,l)-i.x)*k;i.y+=(limita((p.y-w.y)/d*.06,-l*.6,l*.4)-i.y)*k}
      p.copy(w);t=RELOJ.value;m.material.uniformsNeedUpdate=true;
    };
  }
  return m;
}
// Brasero: una llama grande detrás y otras más bajas delante
function hoguera(s,x,y,z,k,verde){const c=verde?[.42,1.15,.07]:[1.35,.36,.05];for(const[dx,dz,h,a]of[[0,0,1.5,.5],[.07,.12,1.02,.6],[-.1,.1,.86,.6]])mecha(s,x+dx*k,y-.06,z+dz,h*k,c,{ancho:a,orden:2}).layers.enable(1)}

/* ---------- partículas con dibujo ---------- */
// iTam.z: clase (0 polvo, 1 voluta, 2 piedra) más el azar de cada una, que elige dibujo y giro
const LLAMA_V=`attribute vec3 iPos,iVel;attribute vec4 iCol;attribute vec3 iTam;varying vec4 vC;varying vec2 vU;varying float vS;
void main(){vC=iCol;vS=fract(iTam.z)*80.;vU=position.xy*.5+.5;vec4 c=viewMatrix*vec4(iPos,1.);vec2 d=(viewMatrix*vec4(iVel,0.)).xy;float l=length(d);d=l>.001?d/l:vec2(0.,1.);
c.xy+=d*position.x*(iTam.x*1.7+l*iTam.y*1.5)+vec2(-d.y,d.x)*position.y*iTam.x*1.05;gl_Position=projectionMatrix*c;}`;
const LLAMA_LF=LIBRO+`uniform float tm;varying vec4 vC;varying vec2 vU;varying float vS;
void main(){vec2 q=vec2(vU.y,vU.x),l=llama(q,vS+tm*38.);float g=1.-vC.a,k=max(0.,l.x-g*(.25+q.y*.8))*smoothstep(0.,.18,q.y);gl_FragColor=brasa(vC.rgb,k,clamp(l.y*1.2-q.y*.6-g*.45,0.,1.))*min(1.,vC.a*2.);}`;
const HUMO_V=`uniform float tm;attribute vec3 iPos;attribute vec4 iCol;attribute vec3 iTam;varying vec4 vC;varying vec2 vU;varying float vK;
void main(){vC=iCol;vK=floor(iTam.z);float s=fract(iTam.z),n=floor(s*16.),r=fract(s*91.7),a=vK>1.5?r*6.28+tm*(r-.5)*16.:vK>.5?r*6.28+tm*(r-.5)*.8:(r-.5)*1.4;
vec2 p=position.xy*mat2(cos(a),-sin(a),sin(a),cos(a));vec4 c=viewMatrix*vec4(iPos,1.);c.xy+=p*iTam.x*(vK>1.5?1.7:1.35);gl_Position=projectionMatrix*c;
vec2 q=position.xy*.485+.5;vU=vec2((mod(n,8.)+q.x)/8.,(5.-vK*2.-floor(n/8.)+q.y)/6.);}`;
const HUMO_F=`uniform sampler2D tHu;varying vec4 vC;varying vec2 vU;varying float vK;
void main(){float v=texture2D(tHu,vU).r;if(vK>1.5){gl_FragColor=vec4(vC.rgb*(.25+2.*v*v),smoothstep(.05,.16,v)*min(1.,vC.a*2.));return;}
v=max(0.,v-(1.-vC.a)*.12);gl_FragColor=vec4(vC.rgb*(.5+1.1*v),vC.a*min(1.,v*(vK>.5?2.1:1.35)));}`;

/* ---------- explosiones, brotes de fuego y placas ---------- */
// calor en rojo, luz en verde, densidad en azul: el fuego suma y el humo tapa
const BOOM_F=`uniform sampler2D t;uniform vec3 c,hu;uniform float u,op;varying vec2 q;
vec3 cel(float f){f=min(63.,floor(f));return texture2D(t,vec2((mod(f,8.)+clamp(q.x,.01,.99))/8.,(7.-floor(f/8.)+clamp(q.y,.01,.99))/8.)).rgb;}
void main(){float f=(1.-pow(u,1.35))*62.;vec3 s=mix(cel(f),cel(f+1.),fract(f));float g=1.-u,d=clamp((s.b-g*.42)/.6,0.,1.)*min(1.,s.b*4.)*min(1.,u*5.),k=clamp(s.r-g*.25,0.,1.),m=max(c.r,max(c.g,c.b));
vec3 cal=mix(c,vec3(m),.4),cue=mix(mix(c*c/m,c,min(1.,k*1.8)),cal,clamp(k*2.2-1.1,0.,1.)),fue=cue*pow(k,1.1)*1.5+cal*k*k*k*.55;
float h=d*op*(1.-min(1.,k*2.5));gl_FragColor=vec4(fue*d+(hu*(.25+.9*s.g)+c*k*.25)*h,max(h,d*.4*min(1.,k*3.)));}`;
// Placa: un dibujo de la hoja "varios". 0 quemadura, 1 ola de polvo, 2 y 3 piedra que revienta, 4 y 5 soles, 6 y 7 llamaradas
const PLACA_F='uniform sampler2D t;uniform vec3 c;uniform float u,n,op;varying vec2 q;void main(){float v=texture2D(t,vec2((mod(n,4.)+clamp(q.x,.01,.99))/4.,(1.-floor(n/4.)+clamp(q.y,.01,.99))/2.)).r,g=1.-u;v=max(0.,v-g*.45)*min(1.,u*3.);gl_FragColor=vec4(c*v*(.5+v),v*op);}';
const PLANO_V='varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
class Llamaradas{
  constructor(g){
    const pl=new THREE.PlaneGeometry(1,1),nuevo=(tx,fr,un)=>{const m=new THREE.Mesh(pl,new THREE.ShaderMaterial({uniforms:{t:{value:tx},c:{value:new THREE.Vector3()},u:{value:0},op:{value:0},...un},vertexShader:PLANO_V,fragmentShader:fr,side:THREE.DoubleSide,...PREMUL}));m.renderOrder=5;g.add(m);return m};
    const pila=(n,fn)=>Array.from({length:n},()=>{const m=fn();m.visible=false;m.frustumCulled=false;return{m,v:0,t:1,e:0}});
    this.b=pila(12,()=>nuevo(FX.boom,BOOM_F,{hu:{value:new THREE.Vector3()}}));
    this.f=pila(18,()=>mecha(g,0,0,0,1,[1,1,1]));
    this.p=pila(16,()=>nuevo(FX.varios,PLACA_F,{n:{value:0}}));
  }
  toma(l,vida,espera){const d=l.find(d=>d.v<=0)||l.reduce((a,b)=>a.v<b.v?a:b);d.v=d.t=vida;d.e=espera;d.m.visible=false;return d}
  // espera: segundos hasta que aparece, para escalonar varios
  boom(x,y,tam,col,vida=.7,{z=.2,espera=0,humo=.55,hu=[.09,.08,.075]}={}){const d=this.toma(this.b,vida,espera),u=d.m.material.uniforms;d.y=y;d.k=tam;d.m.position.set(x,y,z);d.m.rotation.z=az(-.5,.5);u.c.value.set(...col);u.hu.value.set(...hu);u.op.value=humo}
  brote(x,alto,col,vida=.55,{y=0,z=.1,espera=0,ancho=.46}={}){const d=this.toma(this.f,vida,espera),u=d.m.u;d.k=alto;d.a=ancho;d.m.position.set(x,y-.03,z);u.c.value.set(...col);u.f0.value=Math.random()*80}
  placa(n,x,y,tam,col,vida,{piso=false,op=0,z=.25,crece=.5,gira=true,espera=0,dir=1}={}){
    const d=this.toma(this.p,vida,espera),m=d.m,u=m.material.uniforms;d.k=tam;d.c=crece;d.d=dir;m.position.set(x,piso?.02:y,z);m.rotation.set(piso?-Math.PI/2:0,0,gira?az(0,6.28):0);
    m.renderOrder=piso?2:6;m.layers.set(0);if(!piso)m.layers.enable(1);u.c.value.set(...col);u.n.value=n;u.op.value=op}
  paso(dt){
    const va=(l,fn)=>{for(const d of l){if(d.v<=0)continue;if(d.e>0){d.e-=dt;continue}d.v-=dt;d.m.visible=d.v>0;fn(d,Math.max(0,d.v/d.t))}};
    va(this.b,(d,u)=>{d.m.material.uniforms.u.value=u;d.m.scale.setScalar(d.k*1.35);d.m.position.y=d.y+(1-u)*d.k*.12});
    va(this.f,(d,u)=>{const s=Math.min(1,(1-u)*4.5);d.m.u.v.value=Math.min(1,u*1.7);d.m.u.tam.value.set(d.k*d.a*(.75+.25*s),d.k*(.35+.65*Math.sin(s*1.57)))});
    va(this.p,(d,u)=>{d.m.material.uniforms.u.value=u;const k=d.k*(1-d.c*u*u);d.m.scale.set(k*d.d,k,1)});
  }
}

/* ---------- reflejos ---------- */
// El piso devuelve a los peleadores y al fuego: se dibujan otra vez desde debajo, a media resolución y sin el escenario (capa 1)
const ESPEJO={t:{value:null},m:{value:new THREE.Matrix4()},k:{value:0}};
const ESPEJO_G='uniform sampler2D tEsp;uniform mat4 uEsp;uniform float uEk;vec4 vEsp=vec4(0.);\n';
const ESPEJO_C=`
  if(uEk>0.){vec4 ep=uEsp*vec4(vMun+vec3(wn.x,0.,wn.z)*.16,1.);vec2 eu=ep.xy/ep.w,ed=vec2(.0022,.0055)*(.35+2.2*roughnessFactor);float el=1.+roughnessFactor*2.;
  vec4 er=(textureLod(tEsp,eu,el)*2.+textureLod(tEsp,eu+ed,el)+textureLod(tEsp,eu-ed,el)+textureLod(tEsp,eu+ed*vec2(-1.,1.9),el)+textureLod(tEsp,eu+ed*vec2(1.,-1.9),el))/6.;
  float em=uEk*mix(1.,.38,smoothstep(.35,.9,roughnessFactor))*min(.95,.3+1.1*pow(1.-max(0.,-v.y),3.));vEsp=vec4(min(er.rgb*1.5,vec3(3.)),er.a*.8)*em;}`;
const ESPEJO_F='outgoingLight=outgoingLight*(1.-vEsp.a)+vEsp.rgb;\n#include <opaque_fragment>'; // después de la luz: el reflejo tapa los brillos que quedan detrás del peleador
class Espejo{
  constructor(){this.rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true});this.cam=new THREE.PerspectiveCamera();this.cam.layers.set(1);ESPEJO.t.value=this.rt.texture;this.m=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)}
  medir(W,H){this.rt.setSize(Math.max(2,W>>1),Math.max(2,H>>1))}
  dibujar(r,s,cam,mira){
    const c=this.cam;c.fov=cam.fov;c.aspect=cam.aspect;c.near=cam.near;c.far=cam.far;c.updateProjectionMatrix();c.position.set(cam.position.x,-cam.position.y,cam.position.z);c.lookAt(mira.x,-mira.y,mira.z);c.updateMatrixWorld();
    ESPEJO.m.value.copy(this.m).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    const f=s.background,a=r.shadowMap.autoUpdate;s.background=null;r.shadowMap.autoUpdate=false;r.setClearColor(0,0);r.setRenderTarget(this.rt);r.clear();r.render(s,c);s.background=f;r.shadowMap.autoUpdate=a;
  }
}
// Lo que devuelven las armaduras: el lugar de verdad, visto desde el centro, más los focos de estudio que marcan los bordes
function reflejoDe(r,s,[calor,frio]){
  const g=new THREE.Group(),q=(c,i,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide,fog:false}));m.position.set(x,y,z);m.lookAt(0,1.2,0);g.add(m)};
  q(frio,5,3,1.5,0,4.8,.6);q(calor,8,.8,3,-3.6,1.9,.6);q(frio,5,.7,3,3.6,2.4,-1.2);q(0x8a8078,1.5,3.6,1.8,.6,2.4,4.2);q(calor,2.2,.25,2.6,2.6,1.7,2.9);
  s.add(g);const rt=new THREE.WebGLCubeRenderTarget(LIGERO?128:256,{type:THREE.HalfFloatType}),c=new THREE.CubeCamera(.1,60,rt);c.position.set(0,1.2,0);s.add(c);c.update(r,s);s.remove(c,g);
  const p=new THREE.PMREMGenerator(r),t=conDueno(p.fromCubemap(rt.texture));p.dispose();rt.dispose();g.children.forEach(m=>{m.geometry.dispose();m.material.dispose()});return t;
}
