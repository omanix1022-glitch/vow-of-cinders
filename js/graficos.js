// Ajustes de gráficos: lo que se elige en Options > Graphics, y la salida HDR.
const Graficos={
  v:{calidad:'auto',res:1,aa:LIGERO?0:4,sombra:LIGERO?1024:2048,reflejos:!LIGERO,brillo:1,grano:true,temblor:1,rincones:!LIGERO,fondo:!LIGERO,vivo:!LIGERO,hdr:false,pico:3.2,ritmo:false,estilo:'classic'},
  NIVELES:{low:{res:.7,aa:0,sombra:1024,reflejos:false,brillo:1,rincones:false,fondo:false,vivo:false},medium:{res:.85,aa:2,sombra:2048,reflejos:false,brillo:1,rincones:true,fondo:false,vivo:true},high:{res:1,aa:4,sombra:2048,reflejos:true,brillo:1,rincones:true,fondo:true,vivo:true},ultra:{res:1.25,aa:4,sombra:4096,reflejos:true,brillo:1,rincones:true,fondo:true,vivo:true}},
  BASE:{res:1,aa:LIGERO?0:4,sombra:LIGERO?1024:2048,reflejos:!LIGERO,brillo:1,rincones:!LIGERO,fondo:!LIGERO,vivo:!LIGERO}, // lo de siempre; en auto, además, baja solo si el equipo no alcanza
  get auto(){return this.v.calidad==='auto'},
  leer(){try{const g=JSON.parse(localStorage.getItem('juramento-graficos'))||{};for(const k in this.v)if(typeof g[k]===typeof this.v[k])this.v[k]=g[k]}catch(e){}
    const v=this.v;if(this.NIVELES[v.calidad])Object.assign(v,this.NIVELES[v.calidad]);else if(v.calidad!=='custom'){v.calidad='auto';Object.assign(v,this.BASE)}
    v.res=limita(v.res,.5,1.5);v.pico=limita(v.pico,1.5,8);if(LIGERO)v.reflejos=v.rincones=v.fondo=v.vivo=false;VIVO.value=v.vivo?1:0},
  guardar(){try{localStorage.setItem('juramento-graficos',JSON.stringify(this.v))}catch(e){}},
  nivel(n){Object.assign(this.v,n==='auto'?this.BASE:this.NIVELES[n],{calidad:n});if(LIGERO){const v=this.v;v.reflejos=v.rincones=v.fondo=v.vivo=false}this.aplica()},
  cambia(k,x){this.v[k]=x;if(k in this.BASE)this.v.calidad='custom';this.aplica()},
  aplica(){this.guardar();if(esc)esc.ajustar();this.revisa()},

  /* ---------- HDR ----------
     WebGL no sabe enseñar más que blanco: el juego se dibuja en un lienzo de 16 bits y
     cada cuadro se copia a otro de WebGPU, que sí puede pasar del blanco de la pantalla. */
  activo:false,fallo:'',disp:null,cv:null,cx:null,abre:null,
  puede:!LIGERO&&!!navigator.gpu,
  pantallaHDR(){return matchMedia('(dynamic-range: high)').matches},
  get tope(){return this.activo?this.v.pico:1}, // brillo máximo, en veces el blanco normal
  estadoHDR(){return!this.puede?'Not supported on this device.':this.fallo?'HDR could not start. The game keeps running in standard range.':!this.pantallaHDR()?(this.v.hdr?'Waiting for an HDR screen. ':'This screen is not in HDR mode. ')+'Turn on HDR in Windows with Windows + Alt + B.':this.activo?'HDR is active. Fire, magic and steel shine brighter than white.':this.v.hdr?'Starting HDR…':'Your screen is ready for HDR.'},
  async revisa(){
    const quiere=()=>this.v.hdr&&this.puede&&!this.fallo&&!!esc&&this.pantallaHDR();
    if(!quiere()){if(this.activo)this.apaga();return this.avisa()}
    if(this.activo)return this.avisa();
    try{await(this.abre=this.abre||this.prepara());if(quiere()&&!this.activo)this.enciende()}catch(e){this.falla(e)}
    this.avisa();
  },
  async prepara(){
    const a=await navigator.gpu.requestAdapter({powerPreference:'high-performance'});if(!a)throw Error('sin adaptador');
    const d=this.disp=await a.requestDevice();d.lost.then(()=>{if(this.disp!==d)return;this.disp=this.abre=null;if(this.activo)this.apaga();if(++this.perdidas<3)this.revisa();else this.falla('dispositivo perdido')});
    d.onuncapturederror=e=>this.falla(e.error.message);
    if(!this.cv){const c=this.cv=document.createElement('canvas');c.id='lienzoHdr';c.hidden=true;$('lienzo').after(c)}
    this.cx=this.cv.getContext('webgpu');
    this.cx.configure({device:d,format:'rgba16float',usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT,colorSpace:'srgb',toneMapping:{mode:'extended'},alphaMode:'opaque'});
    const c=this.cx.getConfiguration&&this.cx.getConfiguration();if(!c||!c.toneMapping||c.toneMapping.mode!=='extended')throw Error('sin rango extendido');
  },
  perdidas:0,
  enciende(){const g=esc.r.getContext();if(!g.drawingBufferStorage||!g.getExtension('EXT_color_buffer_float'))throw Error('sin lienzo de 16 bits');this.activo=true;this.lienzo();this.cv.hidden=false},
  apaga(){this.activo=false;if(this.cv)this.cv.hidden=true;this.lienzo()},
  falla(e){console.warn('HDR:',e);this.fallo=String(e);this.abre=null;if(this.activo)this.apaga();this.avisa()},
  // El lienzo de WebGL pierde sus 16 bits cada vez que cambia de tamaño
  lienzo(){
    if(!this.activo&&!this.hondo)return;const g=esc.r.getContext(),c=g.canvas;while(g.getError());
    g.drawingBufferStorage(this.activo?g.RGBA16F:g.RGBA8,c.width,c.height);this.hondo=this.activo;
    if(this.activo){if(g.getError())throw Error('el lienzo no acepta 16 bits');if(this.cv.width!==c.width||this.cv.height!==c.height){this.cv.width=c.width;this.cv.height=c.height}}
  },
  presenta(){
    if(!this.activo||!this.disp)return;const c=esc.r.domElement;
    try{this.disp.queue.copyExternalImageToTexture({source:c},{texture:this.cx.getCurrentTexture(),colorSpace:'srgb'},[c.width,c.height])}catch(e){this.falla(e)}
  },
  avisa(){if(J.menu&&J.menu.graficos)marcar(J.menu.i,true)},

  /* ---------- contador de rendimiento ---------- */
  cuenta:{n:0,t:0,peor:0},
  get tarjeta(){ // el nombre que da el navegador trae marca, códigos y versión de DirectX: aquí queda solo el modelo
    if(this.nombre)return this.nombre;const g=esc.r.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');let t=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER)||'');
    const m=t.match(/^ANGLE \(([^,]+), (.+), [^,]*\)$/);if(m)t=m[2];
    t=t.replace(/\(0x[\da-f]+\)|\((?:TM|R)\)|Direct3D.*|OpenGL ES.*|, or similar/gi,' ').replace(/\s+/g,' ').trim();
    return this.nombre=/swiftshader|basic render|llvmpipe/i.test(t)?'no graphics card (drawing with the processor)':t||'unknown graphics card';
  },
  mide(ms){
    const e=$('ritmo');if(e.hidden===this.v.ritmo){e.hidden=!this.v.ritmo;e.textContent='';this.cuenta={n:0,t:0,peor:0}}
    if(!this.v.ritmo||ms>1000)return;const c=this.cuenta;c.n++;c.t+=ms;c.peor=Math.max(c.peor,ms);if(c.t<500)return;
    const v=esc.r.domElement;e.innerHTML=`<b>${Math.round(c.n*1000/c.t)} FPS</b><span>slowest ${Math.round(c.peor)} ms</span><span>${v.width} x ${v.height}</span><span class="tarj"></span>`;e.lastChild.textContent=this.tarjeta;
    this.cuenta={n:0,t:0,peor:0};
  },

  /* ---------- menú ---------- */
  menu(volver,i=0){
    const v=this.v,nota=t=>()=>{$('menu').querySelector('.sub').textContent=typeof t==='function'?t():t},items=[];
    const fila=(nom,k,L,t,pon)=>{const n=items.length,j=L.findIndex(([x])=>x===v[k]);const da=d=>{const x=L[j<0?d>0?0:L.length-1:(j+d+L.length)%L.length][0];pon?pon(x):this.cambia(k,x);this.menu(volver,n)};
      items.push([nom,()=>da(1),nota(t),{v:j<0?k==='calidad'?'Custom':L[0][1]:L[j][1],da}])},si=[[true,'On'],[false,'Off']];
    fila('Quality','calidad',[['auto','Auto'],['low','Low'],['medium','Medium'],['high','High'],['ultra','Ultra']],()=>v.calidad==='auto'?'Looks its best and lowers the resolution by itself if the game slows down.':v.calidad==='custom'?'Your own mix of the settings below.':'Fixed quality. Choose Auto if the game slows down.',x=>this.nivel(x));
    fila('Art Style','estilo',[['classic','Classic'],['anime','Anime']],()=>v.estilo==='anime'?'Flat colors, ink outlines and painted skies.':'The look the game was made with. Anime repaints fighters and arenas.');
    fila('Resolution','res',[...(LIGERO?[[.5,'50%']]:[]),[.7,'70%'],[.85,'85%'],[1,'100%'],[1.25,'125%'],[1.5,'150%']],()=>{const c=esc.r.domElement;return`Now drawing at ${c.width} x ${c.height}. Above 100% is sharper and much heavier.`});
    fila('Antialiasing','aa',[[0,'Off'],[2,'2x'],[4,'4x'],...(LIGERO||esc.r.capabilities.maxSamples<8?[]:[[8,'8x']])],'Smooths the edges of characters and weapons.');
    fila('Shadows','sombra',[[1024,'Low'],[2048,'Medium'],...(LIGERO?[]:[[4096,'High']])],'Sharpness of the shadows.');
    if(!LIGERO)fila('Floor Reflections','reflejos',si,'Fighters reflected on wet and polished floors.');
    if(!LIGERO){
      const an=v.estilo==='anime'; // las mismas pasadas de la imagen hacen otra cosa en cada estilo
      if(an)fila('Ink Lines','rincones',si,'Ink where scenery and clothing fold or change shape.');else fila('Ambient Shadows','rincones',si,'Soft shadows in corners, folds and under everything that touches the floor.');
      if(an)fila('Brush Strokes','fondo',si,'Scenery looks painted by hand.');else fila('Background Blur','fondo',si,'Scenery far behind the fighters goes slightly out of focus.');
      if(!an)fila('Skin and Cloth','vivo',si,'Softer light on skin, and relief on cloth, leather and armor.');
    }
    fila('Glow','brillo',[[1,'Normal'],[.5,'Soft'],[0,'Off']],'Light that spills from fire, magic and hits.');
    if(v.estilo!=='anime')fila('Film Grain','grano',si,'A light texture over the whole picture.');
    fila('Camera Shake','temblor',[[1,'Full'],[.5,'Half'],[0,'Off']],'How much the camera shakes on heavy hits.');
    if(!LIGERO){
      fila('HDR','hdr',si,()=>this.estadoHDR(),x=>{this.fallo='';this.cambia('hdr',x)});
      if(v.hdr&&this.puede)fila('HDR Highlights','pico',[[2,'Low'],[3.2,'Medium'],[5,'High']],'Lower it if bright effects lose detail on your screen.');
    }
    fila('Performance Counter','ritmo',si,()=>`Shows frames per second, the slowest frame and the resolution. Drawing with: ${this.tarjeta}.`);
    items.push(['Back',volver,nota(' ')]);
    abrir('opciones',{titulo:'Graphics',sub:' ',clase:'velo ajustes',atras:volver,items});J.menu.graficos=true;marcar(i,true);
  }
};
Graficos.leer();
matchMedia('(dynamic-range: high)').addEventListener('change',()=>Graficos.revisa()); // al mover la ventana de pantalla o encender el HDR de Windows
