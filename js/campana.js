// La campana de Isolde y su cadena. Fuera de los ataques es un péndulo que cuelga de la mano; en un ataque sigue
// un camino que cae justo en los cuadros que pegan. Todo va en el espacio de la figura: +z mira al rival, -x mira a la cámara.

// Lanzamiento: hasta dónde llega la campana en cada cuadro. Lo usan las reglas (la caja) y el dibujo, para que siempre coincidan.
// tc = cuadro en que tocó al rival: se queda un instante, y la cadena la trae de vuelta sola.
function vueloCampana(g,t,heavy,tc){
  const L=g.lanza,mx=heavy?L.H:L.L,va=t=>L.de+(mx-L.de)*Math.max(0,Math.min(1,(t-g.st)/(g.ac-3))),t0=tc?tc+4:g.st+g.ac,z=va(tc?Math.min(t,tc):t);
  if(t<=t0)return z;const u=Math.min(1,(t-t0)/15);return z+(.5-z)*u*u*(3-2*u);
}
// Caminos del centro de la campana: [cuadro del juego, z, y, x]. Empiezan donde esté y terminan sueltos
const RUTA={
  LP:[[2,.35,1.25,-.42],[5,1.28,1.5,-.12],[8,1.34,1.48,0],[13,.7,1.05,-.2]],
  cLP:[[2,.4,.75,-.4],[5,1.25,1,-.12],[8,1.3,.98,0],[13,.7,.65,-.2]],
  LK:[[3,-.3,.62,-.5],[7,1.2,.62,-.3],[11,1.45,.95,-.22],[19,.4,.5,-.4]],
  cLK:[[2,-.25,.45,-.5],[6,1.15,.32,-.3],[9,1.3,.42,-.24],[17,.45,.36,-.4]],
  HP:[[5,-.55,1.5,-.35],[10,-.3,2.6,-.12],[13,.75,2.65,0],[15,1.5,1.55,0],[17,1.65,.4,0],[19,1.65,.3,0],[27,1.4,.3,-.05],[37,.65,.5,-.3]],
  cHP:[[4,-.35,.4,-.45],[7,.35,.36,-.35],[10,.95,1.3,-.1],[13,.75,2.45,0],[16,.25,2.8,.05],[24,-.35,1.9,-.35],[33,.1,.7,-.5]],
  cHK:[[6,-.75,.36,-.75],[11,.35,.33,-1.05],[14,1.75,.33,-.35],[17,1.65,.33,.5],[21,.7,.36,.8],[30,.55,.4,.1]],
  jL:[[2,.3,.95,-.4],[5,.75,.85,-.12],[9,.85,.65,0],[16,.55,.6,-.3]],
  jH:[[4,-.35,1.9,-.3],[7,.3,2.25,0],[10,1.15,1.3,0],[15,1.15,.35,0],[22,.5,.35,-.3]],
  TH:[[5,.3,.8,-.5],[12,.4,.7,-.5]],
  TH_g:[[8,-.3,.9,-.6],[16,-.6,1.5,-.4],[21,.2,1.9,-.15],[24,.95,1.3,0],[28,1.2,1.15,0],[38,.6,.6,-.3]],
  campanada:[[2,.25,.42,-.4],[5,.75,1.1,-.15],[8,.85,2.1,0],[11,.55,2.85,0],[14,.05,3.05,-.05],[20,-.55,2.2,-.35],[30,.1,.7,-.5]],
  doblar:[[8,-.1,1.3,-.35],[16,.5,1.75,-.1],[22,.62,1.45,0],[25,.7,1.35,0],[34,.6,1.4,-.05],[44,.45,.8,-.3]],
  foco:[[3,-.5,1.7,-.4],[9,1.35,1.35,-.05],[13,1.5,1.2,.05],[24,.6,.7,-.3]],
};
const abajo_=new THREE.Vector3(0,-1,0);
class Campana{
  constructor(fig,alt){
    const S=PIEZA.campana,luz=alt?0xffb060:0xff9dbc;this.fig=fig;this.esc=S.esc;
    this.mat=new THREE.MeshStandardMaterial({map:S.tex,roughnessMap:S.orm,metalnessMap:S.orm,roughness:1,metalness:1,envMapIntensity:1.4,side:THREE.DoubleSide,emissive:luz,emissiveMap:S.tex,emissiveIntensity:0});this.mat.onBeforeCompile=pulir;this.mat.customProgramCacheKey=()=>'acero';
    const g=this.g=group(fig.B),y=.673*S.esc;mesh(S.g,this.mat,g,0,-y,0).frustumCulled=false;this.brillo=glow(g,luz,1.5,0,-.33*S.esc,0,0);
    this.dy=.31*S.esc;fig.garra=[group(g,0,-.12*S.esc,0),group(g,0,-.56*S.esc,0)];
    const n=this.n=210,hierro=new THREE.MeshStandardMaterial({color:alt?0x6b5a3c:0x57504a,roughness:.5,metalness:.9,envMapIntensity:1.3});
    this.cad=new THREE.InstancedMesh(new THREE.TorusGeometry(.027,.0085,5,9).scale(1,1.45,1),hierro,n);this.cad.frustumCulled=false;this.cad.castShadow=true;this.cad.count=0;fig.B.add(this.cad);
    this.C=V(-.4,.4,.1);this.v=V(0,0,0);this.D=V(0,-1,0);this.K=V(0,0,0);this.kv=V(0,0,0);this.P0=V(0,0,0);this.clave='';this.tA=0;this.L=.5;this.w=0;this.cola=0;this.colaV=0;this.toque=0;
  }
  // Camino suave por los puntos, saliendo de donde estaba la campana
  camino(R,t,o){
    const P=i=>i<0?[0,this.P0.z,this.P0.y,this.P0.x]:R[i],n=R.length;let i=-1;while(i<n-2&&t>=R[i+1][0])i++;
    const a=P(i),b=P(i+1),h=b[0]-a[0],u=limita((t-a[0])/h,0,1),q=i>-1?P(i-1):null,s=i<n-2?P(i+2):null,u2=u*u,u3=u2*u,
      k=j=>{const m0=q?(b[j]-q[j])/(b[0]-q[0]):[0,this.v0.z,this.v0.y,this.v0.x][j]/60,m1=s?(s[j]-a[j])/(s[0]-a[0]):(b[j]-a[j])/h*.6;return(2*u3-3*u2+1)*a[j]+(u3-2*u2+u)*h*m0+(3*u2-2*u3)*b[j]+(u3-u2)*h*m1};
    return o.set(k(3),k(2),k(1));
  }
  paso(act,f,t,dt,mov,dy,y){
    const m=this.fig,g=f.mv,atk=f.st==='atk'||f.st==='grab',piso=-y,mR=m.punto(m.miembros[-1].H,m.dedos.R.centro,V(0,0,0)),mL=m.punto(m.miembros[1].H,m.dedos.L.centro,V(0,0,0)),C=this.C,v=this.v,antes=C.clone(),h=Math.min(dt,.033);
    const id=atk?g.ultra===1?'ronda':g.id:'',clave=atk?f.st+id+(f.guion>=0?f.guion:''):'';
    if(clave!==this.clave||atk&&f.t<this.tA-1){this.P0.copy(C);this.v0=v.clone().clampLength(0,5);this.clave=clave;this.suelta=false}this.tA=f.t;
    if(!isFinite(C.x)){C.set(-.4,.4,.1);v.set(0,0,0)}
    // ¿gira alrededor de ella? w = cuánto manda el giro
    const fin=atk?g.st+g.ac:0,gira=atk&&(id==='ronda'&&t>3&&t<fin+4||id==='HK'&&t>3&&t<fin+4||id==='super'&&(t>8&&t<40||g.ultra===2&&t<40&&t>3));
    this.w+=((gira?1:0)-this.w)*(1-Math.exp(-h*(gira?16:13)));
    let D=null,libre=true,alza=0;
    if(atk){
      libre=false;const X=f.dx||1.7;
      if(id==='tiro'){
        const z=vueloCampana(g,t,f.heavy,f.tc),q=limita((t-2)/8,0,1);
        if(t<g.st){ // la hace girar en vertical a su lado antes de soltarla
          const a=(g.st-t)/g.st*-9.4+.2,r=.62;_v.set(-.42*(1-t/g.st*.6),1.2+Math.sin(a)*r,-.05+Math.cos(a)*r+t/g.st*.1);C.copy(this.P0).lerp(_v,suave(q));
          const u=limita((t-g.st+3)/3,0,1);if(u>0)C.lerp(_v.set(-.08,1.25,z),u);
        }else{C.set(-.08*(1-limita((t-g.st)/5,0,1)),1.25,z);if(t>g.st+g.ac+15||f.tc&&t>f.tc+19)libre=true}
      }else if(id==='cielo'){
        const s=g.st;
        if(t<s-8)this.camino([[7,.25,.7,-.4],[12,.5,2.2,-.15],[s-8,X*.75,6.4,0]],t,C);
        else if(t<s){const u=(t-s+8)/8;C.set(0,6.4+(.31-6.4)*u*u,X);D=abajo_}
        else if(t<s+9){C.set(0,.31,X);D=abajo_}
        else{const u=limita((t-s-9)/16,0,1),e=suave(u);C.set(-.4*e,.31+.25*Math.sin(u*3.14),X+(.45-X)*e);if(u>=1)libre=true}
        alza=t<s+9?limita((t-6)/8,0,1):Math.exp(-(t-s-9)*.35);
      }else if(id==='super'){
        if(t<=12&&!gira)this.camino([[5,.35,1.6,-.3],[12,.9,1.6,-.5]],t,C);
        else if(t>=38)this.camino([[38,this.P1?this.P1.z:0,this.P1?this.P1.y:1,this.P1?this.P1.x:0],[44,-.3,2.5,-.1],[47,.6,2.8,0],[50,1.5,1.5,0],[52,1.7,.4,0],[62,1.6,.3,0],[74,.6,.5,-.3]],t,C);
        if(t<38)this.P1=C.clone();if(t>74)libre=true;
      }else{const R=RUTA[f.st==='grab'?'TH_g':id];if(R){if(t<=R[R.length-1][0]+1)this.camino(R,t,C);else libre=true}else libre=!gira}
    }
    if(libre&&this.w>.5)libre=false;
    if(libre){ // péndulo
      if(!this.suelta){this.suelta=true;this.L=Math.max(.3,C.distanceTo(mR))}
      const meta=limita(mR.y-piso-.34,.28,.62);this.L+=limita(meta-this.L,-5.5*h,5.5*h);
      if(h>0){
        C.z-=mov*.4;C.y-=dy*.12;v.y-=11*h;v.multiplyScalar(Math.exp(-h*2.2)) /* pesa: el paso y el salto la mecen poco */;C.addScaledVector(v,h);
        const q=Math.hypot(C.x,C.z),r=.42;if(q<r&&C.y<mR.y+.2){const k=q>.01?r/q:1;C.x=q>.01?C.x*k:-r;C.z*=k}
        _v.subVectors(C,mR);const d=_v.length();if(d>this.L)C.copy(mR).addScaledVector(_v,this.L/d);
        if(C.y<piso+.3){C.y=piso+.3;const k=Math.exp(-h*7);v.x*=k;v.z*=k}
        _v.subVectors(C,antes);_v.z+=mov*.4;_v.y+=dy*.12;v.copy(_v.divideScalar(h)).clampLength(0,6);
      }
    }
    if(this.w>.002){ // la da vueltas con todo el cuerpo: sale recta de entre las manos
      const c=m.id.Hips.p,q=_v.copy(mR).add(mL).multiplyScalar(.5).sub(c).setY(0).normalize(),r=id==='super'?1.75:1.5;_c.set(c.x+q.x*r,1.12,c.z+q.z*r);C.lerp(_c,suave(this.w));
    }
    if(!libre&&h>.001)v.subVectors(C,antes).divideScalar(h).clampLength(0,8);
    // la boca mira lejos de la mano; muy cerca, hacia abajo
    const d=_v.subVectors(C,mR).length(),dir=_v.divideScalar(Math.max(d,.01)).lerp(abajo_,limita((.42-d)/.25,0,1)*.9);if(D)dir.copy(D);if(id==='doblar'&&t>10&&t<40)dir.lerp(abajo_,.75);
    if(dir.lengthSq()<.01)dir.copy(abajo_);dir.normalize();
    if(this.D.dot(dir)<-.95)this.D.x+=.2;this.D.lerp(dir,1-Math.exp(-h*(D?60:atk?34:16))).normalize();
    if(id==='doblar'&&t>g.st&&t<g.st+22){const a=Math.sin((t-g.st)*.75)*.3*Math.exp(-(t-g.st)*.12);this.D.applyAxisAngle(V(1,0,0),a*.25)}
    const p=C.clone().addScaledVector(this.D,-this.dy);aim(this.g,p,p.clone().add(this.D),Math.abs(this.D.z)>.85?V(0,1,0):V(0,0,1));
    // brilla al llenarse los toques y al tañer
    this.toque*=Math.exp(-h*4);const lleno=(f.toques||0)/3,l=.5+.5*Math.sin(act.t*5);this.mat.emissiveIntensity=lleno*(.5+.35*l)+this.toque*3+(atk&&g.sup?1:0);this.brillo.material.opacity=limita(lleno*.1+this.toque*.55+(atk&&g.sup?.18:0),0,.7);
    this.cadena(p,mR,mL,piso,h,alza,atk);
  }
  /* ---------- eslabones ---------- */
  cadena(p,mR,mL,piso,h,alza,atk){
    let n=0;const paso=.066,M=new THREE.Matrix4(),X=V(0,0,0),Y=V(0,0,0),Z=V(0,0,0),a=V(0,0,0),b=V(0,0,0);
    // tramo sigue una curva y va poniendo un eslabón cada paso
    const tramo=(fn,seg,par)=>{let resto=0;fn(0,a);for(let i=1;i<=seg;i++){fn(i/seg,b);if(b.y<piso+.03)b.y=piso+.03;Y.subVectors(b,a);const L=Y.length();if(L<1e-5)continue;Y.divideScalar(L);
        X.crossVectors(Y,Math.abs(Y.x)>.9?_c.set(0,1,0):_c.set(1,0,0)).normalize();Z.crossVectors(X,Y);
        while(resto<L&&n<this.n){const giro_=(n+par)%2;M.makeBasis(giro_?Z:X,Y,giro_?_d.copy(X).negate():Z);_v.copy(a).addScaledVector(Y,resto);M.setPosition(_v.x,_v.y,_v.z);this.cad.setMatrixAt(n++,M);resto+=paso}
        resto-=L;a.copy(b)}};
    // de la campana a la mano derecha: tensa si va rápido, con panza si va floja
    const d=p.distanceTo(mR),floja=atk?limita(.25-this.v.length()*.05,0,.25)*limita(d-.4,0,1):0,q=_g.copy(p).add(mR).multiplyScalar(.5);q.y-=floja;if(alza)q.lerp(V(p.x*.5+mR.x*.5,Math.max(p.y,mR.y)+3.2,p.z*.72+mR.z*.28),alza*.8);
    if(h>0){this.kv.addScaledVector(X.subVectors(q,this.K),h*420).multiplyScalar(Math.exp(-h*22));this.K.addScaledVector(this.kv,h);if(this.K.distanceTo(q)>.6&&!alza)this.K.sub(q).setLength(.6).add(q)}
    const K=alza?q.clone():this.K.clone();
    tramo((u,o)=>o.copy(p).multiplyScalar((1-u)*(1-u)).addScaledVector(K,2*u*(1-u)).addScaledVector(mR,u*u),24,0);
    // lo que sobra va de una mano a la otra y cuelga de la izquierda
    const e=mR.distanceTo(mL),largo=1.05,sag=Math.sqrt(Math.max(0,(largo*largo-e*e)*.3));
    tramo((u,o)=>{o.copy(mR).lerp(mL,u);o.y-=sag*4*u*(1-u)*.9;o.z+=Math.sin(u*3.14)*.1},16,1);
    this.colaV+=(-this.cola*60-this.colaV*4+limita(this.v.z,-3,3)*3)*h;this.cola=limita(this.cola+this.colaV*h,-1,1);const s=this.cola;
    tramo((u,o)=>o.set(mL.x+.03,mL.y-u*.42*Math.cos(s*u),mL.z+.42*u*Math.sin(s*u)),8,0);
    this.cad.count=n;this.cad.instanceMatrix.needsUpdate=true;
  }
}
Figura.prototype.isolde=function(alt){this.campana=new Campana(this,alt)};
