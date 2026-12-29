// Une todo: menús, marcador y bucle del juego.
const $=id=>document.getElementById(id),esMenu=()=>J.estado!=='pelea';
const J={estado:'carga',sim:null,act:[],acc:0,ant:0,vel:1,arena:'fuego',sel:[{p:0,ok:false},{p:1,ok:false}],menu:null,quieto:0,pie:[0,0],combo:[0,0],retraso:[1,1],cpu:false,nivel:'normal',rival:null};
const TIPOS=['kaelor','vornak','vaelen','astrid','voto','lobo','lynk','isolde','paula','maia','emma'],HEROES=TIPOS.filter(t=>t!=='voto'),CUENTAN=[...HEROES,'voto'],ARENAS={fuego:'Cathedral of Ash',hielo:'Forest of the Dead Moon',runa:'The Sealed Archive',peste:'Plague Square',sol:'Desert of Broken Oaths',umbria:'The Sunless Wood',alba:'The Dawnwatch',torre:'The Storm Belfry',fragua:'The Star Forge',trueno:'The Thunder Shrine',polilla:'The Moth Hollow'},TEMAS={fuego:'catedral',hielo:'bosque',runa:'archivo',peste:'plaza',sol:'desierto',umbria:'umbria',alba:'alba',torre:'torre',fragua:'fragua',trueno:'trueno',polilla:'polilla'};
const elenco={};
COL.agua=[.2,.26,.33]; // en la torre la lluvia no deja polvo: salpica
const polvoDe=()=>({hielo:COL.nieve,sol:COL.arena,umbria:COL.musgo,alba:COL.arena,torre:COL.agua}[J.arena]||COL.polvo);
const actor=(tipo,alt)=>elenco[tipo+alt]||(elenco[tipo+alt]=new Actor(tipo,alt));
const maniqui=(x,cara,tipo)=>({x,y:0,cara,tipo,d:DATOS[tipo],st:'idle',t:0,mv:null,vy:0,paso:0,calor:0,rojo:0,combo:0,runas:0,balas:3,ven:0,furia:0,marcas:0,dos:0,egida:0,toques:0,estrellas:0,truenos:0,luces:0,rev:0,blanca:0,guion:-1});

/* ---------- menús ---------- */
// Cada opción es [nombre, al elegirla, al marcarla, extras]. Extras: v = valor que se enseña a la derecha, n = cuánto llena su barra (0 a 1),
// da(±1) = cambiarlo, d = una línea que lo explica, pie = va aparte, en la fila de abajo, hecho = ya superado
const PUNTA=d=>`<svg class="punta" viewBox="0 0 10 16" aria-hidden="true"><path d="${d<0?'M8 2L2 8l6 6':'M2 2l6 6-6 6'}"/></svg>`,HECHO='<svg class="hecho" viewBox="0 0 16 16" role="img" aria-label="Complete"><path d="M2.5 8.5l3.8 4L13.5 4"/></svg>';
function abrir(estado,{titulo='',sub='',items=[],atras,html='',clase=''}){
  J.estado=estado;J.menu={items,i:0,atras};J.quieto=0;Entrada.limpiar();
  $('menu').className='capa '+clase;$('menu').hidden=false;
  $('menu').innerHTML=`${titulo?`<h1>${titulo}</h1>`:''}${sub?`<p class="sub">${sub}</p>`:''}${html}<nav></nav>`;
  const nav=$('menu').querySelector('nav');let otros;items.forEach(([t,,,o={}],i)=>{const b=document.createElement('button');b.type='button';b.textContent=t;if(t==='Back')b.className='vuelta';
    if(o.v!==undefined){b.classList.add('ajuste');b.setAttribute('aria-label',`${t}: ${o.v}`);b.innerHTML=`<span>${t}</span><span class="val"><i data-d="-1">${PUNTA(-1)}</i>${o.n===undefined?'':`<u style="--n:${o.n}"></u>`}<b>${o.v}</b><i data-d="1">${PUNTA(1)}</i></span>`}
    if(o.hecho)b.insertAdjacentHTML('beforeend',HECHO);
    b.onmouseenter=()=>marcar(i);b.onclick=e=>{marcar(i);const q=e.target.closest('[data-d]');q?ajusta(+q.dataset.d):elegirItem()};
    if(o.pie&&!otros){if(items.some(q=>q[3]&&q[3].d))nav.insertAdjacentHTML('beforeend','<p class="dice"></p>');otros=nav.appendChild(document.createElement('div'));otros.className='otros'}(o.pie?otros:nav).append(b)});marcar(0,true);
}
function marcar(i,mudo){const m=J.menu,n=m.items.length;if(!n)return;const v=(i+n)%n;if(v!==m.i&&!mudo)Sonido.menu();m.i=v;[...$('menu').querySelectorAll('nav button')].forEach((b,k)=>b.classList.toggle('on',k===v));const q=$('menu').querySelector('.dice');if(q)q.textContent=(m.items[v][3]||{}).d||'';if(m.items[v][2])m.items[v][2]()}
function elegirItem(){const m=J.menu;if(m&&m.items[m.i]){Sonido.ok();m.items[m.i][1]()}}
// Izquierda y derecha cambian el valor de la opción marcada
function ajusta(d){const m=J.menu,o=m&&m.items[m.i][3];if(!o||!o.da)return false;Sonido.menu();o.da(d);return true}
const cerrar=()=>{$('menu').hidden=true;$('menu').innerHTML='';J.menu=null};
function pasoMenu(){
  const e=[Entrada.menu(0),Entrada.menu(1)];
  if(e.some(s=>s.size)){J.quieto=0;if(!Sonido.listo)Sonido.despertar()}
  if(J.estado==='elige')return pasoElige(e);
  if(J.estado==='espera'||J.estado==='intro'){const p=J.toque||e.some(s=>s.has('ok')||s.has('entra')||s.has('atras'));J.toque=false;if(p)J.estado==='espera'?Relato.ver('intro',{al:()=>intro(2)}):J.toma<3?toma(3):titulo();return}
  if(J.estado==='versus'){const p=J.toque||e.some(s=>s.has('ok')||s.has('entra')||s.has('atras'));J.toque=false;if(p&&J.vt>.5)pelea();return}
  if(J.estado==='relato'){const p=J.toque||e.some(s=>s.has('ok')||s.has('entra')||s.has('atras'));J.toque=false;if(p)Relato.boton();return}
  if(!J.menu)return;const s=new Set([...e[0],...e[1]]);
  const m=J.menu,v=s.has('aba')-s.has('arr'),h=s.has('der')-s.has('izq'),pie=m.items.findIndex(q=>q[3]&&q[3].pie);
  if(v)marcar(pie>=0&&m.i>=pie?v<0?pie-1:0:m.i+v);else if(h&&!ajusta(h)&&!m.items.some(q=>q[3]&&q[3].da))marcar(m.i+h); // desde la fila de abajo se sube de una vez
  if(s.has('ok')||s.has('entra')&&J.estado!=='pausa')elegirItem();else if((s.has('atras')||s.has('pausa')&&J.estado==='pausa')&&J.menu.atras){Sonido.menu();J.menu.atras()}
}

// Qué botón hace qué, abajo a la derecha, según con qué se esté jugando
function pintaGuias(){
  const m=J.menu,q=!m?'':Entrada.mandos[0]||Entrada.mandos[1]?'Controller':Tactil.on?'':'Keyboard',da=q&&m.items.some(o=>o[3]&&o[3].da),hojea=q&&$('menu').classList.contains('fichas'),k=q&&[q,!!m.atras,da,hojea].join();
  if(k===J.guias)return;J.guias=k;const g=$('guias'),t=(c,x,s)=>`<kbd${c&&q==='Controller'?` class="${c}"`:''}>${x}</kbd> ${s}`,[si,no]=q==='Controller'?['A','B']:['Enter','Esc'];g.hidden=!q;
  if(q)g.innerHTML=[da&&`<kbd>${PUNTA(-1)}</kbd><kbd>${PUNTA(1)}</kbd> Adjust`,hojea?`<kbd>${PUNTA(-1)}</kbd><kbd>${PUNTA(1)}</kbd> Browse`:t('xLK',si,'Choose'),m.atras&&t('xHK',no,'Back')].filter(Boolean).map(x=>`<span>${x}</span>`).join('');
}

function vitrina(a,b){ // personajes de muestra detrás del menú
  const t=[a,b],alt=[0,a===b?1:0];J.act=t.map((p,i)=>actor(p,alt[i]));J.man=t.map((p,i)=>maniqui(i?1.45:-1.45,i?-1:1,p));J.act.forEach(x=>{x.pr=null;x.mezcla=1;x.G.visible=true});J.sim=null;$('hud').hidden=true;
  esc.usar(J.arena,J.act);
}
// El nombre del juego, en oro viejo, con la espada debajo
const LOGO=(()=>{
  const L=t=>[...t].map((c,i)=>`<b style="--i:${i}">${c}</b>`).join('');
  return`<span class="logo" role="img" aria-label="Vow of Cinders"><span class="l2">${L('Vow of Cinders')}</span><svg viewBox="0 0 540 34" aria-hidden="true"><defs><linearGradient id="hj"><stop stop-color="#a8712f"/><stop offset=".16" stop-color="#e2bd78"/><stop offset=".55" stop-color="#f6e7c1"/><stop offset="1" stop-color="#c99a52"/></linearGradient></defs><path fill="url(#hj)" d="M0 17l7-7 7 7-7 7zM16 14.5h58v5H16zM76 1l7 5v22l-7 5-3-7V8zM85 11h390l65 6-65 6H85zM96 16.2v1.6h372v-1.6z" fill-rule="evenodd"/></svg></span>`;
})();
/* ---------- portada animada: dos retratos, un choque y el nombre ---------- */
const FRASES=['One swore to the ash.','The other swore to the frost.'],CORTES=[2.9,5.8,7.1];
function intro(n=0){ // desde el 2: solo el choque y el nombre, después del vídeo
  $('carga')?.remove();cerrar();$('elige').hidden=true;$('hud').hidden=true;J.sim=null;J.estado='intro';J.it=n?CORTES[n-1]:0;J.toque=false;Entrada.limpiar();$('intro').hidden=false;toma(n);
}
const telon=c=>{const n=$('negro');n.className='';void n.offsetWidth;n.className=c};
function toma(n){
  J.toma=n;const I=$('intro');I.className='capa'+(n===3?' nace':'');I.innerHTML=n<2?`<p>${FRASES[n]}</p>`:n===3?`<h1>${LOGO}</h1>`:'';
  const pone=(ar,l)=>{J.act=l.map(m=>actor(m.tipo,0));J.act.forEach(a=>{a.pr=null;a.mezcla=1;a.estela=[]});J.man=l;J.arena=ar;esc.usar(ar,J.act)};
  if(n<2){pone(n?'hielo':'fuego',[maniqui(0,n?-1:1,n?'vornak':'kaelor')]);telon('va')}
  else if(n===2||J.man.length<2)pone('fuego',[maniqui(-1.75,1,'kaelor'),maniqui(1.75,-1,'vornak')]);
  if(n===2){telon('va');J.man.forEach(m=>{m.st='atk';m.mv=m.d.golpes.HP;m.heavy=true})}
  if(n===3){ // el choque de las armas descubre el nombre
    J.it=Math.max(J.it,CORTES[2]);telon('va luz');Sonido.juramento();const e={x:0,y:1.55,dir:1,heavy:true};esc.fx.perfecto(e);esc.fx.chispas(0,1.55,1,COL.fuego,60,9);esc.fx.chispas(0,1.55,-1,COL.hielo2,60,9);esc.fx.rescoldos(-.6,1.4,40);esc.fx.esquirlas(.5,1.5,26,1);esc.onda(0,1.5,1.7,.9);esc.sacudir(.14);esc.ab=.008;
  }
}
function pasoIntro(dt){
  J.it+=dt;const t=J.it,n=CORTES.filter(c=>t>=c).length;if(n>J.toma)toma(n);
  if(J.toma===3){
    J.man.forEach((m,i)=>{const k=1-Math.exp(-dt*2.2);m.x+=((i?1.45:-1.45)-m.x)*k;if(m.st==='atk'&&m.t>m.mv.st+m.mv.ac+m.mv.rc){m.st='idle';m.t=0;m.mv=null}});
    if(Math.random()<dt*22)esc.fx.rescoldos(az(-3.4,-.6),az(0,2),1);if(Math.random()<dt*22)esc.fx.rescoldos(az(.6,3.4),az(.4,2.6),1,COL.hielo2.map(v=>v*.5));
    if(t>CORTES[2]+5.2)titulo();return 1;
  }
  if(J.toma===2){J.man.forEach((m,i)=>{m.x=(i?1:-1)*(1.75-.95*Math.min(1,(t-CORTES[1])/1.3))});return .19}
  return .8;
}
function camIntro(dt){
  const t=J.it,o=J.toma===0?(u=>({x:.05,y:1.15+u*.35,d:2.7-u*.3,look:1.62,lat:1.9-u*.75}))(t/CORTES[0]):J.toma===1?(u=>({x:-.1,y:1.75-u*.4,d:3.1-u*.35,look:1.8,lat:-2.1+u*.85}))((t-CORTES[0])/2.9):J.toma===2?(u=>({x:0,y:.75+u*.25,d:5.6-u*1.1,look:1.45,lat:-.7+u*.5}))((t-CORTES[1])/1.3):{x:0,y:1.15,d:6.9,look:1.72,r:1.6};
  esc.camara(o,dt,J.toma<3);
}

function titulo(){$('carga')?.remove();$('intro').hidden=true;$('intro').innerHTML='';Reto.sale();Cuento.sale();Arcade.sale();J.arena='fuego';vitrina('kaelor','vornak');abrir('titulo',{titulo:LOGO,clase:'titulo',items:[['Story Mode',()=>historias(),,{d:'Follow each fighter, chapter by chapter.'}],['Arcade',()=>{Entreno.activo=false;dificultad(Arcade.elige)},,{d:'Beat every fighter, then the Vow, for the best score.'}],['Versus CPU',()=>{Entreno.activo=false;dificultad()},,{d:'A single fight against the computer.'}],['Two-Player Duel',()=>{if(Tactil.on&&!Entrada.mandos[0]&&!Entrada.mandos[1])return aviso('Connect a Bluetooth controller to play with two people');Entreno.activo=J.cpu=false;elige()},,{d:'Fight a friend on the same screen.'}],['Training',()=>{Entreno.activo=J.cpu=true;elige()},,{d:'Practice against a dummy with no time limit.'}],['Challenges',()=>Reto.elige(),,{d:'Learn the combos of each fighter, one level at a time.'}],['Combo List',()=>listaCombos(titulo),,{pie:true,d:'Every combo and the buttons for it.'}],['Moves and Controls',()=>ayuda(titulo),,{pie:true,d:'Special moves, buttons and basic rules.'}],['Options',()=>opciones(titulo),,{pie:true,d:'Sound, graphics and credits.'}],...(EXE?[['Quit Game',()=>EXE.postMessage('salir'),,{pie:true,d:'Close the game.'}]]:[])]});}
const NIVEL_V=[1,.8,.6,.4,.2,0],pct=v=>v?Math.round(v*100)+'%':'Off';
function opciones(volver,i=0){
  const de=k=>Math.max(0,NIVEL_V.findIndex(v=>Math.abs(v-Sonido[k])<.05)),pon=(k,j,n)=>{Sonido[k]=NIVEL_V[j];Sonido.guardar();opciones(volver,n)};
  const vol=(nom,k,n)=>[nom,()=>pon(k,(de(k)+1)%6,n),,{v:pct(Sonido[k]),n:Sonido[k],da:d=>pon(k,limita(de(k)-d,0,5),n)}]; // elegirla da la vuelta; con las flechas se queda en los extremos
  abrir('opciones',{titulo:'Options',clase:'velo',atras:volver,items:[vol('Music','vMusica',0),vol('Effects','vEfectos',1),vol('Voice','vVoz',2),['Graphics',()=>Graficos.menu(()=>opciones(volver,3))],...(ES_APP?[]:[['Full Screen',pantalla]]),['Credits',()=>creditos(()=>opciones(volver,ES_APP?4:5))],['Back',volver]]});marcar(i,true);
}
function creditos(volver){
  const C=[['Music','“The Summoning”, “Hour Of The Witch”, “Eyes In The Void”, “Balefire”, “March of Midnight”, “Nightfall”, “Sentinel”, “Juggernaut”, “Goliath”, “Winter Waltz” and “Fate and Fortune”, Scott Buckley (CC-BY 4.0, www.scottbuckley.com.au)<br>“Samurai”, Tad (CC-BY 4.0, opengameart.org/content/samurai)<br>“Cathedral”, Umplix'],['Drums','Audio by Tera Mangala (Didier Poglio), store.teramangala.com (CC-BY 4.0)'],['Sound effects','StarNinjas, qubodup, Independent.nu, Ben Jaszczak, Brian Nelson, Kevin Heras, Matthew Nanney, rubberduck, artisticdude, IgnasD, bart, themightyglider, AntumDeluge, SketchMan3, pauliuw, trazzz123, HaelDB, cicifyre, Nocturnal_Vanguard, Sorth and SpringySpringo, on OpenGameArt.org'],['Forest models','Rob Tuytel, Rico Cilliers, Jenelle van Heerden, Kless Gyzen and eye-candy.xyz, on Poly Haven (CC0)'],['Animation','Motion capture from Mixamo (Adobe)<br>Universal Animation Library 1 and 2, Quaternius (CC0)<br>KayKit Character Animations, Kay Lousberg (CC0)<br>Kyokushin karate recordings, Szczęsna, Błaszczyszyn and Pawlyta (CC0)<br>ACCAD Motion Capture, The Ohio State University (CC-BY 3.0, adapted)<br>CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu (funded by NSF EIA-0196217)<br>FREE Sword &amp; Shield Animation Pack, DOGUN, on Fab (CC-BY 4.0, adapted)'],['Narrator','Kokoro-82M text to speech, by hexgrad (Apache License 2.0)'],['Font','Based on New Rocker, by Pablo Impallari, Brenda Gallo and Rodrigo Fuenzalida (SIL Open Font License 1.1)'],['Trees and flowers','Made with ProcThreeTree, SamG-Coder (MIT)'],['Effects and surfaces','Adapted from glsl-studies, Gökay Aydoğan, with a hash by David Hoskins (MIT)'],['Software','three.js']];
  abrir('creditos',{titulo:'Credits',clase:'ayuda',atras:volver,items:[['Back',volver]],html:`<dl class="cred">${C.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="nota">${ES_APP||EXE?'CC-BY licenses: creativecommons.org/licenses/by/3.0 and /by/4.0':'Full licenses and links are in CREDITS.txt.'}</p>`});
}
function pantalla(){if(EXE)return EXE.postMessage('pantalla');Tactil.sinPantalla=!!document.fullscreenElement;document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>aviso('Press F11 for full screen'))}
const equipo=i=>Entrada.mandos[i]||J.cpu&&Entrada.mandos[1]?'Controller':Tactil.on?'Touch':'Keyboard';
const quien=i=>J.cpu?i?Entreno.activo?'Training dummy':(Cuento.activo?Cuento.jefe?'Final Chapter · ':'Chapter '+(Cuento.n+1)+' · ':Arcade.activo?Arcade.etiqueta+' · ':'CPU · ')+NIVELES[J.nivel].nombre:'You · '+equipo(0):`Player ${i+1} · ${equipo(i)}`;
function dificultad(sigue=elige){
  J.cpu=true;$('elige').hidden=true;if(J.sim)vitrina(TIPOS[J.sel[0].p],TIPOS[J.sel[1].p]);const k=Object.keys(NIVELES),i=k.indexOf(J.nivel);
  abrir('dificultad',{titulo:'Difficulty',sub:' ',clase:'bajo',atras:titulo,items:k.map(n=>[NIVELES[n].nombre,()=>{J.nivel=n;sigue()},()=>{$('menu').querySelector('.sub').textContent=NIVELES[n].nota}])});marcar(i,true);
}

function listaGolpes(tipo){const d=DATOS[tipo],T=Tactil.on?Tactil.especiales(d):[],un=e=>!Tactil.on?'':` <em>or ${e.id==='super'?'Super':'Special'+['',' with ←',' with ↓',' with →',' with ↙'][T.indexOf(e)]}</em>`;return`<section style="--c:${d.color}"><h2>${d.nombre}</h2><dl><div><dt>${d.golpes.ultra.nombre}</dt><dd><b>${d.especiales[0].ver.replace(/Y$/,'B')}</b>${Tactil.on?' <em>or Ultra</em>':''}<span>Ultra. Needs half a revenge bar. Hits hardest when it is full.</span></dd></div>${[...d.especiales].reverse().map(e=>`<div><dt>${e.nombre}</dt><dd><b>${e.ver}</b>${un(e)}<span>${e.nota}</span></dd></div>`).join('')}<div class="mec"><dt>${d.mecanica[0]}</dt><dd><span>${d.mecanica[1]}</span></dd></div></dl></section>`}
const reglas=()=>`<div class="notas"><p class="nota"><b>Defense.</b> Hold back to block. Start blocking right before a hit lands for a perfect block: you lose no health, recover faster and gain super meter. Block low attacks crouching and overhead attacks standing.</p>
  <p class="nota"><b>Movement.</b> Tap forward twice and hold to run, or tap back twice to hop away. Special move arrows assume you are facing right.</p>
  <p class="nota"><b>Focus Attack.</b> Hold Focus to charge. You absorb one hit while charging, and the health you lose comes back if you stay safe. Release to strike: a longer charge makes the opponent crumple, and a full charge cannot be blocked. Tap forward or back twice to dash out of it.</p>
  <p class="nota"><b>EX moves.</b> ${Tactil.on?'The EX button works like Special':'Finish a special with both punches or both kicks'}. It is stronger and costs a quarter of the super bar.</p>
  <p class="nota"><b>Focus cancel.</b> Press Focus as a special connects to stop it for half the super bar, then dash in and keep the combo going.</p>
  <p class="nota"><b>Revenge bar.</b> It fills as you take damage. From the halfway mark you can use your Ultra.</p>
  <p class="nota"><b>Quick rise.</b> Tap down or any button as you land on the ground to get up sooner.</p></div>`;
function ayuda(volver){
  abrir('ayuda',{titulo:'Moves and Controls',clase:'ayuda fichas',atras:volver,items:[...TIPOS.map(t=>[DATOS[t].nombre,()=>{},()=>{$('menu').querySelector('.listas').innerHTML=listaGolpes(t)}]),['Basics',()=>{},()=>{$('menu').querySelector('.listas').innerHTML=reglas()}],['Back',volver]],html:`<div class="listas"></div>
  <table><thead><tr><th></th><th>Move</th><th>Light punch</th><th>Heavy punch</th><th>Light kick</th><th>Heavy kick</th><th>Throw</th><th>Focus</th></tr></thead><tbody>
  ${Tactil.on?'<tr><th>Touch</th><td>Stick</td><td>X</td><td>Y</td><td>A</td><td>B</td><td>Throw</td><td>Focus</td></tr>':''}<tr><th>Xbox controller</th><td>Stick or D-pad</td><td>X</td><td>Y</td><td>A</td><td>B</td><td>LB</td><td>RB</td></tr>${Tactil.on?'':`
  <tr><th>Keyboard, player 1</th><td>W A S D</td><td>F</td><td>G</td><td>V</td><td>B</td><td>H</td><td>N</td></tr>
  <tr><th>Keyboard, player 2</th><td>Arrow keys</td><td>K</td><td>L</td><td>,</td><td>.</td><td>O</td><td>P</td></tr>`}</tbody></table>`});
}

/* ---------- pelea ---------- */
function pelea(){
  cerrar();$('elige').hidden=$('vs').hidden=true;const t=contrincantes();
  J.act=[actor(t[0],0),actor(t[1],t[0]===t[1]?1:0)];esc.usar(J.arena,J.act);
  J.sim=new Combate(t[0],t[1],Cuento.jefe||Arcade.jefe);J.rival=Entreno.activo?Entreno:Cuento.activo?Cuento.contrario():Arcade.activo?Arcade.contrario():J.cpu?new Rival(1,J.nivel):null;$('entreno').hidden=!Entreno.activo;J.estado='pelea';J.tt=null;J.acc=0;J.vel=1;Entrada.limpiar();J.pie=[0,0];esc.apaga=0;
  $('hud').hidden=false;J.sim.f.forEach((f,i)=>{const h=$('h'+i);h.style.setProperty('--c',f.d.color);h.querySelector('.nom').textContent=f.d.nombre+(J.cpu&&i&&!Entreno.activo&&!Arcade.activo&&!Cuento.activo?' · CPU':'')});if(Entreno.activo){J.sim.inmortal=true;Entreno.empezar(J.sim);if(!Reto.activo)grande('Training',900)}
  J.act.forEach((a,i)=>{a.pr=null;a.estela=[];a.xAnt=J.sim.f[i].x});esc.camPelea(J.sim,1,true);cortina();if(Arcade.activo)Arcade.arranca();
}
// Entrenamiento: volver a colocarse; con izquierda o derecha apretada, en esa esquina
function recoloca(lado){const S=J.sim;Entreno.empezar(S,lado);J.vel=1;J.acc=0;J.combo=[0,0];J.act.forEach((a,i)=>{a.pr=null;a.estela=[];a.xAnt=S.f[i].x});esc.camPelea(S,1,true);cortina()}
function pausaEntreno(i=0){
  if(Reto.activo)return Reto.pausa(i);
  const P=Object.keys(POSTURAS),carga=()=>{Entreno.superLleno=!Entreno.superLleno;if(!Entreno.superLleno)J.sim.f.forEach(f=>f.medidor=f.rev=0);pausaEntreno(2)};
  abrir('pausa',{titulo:'Training',clase:'velo',atras:seguir,sub:'During the fight, '+({Controller:'the View button',Touch:'the reset button'}[equipo(0)]||'the R key')+' resets positions. Hold left or right to reset in that corner.',items:[['Continue',seguir],
    ['Opponent',posturas,,{v:POSTURAS[Entreno.postura],da:d=>{Entreno.poner(P[(P.indexOf(Entreno.postura)+d+P.length)%P.length]);pausaEntreno(1)}}],['Super',carga,,{v:Entreno.superLleno?'Always full':'Earned by fighting',da:carga}],
    ['Back to center',()=>{seguir();recoloca(0)}],['Combo List',()=>listaCombos(()=>pausaEntreno(4),TIPOS[J.sel[0].p])],['Moves and Controls',()=>ayuda(()=>pausaEntreno(5))],['Change fighters',elige],['Options',()=>opciones(()=>pausaEntreno(7))],['Quit to title',titulo]]});marcar(i,true);
}
function posturas(){const k=Object.keys(POSTURAS);abrir('pausa',{titulo:'What does the opponent do?',clase:'velo',atras:()=>pausaEntreno(1),items:k.map(p=>[POSTURAS[p],()=>{Entreno.poner(p);seguir()}])});marcar(k.indexOf(Entreno.postura),true)}
function pausa(){
  if(J.estado!=='pelea')return;$('grande').hidden=true;if(Entreno.activo)return pausaEntreno();
  const N=Object.keys(NIVELES),nivel=d=>{J.nivel=J.rival.nivel=N[(N.indexOf(J.nivel)+d+N.length)%N.length];J.estado='pelea';pausa();marcar(3,true)};
  abrir('pausa',{titulo:'Paused',clase:'velo',atras:seguir,sub:`${quien(0)}<br>${quien(1)}`,items:[['Continue',seguir],['Combo List',()=>listaCombos(()=>{J.estado='pelea';pausa();marcar(1,true)},TIPOS[J.sel[0].p])],['Moves and Controls',()=>ayuda(()=>{J.estado='pelea';pausa();marcar(2,true)})],...(Arcade.activo?[]:[J.cpu?['Difficulty',()=>nivel(1),,{v:NIVELES[J.nivel].nombre,da:nivel}]:['Swap controllers',()=>{Entrada.cambio=!Entrada.cambio;Entrada.sondear();J.estado='pelea';pausa();aviso('Controllers swapped')}],['Restart fight',pelea]]),...(Cuento.activo||Arcade.activo?[]:[['Change fighters',elige]]),['Options',()=>opciones(()=>{J.estado='pelea';pausa();marcar(J.menu.items.findIndex(q=>q[0]==='Options'),true)})],['Quit to title',titulo]]});
}
function seguir(){cerrar();$('grande').hidden=false;J.estado='pelea';Entrada.limpiar()}
function fin(){const g=J.sim.ganador;if(Cuento.activo)return Cuento.fin(g);if(Arcade.activo)return Arcade.fin(g);const d=J.sim.f[g].d;abrir('fin',{titulo:`${d.nombre} wins`,sub:J.cpu?g?'You lost':'You won!':`Player ${g+1}`,clase:'bajo',items:[['Rematch',pelea],...(J.cpu?[['Change difficulty',dificultad]]:[]),['Change fighters',elige],['Quit to title',titulo]]})}

const vibra=(i,...a)=>{if(!J.cpu||!i)Entrada.vibrar(J.cpu&&!Entrada.mandos[0]?1:i,...a)};
function cortina(){const c=$('cortina');c.classList.remove('va');void c.offsetWidth;c.classList.add('va')}
function grande(t,ms=1100,clase=''){const g=$('grande');g.hidden=false;g.className=clase;g.textContent=t;void g.offsetWidth;g.classList.add('va');clearTimeout(J.tG);J.tG=setTimeout(()=>g.classList.remove('va'),ms)}
function aviso(t){const a=$('aviso');a.textContent=t;a.classList.add('va');clearTimeout(J.tA);J.tA=setTimeout(()=>a.classList.remove('va'),2200)}
function rotulo(i,t){const e=$('h'+i).querySelector('.rot');e.textContent=t;e.classList.remove('va');void e.offsetWidth;e.classList.add('va')}

// Cámara lenta breve para que se note una buena jugada. La del KO manda
function lento(v,ms){if(J.vel<v)return;J.vel=v;J.lentoHasta=performance.now()+ms}
const COLG={fuego:[1.6,.6,.2],hielo:[.4,1.1,1.6],garra:[.7,1.1,1.3],runa:[1,.7,1.8],veneno:[.6,1.5,.35],luna:[.35,.75,1.7],mazo:[1.6,.55,1.1],trueno:[1.8,.35,.4],luz:[.7,.52,.24]};
function eventos(){
  const S=J.sim,fx=esc.fx;
  for(const e of S.ev.splice(0)){const f=S.f[e.i];if(Entreno.activo)Entreno.evento(e,S);if(Arcade.activo)Arcade.evento(e,S);
    switch(e.t){
      case'ronda':grande(S.f.every(f=>f.rondas===1)?'Final round':'Round '+e.n,1150);Sonido.ronda();break;
      case'pelea':grande('Fight!',620,'fuerte');Sonido.pelea();break;
      case'ataque':Sonido.ataque(e,f);break;
      case'super':if(e.ultra){Sonido.ultra(f);grande(f.mv.nombre,1250,'ultra');fx.destello(f.x+f.cara*.2,1.75,1.5,TONO[f.tipo].map(v=>v*.3),.2);fx.aro(f.x,8,TONO[f.tipo],1);esc.onda(f.x,1.4,1.5,.9);esc.fogonazo([1,.8,.55],.3);esc.sacudir(.08);vibra(e.i,500,.7,.7);break}
        Sonido.super(f);rotulo(e.i,f.d.especiales[0].nombre);fx.destello(f.x+f.cara*.2,2.05,1.4,TONO[f.tipo].map(v=>v*.35),.4);fx.aro(f.x,5,TONO[f.tipo],.7);break;
      case'golpe':{fx.golpe(e);if(e.g&&e.g.alza){fx.quema(e.x,1.35);esc.sacudir(.13);esc.onda(e.x,.4,1.1,.5)}if(e.ko&&f.tipo==='voto'){fx.quema(f.x,1.5);fx.rescoldos(f.x,1.4,90)}Sonido.golpe(e,f.tipo);esc.golpea(e);J.act[e.i].destella(COLG[e.el]||[1.3,1.15,.9],e.ko?1.1:e.heavy?.8:.45);if(e.contra&&e.esp&&!e.ko)lento(.55,140);if(e.fin){esc.sacudir(.2);esc.onda(e.x,e.y,1.8,.8);fx.cascotes(e.x,26,1.2);fx.grieta(e.x,1.5,[0,0,0],5);if(!e.ko)lento(.35,420)}vibra(e.i,e.heavy?170:90,e.heavy?.9:.35,.5);vibra(e.de,60,0,e.heavy?.45:.2);
        if(e.contra&&!e.ko&&!e.rota)rotulo(e.de,e.castigo?'Punish':'Counter hit');J.combo[e.de]=e.combo;const c=$('h'+e.de).querySelector('.com');if(e.combo>1){c.innerHTML=`<b>${e.combo}</b> hits<small>${Math.round(S.f[e.i].comboD)} damage</small>`;c.classList.add('va');clearTimeout(c.t);c.t=setTimeout(()=>c.classList.remove('va'),1100)}
        if(e.el==='hielo'&&S.f[e.de].mv&&S.f[e.de].mv.sup)fx.aro(S.f[e.de].x,8,COL.hielo,.6);break}
      case'bloqueo':Sonido.bloqueo(e,f.tipo);if(e.perfecto){fx.perfecto(e);esc.onda(e.x,e.y,.6,.36);esc.sacudir(.03);J.act[e.i].destella([1.5,1.1,.5],.7);rotulo(e.i,'Perfect block');lento(.6,110)}else{fx.bloqueo(e);if(e.heavy)esc.sacudir(.022)}vibra(e.i,60,.15,.35);break;
      case'armadura':if(e.leve){fx.chispas(e.x,e.y,f.cara,COL.fuego,10,4);fx.destello(e.x,e.y,.6,COL.oro.map(v=>v*.35),.09);Sonido.armadura(e,f.tipo);J.act[e.i].destella([1.4,.5,.12],.35);break}fx.bloqueo({...e,dir:f.cara,heavy:true});Sonido.armadura(e,f.tipo);esc.sacudir(.04);J.act[e.i].destella(f.tipo==='voto'?[1.6,.6,.15]:[.5,.9,1.2],.6);rotulo(e.i,'Armor');break;
      case'furia':fx.aro(f.x,7,COL.fuego,.8);fx.fogonazo(f.x,1.6,COL.fuego,30);fx.rescoldos(f.x,1.5,60);esc.fogonazo([1,.45,.15],.25);esc.onda(f.x,1.8,1.4,.8);esc.sacudir(.12);J.act[e.i].destella([1.8,.6,.12],1.1);rotulo(e.i,'Wrath');Sonido.furia(f);lento(.5,260);break;
      case'zafa':fx.bloqueo({...e,dir:1,heavy:true});Sonido.zafa(e);aviso('Throw escaped');break;
      case'agarra':Sonido.agarra(f);break;
      case'aprieta':fx.esquirlas(e.x,e.y,9);Sonido.aprieta(e);esc.sacudir(.03);break;
      case'proyectil':Sonido.proyectil(f,e.tipo);if(e.tipo==='bala'){disparo(e.i,f);break}if(e.tipo==='glifo'){fx.glifos(e.x,e.y,4,1,COL.runa2);fx.destello(e.x,e.y,1,COL.runa.map(v=>v*.4),.2,texAro);break}if(e.tipo==='lucero'){fx.destello(e.x,e.y,1.5,COL.rosa.map(v=>v*.5),.2);fx.astro(e.x,e.y,5,.24,2.6);fx.chispas(e.x,e.y,f.cara,COL.rosa,18,6);break}if(e.tipo==='rayo'){fx.destello(e.x,e.y,1.5,COL.trueno.map(v=>v*.5),.2);fx.arcos(e.x,e.y,8,1,COL.trueno,.8,1);fx.chispas(e.x,e.y,f.cara,COL.trueno,18,6);break}if(e.tipo==='luz'){fx.destello(e.x,e.y,1.1,COL.luz.map(v=>v*.16),.2);fx.astro(e.x,e.y,4,.17,2.2,COL.luz);fx.chispas(e.x,e.y,f.cara,COL.luz2,14,4);break}if(e.tipo==='toque'){fx.destello(e.x,1.15,1.9,COL.pena.map(v=>v*.4),.35,texAro);fx.aro(e.x,3,COL.pena,.5);esc.onda(e.x,1.1,.6,.4);J.act[e.i].m.campana.toque=1;break}if(e.tipo==='flecha'){fx.destello(e.x,e.y,.9,COL.oro.map(v=>v*.35),.16);fx.chispas(e.x-f.cara*.3,e.y,f.cara,COL.oro,16,6);esc.onda(e.x,e.y,.35,.25);break}if(e.tipo==='disco'){fx.aro(e.x,2,COL.oro,.4);fx.destello(e.x,e.y,1.2,COL.oro.map(v=>v*.35),.22,texAro);fx.chispas(e.x,e.y,f.cara,COL.oro,14,4);break}if(e.tipo!=='onda')break;if(f.tipo==='voto'){fx.quema(f.x+f.cara*1.25,1);esc.sacudir(.08);esc.onda(f.x+f.cara*1.2,.5,.7,.4);break}fx.rescoldos(f.x+f.cara*.8,.6,16);fx.grieta(f.x+f.cara*.9,.75,[5,1.4,.2],2.6);break;
      case'choque':{const el=e.tipos.includes('luz')?'luz':e.tipos.includes('onda')?'fuego':e.tipos.includes('lucero')?'mazo':e.tipos.includes('rayo')?'trueno':e.tipos.includes('glifo')?'runa':e.tipos.includes('disco')||e.tipos.includes('flecha')||e.tipos.includes('toque')?'corte':'veneno';fx.golpe({...e,el,heavy:true,dir:1});Sonido.golpe({...e,i:0,de:1,heavy:true,el,g:{golpesEn:1}})}esc.onda(e.x,1,.8,.45);esc.sacudir(.06);break;
      case'finProyectil':if(e.tipo==='glifo'){fx.glifos(e.x,e.y,3);fx.chispas(e.x,e.y,1,COL.runa,10,3);break}if(e.tipo==='disco'||e.tipo==='flecha'){fx.chispas(e.x,e.y,1,COL.oro,14,4);break}if(e.tipo==='bala'){fx.chispas(e.x,e.y,1,COL.veneno,6,3);break}if(e.tipo==='rayo'){fx.arcos(e.x,e.y,8,1,COL.trueno,.5,.6);fx.chispas(e.x,e.y,1,COL.trueno,12,3);break}if(e.tipo==='luz'){fx.astro(e.x,e.y,4,.2,1.8,COL.luz);fx.chispas(e.x,e.y,1,COL.luz,12,3);break}if(e.tipo==='lucero'){fx.astro(e.x,e.y,5,.22,2);fx.chispas(e.x,e.y,1,COL.rosa,12,3);break}if(e.tipo==='toque'){fx.aro(e.x,1.6,COL.pena,.4);fx.chispas(e.x,.5,1,COL.pena,10,3);break}if(e.tipo!=='onda')break;Sonido.apaga(e.x);for(let i=0;i<14;i++)fx.llama(e.x+az(-.2,.2),az(.1,.9),az(-.6,.6),az(.5,2));break;
      case'disparo':Sonido.pistola(f,.8);disparo(e.i,f,true);esc.sacudir(.04);break;
      case'runa':Sonido.runa(f.x,e.n);if(e.n===3){rotulo(e.i,'Word complete');fx.aro(f.x,3,COL.runa)}J.act[e.i].destella(COLG.runa,.4);break;
      case'egida':Sonido.egida(f.x,e.n);if(e.n===3){rotulo(e.i,'Shield charged');fx.aro(f.x,3,COL.oro)}J.act[e.i].destella([1.5,1.1,.35],.35);break;
      case'tanido':{const a=J.act[e.i].m.campana;a.toque=1;Sonido.tanido(f.x,e.n);if(e.n===3){rotulo(e.i,'Passing Bell');fx.aro(f.x,3,COL.pena)}break}
      case'estrella':Sonido.estrella(f.x,e.n);fx.astro(f.x,f.y+1.5,1+e.n,.26,1.2);if(e.n===3){rotulo(e.i,'Encore!');fx.aro(f.x,3,COL.rosa)}J.act[e.i].destella(COLG.mazo,.3);break;
      case'trueno':Sonido.tambores(f.x,e.n);fx.arcos(f.x,f.y+1.3,2+e.n*2,.9,COL.trueno,.7,1);if(e.n===3){rotulo(e.i,'Raijin awakens');fx.aro(f.x,3,COL.trueno)}J.act[e.i].destella(COLG.trueno,.3);break;
      case'luz':Sonido.luz(f.x,e.n);fx.astro(f.x,f.y+1.4,1+e.n,.18,1.1,COL.luz);if(e.n===3){rotulo(e.i,'Three moths');fx.aro(f.x,3,COL.luz)}J.act[e.i].destella(COLG.luz,.3);break;
      case'eco':fx.aro(e.x,2.2,COL.pena,.5);fx.destello(e.x,e.y,1.7,COL.pena.map(v=>v*.4),.3,texAro);fx.chispas(e.x,e.y,1,COL.pena,18,4);esc.onda(e.x,e.y,.8,.45);esc.sacudir(.05);J.act[e.i].destella([1.6,.7,1],.8);Sonido.eco3(e.x);break;
      case'cayo':fx.grieta(e.x,1,[1.6,.6,.9],3.5);fx.cascotes(e.x,14,.9);fx.polvo(e.x,16,1.4,polvoDe());fx.aro(e.x,3.4,COL.pena,.5);esc.onda(e.x,.4,1,.5);esc.sacudir(.1);Sonido.cayo(e.x);J.act[e.i].m.campana.toque=1;break;
      case'potente':if(f.tipo==='emma'){fx.aro(f.x,4,COL.luz);fx.astro(f.x,1.1,10,.26,3.4,COL.luz);fx.destello(f.x,1,2.2,COL.luz.map(v=>v*.3),.35,texAro);J.act[e.i].destella(COLG.luz,1);Sonido.potente(f);break}if(f.tipo==='maia'){fx.aro(f.x,4,COL.trueno);fx.arcos(f.x,1.2,16,1.4,COL.trueno,1,1);fx.destello(f.x,1,2.2,COL.trueno.map(v=>v*.3),.35,texAro);J.act[e.i].destella(COLG.trueno,1);Sonido.potente(f);break}if(f.tipo==='paula'){fx.aro(f.x,4,COL.rosa);fx.astro(f.x,1,10,.34,3.6);fx.destello(f.x,1,2.2,COL.rosa.map(v=>v*.3),.35,texAro);J.act[e.i].destella(COLG.mazo,1);Sonido.potente(f);break}if(f.tipo==='lynk'){fx.aro(f.x,4,COL.oro);fx.chispas(f.x,1.4,f.cara,COL.oro,30,5);J.act[e.i].destella([1.7,1.3,.4],1);Sonido.potente(f);break}fx.glifos(f.x,1.4,9,1.2,COL.runa2,2.2);fx.aro(f.x,4,COL.runa);J.act[e.i].destella(COLG.runa,1);Sonido.potente(f);break;
      case'brota':if(f.tipo==='emma'){fx.florece(e.x,e.pot?1.45:1);Sonido.florece(e.x);esc.onda(e.x,.8,.5,.4);break}fx.columna(e.x,e.pot?1.45:1);Sonido.brota(e.x);esc.onda(e.x,.8,.7,.4);esc.sacudir(e.pot?.08:.05);break;
      case'sinBalas':Sonido.sinBalas(f.x);rotulo(e.i,'No bullets');break;
      case'recarga':Sonido.recarga(f.x);break;
      case'veneno':rotulo(e.i,'Poisoned');Sonido.veneno(f.x);J.act[e.i].destella(COLG.veneno,.6);break;
      case'nube':fx.vidrio(e.x,.15,22);fx.miasma(e.x,.35,18,1.2);fx.aro(e.x,2.6,COL.veneno.map(v=>v*.6),.45);fx.fogonazo(e.x,.6,COL.veneno,14);Sonido.vidrio(e.x);break;
      case'sombra':{const a=J.act[e.i];if(f.tipo==='maia')for(const x of[e.x0,e.x1]){fx.petalo(x,1,12,2.4);fx.arcos(x,1,6,1,COL.trueno,.5,.8)}else{fx.sombra(e.x0);fx.sombra(e.x1)}a.pr=null;a.estela=[];Sonido.sombra(e.x1);break}
      case'estela':break;
      case'dash':fx.polvo(f.x-f.cara*.1,7,1,polvoDe());Sonido.dash(f);break;
      case'corre':fx.polvo(f.x-f.cara*.15,9,1.1,polvoDe());Sonido.paso(f);break;
      case'aterriza':fx.polvo(f.x,8,.9,polvoDe());Sonido.aterriza(f);if(f.tipo==='vornak')esc.sacudir(.018);if(f.tipo==='voto'){esc.sacudir(.06);fx.cascotes(f.x,10,.7)}break;
      case'salto':fx.polvo(f.x,5,.7,polvoDe());Sonido.salto(f);break;
      case'cae':fx.polvo(e.x,20,1.5,polvoDe());Sonido.cae(e.x,f.muerto);esc.sacudir(f.muerto?.08:.05);fx.cascotes(e.x,f.muerto?16:7,.7,{hielo:COL.nieve,sol:COL.arena,umbria:COL.musgo}[J.arena]);if(f.muerto)fx.grieta(e.x,1.3,[0,0,0],6);break;
      case'congela':fx.esquirlas(f.x,1,34);fx.escarcha(f.x,1.25,4);for(let k=0;k<5;k++)fx.cristal(f.x+az(-.6,.6),k%2?az(.3,.6):az(-.6,-.3),az(.3,.6),k*.02,az(1,1.4));Sonido.congela(f.x);rotulo(1-e.i,'Frozen');break;
      case'descongela':fx.esquirlas(f.x,1.1,40);esc.sacudir(.05);Sonido.descongela(f.x);break;
      case'alRojo':fx.aro(f.x,3,COL.fuego);rotulo(e.i,'Red-hot');fx.rescoldos(f.x,1.1,26);J.act[e.i].destella([1.8,.6,.15],.9);Sonido.alRojo(f);break;
      case'desenvaina':fx.aro(f.x,3.4,COL.luna);fx.destello(f.x,1.7,1.6,COL.luna.map(v=>v*.35),.3);fx.chispas(f.x,1.6,f.cara,COL.luna,26,5);rotulo(e.i,'Twin Fangs');J.act[e.i].destella(COLG.luna,.9);Sonido.desenvaina(f);break;
      case'envaina':break;
      case'foco':fx.aro(f.x,2.6,COL.blanco.map(v=>v*.35),.4);if(e.cancela){fx.destello(f.x,1.2,1.7,COL.oro.map(v=>v*.35),.25);esc.onda(f.x,1.1,.6,.35);J.act[e.i].destella([1.7,1.3,.4],1);rotulo(e.i,'Focus cancel');lento(.5,110)}Sonido.foco(f,e.cancela);break;
      case'nivelFoco':fx.aro(f.x,e.n*1.6,(e.n>2?COL.oro:COL.blanco).map(v=>v*.6),.4);fx.destello(f.x,1.3,.6+e.n*.35,COL.blanco.map(v=>v*.3),.2);J.act[e.i].destella(e.n>2?[1.8,1.2,.4]:[1.1,1.1,1.1],e.n>2?1:.6);Sonido.nivelFoco(f,e.n);vibra(e.i,60,.1,.4);break;
      case'absorbe':fx.destello(e.x,e.y,1.5,COL.blanco.map(v=>v*.35),.22,texAro);fx.chispas(e.x,e.y,f.cara,COL.blanco,14,4);J.act[e.i].destella([1.3,1.1,.9],.8);esc.onda(e.x,e.y,.5,.32);esc.sacudir(.03);Sonido.absorbe(e);rotulo(e.i,'Absorbed');vibra(e.i,90,.5,.4);break;
      case'derrumbe':fx.destello(f.x,1.3,2.2,COL.blanco.map(v=>v*.25),.35,texAro);fx.polvo(f.x,12,1,polvoDe());lento(.45,240);Sonido.derrumbe(f);rotulo(1-e.i,'Crumple');break;
      case'rompe':fx.vidrio(e.x,e.y,24);fx.destello(e.x,e.y,1.6,COL.oro.map(v=>v*.35),.24,texAro);Sonido.rompe(e);rotulo(1-e.i,'Armor break');break;
      case'primero':rotulo(e.i,'First attack');break;
      case'reversal':rotulo(e.i,'Reversal');break;
      case'ex':fx.destello(f.x,1.3,1.5,COL.oro.map(v=>v*.4),.25);fx.aro(f.x,3,COL.oro.map(v=>v*.6),.35);J.act[e.i].destella([2,1.5,.35],1.2);Sonido.ex(f);break;
      case'rapida':fx.polvo(e.x??f.x,14,1.2,polvoDe());Sonido.rapida(f);rotulo(e.i,'Technical');break;
      case'cura':Sonido.cura(f.x);for(let i=0;i<9;i++)fx.luz.emite(f.x+az(-.5,.5),az(.4,1.8),.3,0,az(.5,1.3),0,COL.hielo2.map(v=>v*.5),az(.4,.8),.022,{});break;
      case'ko':if(e.por==='ko'){const r=e.remate,gr=r&&r.ultra?2:r&&r.sup?1:0;grande(['Fallen','Super finish','Ultra finish'][gr],1700+gr*300,'ko');J.vel=gr?.2:.28;J.lentoHasta=performance.now()+1500+gr*350;if(gr&&e.ganador>=0){const w=S.f[e.ganador],l=S.f[1-e.ganador];fx.estalla(w,TONO[w.tipo]);fx.aro(l.x,9,TONO[w.tipo],1.1);fx.rescoldos(l.x,1.4,70,TONO[w.tipo])}}else grande('Time',1300);
        J.tV=setTimeout(()=>{if(J.sim===S&&J.estado==='pelea')grande(e.ganador<0?'Draw':S.f[e.ganador].d.nombre+(e.perfecto?' · Perfect':' wins'),1500)},e.por==='ko'?3000:1500);break;
      case'finRonda':if(e.partida)fin();else{S.siguiente();esc.apaga=0;J.act.forEach((a,i)=>{a.pr=null;a.estela=[];a.xAnt=S.f[i].x});esc.camPelea(S,1,true);cortina();eventos()}break;
    }}
}
const boca=V(0,0,0);
function disparo(i,f,raza){const c=J.act[i].m.canon;c.getWorldPosition(boca);esc.fx.disparo(boca.x,boca.y,f.cara,raza?1.2:1);if(raza)esc.fx.traza(boca.x,boca.y,f.cara,4.6)}
function marcador(dt){
  const S=J.sim;S.f.forEach((f,i)=>{const h=$('h'+i),v=f.hp/f.d.vida;const c=J.combo[1-i];if(!['hit','launch','thrown','frozen','derrumbe'].includes(f.st)||J.retraso[i]<v)J.retraso[i]+=(v-J.retraso[i])*Math.min(1,dt*6);
    const q=(s,x)=>h.querySelector(s).style.transform=`scaleX(${Math.max(0,x)})`;q('.vida',v);q('.ret',J.retraso[i]);q('.gris',(f.hp+Math.max(f.tipo==='vornak'?f.gris:0,f.blanca))/f.d.vida);q('.med i',f.medidor/100);q('.rev i',f.rev/100);h.classList.toggle('venga',f.rev>=VENG);
    h.classList.toggle('lleno',f.medidor>=100);h.classList.toggle('poca',v<.25);h.classList.toggle('rojo',f.rojo>0);
    const r=h.querySelector('.ron');if(r.dataset.n!=f.rondas){r.dataset.n=f.rondas;r.innerHTML=[0,1].map(k=>`<i class="${k<f.rondas?'on':''}"></i>`).join('')}
    const m=h.querySelector('.mec'),n={kaelor:f.rojo?3:f.calor,vornak:Math.min(3,f.hambre),vaelen:f.runas,astrid:f.balas,voto:f.furia?3:0,lobo:f.dos?3:f.marcas,lynk:f.egida,isolde:f.toques,paula:f.estrellas,maia:f.truenos,emma:f.luces}[f.tipo],k=f.tipo+n;if(m.dataset.n!==k){m.dataset.n=k;m.innerHTML=`${f.d.mecanica[0]} ${[1,2,3].map(j=>`<i class="${j<=n?'on':''}"></i>`).join('')}`}});
  const t=Math.ceil(S.reloj/60);if(J.tt!==t){J.tt=t;$('reloj').textContent=Entreno.activo?'∞':t;$('reloj').classList.toggle('poco',t<=10)}
}

/* ---------- bucle ---------- */
const PASO=1/60;
function pasoPelea(ent){const S=J.sim;S.f.forEach((f,i)=>J.act[i].guarda(f));if(Entreno.activo)Entreno.antes(S,ent[0]);S.paso(ent);eventos();
  S.f.forEach((f,i)=>{const corre=f.st==='run',n=Math.floor(f.paso/(corre?1.05:.62));if((corre||f.st==='walk')&&n!==J.pie[i]){Sonido.paso(f);if(f.tipo==='voto')esc.sacudir(corre?.02:.011);if(corre)esc.fx.polvo(f.x-f.cara*.1,3,.6,polvoDe())}J.pie[i]=n})}
function controles(){
  const a=Entrada.leer(0),b=Entrada.leer(1);if(!J.cpu)return[a,b];const usa=e=>e.x||e.y||BOTONES.some(q=>e[q])||e.foco;if(usa(a))Entreno.flechas=false;else if(usa(b))Entreno.flechas=true;
  const e={...a,...b,x:a.x,y:a.y,foco:a.foco||b.foco,dos:a.dos||b.dos};if(!e.x&&!e.y){e.x=b.x;e.y=b.y}return[Reto.activo?Reto.leer(J.sim,e):e,J.rival.leer(J.sim)]; // en solitario sirve cualquier mando o lado del teclado
}
function cuadro(dt){
  Entrada.sondear();Tactil.paso();pintaGuias();if(J.estado==='titulo'&&(J.quieto+=dt)>45)intro();
  if(J.estado==='pelea'){
    if(Entrada.menuP.some(s=>s.has('pausa'))){Entrada.limpiar();pausa()}else if(Entreno.activo&&Entrada.menuP.some(s=>s.has('reini'))){const x=controles()[0].x;Entrada.limpiar();recoloca(x)}else Entrada.menuP.forEach(s=>s.clear());
  }else pasoMenu();
  let dj=dt;esc.dtReal=dt;
  if(J.sim&&J.estado==='pelea'||J.estado==='fin'){
    if(J.vel<1&&performance.now()>J.lentoHasta)J.vel=Math.min(1,J.vel+dt*1.6);
    dj=dt*J.vel;
    if(J.estado==='pelea'){J.acc+=dj;let n=0;while(J.acc>=PASO&&n++<4&&J.estado==='pelea'){J.acc-=PASO;pasoPelea(controles())}if(n>=4)J.acc=0}
  }
  if(J.estado==='relato'){Relato.cuadro(dt);Sonido.mezcla(dt,Relato.musica,Relato.sub?.4:.55,'fuego');$('son').hidden=true;return}
  if(J.sim){
    if(J.estado!=='pelea'&&J.estado!=='fin')dj=0;
    const S=J.sim,q=S.stop>0||S.pausaSup>0;S.f.forEach((f,i)=>{J.act[i].actualizar(f,q&&!(S.pausaSup>0&&i===S.supDe)?dj*(f.st==='block'?.75:.02):dj,J.estado==='pelea'?Math.min(1,J.acc/PASO):1,q);J.act[i].G.visible=!(f.st==='atk'&&f.mv.tp&&f.t>f.mv.tp-5&&f.t<=f.mv.tp+1);esc.fx.cinta(i,J.act[i],f)});
    if(!q&&dj)esc.fx.ambiente(S,dj);if(dj){S.f.forEach(f=>f.tipo==='voto'&&arde(f,dj));esc.camPelea(S,dj)}marcador(dt);esc.dibujar(q?dj*.35:dj);
  }else{
    const dm=dt*(J.estado==='intro'?pasoIntro(dt):1);if(['elige','arena','versus'].includes(J.estado))posaElige(dt);J.man.forEach((f,i)=>{f.t+=dm*60;J.act[i].actualizar(f,dm);esc.fx.cinta(i,J.act[i],f)});const t=esc.t;
    if(J.estado==='intro')camIntro(dt);else if(J.estado==='versus')pasoVersus(dt);else if(J.estado==='historia')esc.camara(camHistoria(),dt);else if(J.estado==='elige')esc.camara({x:0,y:1.35,d:5.3,look:1.02,r:4},dt);else esc.camara(['titulo','opciones','creditos','espera'].includes(J.estado)?{x:Math.sin(t*.12)*.5,y:1.15,d:6.9,look:1.72,r:2}:{x:0,y:1.45,d:6.6,look:J.estado==='arena'?1:1.3,r:4},dt);esc.osc*=.9;esc.dibujar(dt);
  }
  Sonido.cx=esc.cx;const S=J.sim;
  Sonido.mezcla(dt,J.estado==='espera'?'':J.estado==='fin'?'final':S||J.estado==='versus'?TEMAS[J.arena]:'titulo',!S||J.estado==='fin'?1:J.estado!=='pelea'?.4:S.pausaSup>0?.25:S.fase==='ko'?.4:1,J.arena);
  $('son').hidden=Sonido.listo||!!S||J.estado==='espera';
}
function bucle(ms){requestAnimationFrame(bucle);const c=ms-J.ant;J.ant=ms;if(document.hidden)return;cuadro(Math.min(.05,c/1000));Graficos.presenta();esc.calidad(c)}

let esc;
function arrancar(){
  try{esc=new Escena($('lienzo'))}catch(e){$('carga').innerHTML='<p>Your browser could not start 3D graphics. Open the game in Chrome or Edge and check that hardware acceleration is turned on.</p>';return}
  Entrada.iniciar();Tactil.iniciar();if(Tactil.on)$('son').textContent='Tap to turn on the sound';for(const ev of['keydown','pointerdown'])addEventListener(ev,e=>{Sonido.despertar();if(!e.key||!/^(F\d+|Control|Alt|Shift|Meta|Tab|AudioVolume.*)$/.test(e.key))J.toque=['espera','intro','relato'].includes(J.estado)});
  if(EXE)addEventListener('keydown',e=>{if(e.code==='F11'&&!e.repeat)pantalla()});
  addEventListener('blur',pausa);document.addEventListener('visibilitychange',()=>{if(document.hidden){pausa();Relato.quieta();Sonido.callar()}else Sonido.volver()});
  addEventListener('gamepadconnected',e=>aviso('Controller connected'));addEventListener('gamepaddisconnected',()=>{aviso('Controller disconnected');pausa()});
  // Se dibuja todo una vez detrás de la carga: así la portada y la primera pelea no se traban
  for(const[l,a,b]of[...(LIGERO?[]:[['sol','voto','vaelen'],['umbria','lobo','lynk'],['alba','lynk','vaelen'],['polilla','emma','lynk'],['torre','isolde','lynk'],['fragua','paula','isolde'],['trueno','maia','paula'],['runa','kaelor','vornak'],['peste','kaelor','vornak']]),['hielo','vaelen','astrid'],['fuego','kaelor','vornak']]){J.arena=l;vitrina(a,b);esc.dibujar(.016)}
  esc.fx.estalla=(f,c)=>{esc.onda(f.x+f.cara,1,1.4,.7);esc.fogonazo({kaelor:[1,.6,.3],vornak:[.6,.88,1],vaelen:[.72,.55,1],astrid:[.62,1,.45],voto:[1,.5,.2],lobo:[.5,.8,1],lynk:[1,.8,.4],isolde:[1,.6,.75],paula:[1,.5,.8],maia:[1,.35,.4],emma:[1,.92,.65]}[f.tipo],.32);esc.sacudir(.12);esc.ab=.005};
  Graficos.revisa();
  // Un botón para empezar: el navegador no deja sonar nada antes de eso
  Relato.carga('intro');J.estado='espera';$('carga').innerHTML='<button type="button">'+(Tactil.on?'Tap to start':'Press any button to start')+'</button>';
  if(!J.manual)requestAnimationFrame(ms=>{J.ant=ms;bucle(ms)});
}
Promise.all([figurasListas,Sonido.preparar(),...cargas,document.fonts.load('40px Gotica').catch(()=>{})]).then(()=>setTimeout(arrancar,60));
