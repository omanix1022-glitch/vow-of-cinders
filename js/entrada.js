// Controles: primer mando = jugador 1, segundo = jugador 2. El teclado siempre funciona.

const TECLAS=[
  {izq:['KeyA'],der:['KeyD'],arr:['KeyW'],aba:['KeyS'],LP:['KeyF'],HP:['KeyG'],LK:['KeyV'],HK:['KeyB'],TH:['KeyH'],FO:['KeyN']},
  {izq:['ArrowLeft'],der:['ArrowRight'],arr:['ArrowUp'],aba:['ArrowDown'],LP:['KeyK','Numpad4'],HP:['KeyL','Numpad5'],LK:['Comma','Numpad1'],HK:['Period','Numpad2'],TH:['KeyO','Numpad6'],FO:['KeyP','Numpad3']},
];
const Entrada={
  abajo:new Set(),nuevas:new Set(),cambio:false,mandos:[null,null],antes:{},pulsos:[new Set(),new Set()],menuP:[new Set(),new Set()],rep:[{},{}],
  iniciar(){
    addEventListener('keydown',e=>{if(/^(Arrow|Space|Numpad|Enter|Comma|Period|Escape)/.test(e.code)||e.code==='Tab')e.preventDefault();
      if(e.repeat)return;this.abajo.add(e.code);
      TECLAS.forEach((m,i)=>{for(const b of['LP','HP','LK','HK','TH'])if(m[b].includes(e.code))this.pulsos[i].add(b);
        for(const b of['izq','der','arr','aba'])if(m[b].includes(e.code))this.menuP[i].add(b);
        if(m.LP.includes(e.code)||m.LK.includes(e.code))this.menuP[i].add('ok');if(m.HK.includes(e.code))this.menuP[i].add('atras')});
      if(e.code==='Enter'||e.code==='Space')this.menuP[0].add('ok').add('entra');if(e.code==='Escape')this.menuP[0].add('atras').add('pausa');if(e.code==='KeyR')this.menuP[0].add('reini')});
    addEventListener('keyup',e=>this.abajo.delete(e.code));
    addEventListener('blur',()=>this.abajo.clear());
  },
  // Se llama una vez por cuadro dibujado
  sondear(){
    const g=[...(navigator.getGamepads?navigator.getGamepads():[])].filter(p=>p&&p.connected&&p.buttons.length>=10);
    this.mandos=this.cambio?[g[1]||null,g[0]||null]:[g[0]||null,g[1]||null];
    this.mandos.forEach((p,i)=>{if(!p)return;
      const k=p.index,b=p.buttons.map(x=>x.pressed),a=this.antes[k]||b.map(()=>false),n=j=>b[j]&&!a[j];
      if(n(2))this.pulsos[i].add('LP');if(n(3))this.pulsos[i].add('HP');if(n(0))this.pulsos[i].add('LK');if(n(1))this.pulsos[i].add('HK');if(n(4))this.pulsos[i].add('TH');
      if(n(0))this.menuP[i].add('ok');if(n(1))this.menuP[i].add('atras');if(n(9))this.menuP[i].add('pausa').add('entra');if(n(3))this.menuP[i].add('extra');if(n(8))this.menuP[i].add('reini');
      const d=this.dirMando(p),r=this.rep[k]||(this.rep[k]={});
      for(const[nom,on]of[['izq',d.x<0],['der',d.x>0],['arr',d.y>0],['aba',d.y<0]]){if(on&&!r[nom])this.menuP[i].add(nom);r[nom]=on}
      this.antes[k]=b});
  },
  dirMando(p){
    const b=j=>p.buttons[j]&&p.buttons[j].pressed;let x=(b(15)?1:0)-(b(14)?1:0),y=(b(12)?1:0)-(b(13)?1:0);
    if(!x&&!y){const ax=p.axes[0]||0,ay=-(p.axes[1]||0),l=Math.hypot(ax,ay);if(l>.45){x=Math.abs(ax)>.383*l?Math.sign(ax):0;y=Math.abs(ay)>.383*l?Math.sign(ay):0}}
    return{x,y};
  },
  // Controles de un jugador para un paso de la pelea; consume las pulsaciones
  leer(i){
    const m=TECLAS[i],on=k=>m[k].some(c=>this.abajo.has(c))?1:0;let x=on('der')-on('izq'),y=on('arr')-on('aba');
    const p=this.mandos[i];if(p&&!x&&!y)({x,y}=this.dirMando(p));
    const t=i===Tactil.lado;if(t&&!x&&!y)({x,y}=Tactil.dir);
    const e={x,y};if(t&&Tactil.pide){e.pide=Tactil.pide;if(Tactil.ex)e.ex=true;Tactil.pide='';Tactil.ex=false}for(const b of this.pulsos[i])e[b]=true;this.pulsos[i].clear();
    // concentración: su botón, o los dos golpes fuertes a la vez, y dura mientras se mantienen
    const bt=j=>!!(p&&p.buttons[j]&&p.buttons[j].pressed),tt=b=>t&&Tactil.apretado(b);
    e.foco=!!on('FO')||bt(5)||tt('FOC');e.dos=(!!on('HP')||bt(3)||tt('HP'))&&(!!on('HK')||bt(1)||tt('HK'));return e;
  },
  menu(i){const s=this.menuP[i];this.menuP[i]=new Set();return s},
  limpiar(){Tactil.pide='';Tactil.ex=false;this.pulsos.forEach(s=>s.clear());this.menuP.forEach(s=>s.clear())},
  vibrar(i,ms,fuerte,suaveV){const p=this.mandos[i],v=p&&p.vibrationActuator;if(v&&v.playEffect)v.playEffect('dual-rumble',{duration:ms,strongMagnitude:fuerte,weakMagnitude:suaveV}).catch(()=>{});else if(!p)Tactil.vibra(fuerte)},
};
