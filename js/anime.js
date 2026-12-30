/* Estilo anime (Options > Graphics > Art Style): luz en escalones, contorno de tinta, ropa repintada y fondos pintados.
   Se pone y se quita sobre la marcha. Con el estilo clásico nada de esto toca la imagen. */
const Anime={
  // luz del lugar: la comparten todos los materiales
  u:{tnSol:{value:new THREE.Color(1.3,1.22,1.1)},tnSom:{value:new THREE.Color(.6,.62,.86)},tnBor:{value:new THREE.Color(.5,.6,.8)},tnVivoA:{value:1.35},tnGam:{value:.8},tnGan:{value:1.15},tnTinP:{value:1}},
  get on(){return Graficos.v.estilo==='anime'},

  /* ---------- poner y quitar ---------- */
  // Tras cambiar de lugar o de estilo: deja lo que se va a dibujar como toca
  revisa(e){
    const on=this.on;
    if(!on){if(!this.puesto)return;this.puesto=false;for(const a of Object.values(elenco))this.quitaActor(a);for(const k in e.esc)this.quitaLugar(e.esc[k]);
      for(const a of e.puestos||[])a.G.traverse(o=>{for(const m of[].concat(o.material||[]))if(m.isMeshStandardMaterial)m.envMap=e.act.brillo});return}
    this.puesto=true;if(!e.act)return;this.lugar(e);for(const a of e.puestos||[])this.actor(a,e.r);
  },
  // Cada cuadro, después de que el lugar se haya movido
  cada(e){
    const q=e.act.anime;if(!q)return;const s=e.act.s,D=q.D,l=D.rayo?Math.min(1,RELAMPAGO.luz.value):0;
    s.fog.color.set(D.niebla[0]).lerp(this.claro,l*.4);if(s.background&&s.background.isColor)s.background.copy(s.fog.color);
    for(const m of q.fondos){if(m.userData.va)m.position.x=Math.sin(e.t*.02+m.renderOrder)*m.userData.va*14;m.material.color.setScalar(1+l*.55)}
    for(const a of e.puestos||[])for(const t of a.G.userData.tintas||[])t.visible=t.userData.de.visible;
  },
  claro:new THREE.Color(0xc4ccff),

  /* ---------- luz en escalones ---------- */
  material(m,quien){
    if(!m||!m.isMeshStandardMaterial)return;m.needsUpdate=true;if(m._anime)return;m._anime=true;
    const o=m.onBeforeCompile,k=m.customProgramCacheKey(),U=this.u,P=quien==='p';
    m.customProgramCacheKey=()=>this.puesto?'anime'+quien+k:k;
    m.onBeforeCompile=(s,r)=>{o.call(m,s,r);Object.assign(s.uniforms,U);if(!this.puesto||s.fragmentShader.includes('tnSol'))return;
      s.fragmentShader='uniform vec3 tnSol,tnSom,tnBor;uniform float tnVivoA,tnGam,tnGan,tnTinP;\n'+s.fragmentShader.replace('vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;',`
        vec3 tN=normalize(mix(nonPerturbedNormal,normal,${P?'.3':'.85'})),tV=normalize(vViewPosition),tA=max(diffuseColor.rgb,vec3(0.));
        float tG=dot(tA,vec3(.3,.59,.11));tA=max(mix(vec3(tG),tA,${P?'tnVivoA*.93':'tnVivoA'}),vec3(0.));tA=pow(tA,vec3(${P?'mix(tnGam,1.,.72)':'tnGam'}))*tnGan;${P?'tA*=mix(1.12,.62,smoothstep(.45,.7,metalnessFactor));':''}
        float tS=1.,tD=.5;vec3 tL=vec3(0.,1.,0.);
        #if NUM_DIR_LIGHTS>0
          tL=directionalLights[0].direction;tD=dot(tN,tL);
          #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
            if(receiveShadow)tS=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
          #endif
        #endif
        float tM=smoothstep(.45,.7,metalnessFactor),tl=smoothstep(.0,.045,tD-.06)*smoothstep(.4,.6,tS),tH=dot(tN,normalize(tL+tV)),tR=1.-abs(dot(tN,tV));
        vec3 tC=mix(tnSom,tnSol,tl);
        ${P?`tC*=1.-.2*(1.-smoothstep(-.42,-.36,tD));                            // segunda sombra
        tC=mix(tC,tC*mix(.72,1.3,smoothstep(.02,.07,tN.y+.35*tN.x)),tM);  // el metal parte la luz en dos
        vec3 outgoingLight=tA*tC;
        outgoingLight+=(tA*.9+.12)*tM*smoothstep(.93,.95,tH)*tl+(tA*.35+.03)*(1.-tM)*smoothstep(.975,.985,tH)*tl*step(roughnessFactor,.62);
        outgoingLight+=tnBor*(tA*.8+.05)*smoothstep(.66,.7,tR)*smoothstep(-.1,.0,tN.y+.2)*(tl*.7+.3);`
        :`tC*=1.-.22*(1.-smoothstep(-.3,-.24,tD))*step(.01,abs(tD));vec3 outgoingLight=tA*tC;`}
        // fuegos y faroles: círculos de luz con borde
        {float q=dot(reflectedLight.indirectDiffuse,vec3(.34));vec3 c=reflectedLight.indirectDiffuse/max(q,1e-4);q=q/(tG*.32+.02);float e=.5*smoothstep(.25,.4,q)+.5*smoothstep(.9,1.15,q)+.6*smoothstep(2.4,2.9,q);outgoingLight+=tA*min(c,vec3(2.4))*e*.55*tnTinP;}
        outgoingLight+=totalEmissiveRadiance*${P?'1.':'1.6'};`);
      if(P)s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a=.5;'); // marca de peleador: el pincel del fondo no lo toca
    };
  },

  /* ---------- peleadores ---------- */
  cuadro(frag,uni){return new THREE.ShaderMaterial({uniforms:uni,depthTest:false,depthWrite:false,vertexShader:QUAD_V,fragmentShader:'varying vec2 u;\n'+frag})},
  pasada(m,t){const r=esc.r,a=r.getRenderTarget();esc.qm.material=m;r.setRenderTarget(t);r.render(esc.qs,esc.qc);r.setRenderTarget(a)},
  // De los cuatro cuadrados que tocan un punto, el color del más liso: el detalle se vuelve pincelada y los bordes quedan
  KU:`vec3 ku(sampler2D t,vec2 p,vec2 x){vec3 m[4],s[4];for(int k=0;k<4;k++){m[k]=vec3(0.);s[k]=vec3(0.);}
    for(int j=-R;j<=R;j++)for(int i=-R;i<=R;i++){vec3 c=texture2D(t,p+vec2(float(i),float(j))*x).rgb;c=sqrt(max(c,0.));vec3 q=c*c;
      if(i<=0&&j<=0){m[0]+=c;s[0]+=q;}if(i>=0&&j<=0){m[1]+=c;s[1]+=q;}if(i>=0&&j>=0){m[2]+=c;s[2]+=q;}if(i<=0&&j>=0){m[3]+=c;s[3]+=q;}}
    float n=float((R+1)*(R+1)),b=1e9;vec3 o=vec3(0.);for(int k=0;k<4;k++){m[k]/=n;s[k]=abs(s[k]/n-m[k]*m[k]);float v=s[k].r+s[k].g+s[k].b;if(v<b){b=v;o=m[k];}}return o*o;}`,
  // La textura de un personaje repintada: manchas planas, pocos tonos y rayas de tinta donde cambia el dibujo
  pinta(t){
    if(t._anime)return t._anime.texture;
    const m=Math.min(1,(LIGERO?1024:2048)/t.image.width),w=t.image.width*m|0,h=t.image.height*m|0,o={type:THREE.UnsignedByteType,colorSpace:THREE.SRGBColorSpace,depthBuffer:false,wrapS:t.wrapS,wrapT:t.wrapT};
    const a=new THREE.WebGLRenderTarget(w,h,o),c=new THREE.WebGLRenderTarget(w,h,o),b=new THREE.WebGLRenderTarget(w,h,{...o,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,anisotropy:8});
    const x=new THREE.Vector2(1/w,1/h),k=w/2048;
    const K=this.mK0||(this.mK0=this.cuadro('#define R 5\nuniform sampler2D t;uniform vec2 x;'+this.KU+'void main(){gl_FragColor=vec4(ku(t,u,x),1.);}',{t:{value:null},x:{value:new THREE.Vector2()}}));
    const T=this.mT0||(this.mT0=this.cuadro(`uniform sampler2D t;uniform vec2 x;float l(vec2 p){return sqrt(dot(texture2D(t,p).rgb,vec3(.3,.59,.11)));}
      void main(){vec3 c=texture2D(t,u).rgb;float s=0.,z=l(u);for(int i=0;i<16;i++){float a=float(i)*.3927;s+=l(u+vec2(cos(a),sin(a))*x*5.);}s/=16.;
        float g=max(c.r,max(c.g,c.b)),q=sqrt(g),e=floor(q*7.+.5)/7.;e=mix(q,e,.6);c*=(e*e)/max(g,1e-4);
        c*=1.-.42*smoothstep(.04,.1,s-z);gl_FragColor=vec4(c,1.);}`,{t:{value:null},x:{value:new THREE.Vector2()}}));
    K.uniforms.x.value.copy(x).multiplyScalar(Math.max(.6,k*.9));K.uniforms.t.value=t;this.pasada(K,a);K.uniforms.t.value=a.texture;this.pasada(K,c);
    T.uniforms.x.value.copy(x).multiplyScalar(Math.max(.6,k));T.uniforms.t.value=c.texture;this.pasada(T,b);a.dispose();c.dispose();K.uniforms.t.value=T.uniforms.t.value=null;
    b.texture.repeat.copy(t.repeat);b.texture.offset.copy(t.offset);b.texture.dueno=b;t._anime=b;return b.texture;
  },
  // El contorno: el mismo cuerpo, un poco más gordo y del revés. La tela va algo más atrás para que no manche de negro el cuerpo
  tinta(o,g,nh){
    const m=new THREE.MeshBasicMaterial({color:0x0d0a12,side:THREE.BackSide,fog:false}),sk=o.isSkinnedMesh;
    m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>',(sk?'':'vec3 objectNormal=normal;')+(sk&&nh?`float tela=dot(vec4(greaterThanEqual(skinIndex,vec4(${nh-.5}))),skinWeight);`:'float tela=0.;')+`transformed+=normalize(objectNormal)*${g.toFixed(5)};
#include <project_vertex>
{vec4 zc=projectionMatrix*(mvPosition+vec4(0.,0.,-.16*smoothstep(0.,.3,tela)-.006,0.));gl_Position.z=zc.z/zc.w*gl_Position.w;}`);s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor.a=.5;')};
    m.customProgramCacheKey=()=>'tinta'+sk+g.toFixed(5)+nh;
    let q;if(sk){q=new THREE.SkinnedMesh(o.geometry,m);q.bindMode=o.bindMode;q.bind(o.skeleton,o.bindMatrix);o.parent.add(q)}else{q=new THREE.Mesh(o.geometry,m);o.add(q)}
    q.frustumCulled=false;q.castShadow=q.receiveShadow=false;q.userData.de=o;return q;
  },
  actor(a){
    const G=a.G,L=[];G.traverse(o=>{if(o.isMesh&&!o.userData.de)L.push(o);for(const m of[].concat(o.material||[]))if(m.envMap)m.envMap=null});
    if(G.userData.anime)return;G.userData.anime=true;const fi=Object.values(a).find(v=>v&&v.telas&&v.h&&v.sk),nueva=!G.userData.tintas;if(nueva)G.userData.tintas=[];
    for(const o of L){const M=[].concat(o.material);if(!M[0].isMeshStandardMaterial)continue;const pelo=o.geometry.attributes.mech;
      for(const q of M){this.material(q,'p');if(pelo&&q.alphaToCoverage){q.alphaToCoverage=false;q._cobre=true}if(q.map&&q.map.image&&!q._mapa){q._mapa=q.map;q.map=this.pinta(q.map)}}
      if(nueva&&!pelo&&!M.some(q=>q.transparent)){const e=new THREE.Vector3();o.updateWorldMatrix(true,false);o.getWorldScale(e);G.userData.tintas.push(this.tinta(o,.0085/e.x,fi&&fi.h.length))}}
  },
  quitaActor(a){
    const G=a.G;if(!G.userData.anime)return;G.userData.anime=false;for(const t of G.userData.tintas)t.visible=false;
    G.traverse(o=>{if(o.userData.de)return;for(const q of[].concat(o.material||[])){if(q._mapa){const t=q._mapa;q.map=t;q._mapa=null;if(t._anime){t._anime.dispose();t._anime=null}}if(q._cobre){q.alphaToCoverage=true;q._cobre=false}if(q._anime)q.needsUpdate=true}});
  },

  /* ---------- lugares ---------- */
  lugar(e){
    const E=e.act,s=E.s,id=Object.keys(e.esc).find(k=>e.esc[k]===E),D=FondosAnime.lugares[id],U=this.u;
    U.tnSol.value.setRGB(...D.sol);U.tnSom.value.setRGB(...D.som);U.tnBor.value.setRGB(...D.bor);U.tnVivoA.value=D.viv;U.tnGam.value=D.gam;U.tnGan.value=D.gan;U.tnTinP.value=D.tin||1;
    if(E.anime)return;const q=E.anime={D,fondos:[],lejos:[],luces:[],niebla:s.fog.color.clone(),cerca:s.fog.near,hasta:s.fog.far,cielo:s.background,ambiente:s.environment};
    const P=new Set(),X=new Set();e.fx.g.traverse(o=>X.add(o));for(const a of e.puestos||[])a.G.traverse(o=>P.add(o));s.updateMatrixWorld();s.environment=null;
    s.traverse(o=>{if(!o.material||P.has(o))return;const m=[].concat(o.material);for(const x of m)this.material(x,'a');
      // los cielos y telones de siempre se esconden detrás de los pintados
      if((D.pinta||D.limpia&&m[0].transparent)&&!X.has(o)&&o.geometry&&o.visible&&(m[0].isShaderMaterial||m[0].isMeshBasicMaterial)){o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);if(b.max.x-b.min.x>21&&b.min.z<-7&&b.max.z<-3)q.lejos.push(o)}});
    for(const o of q.lejos)o.visible=false;s.fog.near=D.niebla[1];s.fog.far=D.niebla[2];s.background=new THREE.Color(D.niebla[0]);
    if(D.pinta){const n=s.children.length;D.pinta(FondosAnime,s);q.fondos=s.children.slice(n)}
    for(const l of E.luces)if(l.isDirectionalLight&&l.castShadow){q.luces.push([l,l.userData.p.clone()]);l.userData.p.set(...D.luz)}
  },
  quitaLugar(E){
    const q=E.anime,s=E.s;if(!q)return;E.anime=null;for(const o of q.lejos)o.visible=true;for(const m of q.fondos){m.removeFromParent();m.geometry.dispose();m.material.map.dispose();m.material.dispose()}
    s.fog.color.copy(q.niebla);s.fog.near=q.cerca;s.fog.far=q.hasta;s.background=q.cielo;s.environment=q.ambiente;for(const[l,p]of q.luces)l.userData.p.copy(p);
    s.traverse(o=>{for(const m of[].concat(o.material||[]))if(m._anime)m.needsUpdate=true});
  },

  /* ---------- acabado ---------- */
  D:`uniform sampler2D d;float z(vec2 p){return 7./(70.-69.9*texture2D(d,p).r);}`,
  prepara(f){
    const v=()=>({t:{value:null},d:{value:f.d},x:{value:new THREE.Vector2()}});
    // pincel, solo en el decorado
    this.mK=this.cuadro(`uniform sampler2D t;uniform vec2 x;
      #define R 5
      void main(){vec4 o=texture2D(t,u);if(o.a<.75){gl_FragColor=o;return;}
        vec3 m[4],s[4];float n[4];for(int k=0;k<4;k++){m[k]=vec3(0.);s[k]=vec3(0.);n[k]=1e-4;}
        for(int j=-R;j<=R;j++)for(int i=-R;i<=R;i++){vec4 c=texture2D(t,u+vec2(float(i),float(j))*x);float w=c.a<.75?0.:1.;vec3 b=sqrt(clamp(c.rgb,0.,9.)),q=b*b;b*=w;q*=w;
          if(i<=0&&j<=0){m[0]+=b;s[0]+=q;n[0]+=w;}if(i>=0&&j<=0){m[1]+=b;s[1]+=q;n[1]+=w;}if(i>=0&&j>=0){m[2]+=b;s[2]+=q;n[2]+=w;}if(i<=0&&j>=0){m[3]+=b;s[3]+=q;n[3]+=w;}}
        vec3 r=vec3(0.);float W=0.;for(int k=0;k<4;k++){if(n[k]<8.)continue;m[k]/=n[k];s[k]=abs(s[k]/n[k]-m[k]*m[k]);float v=1./(1e-5+pow(s[k].r+s[k].g+s[k].b,3.)*4e4);r+=m[k]*v;W+=v;}
        if(W<=0.){gl_FragColor=o;return;}r/=W;gl_FragColor=vec4(r*r,1.);}`,v());
    // tinta donde la superficie se quiebra, no donde solo se inclina
    this.mL=this.cuadro(`uniform sampler2D t;uniform vec2 x;${this.D}
      void main(){vec4 o=texture2D(t,u);float c=z(u),p=o.a<.75?1.:0.;
        float l=z(u-vec2(x.x,0.)),r=z(u+vec2(x.x,0.)),b=z(u-vec2(0.,x.y)),a=z(u+vec2(0.,x.y)),e=max(abs(1./l+1./r-2./c),abs(1./a+1./b-2./c))*c;
        float k=p>.5?smoothstep(.006,.012,e)*.9:smoothstep(.018,.045,e)*.62*(1.-smoothstep(9.,22.,c));
        vec3 q=min(o.rgb,vec3(40.));if(!(q.r+q.g+q.b>=0.))q=vec3(0.);gl_FragColor=vec4(mix(q,q*q*vec3(.12,.1,.16)+vec3(.006,.005,.012),k),o.a);}`,v());
  },
  pasa(e,pasa){ // ocupa el sitio de Acabado.pasa
    const f=e.fin,v=Graficos.v,k=f.H/1080;if(!this.mK)this.prepara(f);let t=e.rt;
    if(v.fondo){const u=this.mK.uniforms;u.t.value=e.rt.texture;u.x.value.set(k*.85/f.W,k*.85/f.H);pasa(this.mK,f.t);t=f.t}
    if(v.rincones){const u=this.mL.uniforms,g=Math.max(1,k*1.35);if(t===e.rt){f.mP.uniforms.t.value=e.rt.texture;pasa(f.mP,f.t);t=f.t}u.t.value=t.texture;u.x.value.set(g/f.W,g/f.H);pasa(this.mL,e.rt)}
    else{f.mP.uniforms.t.value=t.texture;pasa(f.mP,e.rt)}
  },
  // Resplandor y mezcla final: color limpio, sin película ni bordes negros. Comparten los datos de los de siempre
  finales(e){
    if(this.mC)return;const copia=(m,...c)=>{let f=m.fragmentShader;for(const[a,b]of c){if(!f.includes(a))console.error('anime: falta '+a);f=f.replace(a,b)}return new THREE.ShaderMaterial({uniforms:m.uniforms,vertexShader:m.vertexShader,fragmentShader:f,depthTest:false,depthWrite:false})};
    this.mB=copia(e.mB,['l-1.05','l-1.35']);
    this.mC=copia(e.mC,['k*=1.95;vec3 q=k;k=aces(k);','k*=1.04;vec3 q=k;{float m=max(k.r,max(k.g,k.b)),n=m<.72?m:.72+.28*(1.-exp(-(m-.72)/.28));k*=n/max(m,1e-4);k=mix(k,vec3(n),smoothstep(1.4,5.,m)*.7);}'],[')*.62;',')*.12;'],['.08+gris','gris'],['*.55+texture2D(b,u).rgb*.5+texture2D(c,u).rgb*.6','*.34+texture2D(b,u).rgb*.34+texture2D(c,u).rgb*.44']);
  }
};
