// Acabado de la imagen: sombra suave en rincones y pliegues, fondo algo desenfocado, y piel y tela que reciben la luz como tales.
// Todo se apaga en Options > Graphics y nada de esto corre en teléfonos.

/* ---------- piel y tela ---------- */
const VIVO={value:1};
// La piel deja pasar algo de luz roja más allá del borde de la sombra; la tela recoge luz rasante en su pelusa; y el dibujo de la textura da relieve
function vivo(s){
  const u=s.uniforms.uVivo?'':'uniform float uVivo;';s.uniforms.uVivo=VIVO;const F='gPiel=0.,gTela=0.';
  s.fragmentShader=u+'float '+F+';\n'+s.fragmentShader
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float mt=smoothstep(.3,.75,metalnessFactor),m=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));vec3 c=diffuseColor.rgb/max(m,.001);
gPiel=uVivo*(1.-mt)*smoothstep(.09,.2,m)*step(c.b,c.g+.02)*smoothstep(.36,.48,c.g)*smoothstep(.88,.78,c.g)*smoothstep(.2,.3,c.b)*smoothstep(.8,.66,c.b);gTela=uVivo*(1.-mt)*(1.-gPiel)*smoothstep(.45,.8,roughnessFactor);
vec2 a=dFdx(vMapUv),b=dFdy(vMapUv);const vec3 L=vec3(.3,.6,.1);float h=sqrt(dot(texture2D(map,vMapUv).rgb,L));vec2 d=vec2(sqrt(dot(texture2D(map,vMapUv+a).rgb,L))-h,sqrt(dot(texture2D(map,vMapUv+b).rgb,L))-h);
vec3 px=dFdx(vViewPosition),py=dFdy(vViewPosition);float e=max(length(px),length(py));d=clamp(d,-.25,.25)*e*uVivo*(1.1-.75*gPiel)*smoothstep(.02,.004,e);
vec3 r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1)*faceDirection;normal=normalize(max(abs(dt),1e-12)*normal-sign(dt)*(d.x*r1+d.y*r2)*-1.);}`)
    .replace('#include <lights_physical_pars_fragment>',THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
      `float nl=dot(geometryNormal,directLight.direction),bo=pow(1.-saturate(dot(geometryNormal,geometryViewDir)),3.);vec3 w=vec3(.5,.17,.08)*gPiel;
reflectedLight.directDiffuse+=directLight.color*(max(vec3(0.),(nl+w)/(1.+w))/(1.+w*.35)+gTela*bo*.75*saturate(nl*.6+.4))*BRDF_Lambert(material.diffuseColor);`));
}

/* ---------- pasadas ---------- */
// d: profundidad; fo: apertura de la cámara. Lejos de los peleadores la sombra se desvanece: allí la niebla ya la taparía
const HONDO=`uniform sampler2D d;uniform vec2 fo;float z(vec2 p){return 7./(70.-69.9*texture2D(d,p).r);}`;
class Acabado{
  constructor(mat){
    const N=THREE.NearestFilter,o={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false},rt=q=>new THREE.WebGLRenderTarget(4,4,{...o,...q});
    this.d=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);this.d.minFilter=this.d.magFilter=N;
    this.a=rt();this.b=rt();this.f=rt();this.t=rt();this.fo=new THREE.Vector2();
    const u=q=>({d:{value:this.d},fo:{value:this.fo},...q});
    // Oclusión: cuánta superficie cercana asoma por encima de cada punto
    this.mA=mat(u({px:{value:new THREE.Vector2()}}),HONDO+`uniform vec2 px;
      vec3 P(vec2 p){float v=z(p);return vec3((p*2.-1.)*fo*v,-v);}
      void main(){float v=z(u);if(v>20.){gl_FragColor=vec4(1.,v,0.,1.);return;}
        vec3 p=P(u),r=P(u+vec2(px.x,0.))-p,l=p-P(u-vec2(px.x,0.)),t=P(u+vec2(0.,px.y))-p,b=p-P(u-vec2(0.,px.y)),n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
        const float R=.42;float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,s=0.;vec2 k=min(R/(v*fo)*.5,vec2(.12));
        for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,a=g+float(i)*2.39996;vec3 w=P(u+vec2(cos(a),sin(a))*f*k)-p;float q=dot(w,w),c=max(0.,1.-q/(R*R));s+=c*c*max(0.,dot(w,n)-.006*v)/(sqrt(q)+.012);}
        gl_FragColor=vec4(mix(clamp(1.-s*.23,0.,1.),1.,smoothstep(12.,20.,v)),v,0.,1.);}`);
    this.mS=mat({t:{value:null},k:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 k;void main(){vec2 c=texture2D(t,u).rg;float s=c.r,n=1.;
      for(int i=-3;i<=3;i++)if(i!=0){vec2 q=texture2D(t,u+k*float(i)).rg;float w=exp(-float(i*i)*.12)*max(0.,1.-abs(q.g-c.g)/(.03*c.g));s+=q.r*w;n+=w;}gl_FragColor=vec4(s/n,c.g,0.,1.);}`);
    // Desenfoque: solo se mezclan entre sí los puntos del fondo, para que los peleadores no dejen halo
    const CO=`uniform float en;float co(float v){return smoothstep(en+1.6,en+13.,v);}`;
    this.mD=mat(u({t:{value:null},en:{value:6},asp:{value:1}}),HONDO+CO+`uniform sampler2D t;uniform float asp;void main(){float c=co(z(u));if(c<.004){gl_FragColor=vec4(texture2D(t,u).rgb,0.);return;}
      vec3 s=texture2D(t,u).rgb*c;float n=c,g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;
      for(int i=0;i<22;i++){float f=sqrt((float(i)+.5)/22.),a=g+float(i)*2.39996;vec2 p=u+vec2(cos(a)/asp,sin(a))*f*c*.0042;float w=co(z(p));w*=w;s+=min(texture2D(t,p).rgb,vec3(6.))*w;n+=w;}gl_FragColor=vec4(s/n,c);}`);
    this.mF=mat(u({t:{value:null},a:{value:null},f:{value:null},en:{value:6},so:{value:1},de:{value:1}}),HONDO+CO+`uniform sampler2D t,a,f;uniform float so,de;void main(){vec3 c=min(texture2D(t,u).rgb,vec3(90.));if(!(c.r+c.g+c.b>=0.))c=vec3(0.);
      if(de>0.)c=mix(c,texture2D(f,u).rgb,smoothstep(.02,.22,co(z(u))));
      if(so>0.){float o=texture2D(a,u).r,l=max(c.r,max(c.g,c.b));c*=mix(vec3(1.),pow(vec3(o),vec3(1.,1.12,1.2)),so*(1.-smoothstep(.55,1.6,l)));}gl_FragColor=vec4(c,1.);}`);
    this.mP=mat({t:{value:null}},'uniform sampler2D t;void main(){gl_FragColor=texture2D(t,u);}');
  }
  medir(W,H){this.W=W;this.H=H;const w=Math.max(2,W>>1),h=Math.max(2,H>>1);for(const t of[this.a,this.b,this.f])t.setSize(w,h);this.t.setSize(W,H)}
  get on(){const v=Graficos.v;return(v.rincones||v.fondo)&&!(Graficos.auto&&esc.pr<.8)}
  // Los efectos y brillos van en la capa 2: se dibujan después, nítidos y sin sombra de lo que tienen detrás
  aparta(g){g.traverse(o=>{const m=o.material;if((o.isMesh||o.isSprite||o.isPoints)&&m&&!Array.isArray(m)&&m.transparent&&!m.depthWrite&&(o.layers.mask&1)&&o.renderOrder>2){o.layers.enable(2);o.layers.disable(0)}})}
  pasa(e,pasa){
    const{rt,cam:c,r}=e,v=Graficos.v,w=this.a.width,h=this.a.height,en=c.position.z;this.fo.set(c.projectionMatrixInverse.elements[0],c.projectionMatrixInverse.elements[5]);
    if(v.rincones){this.mA.uniforms.px.value.set(1/w,1/h);pasa(this.mA,this.a);for(const[a,b,x,y]of[[this.a,this.b,1/w,0],[this.b,this.a,0,1/h]]){this.mS.uniforms.t.value=a.texture;this.mS.uniforms.k.value.set(x,y);pasa(this.mS,b)}}
    if(v.fondo){const u=this.mD.uniforms;u.t.value=rt.texture;u.en.value=en;u.asp.value=c.aspect;pasa(this.mD,this.f)}
    const u=this.mF.uniforms;u.t.value=rt.texture;u.a.value=this.a.texture;u.f.value=this.f.texture;u.en.value=en;u.so.value=v.rincones?1:0;u.de.value=v.fondo?1:0;pasa(this.mF,this.t);this.mP.uniforms.t.value=this.t.texture;pasa(this.mP,rt);
  }
}
