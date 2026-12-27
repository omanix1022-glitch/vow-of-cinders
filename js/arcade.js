// Modo arcade: un peleador contra todos los demás, uno tras otro y cada vez más difícil, con The Vow al final. Lleva puntos y guarda los récords.
// Desde dónde y hasta dónde aprieta la escalera (0 fácil, 1 normal, 2 difícil), y cuánto valen los puntos
const ESCALERA={facil:[0,.75],normal:[.35,1.2],dificil:[1.1,1.8]},VALE={facil:1,normal:1.5,dificil:2};
const PUNTOS={combo:60,fuerte:80,contra:150,perfecto:200,super:1500,ultra:2500,vida:60,tiempo:30,limpia:4000};
const miles=n=>Math.round(n).toLocaleString('en-US');
const Arcade={
  activo:false,tipo:'kaelor',orden:[],n:0,puntos:0,cont:0,
  // por peleador: p = mejor puntuación, fin = dificultades terminadas, puro = terminadas sin continuar
  hechos:(()=>{try{return JSON.parse(localStorage.getItem('juramento-arcade'))||{}}catch(e){return{}}})(),
  de(t){return{p:0,fin:[],puro:[],...this.hechos[t]}},
  get jefe(){return this.activo&&this.n===this.orden.length-1},
  get rival(){return this.orden[this.n]},
  get etiqueta(){return this.jefe?'Final Fight':`Fight ${this.n+1} of ${this.orden.length}`},
  sale(){if(this.activo)this.guarda(false);this.activo=false;$('puntos').hidden=true},

  elige(){
    Arcade.sale();J.sim=null;const v=VALE[J.nivel];
    abrir('retos',{titulo:'Arcade',sub:`${NIVELES[J.nivel].nombre} · Defeat every fighter, then the Vow${v>1?` · Score ×${v}`:''}`,clase:'fila',atras:()=>dificultad(Arcade.elige),items:TIPOS.map(t=>[DATOS[t].nombre,()=>Arcade.empieza(t),()=>{Arcade.tipo=t;J.arena=CASA[t];vitrina(t,t==='voto'?'kaelor':'voto')}])});
    enFila(TIPOS,'cara_',TIPOS.map(t=>{const h=Arcade.de(t);return`${DATOS[t].nombre}<small>${h.p?miles(h.p):'No record'}</small><small class="logros">${Object.keys(NIVELES).filter(n=>h.fin.includes(n)).map(n=>`<i class="${h.puro.includes(n)?'puro':''}">${NIVELES[n].nombre}</i>`).join(' ')}</small>`}));marcar(TIPOS.indexOf(Arcade.tipo),true);
  },
  empieza(t){
    const l=HEROES.filter(q=>q!==t);for(let i=l.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}
    this.tipo=t;this.orden=[...l,'voto'];this.puntos=this.cont=0;this.escalon(0); // quien juega con The Vow termina contra su propio reflejo
  },
  escalon(n){
    this.activo=true;this.n=n;Entreno.activo=false;J.cpu=true;const t=this.tipo,r=this.rival;
    J.sel[0].p=TIPOS.indexOf(t);J.sel[1].p=TIPOS.indexOf(r);J.arena=this.jefe?'fuego':CASA[r];vitrina(t,r);cortina();$('puntos').hidden=true;
    abrir('capitulo',{titulo:this.etiqueta,sub:`Score ${miles(this.puntos)}`,clase:'bajo cap',atras:titulo,items:[['Fight '+(r===t?'your reflection':r==='voto'?'the Vow':DATOS[r].nombre),versus],['Quit to title',titulo]],
      html:`<ol class="escala">${this.orden.map((q,i)=>`<li class="${i<n?'ya':i===n?'va':''}">${imagen(q,'cara_')}</li>`).join('')}</ol>`});
  },
  // Cada pelea aprieta más. El último piensa menos porque ya pega y aguanta más, y continuar afloja un poco
  contrario(){const[a,b]=ESCALERA[J.nivel],k=this.n/(this.orden.length-1);return rivalEntre(()=>Math.max(0,a+(b-a)*(this.jefe?.65:k*1.1)-this.cont*.15))},

  /* --- puntos --- */
  arranca(){this.c={golpes:0,vida:0,tiempo:0,limpia:0};this.inicio=this.puntos;this.pinta()},
  suma(q,n){n=Math.round(n*VALE[J.nivel]/10)*10;this.c[q]+=n;this.puntos+=n;this.pinta()},
  pinta(){$('puntos').hidden=false;$('puntos').textContent=miles(this.puntos)},
  evento(e,S){
    const p=PUNTOS;
    if(e.t==='golpe'&&e.de===0)this.suma('golpes',p.combo*Math.min(12,e.combo||1)+(e.heavy?p.fuerte:0)+(e.contra?p.contra:0));
    else if(e.t==='bloqueo'&&e.perfecto&&e.i===0)this.suma('golpes',p.perfecto);
    else if(e.t==='ko'&&e.ganador===0){
      const f=S.f[0],r=e.remate;this.suma('vida',p.vida*100*f.hp/f.d.vida);this.suma('tiempo',p.tiempo*Math.ceil(S.reloj/60));
      if(e.perfecto)this.suma('limpia',p.limpia);if(e.por==='ko'&&r&&r.sup)this.suma('golpes',r.ultra?p.ultra:p.super);
    }
  },

  /* --- al terminar cada pelea --- */
  fin(g){
    if(g!==0)return this.cae();if(this.jefe)return this.acaba(true);
    abrir('fin',{titulo:DATOS[this.rival].nombre+' has fallen',clase:'bajo cap',html:this.cuentas(),items:[['Next Fight',()=>this.escalon(this.n+1)],['Quit to title',titulo]]});
  },
  cuentas(){const c=this.c,l=[['Hits',c.golpes],['Health left',c.vida],['Time left',c.tiempo],...(c.limpia?[['Perfect',c.limpia]]:[]),['Total',this.puntos]];return`<dl class="cuentas">${l.map(([a,b])=>`<div><dt>${a}</dt><dd>${miles(b)}</dd></div>`).join('')}</dl>`},
  // La cuenta atrás de siempre: continuar cuesta la mitad de los puntos
  cae(){
    let q=10,r=0;const sub=()=>`Continue? ${q}`,mitad=Math.round(this.puntos/20)*10,ya=f=>()=>{clearInterval(r);f()};
    abrir('fin',{titulo:'You have fallen',sub:sub(),clase:'bajo cap cuenta',html:`<p class="nota">${this.puntos?`Continuing costs half your score: ${miles(this.puntos)} becomes ${miles(mitad)}.`:'The vow is not done with you.'}</p>`,items:[['Continue',ya(()=>{this.puntos=mitad;this.cont++;this.escalon(this.n)})],['Give Up',ya(()=>this.acaba(false))]]});
    const m=J.menu;r=setInterval(()=>{if(J.menu!==m)return clearInterval(r);if(document.hidden)return;if(--q<0)return ya(()=>this.acaba(false))();$('menu').querySelector('.sub').textContent=sub();Sonido.menu()},1100);
  },
  guarda(fin){
    const t=this.tipo,h=this.de(t),n=J.nivel,mejor=this.puntos>h.p;if(mejor)h.p=this.puntos;
    if(fin){if(!h.fin.includes(n))h.fin=[...h.fin,n];if(!this.cont&&!h.puro.includes(n))h.puro=[...h.puro,n]}
    this.hechos[t]=h;try{localStorage.setItem('juramento-arcade',JSON.stringify(this.hechos))}catch(e){}return mejor;
  },
  acaba(fin){
    const t=this.tipo,antes=this.de(t).p,mejor=this.guarda(fin),n=NIVELES[J.nivel].nombre;$('puntos').hidden=true;
    abrir('fin',{titulo:fin?t==='voto'?'The Vow stands alone':'The Vow is broken':'The fire goes on',clase:'bajo cap',
      sub:fin?`${n} · ${this.cont?this.cont===1?'1 continue':this.cont+' continues':'No continues'}`:`${DATOS[t].nombre} fell in fight ${this.n+1} of ${this.orden.length}`,
      html:`<p class="total${mejor?' nuevo':''}"><b>${miles(this.puntos)}</b><small>${mejor?'New record'+(antes?` · was ${miles(antes)}`:''):`Record ${miles(antes)}`}</small></p>`,
      items:[['Play Again',()=>this.empieza(t)],['Change Fighter',Arcade.elige],['Quit to title',titulo]]});
    if(mejor)Sonido.runa(0,3);
  },
};
