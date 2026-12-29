// Pelo de verdad: miles de mechones cortos clavados en la piel del modelo, cada uno una cinta curva con las hebras recortadas.
// Se mueven con los mismos huesos y la misma tela que el cuerpo; las puntas se quedan atrás al correr y las mece el aire.

const HEBRAS=canvasTex(512,256,g=>{ // cuatro mechones: raíz abajo, puntas arriba
  let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;g.fillStyle='#000';g.fillRect(0,0,512,256);g.lineCap='round';
  for(let k=0;k<4;k++)for(let i=0;i<64;i++){const a=(r()-.5),x0=k*128+64+a*74,x1=k*128+64+a*46+(r()-.5)*34,y1=256*(.03+.55*Math.pow(r(),1.2)+Math.abs(a)*.4),c=110+r()*145|0,w=1.5+r()*2.4,m=(r()-.5)*16;
    for(let j=0;j<22;j++){const u=j/22,v=(j+1.2)/22,X=q=>x0+(x1-x0)*q+m*Math.sin(q*3.1),Y=q=>262+(y1-262)*q;g.strokeStyle=`rgb(${c},255,0)`;g.lineWidth=Math.max(.7,w*(1-Math.pow(u,1.7)));g.beginPath();g.moveTo(X(u),Y(u));g.lineTo(X(v),Y(v));g.stroke()}}
});
class Pelaje{
  constructor(fig,datos,puas,{ancho=.017,cae=.35,n=1}={}){
    const K=PIEZA[fig.tipo];this.mov={value:new THREE.Vector3()};this.t={value:0};
    if(!K.pelo){ // las púas talladas del modelo se hunden: ahora el pelo es de verdad
      const D=bytes(puas),d8=new Int8Array(D.buffer),p=K.g.attributes.position;for(let i=0;i<D.length;i+=5){const v=D[i]|D[i+1]<<8;p.setXYZ(v,p.getX(v)+d8[i+2]/2500*K.esc,p.getY(v)+d8[i+3]/2500*K.esc,p.getZ(v)+d8[i+4]/2500*K.esc)}
      K.pelo=Pelaje.arma(K,bytes(datos),ancho*K.esc,cae)}
    const base=fig.mat,m=this.mat=new THREE.MeshStandardMaterial({map:base.map,roughnessMap:base.roughnessMap,roughness:.82,metalness:0,side:THREE.DoubleSide,envMapIntensity:1.1,alphaToCoverage:!LIGERO});
    m.onBeforeCompile=(s,r)=>{base.onBeforeCompile.call(base,s,r);Object.assign(s.uniforms,{uHeb:{value:HEBRAS},uMovP:this.mov,uTP:this.t});
      s.vertexShader='attribute vec4 mech;uniform vec3 uMovP;uniform float uTP;varying vec4 vMech;\n'+s.vertexShader.replace('#include <skinning_vertex>','#include <skinning_vertex>\nvMech=mech;{float v=mech.y*mech.y;transformed+=v*(uMovP+vec3(sin(uTP*1.7+mech.w*6.3+transformed.y*3.),0.,sin(uTP*2.3+mech.w*4.))*.004);}');
      s.fragmentShader='uniform sampler2D uHeb;varying vec4 vMech;float aHeb;\n'+s.fragmentShader
        .replace('#include <map_fragment>','#include <map_fragment>\n{vec4 h=texture2D(uHeb,vec2((vMech.x*.94+.03+vMech.z)*.25,vMech.y));aHeb=h.g;'+(LIGERO?'if(aHeb<.45)discard;':'aHeb=clamp((aHeb-.42)/max(fwidth(aHeb),.05)+.5,0.,1.);if(aHeb<.06)discard;')+'}')
        .replace('#include <color_fragment>','#include <color_fragment>\n{vec4 h=texture2D(uHeb,vec2((vMech.x*.94+.03+vMech.z)*.25,vMech.y));float g=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(g),.25)*mix(.55,1.35,vMech.y)*(.4+.95*h.r)*(vMech.w<.01?.62:.74+.5*vMech.w);}')
        .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;if(vMech.w<.01&&dot(normal,vViewPosition)<0.){normal=-normal;diffuseColor.rgb*=.3;}')
        .replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=aHeb;')};
    m.customProgramCacheKey=()=>'pelo'+fig.tipo+fig.alt;
    const o=this.malla=new THREE.SkinnedMesh(K.pelo,m);o.bindMode='detached';o.bind(fig.sk,new THREE.Matrix4());o.frustumCulled=false;o.receiveShadow=true;o.castShadow=false;fig.B.add(o);
  }
  static arma(K,D,ancho,cae){
    const G=K.g,I=G.index.array,P=G.attributes.position,U=G.attributes.uv,J=G.attributes.skinIndex.array,W=G.attributes.skinWeight.array,S=3,V_=(S+1)*2,n=Math.floor(D.length/12/(LIGERO?3:1)),d8=new Int8Array(D.buffer,D.byteOffset);
    const p=new Float32Array(n*V_*3),q=new Float32Array(n*V_*3),u=new Float32Array(n*V_*2),h=new Float32Array(n*V_*4),j=new Uint8Array(n*V_*4),w=new Uint8Array(n*V_*4),ix=new Uint32Array(n*S*6);
    const o=V(0,0,0),no=V(0,0,0),di=V(0,0,0),la=V(0,0,0),a=V(0,0,0),e=V(0,0,0);let s=5,z=0;const r=()=>(s=s*16807%2147483647)/2147483647;
    for(let i=0;i<n;i++){const k=i*12,t=(D[k]|D[k+1]<<8)*3,b1=D[k+2]/255,b2=D[k+3]/255,b=[1-b1-b2,b1,b2],L=D[k+4]/2500*K.esc,v0=i*V_;let uu=0,uv=0;o.set(0,0,0);no.set(0,0,0);
      for(let c=0;c<3;c++){const x=I[t+c];o.addScaledVector(a.fromBufferAttribute(P,x),b[c]);uu+=U.getX(x)*b[c];uv+=U.getY(x)*b[c]}no.set(d8[k+8],d8[k+9],d8[k+10]).normalize();no.x+=(r()-.5)*.5;no.y+=(r()-.5)*.5;no.z+=(r()-.5)*.5;no.normalize();
      const m=I[t+b.indexOf(Math.max(...b))]*4;di.set(d8[k+5],d8[k+6],d8[k+7]).normalize();la.crossVectors(di,no).normalize().applyAxisAngle(di,(r()-.5)*1.5);const an=ancho*(.7+.6*r())*(LIGERO?1.7:1),vr=r()*4|0,az=r()*(D[k+11]?.01:1);
      o.addScaledVector(no,-.004);
      for(let f=0;f<=S;f++){const v=f/S;a.copy(o).addScaledVector(di,L*v).addScaledVector(no,-L*cae*v*v);
        for(let c=0;c<2;c++){const g=v0+f*2+c;e.copy(a).addScaledVector(la,(c-.5)*an*(1+.25*v));p.set([e.x,e.y,e.z],g*3);e.copy(no).addScaledVector(di,.35*v).normalize();q.set([e.x,e.y,e.z],g*3);u.set([uu,uv],g*2);h.set([c,v,vr,az],g*4);for(let y=0;y<4;y++){j[g*4+y]=J[m+y];w[g*4+y]=W[m+y]}}
        if(f<S){const g=v0+f*2;ix.set([g,g+1,g+2,g+2,g+1,g+3],z);z+=6}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setAttribute('mech',new THREE.BufferAttribute(h,4));g.setAttribute('skinIndex',new THREE.BufferAttribute(j,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(w,4,true));g.setIndex(new THREE.BufferAttribute(ix,1));return g;
  }
  // mov: lo que avanzó el cuerpo en este cuadro, en su propio espacio
  paso(dt,t,mov){this.t.value=t;if(dt>0){const m=this.mov.value;_a.copy(mov).multiplyScalar(-.012/dt);if(_a.lengthSq()>.0012)_a.setLength(.035);m.lerp(_a,1-Math.exp(-dt*9))}}
}
