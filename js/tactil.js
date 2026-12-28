// Controles en la pantalla para teléfonos y tabletas: palanca a la izquierda y botones a la derecha.
// Se esconden solos si hay un mando conectado o si se usa el teclado.

const LIGERO=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent),ES_APP=/JuramentoApp/.test(navigator.userAgent),EXE=window.chrome&&chrome.webview; // EXE: la ventana de VowOfCinders.exe
const Tactil={
  on:matchMedia('(hover:none) and (pointer:coarse)').matches,dedos:new Map(),dir:{x:0,y:0},pide:'',ex:false,ve:null,sinPantalla:false,
  // En un duelo con un solo mando, el mando es el jugador 1 y la pantalla el 2
  get lado(){return!J.cpu&&Entrada.mandos[0]?1:0},
  get libre(){return this.on&&!(J.cpu?Entrada.mandos[0]||Entrada.mandos[1]:Entrada.mandos[0]&&Entrada.mandos[1])},
  iniciar(){
    const T=this.el=$('tactil');this.base=T.querySelector('.palanca');this.bola=this.base.firstElementChild;this.bot=[...T.querySelectorAll('[data-b]')];
    addEventListener('pointerdown',e=>{if(e.pointerType==='touch')this.on=true},true);
    addEventListener('pointerup',e=>{if(e.pointerType!=='touch')return;Sonido.despertar();if(!ES_APP&&!EXE&&!this.sinPantalla&&!document.fullscreenElement)this.pantalla()});
    addEventListener('keydown',e=>{if(TECLAS.some(m=>Object.values(m).some(l=>l.includes(e.code))))this.on=false});
    addEventListener('contextmenu',e=>{if(this.on)e.preventDefault()});addEventListener('resize',()=>this.medir());
    T.addEventListener('pointerdown',e=>{e.preventDefault();const m=e.target.closest('[data-m]');if(m){Entrada.menuP[0].add(m.dataset.m);return}
      try{T.setPointerCapture(e.pointerId)}catch(_){}
      if(e.clientX<innerWidth*.45){if([...this.dedos.values()].some(d=>d.pal))return;const r=this.reposo,cerca=Math.hypot(e.clientX-r.x,e.clientY-r.y)<this.b*1.5; // lejos de la palanca, la palanca va al dedo
        this.dedos.set(e.pointerId,{pal:true,cx:cerca?r.x:e.clientX,cy:cerca?r.y:e.clientY});this.mueve(e)}
      else{this.dedos.set(e.pointerId,{b:null});this.mueve(e)}});
    T.addEventListener('pointermove',e=>this.mueve(e));
    for(const v of['pointerup','pointercancel','lostpointercapture'])T.addEventListener(v,e=>this.suelta(e.pointerId));
    $('volver').onclick=()=>Entrada.menuP[0].add('atras');
    // El botón Atrás del teléfono pausa o vuelve, en lugar de cerrar el juego (la app llama a atras())
    if(!ES_APP&&this.on)try{history.pushState(1,'');addEventListener('popstate',()=>{if(this.atras())history.pushState(1,'');else history.back()})}catch(e){}
    this.medir();
  },
  atras(){if(['titulo','espera','carga'].includes(J.estado))return false;Entrada.menuP[0].add(J.estado==='pelea'?'pausa':'atras');return true},
  pantalla(){const d=document.documentElement;if(d.requestFullscreen)d.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{})},
  medir(){
    const oculto=this.el.hidden;this.el.hidden=false;const c=e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,r:r.width/2}};
    this.base.style.transform='';this.reposo=c(this.base);this.b=this.reposo.r/1.05;this.sitios=this.bot.map(e=>({...c(e),e,b:e.dataset.b}));this.el.hidden=oculto;
  },
  mueve(e){
    const d=this.dedos.get(e.pointerId);if(!d)return;const X=e.clientX,Y=e.clientY;
    if(d.pal){
      const R=this.b*1.05;let x=X-d.cx,y=Y-d.cy,l=Math.hypot(x,y);if(l>R){d.cx+=x*(1-R/l);d.cy+=y*(1-R/l);x*=R/l;y*=R/l;l=R} // si el dedo se aleja, la palanca lo sigue
      this.dir=l>this.b*.3?{x:Math.abs(x)>.383*l?Math.sign(x):0,y:Math.abs(y)>.383*l?-Math.sign(y):0}:{x:0,y:0};
      this.base.style.transform=`translate(${d.cx-this.reposo.x}px,${d.cy-this.reposo.y}px)`;this.bola.style.transform=`translate(${x*.6}px,${y*.6}px)`;return;
    }
    let m=null,k=1.4;for(const s of this.sitios){const q=Math.hypot(X-s.x,Y-s.y)/s.r;if(q<k){k=q;m=s}} // vale el botón más cercano; se puede resbalar de uno a otro
    if(m===d.b)return;if(d.b)this.pinta(d.b,d,false);d.b=m;if(m){this.pinta(m,d,true);this.pulsa(m.b)}
  },
  pinta(s,d,si){if(si||![...this.dedos.values()].some(o=>o!==d&&o.b===s))s.e.classList.toggle('va',si)},
  suelta(id){
    const d=this.dedos.get(id);if(!d)return;this.dedos.delete(id);if(d.pal){this.dir={x:0,y:0};this.base.style.transform=this.bola.style.transform=''}else if(d.b)this.pinta(d.b,d,false);
  },
  pulsa(b){
    if(b==='FOC')return;if(!['ESP','SUP','EX','ULT'].includes(b)){Entrada.pulsos[this.lado].add(b);return}
    const f=J.sim&&J.sim.f[this.lado];if(!f)return;if(b==='SUP'){if(f.medidor>=100)this.pide='super';return}
    if(b==='ULT'){if(f.rev>=VENG)this.pide='ultra';return}if(b==='EX'&&f.medidor<PRECIO_EX)return;this.ex=b==='EX';
    const[a,atras,abajo,alante,esquina]=this.especiales(f.d);this.pide=(this.dir.y<0?this.dir.x*f.cara<0&&esquina||abajo:this.dir.x*f.cara<0?atras:this.dir.x&&alante||a).id;
  },
  // Botón Especial: solo, con atrás y con abajo (y con adelante, para Fenric y para el arco de Lynk; y en diagonal, abajo y atrás, para el paso de Maia y el velo de Emma)
  especiales(d){if(d.carga||d.golpes.velo)return(d.golpes.velo?['destello','flor','alba','picada','velo']:d.golpes.iai?['rayo','iai','grulla','petalos','shunpo']:['embate','remolino','luna','salto']).map(q=>d.especiales.find(s=>s.id===q));const l=d.especiales.filter(s=>s.id!=='super'),a=l.find(s=>s.mov==='236'),b=l.find(s=>s.mov==='214');return[a,b,l.find(s=>s!==a&&s!==b),...l.filter(s=>s.id==='arco'||s.id==='cielo'||s.id==='gjete')]},
  apretado(b){for(const d of this.dedos.values())if(d.b&&d.b.b===b)return true;return false},
  vibra(fuerte){if(this.libre&&navigator.vibrate)navigator.vibrate(fuerte>.5?45:fuerte?22:9)},
  // Una vez por cuadro: qué se ve
  paso(){
    const m=J.menu,juega=this.libre&&J.estado==='pelea',vuelve=this.on&&(J.estado==='elige'||!!(m&&m.atras&&!m.items.some(i=>i[0]==='Continue')));
    const yo=juega?J.sim.f[this.lado]:{},lleno=yo.medidor>=100,carga=yo.medidor>=PRECIO_EX,venga=yo.rev>=VENG,ve=[this.libre,juega,vuelve,lleno,carga,venga,Entreno.activo].join();if(ve===this.ve)return;this.ve=ve;
    document.body.classList.toggle('tactil',!!this.libre);this.el.hidden=!juega;$('volver').hidden=!vuelve;this.el.classList.toggle('lleno',lleno);this.el.classList.toggle('carga',carga);this.el.classList.toggle('venga',venga);this.el.querySelector('[data-m=reini]').hidden=!Entreno.activo;
    if(!juega){for(const id of[...this.dedos.keys()])this.suelta(id);this.pide=''}else if(!this.dedos.size)this.medir();
  },
};
