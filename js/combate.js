// Reglas de la pelea. No conoce las gráficas: recibe controles y produce estados y eventos.
// Entrada por jugador y cuadro: {x:-1|0|1, y:-1|0|1 (1 = arriba), LP,HP,LK,HK,TH: true solo al pulsar}

const GRAV=.0062,LIMITE=6.2,MAX_SEP=5.4,BOTONES=['LP','HP','LK','HK','TH'];
const LIBRE=new Set(['idle','walk','crouch']);
// TOQUE = cuadros para que dos toques cuenten como doble. GUARDA = cuadros que se recuerda un botón apretado antes de tiempo.
// VENTANA = cuadros tras pegar en los que se puede seguir con otro golpe. TOPE = cuánto se puede pegar a alguien en el aire.
const JEFE={vida:118,dmg:1.06}; // el jefe de la historia aguanta y pega más que el mismo personaje en manos del jugador
const TOQUE=15,GUARDA=8,VENTANA=10,TOPE=5,CARGA=36; // CARGA = cuadros con atrás o abajo apretado para un especial de carga

const limitaV=(v,[a,b])=>Math.max(a,Math.min(b,v));
function crearPeleador(tipo,i,jefe){
  const d=jefe?{...DATOS[tipo],vida:JEFE.vida}:DATOS[tipo];
  return{i,tipo,jefe,d,medidor:0,rondas:0,calor:0,rojo:0,...estadoRonda(d,i)};
}
function estadoRonda(d,i){
  return{x:i?1.5:-1.5,y:0,vx:0,vy:0,cara:i?-1:1,st:'idle',t:0,hp:d.vida,gris:0,mv:null,conecto:false,golpes:0,heavy:false,
    aturd:0,emp:0,combo:0,comboD:0,aereo:0,inv:0,hist:[],agB:{},buf:{LP:99,HP:99,LK:99,HK:99,TH:99},hambre:0,bajo:false,dir:5,pide:null,tap:[0,0],quiere:0,luz:0,pego:false,deCorrer:false,sigueA:false,impulso:false,armadura:0,muerto:false,cong:0,paso:0,runas:0,pot:false,balas:3,tBala:0,ven:0,furia:0,aguante:0,marcas:0,dos:0,carga:[0,0],listo:[99,99]};
}

class Combate{
  constructor(a,b,jefe=false){this.f=[crearPeleador(a,0,false),crearPeleador(b,1,jefe)];this.ronda=1;this.inmortal=false;this.ev=[];this.iniciar()}
  iniciar(){
    this.f.forEach((f,i)=>Object.assign(f,estadoRonda(f.d,i),{calor:0,rojo:0}));
    this.proy=[];this.fase='intro';this.tf=0;this.reloj=99*60;this.stop=0;this.pausaSup=0;this.supDe=-1;this.ganador=-1;
    this.ev.push({t:'ronda',n:this.ronda});
  }
  emit(t,o){this.ev.push({t,...o})}

  paso(ent){
    this.tf++;
    const[a,b]=this.f;
    this.f.forEach((f,i)=>this.leer(f,this.fase==='fight'?ent[i]:{x:0,y:0}));
    if(this.pausaSup>0){this.pausaSup--;return}
    if(this.stop>0){this.stop--;return}
    if(this.fase==='intro'&&this.tf>=100){this.fase='fight';this.emit('pelea')}
    for(const f of this.f)this.actuar(f,f===a?b:a);
    this.separar(a,b);
    this.moverProyectiles();
    this.golpear();
    if(this.fase==='fight'){
      if(a.muerto||b.muerto)this.terminar(a.muerto&&b.muerto?-1:a.muerto?1:0,'ko');
      else if(--this.reloj<=0){const p=a.hp/a.d.vida,q=b.hp/b.d.vida;this.terminar(Math.abs(p-q)<.001?-1:p>q?0:1,'tiempo')}
    }else if(this.fase==='ko'&&this.tf>75){
      const g=this.f[this.ganador];if(g&&LIBRE.has(g.st))this.poner(g,'win');
      if(this.tf>230){this.fase='fin';this.emit('finRonda',{ganador:this.ganador,partida:this.f.some(f=>f.rondas>=2)})}
    }
  }
  terminar(g,por){this.fase='ko';this.tf=0;this.ganador=g;if(g>=0)this.f[g].rondas++;this.emit('ko',{ganador:g,por,perfecto:g>=0&&this.f[g].hp>=this.f[g].d.vida})}
  siguiente(){this.ronda++;this.iniciar()}

  /* --- lectura de comandos --- */
  leer(f,e){
    const quieto=this.stop>0||this.pausaSup>0;
    // aprieta = cuadros seguidos con la misma dirección, para saber si cubrirse fue justo a tiempo
    f.aprieta=f.hist[0]&&f.hist[0][0]===e.x?(f.aprieta||0)+1:1;
    f.ent=e;f.hist.unshift([e.x,e.y]);if(f.hist.length>60)f.hist.pop();
    for(const b of BOTONES){if(e[b]){f.buf[b]=0;f.agB[b]=e.y<0}else if(!quieto&&f.buf[b]<99)f.buf[b]++}
    if(e.pide)f.pide={id:e.pide,t:0,H:e.fuerte};else if(!quieto&&f.pide&&++f.pide.t>GUARDA)f.pide=null; // especial pedido con un solo botón (pantalla táctil)
    // carga = cuadros con atrás [0] y con abajo [1]. listo = hace cuántos cuadros se soltó una carga completa
    [e.x*f.cara<0,e.y<0].forEach((si,k)=>{if(si)f.carga[k]++;else{if(f.carga[k]>=CARGA)f.listo[k]=0;f.carga[k]=0}if(!quieto&&f.listo[k]<99)f.listo[k]++});
    const h=f.hist;
    if(h[1]&&e.x!==0&&h[1][0]!==e.x){f.toque=f.quiere=f.tap[0]===e.x&&f.tap[1]<TOQUE&&e.y===0?e.x:0;f.tap=[e.x,0]}else{f.toque=0;f.tap[1]++;if(!e.x)f.quiere=0} // quiere = doble toque que sigue apretado: corre en cuanto pueda
  }
  numpad(f,k){const h=f.hist[k];return h?5+h[0]*f.cara+h[1]*3:5}
  // ¿Se hizo el movimiento hace poco? Busca la secuencia hacia atrás y tolera direcciones intermedias.
  motion(f,seq,ventana){
    let k=0;
    for(let s=seq.length-1;s>=0;s--){const lim=s===seq.length-1?9:k+12;let ok=false;
      for(;k<=lim&&k<=ventana;k++)if(this.numpad(f,k)===+seq[s]){ok=true;break}
      if(!ok)return false}
    return true;
  }
  tieneMov(f,m){
    if(m==='236')return this.motion(f,'236',26);
    if(m==='214')return this.motion(f,'214',26);
    if(m==='623'){const d=this.numpad(f,0);return d!==6&&this.motion(f,'623',26)||this.motion(f,'6236',14)&&d!==6}
    if(m==='41236')return this.motion(f,'41236',36)||this.motion(f,'4236',32)||this.motion(f,'4126',32);
    // De carga: mantener una dirección y luego la contraria con el botón
    if(m==='c46')return f.listo[0]<=16&&f.hist.slice(0,30).some(h=>h[0]*f.cara>0);
    if(m==='c28')return f.listo[1]<=16&&f.hist.slice(0,30).some(h=>h[1]>0);
    if(m==='c4646')return f.listo[0]<=64&&this.motion(f,'646',60);
    if(m==='236236')return this.motion(f,'236236',52)||this.motion(f,'23626',46)||this.motion(f,'26236',46);
  }
  // Elige el golpe pedido. de = golpe desde el que se encadena.
  // Orden de una cadena: hasta tres ligeros, puño fuerte, agachado hacia arriba, patada fuerte, especial y súper.
  elegir(f,de,soloEsp){
    const min=de?de.rango:0,B=b=>f.buf[b]<=GUARDA,P=f.pide&&f.pide.id,gasta=()=>{f.pide=null;BOTONES.forEach(b=>f.buf[b]=99)},G=f.d.golpes,suelo=f.y<=0;
    if(!P&&!BOTONES.some(B))return null;
    if(!suelo){const id=B('HP')||B('HK')?'jH':B('LP')||B('LK')?'jL':null;if(id&&(!de||de.id==='jL'&&(id==='jH'||f.luz<2))){gasta();return[G[id],id==='jH']}return null}
    for(const s of f.d.especiales){
      const g=G[s.id],heavy=P?!!f.pide.H:s.b==='K'?B('HK'):B('HP'),puls=s.b==='HP'?B('HP'):s.b==='P'?B('LP')||B('HP'):B('LK')||B('HK');
      if(g.rango<=min||(P?P!==s.id:!puls||!this.tieneMov(f,s.mov)))continue;
      if(g.sup&&f.medidor<100)continue;
      if(g.proy&&this.proy.some(p=>p.de===f.i&&p.tipo!=='nube'&&p.g.proy.tipo===g.proy.tipo))continue;
      if(g.bala&&f.balas<=0){if(!min)this.emit('sinBalas',{i:f.i});f.pide=null;continue}
      gasta();return[g.bala&&heavy?G.balaAlta:g,heavy];
    }
    if(min>2||soloEsp)return null;
    if(!min&&(B('TH')||f.buf.LP<=2&&f.buf.LK<=2)){gasta();return[G.TH,false]}
    for(const b of['HP','HK','LP','LK']){const g=G[(f.agB[b]?'c':'')+b];if(B(b)&&this.sigue(de,g,f.luz)){gasta();return[g,b[0]==='H']}} // cuenta si estaba agachado al apretar
    return null;
  }

  // ¿Puede g venir después de de?
  sigue(de,g,luz){return!de||g.cad>de.cad||g.cad===1&&de.cad===1&&luz<3}

  /* --- estados --- */
  poner(f,st,o){f.st=st;f.t=0;f.mv=null;if(o)Object.assign(f,o)}
  atacar(f,[g,heavy],o){
    const de=f.st==='atk'&&f.mv,corria=f.st==='run',lejos=Math.abs(o.x-f.x);
    f.luz=g.rango===1?de&&de.rango===1?f.luz+1:1:0;f.deCorrer=corria;f.pego=false;
    this.poner(f,'atk',{mv:g,heavy,pot:false,conecto:false,golpes:0,tocado:false,armadura:g.arm||f.jefe&&g.armJ?1:0,aguante:f.jefe?99:1,bajo:g.id[0]==='c'&&g.id!=='colmillo'});
    if(f.y<=0){f.vx=0;f.cara=o.x>=f.x?1:-1;
      if(corria)f.emp=f.cara*.085;else if(de&&o.st==='hit'&&!g.tp)f.emp=f.cara*Math.max(0,Math.min(.15,(lejos+Math.abs(o.emp)*6-1)*.16))} // en una cadena da un paso hacia donde el rival va a quedar
    if(g.sup)f.medidor=0;else if(g.esp)f.medidor=Math.min(100,f.medidor+2);
    if(f.runas>=3&&g.esp&&!g.sup){f.pot=true;f.runas=0;this.emit('potente',{i:f.i})}
    if(g.bala){f.balas--;f.tBala=0}
    this.emit('ataque',{i:f.i,g});
  }
  actuar(f,o){
    f.t++;if(f.inv>0)f.inv--;if(f.rojo>0&&--f.rojo===0){f.calor=0;this.emit('enfria',{i:f.i})}if(f.dos>0&&--f.dos===0)this.emit('envaina',{i:f.i});if(f.tipo==='lobo'&&f.st==='atk'&&f.mv.sup&&f.t===f.mv.pausaEn+1){f.dos=600;f.marcas=0}
    if(f.tipo==='astrid'&&f.balas<3&&++f.tBala>=240){f.balas++;f.tBala=0;this.emit('recarga',{i:f.i})}
    if(f.ven>0){f.ven--;if(this.fase==='fight'&&f.hp>1)this.dano(f,Math.min(.026,f.hp-1))} // el veneno nunca remata
    const e=f.ent,d=f.d,adel=e.x*f.cara;
    if(f.emp){f.x+=f.emp;f.emp*=.84;if(Math.abs(f.emp)<.002)f.emp=0}
    switch(f.st){
      case'idle':case'walk':case'crouch':{
        if(f.combo){f.combo=0;f.comboD=0;f.aereo=0}
        f.vx=0;f.cara=o.x>=f.x?1:-1;
        if(this.fase!=='fight'){if(f.st!=='idle')this.poner(f,'idle');break}
        if(f.tipo==='voto'&&!f.furia&&f.hp<=d.vida/2){f.furia=1;this.atacar(f,[d.golpes.furia,false],o);this.emit('furia',{i:f.i});break} // a media vida el fuego se abre paso
        const g=this.elegir(f);if(g){this.atacar(f,g,o);break}
        if(f.quiere===f.cara&&!e.y&&!this.pegado(f,o)){this.poner(f,'run',{bajo:false});this.emit('corre',{i:f.i});break}
        if(f.toque===-f.cara){this.poner(f,'back');this.emit('dash',{i:f.i});break}
        if(e.y>0){this.poner(f,'prejump',{sx:e.x,sigueA:false,impulso:false});break}
        if(e.y<0){if(f.st!=='crouch')this.poner(f,'crouch');f.bajo=true;break}
        f.bajo=false;
        if(e.x){if(f.st!=='walk')this.poner(f,'walk');const v=(adel>0?d.cam:-d.atras)*(f.furia?1.3:1);f.x+=v*f.cara;f.paso+=v}
        else if(f.st!=='idle')this.poner(f,'idle');
        break}
      case'prejump':{const g=!f.sigueA&&this.elegir(f,null,true);if(g){this.atacar(f,g,o);break}} // abajo, arriba y ataque: el especial gana al salto
        if(f.t>=(f.sigueA?3:f.d.carga&&f.listo[1]<10?7:4)){
        if(f.sigueA)this.poner(f,'air',{vy:.128,vx:f.cara*Math.max(.012,Math.min(.06,(Math.abs(o.x-f.x)-.55)*.05+Math.abs(o.vx))),y:.01,bajo:false});
        else this.poner(f,'air',{vy:d.salto,vx:f.sx*d.saltoX*(f.impulso?1.35:1),y:.01,bajo:false});
        this.emit('salto',{i:f.i})}break;
      case'air':{this.volar(f);if(f.y>0){const g=this.elegir(f);if(g)this.atacar(f,g,o)}break}
      case'run':{ // corre mientras siga apretado hacia delante
        const g=this.elegir(f);if(g){this.atacar(f,g,o);break}
        if(e.y>0&&adel>0){this.poner(f,'prejump',{sx:e.x,sigueA:false,impulso:true});break}
        f.abajo=e.y<0?(f.abajo||0)+1:0;
        if(this.fase!=='fight'||adel<=0||f.abajo>7||this.pegado(f,o)){if(this.pegado(f,o))f.quiere=0;else f.emp=f.cara*.035;this.poner(f,'idle');break}
        const v=d.corre*Math.min(1,.5+f.t*.07);f.x+=v*f.cara;f.paso+=v;break}
      case'back':f.x-=f.cara*.095*Math.max(0,1-f.t/18);if(f.t<8)f.inv=1;if(f.t>=22)this.poner(f,'idle');break;
      case'land':f.vx=0;if(f.t>=f.rec)this.poner(f,'idle');break;
      case'atk':this.pasoAtaque(f,o);break;
      case'grab':this.pasoAgarre(f,o);break;
      case'thrown':if(o.st!=='grab')this.derribar(f,o,.05,.03);break;
      case'hit':case'block':if(f.t>=f.aturd)this.poner(f,f.bajo&&e.y<0?'crouch':'idle');break;
      case'frozen':if(f.t>=f.cong){this.emit('descongela',{i:f.i});this.poner(f,'idle')}break;
      case'launch':this.volar(f);break;
      case'down':if(f.muerto)break;if(f.t>=26)this.poner(f,'getup',{inv:26});break;
      case'getup':if(f.t>=20){this.poner(f,'idle',{inv:6})}break;
    }
    f.x=Math.max(-LIMITE,Math.min(LIMITE,f.x));
  }
  // Ya no hay a dónde correr: tiene enfrente al rival o la pared, o el rival quedó atrás
  pegado(f,o){const q=(o.x-f.x)*f.cara;return q<0||q<f.d.ancho+o.d.ancho+.08&&Math.abs(o.y-f.y)<1.15&&o.st!=='down'||f.x*f.cara>=LIMITE}
  volar(f){
    f.vy-=GRAV;f.y+=f.vy;f.x+=f.vx;
    if(f.y<=0&&f.vy<0){f.y=0;
      if(f.st==='launch'){this.emit('cae',{i:f.i,x:f.x});this.poner(f,'down',{inv:999,vx:0});if(!f.muerto){f.inv=60}}
      else if(f.st==='atk')this.poner(f,'land',{rec:f.mv.rcSuelo||6,vx:0});
      else this.poner(f,'land',{rec:4,vx:0});if(f.st==='land')this.emit('aterriza',{i:f.i})}
  }
  pasoAtaque(f,o){
    const g=f.mv,t=f.t;
    if(g.inv&&t>=g.inv[0]&&t<g.inv[1])f.inv=Math.max(f.inv,1);
    if(g.sup&&t===g.pausaEn){this.pausaSup=g.pausa;this.supDe=f.i;this.emit('super',{i:f.i})}
    if(g.mueve)for(const[a,b,v,vh]of g.mueve)if(t>=a&&t<b){if(!((g.id==='embestida'||g.id==='carga'||g.id==='embate')&&f.conecto))f.x+=f.cara*(f.heavy?vh:v)}
    if(g.estela&&t%3===0&&t<18)this.emit('estela',{i:f.i,x:f.x});
    if(g.proy&&t===g.proy.en){
      const q=g.proy,tipo=q.tipo||'onda',y=q.alta?q.yH:q.y||0,dx=tipo==='sello'?(f.heavy?q.H:q.L):{onda:g.suelo?1.5:.9,bala:.6,frasco:.45}[tipo]||.8;
      this.proy.push({tipo,de:f.i,x:tipo==='sello'?Math.max(-LIMITE,Math.min(LIMITE,f.x+f.cara*dx)):f.x+f.cara*dx,y,vx:tipo==='sello'?0:f.cara*(f.heavy?q.vH:q.vL),vy:q.vy||(q.alta?q.vyH:0),t:0,vida:q.vida,g,cara:f.cara,pot:f.pot,fuerza:f.pot?2:1,id:Math.random()});this.emit('proyectil',{i:f.i,tipo,y,x:f.x+f.cara*dx,pot:f.pot})}
    if(g.tp&&t===g.tp){ // Paso de Sombra: reaparece detrás del rival o lejos de él
      const x0=f.x,s=Math.sign(o.x-f.x)||f.cara;f.x=Math.max(-LIMITE,Math.min(LIMITE,f.heavy?f.x-s*2.4:o.x+s*.95));f.cara=o.x>=f.x?1:-1;this.emit('sombra',{i:f.i,x0,x1:f.x})}
    if(g.sup&&f.tipo==='astrid'&&g.golpesEn.includes(t))this.emit('disparo',{i:f.i})
    if(g.salta&&t===g.salta.t){const s=g.salta;f.vy=f.heavy?s.vyH:s.vy;f.vx=f.cara*(s.busca?limitaV(Math.abs(o.x-f.x)*GRAV/2/f.vy,s.busca):f.heavy&&s.vxH||s.vx);f.y=.01}
    // cancelar en el siguiente golpe si este tocó al rival
    if(f.tocado&&t<=g.st+g.ac+VENTANA&&g.rango<4&&!g.agarre&&(f.y<=0||g.id==='jL')){
      if(f.pego&&g.launch&&g.rango===2&&f.ent.y>0&&!(f.d.carga&&f.listo[1]<=16&&BOTONES.some(b=>f.buf[b]<=GUARDA))){this.poner(f,'prejump',{sigueA:true,vx:0,emp:0});return} // salta detrás del rival
      const n=this.elegir(f,g);if(n){this.atacar(f,n,o);return}}
    if(f.y>0){this.volar(f);return}
    if(g.id[0]==='j'){this.poner(f,'land',{rec:4});return}
    if(!g.salta&&t>=g.st+g.ac+g.rc)this.poner(f,f.ent.y<0&&f.bajo?'crouch':'idle');
  }
  activo(f){
    const g=f.mv;if(f.st!=='atk'||!g||g.sinCaja)return false;
    const t=f.t-1;if(t<g.st||t>=g.st+g.ac)return false;
    if(g.golpesEn)return f.golpes<g.golpesEn.length&&t>=g.golpesEn[f.golpes];
    return!f.conecto;
  }

  /* --- contacto --- */
  cuerpo(f){
    const w=f.d.ancho*.95;
    if(f.st==='launch')return[f.x-.6,f.x+.6,f.y+.2,f.y+1.3];
    const bajo=f.st==='crouch'||(f.bajo&&(f.st==='atk'||f.st==='hit'||f.st==='block'));
    return[f.x-w,f.x+w,f.y+(f.y>0?.3:0),f.y+(bajo?f.d.altoAg:f.d.alto)];
  }
  toca(f,b,o){const c=this.cuerpo(o),x0=f.x+f.cara*b[0],x1=f.x+f.cara*b[1],l=Math.min(x0,x1),r=Math.max(x0,x1),y=f.y||0;
    if(l<c[1]&&r>c[0]&&y+b[2]<c[3]&&y+b[3]>c[2])return[(Math.max(l,c[0])+Math.min(r,c[1]))/2,Math.max(.25,(Math.max(y+b[2],c[2])+Math.min(y+b[3],c[3]))/2)];
    return null}
  golpear(){
    const[a,b]=this.f,lista=[];
    for(const[f,o]of[[a,b],[b,a]]){
      if(!this.activo(f)||o.inv>0||o.st==='down'||o.st==='thrown'||o.st==='grab')continue;
      const g=f.mv;
      if(g.agarre){
        if(Math.abs(o.x-f.x)<=g.alc&&o.y<=0&&!['hit','block','launch','getup','frozen','prejump'].includes(o.st))lista.push([f,o,g,null]);
        continue}
      let box=g.box;if(f.rojo&&g.tr==='S')box=[box[0],box[1]+.25,box[2],box[3]];if(f.pot)box=[box[0]*1.3,box[1]*1.35,box[2],box[3]+.3];
      const p=this.toca(f,box,o);if(p&&!(o.st==='launch'&&o.aereo>=TOPE&&!g.sup))lista.push([f,o,g,p]);
    }
    for(const[f,o,g,p]of lista){
      if(g.agarre){if(lista.length>1&&lista.some(l=>!l[2].agarre))continue;if(f.st==='atk'&&o.st!=='grab')this.agarrar(f,o,g);continue}
      f.conecto=true;f.golpes++;this.impacto(f,o,g,p,false)}
  }
  moverProyectiles(){
    for(const p of[...this.proy]){p.x+=p.vx;p.y+=p.vy;p.vida--;p.t++;
      const o=this.f[1-p.de],f=this.f[p.de],P=p.g.proy;
      if(p.tipo==='nube'){if(p.t>8&&Math.abs(o.x-p.x)<P.radio+.15&&o.y<1.2&&!o.muerto&&o.inv<=0&&this.fase==='fight'){if(o.ven<=0)this.emit('veneno',{i:o.i});o.ven=Math.max(o.ven,90)}continue}
      if(p.tipo==='frasco'){p.vy-=P.g;if(p.y<=.12){p.vida=0;this.nube(p,p.x);continue}}
      if(p.tipo==='sello'){if(p.t===P.mecha)this.emit('brota',{i:p.de,x:p.x,pot:p.pot});if(p.dado||p.t<P.mecha||p.t>=P.mecha+P.brota)continue}
      if(o.inv>0||['down','thrown','grab'].includes(o.st))continue;
      const q=this.toca({x:p.x,cara:p.cara,y:p.y},p.pot?P.box.map((v,i)=>i===2&&p.tipo==='sello'?v:v*1.4):P.box,o);
      if(q&&!(o.st==='launch'&&o.aereo>=TOPE&&!p.g.sup)){if(p.tipo==='sello')p.dado=true;else p.vida=0;this.impacto(f,o,p.g,q,p);if(p.tipo==='frasco')this.nube(p,p.x)}
      if(Math.abs(p.x)>LIMITE+1.5||p.y>4)p.vida=0}
    // dos proyectiles que se cruzan se anulan; el reforzado sobrevive al primero
    const S=this.proy.filter(p=>p.tipo!=='nube'&&p.tipo!=='sello'&&p.vida>0),alto=p=>p.tipo==='onda'?.55:p.y;
    for(const a of S)for(const b of S)if(a.de<b.de&&a.vida>0&&b.vida>0&&Math.abs(a.x-b.x)<.5&&Math.abs(alto(a)-alto(b))<.75){for(const p of[a,b])if(--p.fuerza<=0)p.vida=0;this.emit('choque',{x:(a.x+b.x)/2,y:(alto(a)+alto(b))/2,tipos:[a.tipo,b.tipo]})}
    for(const p of this.proy)if(p.vida<=0)this.emit('finProyectil',{x:p.x,y:p.y,tipo:p.tipo,pot:p.pot,i:p.de});
    this.proy=this.proy.filter(p=>p.vida>0);
  }
  nube(p,x){const P=DATOS.astrid.golpes.frasco;for(const q of this.proy)if(q.tipo==='nube'&&q.de===p.de)q.vida=0;
    this.proy.push({tipo:'nube',de:p.de,x,y:0,vx:0,vy:0,t:0,vida:P.proy.nube,g:P,cara:1,fuerza:1,id:Math.random()});this.emit('nube',{x,i:p.de})}
  bloquea(o,f,g,proy){
    if(o.y>0||!(LIBRE.has(o.st)||o.st==='block'))return false;
    const atras=proy&&proy.vx?Math.sign(proy.vx):Math.sign(o.x-f.x)||-o.cara;
    if(o.ent.x!==atras)return false;
    const ag=o.ent.y<0;return g.lvl==='l'?ag:g.lvl==='h'?!ag:true;
  }
  impacto(f,o,g,[x,y],proy){
    const heavy=g.rango>=2,dir=proy&&proy.vx?Math.sign(proy.vx):Math.sign(o.x-f.x)||f.cara,pot=proy?proy.pot:f.pot;const suyo=!proy||f.st==='atk'&&f.mv===g;if(suyo)f.tocado=true;
    let dmg=g.dmg/(g.golpesEn?g.golpesEn.length:1);
    if(f.rojo)dmg*=1.2;if(f.furia)dmg*=1.12;if(f.dos&&!g.sup)dmg*=1.15;if(f.jefe)dmg*=JEFE.dmg;if(o.rojo)dmg*=1.15;
    if(pot)dmg*=1.35;
    if(this.fase!=='fight')return;
    // Escritura: cada especial que llega al rival escribe una letra
    if(f.tipo==='vaelen'&&g.esp&&!g.sup&&!pot&&f.runas<3){f.runas++;this.emit('runa',{i:f.i,n:f.runas})}
    if(this.bloquea(o,f,g,proy)){
      const ag=o.ent.y<0;
      // Bloqueo perfecto: cubrirse justo antes del golpe. Sin daño, se recupera antes y aparta al atacante
      if(o.st!=='block'&&o.aprieta<=7&&o.ent.perf!==false&&!g.golpesEn){
        this.poner(o,'block',{aturd:Math.max(5,g.bs-5),bajo:ag,emp:dir*g.kb*.5});o.cara=-dir;o.medidor=Math.min(100,o.medidor+8);if(!proy&&f.y<=0)f.emp=-dir*.05;
        this.stop=heavy?10:8;this.emit('bloqueo',{g,x,y,heavy,i:o.i,dir,perfecto:true});return}
      this.poner(o,'block',{aturd:g.bs,bajo:ag,emp:dir*g.kb*1.15});o.cara=-dir;
      if(g.esp)this.dano(o,Math.min(dmg*.14,o.hp-1));
      f.medidor=Math.min(100,f.medidor+(g.sup?0:dmg*.7));this.empujarAtacante(f,o,g,dir,proy);
      this.stop=heavy?9:6;this.emit('bloqueo',{g,x,y,heavy,i:o.i,dir});return}
    // a The Vow un golpe ligero no le corta un ataque que ya empezó (como jefe, ninguno)
    if(o.tipo==='voto'&&o.aguante>0&&g.rango===1&&o.st==='atk'&&!o.mv.agarre&&o.y<=0&&o.t<o.mv.st+o.mv.ac){o.aguante--;this.dano(o,Math.min(dmg*.7,o.hp-1));f.medidor=Math.min(100,f.medidor+dmg);this.stop=5;this.emit('armadura',{x,y,i:o.i,leve:true});return}
    const arm=o.mv&&(o.mv.arm||o.mv.armJ);
    if(o.armadura>0&&o.st==='atk'&&arm&&o.t>=arm[0]&&o.t<=arm[1]&&!g.sup){
      o.armadura--;this.dano(o,Math.min(dmg*.6,o.hp-1));this.stop=9;this.emit('armadura',{x,y,i:o.i});return}
    const contra=o.st==='atk'&&!o.conecto,castigo=contra&&o.t>=o.mv.st+o.mv.ac;
    o.combo++;if(suyo)f.pego=true;const esc=Math.max(.3,Math.pow(.88,o.combo-1));dmg*=esc*(contra?1.15:1);
    this.dano(o,dmg);o.comboD+=dmg;
    f.medidor=Math.min(100,f.medidor+(g.sup?0:dmg*1.5));o.medidor=Math.min(100,o.medidor+dmg*.8);o.hambre=0;
    // Brasa y Hambre
    if(f.tipo==='kaelor'&&g.esp&&!g.sup&&!f.rojo&&++f.calor>=3){f.rojo=600;this.emit('alRojo',{i:f.i})}
    // Colmillos Gemelos: tres golpes fuertes y saca la segunda espada
    if(f.tipo==='lobo'&&heavy&&!g.sup&&!f.dos&&(!g.golpesEn||f.golpes===1)&&++f.marcas>=3){f.dos=600;f.marcas=0;this.emit('desenvaina',{i:f.i})}
    if(f.tipo==='vornak'&&g.garra&&++f.hambre>=2)this.curar(f,Math.min(5,1.2*f.hambre));
    const enAire=o.y>0||o.st==='launch',ultimo=!g.golpesEn||f.golpes>=g.golpesEn.length,ag=o.st==='crouch'||o.bajo&&o.st!=='air';
    if(g.ven&&ultimo){if(o.ven<=0)this.emit('veneno',{i:o.i});o.ven=Math.max(o.ven,g.ven);if(g.sup)this.nube({de:f.i},o.x)}
    if(o.hp<=0){o.muerto=true;this.poner(o,'launch',{vy:Math.max(.085,(g.launch||0)),vx:dir*.045,y:Math.max(o.y,.01),emp:0});o.cara=-dir}
    else if(g.congela&&!enAire){this.poner(o,'frozen',{cong:g.congela,emp:dir*g.kb});this.emit('congela',{i:o.i})}
    else if(enAire||g.launch||((g.cae||pot)&&ultimo)){
      const pico=enAire&&g.id==='jH',junto=enAire&&g.id==='jL';o.aereo+=pico?TOPE:enAire||g.launch?g.esp&&!g.sup?2:1:TOPE;
      if(junto){f.vy=Math.max(f.vy,.052);f.vx=dir*.02} // en el aire los dos suben juntos; el golpe fuerte lo estrella
      this.poner(o,'launch',{vy:pico?.02:junto?.058:g.launch||(enAire?.07:.06),vx:dir*(pico?.055:g.launch||junto?.018:.04),y:Math.max(o.y,.01),emp:0,bajo:false});o.cara=-dir}
    else{this.poner(o,'hit',{aturd:Math.max(7,g.hs+(contra?4:0)-Math.max(0,o.combo-6)*2),bajo:ag,emp:dir*g.kb,alto:y>1});o.cara=-dir;this.empujarAtacante(f,o,g,dir,proy)}
    if(g.rebota&&!o.muerto){f.vy=.075;f.vx=-f.cara*.03}
    this.stop=o.muerto?9:g.golpesEn?6:(g.esp?14:heavy?12:7)+(contra?4:0);
    this.emit('golpe',{g,x,y,heavy,esp:!!g.esp,el:f.rojo&&g.el==='corte'?'fuego':g.el,i:o.i,de:f.i,dir,dmg,combo:o.combo,contra,castigo,ko:o.muerto,pot,tipo:proy&&proy.tipo});
  }
  empujarAtacante(f,o,g,dir,proy){if(!proy&&f.y<=0&&Math.abs(o.x)>LIMITE-.25)f.emp=-dir*g.kb*1.1}
  dano(f,n){f.hp=Math.max(this.inmortal?1:0,f.hp-n);f.gris=Math.min(f.d.vida-f.hp,f.gris+n*.45)}
  curar(f,n){n=Math.min(n,f.gris);if(n>.1){f.hp+=n;f.gris-=n;this.emit('cura',{i:f.i,n})}}
  agarrar(f,o,g){
    if(!g.cmd&&(o.buf.TH<=9||o.st==='atk'&&o.mv.id==='TH')){const d=Math.sign(o.x-f.x)||1;
      this.poner(f,'block',{aturd:16,emp:-d*.12,bajo:false});this.poner(o,'block',{aturd:16,emp:d*.12,bajo:false});this.stop=8;
      this.emit('zafa',{x:(f.x+o.x)/2,y:1.3});return}
    f.st='grab';f.t=0;f.conecto=true;this.poner(o,'thrown',{vx:0,vy:0,emp:0,bajo:false});o.cara=-f.cara;this.emit('agarra',{i:f.i,g});
  }
  pasoAgarre(f,o){
    const g=f.mv,t=f.t;
    if(t<g.gr&&o.st==='thrown'){const k=Math.min(1,t/6);
      let tx=f.x+f.cara*(g.sep-(g.alza?.42*(t<47?Math.min(1,Math.max(0,(t-16)/26)):Math.max(0,1-(t-47)/6)):0));if(Math.abs(tx)>LIMITE){tx=Math.sign(tx)*LIMITE;f.x=tx-f.cara*g.sep}
      o.x+=(tx-o.x)*k;o.y=g.alza?t<48?Math.sin(Math.min(1,Math.max(0,t-8)/34)*1.57)*1.25:Math.max(.05,1.25-((t-47)/7)**2*1.2):g.cmd?Math.max(0,Math.sin(Math.min(1,t/42)*1.57)*.5):Math.min(.15,t*.01);
      if(g.cmd&&!g.alza&&t%13===12&&t<40){this.stop=3;this.emit('aprieta',{x:o.x,y:1.4+o.y})}}
    if(t===g.gr&&o.st==='thrown'){
      const dmg=g.dmg*(f.jefe?JEFE.dmg:1)*(f.rojo?1.2:1)*(o.rojo?1.15:1);o.combo=1;o.comboD=dmg;this.dano(o,dmg);o.muerto=o.hp<=0;o.hambre=0;
      if(g.cura)this.curar(f,g.cura*2);f.medidor=Math.min(100,f.medidor+dmg);o.medidor=Math.min(100,o.medidor+dmg*.6);
      if(g.ven)o.ven=Math.max(o.ven,g.ven);
      this.poner(o,'launch',{vy:g.cmd?.03:.07,vx:f.cara*(g.cmd?.03:.06),y:Math.max(.05,o.y)});o.aereo=TOPE;
      this.stop=14;this.emit('golpe',{g,x:o.x,y:g.cmd?.7:1.2,heavy:true,esp:!!g.cmd,el:g.el||(f.tipo==='vornak'?'garra':'corte'),i:o.i,de:f.i,dir:f.cara,dmg,combo:1,ko:o.muerto})}
    if(t>=g.gt)this.poner(f,'idle');
  }
  derribar(f,o,vy,vx){this.poner(f,'launch',{vy,vx:-f.cara*vx,y:Math.max(.02,f.y)});f.aereo=TOPE}

  separar(a,b){
    if([a,b].some(f=>['thrown','grab','down'].includes(f.st)))return;
    const min=a.d.ancho+b.d.ancho,dx=b.x-a.x,alt=Math.abs(a.y-b.y);
    if(Math.abs(dx)<min&&alt<1.15){const s=dx===0?(a.i===0?a.cara:1):Math.sign(dx),q=(min-Math.abs(dx))/2;
      a.x-=s*q;b.x+=s*q;
      for(const[p,o]of[[a,b],[b,a]])if(Math.abs(p.x)>LIMITE){const ex=p.x-Math.sign(p.x)*LIMITE;p.x-=ex;o.x-=ex}}
    const sep=b.x-a.x;if(Math.abs(sep)>MAX_SEP){const ex=(Math.abs(sep)-MAX_SEP)/2*Math.sign(sep);a.x+=ex;b.x-=ex}
  }
}
