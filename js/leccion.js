// Primera pelea guiada: se aprende haciendo, un paso cada vez, y termina con un asalto de verdad que se puede perder.
// Los botones se dibujan como están en el teclado, el mando o la pantalla; los que ya salieron se quedan encendidos.

const Leccion={
  activo:false,duelo:false,n:0,k:0,listos:new Set(),demo:null,espera:0,visto:'',
  hecha:(()=>{try{return!!(localStorage.getItem('juramento-leccion')||localStorage.getItem('juramento-retos')||localStorage.getItem('juramento-cuento')||localStorage.getItem('juramento-arcade'))}catch(e){return false}})(),
  PASOS:[
    {id:'mueve',t:'Move',d:'Try all four directions'},
    {id:'pega',t:'Strike',d:'Get close and land each attack'},
    {id:'cubre',t:'Block',d:'Hold away from your opponent',n:3},
    {id:'especial',t:'Special move',d:'Hit with it once',mov:'236',b:'LP',g:'ola'},
    {id:'super',t:'Super',d:'Your gold bar is full. Spend it all in one attack',mov:'236236',b:'HP',g:'super'},
  ],
  get p(){return this.PASOS[this.n]},

  /* --- entrar y salir --- */
  empieza(n=0){
    if(!this.previo)this.previo={postura:Entreno.postura,lleno:Entreno.superLleno};
    this.activo=Entreno.activo=J.cpu=true;this.duelo=false;Entreno.poner('quieto');J.arena='fuego';J.sel[0].p=TIPOS.indexOf('kaelor');J.sel[1].p=TIPOS.indexOf('vornak');
    Entreno.superLleno=false;this.n=n;pelea();$('entreno').classList.add('leccion');$('leccion').hidden=false;this.paso(n);
  },
  sale(){
    this.activo=this.duelo=false;this.demo=null;$('leccion').hidden=true;$('entreno').classList.remove('leccion');this.senala([]);
    if(this.previo){Entreno.poner(this.previo.postura);Entreno.superLleno=this.previo.lleno;this.previo=null}
  },
  paso(n){
    this.n=n;this.demo=null;Entreno.superLleno=this.p.id==='super';if(!Entreno.superLleno)J.sim.f.forEach(f=>f.medidor=f.rev=0);
    recoloca(0);if(this.p.id==='cubre')J.sim.f[1].x=.7;
  },
  reinicia(){this.listos=new Set();this.k=0;this.fallos=0;this.t=0;this.ritmo=150;this.avisa=false;this.espera=0;this.visto='';if(this.demo)this.demo=new Demo([this.p.g]);this.pinta()},
  muestra(){this.demo=new Demo([this.p.g]);recoloca(0)},
  puedeVer(){return!!this.p.g&&Entreno.letras()!==LETRAS.tactil},

  /* --- quién juega --- */
  leer(S,e){ // durante la muestra juega la computadora; cualquier botón la termina
    if(!this.demo)return this.espera?{x:0,y:0}:e;
    if(this.demo.t>75&&(BOTONES.some(b=>e[b])||e.pide||e.foco)){this.demo=null;recoloca(0);return{x:0,y:0}}
    return this.demo.t<30?(this.demo.t++,{x:0,y:0}):this.demo.leer(S);
  },
  // El rival: en el paso de cubrirse se acerca y pega despacio, avisando antes
  rival(S){
    const f=S.f[1],o=S.f[0],d=Math.abs(o.x-f.x),e={x:0,y:0,perf:false};if(this.p.id!=='cubre'||this.espera||!LIBRE.has(f.st))return e;
    if(!LIBRE.has(o.st)&&o.st!=='block')return e;
    if(d>1.75){if(this.ritmo>45)e.x=Math.sign(o.x-f.x);else this.ritmo=45;return d>2.1?{...e,x:Math.sign(o.x-f.x)}:e}
    this.ritmo--;this.avisa=this.ritmo<45;if(this.ritmo<=0){this.ritmo=105;e.HP=true}return e;
  },

  /* --- cada cuadro --- */
  antes(S){
    const f=S.f[0],p=this.p;
    if(this.espera){if(--this.espera===0){if(this.demo){this.demo=null;recoloca(0)}else if(this.n<this.PASOS.length-1)this.paso(this.n+1);else this.pelear()}return}
    this.t++;f.calor=f.rojo=0;
    if(p.id==='mueve'){if(f.st==='walk')this.marca(f.ent.x<0?'izq':'der',4);else if(f.st==='crouch')this.marca('aba',4);else if(f.st==='air')this.marca('arr',4)}
    if(p.mov){ // hasta dónde va el movimiento en lo último que se apretó
      const q=p.mov.length;let k=0;if(f.st==='atk'&&f.mv.id===p.g)k=q+1;else if(LIBRE.has(f.st)||f.st==='run'){const h=[];for(let j=Math.min(44,f.hist.length-1);j>=0;j--)h.push(S.numpad(f,j));for(const v of h)if(k<q&&v===+p.mov[k])k++;if(f.hist[0]&&!f.hist[0][0]&&!f.hist[0][1]&&f.hist.slice(0,16).every(v=>!v[0]&&!v[1]))k=0}
      this.k=k;if(!this.demo&&this.puedeVer()&&(this.fallos>=4||this.t>60*22)&&LIBRE.has(f.st)){this.fallos=0;this.t=0;this.muestra();Entreno.pista('Watch once, then try it');return}}
    this.pinta();
  },
  marca(q,total){if(this.listos.has(q))return;this.listos.add(q);if(this.listos.size>=total)this.bien();else Sonido.menu()},
  bien(){this.espera=this.demo?70:85;this.pinta();if(!this.demo){Entreno.pista('');grande('Good',900,'bien');Sonido.runa(J.sim.f[0].x,3)}},
  evento(e,S){
    if(this.espera)return;const p=this.p;
    if(e.t==='golpe'&&e.de===0){if(p.id==='pega'){const b=e.g.id.slice(-2);if(BOTONES.includes(b))this.marca(b,4);else if(e.g.id==='jL'||e.g.id==='jH')this.marca(e.g.id==='jL'?'LP':'HP',4)}else if(p.g===e.g.id)this.bien()}
    if(p.id==='cubre'){
      if(e.t==='bloqueo'&&e.i===0){this.listos.add(this.listos.size);if(this.listos.size>=p.n)this.bien();else{this.visto='';Sonido.menu()}}
      if(e.t==='golpe'&&e.i===0){const c=$('leccion');c.classList.remove('mal');void c.offsetWidth;c.classList.add('mal')}}
    if(p.g&&e.t==='ataque'&&e.i===0&&e.g.id!==p.g&&!this.demo)this.fallos++;
  },

  /* --- el asalto final --- */
  pelear(){
    this.duelo=true;Entreno.activo=false;Entreno.superLleno=false;pelea();$('entreno').classList.remove('leccion');
    J.sim.f.forEach(f=>f.rondas=1);J.sim.f[0].medidor=60;J.rival.libreEn=130; // deja un momento para situarse
    this.visto='';$('leccion').hidden=false;this.pinta();
  },
  cuadro(){if(this.duelo)this.pinta()},
  fin(g){
    if(!g){this.hecha=true;try{localStorage.setItem('juramento-leccion','1')}catch(e){}}
    $('leccion').hidden=true;this.senala([]);const va=f=>()=>{this.sale();f()};
    abrir('fin',{titulo:g?'You fell':'First victory',sub:g?'Everyone does. Get up and try again':'You are ready for the oath',clase:'bajo',items:g?[['Fight Again',()=>this.pelear()],['Practice Again',()=>this.empieza()],['Quit to title',titulo]]:[['Story Mode',va(historias)],['Fight Again',()=>this.pelear()],['Quit to title',titulo]]});
  },
  pausa(i=0){
    const P=this.PASOS,items=[['Continue',seguir]];
    if(this.duelo)items.push(['Restart fight',()=>this.pelear()],['Practice Again',()=>this.empieza()]);
    else{if(this.puedeVer())items.push(['Watch Demo',()=>{seguir();this.muestra()}]);
      items.push([this.n<P.length-1?'Skip This Step':'Skip to the Fight',()=>{seguir();this.n<P.length-1?this.paso(this.n+1):this.pelear()}])}
    const k=items.length+1;items.push(['Moves and Controls',()=>ayuda(()=>this.pausa(k-1))],['Options',()=>opciones(()=>this.pausa(k))],['Quit to title',titulo]);
    abrir('pausa',{titulo:'Learn to Play',sub:this.duelo?'The fight':this.p.t,clase:'velo',atras:seguir,items});marcar(i,true);
  },

  /* --- dibujos --- */
  senala(l){document.querySelectorAll('#tactil .senal').forEach(e=>e.classList.remove('senal'));for(const q of l)$('tactil').querySelector(q==='PAL'?'.palanca':`[data-b=${q}]`).classList.add('senal')},
  // Direcciones. va = las que hay que apretar ahora; ya = las que ya salieron
  cruz(va,ya=new Set(),clase=''){
    const L=Entreno.letras(),D={arr:8,izq:4,aba:2,der:6},c=q=>va.includes(q)?'va':ya.has(q)?'ya':'';
    if(L===LETRAS.mando||L===LETRAS.tactil){ // una palanca inclinada
      const x=va.includes('der')-va.includes('izq'),y=va.includes('aba')-va.includes('arr'),l=Math.hypot(x,y)||1,una=va.length<3;
      return`<span class="palo ${clase}">${Object.keys(D).map(q=>`<i class="${q} ${c(q)}">${FLECHAS[D[q]]}︎</i>`).join('')}<b style="transform:translate(${una?x/l*52:0}%,${una?y/l*52:0}%)"></b></span>`}
    const T=L===LETRAS.flechas?{arr:'↑',izq:'←',aba:'↓',der:'→'}:{arr:'W',izq:'A',aba:'S',der:'D'};
    return`<span class="cruz ${clase}">${Object.keys(D).map(q=>`<kbd class="${q} ${c(q)}">${T[q]}︎</kbd>`).join('')}</span>`;
  },
  // Los cuatro botones de ataque en su sitio: en rombo en el mando y la pantalla, en cuadro en el teclado
  ataques(va,ya=new Set()){
    const L=Entreno.letras(),r=L===LETRAS.mando||L===LETRAS.tactil,N={LP:'Light punch',HP:'Heavy punch',LK:'Light kick',HK:'Heavy kick'};
    return`<span class="${r?'rombo':'cuadro'}">${Object.keys(N).map(b=>`<kbd class="${b} ${r?'x'+b:''} ${ya.has(b)?'ya':va.includes(b)?'va':''}">${L[b]}</kbd>`).join('')}</span>`;
  },
  pinta(){
    if(!J.sim)return;const f=J.sim.f[0],cara=f.cara,L=Entreno.letras(),tac=L===LETRAS.tactil,atras=cara>0?'izq':'der',alante=cara>0?'der':'izq',c=$('leccion');
    if(this.duelo){ // en la pelea queda un recordatorio pequeño
      const lleno=f.medidor>=100,ve=J.sim.fase==='fight'||J.sim.fase==='intro',v=['duelo',cara,lleno,ve,L.LP,tac].join();if(v===this.visto)return;this.visto=v;c.className='duelo';c.hidden=!ve||tac&&!lleno;
      const m=(mov,b)=>[...mov].map(q=>flecha(+q,cara)).join('')+`<kbd class="${L===LETRAS.mando?'x'+b:''}">${L[b]}</kbd>`;
      this.senala(tac&&lleno?['SUP']:[]);
      c.innerHTML=tac?'<div class="fila"><span class="lleno"><small>Super ready</small></span></div>':`<div class="fila"><span>${flecha(4,cara)}<small>Block</small></span><span>${m('236','LP')}<small>Special</small></span>${lleno?`<span class="lleno">${m('236236','HP')}<small>Super ready</small></span>`:''}</div>`;return}
    const p=this.p,v=[this.n,this.k,[...this.listos],cara,this.avisa,!!this.espera,!!this.demo,L.LP,tac,L.TH].join();if(v===this.visto)return;this.visto=v;
    const mal=c.classList.contains('mal');c.className=(this.espera&&!this.demo?'listo':'')+(mal?' mal':'')+' p-'+p.id;let h='',toca=[];
    const nom=(x,t,q)=>`<div class="${q||''}">${x}<small>${t}</small></div>`,ya=this.listos;
    if(p.id==='mueve'){const falta=['izq','der','arr','aba'].filter(q=>!ya.has(q));h=nom(this.cruz(falta,ya,'gran'),'')+`<dl>${[['izq','Walk back'],['der','Walk forward'],['arr','Jump'],['aba','Crouch']].map(([q,t])=>`<dt class="${ya.has(q)?'ya':''}">${flecha({izq:4,der:6,arr:8,aba:2}[q])}</dt><dd class="${ya.has(q)?'ya':''}">${t}</dd>`).join('')}</dl>`;toca=['PAL']}
    else if(p.id==='pega'){const B=['LP','HP','LK','HK'];h=this.ataques(B,ya)+`<dl>${B.map(b=>`<dt class="${ya.has(b)?'ya':''}"><kbd class="${L===LETRAS.mando||tac?'x'+b:''}">${L[b]}</kbd></dt><dd class="${ya.has(b)?'ya':''}">${NOMBRES[b]}</dd>`).join('')}</dl>`;toca=B.filter(b=>!ya.has(b))}
    else if(p.id==='cubre'){h=nom(this.cruz([atras],undefined,'gran'+(this.avisa?' ahora':'')),'')+`<div class="cuenta">${[...Array(p.n)].map((_,i)=>`<svg class="${i<ya.size?'ya':''}" viewBox="0 0 24 28"><path d="M12 1.5l10 3.6v8.2c0 6-4 10.400-10 13.200C6 23.700 2 19.300 2 13.300V5.100z"/></svg>`).join('')}</div>`;toca=['PAL']}
    else if(tac){const b=p.id==='super'?'SUP':'ESP';h=`<div class="solo ${b}"><b>${L[b]}</b></div>`;toca=[b]}
    else{const D={2:['aba'],3:['aba',alante],6:[alante]},n=p.mov.length;h=[...p.mov].map((q,i)=>`<div class="${this.k>i?'ya':'t'+i}">${this.cruz(D[q],undefined,n>3?'chica':'')}</div>${i===2&&n>3?'<u></u>':''}`).join('')+`<div class="boton ${this.k>n?'ya':'t'+n}"><kbd class="${L===LETRAS.mando?'x'+p.b:''} va">${L[p.b]}</kbd></div>`}
    this.senala(this.espera?[]:toca);
    c.innerHTML=`<h3><small>${this.n+1} of ${this.PASOS.length}</small>${this.demo?'Demo':p.t}</h3><div class="dibujo n${p.mov&&!tac?p.mov.length:0}">${h}</div><p>${this.demo?'Press any attack to try it yourself':p.d}</p>`;
  },
};
