// Rival controlado por la computadora. Juega con las mismas reglas que una persona: solo devuelve direcciones y botones,
// hace los especiales con su movimiento completo y ve lo que haces con retraso.

// reac = cuadros que tarda en ver algo (60 = 1 segundo). El resto son probabilidades de 0 a 1.
// bloqueo: cubrirse al ver un golpe. acierto: elegir bien entre cubrir alto o bajo. combo: seguir un golpe que conectó.
// anti: castigar saltos. castigo: castigar golpes fallados. zafa: evitar agarres. perf: bloquear justo a tiempo. sup: gastar la barra. espera = pausa entre acciones.
const NIVELES={
  facil:{nombre:'Easy',nota:'Attacks rarely and makes mistakes often.',reac:32,bloqueo:.18,acierto:.45,combo:.06,anti:.05,castigo:.06,zafa:.05,perf:0,sup:.1,espera:[115,230]},
  normal:{nombre:'Normal',nota:'Blocks, punishes and lands combos.',reac:26,bloqueo:.36,acierto:.58,combo:.2,anti:.18,castigo:.17,zafa:.18,perf:.12,sup:.25,espera:[78,165]},
  dificil:{nombre:'Hard',nota:'Reacts fast and punishes every mistake.',reac:13,bloqueo:.9,acierto:.92,combo:.93,anti:.85,castigo:.92,zafa:.55,perf:.4,sup:.9,espera:[2,16]},
};
// A quien está aprendiendo le cuestan más los que pegan de lejos o varias veces: fuera de Hard, esos descansan más entre golpes.
const RESPIRO={lobo:1.45,voto:1.25,lynk:1.2,isolde:1.1,paula:1.25,vornak:1.1};
// Qué intenta cada uno según la distancia: [golpe o movimiento, desde, hasta, peso]. H al final = versión fuerte.
const ESTILO={
  kaelor:[['ola',2.2,9,2.6],['olaH',2.6,9,1.6],['paso',2,3,1],['pasoH',2.6,3.5,.9],['HP',1.2,2.25,3],['cHK',1.1,2.05,2],['HK',.9,1.5,1.2],['LP',0,1.3,1.6],['cLP',0,1.3,1.4],['cLK',0,1.3,2],['LK',0,1.3,1],['TH',0,.95,1.4],
    ['avanza',1.5,9,2.6],['corre',2.6,9,.8],['atras',0,2.6,1.3],['escapa',0,1.5,.5],['brinca',1.8,3.6,1.1],['cubre',0,2.6,1.6],['quieto',1.9,9,.8]],
  vornak:[['zarpa',1.9,2.9,1.3],['zarpaH',2.6,3.7,1.1],['embestida',1.7,3.1,1.3],['embestidaH',2.6,4.1,1.4],['HP',1,1.95,2.4],['cHK',1,1.9,1.8],['HK',1,1.8,1.2],['LP',0,1.65,3],['cLP',0,1.6,1.6],['cLK',0,1.4,1.5],['TH',0,1.05,1.2],['abrazo',0,1.3,2],
    ['avanza',1.2,9,4],['corre',2.2,9,1.6],['atras',0,2.2,.6],['escapa',0,1.4,.3],['brinca',1.9,3.5,1.5],['cubre',0,2.4,1.3],['quieto',2.4,9,.5]],
  vaelen:[['glifo',2.3,9,2.6],['glifoH',2.8,9,1.5],['sello',1,2.1,1.5],['selloH',2.4,3.6,2],['HP',1.2,2.25,3],['cHK',1.1,2.1,2],['HK',1,1.75,1.2],['LP',0,1.4,1.7],['cLP',0,1.4,1.3],['cLK',0,1.45,1.9],['LK',0,1.45,1],['TH',0,1,1.3],
    ['avanza',2.1,9,2.6],['corre',3,9,.6],['atras',0,2.8,1.6],['escapa',0,1.6,.9],['brinca',1.8,3.6,.8],['cubre',0,2.6,1.6],['quieto',2,9,.8]],
  astrid:[['bala',1.9,9,2],['balaH',2.6,4,.4],['frasco',1.5,2.4,1.3],['frascoH',2.6,3.8,1.8],['sombra',1.6,4.5,.7],['sombraH',0,1.4,.4],['HP',.9,1.8,2.8],['cHK',.9,1.75,2.2],['HK',.8,1.4,1.3],['LP',0,1.2,2.2],['cLP',0,1.2,1.5],['cLK',0,1.25,2.2],['LK',0,1.25,1],['TH',0,.95,1.8],
    ['avanza',1.4,9,2.8],['corre',2.2,9,1.4],['atras',0,2.6,1.2],['escapa',0,1.5,.8],['brinca',1.8,3.8,1.4],['cubre',0,2.4,1.3],['quieto',2.2,9,.6]],
  voto:[['puno',1.8,9,1.5],['punoH',2.6,9,1.7],['carga',1.7,3,1.3],['cargaH',2.4,3.9,1.4],['HP',1,2.4,2.8],['cHK',1.1,2.3,1.9],['HK',1,2,1.5],['LP',0,1.8,2],['cLK',0,1.7,1.3],['cLP',0,1.7,1],['TH',0,1.1,1.1],['condena',0,1.4,1.7],
    ['avanza',1.3,9,4.2],['corre',2.8,9,1],['atras',0,1.8,.35],['brinca',2.2,3.8,.8],['cubre',0,2.4,.8],['quieto',2,9,.8]],
  lobo:[['embate',1.9,3,1.8],['embateH',2.4,3.8,1.6],['remolino',1.4,2.4,1.3],['remolinoH',1.8,2.9,1],['salto',1.5,3.2,1.1],['HP',1.2,2.35,3],['cHK',1.1,2.1,2],['HK',.9,1.7,1.4],['LP',0,1.35,1.8],['cLP',0,1.35,1.3],['cLK',0,1.4,2],['LK',0,1.4,1],['TH',0,1,1.3],
    ['avanza',1.5,9,3.2],['corre',2.4,9,1.6],['atras',0,2.5,1],['escapa',0,1.5,.5],['brinca',1.8,3.7,1.3],['cubre',0,2.5,1.4],['quieto',2.2,9,.6]],
  lynk:[['disco',2,9,1.6],['discoH',2.8,9,1],['envite',1.6,2.7,1.5],['enviteH',2,3.3,1.3],['caida',1.8,3.2,.9],['arco',3,9,1],['arcoH',3.6,9,.8],['HP',1.1,2.2,3],['cHK',1,2,2],['HK',.9,1.6,1.3],['LP',0,1.35,2],['cLP',0,1.3,1.3],['cLK',0,1.35,2],['LK',0,1.35,1],['TH',0,1,1.4],
    ['avanza',1.5,9,3],['corre',2.4,9,1.2],['atras',0,2.5,1],['escapa',0,1.5,.4],['brinca',1.8,3.7,1.2],['cubre',0,2.6,2.2],['quieto',2.2,9,.7]],
  isolde:[['tiro',2,3.1,2],['tiroH',2.8,4.3,1.8],['ronda',1.2,2,1.1],['rondaH',1.4,2.3,.9],['doblar',3,9,1.4],['doblarH',3.4,9,1],['cielo',1.4,2.1,.8],['cieloH',2.9,3.6,.9],['HP',1.1,2.1,2.4],['cHK',1.2,2.4,1.9],['HK',1.2,2.4,1.5],['LP',0,1.7,2],['cLP',0,1.7,1.2],['cLK',0,1.6,1.9],['LK',0,1.8,1.2],['TH',0,1,1.3],
    ['avanza',2.2,9,2.4],['corre',3.4,9,.8],['atras',0,2.5,1.6],['escapa',0,1.6,.8],['brinca',1.8,3.7,.8],['cubre',0,2.6,1.8],['quieto',2.2,9,1]],
  maia:[['rayo',2.2,9,1.4],['rayoH',3,9,1.1],['iai',1.5,2.8,1.5],['iaiH',2.2,3.8,1.5],['petalos',1,2.1,1.2],['petalosH',1.4,2.6,1],['shunpo',1.6,4,.7],['shunpoH',0,1.4,.3],['HP',1,2,2.4],['cHK',1,2,1.9],['HK',.9,1.6,1.4],['LP',0,1.3,2],['cLP',0,1.2,1.3],['cLK',0,1.15,2],['LK',0,1.15,1.1],['TH',0,1,1.4],
    ['avanza',1.3,9,2.7],['corre',2.2,9,1.4],['atras',0,2.4,1.2],['escapa',0,1.5,.9],['brinca',1.7,3.7,1.4],['cubre',0,2.4,1.3],['quieto',2.2,9,.5]],
  emma:[['destello',2.4,9,1.7],['destelloH',3,9,1.3],['flor',.8,1.8,1],['florH',2.2,3.3,1.5],['picada',1.6,2.6,1],['picadaH',2.4,3.8,1],['velo',0,1.3,1.1],['HP',1.1,2.1,2.4],['cHK',1.1,2,1.9],['HK',1,1.9,1.5],['LP',0,1.3,2],['cLP',0,1.25,1.3],['cLK',0,1.15,2],['LK',0,1.15,1.1],['TH',0,1,1.4],
    ['avanza',1.6,9,2.6],['corre',2.4,9,1.1],['atras',0,2.6,1.4],['escapa',0,1.6,.8],['brinca',1.8,3.7,1.2],['cubre',0,2.5,1.4],['quieto',2.2,9,.6]],
  paula:[['lucero',2.2,9,1.5],['luceroH',3,9,1.1],['vals',1.2,2.3,1.6],['valsH',1.8,3,1.4],['dedos',1,2,1],['dedosH',1.6,2.6,.9],['gjete',1.8,3,1],['gjeteH',2.4,3.8,.9],['HP',1,1.9,2.6],['cHK',1,1.9,2],['HK',.9,1.9,1.5],['LP',0,1.2,1.9],['cLP',0,1.2,1.3],['cLK',0,1.15,2],['LK',0,1.15,1.1],['TH',0,.9,1.4],
    ['avanza',1.3,9,2.8],['corre',2.2,9,1.2],['atras',0,2.4,1],['escapa',0,1.5,.8],['brinca',1.7,3.7,1.5],['cubre',0,2.4,1.3],['quieto',2.2,9,.5]],
};
const MOVS={arco:['2 2 1 1',4,'P'],ola:['2 2 3 3',6,'P'],colmillo:['6 6 2 2',3,'P'],paso:['2 2 1 1',4,'K'],zarpa:['2 2 3 3',6,'P'],embestida:['2 2 1 1',4,'K'],abrazo:['4 4 1 2 2 3',6,'P'],super:['2 2 3 3 6 6 2 2 3 3',6,'HP'],glifo:['2 2 3 3',6,'P'],tinta:['6 6 2 2',3,'P'],sello:['2 2 1 1',4,'P'],bala:['2 2 3 3',6,'P'],frasco:['2 2 1 1',4,'P'],sombra:['2 2 1 1',4,'K'],puno:['2 2 3 3',6,'P'],carga:['2 2 1 1',4,'K'],condena:['4 4 1 2 2 3',6,'P'],embate:['4 4 4',6,'P',1],luna:['2 2 2',8,'P',1],remolino:['4 4 4',6,'K',1],salto:['2 2 2',8,'K',1],disco:['2 2 3 3',6,'P'],alza:['6 6 2 2',3,'P'],envite:['2 2 3 3',6,'K'],caida:['2 2 1 1',4,'K'],tiro:['2 2 3 3',6,'P'],ronda:['2 2 1 1',4,'P'],campanada:['6 6 2 2',3,'P'],doblar:['2 2 3 3',6,'K'],cielo:['2 2 1 1',4,'K'],vals:['2 2 3 3',6,'P'],rosa:['6 6 2 2',3,'P'],dedos:['2 2 1 1',4,'P'],lucero:['2 2 3 3',6,'K'],gjete:['2 2 1 1',4,'K'],iai:['4 4 4',6,'P',1],grulla:['2 2 2',8,'K',1],rayo:['2 2 3 3',6,'P'],petalos:['2 2 1 1',4,'P'],shunpo:['2 2 1 1',4,'K'],destello:['2 2 3 3',6,'P'],alba:['6 6 2 2',3,'P'],flor:['2 2 1 1',4,'P'],picada:['2 2 3 3',6,'K'],velo:['2 2 1 1',4,'K']};
// Con qué se levanta, con qué baja a quien salta (y en cuántos cuadros sale) y hasta dónde se acerca
const DESPIERTA={kaelor:'colmillo',vaelen:'tinta',lobo:'luna',lynk:'alza',isolde:'campanada',paula:'rosa',maia:'grulla',emma:'alba'},ANTIAEREO={kaelor:[['colmillo',10],['cHP',9]],vornak:[['cHP',10]],vaelen:[['tinta',11],['cHP',10]],astrid:[['cHP',9]],voto:[['cHP',12]],lobo:[['luna',10],['cHP',9]],lynk:[['alza',10],['cHP',9]],isolde:[['campanada',10],['cHP',11]],paula:[['rosa',10],['cHP',10]],maia:[['grulla',9],['cHP',8]],emma:[['alba',10],['cHP',9]]},CERCA={kaelor:1.7,vornak:1,vaelen:2.1,astrid:1.5,voto:1.2,lobo:1.6,lynk:1.5,isolde:2.2,paula:1.4,maia:1.5,emma:1.9};
const PASEOS=new Set(['avanza','corre','atras','escapa','brinca','cubre','quieto']),CAIDO=new Set(['launch','down','getup']);
const suerte=p=>Math.random()<p,entre=(a,b)=>a+Math.random()*(b-a);
const sortea=l=>{let r=Math.random()*l.reduce((s,q)=>s+q[1],0);for(const q of l)if((r-=q[1])<=0)return q[0];return''};

class Rival{
  constructor(i,nivel){this.i=i;this.nivel=nivel;this.nuevo()}
  get n(){return NIVELES[this.nivel]}
  nuevo(){this.k=0;this.cola=[];this.vis=[];this.va=null;this.libreEn=entre(10,40);this.guarda={k:0,alto:false};this.nA=0;this.nS=0;this.mio=0;this.ya={};this.pf=null;this.castiga=this.anti=this.aire=this.sube=false;this.plan='';this.paseo=0}
  // true solo la primera vez que se pregunta por ese suceso
  una(q,n){if(this.ya[q]===n)return false;this.ya[q]=n;return true}

  leer(S){
    const f=S.f[this.i],o=S.f[1-this.i];
    if(S.fase!=='fight'){if(this.k)this.nuevo();return{x:0,y:0}}
    this.k++;this.mirar(f,o);
    const c=this.pensar(S,f,o);let x=c.x||0,y=c.y||0;
    if(c.num){x=((c.num-1)%3-1)*f.cara;y=Math.floor((c.num-1)/3)-1}
    else if(x&&!y&&f.tap[0]===x&&f.tap[1]<TOQUE&&f.hist[0]&&f.hist[0][0]!==x){if(x===f.cara)x=0;else y=-1} // repetir una dirección muy pronto daría un impulso sin querer
    if(this.una('perf',this.nA))this.perf=suerte(this.n.perf);
    const e={x,y,perf:this.perf};if(c.b)e[c.b]=true;if(c.pide){e.pide=c.pide;e.fuerte=c.H;e.ex=c.ex}if(c.foco)e.foco=true;return e;
  }
  mirar(f,o){
    const p=this.vis[0],q=this.pf;
    if(o.st==='atk'&&(!p||p.st!=='atk'||p.mv!==o.mv||o.t<p.t))this.nA++;
    if(o.st==='prejump'&&(!p||p.st!=='prejump'))this.nS++;
    if(f.st==='atk'&&(!q||q.mv!==f.mv||f.t<q.t))this.mio++;
    this.pf={mv:f.mv,t:f.t};this.vis.unshift({st:o.st,t:o.t,mv:o.mv,nA:this.nA,nS:this.nS});if(this.vis.length>40)this.vis.pop();
  }
  // Distancia entre los dos a la que el golpe todavía llega
  alcance(g,o){return g.agarre?g.alc:g.proy?9:g.lanza?g.lanza.L+.5:g.lluvia?g.lluvia.H+.6:!g.box?0:g.box[1]+o.d.ancho*.95+(g.mueve?(g.mueve[0][1]-g.mueve[0][0])*g.mueve[0][2]:0)+(g.salta?(g.salta.vx||.1)*14:0)}

  /* --- hacer un golpe --- */
  lanza(f,id,ex=this.n.sup*(f.medidor>=PRECIO_FOCO?.28:.12)){
    const H=/H$/.test(id)&&!f.d.golpes[id],m=MOVS[H?id.slice(0,-1):id];this.va=null;this.guarda.k=0;
    if(id==='ultra')this.cola=[...MOVS.super[0].split(' ').map(n=>({num:+n})),{num:6,pide:id},{num:5}];
    else if(id==='foco'){const t=suerte(.45)?12:suerte(.6)?FOCO2+4:FOCO3+2;this.cola=[...Array(t).fill({num:5,foco:true}),{num:5}]}
    else if(m&&id!=='super'&&f.medidor>=PRECIO_EX&&suerte(ex))this.cola=[...m[0].split(' ').map(n=>({num:+n})),{num:5,pide:H?id.slice(0,-1):id,H,ex:true},{num:5}]; // versión EX
    else if(m&&(m[3]||f.tipo==='lobo')){this.cola=[...(m[3]?m[0]:'4 4 4').split(' ').map(n=>({num:+n})),{num:5,pide:H?id.slice(0,-1):id,H},{num:5}]}
    else if(m){const b=m[2]==='HP'?'HP':(H?'H':'L')+m[2];this.cola=[...m[0].split(' ').map(n=>({num:+n})),{num:m[1],b},{num:m[1]}]}
    else if(id[0]==='c')this.cola=[{num:2,b:id.slice(1)},...Array(f.st==='atk'?13:3).fill({num:2})];
    else this.cola=[{num:5,b:id}];
    this.libreEn=this.k+this.cola.length+entre(...this.n.espera)*(f.furia&&f.jefe?.55:1)*(this.n.acierto<.9&&RESPIRO[f.tipo]||1);
    return this.cola.shift();
  }
  puede(S,f,id){
    if(id==='super')return f.medidor>=100;if(id==='ultra')return f.rev>=VENG;if(id==='foco')return true;
    const g=f.d.golpes[id]||f.d.golpes[id.slice(0,-1)];if(g.bala&&f.balas<=0)return false;
    if(/^(zarpa|puno)/.test(id)&&f.hist.slice(0,16).some(h=>h[0]===-f.cara&&!h[1]))return false; // venir de atrás sacaría el agarre
    if(g.proy)return!S.proy.some(p=>p.de===f.i&&p.g.proy.tipo===g.proy.tipo);
    return true;
  }
  // El golpe que más duele de los que llegan a tiempo
  castigar(S,f,o,d,quedan){
    const G=f.d.golpes,id=['ultra','super','HP','HK','cHK','cHP','LP','cLK','cLP'].find(id=>this.puede(S,f,id)&&(id!=='super'&&id!=='ultra'||suerte(this.n.sup*(id==='ultra'?.6:.3)))&&G[id].st+(id==='super'||id==='ultra'?12:1)<=quedan&&this.alcance(G[id],o)-.12>d);
    return id?this.lanza(f,id):null;
  }

  /* --- decidir --- */
  pensar(S,f,o){
    const n=this.n,k=this.k,d=Math.abs(o.x-f.x),lejos=Math.sign(f.x-o.x)||-f.cara,v=this.vis[Math.min(n.reac,this.vis.length-1)],G=f.d.golpes;let r;
    const cubre=()=>({x:lejos,y:this.guarda.alto?0:-1}),sigue=()=>this.guarda.k>k?cubre():{};
    if(['hit','launch','down','thrown','frozen','getup','derrumbe'].includes(f.st)){
      if(f.st==='down')return this.una('rapida',this.nA+'/'+f.hp)&&!f.muerto&&suerte(n.combo*.55)?(this.cola=[{num:2},{num:2}],{num:5}):this.cola.shift()||{}; // levantarse rápido
      this.va=null;if(f.st!=='getup')this.cola=[];
      if(f.st==='getup'&&f.t>=13&&this.una('levanta',this.nA+'/'+f.hp)&&DESPIERTA[f.tipo]&&d<1.5&&suerte(n.combo*.22))return this.lanza(f,DESPIERTA[f.tipo]);
      if(this.cola.length)return this.cola.shift();
      if(this.una('dolor',f.st+f.hp)&&suerte(n.bloqueo+.1))this.guarda={k:k+(f.st==='hit'?f.aturd:26)+entre(16,34),alto:false};
      return sigue();
    }
    if(f.st==='foco'&&!f.cancela&&this.cola.length>3&&(o.st==='block'||o.y>0||d>3)&&this.una('suelta',this.mio)&&suerte(n.combo*.6)){this.cola=[{num:4},{num:5},{num:4},{num:4}];return{num:5,foco:true}} // ya no va a tocar: sale hacia atrás
    if(this.cola.length)return this.cola.shift();
    if(f.st==='air'||f.st==='atk'&&f.y>0&&f.mv.id==='jL')return this.enSalto(f,d,o);
    if(f.st==='atk')return this.encadena(S,f,o,d);
    const libre=LIBRE.has(f.st)||f.st==='run';if(!libre&&f.st!=='block')return sigue();

    const visto=v.nA===this.nA,g=o.mv;
    // agarres: los adivina
    if(o.st==='atk'&&g.id==='TH'&&d<1.4&&this.una('zafa',this.nA)&&suerte(n.zafa)){this.cola=[{num:5,b:'TH'}];return{num:5}}
    // proyectiles
    const z=S.proy.find(p=>p.de===o.i&&(p.tipo==='nube'||p.tipo==='sello'&&!p.dado)&&Math.abs(f.x-p.x)<1.15);
    if(z&&z.t>=n.reac*.8&&libre&&f.y<=0){ // sello o nube bajo los pies: salir, o cubrirse si ya va a brotar
      if(this.una('suelo',z.id))this.sale=suerte(n.bloqueo+.15);
      if(this.sale){const falta=z.g.proy.mecha-z.t;if(z.tipo==='sello'&&falta<13){if(falta>-8)this.guarda={k:k+10,alto:false}}
        else{const pared=Math.abs(f.x)>LIMITE-.9,lado=pared?-Math.sign(f.x):Math.sign(f.x-z.x)||lejos;if(d>.9||lado===lejos)return{x:lado}}}}
    const p=S.proy.find(p=>p.de===o.i&&(f.x-p.x)*p.vx>0);
    if(p&&p.g.proy.vida-p.vida>=n.reac*.7){const falta=(Math.abs(f.x-p.x)-.6)/Math.abs(p.vx);
      if(this.una('proy',p.id))this.plan=suerte(n.bloqueo+.08)?suerte(f.tipo==='vornak'?.65:.35)?'brinca':'cubre':'';
      if(this.plan==='brinca'&&falta<17){this.plan='cubre';if(falta>9&&libre)return this.salta(9)}
      if(this.plan==='cubre'&&falta<16)this.guarda={k:k+12,alto:false};
      if(this.plan&&falta<40)return sigue()}
    // saltos del rival
    if(o.y>0&&o.st!=='launch'&&v.nS===this.nS&&d<3.2){
      if(this.una('salto',this.nS)){this.anti=suerte(n.anti);if(!this.anti&&suerte(n.bloqueo))this.guarda={k:k+44,alto:suerte(n.acierto)}}
      if(this.anti&&libre)for(const[id,t]of ANTIAEREO[f.tipo]){
        const y=o.y+o.vy*t-GRAV*t*t/2,x=Math.abs(o.x+o.vx*t-f.x);
        if(o.vy<.03&&y>.15&&y<1.5&&x<this.alcance(G[id],o)-.1){this.anti=false;return this.lanza(f,id)}
        if(o.vy<0&&y<.15){this.anti=false;this.guarda={k:k+16,alto:true}}}
    }
    // golpes que ya alcanzó a ver
    if(o.st==='atk'&&visto&&this.una('golpe',this.nA)){
      const llega=d<this.alcance(g,o)+.45&&!g.proy;
      if(llega&&g.cmd&&libre&&o.t<g.st&&suerte(n.bloqueo*.6))return this.salta(7);
      if(llega&&suerte(n.bloqueo))this.guarda={k:k+Math.max(8,g.st+g.ac-o.t+6),alto:(g.lvl==='h')===suerte(n.acierto)};
      this.castiga=suerte(n.castigo);
    }
    if(f.st==='block'){this.guarda.k=Math.max(this.guarda.k,k+5);if(this.una('bloq',this.nA))this.castiga=suerte(n.castigo);return cubre()}
    // seguir pegando mientras el rival está aturdido
    if(o.st==='hit'&&this.una('enlace',o.combo+'/'+o.hp)&&suerte(n.combo)&&(r=this.castigar(S,f,o,d,o.aturd-o.t)))return r;
    // castigar lo que falló o quedó bloqueado
    if(this.castiga){
      const quedan=o.st==='land'?o.rec-o.t:o.st==='atk'&&visto&&o.y<=0&&!g.salta&&o.t>=g.st+g.ac?g.st+g.ac+g.rc-o.t:0;
      if(quedan>4){if(r=this.castigar(S,f,o,d,quedan)){this.castiga=false;return r}if(quedan>12&&d<3)return{x:-lejos}}
    }
    if(o.st==='frozen'&&v.st==='frozen')return d>1.5&&o.cong-o.t>16?{x:-lejos}:this.lanza(f,d<1.9?'HP':'cHK');
    if(o.st==='derrumbe'&&!o.muerto){ // se está cayendo: el mejor momento para pegar
      const id=['ultra','super','HP','cHK','LP'].find(id=>this.puede(S,f,id)&&d<this.alcance(G[id],o)-.12&&(id!=='ultra'&&id!=='super'||o.t<26&&suerte(n.sup)));
      return o.t<46&&id&&suerte(.4+n.combo*.6)?this.lanza(f,id):d>1?{x:-lejos}:{}}
    if(o.st==='foco'&&v.st==='foco'&&libre&&this.una('foco',this.nS+'/'+o.hp+'/'+this.mio)){ // cargando un Focus: agarre, rompe defensa o fuera de su alcance
      if(d<1&&suerte(.3+n.castigo*.5))return this.lanza(f,'TH');
      const rompe=ROMPE[f.tipo][0];if(suerte(n.castigo*.6)&&d<this.alcance(G[rompe],o))return this.lanza(f,rompe);
      if(suerte(n.bloqueo)&&o.t<FOCO3-20){this.cola=[5,5,4,4].map(num=>({num}));return{num:4}}
    }
    if(this.guarda.k>k)return cubre();

    // el rival está en el suelo: acercarse y recibirlo
    if(CAIDO.has(v.st)&&CAIDO.has(o.st)){
      if(o.st==='getup'&&d<2&&this.una('recibe',o.hp+'/'+this.mio)){
        const id=suerte(.3)?'TH':suerte(.5)?'cLK':suerte(.5)?'HP':'cHK';
        if(suerte(.25+n.combo*.4)&&d<this.alcance(G[id],o)){ // calcula el golpe para el momento en que se levanta
          const t=Math.max(0,Math.round((id==='TH'?21:26)-o.t-G[id].st)),c=this.lanza(f,id);this.cola.unshift(...Array(t).fill({num:1}),c);return{num:1}}
        this.guarda={k:k+34,alto:false};return cubre()}
      return d>1.35?{x:-lejos}:{};
    }
    if(this.va){const w=this.va;if(k<w.k&&!(w.x>0&&d<w.min))return{x:w.x*-lejos};this.va=null}
    if(k<this.libreEn){ // entre acciones se mueve o se cubre, no se queda tieso
      if(this.una('pasea',Math.floor(k/22))){this.paseo=suerte(.5)?suerte(d>2?.68:.35)?1:-1:0;if(d<2&&suerte(n.bloqueo*.5))this.paseo=2}
      return this.paseo===2?{x:lejos,y:-1}:{x:d<1.1&&this.paseo>0?0:this.paseo*-lejos}}
    return this.neutral(S,f,o,d,v,lejos);
  }
  neutral(S,f,o,d,v,lejos){
    const n=this.n,k=this.k,cubierto=v.st==='block'||v.st==='crouch',pared=Math.abs(f.x)>LIMITE-1&&f.x*lejos>0;
    const l=ESTILO[f.tipo].filter(([id,a,b])=>d>=a&&d<=b&&(PASEOS.has(id)||this.puede(S,f,id))).map(([id,,,p])=>{
      if(cubierto&&/^(TH|abrazo|condena|paso)/.test(id))p*=1+2.5*n.combo;
      if(pared){if(id==='atras'||id==='escapa')p=0;if(id==='brinca')p*=2}
      if(id==='cubre'&&f.hp<f.d.vida*.25)p*=1.6;
      if(MOVS[id.replace(/H$/,'')]||id==='corre')p*=.5+n.combo*.6;
      if(f.runas>=3&&MOVS[id.replace(/H$/,'')])p*=2;
      return[id,p]});
    if(this.puede(S,f,'super')&&d<3.2)l.push(['super',n.sup*.6]);
    if(d>1&&d<2.4&&!pared)l.push(['foco',.25+n.combo*.55]);
    const id=sortea(l)||'avanza',mueve=(x,t,min=0)=>{this.va={x,k:k+t,min};this.libreEn=0;return{x:x*-lejos}};
    switch(id){
      case'avanza':return mueve(1,entre(14,34),CERCA[f.tipo]);
      case'atras':return mueve(-1,entre(14,28));
      case'quieto':return mueve(0,entre(10,26));
      case'cubre':this.guarda={k:k+entre(16,40),alto:suerte(.3)};return{x:lejos,y:this.guarda.alto?0:-1};
      case'corre':this.cola=[5,5,6,6].map(num=>({num}));this.va={x:1,k:k+entre(20,48),min:CERCA[f.tipo]};this.libreEn=0;return{num:6}; // doble toque y seguir apretando
      case'escapa':this.cola=[5,5,4,4].map(num=>({num}));this.libreEn=k+30;return{num:4};
      case'brinca':return this.salta(9);
    }
    return this.lanza(f,id);
  }
  salta(num){this.va=null;this.guarda.k=0;this.aire=suerte(.35+this.n.combo*.6);this.cola=Array(4).fill({num});return{num}}
  enSalto(f,d,o){
    const falta=(f.vy+Math.sqrt(f.vy*f.vy+2*GRAV*f.y))/GRAV; // cuadros para tocar el suelo
    if(this.sube&&o.st==='launch'){const sigo=f.st==='atk'; // combo en el aire: ligero y fuerte
      if(d<1.4&&Math.abs(o.y-f.y)<.9&&(!sigo||f.tocado)&&this.una('aereo',this.mio)){if(sigo)this.sube=false;return{num:5,b:sigo?'HP':'LP'}}return{}}
    if(this.aire&&d<2.3&&(falta<17||o.y>.4&&d<1.4)){this.aire=false;this.libreEn=this.k+falta+4;return{num:5,b:falta>9?'HP':'LP'}}
    return{};
  }
  // Mi golpe tocó: ¿sigo?
  encadena(S,f,o,d){
    const n=this.n,g=f.mv,G=f.d.golpes,L=[];
    if(g.foco&&f.tocado&&this.una('salfoco',this.mio)&&suerte(n.combo+.1)&&!o.muerto){this.cola=[{num:5},{num:6},{num:6}];return{num:6}} // tras el Focus, entra con un paso
    if(f.pego&&g.rango===3&&o.st==='hit'&&f.medidor>=PRECIO_FOCO&&!o.muerto&&this.una('cancela',this.mio)&&suerte(n.combo*(f.rev>=VENG?.7:.3))){this.cola=[...Array(4).fill({num:6,foco:true}),{num:5}];return{num:5,foco:true}} // especial, Focus, paso y a seguir
    if(!f.tocado||g.rango>=4||g.agarre||f.y>0||o.muerto||!this.una('mio',this.mio)||!suerte(n.combo))return{};
    if(g.launch&&g.rango===2&&o.st==='launch'&&suerte(.6)){this.sube=true;this.cola=Array(17).fill({num:9});return{num:9}} // salta detrás de él
    const pon=(id,p)=>{const b=G[id]||G[id.slice(0,-1)];if(p&&S.sigue(g,b,f.luz)&&this.puede(S,f,id)&&this.alcance(b,o)>d+.15)L.push([id,p])},T=f.tipo;
    if(o.st!=='block'){
      if(g.rango===1){pon('LP',1.2);pon('LK',.8);pon('HP',3);pon('cHK',1.5);if(d<1.2)pon('cHP',2)}
      else pon('super',n.sup*9);
      if(g.rango===2){const[alza,sigue]={kaelor:[[['colmilloH',6]],[['colmilloH',2.5],['ola',2.5],['paso',.8]]],vornak:[[],[['zarpa',2.5],['embestida',2]]],vaelen:[[['tintaH',5]],[['tinta',2],['glifoH',2.5],['sello',1]]],astrid:[[['balaH',4]],[['bala',3],['frasco',1]]],voto:[[],[['puno',2],['carga',2]]],lobo:[[['lunaH',5]],[['embate',2.5],['lunaH',1.5],['remolino',2]]],lynk:[[['alzaH',5]],[['envite',2.5],['alzaH',1.5],['disco',1.5]]],isolde:[[['campanadaH',5]],[['ronda',2],['tiroH',2],['campanadaH',1]]],paula:[[['rosaH',5]],[['valsH',2.5],['dedosH',2],['rosaH',1.2]]],maia:[[['grullaH',5]],[['iaiH',2.5],['petalosH',2],['grullaH',1.2]]],emma:[[['albaH',5]],[['veloH',2.2],['destelloH',1.6],['albaH',1.2]]]}[T];for(const[id,p]of g.launch?alza:sigue)pon(id,p)}
    }else{ // bloqueado: más presión, o parar para no regalar un castigo
      if(g.rango===1){pon('cHK',1);pon('HP',1)}else if(g.rango===2)for(const[id,p]of{kaelor:[['ola',1.6]],vornak:[['embestida',.5]],vaelen:[['glifo',1.3],['sello',1]],astrid:[['bala',1],['frasco',.9],['sombra',.4]],voto:[['puno',.9],['carga',.4]],lobo:[['embate',1.1],['remolino',.7]],lynk:[['disco',1.3],['envite',.7]],isolde:[['tiro',1.2],['doblar',.8],['cielo',.6]],paula:[['dedos',1.1],['lucero',1],['gjete',.7]],maia:[['petalos',1],['rayo',1.1],['shunpo',.5]],emma:[['destello',1.3],['flor',1],['velo',.6]]}[T])pon(id,p);
      L.push(['',1.6]);
    }
    const id=L.length&&sortea(L);return id?this.lanza(f,id):{};
  }
}
