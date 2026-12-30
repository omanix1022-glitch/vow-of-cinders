// Fondos del estilo anime: cielos, nubes, montes y ciudades pintados al entrar en cada lugar, y la luz de cada uno.
const FondosAnime={
  azar(s){return()=>(s=s*16807%2147483647)/2147483647},
  lienzo(w,h,f){const c=document.createElement('canvas'),k=LIGERO?.4:.6,g=c.getContext('2d');c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);g.scale(k,k);f(g,w,h);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.onUpdate=()=>{c.width=c.height=1};return t}, // ya en la tarjeta, el lienzo sobra,
  // cúmulo de anime: bolas grandes con otras pequeñas encima; la luz se calcula punto a punto y se parte en tres tonos
  cumulo(g,x,y,w,h,p,r){
    const K=LIGERO?.4:.6,A=[],B=[];const n=9+Math.round(w/110);for(let i=0;i<n;i++){const u=(i+.5+(r()-.5)*.7)/n*2-1,cima=Math.pow(1-u*u,.75)*(.55+.45*Math.abs(Math.sin(u*3.4+x*.01+1.2)));for(let v=0;v<=cima;v+=.2+.12*r())A.push([x+u*w*.46+(r()-.5)*w*.07,y-v*h*.86,w*(.075+.075*r())*(1.05-.4*v)*(1.1-.5*Math.abs(u))])}
    for(const[a,b,s]of A){B.push([a,b,s,a,b,s]);for(let k=0;k<11;k++){const q=-Math.PI*(r()*1.16-.08),d=.62+.34*r();B.push([a+Math.cos(q)*s*d,b+Math.sin(q)*s*d,s*(.2+.24*r()),a,b,s])}}
    const X0=Math.floor((x-w*.75)*K),Y0=Math.floor((y-h*1.35)*K),W=Math.ceil(w*1.5*K),H=Math.ceil((h*1.35+w*.12)*K),Z=new Float32Array(W*H).fill(-1e9),N=new Float32Array(W*H),C=new Float32Array(W*H);
    const lx=p.lx,ly=-.8,m=Math.hypot(lx*.7,ly,.35),LX=lx*.7/m,LY=ly/m,LZ=.35/m;
    for(const[a,b,s,A1,B1,S1]of B){const cx=a*K-X0,cy=b*K-Y0,q=s*K,ax=A1*K-X0,ay=B1*K-Y0,aq=S1*K;
      for(let j=Math.max(0,Math.floor(cy-q));j<=Math.min(H-1,cy+q);j++)for(let i=Math.max(0,Math.floor(cx-q));i<=Math.min(W-1,cx+q);i++){const dx=(i-cx)/q,dy=(j-cy)/q,d=dx*dx+dy*dy;if(d>1)continue;const z=Math.sqrt(1-d),k=j*W+i,al=z*q+(q<aq?aq*.45:0)+cy*.5;C[k]=Math.max(C[k],Math.min(1,(1-Math.sqrt(d))*q));if(al<=Z[k])continue;Z[k]=al;
        const ex=(i-ax)/aq,ey=(j-ay)/aq;N[k]=.58*(dx*LX+dy*LY+z*LZ)+.42*(ex*LX+ey*LY+.4*LZ)+.34*(1-(j/K+Y0/K-(y-h))/h)-.12}}
    const c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d'),I=q.createImageData(W,H),D=I.data,R=p.map(z=>[1,3,5].map(k=>parseInt(z.substr(k,2),16))),ss=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
    for(let k=0;k<W*H;k++){if(!C[k])continue;const v=N[k],a=ss(.02,.09,v),b=ss(.3,.36,v),e=ss(.52,.58,v),Y=(Math.floor(k/W)+Y0)/K,f=ss(y-h*.4,y+w*.06,Y);for(let z=0;z<3;z++){let o=R[1][z]+(R[0][z]-R[1][z])*a;o+=(R[2][z]-o)*b;o+=(R[3][z]-o)*e;o+=(R[0][z]-o)*f*.8;D[k*4+z]=o}D[k*4+3]=255*C[k]*(1-ss(y-h*.02,y+w*.1,Y))}
    q.putImageData(I,0,0);g.imageSmoothingQuality='high';g.drawImage(c,X0/K,Y0/K,W/K,H/K);
  },
  cirros(g,x,y,w,c,r,n=9){g.lineCap='round';for(let i=0;i<n;i++){const a=x+(r()-.5)*w,b=y+(r()-.5)*w*.09,l=w*(.12+.3*r());g.strokeStyle=c;g.globalAlpha=.25+.5*r();g.lineWidth=2+r()*w*.012;g.beginPath();g.moveTo(a-l/2,b);g.quadraticCurveTo(a,b-l*.05,a+l/2,b-l*.02);g.stroke()}g.globalAlpha=1},
  sierra(g,W,H,y,amp,c0,c1,r,{dient=1,luz}={}){ // perfil de montes con caras de luz y de sombra
    const f=[...Array(5)].map((_,i)=>[r()*6,(1.6+i*2.3)*(.8+.4*r()),1/(1+i*1.15)]),P=[];for(let x=0;x<=W;x+=4){let v=0;for(const[a,k,q]of f)v+=q*(1-Math.abs(Math.sin(a+x/W*k*3.1))*1.3);P.push([x,y-amp*Math.max(-.3,v*.62)*dient])}
    const gr=g.createLinearGradient(0,y-amp*1.3,0,H);gr.addColorStop(0,c0);gr.addColorStop(1,c1);g.fillStyle=gr;g.beginPath();g.moveTo(0,H);for(const p of P)g.lineTo(...p);g.lineTo(W,H);g.fill();
    if(luz){g.fillStyle=luz;for(let i=6;i<P.length-26;i++){if(P[i][1]<P[i-5][1]&&P[i][1]<=P[i+5][1]&&P[i][1]<P[i-1][1]+.01){let j=i;g.beginPath();g.moveTo(...P[i]);while(j<P.length-1&&P[j+1][1]>=P[j][1]-.3&&j-i<60){j++;g.lineTo(...P[j])}const l=j-i;if(l<8)continue;for(let k=6;k>=0;k--)g.lineTo(P[i][0]+(P[j][0]-P[i][0])*k/7*(.5+.4*(k%2)),P[i][1]+(P[j][1]-P[i][1])*k/7+l*2.2*(.4+.6*(k%2))*(k/7));g.fill();i=j}}}
  },
  cielo(g,W,H,L){const q=g.createLinearGradient(0,0,0,H);for(const[a,c]of L)q.addColorStop(a,c);g.fillStyle=q;g.fillRect(0,0,W,H)},
  estrellas(g,W,H,n,r){for(let i=0;i<n;i++){const y=Math.pow(r(),1.5)*H*.8;g.fillStyle=['#fff','#cfe2ff','#ffe6f6'][i%3];g.globalAlpha=(.3+.7*r())*(1-y/H);g.beginPath();g.arc(r()*W,y,.9+Math.pow(r(),6)*4,0,7);g.fill()}g.globalAlpha=1},
  aurora(g,W,H,C,r,k){ // cortinas que ondean, más vivas abajo
    g.save();g.globalCompositeOperation='screen';C.forEach((c,i)=>{const y0=H*(.47+.06*i),f=r()*6;for(let x=0;x<W;x+=6){const u=x/W,a=k*(.4+.4*Math.sin(u*11+f)+.12*Math.sin(u*70+f));if(a<=.01)continue;
      const y=y0+Math.sin(u*9+f)*H*.07+Math.sin(u*23+f*2)*H*.02,l=H*(.2+.1*Math.sin(u*14+f*3)+.03*Math.sin(u*90+f)),q=g.createLinearGradient(0,y-l,0,y);q.addColorStop(0,c+'00');q.addColorStop(.82,c);q.addColorStop(1,c+'00');g.globalAlpha=Math.min(1,a);g.fillStyle=q;g.fillRect(x,y-l,6.2,l)}});g.restore()},
  luna(c,m,h){return this.lienzo(1024,1024,g=>{const q=g.createRadialGradient(512,512,200,512,512,512);q.addColorStop(0,h+'aa');q.addColorStop(.3,h+'44');q.addColorStop(1,h+'00');g.fillStyle=q;g.fillRect(0,0,1024,1024);g.fillStyle=c;g.beginPath();g.arc(512,512,230,0,7);g.fill();g.fillStyle=m;for(const[x,y,z]of[[440,450,52],[560,400,30],[590,560,64],[470,600,34],[400,540,20]]){g.beginPath();g.arc(x,y,z,0,7);g.fill()}})},
  pinos(g,W,H,y,n,alto,c0,c1,r){ // una franja de bosque: copas en picos dentados
    const q=g.createLinearGradient(0,y-alto,0,H);q.addColorStop(0,c0);q.addColorStop(1,c1);g.fillStyle=q;g.fillRect(0,y,W,H);
    for(let i=0;i<n;i++){const x=(i+r())*W/n,h=alto*(.45+.55*r()),b=y+20+r()*30,w=h*.24;g.beginPath();g.moveTo(x,b-h);for(const s of[1,-1]){const P=[];for(let k=1;k<=7;k++){const v=k/7;P.push([x+s*w*v*(.85+.3*r()),b-h*(1-v)],[x+s*w*v*.5,b-h*(1-v)-h*.02])}if(s<0)P.reverse();for(const p of P)g.lineTo(...p)}g.fill()}},
  tejados(g,W,H,y,n,alto,c0,c1,luz,r,torres){ // casas apretadas, con torres de aguja si hacen falta
    const q=g.createLinearGradient(0,y-alto,0,H);q.addColorStop(0,c0);q.addColorStop(1,c1);
    for(let i=0;i<n;i++){const x=(i+r()*.8)*W/n,w=W/n*(.8+.7*r()),t=torres&&r()<.4,h=t?alto*(.7+.4*r()):alto*(.2+.35*r()),a=t?w*.42:w;
      g.fillStyle=q;g.fillRect(x,y-h,a,H);g.beginPath();g.moveTo(x-a*.1,y-h);g.lineTo(x+a*(t?.5:.35+.3*r()),y-h-(t?a*1.7:a*.55));g.lineTo(x+a*1.1,y-h);g.fill();if(!t&&r()<.6)g.fillRect(x+a*.7,y-h-a*.5,a*.12,a*.5);
      g.fillStyle=luz;for(let k=0;k<4;k++)if(r()<.4){g.globalAlpha=.85;g.fillRect(x+a*(.15+.6*r()),y-h+20+r()*h*.7,a*.08+5,a*.12+8)}g.globalAlpha=1}
    g.fillStyle=q;g.fillRect(0,y,W,H)},
  plano(s,t,z,w,h,y,o={}){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:!!o.tr,fog:false,depthWrite:false}));m.position.set(o.x||0,y,z);m.renderOrder=o.ro??-20;m.userData.va=o.va||0;s.add(m);return m},
  lugares:{
    alba:{sol:[1.38,1.3,1.16],som:[.5,.62,.98],bor:[.55,.75,1],niebla:[0xbfe2f7,13,60],viv:1.5,gam:.72,gan:1.3,luz:[3,6,4],
      pinta(T,s){const r=T.azar(77);
        T.plano(s,T.lienzo(64,1024,(g,W,H)=>{const q=g.createLinearGradient(0,0,0,H);for(const[a,c]of[[0,'#1257c4'],[.3,'#2f86e4'],[.55,'#74bdf5'],[.75,'#c4e8fb'],[1,'#eef9ff']])q.addColorStop(a,c);g.fillStyle=q;g.fillRect(0,0,W,H)}),-59,150,46,8,{ro:-30});
        const p=['#a9cdf0','#8fb8e6','#dcedfb','#ffffff'];p.lx=1;
        T.plano(s,T.lienzo(4096,1400,(g,W,H)=>{T.cirros(g,900,170,1500,'#ffffff',r,12);T.cirros(g,3100,120,1300,'#ffffff',r,10)}),-58,120,41,8,{tr:1,va:.1,ro:-29});
        T.plano(s,T.lienzo(4096,1400,(g,W,H)=>{for(const[x,y,w,h]of[[700,1000,900,380],[1500,1060,700,240],[2950,1040,1500,860],[2350,1080,700,330],[3700,1080,800,420],[150,1080,600,260]])T.cumulo(g,x,y,w,h,p,r)}),-56,116,40,6.5,{tr:1,va:.16,ro:-28});
        T.plano(s,T.lienzo(4096,1000,(g,W,H)=>{T.sierra(g,W,H,430,300,'#7fb0e2','#cfeafa',r,{luz:'#b9dbf4'})}),-50,110,27,-1,{tr:1,ro:-27});
        T.plano(s,T.lienzo(4096,1000,(g,W,H)=>{T.sierra(g,W,H,560,260,'#4f8cc4','#b7def3',r,{luz:'#86bbdf'})}),-40,96,23,-2.5,{tr:1,ro:-26});
        T.plano(s,T.lienzo(4096,900,(g,W,H)=>{const q=['#cfe6f8','#b4d4f0','#eef7fe','#ffffff'];q.lx=1;for(let i=0;i<13;i++)T.cumulo(g,(i+.5)*W/13+(r()-.5)*120,640+r()*60,520,210+r()*150,q,r);g.fillStyle='#cfe6f8';g.fillRect(0,650,W,250)}),-30,80,17.5,-3.4,{tr:1,va:.1,ro:-25});
      }},
    sol:{sol:[1.5,1.12,.86],som:[.62,.42,.8],bor:[1.2,.6,.45],niebla:[0xf59a72,13,62],viv:1.35,gam:.78,gan:1.2,luz:[3.4,4.6,4.4],
      pinta(T,s){const r=T.azar(31);
        T.plano(s,T.lienzo(2048,1024,(g,W,H)=>{const q=g.createLinearGradient(0,0,0,H);for(const[a,c]of[[0,'#2b2468'],[.22,'#6a3a94'],[.42,'#d2568c'],[.6,'#ff8a63'],[.76,'#ffc56e'],[1,'#fff0b8']])q.addColorStop(a,c);g.fillStyle=q;g.fillRect(0,0,W,H);
          for(let i=0;i<150;i++){g.fillStyle='#fff';g.globalAlpha=r()*.8;g.beginPath();g.arc(r()*W,r()*230,.7+r()*1.2,0,7);g.fill()}g.globalAlpha=1}),-59,150,46,8,{ro:-30});
        T.plano(s,T.lienzo(1024,1024,(g)=>{const q=g.createRadialGradient(512,512,150,512,512,512);q.addColorStop(0,'#ffe9a8cc');q.addColorStop(.35,'#ffc27855');q.addColorStop(1,'#ff906000');g.fillStyle=q;g.fillRect(0,0,1024,1024);g.fillStyle='#fffbe2';g.beginPath();g.arc(512,512,190,0,7);g.fill()}),-58,30,30,4.4,{tr:1,x:4,ro:-29});
        const p=['#a8558f','#8a4488','#ee7f86','#ffd2a0'];p.lx=.6;
        T.plano(s,T.lienzo(4096,1400,(g)=>{T.cirros(g,1000,330,2000,'#ff9d8c',r,22);T.cirros(g,3000,420,2000,'#ffb58c',r,22);T.cirros(g,2100,200,2400,'#c8609c',r,18);for(const[x,y,w,h]of[[1150,1040,1200,560],[2300,1070,600,170],[3050,1040,1000,420]])T.cumulo(g,x,y,w,h,p,r)}),-56,116,40,6.5,{tr:1,va:.14,ro:-28});
        const mesa=(c0,c1,y,n,a)=>T.lienzo(4096,900,(g,W,H)=>{const q=g.createLinearGradient(0,y-a,0,H);q.addColorStop(0,c0);q.addColorStop(1,c1);g.fillStyle=q;g.fillRect(0,y,W,H);for(let i=0;i<n;i++){const x=(i+r())*W/n,w=150+r()*330,h=a*(.35+.65*r());g.beginPath();g.moveTo(x-w*.75,y+4);g.lineTo(x-w*.52,y-h*.35);g.lineTo(x-w*.45,y-h*.45);g.lineTo(x-w*.42,y-h);g.lineTo(x-w*.1,y-h*1.04);g.lineTo(x+w*.12,y-h*.97);g.lineTo(x+w*.4,y-h);g.lineTo(x+w*.45,y-h*.4);g.lineTo(x+w*.78,y+4);g.fill()}});
        T.plano(s,mesa('#ea8478','#ffb27e',420,9,250),-48,110,24,-1.6,{tr:1,ro:-27});
      }},
    trueno:{sol:[1.0,1.08,1.42],som:[.44,.4,.86],bor:[.55,.7,1.3],niebla:[0x3a3f96,14,60],viv:1.28,gam:.74,gan:1.2,luz:[-2.4,5,4.4],tin:1.5,rayo:1,
      pinta(T,s){const r=T.azar(5);
        T.plano(s,T.lienzo(4096,1254,(g,W,H)=>{const q=g.createLinearGradient(0,0,0,H);for(const[a,c]of[[0,'#0a1046'],[.35,'#1e2f8c'],[.6,'#4a55c0'],[.8,'#9a7cd8'],[1,'#f0a8d0']])q.addColorStop(a,c);g.fillStyle=q;g.fillRect(0,0,W,H);
          g.save();g.translate(W/2,H*.3);g.rotate(-.2);for(let i=0;i<150;i++){const x=(r()-.5)*W*1.1,y=(r()+r()+r()-1.5)*190,z=60+r()*150,k=g.createRadialGradient(x,y,0,x,y,z);k.addColorStop(0,r()<.5?'#7fb4ff1c':'#d49cff1a');k.addColorStop(1,'#7fa0ff00');g.fillStyle=k;g.fillRect(x-z,y-z,2*z,2*z)}g.restore();
          for(let i=0;i<1100;i++){const y=Math.pow(r(),1.5)*H*.75;g.fillStyle=['#fff','#cfe2ff','#ffe6f6'][i%3];g.globalAlpha=(.3+.7*r())*(1-y/H);g.beginPath();g.arc(r()*W,y,.8+Math.pow(r(),6)*4,0,7);g.fill()}g.globalAlpha=1}),-59,150,46,8,{ro:-30});
        T.plano(s,T.lienzo(1024,1024,(g)=>{const q=g.createRadialGradient(512,512,200,512,512,512);q.addColorStop(0,'#cfe4ff99');q.addColorStop(.3,'#9fc0ff40');q.addColorStop(1,'#80a0ff00');g.fillStyle=q;g.fillRect(0,0,1024,1024);g.fillStyle='#fdf8e4';g.beginPath();g.arc(512,512,230,0,7);g.fill();g.fillStyle='#e6dcd0';for(const[x,y,z]of[[440,450,52],[560,400,30],[590,560,64],[470,600,34],[400,540,20]]){g.beginPath();g.arc(x,y,z,0,7);g.fill()}}),-58,27,27,13.5,{tr:1,x:-7.5,ro:-29});
        const p=['#5a62c4','#474ab0','#8f92e6','#dcd6ff'];p.lx=-.7;
        T.plano(s,T.lienzo(4096,1400,(g)=>{for(const[x,y,w,h]of[[500,1060,1000,380],[1500,1090,900,300],[2600,1080,1000,420],[3550,1060,1200,560]])T.cumulo(g,x,y,w,h,p,r)}),-56,116,40,6.5,{tr:1,va:.14,ro:-28});
        T.plano(s,T.lienzo(4096,1000,(g,W,H)=>T.sierra(g,W,H,470,300,'#4046a4','#9f86d8',r,{luz:'#6a70cc'})),-46,104,25,-1.6,{tr:1,ro:-27});
        T.plano(s,T.lienzo(4096,900,(g,W,H)=>{const q=['#7a70cc','#6660be','#a79ae8','#e2d4ff'];q.lx=-.7;for(let i=0;i<13;i++)T.cumulo(g,(i+.5)*W/13+(r()-.5)*120,620+r()*60,520,170+r()*130,q,r);g.fillStyle='#7a70cc';g.fillRect(0,640,W,260)}),-30,80,17.5,-4,{tr:1,va:.1,ro:-25});
      }},
    umbria:{sol:[1.5,1.42,.96],som:[.34,.62,.66],bor:[.9,1.1,.6],niebla:[0xb6e6a8,9,30],viv:1.5,gam:.7,gan:1.25,luz:[5.4,4.6,1.6],
      pinta(T,s){const r=T.azar(19);
        T.plano(s,T.lienzo(4096,1254,(g,W,H)=>{const q=g.createLinearGradient(0,0,0,H);for(const[a,c]of[[0,'#4fae7c'],[.35,'#a5dd8e'],[.6,'#f2f8b8'],[.8,'#c9ec9c'],[1,'#7ec07a']])q.addColorStop(a,c);g.fillStyle=q;g.fillRect(0,0,W,H);
          for(let k=0;k<3;k++){const c=['#a9d99a','#77bd8c','#3f8f78'][k];for(let i=0;i<13+k*2;i++){const x=(i+r())*W/(13+k*2),w=(16+k*13)*(.7+.7*r()),l=(r()-.5)*60;g.fillStyle=c;g.beginPath();g.moveTo(x-w,H);g.quadraticCurveTo(x-w*.45,H*.7,x-w*.42+l,0);g.lineTo(x+w*.42+l,0);g.quadraticCurveTo(x+w*.45,H*.7,x+w,H);g.fill();
            for(let j=0;j<16;j++){const a=x+l*.8+(r()-.5)*420,b=r()*H*(.16+.05*k),z=30+r()*62;g.beginPath();g.arc(a,b,z,0,7);g.fill()}}
            for(let i=0;i<60;i++){const x=r()*W,z=40+r()*70;g.beginPath();g.arc(x,H*(.72+k*.06)+z*.5,z,0,7);g.fill()}g.fillRect(0,H*(.76+k*.06),W,H)}}),-34,84,26,4,{ro:-30});
      }},
    hielo:{sol:[1.02,1.16,1.45],som:[.36,.42,.86],bor:[.6,.95,1.5],niebla:[0x4a78c0,13,52],viv:1.4,gam:.74,gan:1.2,luz:[2.4,6,3.4],tin:1.2,
      pinta(T,s){const r=T.azar(41);
        T.plano(s,T.lienzo(4096,1254,(g,W,H)=>{T.cielo(g,W,H,[[0,'#0a1350'],[.35,'#17409a'],[.6,'#2f86c4'],[.78,'#7fd0e2'],[1,'#d8f4f4']]);T.aurora(g,W,H,['#58ffd0','#6fc8ff','#a98cff'],r,.55);T.estrellas(g,W,H,900,r)}),-59,150,46,8,{ro:-30});
        T.plano(s,T.luna('#f4fbff','#c4dcf0','#a8d8ff'),-58,25,25,12.5,{tr:1,x:3.5,ro:-29});
        const p=['#6f9fd8','#5684c8','#a9cdf0','#eaf6ff'];p.lx=.5;
        T.plano(s,T.lienzo(4096,1400,g=>{for(const[x,y,w,h]of[[400,1080,900,300],[1250,1100,800,250],[2900,1090,900,300],[3750,1070,900,380]])T.cumulo(g,x,y,w,h,p,r)}),-56,116,40,6,{tr:1,va:.12,ro:-28});
        T.plano(s,T.lienzo(4096,1000,(g,W,H)=>T.sierra(g,W,H,520,330,'#4a86cc','#bfe4f4',r,{luz:'#e2f4ff'})),-48,108,26,-1,{tr:1,ro:-27});
        T.plano(s,T.lienzo(4096,900,(g,W,H)=>{T.pinos(g,W,H,430,70,300,'#3f74b4','#a4d4ec',r);T.pinos(g,W,H,520,46,420,'#274f92','#86bfe4',r)}),-33,84,19,2.2,{tr:1,ro:-26});
      }},
    peste:{sol:[1.55,1.44,.92],som:[.4,.58,.66],bor:[.9,1.1,.45],niebla:[0xa9bf62,12,48],viv:1.35,gam:.74,gan:1.2,luz:[-3.2,5.4,4],tin:1.1,
      pinta(T,s){const r=T.azar(67);
        T.plano(s,T.lienzo(2048,1024,(g,W,H)=>T.cielo(g,W,H,[[0,'#1c4a4c'],[.3,'#3f8258'],[.55,'#9dbb4e'],[.75,'#f0dc6a'],[1,'#fff4b4']])),-59,150,46,8,{ro:-30});
        T.plano(s,T.luna('#fffce0','#f0e6a8','#fff0a0'),-58,21,21,10.5,{tr:1,x:3,ro:-29});
        const p=['#7a9a4c','#557c4c','#c4c45c','#fbf0a4'];p.lx=.7;
        T.plano(s,T.lienzo(4096,1400,g=>{T.cirros(g,1100,240,2000,'#cfd468',r,16);T.cirros(g,3000,330,2000,'#e8dc78',r,16);for(const[x,y,w,h]of[[500,1000,1100,480],[1500,1080,700,260],[2700,1080,700,280],[3500,1010,1200,560]])T.cumulo(g,x,y,w,h,p,r)}),-56,116,40,6.5,{tr:1,va:.14,ro:-28});
        T.plano(s,T.lienzo(4096,900,(g,W,H)=>{T.tejados(g,W,H,470,34,210,'#8ba452','#c8cc6c','#fff2a0',r);T.tejados(g,W,H,560,26,250,'#4c7048','#8ca454','#ffe98a',r)}),-34,86,20,1.2,{tr:1,ro:-26});
      }},
    torre:{sol:[1.12,1.16,1.3],som:[.36,.42,.76],bor:[.7,.9,1.35],niebla:[0x6d8cc4,14,60],viv:1.4,gam:.76,gan:1.2,luz:[3,5.6,4],tin:1.5,rayo:1,
      pinta(T,s){const r=T.azar(23);
        T.plano(s,T.lienzo(2048,1024,(g,W,H)=>T.cielo(g,W,H,[[0,'#142250'],[.32,'#2c4a8c'],[.58,'#6488c4'],[.76,'#b8cce4'],[1,'#fbeccc']])),-59,150,46,8,{ro:-30});
        const a=['#3f5a98','#2a3f78','#6a88c0','#a8c0e0'],b=['#7c96c4','#56709f','#c4d2e6','#fff4dc'];a.lx=b.lx=.6;
        T.plano(s,T.lienzo(4096,1400,g=>{for(let i=0;i<9;i++)T.cumulo(g,(i+.5)*4096/9+(r()-.5)*160,330+r()*90,760,300+r()*120,a,r)}),-57,120,42,9,{tr:1,va:.2,ro:-29});
        T.plano(s,T.lienzo(4096,1400,g=>{for(const[x,y,w,h]of[[350,1050,1100,520],[1500,1080,900,340],[2450,1040,1100,640],[3650,1070,1000,420]])T.cumulo(g,x,y,w,h,b,r)}),-56,116,40,5.5,{tr:1,va:.14,ro:-28});
        T.plano(s,T.lienzo(4096,1000,(g,W,H)=>{T.tejados(g,W,H,560,30,330,'#7e9ccc','#c4d2e4','#fff0c0',r,1);T.tejados(g,W,H,680,24,380,'#45629c','#9cb4d8','#ffe2a0',r,1)}),-42,100,25,-2,{tr:1,ro:-26});
      }},
    polilla:{sol:[1.2,1.2,1.42],som:[.4,.42,.86],bor:[.75,.85,1.4],niebla:[0x6a7fd0,13,58],viv:1.4,gam:.74,gan:1.2,luz:[-2.6,6,4],tin:1.1,
      pinta(T,s){const r=T.azar(13);
        T.plano(s,T.lienzo(4096,1254,(g,W,H)=>{T.cielo(g,W,H,[[0,'#141a5c'],[.3,'#2b3f9c'],[.55,'#5a72cc'],[.75,'#a892e0'],[1,'#f4c4e0']]);T.aurora(g,W,H,['#66ffd8','#8fb0ff','#ff9ce4'],r,.6);T.estrellas(g,W,H,700,r)}),-59,150,46,8,{ro:-30});
        const p=['#8a8cdc','#6c70cc','#c0b4f0','#ffe6f8'];p.lx=-.6;
        T.plano(s,T.lienzo(4096,1400,g=>{for(const[x,y,w,h]of[[500,1080,1000,360],[1450,1080,900,420],[2500,1090,800,260],[3500,1070,1200,460]])T.cumulo(g,x,y,w,h,p,r)}),-56,116,40,6,{tr:1,va:.13,ro:-28});
        T.plano(s,T.lienzo(4096,1000,(g,W,H)=>T.sierra(g,W,H,470,320,'#5a64c0','#b8a8ec',r,{luz:'#a4a8f0'})),-48,108,26,-1,{tr:1,ro:-27});
        T.plano(s,T.lienzo(4096,900,(g,W,H)=>{T.pinos(g,W,H,430,60,250,'#4a5cb4','#a49ce4',r);T.pinos(g,W,H,530,44,330,'#30468f','#7c84d0',r)}),-36,88,20,.6,{tr:1,ro:-26});
      }},
    // lugares cerrados: basta con su luz
    fuego:{sol:[1.62,1.2,.86],som:[.52,.33,.52],bor:[1.4,.7,.35],niebla:[0x7a3a2c,12,40],viv:1.42,gam:.72,gan:1.25,luz:[-3,5.4,4],tin:1.3,limpia:1},
    runa:{sol:[1.22,1.08,1.42],som:[.44,.34,.86],bor:[.9,.65,1.5],niebla:[0x4a3490,13,44],viv:1.45,gam:.72,gan:1.25,luz:[3,5.4,4.2],tin:1.3},
    fragua:{sol:[1.6,1.22,.9],som:[.46,.34,.64],bor:[1.4,.75,.4],niebla:[0x7c3c3a,13,44],viv:1.42,gam:.74,gan:1.22,luz:[3.2,5.4,4],tin:1.3}
  }
};
