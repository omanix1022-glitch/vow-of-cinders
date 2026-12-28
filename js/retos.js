// Combos de cada personaje y modo de retos: hacer el combo que se pide para pasar al siguiente nivel.

// Del más fácil al más difícil. Cada paso es el id de un golpe; c = agachado, j = en el aire, r. = saliendo de una carrera, ^ = saltar detrás del rival.
const COMBOS={
  kaelor:[['First Sparks','LP LK HP'],['Smoke and Ash','LP HP ola'],['Charge of Ash','r.HP HK ola'],['Falling Ember','jH LP LK HP'],['Lift the Blade','cHP ^ jL jH'],['Fang of the Oath','LP LP LK HP HK colmillo'],['Pyre in the Sky','cLK cLP cHP ^ jL jL jH'],['Broken Oath','jH LP LK HP HK ola super']],
  vornak:[['First Blood','LP LK HP'],['Cold Claws','LP HP zarpa'],['Stampede','r.HP HK embestida'],['Falling Horns','jH LP LK HP'],['Raise the Horns','cHP ^ jL jH'],['The Hunt','jH LP LP HP HK zarpa'],['Winter Sky','cLK cLP cHP ^ jL jL jH'],['Dead Moon Rises','LP LK HP super HP HK embestida']],
  vaelen:[['First Letters','LP LK HP'],['Signed Line','LP HP glifo'],['Running Script','r.HP HK glifo'],['Falling Page','jH LP LK HK'],['Turn the Page','cHP ^ jL jH'],['Spilled Ink','LP LP LK HP tinta'],['Words in the Air','cLK cLP cHP ^ jL jL jH'],['The Final Chapter','jH LP LK HP tinta super']],
  astrid:[['First Symptoms','LP LK HP'],['Point Blank','LP HP bala'],['Hit and Run','r.HP HK bala'],['Falling Crow','jH LP LK HP HK'],['Off the Ground','cHP ^ jL jH'],['Clay Pigeon','LP LP LK cHP balaAlta'],['Flock of Crows','cLK cLP cHP ^ jL jL jH'],['Dance of the Plague','jH LP LK HP HK bala super']],
  voto:[['First Vow','LP LK HP'],['Broken Ground','LP HP puno'],['Unstoppable','r.HP HK carga'],['Falling Mountain','jH LP LK HP'],['Raise the Altar','cHP ^ jL jH'],['Hammer and Anvil','LP LP LK HP HK carga'],['Burning Sky','cLK cLP cHP ^ jL jL jH'],['The Debt Is Paid','jH LP LK HP HK carga super']],
  lobo:[['First Bite','LP LK HP'],['Wolf at the Gate','LP HP embate'],['The Long Hunt','r.HP HK remolino'],['From the Dark','jH LP LK HP'],['Moonrise','cHP ^ jL jH'],['Pack Hunter','cLK cLP cHP luna'],['Over the Treeline','cLK cLP cHP ^ jL jL jH'],['Twin Moons Rising','jH LP LK HP HK embate super']],
  lynk:[['First Watch','LP LK HP'],['Hold the Line','LP HP envite'],['Light of the Ward','r.HP HK disco'],['Over the Wall','jH LP LK HP'],['Raise the Banner','cHP ^ jL jH'],['Morning Bell','cLK cLP cHP alza'],['Beyond the Gate','cLK cLP cHP ^ jL jL jH'],['The Last Watch','jH LP LK HP HK envite super']],
  isolde:[['First Toll','LP LK HP'],['Dead Weight','LP HP tiro'],['Funeral Waltz','r.HP HK ronda'],['Falling Bell','jH LP LK HP'],['Raise the Dead','cHP ^ jL jH'],['Mourning Rite','cLK cLP cHP campanada'],['Over the Steeple','cLK cLP cHP ^ jL jL jH'],['Requiem','jH LP LK HP HK ronda super']],
  maia:[['First Cut','LP LK HP'],['Falling Petals','LP HP petalos'],['Running Thunder','r.HP HK petalos'],['From the Clouds','jH LP LK HP'],['Crane Takes Flight','cHP ^ jL jH'],['Sweep the Dojo','cLK cLP cHP grulla'],['Drums of War','cLK cLP cHP ^ jL jL jH'],['Thousand Blossoms','jH LP LK HP HK iai super']],
  emma:[['Little Lights','LP LK HP'],['Wingbeat','LP HP velo'],['Running Barefoot','r.HP HK velo'],['Out of the Sky','jH LP LK HP'],['Take Wing','cHP ^ jL jH'],['Crack of Dawn','cLK cLP cHP alba'],['Above the Clouds','cLK cLP cHP ^ jL jL jH'],['Good Morning','jH LP LK HP HK velo super']],
  paula:[['First Position','LP LK HP'],['Plié','LP HP vals'],['Running Start','r.HP HK vals'],['From the Wings','jH LP LK HP'],['Lift','cHP ^ jL jH'],['Watch Your Feet','cLK cLP cHP rosa'],['Pas de Deux','cLK cLP cHP ^ jL jL jH'],['Curtain Call','jH LP LK HP HK vals super']],
};
const pasosDe=t=>t.split(' ');

// Sigue los golpes del jugador 1 y dice por qué paso del combo va
class Cuenta{
  constructor(pasos){this.p=pasos;this.cero()}
  cero(){this.k=0;this.nuevo=false;this.ult=null}
  get listo(){return this.k>=this.p.length}
  evento(e,S){
    if(this.listo)return;
    if(e.t==='ataque'&&e.i===0)this.nuevo=true;
    else if(e.t==='salto'&&e.i===0&&this.p[this.k]==='^')this.k++;
    else if(e.t==='golpe'&&e.de===0){
      if(!this.nuevo&&e.g===this.ult)return; // otro impacto del mismo golpe
      this.nuevo=false;this.ult=e.g;if(e.combo===1)this.k=0;else if(!this.k)return;
      let k=this.k;if(this.p[k]==='^')k++;
      const corre=this.p[k].startsWith('r.'),id=corre?this.p[k].slice(2):this.p[k];
      this.k=e.g.id===id&&(!corre||S.f[0].deCorrer)?k+1:0;
    }
  }
  cuadro(S){if(!this.listo&&this.k&&!S.f[1].combo)this.k=0}
}

// Hace un combo apretando los mismos botones que una persona. Sirve de muestra y para comprobar que todos salen.
class Demo{
  constructor(pasos){this.c=new Cuenta(pasos);this.cola=[];this.hecho=-1;this.t=0}
  leer(S){
    const f=S.f[0],o=S.f[1],c=this.c;this.t++;c.cuadro(S);
    const e=this.cola.length?this.cola.shift():this.piensa(S,f,o,c.p[c.k])||{num:5};
    let n=e.num||5;const q=e.ya?0:this.mantiene(f);if(q===4)n={5:4,2:1}[n]||n;else if(q===2&&n===5)n=2; // va cargando el especial mientras pega
    const s={x:((n-1)%3-1)*f.cara,y:Math.floor((n-1)/3)-1};if(e.b)s[e.b]=true;return s;
  }
  mantiene(f){if(!f.d.carga||this.hecho<0&&!this.c.k)return 0;const s=this.c.p.slice(this.c.k).map(p=>f.d.especiales.find(s=>s.id===p&&s.mov[0]==='c')).find(Boolean);return s?+s.mov[1]:0}
  piensa(S,f,o,p){
    const c=this.c,d=Math.abs(o.x-f.x),libre=LIBRE.has(f.st);if(!p)return;
    if(p==='^')return{num:8};
    if(this.hecho===c.k){if(libre&&!o.combo&&++this.nada>70)this.hecho=-1;return}
    if(!c.k&&(S.fase!=='fight'||!(libre||f.st==='run'||f.st==='air')||o.combo||o.st!=='idle'))return;
    const haz=l=>{this.hecho=c.k;this.nada=0;this.cola=l;return this.cola.shift()},id=p.replace('r.',''),g=f.d.golpes[id],llega=(g.box?g.box[1]:1)+o.d.ancho*.95;
    if(id[0]==='j'){
      if(!c.k&&libre)return d>f.d.saltoX*2*f.d.salto/GRAV+.95?{num:6}:{num:9}; // entra saltando
      const falta=(f.vy+Math.sqrt(f.vy*f.vy+2*GRAV*Math.max(0,f.y)))/GRAV,b=id==='jH'?'HP':'LP';
      if(c.k?f.st==='atk'||f.st==='air'&&d<1.15&&Math.abs(o.y-f.y)<.75:f.st==='air'&&falta<=g.st+5)return haz([{num:5,b}]);
      return;
    }
    if(f.y>0||c.p[c.k-1]==='super'&&!libre)return;
    if(p!==id){ // doble toque y seguir apretando hasta que el golpe alcance
      if(f.st==='run')return d<llega+.15?haz([{num:6,b:id}]):{num:6};
      return libre?(this.cola=[{num:5},{num:5},{num:6},{num:6}],{num:6}):undefined}
    if(libre&&d>(c.k?llega-.15:f.d.ancho+o.d.ancho+.2))return{num:6};
    const esp=f.d.carga&&f.d.especiales.find(s=>s.id===id&&s.mov[0]==='c');
    if(esp){const q=esp.mov==='c28'?1:0;if(f.carga[q]<CARGA&&f.listo[q]>50)return; // todavía cargando
      const l=[...esp.mov.slice(2)].map(n=>({num:+n,ya:1})),b=esp.b==='HP'?'HP':'L'+esp.b;return haz([...l.flatMap(p=>l.length>1?[p,p]:[]),{...l[l.length-1],b}])}
    if(MOVS[id]||id==='balaAlta'){const m=MOVS[id==='balaAlta'?'bala':id],b=id==='balaAlta'||m[2]==='HP'?'HP':'L'+m[2];return haz([...m[0].split(' ').map(n=>({num:+n})),{num:m[1],b}])}
    return haz(id[0]==='c'?[{num:2,b:id.slice(1)},{num:2},{num:2}]:[{num:5,b:id}]);
  }
}
// Hace el combo sin pantalla: dice si sale y cuánto duele
function ensaya(tipo,rival,pasos){
  const S=new Combate(tipo,rival),D=new Demo(pasos),nada={x:0,y:0,perf:false};S.inmortal=true;S.fase='fight';S.ev=[];S.f[0].medidor=100;let dano=0,golpes=0,fin=0;
  for(let t=0;t<600;t++){S.paso([D.leer(S),nada]);for(const e of S.ev.splice(0))D.c.evento(e,S);if(D.c.k>1||D.c.listo){dano=Math.max(dano,S.f[1].comboD);golpes=Math.max(golpes,S.f[1].combo)}if(D.c.listo&&++fin>60)break}
  return{ok:D.c.listo,k:D.c.k,dano,golpes};
}

/* ---------- cómo se escribe un combo ---------- */
const flecha=(n,cara=1)=>`<i>${FLECHAS[cara>0?n:{1:3,3:1,4:6,6:4,7:9,9:7}[n]||n]}︎</i>`;
function pasoHTML(tipo,p,cara,clase=''){
  const L=Entreno.letras(),color=L===LETRAS.mando||L===LETRAS.tactil,d=DATOS[tipo],tecla=b=>`<kbd class="${color?'x'+b:''}">${L[b]}</kbd>`,id=p.replace('r.',''),s=d.especiales.find(s=>s.id===id.replace('Alta',''));
  let v,n;
  if(p==='^'){v=flecha(8);n='Jump'}
  else if(s){
    n=s.nombre;const k=L===LETRAS.tactil?Tactil.especiales(d).indexOf(s):-1;
    if(L===LETRAS.tactil&&id!=='balaAlta')v=id==='super'?tecla('SUP'):['',flecha(4,cara),flecha(2),flecha(6,cara),flecha(1,cara)][k]+tecla('ESP');
    else v=[...s.mov].map(q=>q==='c'?'<u>hold</u>':flecha(+q,cara)).join('')+tecla(id==='balaAlta'||s.b==='HP'?'HP':'L'+s.b);
  }else{
    const b=id==='jL'?'LP':id==='jH'?'HP':id.replace('c','');n=(p!==id?'Run, then ':'')+(p!==id?NOMBRES[id].toLowerCase():NOMBRES[id].replace('Crouching heavy punch','Rising heavy punch').replace(' attack',''));
    v=(p!==id?flecha(6,cara)+flecha(6,cara):id[0]==='c'?flecha(2):'')+tecla(b);
  }
  return`<li class="${clase}"><span>${v}</span><small>${n}</small></li>`;
}
const comboHTML=(tipo,pasos,cara=1,k=0)=>`<ol class="combo">${pasos.map((p,i)=>{const salto=p==='jH'&&!i;return(salto?`<li class="${k>0?'ya':k?'':'va'}"><span>${flecha(9,cara)}</span><small>Jump in</small></li>`:'')+pasoHTML(tipo,p,cara,i<k?'ya':i===k?'va':'')}).join('')}</ol>`;
const medido={};
function danoCombo(tipo,i){const q=tipo+i;return medido[q]??(medido[q]=Math.round(ensaya(tipo,tipo==='kaelor'?'vaelen':'kaelor',pasosDe(COMBOS[tipo][i][1])).dano))}
function listaCombos(volver,tipo='kaelor'){
  const L=Entreno.letras(),una=t=>`<section style="--c:${DATOS[t].color}">${COMBOS[t].map(([n,p],i)=>`<div class="linea"><b>${i+1}</b><h3>${n}</h3>${comboHTML(t,pasosDe(p),1,-1)}<em>${danoCombo(t,i)} damage</em></div>`).join('')}</section>`;
  abrir('ayuda',{titulo:'Combo List',clase:'ayuda fichas combos',atras:volver,items:[...TIPOS.map(t=>[DATOS[t].nombre,()=>{},()=>{$('menu').querySelector('.listas').innerHTML=una(t)}]),['Back',volver]],html:`<div class="listas"></div>
  <p class="nota">Press the next button as soon as the previous hit lands. Any combo follows this order: up to three light attacks, heavy punch, heavy kick, special, super. When ↓ + ${L.HP} launches the opponent, hold up to jump after them and keep hitting in the air. To go further, press Focus as a special connects, dash in and start again, or finish with your Ultra. Arrows assume you are facing right.</p>`});
  marcar(TIPOS.indexOf(tipo),true);
}

/* ---------- modo de retos ---------- */
const Reto={
  activo:false,tipo:'kaelor',n:0,demo:null,espera:0,
  hechos:(()=>{try{return JSON.parse(localStorage.getItem('juramento-retos'))||{}}catch(e){return{}}})(),
  de(t){return Math.min(COMBOS[t].length,this.hechos[t]||0)}, // niveles superados
  guarda(){try{localStorage.setItem('juramento-retos',JSON.stringify(this.hechos))}catch(e){}},

  /* --- menús --- */
  elige(){
    Reto.activo=false;J.sim=null;const total=TIPOS.length*8,van=TIPOS.reduce((s,t)=>s+Reto.de(t),0);
    abrir('retos',{titulo:'Challenges',sub:`Land the combo to unlock the next one. ${van} of ${total} complete`,clase:'fila',atras:titulo,items:TIPOS.map(t=>[`${DATOS[t].nombre} ${Reto.de(t)}/8`,()=>Reto.de(t)<8?Reto.juega(t,Reto.de(t)):Reto.niveles(t,Reto.elige),()=>{Reto.tipo=t;J.arena=CASA[t];vitrina(t,Reto.muneco(t))}])});
    enFila(TIPOS,'cara_',TIPOS.map(t=>`${DATOS[t].nombre}<small>${Reto.de(t)} of 8</small>`));marcar(TIPOS.indexOf(Reto.tipo),true);
  },
  niveles(t,volver){
    const n=Math.min(8,this.de(t)+1);
    abrir('pausa',{titulo:DATOS[t].nombre,sub:n<8?'Complete a challenge to unlock the next one':'',clase:'velo',atras:volver,items:[...COMBOS[t].slice(0,n).map(([m],i)=>[`${i+1}. ${m}`,()=>this.juega(t,i),,{hecho:i<this.de(t)}]),['Back',volver]]});marcar(Math.min(n-1,this.n),true);
  },
  pausa(i=0){
    const c=COMBOS[this.tipo][this.n];
    abrir('pausa',{titulo:'Challenge '+(this.n+1),sub:c[0],clase:'velo',atras:seguir,items:[['Continue',seguir],['Watch Demo',()=>{seguir();this.muestra()}],['Choose Level',()=>this.niveles(this.tipo,()=>this.pausa(2))],['Combo List',()=>listaCombos(()=>this.pausa(3),this.tipo)],['Moves and Controls',()=>ayuda(()=>this.pausa(4))],['Change Fighter',()=>this.elige()],['Options',()=>opciones(()=>this.pausa(6))],['Quit to title',titulo]]});marcar(i,true);
  },

  /* --- jugar --- */
  muneco:t=>t==='kaelor'?'vaelen':'kaelor',
  juega(t,n){
    if(!this.previo)this.previo={postura:Entreno.postura,lleno:Entreno.superLleno};
    this.activo=Entreno.activo=J.cpu=true;Entreno.poner('quieto');Entreno.superLleno=true;this.tipo=t;this.n=n;this.demo=null;this.pasos=pasosDe(COMBOS[t][n][1]);J.sel[0].p=TIPOS.indexOf(t);J.sel[1].p=TIPOS.indexOf(this.muneco(t));
    pelea();this.nivel(n);
  },
  // Al salir, el entrenamiento queda como estaba
  sale(){this.activo=false;this.demo=null;if(this.previo){Entreno.poner(this.previo.postura);Entreno.superLleno=this.previo.lleno;this.previo=null}$('entreno').classList.remove('reto')},
  nivel(n){this.n=n;this.pasos=pasosDe(COMBOS[this.tipo][n][1]);this.demo=null;this.reinicia();$('entreno').classList.add('reto');grande('Challenge '+(n+1),1000)},
  reinicia(){if(this.demo)this.demo=new Demo(this.pasos);this.c=this.demo?this.demo.c:new Cuenta(this.pasos);this.espera=0;this.visto='';this.pinta()},
  muestra(){this.demo=new Demo(this.pasos);recoloca(0)},
  leer(S,e){ // durante la muestra juega la computadora; cualquier botón la termina
    if(!this.demo)return e;if(BOTONES.some(b=>e[b])||e.pide||e.foco){this.demo=null;recoloca(0);return{x:0,y:0}}
    return this.demo.t<30?(this.demo.t++,{x:0,y:0}):this.demo.leer(S);
  },
  antes(S){
    if(this.espera){if(--this.espera===0){if(this.demo){this.demo=null;recoloca(0)}else this.pasa()}return}
    this.c.cuadro(S);if(Entreno.calma[1]>45&&!this.c.k)S.f.forEach(f=>{f.calor=f.rojo=f.runas=f.ven=f.marcas=f.dos=f.egida=f.estrellas=f.truenos=f.luces=0});this.pinta();
  },
  evento(e,S){
    if(this.espera)return;this.c.evento(e,S);
    if(this.c.listo){this.pinta();this.espera=this.demo?80:100;if(!this.demo){if(this.n>=this.de(this.tipo)){this.hechos[this.tipo]=this.n+1;this.guarda()}Entreno.pista('');grande('Complete!',1250,'bien');Sonido.runa(S.f[0].x,3)}}
  },
  pasa(){
    if(this.n<7){this.nivel(this.n+1);recoloca(0);return}
    const t=this.tipo,sig=TIPOS.find(q=>this.de(q)<8);
    abrir('fin',{titulo:DATOS[t].nombre+' mastered',sub:sig?'All 8 challenges complete':'Every challenge complete',clase:'bajo',items:[...(sig?[['Next Fighter: '+DATOS[sig].nombre,()=>this.juega(sig,this.de(sig))]]:[]),['Choose Level',()=>this.niveles(t,Reto.elige)],['Challenges',Reto.elige],['Quit to title',titulo]]});
  },
  pinta(){
    const cara=J.sim.f[0].cara,v=[this.tipo,this.n,this.c.k,cara,!!this.demo,Entreno.letras().LP].join();if(v===this.visto)return;this.visto=v;
    const c=COMBOS[this.tipo][this.n];$('reto').className=this.c.listo?'listo':'';
    $('reto').innerHTML=`<h3><small>${this.demo?'Demo':`Challenge ${this.n+1} of 8`}</small>${c[0]}</h3>${comboHTML(this.tipo,this.pasos,cara,this.c.k)}<p>${this.demo?'Press any attack to take over':'Pause to watch a demo'}</p>`;
  },
};
