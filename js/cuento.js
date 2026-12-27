// Modo historia: cada guerrero cruza las tierras de otros tres y al final pelea contra el juramento, un coloso de fuego y armadura rota.
// The Vow tiene la suya, y el último en su camino es quien lo escribió.
// Cada capítulo: [rival, lo que se lee antes, lo que se lee al ganar]
const CAPITULOS={
  kaelor:[
    ['vornak','The ice broke on the night the kingdom burned. Something walked out of it, and it has followed his fire ever since.','The beast was only cold. The chains on its wrists carry the crest of Kaelor’s own order.'],
    ['vaelen','The words were changed. Whoever first wrote them will know by whom.','Vaelen never touched the page. But the false line smells of medicine and gunpowder.'],
    ['astrid','A doctor in a dead city, with old ink on her gloves.','“Yes,” she said. “It was me.”'],
    ['voto','He has the name now, and the fire has not gone out. It has climbed down from the altar, and it stands taller than any knight.']],
  vornak:[
    ['astrid','She smells of the old sickness, the one that slept beside him under the ice.','The fever in her blood is as old as his chains. She lowered the gun and let him pass.'],
    ['vaelen','The hand that wrote his chains is still alive. It lives in the dark, among books.','“I wrote the chains,” said Vaelen. “I never saw who wore them.”'],
    ['kaelor','One warm thing is left in the world. It wears a crown of swords, and it is not running away.','The knight fell, and still the fire burned. It had never belonged to him.'],
    ['voto','Something moves behind the altar. For the first time in three hundred years, Vornak has to look up.']],
  vaelen:[
    ['kaelor','Twelve knights were the price. The last of them is still paying it.','The knight asked who had changed the vow. For once, the scribe had no answer.'],
    ['vornak','A guardian beneath the ice. When Vaelen wrote it, it was only a line of ink.','It was never a line of ink. It had a heart, frozen and still beating.'],
    ['astrid','The false line was copied beautifully. A steady hand would have been easier to hate.','Her hands shook as she reloaded. The letters had shaken in the same way.'],
    ['voto','Vaelen gave it words. Three centuries of fire gave it hands.']],
  astrid:[
    ['vornak','The first bullet is for the beast. The plague slept in the same ice that held him.','He looked at her as if he knew the fever by name.'],
    ['kaelor','The second is for the knight. He is looking for someone, and she knows who.','He asked her who had changed the vow. She told him to save his strength.'],
    ['vaelen','The last is for the scribe, the only one who could recognize the hand.','“It is a good copy,” said Vaelen. “I would have let you sign it.”'],
    ['voto','Three bullets spent, and the fire still burns. Now it is breathing.']],
  lobo:[
    ['kaelor','The crest on his armor is the crest of the men who took the keeper. But he smells of smoke, and not of ice.','“Nobody told us what was under the ice,” said the knight. A wolf can smell a lie. There was none.'],
    ['vaelen','Before anyone forged the chains, somebody wrote them. Old ink has a scent too.','“I wrote them,” said Vaelen, “and they are broken. Why are you still hunting?”'],
    ['vornak','He knows the scent. He does not know the face, and the beast does not know him.','The beast stopped, and held out one hand, low to the ground. He used to call the pack that way.'],
    ['voto','The chains are broken, but the words that made them are still burning. The last time, the pack came too late.']],
  lynk:[
    ['vornak','From the wall he counted everything that moved. The year the kingdom burned, one shape came down out of the ice, and it gave no watchword.','It was never trying to get in. It was only going home.'],
    ['astrid','She knows how the fire started. She has stopped telling people that she does not.','“Nobody is coming,” she said. “I saw to that. But one of the twelve is still walking.”'],
    ['kaelor','His orders bore a crest: twelve swords around a flame. The last man who wears it is standing in the road.','“The gate at dawn,” said the knight. He had gone very still. “That was my watch. I was your relief.”'],
    ['voto','The knight cannot take the watch while the fire still holds him. So the last night of it will be spent here, in front of an altar.']],
  isolde:[
    ['lynk','Every dawn for seven winters she heard one bell answer hers from far away. She took it for an echo.','“I thought you were the echo,” said the sentry. “I never saw twelve knights. I only saw eleven graves, from the wall.”'],
    ['vornak','He lay under the cathedral for three hundred years. Nobody has listened to those bells for longer.','He struck the ice eleven times, slowly. Then he pointed at the smoke, where something was still walking.'],
    ['kaelor','The twelfth knight is standing in the ashes with a crown of swords on his head. It is not a face she knows.','“I buried eleven,” said the knight. “I can take you to him.” He touched one of the swords in his crown. “This one was his.”'],
    ['voto','Kaelor cannot leave the ashes while the fire holds him. And there is one thing left in that cathedral that her bell has never rung for.']],
  paula:[
    ['lynk','Nobody goes through the gate without the watchword. She is almost sure it was something about stars.','“A cart came through here that night,” said the sentry. “There was a hammer on it, and a very small pair of boots.” He held the gate open.'],
    ['isolde','Somebody is ringing a bell in the storm. It is the wrong bell for a feast, but it is almost music.','“My husband used to come home limping,” said Isolde. “I asked him who had done it. He said it was a lady, and that he would not give her name.”'],
    ['kaelor','He is not as tall as she remembers, and he is on fire. But he still keeps his left foot back, where she cannot reach it.','“Crusher of Toes,” said the knight, and for a moment the crown looked lighter. “I have not forgotten. But I cannot dance while I am burning.”'],
    ['voto','Then the fire will have to stop. It is the biggest thing she has ever seen, and it has very big feet.']],
  voto:[
    ['astrid','One line in it burns the wrong way. The hand that wrote it smells of medicine, and it has not stopped shaking.','“I asked you to burn the sickness,” said Astrid. “You did. You did exactly what I asked.”'],
    ['vornak','Every word of it was written to keep one thing outside the walls. Now the winter has antlers, and it is standing at the door.','The winter was not angry. It was only tired, and it looked at the fire the way one prisoner looks at another.'],
    ['kaelor','Twelve by twelve, they promised to stand in front of the flame. One of them is still standing.','“I kept my word,” said the knight. “So did you. Look at what we kept.”'],
    ['vaelen','Behind the last door sits the hand that wrote it. There is one page left on the table, and nothing on it.']],
};
// Qué tan duro pelea el rival en cada capítulo: 0 fácil, 1 normal, 2 difícil. El último piensa menos porque ya pega y aguanta más
const SUBIDA={facil:[0,.2,.4,.05],normal:[.35,.7,1,.6],dificil:[1.2,1.5,1.8,1.35]};
const otroNivel=()=>{const k=Object.keys(NIVELES);J.nivel=k[(k.indexOf(J.nivel)+1)%k.length]};

// Un rival que pelea entre dos niveles: f() da 0 fácil, 1 normal, 2 difícil, con decimales
function rivalEntre(f){
  const r=new Rival(1,J.nivel),N=Object.values(NIVELES);let de,v;
  Object.defineProperty(r,'n',{get:()=>{
    if(de!==J.nivel){de=J.nivel;const n=f(),i=Math.min(1,n|0),a=N[i],b=N[i+1],m=(x,y)=>x+(y-x)*(n-i);v={...a};for(const c in a)if(typeof a[c]==='number')v[c]=m(a[c],b[c]);v.reac=Math.round(v.reac);v.espera=a.espera.map((x,j)=>m(x,b.espera[j]))}
    return v}});return r;
}

// The Vow suelta ascuas mientras pelea
function arde(f,dt){const azul=J.act[f.i].alt;if(Math.random()<dt*(f.furia?46:20))esc.fx.rescoldos(f.x,f.y+az(.6,2.3),1,azul?COL.hielo:undefined);if(f.furia&&!azul&&Math.random()<dt*14)esc.fx.llama(f.x+az(-.5,.5),f.y+az(.05,1.9),az(-.3,.3),az(.5,1.3))}
const Cuento={
  activo:false,tipo:'kaelor',n:0,
  hechos:(()=>{try{return JSON.parse(localStorage.getItem('juramento-cuento'))||{}}catch(e){return{}}})(), // por guerrero: n = capítulos ganados, fin = ya terminó una vez
  de(t){return this.hechos[t]||{n:0,fin:false}},
  guarda(n,fin){this.hechos[this.tipo]={n,fin:this.de(this.tipo).fin||!!fin};try{localStorage.setItem('juramento-cuento',JSON.stringify(this.hechos))}catch(e){}},
  get jefe(){return this.activo&&this.n===3},
  get rival(){return CAPITULOS[this.tipo][this.n][0]},
  sale(){this.activo=false},
  video(t){return t==='voto'?'juramento':t}, // 'voto' ya es el que va antes del último capítulo de los demás

  elige(t,i=0){
    this.sale();this.tipo=t;const h=this.de(t),w=this.video(t),v=()=>historias(t),otra=(n,m)=>()=>Relato.ver(n,{musica:m,al:()=>this.elige(t)});
    historias(t,[h.n?['Continue: Chapter '+(h.n+1),()=>this.capitulo(h.n)]:['Begin Story',()=>this.empieza()],...(h.n?[['Start Over',()=>this.empieza()]]:[]),['Difficulty: '+NIVELES[J.nivel].nombre,()=>{otroNivel();this.elige(t,h.n?2:1)}],
      ...(h.n||h.fin?[['Watch Opening',otra(w,TEMAS[CASA[t]])]]:[]),...(h.fin?[['Watch Ending',otra(w+'_fin','final')]]:[]),['Back',v]],v);
    marcar(i,true);
  },
  empieza(){this.guarda(0);Relato.ver(this.video(this.tipo),{musica:TEMAS[CASA[this.tipo]],al:()=>this.capitulo(0)})},
  capitulo(n){
    this.activo=true;this.n=n;Entreno.activo=false;J.cpu=true;const t=this.tipo,r=this.rival;
    J.sel[0].p=TIPOS.indexOf(t);J.sel[1].p=TIPOS.indexOf(r);J.arena=r==='voto'?'fuego':CASA[r];vitrina(t,r);cortina();
    abrir('capitulo',{titulo:n===3?'Final Chapter':'Chapter '+(n+1),sub:CAPITULOS[t][n][1],clase:'bajo cap',atras:()=>this.elige(t),items:[['Fight '+(r==='voto'?'the Vow':DATOS[r].nombre),versus],['Quit to title',titulo]]});
    if(n===2&&t!=='voto')Relato.carga('voto');if(n===3)Relato.carga(this.video(t)+'_fin');
  },

  // El rival de la historia va entre dos niveles, para que cada capítulo apriete un poco más
  contrario(){return rivalEntre(()=>SUBIDA[J.nivel][this.n])},

  fin(g){
    const t=this.tipo,n=this.n;
    if(g)return abrir('fin',{titulo:'You have fallen',sub:t==='voto'?'A vow cannot be killed. Get up.':n===3?'The vow remembers every word. Get up.':'The vow is not done with you.',clase:'bajo cap',items:[['Try Again',pelea],['Difficulty: '+NIVELES[J.nivel].nombre,()=>{otroNivel();this.fin(g);marcar(1,true)}],['Quit to title',titulo]]});
    if(n===3){this.guarda(0,true);return Relato.ver(this.video(t)+'_fin',{musica:'final',al:()=>this.final()})}
    this.guarda(n+1);
    abrir('fin',{titulo:DATOS[this.rival].nombre+' has fallen',sub:CAPITULOS[t][n][2],clase:'bajo cap',items:[['Continue',()=>n===2&&t!=='voto'?Relato.ver('voto',{quien:t,musica:'final',al:()=>this.capitulo(3)}):this.capitulo(n+1)],['Quit to title',titulo]]});
  },
  final(){
    this.sale();const t=this.tipo,faltan=CUENTAN.filter(q=>!this.de(q).fin),sig=faltan[0];J.arena=CASA[t];vitrina(t,sig||HEROES.find(q=>q!==t));cortina();
    abrir('finhistoria',{titulo:'The End',sub:sig?`${DATOS[t].nombre}’s story is told. ${faltan.length===1?'One more remains.':'Others remain.'}`:'Every story is told. The vow is at rest.',clase:'bajo cap',atras:titulo,
      items:[...(sig?[['Next Story: '+DATOS[sig].nombre,()=>this.elige(sig)]]:[]),['Credits',()=>creditos(()=>this.final())],['Quit to title',titulo]]});
  },
};
