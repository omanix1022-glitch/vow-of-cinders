// El título: un peleador a solas en su lugar, con el menú a un lado. Cada tanto cambia, detrás de un fundido
const Portada={act:null,t:0,faltan:[],
  // giro hacia la cámara, altura de la mira y distancia de más
  encuadre:{voto:[-1.1,.1,1],vornak:[-1.2,.1,.3],lynk:[-.4],emma:[-1.2,-.12,-.5],paula:[-1.2,-.05,-.3],maia:[-1.1,-.05,-.3]},
  get on(){return !!this.act&&J.act===this.act},
  // El teléfono solo usa los lugares que ya tiene en memoria: armar otro lo dejaría trabado unos segundos
  otro(){
    const antes=this.on?this.tipo:'',l=LIGERO?TIPOS.filter(t=>esc.esc[CASA[t]]):TIPOS,vale=t=>l.includes(t)&&(t!==antes||l.length<2);
    this.faltan=this.faltan.filter(vale);if(!this.faltan.length)this.faltan=l.filter(vale).sort(()=>Math.random()-.5);return this.faltan.pop()||antes||'kaelor';
  },
  pon(t){
    this.tipo=t;this.luego=null;this.t=0;this.fin=false;J.arena=CASA[t];const a=actor(t,0),m=maniqui(0,1,t),[g=-1.2]=this.encuadre[t]||[];m.giro=g;a.pr=null;a.mezcla=1;a.estela=[];a.xAnt=0;a.G.visible=true;
    J.act=this.act=[a];J.man=[m];J.sim=null;$('hud').hidden=true;esc.usar(J.arena,J.act);esc.camara(this.camara(),0,true);this.telon(false);
  },
  abre(){
    if(this.on)return this.telon(false);this.pon(this.otro());if(!LIGERO||this.visto)return;
    // La primera vez en el teléfono sale cualquiera: se arma su lugar con la pantalla en negro
    this.visto=true;const l=TIPOS.filter(t=>t!==this.tipo);this.luego=l[Math.floor(Math.random()*(l.length+1))];const c=$('telon').classList;c.add('ya','va');$('telon').offsetWidth;c.remove('ya');
  },
  telon(v){$('telon').classList.toggle('va',v)},
  camara(){
    const[,alto=0,lejos=0]=this.encuadre[this.tipo]||[],u=Math.min(1,this.t/DURA),d=7.3+lejos-u*1.3;
    return{x:-d*.12*esc.cam.aspect,y:.85+u*.25+alto*.4,d,look:1.66+alto,lat:.3-u*.5,r:9};
  },
  paso(dt){
    this.t+=dt;if(this.luego){if(this.t>.15)this.pon(this.luego);return}
    if(this.visto&&this.t<.3)this.telon(false);const f=J.man[0];
    if(f.st==='idle'&&!this.fin&&this.t>4.5){f.st='win';f.t=0;this.fin=true}else if(f.st==='win'&&f.t>275){f.st='idle';f.t=0}
    if(J.estado==='titulo'){const v=this.t>DURA-.7;if(v)this.telon(true);if(this.t>DURA)this.pon(this.otro())}
    else if(this.t<DURA)this.telon(false);
    esc.camara(this.camara(),dt);
  }
},DURA=18;
