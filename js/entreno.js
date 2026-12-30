// Modo entrenamiento: muñeco obediente, vida y súper que se rellenan, y lectura en pantalla de lo que haces.

const POSTURAS={quieto:'Stands still',agachado:'Crouches',salta:'Jumps',cubre:'Always blocks',despues:'Blocks after the first hit',facil:'Fights on Easy',normal:'Fights on Normal',dificil:'Fights on Hard'};
const NOMBRES={LP:'Light punch',HP:'Heavy punch',LK:'Light kick',HK:'Heavy kick',cLP:'Crouching light punch',cHP:'Crouching heavy punch',cLK:'Crouching light kick',cHK:'Sweep',jL:'Jumping light attack',jH:'Jumping heavy attack',TH:'Throw',furia:'Wrath',foco:'Focus Attack'};
const FLECHAS={7:'↖',8:'↑',9:'↗',4:'←',5:'·',6:'→',1:'↙',2:'↓',3:'↘'},LETRAS={tactil:{LP:'X',HP:'Y',LK:'A',HK:'B',TH:'Throw',ESP:'Special',SUP:'Super',FOC:'Focus',EX:'EX',ULT:'Ultra'},mando:{LP:'X',HP:'Y',LK:'A',HK:'B',TH:'LB',FOC:'RB'},tecla:{LP:'F',HP:'G',LK:'V',HK:'B',TH:'H',FOC:'N'},flechas:{LP:'K',HP:'L',LK:',',HK:'.',TH:'O',FOC:'P'}};
const SANO=new Set(['idle','walk','crouch','prejump','air','run','back','land','atk','block','foco','dash']);

const Entreno={
  activo:false,postura:'quieto',superLleno:true,filas:[],
  empezar(S,lado=0){
    S.iniciar();S.ev.length=0;S.fase='fight';this.k=0;this.dolor=-99;this.calma=[0,0];this.rival=NIVELES[this.postura]?new Rival(1,this.postura):null;
    if(lado){S.f[1].x=lado*LIMITE;S.f[0].x=lado*(LIMITE-1.7);S.f[0].cara=lado;S.f[1].cara=-lado}
    this.filas=[];this.ult=null;this.combo=0;this.total=0;this.mejor=0;this.pinta();this.datos();this.pista('');if(Reto.activo)Reto.reinicia();if(Leccion.activo)Leccion.reinicia();
  },
  poner(p){this.postura=p;this.rival=NIVELES[p]?new Rival(1,p):null},

  /* --- el muñeco --- */
  leer(S){
    if(Leccion.activo)return Leccion.rival(S);if(this.rival)return this.rival.leer(S);
    const f=S.f[1],o=S.f[0],e={x:0,y:0,perf:false};this.k++;
    if(['hit','launch','thrown','frozen','block','down','getup','derrumbe'].includes(f.st))this.dolor=this.k;
    if(this.postura==='agachado')e.y=-1;
    else if(this.postura==='salta')e.y=f.st==='idle'&&f.t>24?1:0;
    else if(this.postura==='cubre'||this.postura==='despues'&&this.k-this.dolor<40){
      const g=o.mv,p=S.proy.find(p=>p.de===0&&(p.tipo==='sello'?!p.dado&&p.t>=p.g.proy.mecha-3&&Math.abs(p.x-f.x)<1:p.tipo!=='nube'&&Math.abs(p.x-f.x)<Math.max(1.1,Math.abs(p.vx)*7)));
      const viene=o.st==='atk'&&g&&!g.agarre&&!g.sinCaja&&o.t>=g.st-1&&o.t<=g.st+g.ac&&Math.abs(o.x-f.x)<g.box[1]+f.d.ancho+.6;
      const sale=o.st==='atk'&&g&&g.proy&&Math.abs(o.t-g.proy.en)<=2&&g.proy.tipo!=='sello'&&Math.abs(o.x-f.x)<2.4; // proyectil a quemarropa
      if(p||viene||sale){const q=p?p.g:g;e.x=p&&p.vx?Math.sign(p.vx):Math.sign(f.x-o.x)||-f.cara;e.y=q.lvl==='l'?-1:0;f.tap=[0,99]}
    }
    return e;
  },

  /* --- cada cuadro, antes del paso --- */
  antes(S,e){
    S.reloj=99*60;this.anota(e);
    S.f.forEach((f,i)=>{
      const mal=!SANO.has(f.st)||f.combo||f.st==='block';this.calma[i]=mal?0:this.calma[i]+1;
      if(this.calma[i]>45&&f.hp<f.d.vida){f.hp=f.d.vida;f.gris=f.furia=f.blanca=0}
      if(this.superLleno&&LIBRE.has(f.st)){f.medidor=100;f.rev=100}if(this.calma[i]>45)f.balas=3;
    });
    if(Reto.activo)Reto.antes(S);if(Leccion.activo)Leccion.antes(S);
  },
  anota(e){
    const d=5+e.x+e.y*3,foco=e.foco&&!this.focoA,b=[...(e.pide?[e.pide==='super'?'SUP':e.pide==='ultra'?'ULT':e.ex?'EX':'ESP']:BOTONES.filter(q=>e[q])),...(foco?['FOC']:[])],u=this.filas[0];this.focoA=!!e.foco;
    if(u&&u.d===d&&!b.length){if(u.n<99){u.n++;const c=$('teclas').querySelector('b');if(c)c.textContent=u.n}return}
    this.filas.unshift({d,b,n:1});this.filas.length=Math.min(this.filas.length,11);this.pinta();
  },
  letras(){return Entrada.mandos[0]||Entrada.mandos[1]?LETRAS.mando:Tactil.on?LETRAS.tactil:this.flechas?LETRAS.flechas:LETRAS.tecla},
  pinta(){const L=this.letras(),m=L===LETRAS.mando||L===LETRAS.tactil?'x':'';$('teclas').innerHTML=this.filas.map(f=>`<li><b>${f.n}</b><span>${FLECHAS[f.d]}\uFE0E</span>${f.b.map(q=>`<kbd class="${m+q}">${L[q]||q}</kbd>`).join('')}</li>`).join('')},

  /* --- lo que pasó en la pelea --- */
  nombre(f,g){if(g.ultra)return f.d.golpes.ultra.nombre;const s=f.d.especiales.find(s=>s.id===g.id.replace('Alta',''));return s?(g.ex?'EX ':'')+s.nombre:NOMBRES[g.id]||''},
  evento(e,S){
    if(Reto.activo)Reto.evento(e,S);if(Leccion.activo)Leccion.evento(e,S);const f=S.f[0];
    if(e.t==='ataque'&&e.i===0&&e.g.ultra===2)return;
    if(e.t==='absorbe'&&e.i===0)this.pista('Focus absorbed the hit',true);
    if(e.t==='ataque'&&e.i===0){
      if(e.g.id==='furia');else if(e.g.esp)this.pista(`<b>${this.nombre(f,e.g)}</b> done right`,true);
      else if(f.y<=0){const t=this.fallo(S,f,e.g);if(t)this.pista(t)}
      this.ult={g:e.g,esp:e.g.esp,nom:this.nombre(f,e.g),dano:0,est:'Whiffed'};this.datos();
    }else if(e.t==='golpe'&&e.de===0){
      if(!this.ult||this.ult.g!==e.g&&!(e.g.ultra&&this.ult.g.ultra))this.ult={g:e.g,esp:e.g.esp,nom:this.nombre(f,e.g),dano:0};
      this.ult.dano+=e.dmg;this.ult.est=e.castigo?'Punish':e.contra?'Counter hit':'Hit';this.combo=e.combo;this.total=S.f[1].comboD;this.mejor=Math.max(this.mejor,this.total);this.datos();
    }else if((e.t==='bloqueo'||e.t==='armadura'||e.t==='zafa')&&e.i===1&&this.ult){this.ult.est=e.t==='bloqueo'?'Blocked':e.t==='armadura'?'Absorbed':'Escaped';this.datos()}
  },
  datos(){
    const n=v=>v.toFixed(1).replace(/\.0$/,''),u=this.ult;
    $('datos').innerHTML=`<h3 class="${u&&u.esp?'esp':''}">${u?u.nom:'No hits yet'}</h3><dl><dt>Result</dt><dd>${u?u.est:'–'}</dd><dt>Damage</dt><dd>${u?n(u.dano):'–'}</dd><dt>Combo</dt><dd>${this.combo?`${this.combo} ${this.combo>1?'hits':'hit'}, ${n(this.total)}`:'–'}</dd><dt>Best combo</dt><dd>${this.mejor?n(this.mejor):'–'}</dd></dl>`;
  },
  pista(t,bien){const p=$('pista');clearTimeout(this.tP);p.innerHTML=t;p.className=t?bien?'va bien':'va':'';if(t)this.tP=setTimeout(()=>p.className='',2600)},

  // Salió un golpe normal: ¿estuvo a punto de ser un especial? Dice qué dirección faltó.
  fallo(S,f,g){
    const tipo=g.id.slice(-1);if(g.agarre||tipo!=='P'&&tipo!=='K')return'';
    const D=[];for(let k=0;k<Math.min(60,f.hist.length);k++){const d=S.numpad(f,k);if(!D.length||D[D.length-1].d!==d)D.push({d,k});} // de lo último a lo primero; k = hace cuántos cuadros se soltó
    const hay=(seq,lim)=>{let j=seq.length-1;for(const q of D){if(q.k>lim)break;if(q.d===+seq[j]&&--j<0)return q.k}return-1};
    const flecha=d=>FLECHAS[f.cara>0?d:{1:3,3:1,4:6,6:4,7:9,9:7}[d]||d]+'\uFE0E';
    const lista=f.d.especiales.filter(s=>s.id!=='super'&&s.b[s.b.length-1]===tipo);
    for(const s of lista)if(S.tieneMov(f,s.mov)){
      const q=f.d.golpes[s.id];if(q.bala&&f.balas<=0)return`<b>${s.nombre}</b>: no bullets, wait for them to reload`;
      if(q.proy&&S.proy.some(p=>p.de===0&&p.tipo!=='nube'&&p.g.proy.tipo===q.proy.tipo))return`<b>${s.nombre}</b>: wait for the previous one to disappear`;
      return''}
    if(f.d.carga){const c=lista.filter(s=>s.mov[0]==='c').find(s=>{const e=s.mov==='c46'?0:1,v=f.hist.slice(0,40).map(h=>e?h[1]:h[0]*f.cara),k=v.findIndex(q=>q<0);return k>0&&k<20&&v.slice(0,k).some(q=>q>0)});
      if(c||lista.every(s=>s.mov[0]==='c'))return c?`<b>${c.nombre}</b>: hold ${flecha(c.mov==='c46'?4:2)} a little longer first`:''}
    for(const s of lista.filter(s=>s.mov[0]!=='c')){const k=hay(s.mov,55);if(k>14&&s.mov!=='623')return`<b>${s.nombre}</b>: too slow, do it faster`}
    for(const s of lista.filter(s=>s.mov[0]!=='c')){const n=s.mov.length;
      for(let i=n-1;i>=0;i--){const r=s.mov.slice(0,i)+s.mov.slice(i+1);if(s.mov==='623'&&i===0)continue;
        if(hay(r,n>3?30:18)>=0)return`<b>${s.nombre}</b>: you missed ${i===n-1?'the final ':''}${flecha(+s.mov[i])}`}}
    return'';
  },
};
