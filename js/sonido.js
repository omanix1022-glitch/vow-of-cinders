// Sonido y música. Los efectos vienen de js/sonidos.js (MUESTRAS) y la música de la carpeta musica/.
// Los de js/vfxsonidos.js (meteoro, explota, roca y vacio) pueden faltar: toca() da null y suena el de siempre.
// Cada golpe mezcla varias capas grabadas: el aire, el contacto, un golpe grave, el elemento y la voz.

const VOZ={kaelor:{ataque:'kataque',esfuerzo:'kesfuerzo',duele:'kduele',muere:'kmuere',r:.9},vornak:{ataque:'vataque',esfuerzo:'vesfuerzo',duele:'vduele',muere:'vmuere',r:.94},
  vaelen:{ataque:'eataque',esfuerzo:'eesfuerzo',duele:'eduele',muere:'emuere',r:.82},astrid:{ataque:'aataque',esfuerzo:'aesfuerzo',duele:'aduele',muere:'amuere',r:.93},
  voto:{ataque:'vataque',esfuerzo:'vesfuerzo',duele:'vduele',muere:'vmuere',r:.7},
  lobo:{ataque:'kataque',esfuerzo:'kesfuerzo',duele:'kduele',muere:'kmuere',r:.8},
  lynk:{ataque:'kataque',esfuerzo:'kesfuerzo',duele:'kduele',muere:'kmuere',r:1.14},
  isolde:{ataque:'aataque',esfuerzo:'aesfuerzo',duele:'aduele',muere:'amuere',r:.88},
  paula:{ataque:'aataque',esfuerzo:'aesfuerzo',duele:'aduele',muere:'amuere',r:1.26},
  maia:{ataque:'aataque',esfuerzo:'aesfuerzo',duele:'aduele',muere:'amuere',r:1.14},
  emma:{ataque:'aataque',esfuerzo:'aesfuerzo',duele:'aduele',muere:'amuere',r:1.3}};
const Sonido={
  c:null,buf:{},ult:{},vMusica:.8,vEfectos:.8,vVoz:1,pistas:{},voces:[null,null],amb:{},cx:0,baja:1,
  // Se decodifica al cargar para que el primer golpe ya suene
  preparar(){
    try{const o=JSON.parse(localStorage.getItem('juramento')||'{}');if(o.m>=0)this.vMusica=o.m;if(o.e>=0)this.vEfectos=o.e;if(o.v>=0)this.vVoz=o.v}catch(e){}
    for(const n of['titulo','catedral','bosque','archivo','plaza','desierto','umbria','alba','torre','fragua','trueno','polilla','final']){const a=new Audio();a.loop=true;a.preload='auto';a.volume=0;this.pistas[n]={a,v:0,quieta:0};this.carga(n)}
    const O=window.OfflineAudioContext;if(!O)return Promise.resolve();const c=new O(1,1,44100),l=[];
    for(const g in MUESTRAS){this.buf[g]=[];MUESTRAS[g].forEach((b,i)=>{const s=atob(b),u=new Uint8Array(s.length);for(let k=0;k<s.length;k++)u[k]=s.charCodeAt(k);l.push(c.decodeAudioData(u.buffer).then(d=>{this.buf[g][i]=d}).catch(()=>{}))});MUESTRAS[g]=null}
    return Promise.all(l);
  },
  // En Android la pista se baja entera a memoria: leída a trozos desde la app no se puede rebobinar y, si se atasca, se queda muda
  carga(n){
    const a=this.pistas[n].a,u='musica/'+n+'.ogg';if(!/JuramentoApp/.test(navigator.userAgent)){a.src=u;return}
    fetch(u).then(r=>r.blob()).then(b=>{const v=a.src;a.src=URL.createObjectURL(new Blob([b],{type:'audio/ogg'}));if(v.startsWith('blob:'))URL.revokeObjectURL(v)}).catch(()=>{a.src=u});
  },
  // Si la pista que toca lleva 4 s sin avanzar, se vuelve a cargar
  vigila(n,p,dt){
    const t=p.a.currentTime;p.quieta=t!==p.t||document.hidden||!this.despierto()?0:p.quieta+Math.min(dt,.1);p.t=t;
    if(p.quieta>4){p.quieta=0;p.pide=false;this.carga(n)}
  },
  guardar(){try{localStorage.setItem('juramento',JSON.stringify({m:this.vMusica,e:this.vEfectos,v:this.vVoz}))}catch(e){}if(this.gan)this.gan.gain.value=this.vEfectos},
  despertar(){
    if(this.c){if(this.c.state==='suspended')this.c.resume().catch(()=>{});return}
    const C=window.AudioContext||window.webkitAudioContext;if(C)this.armar(new C());
  },
  armar(c){
    this.c=c;const s=this.sal=c.createDynamicsCompressor();s.threshold.value=-12;s.knee.value=8;s.ratio.value=6;s.attack.value=.003;s.release.value=.16;
    this.gan=c.createGain();this.gan.gain.value=this.vEfectos;s.connect(this.gan).connect(c.destination);
    // un eco por lugar: la nave de piedra, el claro, el archivo hondo, la plaza y el desierto, casi sin eco
    const eco=(seg,caida,agudo,vol)=>{const n=c.sampleRate*seg|0,b=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const q=b.getChannelData(k);let y=0;for(let i=0;i<n;i++){const u=i/n,a=agudo*(1-u*.8);y+=((Math.random()*2-1)-y)*a;q[i]=y*Math.pow(1-u,caida)*(i<n*.012?.2:1)}}
      const v=c.createConvolver(),g=c.createGain();v.buffer=b;g.gain.value=vol;v.connect(g).connect(s);return v};
    this.ecos={fuego:eco(3.2,3,.55,.5),hielo:eco(1.5,3.6,.35,.35),runa:eco(3.8,2.6,.5,.45),peste:eco(1,4.2,.3,.45),sol:eco(.9,4.6,.25,.2),umbria:eco(1.6,3.4,.3,.35),alba:eco(2.4,4.4,.22,.28),torre:eco(2.8,3.4,.3,.36),fragua:eco(1.7,3.2,.36,.36),trueno:eco(2.6,3.2,.26,.34),polilla:eco(3,3.6,.32,.32)};this.eco=this.ecos.fuego;
    this.buf.lluvia=[this.aguacero(c)];
  },
  // Lluvia sobre piedra: un siseo suave que sube y baja, y gotas sueltas más cerca. El final se funde con el principio para que no se note la vuelta
  aguacero(c){
    const R=c.sampleRate,n=R*6,x=R*.5|0,b=c.createBuffer(2,n,R);
    for(let k=0;k<2;k++){
      const y=new Float32Array(n+x);let a=0,h=0,g=0;
      for(let i=0;i<n+x;i++){const r=Math.random()*2-1;a+=(r-a)*.24;h+=(a-h)*.035;g+=(r-g)*.012;y[i]=(a-h)*(.36+.05*Math.sin(i/R*2.094+k*2))+g*.5}
      for(let j=0;j<150;j++){const p=Math.random()*(n+x-R*.05)|0,f=900+Math.random()*2200,v=.02+.075*Math.random()**3,d=R*(.004+Math.random()*.009);for(let i=0;i<d*5;i++)y[p+i]+=v*Math.exp(-i/d)*Math.sin(i/R*6.283*f*(1+i/d*.05))}
      const q=b.getChannelData(k);for(let i=0;i<n;i++)q[i]=i<x?y[i]*Math.sqrt(i/x)+y[n+i]*Math.sqrt(1-i/x):y[i];
    }
    return b;
  },
  get listo(){return!!this.c&&this.c.state==='running'},

  /* --- piezas --- */
  // Toca una variante del grupo sin repetir la anterior. x = lugar en el escenario; r = velocidad; f = corte de agudos; seca = sin el compresor, que le quita el chasquido
  toca(g,{v=1,r=1,x=null,eco=0,ret=0,f=0,az=.06,i,seca}={}){
    const l=this.buf[g];if(!this.c||this.c.state!=='running'&&!this.prueba||!l||!l.length)return null;
    let k=i===undefined?Math.random()*l.length|0:i;if(i===undefined&&l.length>1&&k===this.ult[g])k=(k+1)%l.length;this.ult[g]=k;if(!l[k])return null;
    const c=this.c,t=c.currentTime+ret,s=c.createBufferSource(),n=c.createGain();let u=s;s.buffer=l[k];s.playbackRate.value=r*(1+(Math.random()*2-1)*az);n.gain.value=v*(.92+Math.random()*.16);
    if(f){const q=c.createBiquadFilter();q.type='lowpass';q.frequency.value=f;u=u.connect(q)}
    u=u.connect(n);if(x!==null&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.max(-.7,Math.min(.7,(x-this.cx)*.2));u=u.connect(p)}
    u.connect(seca?this.gan:this.sal);if(eco){const e=c.createGain();e.gain.value=eco;u.connect(e).connect(this.eco)}
    s.start(t);return{s,n};
  },
  // Golpe muy grave: se siente más de lo que se oye
  bajo(v,dur,f0,f1,ret=0){
    if(!this.listo&&!this.prueba)return;const c=this.c,t=c.currentTime+ret,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(this.sal);o.start(t);o.stop(t+dur+.02);
  },
  // Una sola voz por peleador: la nueva calla a la anterior
  voz(i,tipo,que,x,v=1,o={}){
    const z=VOZ[tipo],a=this.voces[i];if(!this.c)return;if(a)a.n.gain.setTargetAtTime(0,this.c.currentTime,.03);
    this.voces[i]=this.toca(z[que]||que,{v,r:z.r,x,eco:.25,az:.04,...o});
  },

  /* --- pelea --- */
  ataque(e,f){
    const g=e.g,x=f.x,H=g.rango>=2,T=f.tipo,camp=T==='isolde',ka=T==='kaelor';if(g.ultra===2){if(g.fin)this.estallido(f);else{this.toca('aire',{v:.9,r:.6,x});if(g.tr==='S')this.toca('filo',{v:.3,r:.85,x})}return}if(g.sup)return;
    if(g.esp){
      this.voz(e.i,f.tipo,'esfuerzo',x,.8);
      if(ka){this.toca('aire',{v:.8,r:.55,x});this.toca(g.id==='ola'?'fuego':'prende',{v:.75,x,eco:.3});if(g.id!=='ola')this.toca('filo',{v:.4,r:.75,x,ret:g.st/60})}
      else if(T==='vaelen'){this.toca('pagina',{v:.8,x,eco:.3});this.toca('oscuro',{i:g.id==='tinta'?0:1,v:.4,r:1.15,x,eco:.4});if(g.id==='tinta')this.toca('aire',{v:.9,r:.55,x,ret:.06})}
      else if(T==='astrid'){if(g.bala)this.toca('gatillo',{v:.5,r:1.2,x});else if(g.tp)this.toca('aire',{v:.6,r:.45,x,eco:.4});else this.toca('airel',{v:.7,r:.7,x,ret:.16})}
      else if(T==='voto'){if(g.id==='furia')return;this.toca('aire',{v:.9,r:.42,x,ret:g.agarre?.04:.16});if(!g.agarre)this.toca('prende',{v:.6,r:.75,x,eco:.3});if(g.id==='carga')for(let k=0;k<5;k++)this.toca('pisada',{v:.8,r:.62,x,ret:.22+k*.08})}
      else if(camp){const n=g.golpesEn||[g.st];n.forEach(t=>this.toca('aire',{v:.9,r:.5,x,ret:Math.max(0,(t-6)/60)}));this.eslabones(x,.6,.8);this.eslabones(x,.6,1,.12);if(g.lanza)for(let k=0;k<4;k++)this.eslabones(x,.55,1.1+k*.1,g.st/60+k*.05);if(g.lluvia)this.toca('aire',{v:.8,r:.4,x,ret:.12})}
      else if(T==='emma'){(g.golpesEn||[g.st]).forEach((t,k)=>{const ret=Math.max(0,(t-5)/60);this.toca('airel',{v:.8,r:.8+k*.08,x,ret});this.campana(x,{v:.045,hz:[1319,1568,1976][k%3],dura:.9,ret,eco:1})});if(g.id==='velo'||g.salta)for(let k=0;k<4;k++)this.toca('airel',{v:.35,r:.55+k*.04,x,ret:.05+k*.07})}
      else if(T==='maia'){(g.golpesEn||[g.st]).forEach((t,k)=>{const ret=Math.max(0,(t-4)/60);this.toca('aire',{v:.85,r:.72+k*.05,x,ret});this.toca('filo',{v:.35,r:1.05+k*.06,x,ret,eco:.3})});if(g.id==='iai')this.toca('desenvaina',{v:.7,r:1.2,x,eco:.5});if(g.el==='trueno')this.toca('trueno',{v:.3,r:1.5,x,ret:g.st/60,eco:.3})}
      else if(T==='paula'){(g.golpesEn||[g.st]).forEach((t,k)=>{const ret=Math.max(0,(t-6)/60);this.toca('aire',{v:.95,r:.46+k*.04,x,ret});this.campana(x,{v:.07,hz:880*[1,1.26,1.5][k%3],dura:.8,ret,eco:.8})})}
      else if(g.id==='arco'){this.toca('acero',{i:0,v:.3,r:1.5,x,eco:.9});this.toca('airel',{v:.5,r:.55,x,ret:.05,eco:.4});this.toca('malla',{v:.3,r:.7,x,ret:.12})}
      else if(T==='lynk'&&(g.id==='envite'||g.id==='disco')){this.toca('aire',{v:.8,r:.5,x,ret:.05});this.toca('malla',{v:.5,x});this.toca('acero',{i:0,v:.35,r:.7,x,ret:(g.st-2)/60,eco:.6})}
      else if(T==='lobo'||T==='lynk'){const n=g.golpesEn||[g.st];n.forEach((t,k)=>{const ret=Math.max(0,(t-4)/60);this.toca('aire',{v:.85,r:.6+k*.05,x,ret});this.toca('filo',{v:.35,r:.85+k*.06,x,ret,eco:.3})});if(g.id==='embate')this.toca('airel',{v:.6,r:.6,x})}
      else{this.toca('aire',{v:.7,r:.62,x,ret:g.id==='embestida'?.18:.1});if(g.id==='zarpa')this.toca('escarcha',{i:1,v:.45,r:1.15,x,eco:.4});if(g.id==='embestida')for(let k=0;k<4;k++)this.toca('pisada',{v:.5,r:.9,x,ret:.2+k*.085})}
      return;
    }
    const ret=Math.max(0,(g.st-5)/60);
    if(g.agarre)return void this.toca('malla',{v:.45,x});
    if(T==='vaelen'&&(H||Math.random()<.4))this.toca('pagina',{v:H?.55:.3,r:1.1,x,ret});
    if(T==='astrid'&&g.el==='corte')this.toca('filo',{v:.22,r:1.15,x,ret});
    if(camp){this.toca('aire',{v:H?.95:.55,r:H?.55:.8,x,ret});this.eslabones(x,H?.5:.3,H?.85:1.15,ret*.5)}
    else if(g.tr==='S'){this.toca('aire',{v:.95,r:.58,x,ret});this.toca('filo',{v:.28,r:.8,x,ret})}
    else if(H)this.toca('aire',{v:.8,r:ka?.78:T==='voto'?.5:.68,x,ret});else this.toca(g.tr==='R'?'aire':'airel',{v:.5,r:g.tr==='R'?1:.9,x,ret});
    if(H&&Math.random()<.6)this.voz(e.i,f.tipo,'ataque',x,.6,{ret:ret*.6});
  },
  golpe(e,victima){
    const x=e.x,H=e.heavy||e.esp,k=e.ko?1.25:e.esp?1.1:H?1:.72,varios=e.g&&e.g.golpesEn;
    if(H){this.toca('fuerte',{v:.85*k,x,eco:.2});this.toca('grave',{v:.8*k,r:.9,x,eco:.15});this.bajo(.55*k,.2,120,38)}else{this.toca('puno',{v:.9,x});this.bajo(.25,.1,150,55)}
    if(e.el==='corte'||e.el==='luna'||e.el==='trueno'){this.toca('carne',{v:.6*k,x});this.toca('filo',{v:.55*k,r:.9,x,eco:.25})}
    if(e.el==='puno'){this.toca('puno',{v:.8*k,r:.72,x});this.toca('cuerpo',{v:.55*k,r:.8,x});if(H)this.toca('piedra',{v:.4,r:.8,x,ret:.02})}
    if(e.el==='mazo'){this.toca('cuerpo',{v:.8*k,r:.65,x});if(!varios)this.toca('piedra',{v:.6*k,r:.7,x,ret:.01});this.bajo(.5*k,.24,105,30);this.campana(x,{v:.1*k,hz:1047*(e.esp?1.26:1),dura:.7,eco:.7,ret:.03})}
    if(e.el==='luz'){this.toca('cuerpo',{v:.6*k,r:.95,x});this.campana(x,{v:.11*k,hz:e.esp?1760:1319,dura:.9,eco:.9});if(H&&!varios)this.campana(x,{v:.07*k,hz:e.esp?2217:1661,dura:1.1,eco:1,ret:.05})}
    if(e.el==='campana'){this.campana(x,{v:(H?.36:.2)*k,hz:(H?165:247)*(1+(Math.random()-.5)*.04),dura:H?1.3:.6,eco:.35});this.toca('cuerpo',{v:.7*k,r:.75,x});this.toca('acerof',{v:.3*k,r:.6,x})}
    if(e.g&&e.g.alza){this.toca('piedra',{v:1,r:.7,x,eco:.4});this.toca('roca',{v:1,x,eco:.3})||this.toca('trueno',{v:.6,r:.8,x,eco:.4});this.bajo(.8,.4,80,28)}
    if(e.el==='garra'){this.toca('carne',{v:.75*k,r:1.05,x});this.toca('filo',{v:.18*k,r:1.35,x})}
    if(e.el==='fuego'){this.toca('carne',{v:.4*k,x});H&&!varios&&this.toca('explota',{v:.8*k,x,eco:.25})||this.toca(varios?'fuego':'llamarada',{v:varios?.4:.8,x,eco:.25})}
    if(e.el==='hielo'){this.toca('hielof',{v:.8*k,x,eco:.4});this.toca('hielo',{v:.45,x,ret:.04,eco:.3})}
    if(e.el==='runa'){this.toca('oscuro',{i:0,v:(H?.75:.35)*k,r:1.2,x,eco:.4});this.toca('carne',{v:.4*k,x});if(H)this.toca('pagina',{v:.45,r:.8,x})}
    if(e.el==='veneno'){this.toca('carne',{v:.6*k,r:.9,x});if(!varios)this.toca('fuego',{v:.3,r:1.5,x,f:3500})}
    if(e.contra){this.toca('acerof',{v:.4,r:.8,x,eco:.5});this.toca('tambor2',{v:.7,eco:.4})}
    if(e.ko){this.toca('tambor',{v:1.3,r:.8,eco:.8});this.toca('roca',{v:.9,r:.85,x,eco:.5,ret:.05})||this.toca('trueno',{v:.5,r:.8,eco:.5,ret:.05});this.toca('fuerte',{v:1,r:.6,x,eco:.6});this.voz(e.i,victima,'muere',x,1.1,{eco:.6,ret:.06})}
    else if(!varios&&Math.random()<(H?.85:.3))this.voz(e.i,victima,'duele',x,H?.85:.6,{ret:.03});
  },
  bloqueo(e,tipo){
    const x=e.x,H=e.heavy;
    if(e.perfecto){this.toca('acerof',{v:1,r:1.08,x,eco:.7});this.toca('acero',{v:.7,r:1.4,x,eco:.8,ret:.02});this.toca('tambor2',{v:.8,eco:.4});return}
    if(tipo==='vaelen'){this.toca('oscuro',{i:0,v:H?.6:.4,r:1.5,x,eco:.3});this.toca('cuerno',{v:.45,r:1.1,x})}else if(tipo==='voto')this.toca('piedra',{v:H?.8:.55,r:.85,x,eco:.2});else if(tipo==='kaelor'||tipo==='astrid'||tipo==='lobo'||tipo==='lynk'||tipo==='isolde'||tipo==='paula'||tipo==='maia'||tipo==='emma')this.toca(H?'acerof':'acero',{v:H?.85:.6,x,eco:.3});else{this.toca('cuerno',{v:H?1:.75,r:.85,x,eco:.2});if(e.g&&e.g.el==='corte')this.toca('acero',{v:.35,r:.85,x,eco:.2})}
    this.bajo(H?.35:.16,.1,140,60);if(e.g&&e.g.el==='fuego')this.toca('fuego',{v:.3,x});if(e.g&&e.g.el==='hielo')this.toca('hielo',{v:.5,x});
  },
  armadura(e,tipo){if(e.leve)return void(this.toca('puno',{v:.7,r:.8,x:e.x}),this.toca('piedra',{v:.35,r:1.1,x:e.x}));this.toca('cuerno',{v:1,r:.7,x:e.x,eco:.3});this.toca('piedra',{v:.6,x:e.x});this.voz(e.i,tipo,'vgrito2',e.x,.6)},
  // El trueno llega después de la luz: más tarde y más sordo cuanto más lejos cae. No es un estallido: rueda y se apaga
  trueno(fz,x){
    if(!this.listo)return;const c=this.c,R=c.sampleRate;
    if(!this.rueda){const n=R*4.5|0,b=this.rueda=c.createBuffer(1,n,R),q=b.getChannelData(0);let a=0,g=0;const L=[[0,.9,.5],[.35,.7,.6],[.95,1,.8],[1.7,.55,1]];
      for(let i=0;i<n;i++){const u=i/R;let e=0;for(const[t,v,d]of L)if(u>t)e+=v*Math.min(1,(u-t)/.07)*Math.exp(-(u-t)/d);a+=((Math.random()*2-1)-a)*.09;g+=(a-g)*.12;q[i]=(a*.35+g*1.5)*e*Math.min(1,(n-i)/R)}}
    const t=c.currentTime+.25+(1-fz)*1.8,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.rueda;s.playbackRate.value=.8+Math.random()*.35;f.type='lowpass';f.frequency.value=180+320*fz*fz;g.gain.value=1.5*fz*fz;let u=s.connect(f).connect(g);
    if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.max(-.6,Math.min(.6,x*2));u=u.connect(p)}u.connect(this.gan);const e=c.createGain();e.gain.value=.5;u.connect(e).connect(this.eco);s.start(t);
  },
  // El tambor grande del santuario, que contesta al rayo: hondo, con su eco en la montaña
  retumbo(fz=1){if(!this.listo)return;this.toca('tambor',{v:.34*fz,r:.42,f:520,eco:.7});this.toca('tambor',{v:.16*fz,r:.6,x:-2,f:700,eco:.6,ret:.34});this.bajo(.2*fz,.7,62,34)},
  // El martinete de la fragua: un golpe sordo y lejano que no tapa la pelea
  martinete(){if(!this.listo)return;this.toca('tambor',{v:.2,r:.55,x:4,f:420,eco:.35});this.toca('acerof',{v:.05,r:.5,x:4,f:1500,eco:.5});this.bajo(.12,.22,70,38)},
  furia(f){const x=f.x;this.voz(f.i,f.tipo,'vgrito',x,1.2,{r:.62,eco:.8});this.toca('trueno',{v:.8,r:.75,eco:.6});this.toca('tambor',{v:1.2,r:.8,eco:.7});this.toca('llamarada',{v:.9,r:.65,x,eco:.5,ret:.12});this.toca('piedra',{v:.7,r:.7,x,ret:.05});this.bajo(.7,.9,60,26)},
  zafa(e){this.toca('acerof',{v:.7,x:e.x,eco:.4});this.toca('malla',{v:.5,x:e.x})},
  agarra(f){this.toca('malla',{v:.6,x:f.x});this.toca('puno',{v:.5,r:.8,x:f.x});this.voz(f.i,f.tipo,'esfuerzo',f.x,.7,{ret:.1})},
  aprieta(e){this.toca('hielo',{v:.6,r:.8,x:e.x,eco:.3});this.toca('grave',{v:.5,r:.7,x:e.x})},
  // Campana de bronce: las siete voces de una campana de iglesia, cada una con su propia caída
  campana(x,{v=.5,hz=196,dura=2.6,ret=0,eco=.6}={}){
    if(!this.listo&&!this.prueba)return;const c=this.c,t=c.currentTime+ret,s=c.createGain();let u=s;s.gain.value=v;
    if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.max(-.7,Math.min(.7,(x-this.cx)*.2));u=u.connect(p)}u.connect(this.sal);const e=c.createGain();e.gain.value=eco;u.connect(e).connect(this.eco);
    for(const[k,a,d]of[[.5,.3,1],[1,.34,.75],[1.19,.3,.6],[1.5,.14,.45],[2,.34,.4],[2.74,.14,.22],[3.01,.1,.18],[4.1,.09,.1]]){const o=c.createOscillator(),g=c.createGain(),T=dura*d;o.frequency.value=hz*k*(1+(Math.random()-.5)*.003);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(a,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+T);o.connect(g).connect(s);o.start(t);o.stop(t+T+.03)}
  },
  tambores(x,n){for(let k=0;k<n;k++)this.toca('tambor2',{v:.6,r:1.2+k*.12,x,ret:k*.09,eco:.5})},
  luz(x,n){for(let k=0;k<n;k++)this.campana(x,{v:.08,hz:[1319,1661,1976][k],dura:1.1,ret:k*.09,eco:1});this.toca('airel',{v:.25,r:1.5,x})},
  florece(x){[784,988,1175,1568].forEach((hz,k)=>this.campana(x,{v:.1,hz,dura:1.2,ret:k*.035,eco:.9}));this.toca('airel',{v:.8,r:.7,x,eco:.4});this.toca('grave',{v:.45,r:1,x})},
  estrella(x,n){for(let k=0;k<n;k++)this.campana(x,{v:.1,hz:[988,1245,1480][k],dura:.9,ret:k*.07,eco:.8})},
  tanido(x,n){this.campana(x,{v:.32+n*.08,hz:n>2?147:196,dura:1.6+n*.5})},
  eco3(x){this.campana(x,{v:.6,hz:98,dura:3,eco:.9});this.toca('grave',{v:.8,r:.8,x,eco:.4});this.bajo(.5,.35,90,34)},
  cayo(x){this.campana(x,{v:.5,hz:131,dura:2.2});this.toca('piedra',{v:1,r:.75,x,eco:.3});this.toca('grave',{v:.8,r:.8,x});this.bajo(.6,.3,95,30)},
  eslabones(x,v=.5,r=1,ret=0){this.toca('malla',{v,r,x,ret,eco:.2})},
  egida(x,n){this.toca('acero',{i:0,v:.3+n*.08,r:1+n*.22,x,eco:.9});if(n>2)this.toca('tambor2',{v:.6,r:1.2,eco:.4})},
  proyectil(f,tipo){const x=f.x;
    if(tipo==='luz')return void(this.luz(x,2),this.toca('airel',{v:.7,r:1,x,eco:.4}));if(tipo==='sello'&&f.tipo==='emma')return void(this.campana(x,{v:.12,hz:784,dura:1.4,eco:1}),this.toca('piedra',{v:.25,r:1.3,x}));
    if(tipo==='toque')return void this.campana(x,{v:.6,hz:165,dura:3,eco:.8});
    if(tipo==='rayo')return void(this.toca('trueno',{v:.45,r:1.5,x,eco:.3}),this.toca('airel',{v:.8,r:1.3,x}),this.toca('filo',{v:.4,r:1.2,x}));if(tipo==='lucero')return void(this.toca('fuerte',{v:.6,r:1.1,x}),this.toca('airel',{v:.8,r:1.2,x,eco:.3}),this.estrella(x,3));
    if(tipo==='flecha')return void(this.bajo(.35,.12,260,90),this.toca('airel',{v:1,r:1.5,x,eco:.3}),this.toca('acerof',{v:.35,r:1.5,x,eco:.9}));
    if(tipo==='disco')return void(this.toca('acerof',{v:.55,r:.7,x,eco:.8}),this.toca('aire',{v:.8,r:.7,x}));
    if(tipo==='glifo')return void(this.toca('oscuro',{i:1,v:.8,r:1.1,x,eco:.5}),this.toca('pagina',{v:.6,r:.8,x}));
    if(tipo==='sello')return void(this.toca('oscuro',{i:2,v:.6,r:1.2,x,eco:.5}),this.toca('piedra',{v:.35,x}));
    if(tipo==='bala')return void this.pistola(f);if(tipo==='frasco')return void this.toca('aire',{v:.5,r:.9,x});
    if(f.tipo==='voto'){this.toca('piedra',{v:1,r:.7,x,eco:.4});this.toca('roca',{v:.8,x,eco:.3});this.toca('grave',{v:.9,r:.7,x,eco:.2});this.bajo(.7,.3,90,30)}
    this.toca('llamarada',{v:.85,r:.85,x:f.x,eco:.3});this.toca('piedra',{v:.4,x:f.x})},
  pistola(f,v=1){this.toca('disparo',{seca:1,v,x:f.x,eco:.55,az:.04});this.bajo(.7,.2,140,36);this.baja=Math.min(this.baja,.45)}, // la música cede un instante
  sinBalas(x){this.toca('seco',{v:.7,x})},recarga(x){this.toca('gatillo',{v:.28,r:1.1,x})},
  vidrio(x){this.toca('vidrio',{v:.9,x,eco:.3});this.toca('fuego',{v:.45,r:1.6,x,ret:.04,f:4000})},
  veneno(x){this.toca('fuego',{v:.4,r:1.7,x,f:3000,eco:.3})},
  sombra(x){this.toca('oscuro',{i:0,v:.8,r:.8,x,eco:.6});this.toca('aire',{v:.7,r:.5,x})},
  runa(x,n){this.toca('acero',{i:0,v:.22,r:.8+n*.22,x,eco:.8,az:0});this.toca('pagina',{v:.35,r:1.2,x})},
  potente(f){if(f.tipo==='emma')return void(this.luz(f.x,3),this.campana(f.x,{v:.12,hz:659,dura:2,eco:1,ret:.2}),this.toca('tambor2',{v:.6,eco:.5}));if(f.tipo==='maia')return void(this.tambores(f.x,3),this.toca('trueno',{v:.5,r:1.2,x:f.x,eco:.5}));if(f.tipo==='paula')return void(this.estrella(f.x,3),this.toca('tambor2',{v:.8,eco:.5}));this.toca('oscuro',{i:2,v:.9,r:.9,x:f.x,eco:.7});this.toca('tambor2',{v:.8,eco:.5})},
  brota(x){this.toca('oscuro',{i:0,v:1,r:.75,x,eco:.6});this.toca('piedra',{v:.7,x});this.toca('grave',{v:.6,r:.8,x});this.bajo(.5,.3,90,36)},
  apaga(x){this.toca('fuego',{v:.35,r:.8,x,f:2600})},
  super(f){
    const x=f.x,T=f.tipo,ka=T==='kaelor';this.voz(f.i,T,{kaelor:'kgrito',vornak:'vgrito',vaelen:'egrito',astrid:'agrito',voto:'vgrito',lobo:'kgrito',lynk:'kgrito',isolde:'agrito',paula:'agrito',maia:'agrito',emma:'agrito'}[T],x,1.15,{eco:.6,ret:.12});this.toca('tambor',{v:1.2,r:.9,eco:.7});this.bajo(.6,.8,46,95);
    // el estallido llega cuando termina la pausa del súper, casi un segundo después
    if(ka){this.toca('desenvaina',{v:.9,x,eco:.6});this.toca('prende',{v:.9,r:.8,x,eco:.5,ret:.25});this.toca('aire',{v:1.1,r:.45,x,ret:.86});[.98,1.12].forEach((t,k)=>this.toca(k?'explota':'meteoro',{v:k?.7:1.1,x,ret:t,eco:.4})||this.toca('llamarada',{v:1.1,r:.75,x,ret:t,eco:.5}));this.toca('trueno',{v:.8,r:.9,ret:.98,eco:.4});this.toca('piedra',{v:.8,r:.8,ret:1})}
    else if(T==='vaelen'){this.toca('oscuro',{i:2,v:1,r:.8,x,eco:.8,ret:.1});for(let k=0;k<5;k++)this.toca('pagina',{v:.6,r:.8+k*.12,x,ret:.2+k*.13});this.toca('vacio',{v:.9,x,ret:.4,eco:.4,az:0});this.toca('trueno',{v:.7,r:.9,ret:1.1,eco:.4});[1.1,1.2,1.3,1.42].forEach((t,k)=>{this.toca('oscuro',{i:0,v:1,r:.9-k*.08,x,ret:t,eco:.6});this.toca('piedra',{v:.6,x,ret:t})})}
    else if(T==='astrid'){this.toca('gatillo',{v:.9,x,eco:.6,ret:.15});this.toca('gatillo',{v:.7,r:1.2,x,eco:.5,ret:.45});this.toca('aire',{v:1,r:.5,x,ret:.8})}
    else if(T==='isolde'){this.campana(x,{v:.6,hz:98,dura:4,eco:.9,ret:.1});for(const t of[.98,1.15,1.31,1.61]){this.toca('aire',{v:1,r:.48,x,ret:t-.06});this.eslabones(x,.5,.85,t)}}
    else if(T==='emma'){[0,.14,.28,.42,.56,.7].forEach((t,k)=>this.campana(x,{v:.11,hz:[659,784,988,1175,1319,1568][k],dura:1.8,ret:t,eco:1}));[.96,1.1,1.23,1.36,1.6].forEach((t,k)=>{this.toca('airel',{v:.9,r:.6+k*.05,x,ret:t-.05});this.campana(x,{v:k>3?.2:.1,hz:[784,988,1175,1568,1976][k],dura:k>3?2.6:1.2,ret:t,eco:1})})}
    else if(T==='maia'){this.toca('desenvaina',{v:1,x,eco:.7});for(let k=0;k<6;k++)this.toca('tambor2',{v:.45+k*.09,r:1.1+k*.05,x,ret:.1+k*.12,eco:.5});for(const t of[.96,1.06,1.16]){this.toca('aire',{v:1,r:.8,x,ret:t-.05});this.toca('filo',{v:.5,r:1.1+t*.1,x,ret:t,eco:.5})}this.toca('trueno',{v:1.1,r:1,x,ret:1.58,eco:.8});this.toca('desenvaina',{v:.6,r:.8,x,ret:1.25,eco:.6})}
    else if(T==='paula'){[0,.12,.24,.36,.5].forEach((t,k)=>this.campana(x,{v:.13,hz:[784,988,1175,1568,1976][k],dura:1.4,ret:t,eco:.9}));for(const t of[.96,1.13,1.3,1.6])this.toca('aire',{v:1,r:.48,x,ret:t-.06})}
    else if(T==='lobo'||T==='lynk'){this.toca('desenvaina',{v:1,x,eco:.6});this.toca('desenvaina',{v:.8,r:.85,x,eco:.6,ret:.22});this.toca('trueno',{v:.5,r:1.1,ret:.9,eco:.5});[.96,1.05,1.13,1.23,1.33].forEach((t,k)=>{this.toca('aire',{v:.95,r:.55+k*.04,x,ret:t});this.toca('filo',{v:.45,r:.8+k*.07,x,ret:t+.03,eco:.4})})}
    else if(T==='voto'){this.toca('prende',{v:.9,r:.7,x,eco:.5,ret:.2});this.toca('trueno',{v:.8,r:.8,ret:1,eco:.4});for(const t of[1.12,1.25,1.39]){this.toca('piedra',{v:1,r:.75,x,ret:t,eco:.4});this.toca('grave',{v:.9,r:.75,x,ret:t});t>1.3&&this.toca('meteoro',{v:.9,r:.85,x,ret:t,eco:.4})||this.toca('llamarada',{v:.75,r:.7,x,ret:t,eco:.4});this.bajo(.6,.2,90,32,t)}}
    else{this.toca('escarcha',{i:0,v:.8,x,eco:.6,ret:.15});this.toca('tambor3',{v:.8,eco:.6,ret:.5});for(const t of[.98,1.06])this.toca('hielof',{v:.95,r:.8,x,ret:t,eco:.6});this.toca('escarcha',{i:1,v:.9,r:.8,x,ret:.96,eco:.6})}
  },
  // Definitivo: grito, tambores y un trueno mientras la cámara lo rodea (casi segundo y medio)
  ultra(f){
    const x=f.x,T=f.tipo;this.baja=Math.min(this.baja,.2);this.voz(f.i,T,{kaelor:'kgrito',vornak:'vgrito',vaelen:'egrito',astrid:'agrito',voto:'vgrito',lobo:'kgrito',lynk:'kgrito',isolde:'agrito',paula:'agrito',maia:'agrito',emma:'agrito'}[T],x,1.25,{eco:.8,ret:.3});
    this.toca('tambor',{v:1.3,r:.78,eco:.9});this.toca('trueno',{v:.7,r:.7,eco:.6,ret:.04});this.bajo(.7,1.3,38,92);for(const t of[.62,.84,1.02,1.16,1.27])this.toca('tambor2',{v:.5+t*.35,r:1,eco:.4,ret:t});
    if(T==='kaelor'||T==='lobo'||T==='lynk'){this.toca('desenvaina',{v:1,r:.85,x,eco:.8,ret:.12});if(T==='lobo')this.toca('desenvaina',{v:.8,x,eco:.8,ret:.34})}
    else if(T==='vaelen'){this.toca('oscuro',{i:2,v:1,r:.7,x,eco:.8,ret:.1});for(let k=0;k<4;k++)this.toca('pagina',{v:.6,r:.8+k*.1,x,ret:.3+k*.16})}
    else if(T==='isolde')[.1,.55,1].forEach((t,k)=>this.campana(x,{v:.5+k*.1,hz:[147,131,98][k],dura:3.4,eco:.9,ret:t}));
    else if(T==='emma')[0,.16,.32,.48,.64,.8,.96].forEach((t,k)=>this.campana(x,{v:.12,hz:[494,587,659,784,988,1175,1319][k],dura:2.4,ret:.1+t,eco:1}));
    else if(T==='maia'){this.toca('desenvaina',{v:1,x,eco:.8});for(let k=0;k<8;k++)this.toca('tambor2',{v:.4+k*.08,r:1+k*.05,x,ret:.1+k*.11,eco:.6})}
    else if(T==='paula')[784,988,1175,1568,1175,1568,1976].forEach((hz,k)=>this.campana(x,{v:.14,hz,dura:1.6,eco:.9,ret:.1+k*.13}));
    else if(T==='astrid'){this.toca('gatillo',{v:.9,x,eco:.7,ret:.2});this.toca('desenvaina',{v:.6,r:1.15,x,eco:.7,ret:.5})}
    else if(T==='voto'){this.toca('piedra',{v:1,r:.6,x,eco:.5,ret:.1});this.toca('prende',{v:.8,r:.7,x,eco:.5,ret:.4})}
    else this.toca('escarcha',{i:0,v:.9,x,eco:.7,ret:.2});
  },
  // Último golpe de un definitivo
  estallido(f){
    const x=f.x,T=f.tipo,t=.18;this.toca('trueno',{v:.9,r:.85,ret:t,eco:.5});this.toca('piedra',{v:.9,r:.75,x,ret:t});this.bajo(.7,.5,80,26,t);
    if(T==='kaelor'||T==='voto')this.toca('meteoro',{v:1,x,ret:t,eco:.5})||this.toca('llamarada',{v:1.1,r:.7,x,ret:t,eco:.5});
    else if(T==='vaelen')this.toca('oscuro',{i:0,v:1,r:.75,x,ret:t,eco:.7});
    else if(T==='emma')[1319,1661,1976,2637].forEach((hz,k)=>this.campana(x,{v:.13,hz,dura:2.4,eco:1,ret:t+.03+k*.07}));
    else if(T==='maia'){this.toca('trueno',{v:1.2,r:.9,x,ret:t,eco:.8});for(let k=0;k<3;k++)this.toca('filo',{v:.5,r:1+k*.12,x,ret:t+.05+k*.06,eco:.6})}
    else if(T==='paula'){this.toca('roca',{v:1,x,ret:t,eco:.4});[1568,1976,2349].forEach((hz,k)=>this.campana(x,{v:.12,hz,dura:1.8,eco:1,ret:t+.05+k*.06}))}
    else if(T==='isolde')this.campana(x,{v:.8,hz:82,dura:4.5,eco:1,ret:t});
    else if(T==='lobo'||T==='lynk')for(let k=0;k<4;k++)this.toca('filo',{v:.5,r:.8+k*.08,x,ret:t+k*.09,eco:.4});
    else if(T==='vornak'){this.toca('hielof',{v:1,r:.75,x,ret:t,eco:.7});this.toca('escarcha',{i:1,v:.9,r:.8,x,ret:t,eco:.6})}
  },
  foco(f,cancela){const x=f.x;this.toca('oscuro',{i:1,v:cancela?.7:.45,r:cancela?1.25:.7,x,eco:.5});this.toca('aire',{v:.45,r:.42,x});if(cancela){this.toca('tambor2',{v:.8,eco:.4});this.toca('acero',{i:0,v:.25,r:1.2,x,eco:.7})}},
  nivelFoco(f,n){this.toca('tambor2',{v:n>2?1:.65,r:n>2?1.15:.95,x:f.x,eco:.5});if(n>2)this.toca('acero',{i:0,v:.35,r:.9,x:f.x,eco:.9})},
  absorbe(e){this.toca('cuerpo',{v:.8,r:.7,x:e.x,eco:.3});this.toca('grave',{v:.6,r:.75,x:e.x});this.bajo(.35,.18,90,40)},
  derrumbe(f){this.toca('tambor',{v:1,r:.7,eco:.8});this.toca('grave',{v:.9,r:.65,x:f.x,eco:.5});this.bajo(.6,.5,70,28)},
  rompe(e){this.toca('acerof',{v:.7,r:.8,x:e.x,eco:.5});this.toca('vidrio',{v:.6,r:.8,x:e.x,eco:.3});this.toca('fuerte',{v:.7,x:e.x})},
  ex(f){this.toca('acero',{i:0,v:.4,r:1.3,x:f.x,eco:.8});this.toca('tambor2',{v:.6,r:1.1,eco:.4})},
  rapida(f){this.toca('pisada',{v:.5,r:.8,x:f.x});this.toca('airel',{v:.4,r:.8,x:f.x})},
  salto(f){this.toca('airel',{v:.35,r:.75,x:f.x});if(f.tipo==='kaelor'||f.tipo==='lobo'||f.tipo==='lynk'||f.tipo==='isolde'||f.tipo==='paula'||f.tipo==='maia')this.toca('malla',{v:.2,x:f.x});if(f.tipo==='emma')this.toca('airel',{v:.4,r:.55,x:f.x,ret:.08})},
  dash(f){this.toca('airel',{v:.45,r:.65,x:f.x});this.toca('pisada',{v:.3,x:f.x,f:1800})},
  aterriza(f){if(f.tipo==='voto')return void(this.toca('cuerpo',{v:.6,r:.6,x:f.x}),this.toca('piedra',{v:.5,r:.7,x:f.x}),this.bajo(.45,.2,80,32));const vk=f.tipo==='vornak';this.toca('pisada',{v:vk?.4:.24,r:vk?.8:1.05,x:f.x,f:2200})},
  paso(f){if(f.tipo==='voto')return void(this.toca('pisada',{v:.5,r:.6,x:f.x,f:1500,az:.12}),this.bajo(.16,.12,70,36));const vk=f.tipo==='vornak';this.toca('pisada',{v:vk?.2:.1,r:vk?.85:1.2,x:f.x,f:1300,az:.12})},
  cae(x,fuerte){this.toca('cuerpo',{v:.9,r:.85,x,eco:.2});this.toca('piedra',{v:fuerte?.6:.3,x,ret:.03});this.bajo(.5,.2,90,34)},
  congela(x){this.toca('escarcha',{i:0,v:.9,x,eco:.5});this.toca('hielo',{v:.6,x,eco:.4})},
  descongela(x){this.toca('hielof',{v:.9,x,eco:.5});this.toca('hielo',{v:.5,r:1.2,x,ret:.05})},
  desenvaina(f){this.toca('desenvaina',{v:.9,r:.95,x:f.x,eco:.6});this.toca('acero',{i:0,v:.3,r:.9,x:f.x,eco:.8,ret:.12});this.toca('tambor2',{v:.7,eco:.4})},
  alRojo(f){this.toca('prende',{v:1,r:.85,x:f.x,eco:.5});this.toca('desenvaina',{v:.5,r:.8,x:f.x,eco:.5});this.toca('tambor2',{v:.7,eco:.4})},
  cura(x){this.toca('escarcha',{i:1,v:.18,r:1.6,x,eco:.5})},
  ronda(){this.toca('tambor3',{v:.9,r:.9,eco:.6})},
  pelea(){this.toca('tambor',{v:1.3,eco:.7});this.toca('acerof',{v:.4,r:.7,eco:.7})},

  /* --- menús y portada --- */
  menu(){this.toca('toque',{v:.35,r:1.1,az:.03})},
  ok(){this.toca('tambor2',{v:.6,r:1.1,eco:.4,az:.02});this.toca('acero',{v:.16,r:.7,eco:.6})},
  juramento(){this.toca('acerof',{v:.9,r:.62,eco:1});this.toca('tambor',{v:1.4,r:.75,eco:1});this.toca('trueno',{v:.8,r:.85,eco:.6});this.toca('llamarada',{v:.7,r:.7,eco:.6,ret:.05});this.toca('hielof',{v:.5,r:.7,eco:.6,ret:.08});this.bajo(.7,.9,70,26)},

  /* --- música y ambiente, en cada cuadro --- */
  mezcla(dt,pista,vol,arena){
    this.baja+=(vol-this.baja)*Math.min(1,dt*(vol<this.baja?9:2));
    for(const n in this.pistas){
      const p=this.pistas[n],on=n===pista;if(!on&&!p.v){if(!p.a.paused)p.a.pause();continue}
      if(on)this.vigila(n,p,dt);
      if(on&&p.a.paused){if(!p.pide&&p.a.src&&this.despierto()){if(p.v<.1)p.a.currentTime=0;p.pide=true;p.a.play().catch(()=>{}).then(()=>{p.pide=false})}if(p.v<.1)p.v=0}
      else p.v=on?Math.min(1,p.v+dt/.9):Math.max(0,p.v-dt/.9);
      p.a.volume=Math.max(0,Math.min(1,p.v*this.vMusica*.6*this.baja));
    }
    if(!this.listo)return;this.eco=this.ecos[arena];
    for(const[g,v]of[['viento',{hielo:.7,peste:.28,sol:.62,umbria:.3,alba:.52,torre:.34}],['lluvia',{torre:.34}]]){let q=this.amb[g];if(!q){const b=this.buf[g]&&this.buf[g][0];if(!b)continue;q=this.amb[g]=this.c.createGain();q.gain.value=0;const s=this.c.createBufferSource();s.buffer=b;s.loop=true;s.connect(q).connect(this.gan);s.start()}
      q.gain.setTargetAtTime(v[arena]||0,this.c.currentTime,.5)}
  },
  despierto(){return this.listo||!!(navigator.userActivation&&navigator.userActivation.hasBeenActive)},
  callar(){for(const n in this.pistas)this.pistas[n].a.pause();if(this.listo)this.c.suspend().catch(()=>{})},
  volver(){if(this.c)this.c.resume().catch(()=>{})},
};
