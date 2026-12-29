// Lo que cada lugar deja encima de sus suelos y metales: nieve y hielo, ceniza, polvo, barro y charcos, óxido y rayones.
// Son trozos de shader que materia() (js/escenarios.js) mete en su sitio por la opción extra. k: clave propia; cab: funciones; cu: cuerpo; un: uniformes

const aparte=f=>{const q=seed,r=f();seed=q;return r}; // fabrica algo sin mover el azar con que se reparte el lugar
let GRIETAS=null;const grietas=()=>GRIETAS||(GRIETAS=aparte(()=>{seed=73;return mapaGrietas()})); // el mismo mapa para la tierra seca y para el hielo

/* ---------- piezas comunes ---------- */
// p: metros en el suelo; px: cuánto mide un pixel; cerca: 1 si se distinguen los granos; v: de la cámara al punto
const SUELO_G=RUIDO_G+`
  float capas(vec2 p){return n(p)*.6+n(p*2.7+4.)*.27+n(p*7.3)*.13;}
  float fres(vec3 v,vec3 m){return .03+.97*pow(1.-max(0.,dot(-v,m)),5.);}
  vec2 pega(vec3 o,vec3 r,float z){return o.xy+r.xy*((z-o.z)/min(r.z,-.02));}`; // dónde toca un reflejo el fondo que está en z
const SUELO_C='vec2 p=vMun.xz;vec3 v=normalize(vMun-cameraPosition);float px=length(fwidth(p)),lejos=1.-smoothstep(.07,.24,fwidth(p.y)),e=.012+px*.5;vec2 c=floor(p*150.);float cerca=1.-smoothstep(.4,1.5,px*150.),gn=mix(.5,h(c),cerca);';
const pone='normal=normalize((viewMatrix*vec4(wn,0.)).xyz);';

/* ---------- suelos ---------- */
// Bosque: el viento peina la nieve en ondas, los granos devuelven la luna y donde barrió queda el hielo, con sus grietas
const suNieve=()=>({k:'nieve',un:{tGr:{value:grietas()},tCi:{value:TX.cielo}},cab:'uniform sampler2D tGr,tCi;'+SUELO_G+HIELO_G+`
  float onda(vec2 p){float a=n(p*.45+3.),s=p.y*17.+p.x*7.+n(p*.55)*12.+n(p*1.7+7.)*3.;s=sin(s+.5*sin(s));return pow(.5+.5*s,1.6)*(.2+1.1*a);}
  float alto(vec2 p,float k){return onda(p)*.024*k+n(p*2.4)*.05+n(p*8.)*.009;}`,cu:SUELO_C+`
  float o=onda(p),h0=alto(p,lejos),nv=smoothstep(.08,.26,sampledDiffuseColor.g);vec2 g=vec2(alto(p+vec2(e,0.),lejos)-h0,alto(p+vec2(0.,e),lejos)-h0)/e;
  g+=(vec2(h(c+3.),h(c+7.))-.5)*.3*cerca;
  vec3 k=diffuseColor.rgb*(.8+.3*o*lejos+.18*gn);k*=mix(vec3(.66,.88,1.12),vec3(1.06,1.03,1.),clamp(o*lejos+n(p*1.3)*.4,0.,1.));
  float hi=smoothstep(.505,.545,capas(p*.36+vec2(5.3,1.1))-smoothstep(.97,.9,wn.y)*.4-smoothstep(-4.6,-6.5,p.y)*.3+(1.-nv)*.02-h0*.25),bo=hi*(1.-smoothstep(.55,1.,hi));
  // hielo: grietas blancas arriba y otras, más hondas, que se mueven con la mirada
  vec4 q=texture2D(tGr,p*.23+.31),q2=texture2D(tGr,(p+v.xz/max(-v.y,.12)*.07)*.31+.6);float gr=1.-smoothstep(.0,.45,q.a),gh=1.-smoothstep(.0,.8,q2.a);
  vec3 ag=mix(vec3(.012,.045,.062),vec3(.05,.15,.19),capas(p*1.1+9.));ag+=vec3(.1,.2,.24)*gh*.18;ag=mix(ag,vec3(.26,.4,.47),gr*.42);ag=mix(ag,vec3(.4,.52,.6),smoothstep(.55,.9,n(p*3.1)*.6+n(p*11.)*.4)*.3);${HIELO_C}
  vec2 gg=-(q.xy*2.-1.)*.4+(vec2(n(p*5.),n(p*5.+9.))-.5)*.06;vec3 liso=normalize(vec3(-gg.x*.35,1.,-gg.y*.35));
  wn=normalize(mix(wn-vec3(g.x,0.,g.y)*nv,liso,hi));`+pone+`
  diffuseColor.rgb=mix(k,ag*vColor,hi);roughnessFactor=mix(mix(roughnessFactor,.9,nv),.42,hi);
  vec3 r=reflect(v,wn);vec2 u=(pega(vMun,r,-26.)-vec2(-3.6,2.35))/vec2(47.,23.5)+.5;totalEmissiveRadiance+=texture2D(tCi,clamp(u,.01,.99),1.5).rgb*fres(v,wn)*1.5*hi*(1.-gr*.7);
  diffuseColor.rgb+=vec3(.12,.16,.18)*bo;
  totalEmissiveRadiance+=vec3(1.1,1.7,2.1)*step(.984,h(c+11.))*step(.8,fract(h(c+5.)*23.+dot(v,vec3(19.,23.,13.))))*cerca*nv*(1.-hi);`});

// Catedral: la ceniza entra primero por las juntas y se amontona al fondo; la losa que queda libre está pulida y devuelve los vitrales
const suCeniza=t=>({k:'ceniza',un:{t,tRo:{value:TX.roseton}},cab:'uniform sampler2D tRo;uniform float t;'+SUELO_G+LAVA_G+`
  float alto(vec2 p){return n(p*1.6)*.05+n(p*5.)*.016+n(p*17.)*.005;}`,cu:SUELO_C+`
  float ju=smoothstep(.55,.95,roughnessFactor),cal=capas(p*.42+vec2(2.4,7.7)),ce=smoothstep(.53,.68,cal+ju*.13+smoothstep(-2.8,-6.5,p.y)*.14+smoothstep(4.5,9.,abs(p.x))*.08+(n(p*21.)-.5)*.07);
  float h0=alto(p);vec2 g=vec2(alto(p+vec2(e,0.))-h0,alto(p+vec2(0.,e))-h0)/e+(vec2(h(c+3.),h(c+7.))-.5)*.35*cerca;
  vec3 k=vec3(.082,.076,.072)*(.35+.75*n(p*2.2)+.25*n(p*13.)+.3*(gn-.5));k=mix(k,vec3(.022,.018,.016),step(.94,gn)*cerca*.8);
  vec2 b=floor(p*58.);float br=step(.9965,h(b+2.))*(.35+.65*sin(t*(1.+2.*h(b))+h(b+9.)*6.3))*smoothstep(.5,.1,length(fract(p*58.)-.5));
  float pu=(1.-ce)*(1.-ju);vec3 lo=wn;wn=normalize(mix(lo,normalize(vec3(0.,1.,0.)-vec3(g.x,0.,g.y)),ce));`+pone+`
  float ro=roughnessFactor;diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.25*pu),k*vColor,ce);roughnessFactor=mix(mix(ro,.45+ro*.4,pu),1.,ce);
  vec3 r=reflect(v,normalize(mix(vec3(0.,1.,0.),lo,.35)+vec3(n(p*7.)-.5,0.,n(p*7.+5.)-.5)*.05));vec2 q=pega(vMun,r,-13.5),u=(q-vec2(0.,4.2))/3.56+.5;
  vec3 re=texture2D(tRo,clamp(u,0.,1.),2.5).rgb*vec3(2.2,1.3,.8)*smoothstep(.52,.44,length(u-.5));float a=abs(q.x);a=min(min(abs(a-4.65),abs(a-8.15)),abs(a-11.65));re+=vec3(1.1,.42,.14)*smoothstep(1.25,.7,a)*smoothstep(1.2,2.,q.y)*smoothstep(5.6,4.6,q.y);
  totalEmissiveRadiance+=re*fres(v,vec3(0.,1.,0.))*pu*(1.25-ro)*1.5+vec3(3.,.75,.12)*max(br,0.)*ce;${lavaSuelo('smoothstep(.56,.7,cal+ju*.1+smoothstep(-1.6,-4.5,p.y)*.1)*smoothstep(-.7,-1.7,p.y+n(p*2.)*.6)','.95')}`});

// Archivo: siglos de polvo; el sello del piso lo barre en círculos y deja la losa pulida
const suPolvo=()=>({k:'polvo',un:{},cab:SUELO_G+'\nfloat alto(vec2 p){return n(p*3.)*.012+n(p*9.)*.006+n(p*31.)*.002;}',cu:SUELO_C+`
  float ju=smoothstep(.45,.8,roughnessFactor),R=length((p-vec2(0.,-4.3))),an=atan(p.y+4.3,p.x),gi=n(vec2(R*6.5+n(vec2(an*2.5+3.,R*.8))*2.2,an*1.3+7.)),fi=n(vec2(R*42.,an*2.+3.));
  float cal=capas(p*.5+vec2(3.1,9.2))*.75+gi*.33,du=smoothstep(.5,.76,cal+ju*.12+smoothstep(2.6,5.5,R)*.13+(n(p*17.)-.5)*.1-smoothstep(3.,1.4,R)*.12);
  float h0=alto(p);vec2 g=vec2(alto(p+vec2(e,0.))-h0,alto(p+vec2(0.,e))-h0)/e+(vec2(h(c+3.),h(c+7.))-.5)*.25*cerca;
  vec3 k=vec3(.078,.072,.082)*(.5+.6*n(p*2.)+.2*gi+.35*(gn-.5));float pu=(1.-du)*(1.-ju);vec3 lo=wn;
  wn=normalize(mix(lo,normalize(mix(lo,vec3(0.,1.,0.),.65)-vec3(g.x,0.,g.y)),du));`+pone+`
  float ro=roughnessFactor;diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.3*pu),k*vColor,du*.8);roughnessFactor=mix(mix(ro,.36+.3*ro+.25*smoothstep(.6,.9,fi),pu),1.,du);
  vec3 r=reflect(v,normalize(mix(vec3(0.,1.,0.),lo,.4)+vec3(fi-.5,0.,n(p*7.+5.)-.5)*.06));vec2 q=pega(vMun,r,-13.8)-vec2(0.,3.);float l=length(q);
  totalEmissiveRadiance+=(vec3(.75,.4,1.9)*exp(-l*.62)+vec3(1.,.5,.2)*exp(-abs(abs(q.x)-6.)*.9)*exp(-abs(q.y)*.8)*.3)*fres(v,vec3(0.,1.,0.))*pu*(1.2-ro*.6-.4*fi)*2.1;`});

// Plaza: barro entre los adoquines, musgo en las juntas y charcos que devuelven el cielo enfermo
const suBarro=t=>({k:'barro',un:{t,tCi:{value:TX.cieloplaga}},cab:'uniform sampler2D tCi;uniform float t;'+SUELO_G+`
  float alto(vec2 p){return n(p*2.3)*.05+n(p*7.)*.022+n(p*23.)*.006;}`,cu:SUELO_C+`
  float cr=texture2D(roughnessMap,vRoughnessMapUv,1.).g,an=texture2D(roughnessMap,vRoughnessMapUv,5.).g,ju=smoothstep(.16,.03,sampledDiffuseColor.r*3.);
  float cal=capas(p*.4+vec2(8.2,3.3)),ag=smoothstep(.36,.24,cr+(n(p*9.)-.5)*.1),ba=smoothstep(.54,.68,cal*.72+(1.-an)*.42+ju*.1+(n(p*13.)-.5)*.1+smoothstep(-5.,-9.,p.y)*.08);ba=max(ba,ag);
  float h0=alto(p);vec2 g=vec2(alto(p+vec2(e,0.))-h0,alto(p+vec2(0.,e))-h0)/e;
  float mu=smoothstep(.5,.75,n(p*1.3+4.)*.6+ju*.5)*(1.-ba);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.06,.012)*(.5+n(p*40.)),mu*.75);
  vec3 k=vec3(.062,.043,.022)*(.55+.6*n(p*3.)+.3*n(p*19.))*vColor;float hu=smoothstep(.35,.75,n(p*2.1+1.)*.6+(1.-an)*.7);
  vec2 on=vec2(n(p*6.+vec2(t*.5,0.)),n(p*6.+vec2(3.,t*.45)))-.5;vec3 lm=vec3(on.x*.035,1.,on.y*.05);
  wn=normalize(mix(mix(wn,normalize(vec3(0.,1.,0.)-vec3(g.x,0.,g.y)),ba*.85),lm,ag));`+pone+`
  diffuseColor.rgb=mix(diffuseColor.rgb,k*mix(1.,.55,hu),ba);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.014,.015,.007),ag);roughnessFactor=mix(mix(max(roughnessFactor,.7),mix(.85,.5,hu),ba),.55,ag);
  vec3 r=reflect(v,wn);vec2 q=pega(vMun,r,-13.),w=pega(vMun,r,-26.);float ab=max(smoothstep(3.4,2.7,abs(q.x-.1)),smoothstep(4.4,5.6,q.y+n(vec2(q.x*2.,1.))));
  vec3 ci=texture2D(tCi,clamp((w-vec2(0.,2.9))/vec2(39.,19.5)+.5,.01,.99),1.).rgb*vec3(1.3,1.08,.8);
  totalEmissiveRadiance+=mix(vec3(.05,.045,.025),ci,ab)*fres(v,wn)*(ag*1.7+ba*hu*(1.-ag)*.22*smoothstep(.35,.7,n(p*11.)))*vColor;`});

/* ---------- metal ---------- */
// La rugosidad manda: espejo gastado, rayones brillantes, óxido mate que muerde a parches y lo que cae de arriba. es: tamaño del dibujo
const suMetal=({oxido=.55,color=[.2,.075,.028],hondo=[.055,.028,.02],polvo=0,capa=[.2,.18,.165],es=1,raya=1}={})=>({k:'metal',un:{uOx:{value:oxido},uRa:{value:raya},uEs:{value:es},uPo:{value:polvo},uRc:{value:V(...color)},uRh:{value:V(...hondo)},uPc:{value:V(...capa)}},
  cab:'uniform float uOx,uRa,uEs,uPo;uniform vec3 uRc,uRh,uPc;'+RUIDO_G+PICADO_G,cu:`
  vec3 P=vMun*uEs;vec2 a=P.xy+P.z*vec2(.7,.31),b=mat2(.8,.6,-.6,.8)*a;float px=length(fwidth(a)),fi=1.-smoothstep(.25,.9,px*60.);
  float ga=n(a*3.1)*.6+n(a*11.)*.4,ra=max(smoothstep(.84,.97,n(b*vec2(4.,120.))),smoothstep(.86,.97,n(a*vec2(110.,6.)+3.)))*fi*uRa;
  roughnessFactor=mix(roughnessFactor*mix(.6,1.25,ga),.3,ra*.7);diffuseColor.rgb*=.75+.45*ga+ra*.9;
  float ox=n(a*2.1+4.)*.5+n(a*6.3)*.27+n(a*19.)*.15+n(a*57.)*.08,mu=smoothstep(uOx,uOx+.05,ox);mu=max(mu,smoothstep(uOx-.12,uOx,ox)*smoothstep(.68,.76,n(a*74.))*fi);
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(uRc,uRh,clamp(smoothstep(uOx+.03,uOx+.16,ox)+.3*n(a*40.),0.,1.)),mu);roughnessFactor=mix(roughnessFactor,.9,mu);metalnessFactor*=1.-mu*.85;
  float sn=uPo*smoothstep(.55,.95,wn.y+(n(vMun.xz*9.)-.5)*.5);diffuseColor.rgb=mix(diffuseColor.rgb,uPc*(.7+.5*n(vMun.xz*31.)),sn);roughnessFactor=mix(roughnessFactor,1.,sn);metalnessFactor*=1.-sn;${PICADO_C}`});
const metal=(o,fl)=>materia('roca',{rep:1.5,rug:.6,met:.85,brillo:3.2,...o,extra:suMetal(o),fl}); // metal del escenario: conserva la luz fija de velas y braseros
// Lo mismo para una pieza suelta o que se mueve: el dibujo va pegado a ella
function gasta(m,o){const x=suMetal(o);
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,x.un);s.vertexShader='varying vec3 vMun;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMun=position;');
    s.fragmentShader='varying vec3 vMun;\n'+x.cab+'\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{vec3 wn=inverseTransformDirection(normal,viewMatrix);${x.cu}}`)};
  m.customProgramCacheKey=()=>'gasta';return m}
