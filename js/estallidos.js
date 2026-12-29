// Estallidos dibujados: el efecto propio de cada peleador, en hojas de 36 cuadros (js/estampas.js).
// suelo: altura del piso dentro del cuadro (o del centro, si flota); luz: fuerza; bucle: segundos que tarda en repetirse, sin salto

const ESTALLIDO={kaelor:{suelo:.52,luz:1.25},vornak:{suelo:.095,luz:.9},vaelen:{suelo:.5,luz:1.05,bucle:2.4},voto:{suelo:.2,luz:1},lobo:{suelo:.2,luz:1.25,tinte:[.72,.95,1.5],bucle:1.5},lynk:{suelo:.25,luz:.62,tinte:[1,.86,.6],bucle:1.8},paula:{suelo:.135,luz:.95},maia:{suelo:.065,luz:1.5,bucle:1.1},astrid:{suelo:.2,luz:1},isolde:{suelo:.22,luz:1},emma:{suelo:.5,luz:.85,bucle:2.2}};
// De cara a la cámara, pero de pie. Lo que cae por debajo del piso se acerca por su propio rayo hasta posarse en él: ni se corta ni cambia de sitio en la imagen
const ESTALLIDO_V=`uniform vec2 tam;uniform float suelo,cara;varying vec2 q;
void main(){q=uv;vec3 o=modelMatrix[3].xyz,d=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0])),w=o+d*(uv.x-.5)*tam.x*cara+vec3(0.,(uv.y-suelo)*tam.y,0.);
if(w.y<.012&&cameraPosition.y>.1)w=cameraPosition+(w-cameraPosition)*(cameraPosition.y-.012)/(cameraPosition.y-w.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const ESTALLIDO_F=`uniform sampler2D t;uniform float f,sig,v;uniform vec3 luz;varying vec2 q;
vec4 cel(float n){vec2 p=(vec2(mod(n,6.),5.-floor(n/6.))+clamp(q,.004,.996))/6.;p.y*=.5;vec3 c=texture2D(t,p+vec2(0.,.5)).rgb;return vec4(c*c*4.,texture2D(t,p).g);}
void main(){vec4 c=mix(cel(floor(f)),cel(sig),fract(f));c.a=smoothstep(.02,1.,c.a);gl_FragColor=vec4(c.rgb*luz,c.a)*v;}`;

class Estallidos{
  constructor(g){
    const pl=new THREE.PlaneGeometry(1,1,1,24);this.tx={};
    this.l=Array.from({length:8},()=>{const m=new THREE.Mesh(pl,new THREE.ShaderMaterial({uniforms:{t:{value:null},f:{value:0},sig:{value:0},v:{value:0},luz:{value:new THREE.Vector3()},tam:{value:new THREE.Vector2()},suelo:{value:0},cara:{value:1}},vertexShader:ESTALLIDO_V,fragmentShader:ESTALLIDO_F,side:THREE.DoubleSide,...PREMUL}));m.frustumCulled=false;m.visible=false;g.add(m);return{m,v:0}});
  }
  // Sube a la tarjeta las hojas de los que van a pelear y suelta las demás
  prepara(r,tipos){
    for(const n in this.tx)if(!tipos.includes(n)){for(const d of this.l)if(d.n===n){d.v=0;d.m.visible=false}this.tx[n].dispose();delete this.tx[n]}
    for(const n of tipos){if(this.tx[n]||typeof ESTAMPAS==='undefined'||!ESTAMPAS[n])continue;
      const t=this.tx[n]=new THREE.Texture(),i=new Image();t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;i.src=ESTAMPAS[n];
      i.decode().then(()=>{if(this.tx[n]!==t)return;if(LIGERO){const c=document.createElement('canvas');c.width=i.width/2;c.height=i.height/2;c.getContext('2d').drawImage(i,0,0,c.width,c.height);t.image=c}else t.image=i;t.needsUpdate=true;r.initTexture(t);t.lista=true}).catch(()=>{})}
  }
  // seg: cuánto dura; sigue: peleador al que acompaña, a dx de él; pecho: la figura de la que cuelga; espera: segundos hasta que aparece
  pon(n,x,y,tam,seg,{z=0,op=1,cara=1,sigue=null,dx=0,espera=0,entra=.08,sale=.25,pecho=null}={}){
    const t=this.tx[n],E=ESTALLIDO[n];if(!t||!t.lista)return false;
    const d=this.l.find(d=>d.v<=0)||this.l.reduce((a,b)=>a.v<b.v?a:b),u=d.m.material.uniforms;Object.assign(d,{n,E,x,y,z,v:seg,t:seg,e:espera,op,sigue,dx,entra,sale,pecho});
    u.t.value=t;u.tam.value.set(tam,tam);u.suelo.value=E.suelo;u.cara.value=cara<0?-1:1;u.luz.value.set(...E.tinte||[1,1,1]).multiplyScalar(E.luz);d.m.visible=false;d.m.renderOrder=z<0?4:6;d.m.layers.set(0);if(E.suelo>=.5)d.m.layers.enable(1);return true;
  }
  paso(dt){
    for(const d of this.l){if(d.v<=0)continue;if(d.e>0){d.e-=dt;continue}
      d.v-=dt;if(!(d.m.visible=d.v>0))continue;const u=d.m.material.uniforms,s=d.t-d.v,k=d.E.bucle?s/d.E.bucle*36%36:Math.min(34.99,s/d.t*35);
      u.f.value=k;u.sig.value=(Math.floor(k)+1)%36;u.v.value=d.op*Math.min(1,s/d.entra,d.v/d.sale);
      d.m.position.set(d.sigue?d.sigue.x+d.dx:d.x,d.y+(d.sigue?d.sigue.y:0),d.z);
      if(d.pecho){const p=d.m.position;d.pecho.B.localToWorld(p.copy(d.pecho.id.Spine2.p));p.x+=d.dx;p.y+=d.y;p.z=Math.min(p.z,0)+d.z}}
  }
}
