// Arma los modelos con esqueleto (js/modelos3d/*.js) y les da tela, cadena, manos y luces.
// Cada hueso guarda q = giro respecto a la pose original y p = posición, en el espacio del personaje.

const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),cargas=[],filas=[0,0,0,0].map(()=>Promise.resolve());
// De cuatro en cuatro: Android no tiene memoria para descodificarlas todas a la vez y rechaza las que no caben. Si una falla, se descodifica al dibujarla
function textura(src,srgb){const t=new THREE.Texture(),i=new Image();i.src=src;t.image=i;t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;cargas.push(filas[cargas.length%4]=filas[cargas.length%4].then(()=>i.decode()).catch(()=>i.complete||new Promise(r=>{i.onload=i.onerror=r})).then(()=>{t.needsUpdate=true}));return t}
const PIEZA={};
for(const[n,d]of Object.entries(MODELOS3D)){
  const esc={kaelor:2.05,vornak:2.6,espada:1.45,vaelen:2.05,astrid:1.92,voto:2.65,lobo:2.4,filo1:1.28,filo2:1.28,lynk:2,tajo:1.2,egida:.78,isolde:1.95,campana:.88,paula:1.48,mazo:1.75,maia:1.66,katana:1.3,emma:1.7,alas:1.7,baston:1.36}[n],g=new THREE.BufferGeometry(),p=new Uint16Array(bytes(d.P).buffer),u=new Uint16Array(bytes(d.U).buffer),P=new Float32Array(p.length),U=new Float32Array(u.length);
  for(let i=0;i<p.length;i++)P[i]=(d.min[i%3]+p[i]/65535*d.tam[i%3])*esc;for(let i=0;i<u.length;i++)U[i]=d.umin[i%2]+u[i]/65535*d.utam[i%2];
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(bytes(d.N).buffer),3,true));g.setAttribute('uv',new THREE.BufferAttribute(U,2));
  const I=bytes(d.I);g.setIndex(new THREE.BufferAttribute(d.n<65536?new Uint16Array(I.buffer):new Uint32Array(I.buffer),1));
  if(d.J){g.setAttribute('skinIndex',new THREE.BufferAttribute(bytes(d.J),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(bytes(d.W),4,true))}
  if(d.grupos){let o=0;d.grupos.forEach((c,i)=>{g.addGroup(o,c,i);o+=c})}
  PIEZA[n]={d,g,esc,tex:textura(d.tex,true),orm:textura(d.orm),luz:d.luz&&textura(d.luz,true)};
  for(const k of['P','N','U','I','J','W','tex','orm','luz'])delete d[k];
}
const figurasListas=Promise.all(cargas);

// Letras del Escriba: trazos sueltos, blancos, que se tiñen al usarse
const RUNAS=Array.from({length:6},(_,n)=>canvasTex(128,128,g=>{
  const L=[[[64,14],[64,114]],[[30,30],[64,14],[98,30]],[[34,92],[64,64],[94,92]],[[40,48],[88,48]],[[64,64],[98,46]],[[30,64],[64,90],[98,64]],[[40,114],[88,114]],[[36,20],[36,70]],[[92,58],[92,108]]],usa=[[0,1,3],[0,2,4,6],[0,5,1],[7,3,2,0],[0,4,5,8],[1,2,7,8]][n];
  g.lineCap='round';g.lineJoin='round';for(const[w,a,b]of[[15,.16,14],[8,.4,6],[4,1,0]]){g.strokeStyle=`rgba(255,255,255,${a})`;g.shadowBlur=b;g.shadowColor='#fff';g.lineWidth=w;for(const i of usa){g.beginPath();L[i].forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}}}));
const letra=(n,color,tam,op=1)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(tam,tam),new THREE.MeshBasicMaterial({map:RUNAS[n%6],color,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.castShadow=false;return m};

// Pule solo el metal: tela, piel y hueso se quedan mates. El desgaste del mapa se estira para que el acero limpio y el sucio se distingan
function pulir(s){s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n{float mt=smoothstep(.3,.75,metalnessFactor);roughnessFactor=mix(roughnessFactor,clamp((roughnessFactor-.17)*.95,.25,1.),mt);diffuseColor.rgb*=1.+.45*mt;metalnessFactor=mix(metalnessFactor,1.,mt*.7);}');if(!LIGERO)gastar(s)}
const _U=V(0,0,0),ejeY=V(0,1,0),_o=V(0,0,0),_m=new THREE.Matrix4(),_x=V(0,0,0),_y=V(0,0,0),_z=V(0,0,0),_q=new THREE.Quaternion(),_e=new THREE.Euler(),UNO=V(1,1,1);
// Orientación con un eje fijo (dir) y otro aproximado (lado)
function marco(dir,lado,out){_y.copy(dir).normalize();_z.crossVectors(lado,_y).normalize();_x.crossVectors(_y,_z);return out.setFromRotationMatrix(_m.makeBasis(_x,_y,_z))}
const giro=(x,y,z,out=new THREE.Quaternion())=>out.setFromEuler(_e.set(x,y,z,'YXZ'));

// Lo de luz de Lynk: la flecha (a lo largo de +z, con el centro en el origen) y el arco (la cuerda queda hacia -z)
const luzMat=(c,op=1)=>new THREE.MeshBasicMaterial({color:new THREE.Color(...c),transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
const flechaLuz=()=>{
  const g=group(),m=luzMat([2.2,1.35,.45]),b=luzMat([1.4,.7,.15],.7);
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.86,6).rotateX(Math.PI/2),m),new THREE.Mesh(new THREE.ConeGeometry(.036,.16,4).rotateX(Math.PI/2).translate(0,0,.49),m));
  const pluma=new THREE.BufferGeometry();pluma.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,-.24, 0,.062,-.36, 0,.062,-.5, 0,0,-.24, 0,.062,-.5, 0,0,-.43]),3));
  for(let i=0;i<3;i++){const p=new THREE.Mesh(pluma,b);p.rotation.z=i*2.094+.5;g.add(p)}
  return g;
};
function arcoLuz(padre){
  const g=group(padre),alma=luzMat([1.9,1.05,.3]),aura=luzMat([.75,.32,.05],.4),hilo=luzMat([1.5,.95,.35],.9),palas=group(g);
  const C=new THREE.CatmullRomCurve3([[.8,-.13],[.74,-.2],[.6,-.17],[.4,-.05],[.2,.03],[0,0],[-.2,.03],[-.4,-.05],[-.6,-.17],[-.74,-.2],[-.8,-.13]].map(p=>V(0,p[0],p[1])));
  const tubo=(r,mat)=>{const t=new THREE.TubeGeometry(C,56,1,7),p=t.attributes.position,c=V(0,0,0);
    for(let i=0;i<=56;i++){C.getPointAt(i/56,c);const k=r*(.28+.72*Math.pow(Math.sin(Math.PI*i/56),.7));for(let j=0;j<=7;j++){const q=i*8+j;p.setXYZ(q,p.getX(q)*k,c.y+(p.getY(q)-c.y)*k,c.z+(p.getZ(q)-c.z)*k*1.6)}}
    palas.add(new THREE.Mesh(t,mat))};
  tubo(.0135,alma);tubo(.036,aura);
  const cuerdas=[1,-1].map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.0045,.0045,1,5),hilo);g.add(m);return m}),f=flechaLuz();g.add(f);
  const luces=[[0,.02,.4,.22],[.76,-.18,.2,.5],[-.76,-.18,.2,.5]].map(([y,z,s,o])=>{const l=glow(palas,0xffb84a,s,0,y,z,o);l.userData.o=o;return l});
  g.visible=false;const a=V(0,0,0),b=V(0,0,0),Y=V(0,1,0);
  // v = cuánto se ha formado, tira = cuánto se ha tensado la cuerda (m), con = si lleva flecha
  g.pon=(v,tira,con)=>{
    g.visible=true;palas.scale.set(1,.15+.85*v-.1*tira,1+.9*tira);alma.opacity=v;aura.opacity=.4*v;hilo.opacity=.9*v*v;luces.forEach(l=>l.material.opacity=l.userData.o*v);
    cuerdas.forEach((m,i)=>{b.set(0,0,-Math.max(.2,tira));a.set(0,(i?-.74:.74)*palas.scale.y,-.2*palas.scale.z);m.position.copy(a).add(b).multiplyScalar(.5);m.scale.y=a.distanceTo(b);m.quaternion.setFromUnitVectors(Y,a.sub(b).normalize())});
    f.visible=con&&v>.35;f.position.z=.55-tira;f.scale.set(1,1,Math.min(1.2,v*1.4));
  };
  return g;
}

class Figura{
  constructor(tipo,alt){
    const K=PIEZA[tipo],e=K.esc,d=K.d;this.tipo=tipo;this.alt=alt;this.B=group();
    this.h=d.huesos.map(([n,pa,x,y,z],i)=>({i,n,pa,b:V(x*e,y*e,z*e),p:V(x*e,y*e,z*e),q:new THREE.Quaternion()}));
    this.id={};this.h.forEach(h=>this.id[h.n]=h);
    this.telas=d.telas.map(t=>new Tela(t,e,this.id[t.hueso]));
    this.jaw=d.jaw&&this.h[d.jaw];
    const n=this.h.length+this.telas.reduce((a,t)=>a+t.n.length,0),huesos=Array.from({length:n},()=>new THREE.Bone());
    this.sk=new THREE.Skeleton(huesos,huesos.map(()=>new THREE.Matrix4()));this.sk.update=()=>{};
    this.mat=new THREE.MeshStandardMaterial({map:K.tex,roughnessMap:K.orm,metalnessMap:K.orm,roughness:1,metalness:1,side:THREE.DoubleSide,envMapIntensity:1.25,...(K.luz?{emissive:0xffffff,emissiveMap:K.luz,emissiveIntensity:1.6}:{})});
    // segundo color para peleas entre el mismo personaje: capa azul o pelaje rojo
    if(alt)this.mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{vec3 c=diffuseColor.rgb;'+{
      kaelor:'float k=smoothstep(2.6,5.,c.r/(c.g+.004))*(1.-smoothstep(.25,.4,c.r));diffuseColor.rgb=mix(c*vec3(1.05,1.08,1.14),vec3(c.g*1.6,c.r*.34+c.g,c.r*1.5),k);',
      vornak:'float k=smoothstep(1.05,1.6,c.b/(c.r+.004));diffuseColor.rgb=mix(c,vec3(c.b*1.35,c.r*.75,c.r*.8),k);',
      vaelen:'float k=smoothstep(.95,1.35,c.b/(c.r+.004));diffuseColor.rgb=mix(c,vec3(c.b*1.7,c.r*.45,c.r*.55),k);',
      astrid:'float k=smoothstep(1.1,1.7,c.b/(c.r+.004));diffuseColor.rgb=mix(c*vec3(.8,.84,.95),vec3(c.b*2.,c.r*.7,c.r*.8),k);',
      voto:'diffuseColor.rgb=mix(vec3(dot(c,vec3(.33))),c.bgr,.35)*vec3(1.05,1.12,1.25);',
      lobo:'float k=smoothstep(1.05,1.5,c.b/(c.r+.004));diffuseColor.rgb=mix(c*vec3(1.1,.9,.8),vec3(c.b*1.4,c.r*.45,c.r*.4),k);',
      lynk:'float k=smoothstep(1.7,2.6,c.r/(c.g+.004))*(1.-smoothstep(.25,.4,c.r));diffuseColor.rgb=mix(c*vec3(1.05,1.08,1.14),vec3(c.r*.3+c.g*.3,c.r*.75+c.g*.4,c.r*.42),k);',
      isolde:'float g=dot(c,vec3(.3,.59,.11));diffuseColor.rgb=mix(c,vec3(g*1.55+.012,g*.62,g*.5),.85);',
      paula:'float k=smoothstep(1.5,2.4,c.r/(c.g+.004));diffuseColor.rgb=mix(c*vec3(.94,1.,1.12),vec3(c.r*.4,c.g+c.r*.12,c.r*.95),k);',
      maia:'float k=smoothstep(1.7,2.6,c.r/(c.g+.004))*(1.-smoothstep(.1,.16,c.g))*step(vMapUv.y,.8);diffuseColor.rgb=mix(c*vec3(.94,1.,1.12),vec3(c.r*.28,c.g+c.r*.2,c.r*.95),k);',
      emma:'float h=max(c.r,max(c.g,c.b)),k=smoothstep(.3,.6,h)*(1.-smoothstep(.14,.3,(h-min(c.r,min(c.g,c.b)))/(h+.004)));diffuseColor.rgb=mix(c,c*vec3(.34,.4,.86),k);'}[tipo]+'}')};
    // destello del cuerpo al recibir un golpe, más fuerte en el contorno
    // la piel que se estira bajo los brazos del jefe queda con las normales del revés: ahí manda la cara
    if(tipo==='voto'){const color=this.mat.onBeforeCompile;this.mat.onBeforeCompile=s=>{color.call(this.mat,s);if(alt)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance=totalEmissiveRadiance.bgr*vec3(1.,1.2,1.)+totalEmissiveRadiance.g*vec3(0.,.5,.3);');s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','{vec3 c=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));normal=normalize(mix(c,normal,smoothstep(-.1,.45,dot(c,normal))));}\n#include <normal_fragment_maps>')}};
    this.golpe={value:new THREE.Vector3()};const base=this.mat.onBeforeCompile;
    this.mat.onBeforeCompile=(s,r)=>{base.call(this.mat,s,r);s.uniforms.uGolpe=this.golpe;s.fragmentShader='uniform vec3 uGolpe;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=uGolpe*(.05+.75*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2));\n#include <opaque_fragment>');pulir(s);if(!LIGERO)vivo(s)};
    this.mat.customProgramCacheKey=()=>tipo+alt;
    const m=this.malla=new THREE.SkinnedMesh(K.g,this.mat);m.bindMode='detached';m.bind(this.sk,new THREE.Matrix4());m.frustumCulled=false;m.castShadow=m.receiveShadow=true;this.B.add(m);
    this.pegados=[];this.anim=[];
    this.dedos={R:this.mano('Right'),L:this.mano('Left')};
    this.miembros={};
    for(const[s,l]of[[-1,'Right'],[1,'Left']]){const h=this.id,U=h[l+'Arm'].b,F=h[l+'ForeArm'].b,H=h[l+'Hand'].b,T=h[l+'UpLeg'].b,N=h[l+'Leg'].b,A=h[l+'Foot'].b,X=h[l+'ToeBase'].b;
      const seg=(a,b,n)=>marco(b.clone().sub(a),n,new THREE.Quaternion()).invert(),nb=F.clone().sub(U).cross(H.clone().sub(F)),np=V(1,0,0);
      this.miembros[s]={l,U:h[l+'Arm'],F:h[l+'ForeArm'],H:h[l+'Hand'],C:h[l+'Shoulder'],T:h[l+'UpLeg'],N:h[l+'Leg'],A:h[l+'Foot'],X:h[l+'ToeBase'],
        u:seg(U,F,nb),f:seg(F,H,nb),L1:U.distanceTo(F),L2:F.distanceTo(H),t:seg(T,N,np),s:seg(N,A,np),c:seg(A,X,np),P1:T.distanceTo(N),P2:N.distanceTo(A),P3:A.distanceTo(X)}}
    this[tipo](alt);
  }
  // Cada dedo con su eje para cerrarse hacia la palma
  mano(l){
    const h=this.id,w=h[l+'Hand'].b,med=h[l+'HandMiddle1'].b,nud=h[l+'HandIndex1'].b.clone().sub(h[l+'HandPinky1'].b),dir=med.clone().sub(w).normalize();
    nud.addScaledVector(dir,-nud.dot(dir)).normalize();const s=l==='Left'?1:-1,palma=dir.clone().cross(nud).normalize();if(palma.x*s>0)palma.negate(); // la palma mira al cuerpo
    const eje=dir.clone().cross(palma).normalize();
    return{l,nud,dir,palma,eje,inv:marco(dir,nud,new THREE.Quaternion()).invert(),centro:w.clone().lerp(med,.95).addScaledVector(palma,{kaelor:.045,voto:.06}[this.tipo]||.03),
      f:this.h.filter(x=>x.n.startsWith(l+'Hand')&&/[123]$/.test(x.n)).map(x=>({x,pulgar:x.n.includes('Thumb'),k:+x.n.slice(-1)})),fin:this.h.filter(x=>x.n.startsWith(l+'Hand')&&x.n.endsWith('4'))}
  }
  pega(obj,hueso,x,y,z){const e=PIEZA[this.tipo].esc;this.B.add(obj);this.pegados.push({obj,h:this.id[hueso],o:V(x*e,y*e,z*e)});return obj}
  kaelor(){
    const S=PIEZA.espada,base={map:S.tex,roughnessMap:S.orm,metalnessMap:S.orm,roughness:1,metalness:1,envMapIntensity:1.4,side:THREE.DoubleSide};
    base.onBeforeCompile=pulir;base.customProgramCacheKey=()=>'acero';
    this.hoja=new THREE.MeshStandardMaterial({...base,emissive:0xff4a10,emissiveMap:S.tex,emissiveIntensity:0});this.runas=new THREE.MeshStandardMaterial({...base,emissive:0xff6a1c,emissiveIntensity:1.4});
    this.sword=group(this.B);const m=mesh(S.g,[this.hoja,new THREE.MeshStandardMaterial(base),this.runas],this.sword,0,-.8*S.esc,0);m.frustumCulled=false;
    this.brillo=[.42,.62,.82,1].map(y=>glow(this.sword,0xff5a18,.34,0,-y,0,0));
    for(const s of[-1,1])this.pega(glow(this.B,0xff8a2a,.075,0,0,0,.8),'Head',.002+s*.022,.843,.139);
    const G=this.fuego=group(this.B),flama=[];if(FX){mecha(G,0,-.09,0,.46,[1.3,.36,.05],{ancho:.52,vuela:true,cerca:.05});mecha(G,.02,-.08,.03,.3,[1.5,.5,.09],{ancho:.6,vuela:true,cerca:.06})}else for(let i=0;i<9;i++)flama.push(glow(G,i%3?0xff6a1a:0xffc06a,.2,0,0,0,.6));
    const L=new THREE.PointLight(0xff7426,2.4,2.6,1.8);L.position.set(0,.12,.05);G.add(L);
    this.anim.push(t=>{flama.forEach((s,i)=>{const k=(t*.75+i/9)%1;s.position.set(Math.sin(t*3+i*2)*.022,-.04+k*.26,Math.cos(t*2+i)*.015);s.scale.setScalar(.2*(1-k*.75));s.material.opacity=.6*(1-k)});L.intensity=2.3+Math.sin(t*9)*.25+Math.sin(t*14)*.18;this.mat.emissiveIntensity=1.5+Math.sin(t*1.8)*.45});
  }
  // Paula: un mazo más largo que ella. En los especiales la envuelve una luz rosa, que también enciende el mazo
  paula(alt){
    const S=PIEZA.mazo;
    if(!S.listo){ // el mango se centra, se afina para que quepa en la mano y se acorta por detrás de ella: el pomo asomaba por delante y parecía un guante; la cabeza crece hasta lo ridículo
      S.listo=1;const p=S.g.attributes.position,e=S.esc,s=(a,b,x)=>THREE.MathUtils.smoothstep(x,a,b);
      for(let i=0;i<p.count;i++){const y=p.getY(i)/e,k=.5+.1*s(.1,.17,y)+.72*s(.62,.77,y);p.setXYZ(i,(p.getX(i)/e-.003)*k*e,(y>.74?.74+(y-.74)*1.3:y<.33?.33-(.33-y)*.42:y)*e,(p.getZ(i)/e-.0535)*k*e)}
      S.g.computeBoundingSphere();
    }
    const rosa=alt?0xb07aff:0xff5fb4,mat=this.mazo=new THREE.MeshStandardMaterial({map:S.tex,roughnessMap:S.orm,metalnessMap:S.orm,roughness:1,metalness:1,envMapIntensity:1.5,side:THREE.DoubleSide,emissive:rosa,emissiveMap:S.tex,emissiveIntensity:0});
    mat.onBeforeCompile=pulir;mat.customProgramCacheKey=()=>'acero';
    this.sword=group(this.B);mesh(S.g,mat,this.sword,0,.33*S.esc,0,0,0,Math.PI).frustumCulled=false;this.filoR=[.72,1.34];
    const halo=this.pega(glow(this.B,rosa,2.3,0,0,0,0),'Spine2',0,.62,0),alma=this.pega(glow(this.B,alt?0xe0d0ff:0xffd0ea,1.15,0,0,0,0),'Spine2',0,.62,0),punta=glow(this.sword,rosa,1.7,0,-1.02,0,0),luz=this.pega(new THREE.PointLight(rosa,0,3.4,1.7),'Spine2',0,.75,.2);
    this.colAura=new THREE.Color(rosa);this.mat.roughness=1.5;this.mat.envMapIntensity=1;
    // k = fuerza de la luz: 0 apagada, 1 en un especial, 1.5 en el súper
    this.aura=(k,t)=>{const v=THREE.MathUtils.smoothstep(k,.5,.9),l=.86+Math.sin(t*1.7)*.05*(1-v)+(Math.sin(t*11)*.09+Math.sin(t*23)*.05)*v;halo.material.opacity=Math.min(.42,k*.28)*l;halo.scale.setScalar(2+k*.45+Math.sin(t*6)*.08);alma.material.opacity=Math.min(.12,k*.07)*l;punta.material.opacity=Math.min(.75,k*.5)*l;luz.intensity=k*2*l;mat.emissiveIntensity=k*1.5*l};
  }
  // Maia: una katana en cada mano. Detrás de los hombros flotan los tambores de Raijin, que se encienden con cada trueno
  maia(alt){
    const S=PIEZA.katana,rojo=alt?0x5a78ff:0xff3348,claro=alt?0xd0dcff:0xffd0d4,mat=this.acero=new THREE.MeshStandardMaterial({map:S.tex,roughnessMap:S.orm,metalnessMap:S.orm,roughness:1,metalness:1,envMapIntensity:1.5,side:THREE.DoubleSide,emissive:rojo,emissiveMap:S.tex,emissiveIntensity:0});
    mat.onBeforeCompile=pulir;mat.customProgramCacheKey=()=>'acero';
    const hoja=()=>{const G=group(this.B);mesh(S.g,mat,G,0,.2*S.esc,0,0,0,Math.PI).frustumCulled=false;return G};
    this.sword=hoja();this.sword2=hoja();this.filoR=[.2,1.04];
    const halo=this.pega(glow(this.B,rojo,2.3,0,0,0,0),'Spine2',0,.62,0),alma=this.pega(glow(this.B,claro,1.15,0,0,0,0),'Spine2',0,.62,0),luz=this.pega(new THREE.PointLight(rojo,0,3.4,1.7),'Spine2',0,.75,.2);
    this.colAura=new THREE.Color(rojo);
    const tex=canvasTex(128,128,g=>{g.translate(64,64);g.strokeStyle=g.fillStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(0,0,56,0,6.3);g.stroke();for(let i=0;i<3;i++){g.rotate(Math.PI*2/3);g.beginPath();g.arc(0,-23,15,0,6.3);g.fill();g.lineWidth=9;g.beginPath();g.arc(0,0,38,-Math.PI/2,.1);g.stroke()}}),
      R=this.pega(group(),'Spine2',0,.8,-.2);this.tambores=[-1,0,1].map(i=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.3,.3),new THREE.MeshBasicMaterial({map:tex,color:rojo,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.position.set(0,.34-Math.abs(i)*.12,i*.36);m.rotation.y=Math.PI/2;R.add(m);return m}); // de cara a la cámara
    this.raijin=(n,k,t)=>this.tambores.forEach((m,i)=>{const on=i<n||k>.9?1:0;m.material.opacity+=((on?.85+.15*Math.sin(t*9+i):.1)-m.material.opacity)*.15;m.rotation.z=t*(on?2.2:.3)});
    this.aura=(k,t)=>{const v=THREE.MathUtils.smoothstep(k,.5,.9),l=.86+Math.sin(t*1.7)*.05*(1-v)+(Math.sin(t*11)*.09+Math.sin(t*23)*.05)*v;halo.material.opacity=Math.min(.42,k*.28)*l;halo.scale.setScalar(2+k*.45+Math.sin(t*6)*.08);alma.material.opacity=Math.min(.12,k*.07)*l;luz.intensity=k*2*l;mat.emissiveIntensity=k*1.5*l};
  }
  // Emma: un báculo de cristal, alas que baten solas y tres mariposas de luz que se le van juntando alrededor
  emma(alt){
    const S=PIEZA.baston,A=PIEZA.alas,e=A.esc,luz=alt?0x9db4ff:0xffe9b8,claro=alt?0xdfe6ff:0xfff8e8,irisa=alt?0xb89cff:0xffc2ec,hazte=k=>{const m=new THREE.MeshStandardMaterial({map:S.tex,roughnessMap:S.orm,metalnessMap:S.orm,roughness:1,metalness:.6,envMapIntensity:1.4,side:THREE.DoubleSide,...k});m.onBeforeCompile=pulir;m.customProgramCacheKey=()=>'acero';return m};
    this.cristal=hazte({emissive:luz,emissiveIntensity:.35});this.sword=group(this.B);this.sword.scale.setScalar(.68);mesh(S.g,[hazte(),this.cristal],this.sword,0,.27*S.esc,0,0,0,Math.PI).frustumCulled=false;this.filoR=[.5,1.02];this.baculo=true;
    const punta=glow(this.sword,luz,.8,0,-.92,0,.3),nucleo=glow(this.sword,claro,.3,0,-.92,0,.5);this.farol=group(this.sword,0,-.92,0);
    // las alas: el aleteo va en la tarjeta gráfica; cada lado gira sobre la espalda y la punta llega más tarde
    const u=this.uAla={uA:{value:.5},uV:{value:0},uT:{value:0},uK:{value:0},uC:{value:new THREE.Color(irisa)},uD:{value:new THREE.Color(luz)}},mat=new THREE.MeshStandardMaterial({map:A.tex,roughness:.35,metalness:.1,envMapIntensity:1.3,side:THREE.DoubleSide,transparent:true,opacity:.86,depthWrite:false});
    mat.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
      s.vertexShader='uniform float uA,uV,uT;varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>',`vP=position;float l=position.x<0.?-1.:1.,r=abs(position.x)/${e.toFixed(2)},baja=1.-smoothstep(.3,.62,position.y/${e.toFixed(2)}),q=(uA+uV*sin(uT-r*2.6-baja*.9)*(.55+r))*smoothstep(0.,.12,r)*(1.-.45*baja),zz=position.z-.02;vec3 transformed=vec3(l*(abs(position.x)*cos(q)+zz*sin(q)),position.y,.02+zz*cos(q)-abs(position.x)*sin(q));`);
      s.fragmentShader='uniform float uK;uniform vec3 uC,uD;varying vec3 vP;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`float f=1.-abs(dot(normal,normalize(vViewPosition))),o=vP.x*vP.x*3.+vP.y*2.6+f*2.4;vec3 n=.5+.5*cos(6.283*(o+vec3(0.,.33,.67)));outgoingLight=outgoingLight*mix(vec3(1.),.62+.6*n,.5)+uC*pow(f,2.)*.35+(uD*.55+n*.3)*uK;diffuseColor.a*=mix(.74,1.,smoothstep(0.,.8,f));\n#include <opaque_fragment>`)};
    mat.customProgramCacheKey=()=>'alas';this.matAla=mat;
    const W=this.pega(group(),'Spine2',0,.68,.02),w=mesh(A.g,mat,W,0,-.68*e,-.02*e);w.frustumCulled=false;w.renderOrder=2;
    const halo=this.pega(glow(this.B,luz,2.3,0,0,0,0),'Spine2',0,.62,0),alma=this.pega(glow(this.B,claro,1.15,0,0,0,0),'Spine2',0,.62,0),foco=this.pega(new THREE.PointLight(luz,0,3.4,1.7),'Spine2',0,.8,.9),brillo=new THREE.PointLight(luz,.6,1.6,1.8);this.farol.add(brillo);
    this.colAura=new THREE.Color(luz);this.mat.roughness=1.25;this.mat.envMapIntensity=1.05;
    // mariposas de luz: dos medias alas que se pliegan
    const tex=canvasTex(64,128,g=>{g.translate(0,64);for(const[r,a]of[[16,.35],[5,1]]){g.shadowBlur=r;g.shadowColor='#fff';g.globalAlpha=a;g.fillStyle='#fff';g.beginPath();g.moveTo(2,2);g.bezierCurveTo(14,-42,52,-50,54,-28);g.bezierCurveTo(54,-8,26,2,4,4);g.bezierCurveTo(34,6,42,24,32,36);g.bezierCurveTo(20,46,6,22,2,6);g.fill()}}),
      mm=new THREE.MeshBasicMaterial({map:tex,color:luz,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),pl=new THREE.PlaneGeometry(.1,.2).translate(.05,0,0),R=this.pega(group(),'Spine1',0,.7,0),
      marip=[0,1,2].map(()=>{const g=group(R),alas=[0,1].map(()=>{const p=new THREE.Mesh(pl,mm);g.add(p);return p});g.add(glow(g,luz,.3,0,0,0,.4));g.scale.setScalar(.001);return{g,alas}});
    this.mariposas=(n,t)=>marip.forEach(({g,alas},i)=>{const a=t*1.1+i*2.094,q=g.scale.x+((i<n?1:.001)-g.scale.x)*.12;g.position.set(Math.cos(a)*.5,.2+Math.sin(t*2.3+i*2)*.1,Math.sin(a)*.5);g.scale.setScalar(q);g.visible=q>.02;g.rotation.set(-.5,-a,0);const v=.5+.75*Math.sin(t*15+i*2);alas[0].rotation.y=-v;alas[1].rotation.y=Math.PI+v});
    this.vuelo=0;let v=0,ant=0;
    this.anim.push(t=>{const dt=Math.min(.05,Math.max(0,t-ant));ant=t;v+=(this.vuelo-v)*Math.min(1,dt*9);u.uT.value+=dt*(2.2+v*22);u.uV.value=.07+v*.38;u.uA.value=.42-v*.12});
    this.aura=(k,t)=>{const s=THREE.MathUtils.smoothstep(k,.5,.9),l=.86+Math.sin(t*1.7)*.05*(1-s)+(Math.sin(t*11)*.09+Math.sin(t*23)*.05)*s;halo.material.opacity=Math.min(.2,k*.12)*l;halo.scale.setScalar(2+k*.45+Math.sin(t*6)*.08);alma.material.opacity=Math.min(.05,k*.03)*l;foco.intensity=k*.8*l;
      punta.material.opacity=Math.min(.9,.2+k*.55)*l;punta.scale.setScalar(.6+k*.7);nucleo.material.opacity=Math.min(1,.4+k*.5);brillo.intensity=.5+k*1.6;this.cristal.emissiveIntensity=.3+k*1.3*l;u.uK.value+=(k*.55-u.uK.value)*.15};
  }
  // Lynk: espada en la derecha y escudo en el antebrazo izquierdo. Las runas de los dos se encienden al cubrirse
  lynk(alt){
    const hazte=(S,luz)=>{const m=new THREE.MeshStandardMaterial({map:S.tex,roughnessMap:S.orm,metalnessMap:S.orm,roughness:1,metalness:1,envMapIntensity:1.4,side:THREE.DoubleSide,...luz});m.onBeforeCompile=pulir;m.customProgramCacheKey=()=>'acero';return m},oro=alt?0xc8ffd0:0xffd28a;
    const T=PIEZA.tajo,E=PIEZA.egida,e=PIEZA.lynk.esc,D=this.dedos.L;this.gema=hazte(T,{emissive:oro,emissiveMap:T.tex,emissiveIntensity:1});
    this.sword=group(this.B);mesh(T.g,[hazte(T),this.gema],this.sword,0,-.83*T.esc,0).frustumCulled=false;
    // el puño va detrás del disco; el frente mira hacia fuera del antebrazo
    const G=this.pega(group(),'LeftHand',D.centro.x/e,D.centro.y/e,D.centro.z/e),g=this.escudo=group(G),F=this.id.LeftHand.b.clone().sub(this.id.LeftForeArm.b).normalize(),y=D.dir.clone().addScaledVector(F,-D.dir.dot(F)).normalize(),z=V(0,0,0).crossVectors(F,y);if(z.x<0)z.negate();
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0,0,0).crossVectors(y,z),y,z));
    this.disco=hazte(E,{emissive:alt?0xb0ffc8:0xffffff,emissiveMap:E.luz,emissiveIntensity:.5});mesh(E.g,this.disco,g,0,-.5*E.esc,.13*E.esc).frustumCulled=false;this.brilloE=glow(g,alt?0x7dffa0:0xffb84a,.9,0,0,.2,0);
    this.arco=arcoLuz(this.B);
  }
  // Fenric: una espada en la mano y la otra a la espalda, hasta que la saca
  lobo(alt){
    const luz=alt?0xff6a2a:0x4aa8ff,hoja=n=>{const S=PIEZA[n],mat=new THREE.MeshStandardMaterial({map:S.tex,roughnessMap:S.orm,metalnessMap:S.orm,roughness:1,metalness:1,envMapIntensity:1.5,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:S.luz,emissiveIntensity:1});
      mat.onBeforeCompile=s=>{pulir(s);if(alt)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance=totalEmissiveRadiance.bgr;')};mat.customProgramCacheKey=()=>'filo'+alt;
      const G=group(this.B),m=mesh(S.g,mat,G,0,0,0,0,0,Math.PI);m.frustumCulled=false;G.mat=mat;G.brillo=[.4,.65,.9].map(y=>glow(G,luz,.3,0,-y,0,0));return G};
    this.sword=hoja('filo1');this.sword2=hoja('filo2');
    this.pelo=new Pelaje(this,PELAJE_LOBO,PUAS_LOBO);
  }
  vornak(alt){
    const hielo=alt?0xff5030:0x74e6ff;
    for(const s of[-1,1]){this.pega(glow(this.B,hielo,.15,0,0,0,.95),'Head',.002+s*.036,.762,.026);this.pega(glow(this.B,alt?0xffe0c8:0xd8faff,.05,0,0,0,1),'Head',.002+s*.036,.762,.03)}
    const c=this.pega(glow(this.B,hielo,.6,0,0,0,.5),'Spine2',.002,.585,.01),l=this.pega(new THREE.PointLight(alt?0xff5a30:0x4fd2f2,2.6,2,1.7),'Spine2',.002,.585,.07);
    this.anim.push(t=>{const b=Math.pow(Math.max(0,Math.sin(t*2.2)),6)+.5*Math.pow(Math.max(0,Math.sin(t*2.2-.6)),6);c.material.opacity=.36+b*.35;l.intensity=2+b*2.2});
    this.garra=[this.pega(group(),'RightHandMiddle1',-.3,.374,-.017),this.pega(group(),'RightHandMiddle1',-.306,.3,.01)];this.astas=[this.pega(group(),'Head',0,.86,0),this.pega(group(),'Head',0,.985,.11)];
  }
  vaelen(alt){
    const tinta=alt?0xff6a5a:0x9a78ff,claro=alt?0xffd0c0:0xe0d4ff;
    // en la capucha no hay cara: solo una letra que cambia
    const cara=this.pega(group(),'Head',.002,.9,.055),l=[0,1,2,3,4,5].map(n=>{const m=letra(n,claro,.15);cara.add(m);return m}),halo=glow(cara,tinta,.34,0,0,-.01,.4);
    const luz=new THREE.PointLight(tinta,1.6,2,1.8);luz.position.set(0,-.1,.22);cara.add(luz);
    // piernas vendadas: el modelo solo trae los pies, lo demás lo tapaba la túnica
    const venda=M(0x4a4034,0,.95,T.cloth,2.5),tela=M(0x1c2a30,0,.95,T.cloth,2.5),h=this.id;
    for(const l of['Right','Left']){const T=h[l+'UpLeg'].b,N=h[l+'Leg'].b,A=h[l+'Foot'].b;
      for(const[a,b,r0,r1,mat,n]of[[T,N,.1,.08,tela,l+'UpLeg'],[N,A,.08,.072,venda,l+'Leg']]){const g=group(this.B),d=b.clone().sub(a),L=d.length(),p=mesh(loft([[.03,r0*.6,r0*.6],[0,r0,r0],[-L*.4,(r0+r1)*.52,(r0+r1)*.54],[-L*.85,r1,r1],[-L-.03,r1*.7,r1*.7]],'y',{rows:20,seg:18}),mat,g);aim(p,V(0,0,0),d);this.pegados.push({obj:g,h:h[n],o:a.clone()})}}
    // las letras escritas flotan a su alrededor
    this.nRunas=0;const orb=this.pega(group(),'Spine1',0,.68,0),o=[0,1,2].map(n=>{const g=group(orb);g.add(letra(n*2+1,claro,.2),glow(g,tinta,.42,0,0,0,.35));g.scale.setScalar(.001);return g});
    this.manos=[this.pega(glow(this.B,tinta,.3,0,0,0,.3),'RightHandMiddle1',-.31,.48,.06),this.pega(glow(this.B,tinta,.3,0,0,0,.3),'LeftHandMiddle1',.312,.48,.06)];this.magia=0;
    this.garra=[this.pega(group(),'RightHand',-.267,.564,.03),this.pega(group(),'RightHandMiddle1',-.35,.42,.075)];
    this.anim.push(t=>{const k=t*.55,i=k%6|0,u=k%1;l.forEach((m,n)=>m.material.opacity=n===i?Math.min(1,Math.min(u,1-u)*5)*(.75+Math.sin(t*7)*.12):0);halo.material.opacity=.3+Math.sin(t*2.1)*.09+this.magia*.4;luz.intensity=1.4+Math.sin(t*2.1)*.3+this.magia*3;
      o.forEach((g,n)=>{const a=t*1.5+n*2.094,q=g.scale.x+((n<this.nRunas?1:.001)-g.scale.x)*.14;g.position.set(Math.cos(a)*.52,.12+Math.sin(t*2+n)*.06,Math.sin(a)*.52);g.scale.setScalar(q);g.visible=q>.02;g.rotation.y=t*2+n});
      this.manos.forEach((s,n)=>{s.material.opacity=.14+Math.sin(t*3+n*2)*.05+this.magia*.7;s.scale.setScalar(.26+this.magia*.3)})});
  }
  astrid(alt){
    const ven=alt?0xff9a3a:0x7dff4a,D=this.dedos.R,e=PIEZA.astrid.esc,mano=this.id.RightHand.b,m=mats(),madera=M(0x5a3420,.05,.55,T.skinBump,1.2);
    // pistola de chispa con cuchilla: el cañón sale por +Y y la parte de arriba es +X
    const P=this.pega(group(),'RightHand',D.centro.x/e,D.centro.y/e,D.centro.z/e),g=group(P);marco(D.dir,D.nud,g.quaternion);
    const tubo=(r0,r1,l,mat,x,y)=>mesh(new THREE.CylinderGeometry(r1,r0,l,12),mat,g,x,y+l/2,0);
    mesh(taper([V(.075,.06,0),V(.045,-.015,0),V(-.01,-.04,0),V(-.085,-.062,0)],.021,.024,{seg:18}),madera,g).scale.z=.8;mesh(new THREE.SphereGeometry(.03,12,10),m.gold,g,-.092,-.064,0);
    mesh(taper([V(.066,.02,0),V(.064,.14,0),V(.064,.29,0)],.026,.014,{seg:10}),madera,g).scale.z=.85;
    tubo(.0165,.0135,.36,m.steel,.088,.02);tubo(.0205,.0205,.022,m.gold,.088,.356);tubo(.021,.021,.02,m.gold,.084,.2);tubo(.021,.021,.02,m.gold,.084,.07);
    mesh(new THREE.TorusGeometry(.026,.0045,6,14),m.gold,g,.028,.04,0);mesh(new THREE.BoxGeometry(.03,.07,.009),m.gold,g,.074,.03,.022);
    mesh(taper([V(.085,.025,.026),V(.118,-.005,.026),V(.132,.022,.026)],.008,.006,{seg:8}),m.steel,g);mesh(new THREE.BoxGeometry(.022,.012,.02),m.dark,g,.108,.055,.024);
    const filo=new THREE.Shape();filo.moveTo(0,0);filo.lineTo(.03,.02);filo.quadraticCurveTo(.034,.3,.012,.42);filo.quadraticCurveTo(-.014,.24,-.02,.02);filo.lineTo(0,0);
    mesh(new THREE.ExtrudeGeometry(filo,{depth:.004,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:1,curveSegments:14}),M(0xb9bec0,.95,.28,T.metalBump,.8),g,.034,.09,-.002);
    this.canon=group(g,.088,.39,0);this.garra=[group(g,.03,.12,0),group(g,.045,.54,0)];this.carga=glow(g,ven,.16,.088,.06,0,.5);this.cargaV=1;
    // el incensario y los frascos
    const inc=this.pega(group(),'Hips',-.135,.48,.05),br=glow(inc,ven,.26,0,0,0,.6),luz=new THREE.PointLight(ven,1.5,1.9,1.8);inc.add(luz);this.incensario=inc;
    for(const[x,y]of[[-.035,.74],[-.012,.718],[.012,.695]])this.pega(glow(this.B,ven,.07,0,0,0,.5),'Spine2',x,y,.1);
    this.anim.push(t=>{const k=.8+Math.sin(t*2.6)*.14+Math.sin(t*7.1)*.06;br.material.opacity=.55*k;luz.intensity=1.6*k;this.carga.material.opacity+=(this.cargaV*.55*k-this.carga.material.opacity)*.12});
  }
  // El jefe final: ascuas en los ojos, el pecho y la espalda, y fuego en puños y hombros que crece con la furia
  voto(alt){
    const [fu,cl,ro]=alt?[0x3c8cff,0xc8f0ff,0x2a6cff]:[0xff5a14,0xffb050,0xff4a14];this.furia=0;this.furiaV=0;const ojos=[],llamas=[];
    for(const s of[-1,1]){ojos.push(this.pega(glow(this.B,fu,.17,0,0,0,.9),'Head',s*.019,.905,.098));this.pega(glow(this.B,alt?cl:0xffe2a0,.055,0,0,0,1),'Head',s*.019,.905,.1)}
    const pecho=this.pega(glow(this.B,fu,.8,0,0,0,.4),'Spine2',0,.715,.13),luz=this.pega(new THREE.PointLight(fu,3,3.4,1.6),'Spine2',0,.7,.24),atras=this.pega(new THREE.PointLight(ro,2.4,3,1.6),'Spine2',0,.74,-.26);
    const llama=(hueso,x,y,z,n,tam)=>{const g=this.pega(group(),hueso,x,y,z),l=[];this.pegados[this.pegados.length-1].recto=true;const m=FX&&[0,1].map(i=>mecha(g,i*.08-.04,-.14,i*.05,1,alt?[.12,.42,1.5]:[1.35,.34,.05],{ancho:.55,vuela:true,cerca:hueso==='Spine2'?.12:.26}));if(!FX)for(let i=0;i<n;i++)l.push(glow(g,i%3?fu:cl,tam,0,0,0,.5));llamas.push({l,m,tam,f:Math.random()*6,k:hueso.includes('Hand')?1:.7})};
    for(const[s,l]of[[-1,'Right'],[1,'Left']]){llama(l+'HandMiddle1',s*.285,.35,.05,7,.3);llama('Spine2',s*.13,.845,-.03,6,.3)}
    const p=(h,x,y,z)=>this.pega(group(),h,x,y,z);this.garra=[p('RightHandMiddle1',-.3,.45,.03),p('RightHandMiddle1',-.29,.31,.08)];this.astas=[p('LeftHandMiddle1',.3,.45,.03),p('LeftHandMiddle1',.29,.31,.08)];
    this.anim.push(t=>{const k=this.furiaV+=(this.furia-this.furiaV)*.05,b=Math.pow(Math.max(0,Math.sin(t*(2+k))),4);
      this.mat.emissiveIntensity=1.5+b*.5+k*(1.5+b*.8);pecho.material.opacity=.26+b*.16+k*.25;luz.intensity=2.6+b*1.2+k*3.2;atras.intensity=2.2+b+k*3;for(const o of ojos)o.scale.setScalar(.17+k*.14+Math.sin(t*11)*.01);
      for(const{l,m,tam,f,k:q}of llamas)m?m.forEach((s,i)=>{const h=tam*q*(2.2+k*1.5)*(1-i*.32);s.u.tam.value.set(h*.55,h)}):l.forEach((s,i)=>{const u=(t*(.8+k*.35)+f+i/l.length)%1,m=q*(.62+k*.55);s.position.set(Math.sin(t*3+i*2+f)*.05,-.05+u*(.34+k*.24),Math.cos(t*2.3+i*1.7+f)*.05);s.scale.setScalar(tam*m*(1.1-u*.85));s.material.opacity=(.3+k*.25)*(1-u)*Math.min(1,u*6)})});
  }
  // Coloca un hueso siguiendo a su padre
  sigue(h){const p=this.h[h.pa];if(p){h.q.copy(p.q);h.p.copy(h.b).sub(p.b).applyQuaternion(p.q).add(p.p)}return h}
  punto(h,b,out){return out.copy(b).sub(h.b).applyQuaternion(h.q).add(h.p)}
  cerrar(k,c){const D=this.dedos[k],s=this.mazo&&k==='L'?limita((1.1-c)/.6,0,1):0;for(const{x,pulgar,k:n}of D.f){ // s = mano suelta: cada dedo un poco más doblado que el anterior, y nunca del todo quietos
      const i=/Index/.test(x.n)?0:/Middle/.test(x.n)?1:/Ring/.test(x.n)?2:3,a=s?c*(1-s)+s*(-.34+i*.13+.08*Math.sin(performance.now()*.0016-i*.7)):c;this.sigue(x);x.q.multiply(_q.setFromAxisAngle(D.eje,pulgar?(c-s*.35)*(n===1?.1:.45):a*(n===1?.85:1)))}D.fin.forEach(x=>this.sigue(x))}
  // Escribe las matrices que usa la tarjeta gráfica
  sube(){
    const M=this.sk.boneMatrices;let i=0;
    const pon=(b,p,q)=>{_x.copy(b).applyQuaternion(q);_x.subVectors(p,_x);_m.compose(_x,q,UNO).toArray(M,i++*16)};
    for(const h of this.h)pon(h.b,h.p,h.q);for(const t of this.telas)for(const n of t.n)pon(n.b,n.p,n.q);
    if(this.sk.boneTexture)this.sk.boneTexture.needsUpdate=true;
    for(const g of this.pegados){this.punto(g.h,g.o,g.obj.position);if(!g.recto)g.obj.quaternion.copy(g.h.q)}
  }
}

// Tela o cadena: nodos con inercia, sujetos por la primera fila
class Tela{
  constructor(t,e,h){
    this.t=t;this.h=h;this.n=t.p.map(([x,y,z],i)=>({b:V(x*e,y*e,z*e),p:V(x*e,y*e,z*e),a:V(x*e,y*e,z*e),r:V(0,0,0),q:new THREE.Quaternion(),f:i/t.cols|0,c:i%t.cols}));
    const N=this.n,C=t.cols,l=[];N.forEach((n,i)=>{if(n.f)l.push([N[i-C],n,1]);if(n.c)l.push([N[i-1],n,t.cierra?.2:.6]);if(n.f&&n.c){l.push([N[i-C-1],n,.25]);l.push([N[i-C],N[i-1],.25])}if(n.f>1)l.push([N[i-2*C],n,.12]);
      if(t.cierra&&n.c===C-1){const o=i-C+1;l.push([n,N[o],.2]);if(n.f)l.push([N[o-C],n,.25],[N[i-C],N[o],.25])}});
    this.l=l.map(([a,b,k])=>[a,b,a.b.distanceTo(b.b),k]);this.rest=N.map((n,i)=>this.base(n,i,'b',new THREE.Quaternion()).invert());this.nuevo=true;
    this.frente=t.hueso==='Hips';this.forma=t.forma??{capa:.1,cadena:0}[t.nombre]??.14;
    this.n.forEach((n,i)=>n.o=t.fuera?V(t.fuera[i][0],0,t.fuera[i][1]):V(0,0,1));
  }
  base(n,i,k,out){
    const N=this.n,C=this.t.cols,up=n.f<this.t.filas-1?_a.subVectors(n[k],N[i+C][k]):_a.subVectors(N[i-C][k],n[k]);
    const v=this.t.cierra;return C===1?out.setFromUnitVectors(ejeY,up.normalize()):marco(up,_b.subVectors(N[n.c<C-1?i+1:v?i-C+1:i][k],N[n.c?i-1:v?i+C-1:i][k]),out);
  }
  // mov = lo que avanzó el cuerpo, g = gravedad local, choques = [[a,b,radio]], suelo(p) corrige el piso
  paso(dt,t,mov,g,choques,suelo){
    const N=this.n,F=this.t.filas-1;for(const n of N)n.r.copy(n.b).sub(this.h.b).applyQuaternion(this.h.q).add(this.h.p);
    if(this.nuevo){this.nuevo=false;for(const n of N){n.p.copy(n.r);n.a.copy(n.r)}}
    if(dt>0){const pasos=2,s=Math.min(dt,.034)/pasos,ri=s*120,fre=Math.pow(.965,ri),cie=this.t.cierra,U=_U.copy(ejeY).applyQuaternion(this.h.q); // ri: el freno y la forma van por tiempo, no por cuadro; si no, a 144 Hz la tela no pesa
      for(let k=0;k<pasos;k++){
        for(const n of N){if(!n.f){n.p.copy(n.r);n.a.copy(n.r);continue}
          const v=n.f/F,w=v*s*s*2.2;_a.subVectors(n.p,n.a).multiplyScalar(fre);if(_a.lengthSq()>.01*ri*ri)_a.setLength(.1*ri);
          n.p.addScaledVector(mov,-.85/pasos);n.a.copy(n.p);n.p.add(_a).addScaledVector(g,s*s);
          n.p.z+=(Math.sin(t*1.9+n.c*.7+n.f*.5)-.5)*w;n.p.x+=Math.sin(t*1.3+n.f*.8)*w*.6;
          n.p.lerp(n.r,1-Math.pow(1-this.forma*(1-v)*(1-v),ri))}
        for(let it=0;it<5;it++){
          for(const[a,b,L,q]of this.l){_a.subVectors(b.p,a.p);const d=_a.length()||1e-4;if(q<1&&d<L&&d>L*.75)continue;const x=(d-L)/d*q;if(!a.f)b.p.addScaledVector(_a,-x);else{a.p.addScaledVector(_a,x*.5);b.p.addScaledVector(_a,-x*.5)}}
          for(const n of N)if(n.f){if(this.t.cierra)_o.copy(n.o).applyQuaternion(this.h.q);for(const[A,B,r,pierna]of choques){_b.subVectors(B,A);const u=limita(_a.subVectors(n.p,A).dot(_b)/(_b.lengthSq()||1),0,1);_c.copy(A).addScaledVector(_b,u);_a.subVectors(n.p,_c);
            if(pierna&&this.t.cierra){const s=_a.dot(_o),q=r*r-_a.lengthSq()+s*s;if(q>0&&s<Math.sqrt(q))n.p.addScaledVector(_o,Math.min(.3,Math.sqrt(q)-s)*.9);continue} // la falda siempre queda por fuera de la pierna
            const d=_a.length();if(d<r&&d>1e-4)n.p.addScaledVector(_a,(r-d)/d*.8)}suelo(n.p);
            if(this.t.tope){_a.subVectors(n.p,n.r);const m=this.t.tope*n.f/F;if(_a.lengthSq()>m*m)n.p.copy(n.r).add(_a.setLength(m))} // una melena no se aleja de la cabeza más que esto
            if(this.frente){_a.copy(n.o).applyQuaternion(this.h.q);const d=_b.subVectors(n.p,n.r).dot(_a)+.03+.09*n.f/F;if(d<0)n.p.addScaledVector(_a,-d)} // no se cuela entre las piernas hacia atrás
            if(cie){const T=N[n.c],d=_a.subVectors(n.p,T.p).dot(U)+.12*n.b.distanceTo(T.b);if(d>0){n.p.addScaledVector(U,-d);n.a.addScaledVector(U,-d)}}} // ni se queda vuelta hacia arriba después de una caída
        }}}
    N.forEach((n,i)=>{n.q.multiplyQuaternions(this.base(n,i,'p',_q),this.rest[i])});
  }
}
