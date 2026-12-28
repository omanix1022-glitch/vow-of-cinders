// Modo historia: cada guerrero cruza las tierras de otros tres y al final pelea contra el juramento, un coloso de fuego y armadura rota.
// The Vow tiene la suya, y el último en su camino es quien lo escribió.
// Cada capítulo: [rival, lo que se lee antes, lo que se lee al ganar]
const CAPITULOS={
  kaelor:[
    ['vornak','The ice broke on the night the kingdom burned, and a beast came out of it. It has been following Kaelor’s fire since.','The beast has chains on its wrists, stamped with the crest of Kaelor’s own order. Nobody ever told him about this.'],
    ['vaelen','If the words were changed, the scribe who wrote them should be able to tell who did it.','Vaelen never touched the page, but knows which line is false. The paper smells of medicine and gunpowder there.'],
    ['astrid','There is one doctor left in the dead city. She has old ink on her gloves.','“Yes, it was me,” she said. “I was trying to cure them.”'],
    ['voto','He knows who did it now, and the fire is still burning. When he gets back to the cathedral it has climbed off the altar. It is much taller than he is.']],
  vornak:[
    ['astrid','She smells of the sickness. It was frozen into the ice next to him for three hundred years, so he knows it well.','When she saw the chains on his wrists she worked out where the fever had come from. She lowered the gun and let him pass.'],
    ['vaelen','The scribe who wrote the order for his chains is still alive, in an archive with no windows.','“I wrote the chains,” said Vaelen. “I never saw who wore them.”'],
    ['kaelor','Vornak has followed the smell of smoke to a knight with a crown of swords. The knight has seen him and is not running.','The knight went down, and Vornak could still smell the fire. It was coming from the cathedral.'],
    ['voto','There is somebody behind the altar, and Vornak has to look up to see its face. That has never happened to him before.']],
  vaelen:[
    ['kaelor','The vow cost twelve knights at a time. One of them is still alive, and still paying for it.','The knight asked who had changed the vow. Vaelen had been hoping that he would know.'],
    ['vornak','The vow needed a guardian under the ice. Vaelen wrote that part in an afternoon, and never asked who it would be.','Vaelen put a hand on the beast’s chest. The heart was frozen solid, and it was beating.'],
    ['astrid','The false line is a very good copy. It took Vaelen a whole night to notice that the letters shake.','Her hands shook while she reloaded, and Vaelen knew whose letters they were.'],
    ['voto','Vaelen wrote the vow as a page of instructions. It has arms and legs now, and it is still following them.']],
  astrid:[
    ['vornak','The first bullet is for the beast. The sickness came out of the same ice that he did.','The bullet did not kill him. He sniffed at her, recognized the fever, and walked back into the trees.'],
    ['kaelor','The second bullet is for the knight. He is looking for the person who changed the vow, and she would rather find him first.','He asked her if she knew who had changed the vow. She told him to lie still and save his strength.'],
    ['vaelen','The third bullet is for the scribe, the only person who could recognize the forgery.','“It is a good copy,” said Vaelen. “If you had knocked, I would have helped you with it.”'],
    ['voto','She is out of bullets and the fire is still burning. When she gets close enough, she can hear it breathe.']],
  lobo:[
    ['kaelor','The crest on his armor is the one the knights wore when they took Vornak. He is the first of them that Fenric has met in three hundred years.','“They never told us what was under the ice,” said the knight. Fenric can smell a lie, and this was the truth.'],
    ['vaelen','Somebody had to write the order for the chains. Fenric has followed the smell of the ink to an archive.','“I wrote them,” said Vaelen, “but they broke when the kingdom burned. He went home. Have you looked in the forest?”'],
    ['vornak','The scent is right. The face is wrong, because hunger has changed it, and the beast does not recognize him either.','The beast stopped fighting and held one hand out, low to the ground. Vornak used to call the pack like that.'],
    ['voto','The chains are broken, but the vow that ordered them is still burning. As long as it burns, somebody could make new ones.']],
  lynk:[
    ['vornak','From the wall, Lynk wrote down everything that passed. In the year of the fire, a large animal came down off the ice and did not give the watchword.','It had been on its way home, and the gate was on the road. Lynk crossed it off his list.'],
    ['astrid','People on the road say that this doctor knows how the fire started.','“I started it,” she said. “I am sorry about your relief. But one of the twelve is still walking around, if you want to ask him.”'],
    ['kaelor','His orders are stamped with twelve swords around a flame. The man standing in the road has the same crest on his chest.','“The gate at dawn,” said the knight, and it took him a while to go on. “That was my watch. I was your relief.”'],
    ['voto','Kaelor cannot take the watch while the fire still holds him to the vow. Lynk has waited seven years for him, so he goes to put it out himself.']],
  isolde:[
    ['lynk','Every morning for seven years she has heard a bell from the mountains at dawn. She rings hers back at it.','“I thought you were an echo,” said the sentry. He can see the hill from his wall, and he has counted the graves. There are eleven.'],
    ['vornak','Vornak was chained close to the cathedral for three hundred years, and he heard every bell she rang. He may know which knight is missing.','He knocked on the ice eleven times and stopped. Then he pointed to the smoke over the ruins.'],
    ['kaelor','The twelfth knight is standing in the ashes with a crown of swords on his head. He is not her husband.','“I buried the others,” said the knight. “I can show you where he is.” He touched one of the swords in his crown. “This one was his.”'],
    ['voto','Kaelor has promised to take her to the grave, but he cannot leave the cathedral while the fire holds him. She picks up the bell and goes in.']],
  paula:[
    ['lynk','Nobody gets through the gate without the watchword. Paula heard it once, when she was little. She thinks it was about stars.','“A cart came through that night,” said the sentry. “There was a hammer on it, and a girl in very small boots.” He opened the gate for her.'],
    ['isolde','Someone is ringing a bell in the storm. It is much too slow, but Paula can dance to it.','“My husband used to come home limping,” said Isolde. “He told me that a lady had stepped on him, and that he had promised not to say who.”'],
    ['kaelor','He is shorter than she remembers, and he is on fire. He keeps his left foot well back, out of her reach.','“Crusher of Toes,” said the knight. “I remember the dance. But I would burn you.”'],
    ['voto','So the fire has to go out first. It is the biggest thing she has ever seen. She takes a look at its feet.']],
  maia:[
    ['paula','The smith at the forge is very small, and she knows her steel. Maia puts her teacher’s sword on the anvil and waits.','“My father fixed this one,” said Paula. “A lady paid him with a branch of pink flowers. She asked which way the thunder went.” She pointed at the ice.'],
    ['vornak','There is a rumble under the ice, and Maia starts to count. It is too regular for thunder. Somebody is breathing down there.','“She stood on my ice and beat a drum,” said the guardian. “It sounded like spring. Then the bells rang, and she ran toward the fire.”'],
    ['kaelor','The road ends at a burned gate. The knight on guard looks at her two swords for a while, and lowers his own.','“She was not one of us,” said Kaelor. “She held this door open until the last child was out. I put her sword there myself.”'],
    ['voto','Lightning strikes inside the cathedral, and the thunder comes at the same moment. It has been shut in there with the fire for seven years.']],
  emma:[
    ['lynk','Emma knows this beacon. It is the one that made her late. The man standing next to it wants to know the watchword.','“I lit it for my relief,” said Lynk. “I never knew that anybody came to look.” He pointed down into the valley, at a window that has been lit every night since.'],
    ['vaelen','It is a reading lamp, in an archive with no windows of its own. Emma goes in to look behind it, and knocks over the ink.','“I wrote that fire to be the brightest thing in the world,” said Vaelen. “I did not think about who else would come to it. Ask the bell ringer. It was her roof.”'],
    ['isolde','There are still lanterns burning in the ruined tower. Emma is looking behind the third one when somebody picks up the bell.','“I heard you all up there every winter,” said Isolde. “When I rang for the first knight you took off, in every direction. The roof was empty when it fell.”'],
    ['voto','So they are alive, and each of them is out there looking behind a different light. Nobody will ever see hers next to this one. It has to go out.']],
  voto:[
    ['astrid','Somebody else wrote one line of the page. The ink smells of medicine, and the vow has followed the smell to her city.','“I told you to burn the sickness,” said Astrid. “You did what I wrote. I wrote it badly.”'],
    ['vornak','The vow was written to keep the winter outside the walls. The winter has antlers, and it is standing at the door.','Vornak sat down in the snow. He held up his wrists, so that the vow could see what the chains had done.'],
    ['kaelor','Twelve knights at a time promised to stand in front of the fire. This one is still doing it.','“I kept my promise,” said the knight. “You kept yours. Everyone we made them for is dead.”'],
    ['vaelen','Behind the last door is the scribe who wrote the vow, sitting at a table with one empty page.']],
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
    if(g)return abrir('fin',{titulo:'You have fallen',sub:n===3&&t!=='voto'?'The vow is still burning. Get up and try again.':'Get up and try again.',clase:'bajo cap',items:[['Try Again',pelea],['Difficulty: '+NIVELES[J.nivel].nombre,()=>{otroNivel();this.fin(g);marcar(1,true)}],['Quit to title',titulo]]});
    if(n===3){this.guarda(0,true);return Relato.ver(this.video(t)+'_fin',{musica:'final',al:()=>this.final()})}
    this.guarda(n+1);
    abrir('fin',{titulo:DATOS[this.rival].nombre+' has fallen',sub:CAPITULOS[t][n][2],clase:'bajo cap',items:[['Continue',()=>n===2&&t!=='voto'?Relato.ver('voto',{quien:t,musica:'final',al:()=>this.capitulo(3)}):this.capitulo(n+1)],['Quit to title',titulo]]});
  },
  final(){
    this.sale();const t=this.tipo,faltan=CUENTAN.filter(q=>!this.de(q).fin),sig=faltan[0];J.arena=CASA[t];vitrina(t,sig||HEROES.find(q=>q!==t));cortina();
    abrir('finhistoria',{titulo:'The End',sub:sig?`${DATOS[t].nombre}’s story is finished. ${faltan.length} left to play.`:'You have finished every story. Thank you for playing.',clase:'bajo cap',atras:titulo,
      items:[...(sig?[['Next Story: '+DATOS[sig].nombre,()=>this.elige(sig)]]:[]),['Credits',()=>creditos(()=>this.final())],['Quit to title',titulo]]});
  },
};
