// Selección de peleadores y de arena, como en los juegos de pelea de siempre: retratos en el centro y los dos peleadores a los lados.

const PARRILLA=['kaelor','vornak','vaelen','astrid','lobo','lynk','isolde','paula','maia','emma','voto','azar'],COLUMNAS=6; // la última casilla elige al azar
const alAzar=l=>l[Math.random()*l.length|0];
const imagen=(k,q)=>k==='azar'?'<b class="azar">?</b>':`<img src="${RETRATOS[q+k]}" alt="" draggable="false">`;
// Con el ratón basta pasar por encima; con el dedo, el primer toque muestra y el segundo elige
function casilla(b,ve,es,ok){b.onmouseenter=null;b.onpointermove=e=>{if(e.pointerType==='mouse'&&(e.movementX||e.movementY)&&!es())ve()};b.onclick=()=>es()?ok():ve()}

/* ---------- peleadores ---------- */
const turno=()=>J.cpu?+J.sel[0].ok:Tactil.on&&!J.sel[Tactil.lado].ok?Tactil.lado:+J.sel[0].ok; // a quién le toca cuando se usa el ratón o el dedo
function elige(){
  J.sel.forEach(s=>{s.ok=false;s.c=s.azar?PARRILLA.length-1:PARRILLA.indexOf(TIPOS[s.p])});J.man=null;entraSel(0);J.man[1].x=3.6;cerrar();J.estado='elige';Entrada.limpiar();$('elige').hidden=false;
  const p=$('elige').querySelector('.parrilla');p.innerHTML='';
  PARRILLA.forEach((t,c)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',t==='azar'?'Random':DATOS[t].nombre);b.innerHTML=`<span>${imagen(t,'cara_')}</span><i>1P</i><i>${J.cpu?Entreno.activo?'Dummy':'CPU':'2P'}</i>`;
    casilla(b,()=>{const i=turno();if(!J.sel[i].ok)ponSel(i,c)},()=>J.sel[turno()].c===c,()=>{const i=turno();if(!J.sel[i].ok)okSel(i)});p.append(b)});
  pintaElige();
}
function guia(i){const q=equipo(J.cpu?0:i);return q==='Touch'?'Tap twice to choose':q==='Controller'?'<kbd class="xLK">A</kbd> Choose <kbd class="xHK">B</kbd> Back':(J.cpu?['Enter','Esc']:i?['K','.']:['F','B']).map((k,n)=>`<kbd>${k}</kbd> ${n?'Back':'Choose'}`).join(' ')}
function pintaElige(){
  const[a,b]=J.sel,e=$('elige');e.querySelector('h1').textContent=J.cpu&&a.ok&&!b.ok?Entreno.activo?'Choose the training dummy':'Choose your opponent':'Choose your fighter';
  J.sel.forEach((s,i)=>{const d=DATOS[TIPOS[s.p]],l=$('sel'+i),nadie=s.azar&&!s.ok;l.hidden=J.cpu&&i&&!a.ok;l.classList.toggle('listo',s.ok);
    l.innerHTML=`${nadie?'<b class="quien">?</b>':''}<small>${quien(i)}</small><h2>${nadie?'Random':d.nombre}</h2><p>${nadie?'Leave it to fate':d.titulo}</p><div class="guia">${s.ok?'Ready':guia(i)}</div>`});
  [...e.querySelectorAll('.parrilla button')].forEach((q,c)=>J.sel.forEach((s,i)=>{const va=s.c===c&&!(J.cpu&&i&&!a.ok);q.classList.toggle('va'+i,va);q.classList.toggle('ok'+i,va&&s.ok)}));
}
// Cambia al peleador de un lado, que entra desde fuera, sin tocar al otro
function entraSel(i){const m=J.man;vitrina(TIPOS[J.sel[0].p],TIPOS[J.sel[1].p]);if(m&&m[1-i].tipo===J.man[1-i].tipo)J.man[1-i]=m[1-i];J.man[i].x=i?3.6:-3.6}
function ponSel(i,c){const s=J.sel[i];if(s.ok||s.c===c)return;s.c=c;s.azar=PARRILLA[c]==='azar';if(!s.azar){s.p=TIPOS.indexOf(PARRILLA[c]);entraSel(i)}Sonido.menu();pintaElige()}
function mueveSel(i,q){
  const n=Math.ceil(PARRILLA.length/COLUMNAS),c=J.sel[i].c,x=(c%COLUMNAS+q.has('der')-q.has('izq')+COLUMNAS)%COLUMNAS,y=((c/COLUMNAS|0)+q.has('aba')-q.has('arr')+n)%n;ponSel(i,Math.min(PARRILLA.length-1,y*COLUMNAS+x));
}
function okSel(i){
  const s=J.sel[i];s.ok=!s.ok;if(PARRILLA[s.c]==='azar'){s.azar=!s.ok;if(s.ok){s.p=TIPOS.indexOf(alAzar(TIPOS));entraSel(i)}}
  J.man[i].st=s.ok?'win':'idle';J.man[i].t=0;if(i===0&&J.cpu&&s.ok)J.man[1].x=3.6;s.ok?Sonido.ok():Sonido.menu();pintaElige();
  if(J.sel.every(q=>q.ok))setTimeout(()=>{if(J.estado==='elige'&&J.sel.every(q=>q.ok))eligeArena()},900);
}
function pasoElige(e){
  const mueve=q=>['izq','der','arr','aba'].some(k=>q.has(k));
  if(J.cpu){ // una sola persona elige por los dos: primero su guerrero, luego el rival
    const q=new Set([...e[0],...e[1]]),[a,b]=J.sel,i=a.ok?1:0;
    if(mueve(q))mueveSel(i,q);
    if(q.has('ok')){if(!J.sel[i].ok)okSel(i)}else if(q.has('atras')){if(b.ok)okSel(1);else if(a.ok)okSel(0);else if(Entreno.activo){$('elige').hidden=true;return titulo()}else return dificultad()}
  }else for(const i of[0,1]){const s=J.sel[i],q=e[i];if(mueve(q))mueveSel(i,q);if(q.has('ok')&&!s.ok)okSel(i);else if(q.has('atras')){if(s.ok)okSel(i);else{$('elige').hidden=true;return titulo()}}}
  const g=equipo(0)+equipo(1);if(J.estado==='elige'&&g!==J.eq){J.eq=g;pintaElige()}
}
// Una vez por cuadro: cada quien a su lugar, y nadie donde todavía no se ha elegido
function posaElige(dt){
  const en=J.estado==='elige',X=en?Math.min(1.75,1.08*esc.cam.aspect):J.estado==='versus'?.56*esc.cam.aspect:1.45,k=1-Math.exp(-dt*13);
  J.man.forEach((f,i)=>{f.x+=((i?X:-X)-f.x)*k;const s=J.sel[i];J.act[i].G.visible=!en||!(s.azar&&!s.ok||J.cpu&&i&&!J.sel[0].ok)});
}

/* ---------- filas de imágenes en los menús ---------- */
function enFila(claves,q,textos){const n=$('menu').querySelector('nav');n.style.setProperty('--n',claves.length);[...n.children].forEach((b,i)=>{b.setAttribute('aria-label',b.textContent);b.innerHTML=`<span>${imagen(claves[i],q)}</span>${textos?`<em>${textos[i]}</em>`:''}`;casilla(b,()=>marcar(i),()=>J.menu&&J.menu.i===i,elegirItem)})}

/* ---------- arena ---------- */
let trasArena=0;
function eligeArena(){
  const k=Object.keys(ARENAS),ultima=k.indexOf(J.arena),pon=n=>{$('menu').querySelector('.lugar').textContent=n};$('elige').hidden=true;
  // El lugar se arma cuando el cursor se detiene, para que pasar rápido por la fila no se trabe
  const ve=a=>{pon(ARENAS[a]);if(J.arena!==a){J.arena=a;clearTimeout(trasArena);trasArena=setTimeout(()=>{if(J.estado==='arena')esc.usar(J.arena,J.act)},140)}};
  abrir('arena',{titulo:'Choose the arena',clase:'fila arenas',atras:elige,html:'<h2 class="lugar"></h2>',items:[...k.map(a=>[ARENAS[a],versus,()=>ve(a)]),['Random',()=>{J.arena=alAzar(k);versus()},()=>pon('Random')]]});
  enFila([...k,'azar'],'sitio_');marcar(ultima,true);
}

/* ---------- frente a frente, antes de la pelea ---------- */
const contrincantes=()=>J.sel.map(s=>TIPOS[s.p]);
function versus(){
  if(Entreno.activo)return pelea();
  clearTimeout(trasArena);const t=contrincantes();cerrar();$('elige').hidden=true;vitrina(...t);J.man.forEach((f,i)=>f.x=i?4.2:-4.2);
  J.estado='versus';J.vt=J.vp=0;J.toque=false;Entrada.limpiar();
  $('vs').innerHTML=`<u></u>${t.map((k,i)=>`<div><small>${i?J.cpu?'CPU':'2P':'1P'}</small><h2>${DATOS[k].nombre}</h2><p>${DATOS[k].titulo}</p></div>`).join('')}<b>VS</b><em>${ARENAS[J.arena]}</em>`;$('vs').className='';$('vs').hidden=false;
  esc.camara({x:0,y:1.4,d:6.4,look:1.2,lat:0},1,true);cortina();
}
// Los golpes de la presentación: entra uno, entra el otro, chocan, y a pelear
const GOLPES_VS=[[.3,()=>Sonido.toca('aire',{v:.8,r:.7,x:-1})],[.6,()=>Sonido.toca('aire',{v:.8,r:.8,x:1})],
  [1,()=>{esc.sac=.13;esc.zum=.5;Sonido.toca('tambor',{v:1.2,r:.8,eco:.8});Sonido.toca('acerof',{v:.7,r:.8,eco:.7})}],[3.4,()=>pelea()]];
function pasoVersus(dt){
  J.vt+=Math.min(dt,.05);while(J.estado==='versus'&&J.vp<GOLPES_VS.length&&J.vt>=GOLPES_VS[J.vp][0]){$('vs').classList.add('p'+J.vp);GOLPES_VS[J.vp++][1]()}
  if(J.estado!=='versus')return;const alto=J.man.some(f=>f.tipo==='voto')?1:0;esc.camara({x:0,y:1.35+alto*.15,d:4.3+alto*.6-J.vt*.12,look:.98+alto*.04,r:4},dt);
}
