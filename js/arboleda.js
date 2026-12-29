// Árboles y flores de js/modelos3d/arboles.js plantados en las arenas de bosque. Van al final de cada arena para no mover lo que ya estaba puesto

// n: especie. lista: [x, z, tamaño, giro, tono, y]. hoja, corteza: tinte; mece: cuánto se inclina la punta, en metros
function planta(s,t,n,tiempo,rafa,suelo,lista,{hoja=0xffffff,corteza=0xffffff,mece=.05,sombra=.1}={}){
  if(typeof ARBOLES==='undefined'||!lista.length)return[];
  const A=ARBOLES[n],alto=(A.tronco||A.hoja).tam[1],k=+(mece/(.09*alto*alto*lista[0][2])).toFixed(4),d=new THREE.Object3D(),c=new THREE.Color();
  const p=lista.map(([x,z,e,g,b=1,y=suelo(x,z)-.03])=>{d.position.set(x,y,z);d.rotation.set(0,g,0);d.scale.setScalar(e);d.updateMatrix();if(A.tronco)t.huella(x,z,alto*e*sombra,.6);return[d.matrix.clone(),b]});
  return Object.keys(A).map(q=>{const tr=q==='tronco',m=hojas('b_'+n+(tr?'c':''),tiempo,tr?corteza:hoja,k,rafa);if(tr){m.side=THREE.FrontSide;m.alphaTest=0;m.normalMap=TX['b_'+n+'c_n']}
    const g=new THREE.InstancedMesh(pieza3d(A[q]),m,p.length);p.forEach(([M,b],i)=>{g.setMatrixAt(i,M);g.setColorAt(i,c.setScalar(b))});g.frustumCulled=false;g.receiveShadow=true;s.add(g);return g});
}
// Matas de flores: cada grupo es [x, z, cuántas, radio]
function macizo(suelo,grupos,e0,e1,k0=.7,k1=1.1){const L=[];for(const[x,z,n,r]of grupos)for(let i=0;i<(LIGERO?Math.ceil(n/3):n);i++){const a=rnd()*6.28,q=Math.sqrt(rnd())*r,X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q*.5;L.push([X,Z,rr(e0,e1),rnd()*6.3,rr(k0,k1),suelo(X,Z)-.02])}return L}
const cerca2=(L,n)=>LIGERO?L.slice(0,n):L;

function arboledaHielo(s,t,tiempo){
  const r={value:0};
  planta(s,t,'picea',tiempo,r,lomas,cerca2([[-4,-7.8,.5,.4],[7,-6.6,.46,2.1],[-5.5,-4.7,.24,1],[9.9,-6.4,.56,3],[-10.8,-5.6,.5,5],[-7.4,-11.6,.8,2],[8.4,-11.8,.85,4],[-3.1,-12.6,.72,1.4],[12,-9.4,.8,.6]],2),{hoja:0x9fbccb,corteza:0x6d7c86});
  planta(s,t,'abedul',tiempo,r,lomas,cerca2([[-2.5,-6,.4,.7],[8.4,-4.9,.42,2.4],[3.3,-8.2,.5,4],[-9.4,-7,.52,1.2]],1),{corteza:0x9db4c2,mece:.03});
}
function arboledaUmbria(s,t,tiempo,rafa){
  planta(s,t,'haya',tiempo,rafa,loma,cerca2([[-4.3,-6.4,.3,.5,.9],[5.2,-6.2,.34,2.2,1],[-9.3,-5.4,.34,4,.9],[9.4,-6.2,.38,1,.9]],2),{hoja:0xb4c060,corteza:0x8a8a72,mece:.06});
  planta(s,t,'jacinto',tiempo,rafa,loma,macizo(loma,[[-2.6,-2.3,20,.8],[3.6,-2.7,24,1],[-6.4,-2.6,22,1],[7.4,-2.4,20,.9],[.6,-4.2,18,1.1],[-8.9,-2.2,12,.7]],.7,1.15,.55,.9),{hoja:0xc8ccf0,mece:.02});
  planta(s,t,'dedalera',tiempo,rafa,loma,macizo(loma,[[-3.7,-3.4,6,.5],[5.1,-3.5,7,.6],[-7.6,-3.5,6,.6],[8.7,-3.4,5,.5],[1.9,-4.6,5,.5]],.36,.58,.5,.8),{hoja:0xe0d0d8,mece:.03});
}
function arboledaTrueno(s,t,tiempo,rafa){
  const y=()=>0;
  planta(s,t,'arce',tiempo,rafa,y,cerca2([[8.9,-4.6,.42,.5],[-9.7,-4.2,.44,2.4],[2.9,-7.6,.44,1.1]],2),{hoja:0xe0503c,corteza:0x8c7c8c,mece:.08});
  planta(s,t,'pino',tiempo,rafa,y,cerca2([[-4.1,-8.6,.6,2.6],[7,-8,.7,2]],1),{hoja:0xb8d0b8,corteza:0x9c8894,mece:.03});
}
function arboledaPolilla(s,t,tiempo,rafa){
  planta(s,t,'glicina',tiempo,rafa,altozano,cerca2([[-3.4,-7.8,.5,.4],[9.8,-5.4,.46,2.6],[-9.9,-6,.5,1.5]],1),{hoja:0xc4d4ff,corteza:0x9098ac,mece:.08});
  planta(s,t,'jacinto',tiempo,rafa,altozano,macizo(altozano,[[-2.2,-2.4,18,.8],[3.9,-2.5,20,.9],[-6.3,-2.7,18,.9],[7.2,-2.6,18,.8]],.65,1.05),{hoja:0xd8e4ff,mece:.02});
}
