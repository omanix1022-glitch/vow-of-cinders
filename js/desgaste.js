/* Lava que se enfría, hielo con burbujas y metal gastado: trozos de shader para los suelos, los herrajes y las armaduras.
Adaptado de glsl-studies (github.com/gokayfem/glsl-studies):

MIT License

Copyright (c) 2026 Gökay Aydoğan

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

/* ---------- lava ---------- */
// costra: x, altura de la piel arrugada; y, metros hasta la grieta más cercana. Necesita n() de RUIDO_G
const LAVA_G=`
  float cordon(float a){return sqrt(.51-.5*cos(a+.38*sin(a-.85)));}
  vec2 costra(vec2 p){vec2 w=p+vec2(n(p*1.3),n(p*1.3+9.))*.8;float d=min(abs(n(w*1.7)-.5)/2.6,abs(n(w*3.9+5.)-.5)/6.+.008)+(n(p*31.)-.5)*.014;d=max(d,0.);
    float a=w.y*58.+n(p*1.9+3.)*17.+sin(w.x*2.3)*3.;return vec2((cordon(a)*.011+n(p*8.)*.03+n(p*43.)*.003)*smoothstep(0.,.06,d)-.03*smoothstep(.035,0.,d),d);}
  vec3 grietaViva(float d,float f){float k=exp(-d*95.)*f;return vec3(6.5*k*k,2.5*k*k*k,.32*k*k*k*k)+vec3(.11,.021,.002)*exp(-d*24.)*f;}`;
// Cubre el suelo donde la es 1; vive: cuánto le queda de calor
const lavaSuelo=(la,vive)=>LIGERO?'':`
  {float la=${la};if(la>.004){vec2 C=costra(p);float E=.007+px*.5;vec2 G=vec2(costra(p+vec2(E,0.)).x-C.x,costra(p+vec2(0.,E)).x-C.x)/E;
  float bo=smoothstep(.0,.5,la)*smoothstep(1.,.5,la);la=smoothstep(.25,.55,la);wn=normalize(mix(wn,normalize(vec3(-G.x,1.,-G.y)),la));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);
  diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.7*bo),vec3(.019,.0165,.016)*(.6+.9*n(p*5.)+28.*max(C.x-.012,0.)),la);roughnessFactor=mix(roughnessFactor,mix(.62,.95,n(p*13.)),la);metalnessFactor*=1.-la;
  float f=(${vive})*(.45+.75*smoothstep(.3,.7,n(p*.9+vec2(t*.05,3.))))*(.86+.14*sin(t*1.3+n(p*2.)*9.));totalEmissiveRadiance=mix(totalEmissiveRadiance,grietaViva(C.y,max(f,0.)),la);}}`;

/* ---------- hielo ---------- */
// Burbujas de gas atrapadas en pilas de discos blancos, cada uno a su hondura: al moverse la cámara se deslizan unos bajo otros
const HIELO_G=`
  vec4 burbujas(vec2 p,vec2 s,float w){float ve=1.;vec3 c=vec3(0.);
    for(int i=0;i<6;i++){float z=.025+float(i)*.062;vec2 q=(p+s*z)*3.4,id=floor(q),f=q-id-.5;float a=h(id+3.1);if(a<.42)continue;
      vec2 o=(vec2(h(id+7.),h(id+13.))-.5)*.42+(vec2(h(id+float(i)*5.+1.),h(id+float(i)*5.+2.))-.5)*.09;float r=(.07+.2*h(id+21.))*(.55+.6*h(id+float(i)*3.7+31.)),d=length((f-o)*vec2(1.,.9+.2*a))+(n(q*7.)-.5)*.03,b=.012+w*2.7;
      float m=smoothstep(r+b,r-b,d)*step(h(id+float(i)*9.+17.),.8),bo=smoothstep(.55,1.,d/r);c+=ve*m*(.42+.36*bo)*exp(-vec3(4.65,1.7,1.3)*z*1.5);ve*=1.-m*(.5+.35*bo);}
    return vec4(c,ve);}`;
const HIELO_C=LIGERO?'':`
  if(hi>.01){vec4 B=burbujas(p,v.xz/max(-v.y,.12)*.75,px);ag=ag*B.a+B.rgb*vec3(.62,.78,.86);}`;

/* ---------- metal ---------- */
// picado: hoyos que abre el óxido. xy, hacia dónde cae la pared; z, hondura
const PICADO_G=LIGERO?'':`
  vec3 picado(vec2 a,float e,float ca){vec2 q=a*e,id=floor(q),f=q-id-.5-(vec2(h(id+1.),h(id+8.))-.5)*.5;float r=.06+.24*h(id+4.)*h(id+5.),d=length(f)/r+(n(q*6.)-.5)*.5;return vec3(f/r*smoothstep(1.1,.7,d)*smoothstep(.15,.6,d),smoothstep(1.,.5,d))*step(1.-ca,h(id+41.));}`;
// Va detrás del óxido de suMetal: hoyos con su sombra, y el agua que escurre teñida por debajo de lo oxidado
const PICADO_C=LIGERO?'':`
  {float ca=smoothstep(uOx-.24,uOx,ox)*(1.-sn);vec3 k=picado(a,10.,ca*.85)+picado(b,27.,ca*.8)*.7*fi;vec3 D=vec3(k.xy,k.x*.7+k.y*.31);D-=wn*dot(D,wn);normal=normalize(normal+(viewMatrix*vec4(D,0.)).xyz*.8);
  float ho=min(k.z,1.);diffuseColor.rgb*=1.-.6*ho;roughnessFactor=mix(roughnessFactor,.95,ho);metalnessFactor*=1.-.5*ho;
  float ch=smoothstep(.46,.72,n(vec2(a.x*15.,a.y*.9))*.7+n(vec2(a.x*41.,a.y*1.7+3.))*.3)*smoothstep(uOx-.28,uOx-.05,n(a*1.4+4.)*.6+n(a*4.)*.4)*(1.-abs(wn.y))*(1.-mu)*(1.-sn);
  diffuseColor.rgb=mix(diffuseColor.rgb,uRc*.8,ch*.75);roughnessFactor=mix(roughnessFactor,.8,ch*.6);metalnessFactor*=1.-.45*ch;}`;
// Armaduras y armas: lo que sobresale queda bruñido por el roce, lo hondo guarda mugre, y por encima corren rayones finos. Va pegado al dibujo de la pieza
function gastar(s){
  s.uniforms.uVivo=VIVO;s.fragmentShader=`uniform float uVivo;
float gH(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);} // Hash without Sine, Copyright (c)2014 David Hoskins, MIT License
float gN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gH(i),gH(i+vec2(1,0)),f.x),mix(gH(i+vec2(0,1)),gH(i+1.),f.x),f.y);}
`+s.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
{float mt=smoothstep(.45,.85,metalnessFactor)*uVivo;if(mt>.01){vec2 a=vMapUv;const vec3 L=vec3(.3,.6,.1);float l=dot(texture2D(map,a).rgb,L),m=dot(texture2D(map,a,4.).rgb,L),f=clamp((l-m)/(m+.03),-1.,1.),al=max(f,0.),ho=max(-f,0.);
float w=length(fwidth(a)),fi=1.-smoothstep(.3,1.1,w*400.),pa=gN(a*46.)*.6+gN(a*131.)*.4;vec2 b=mat2(.86,.5,-.5,.86)*a;
float ra=max(smoothstep(.85,.97,gN(b*vec2(16.,400.))),smoothstep(.88,.98,gN(a*vec2(370.,13.)+7.)))*fi*smoothstep(.3,.6,pa);
diffuseColor.rgb*=1.+mt*(.9*al-.6*ho+.5*(pa-.5)+1.3*ra);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.05,.82,.62),mt*ho*.6);
roughnessFactor=clamp(roughnessFactor+mt*(-.2*al+.3*ho+.5*(pa-.5)-.16*ra),.12,1.);}}`);
}
