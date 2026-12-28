// Datos de los personajes: velocidad, poses y golpes. Aquí se ajusta el balance.
//
// Tiempos en cuadros (60 = 1 segundo): st = preparación, ac = cuadros que pegan, rc = recuperación.
// box = zona de golpe [x inicial, x final, y inicial, y final] en metros, hacia delante del personaje.
// proy = lo que lanza (onda, glifo, sello, bala, frasco). ven = cuadros de veneno. tp = cuadro en que reaparece.
// corre = rapidez al correr.
// lvl: m = medio, l = bajo (se bloquea agachado), h = por arriba (se bloquea de pie).
// hs / bs = cuadros que el rival queda aturdido al recibir / al bloquear. kb = empuje.
// k = poses clave [cuadro, cambios respecto a la postura base].
//
// Poses, mirando hacia +z: hy/hz cadera, lp inclinación del torso, tw giro, hp/hd cabeza,
// R/L manos respecto a la cadera, FR/FL pies, S dirección de la espada, rx/ry caída del cuerpo, j mandíbula.

const DATOS={
kaelor:{
  nombre:'Kaelor',titulo:'The Oath of Ash',color:'#e0762f',luz:0xff7a2a,
  vida:93,ancho:.33,alto:1.9,altoAg:1.3,cam:.042,corre:.084,atras:.034,salto:.135,saltoX:.05,
  poses:{
    stand:{hy:.94,hz:0,lp:.1,tw:-.45,ro:0,hp:.05,hd:.35,R:[-.3,.1,.14],L:[.2,.32,.38],FR:[-.16,.1,-.28],FL:[.13,.1,.26],S:[.05,.5,.85],rx:0,ry:0,j:0},
    crouch:{hy:.6,lp:.32,hp:-.15,R:[-.3,.14,.2],FR:[-.2,.1,-.34],FL:[.16,.1,.3],S:[.05,.35,.92]},
    air:{lp:.2,FR:[-.15,.42,-.22],FL:[.13,.52,.2],R:[-.35,.35,.1],S:[-.1,.75,.5]},
    run:{lp:.55,hy:.84,hz:.1,R:[-.38,.1,-.2],S:[-.1,-.1,-.9],FR:[-.15,.16,-.5],FL:[.13,.1,.4]},
    back:{lp:-.2,hy:.88,hz:-.1,FR:[-.15,.1,-.45],FL:[.13,.16,.3]},
    block:{lp:-.06,tw:-.2,hz:-.05,R:[-.1,.42,.42],L:[.14,.4,.44],S:[.22,.95,-.12],hp:.15},
    blockc:{hy:.6,lp:.1,tw:-.2,R:[-.1,.36,.42],L:[.14,.34,.44],S:[.22,.95,-.12],FR:[-.2,.1,-.34],FL:[.16,.1,.3],hp:.15},
    hit:{lp:-.38,hz:-.12,tw:-.7,hp:-.45,R:[-.48,.12,-.05],L:[.4,.18,.15],S:[-.3,.2,.8]},
    hitc:{hy:.62,lp:.7,hz:-.12,hp:.4,R:[-.4,-.05,.25],L:[.3,-.05,.3],FR:[-.2,.1,-.34],FL:[.16,.1,.3],S:[-.4,-.1,.8]},
    launch:{rx:-1.05,ry:.05,lp:.35,hp:-.3,R:[-.5,.4,.3],L:[.42,.4,.35],FR:[-.2,.2,.35],FL:[.15,.35,.45],S:[-.6,.5,.4]},
    down:{rx:-1.5,ry:-.84,lp:0,tw:0,hd:.2,hp:0,R:[-.5,.3,-.02],L:[.5,.35,.02],FR:[-.24,.1,.05],FL:[.2,.12,.12],S:[-.85,-.4,-.05]},
    getup:{hy:.5,lp:.6,hz:-.05,hp:-.3,R:[-.34,-.05,.35],S:[-.2,-.35,.6],FR:[-.2,.1,-.36],FL:[.16,.1,.3]},
    win:{tw:-.7,hp:-.2,lp:-.08,R:[-.36,.82,.14],S:[-.05,1,.12],L:[.38,.1,.18],FR:[-.2,.1,-.14],FL:[.18,.1,.14],hd:.1},
    thrown:{rx:-.25,ry:.25,lp:-.2,hp:-.4,R:[-.4,.3,.3],L:[.3,.4,.35],FR:[-.12,.2,-.1],FL:[.12,.25,.05]},
  },
  golpes:{
    LP:{st:5,ac:3,rc:9,dmg:4,box:[.2,1.05,1.1,1.6],hs:16,bs:11,kb:.05,el:'golpe',
      k:[[3,{L:[.1,.42,.1],tw:-.2}],[5,{L:[.02,.47,.82],tw:-.85,lp:.18,hz:.1}],[8,{L:[.02,.47,.82],tw:-.85,lp:.18,hz:.1}]]},
    HP:{st:12,ac:4,rc:19,dmg:10,box:[.2,1.95,.5,1.95],hs:22,bs:16,kb:.09,el:'corte',tr:'S',
      k:[[7,{R:[-.25,.85,-.1],S:[.05,.65,-.75],tw:-.95,lp:-.12,hz:-.08}],[11,{R:[-.15,.88,.3],S:[0,.85,.5],tw:-.3,lp:.15}],[14,{R:[-.02,.2,.55],S:[0,-.25,1],tw:.25,lp:.5,hz:.18,FL:[.13,.1,.46]}],[20,{R:[.02,.06,.5],S:[.1,-.62,.75],tw:.3,lp:.55,hz:.18,FL:[.13,.1,.46]}]]},
    LK:{st:6,ac:3,rc:10,dmg:4,box:[.2,1.05,.3,.9],hs:15,bs:11,kb:.05,el:'golpe',
      k:[[3,{FR:[-.12,.45,.15],R:[-.36,.18,.03],S:[-.2,.95,.1]}],[6,{FR:[-.05,.62,.88],lp:-.16,hz:.06,R:[-.4,.2,-.05],S:[-.35,.85,-.45]}],[9,{FR:[-.05,.62,.88],lp:-.16,hz:.06,R:[-.4,.2,-.05],S:[-.35,.85,-.45]}],[14,{FR:[-.12,.3,.1],R:[-.36,.15,.05],S:[-.15,.85,.3]}]]},
    HK:{st:10,ac:4,rc:18,dmg:8,box:[.2,1.25,.8,1.6],hs:21,bs:15,kb:.12,el:'golpe',
      k:[[6,{FR:[-.12,.75,.2],lp:-.15,R:[-.38,.2,0],S:[-.25,.95,0]}],[10,{FR:[-.03,1.18,.95],lp:-.5,hz:.12,hy:.96,R:[-.42,.22,-.12],S:[-.35,.7,-.7]}],[14,{FR:[-.03,1.18,.95],lp:-.5,hz:.12,hy:.96,R:[-.42,.22,-.12],S:[-.35,.7,-.7]}],[22,{FR:[-.12,.4,.15],R:[-.36,.16,.04],S:[-.15,.85,.3]}]]},
    cLP:{st:5,ac:3,rc:9,dmg:3,box:[.2,1.05,.6,1.1],hs:15,bs:11,kb:.045,el:'corte',
      k:[[3,{L:[.1,.3,.1]}],[5,{L:[.02,.34,.82],tw:-.8,lp:.38}],[8,{L:[.02,.34,.82],tw:-.8,lp:.38}]]},
    cHP:{st:8,ac:5,rc:22,dmg:9,box:[0,1.15,1.1,2.6],hs:24,bs:15,kb:.05,launch:.118,aire:1,el:'corte',tr:'S',
      k:[[5,{R:[-.3,-.1,.1],S:[0,-.45,.8],lp:.5}],[8,{R:[-.12,.35,.6],S:[0,.45,.95],hy:.75,lp:.2}],[11,{R:[-.12,.95,.32],S:[0,1,.12],hy:.92,lp:-.1}],[17,{R:[-.15,.92,.1],S:[0,.9,-.4],hy:.92,lp:-.15}]]},
    cLK:{st:6,ac:3,rc:10,dmg:3,box:[.2,1.05,0,.4],lvl:'l',hs:15,bs:11,kb:.045,el:'golpe',
      k:[[3,{FR:[-.15,.2,.2]}],[6,{FR:[-.05,.14,.88],lp:.05}],[9,{FR:[-.05,.14,.88],lp:.05}]]},
    cHK:{st:10,ac:4,rc:23,dmg:8,box:[.2,1.75,0,.45],lvl:'l',hs:20,bs:14,kb:.05,cae:1,el:'golpe',
      k:[[6,{R:[-.5,-.02,.1],S:[-.9,-.25,.25],tw:-.9,lp:.45}],[10,{R:[-.25,-.12,.5],S:[-.3,-.24,1],tw:.1,lp:.65,hy:.55}],[13,{R:[.12,-.1,.45],S:[.55,-.22,.8],tw:.5,lp:.65,hy:.55}]]},
    jL:{st:5,ac:9,rc:4,dmg:5,box:[0,1,.35,1.1],lvl:'h',hs:16,bs:12,kb:.05,el:'corte',
      k:[[5,{FR:[-.05,.45,.75],lp:.25}],[14,{FR:[-.05,.45,.75],lp:.25}]]},
    jH:{st:9,ac:6,rc:6,dmg:9,box:[0,1.6,.1,1.5],lvl:'h',hs:21,bs:15,kb:.07,el:'corte',tr:'S',
      k:[[5,{R:[-.2,.9,-.05],S:[0,.6,-.8],lp:-.15}],[9,{R:[-.1,.6,.5],S:[0,.35,1],lp:.3}],[13,{R:[-.05,.1,.5],S:[0,-.7,.7],lp:.6}],[18,{R:[-.05,.05,.4],S:[0,-.8,.5],lp:.6}]]},
    TH:{agarre:1,st:5,ac:2,rc:22,dmg:12,alc:.95,gt:46,gr:24,sep:.75,
      k:[[5,{L:[.0,.45,.75],R:[-.3,.3,.4],lp:.25,hz:.1}],[10,{L:[.0,.45,.75],lp:.25,hz:.1}]],
      gk:[[4,{L:[0,.5,.7],R:[-.35,.1,-.1],S:[-.1,-.1,-.9],tw:-.7}],[14,{L:[0,.62,.62],R:[-.4,.2,-.25],S:[-.1,.1,-1],tw:-1}],[22,{L:[0,.5,.75],tw:-.9}],[25,{L:[.1,.35,.55],R:[-.15,.3,.6],S:[0,.1,1],tw:.4,lp:.35,hz:.2}],[34,{R:[-.15,.3,.6],S:[0,.1,1],tw:.4,lp:.35,hz:.2}]]},
    ola:{esp:1,st:14,ac:2,rc:27,dmg:9,sinCaja:1,proy:{en:14,vL:.06,vH:.09,box:[-.28,.28,0,.95],vida:150},hs:21,bs:16,kb:.1,el:'fuego',tr:'S',
      k:[[8,{R:[-.45,.05,-.3],S:[-.15,-.3,-.95],tw:-.9,lp:.3,hy:.84}],[13,{R:[-.2,-.05,.45],S:[0,-.3,1],tw:.2,lp:.45,hy:.8,hz:.12}],[17,{R:[-.05,.6,.5],S:[.1,.75,.7],tw:.4,lp:.12,hz:.15,FL:[.13,.1,.44]}],[32,{R:[-.05,.55,.45],S:[.1,.8,.6],tw:.3,hz:.12,FL:[.13,.1,.44]}]]},
    colmillo:{esp:1,st:5,ac:12,rc:0,cae:1,dmg:12,box:[-.1,1.2,.5,2.7],hs:24,bs:17,kb:.06,launch:.11,aire:1,el:'fuego',tr:'S',inv:[0,8],salta:{t:5,vy:.115,vyH:.14,vx:.022},rcSuelo:18,
      k:[[3,{hy:.62,R:[-.35,-.1,.0],S:[0,-.6,.6],lp:.45}],[6,{R:[-.12,.35,.6],S:[0,.4,1],lp:.1}],[10,{R:[-.12,1,.25],S:[0,1,.08],lp:-.15,FR:[-.14,.15,-.25],FL:[.12,.55,.25],tw:.3}],[26,{R:[-.2,.95,.0],S:[0,.8,-.6],lp:-.15,FR:[-.14,.2,-.25],FL:[.12,.5,.2],tw:.3}]]},
    paso:{esp:1,st:20,ac:4,rc:17,dmg:10,box:[.1,1.75,.2,2],lvl:'h',hs:23,bs:15,kb:.08,el:'fuego',tr:'S',mueve:[[3,16,.085,.125]],estela:1,
      k:[[4,{hy:.72,lp:.6,R:[-.4,.1,-.25],S:[-.1,-.1,-1],FR:[-.15,.14,-.5],FL:[.13,.1,.4]}],[14,{hy:.76,lp:.5,R:[-.38,.3,-.25],S:[-.1,.2,-1],FR:[-.15,.1,.35],FL:[.13,.16,-.4]}],[18,{hy:.98,R:[-.15,.95,-.05],S:[0,.7,-.7],lp:-.15}],[22,{R:[0,.15,.55],S:[0,-.35,1],lp:.55,hy:.82,hz:.15}],[30,{R:[0,.02,.5],S:[0,-.55,.85],lp:.6,hy:.82,hz:.15}]]},
    super:{esp:1,sup:1,st:12,ac:20,rc:30,dmg:34,golpesEn:[12,17,22,27],box:[0,4.2,0,2.4],hs:30,bs:22,kb:.05,cae:1,aire:1,inv:[0,16],el:'fuego',tr:'S',pausa:52,pausaEn:4,
      k:[[4,{R:[-.2,.92,.05],S:[0,1,.02],lp:-.12,hp:-.25,L:[.05,.85,.15]}],[9,{R:[-.2,.95,-.1],S:[0,.7,-.75],lp:-.25,L:[.0,.85,.0]}],[13,{R:[0,.1,.6],S:[0,-.35,1],lp:.65,hy:.76,hz:.22,FL:[.13,.1,.5],L:[.08,.1,.5]}],[42,{R:[0,.02,.55],S:[0,-.45,.9],lp:.65,hy:.74,hz:.22,FL:[.13,.1,.5],L:[.08,.05,.45]}]]},
  },
  especiales:[
    {mov:'236236',b:'HP',id:'super',nombre:'Oathbreaker',ver:'↓ ↘ → ↓ ↘ → + Y',nota:'Super. Needs a full meter.'},
    {mov:'623',b:'P',id:'colmillo',nombre:'Rising Fang',ver:'→ ↓ ↘ + X / Y',nota:'Punishes jumps.'},
    {mov:'236',b:'P',id:'ola',nombre:'Ash Wave',ver:'↓ ↘ → + X / Y',nota:'Fire along the ground.'},
    {mov:'214',b:'K',id:'paso',nombre:'Ember Step',ver:'↓ ↙ ← + A / B',nota:'Moves forward and hits overhead.'},
  ],
  mecanica:['Ember','Land three specials to make the sword red-hot: more damage and reach, but less defense.'],
},
vornak:{
  nombre:'Vornak',titulo:'The Pale Horned One',color:'#4fb6c6',luz:0x66dcff,
  vida:116,ancho:.4,alto:2.25,altoAg:1.6,cam:.033,corre:.07,atras:.027,salto:.128,saltoX:.046,
  poses:{
    stand:{hy:1.03,hz:-.1,lp:.12,tw:-.3,ro:0,hp:.2,hd:.2,R:[-.38,.3,.62],L:[.36,.12,.5],FR:[-.24,.08,-.26],FL:[.22,.08,.24],rx:0,ry:0,j:.25},
    crouch:{hy:.72,lp:.4,hp:-.1,R:[-.4,.12,.62],L:[.38,-.02,.55],FR:[-.28,.08,-.3],FL:[.26,.08,.3]},
    air:{lp:.25,FR:[-.24,.42,-.25],FL:[.22,.5,.12],R:[-.5,.75,.45],L:[.5,.7,.4],j:.6},
    run:{lp:.6,hy:.88,hz:.05,R:[-.4,-.1,.5],L:[.38,-.1,.3],FR:[-.24,.14,-.5],FL:[.22,.08,.4]},
    back:{lp:-.12,hy:.96,hz:-.2,FR:[-.24,.08,-.45],FL:[.22,.16,.25]},
    block:{lp:.02,tw:0,hz:-.14,hp:.5,R:[-.12,.68,.55],L:[.12,.62,.6]},
    blockc:{hy:.72,lp:.3,tw:0,hp:.4,R:[-.12,.55,.6],L:[.12,.5,.65],FR:[-.28,.08,-.3],FL:[.26,.08,.3]},
    hit:{lp:-.32,hz:-.24,tw:-.6,hp:-.45,R:[-.65,.35,.2],L:[.55,.3,.3],j:.8},
    hitc:{hy:.76,lp:.65,hz:-.22,hp:.5,R:[-.5,-.15,.4],L:[.45,-.15,.45],j:.7,FR:[-.28,.08,-.3],FL:[.26,.08,.3]},
    launch:{rx:-1.05,ry:.05,lp:.35,hp:-.4,R:[-.6,.7,.4],L:[.55,.7,.5],FR:[-.24,.25,.35],FL:[.22,.35,.45],j:.9},
    down:{rx:-1.5,ry:-.82,lp:-.15,tw:0,hd:.35,hp:-.35,R:[-.75,.5,.0],L:[.7,.45,.05],FR:[-.3,.1,.1],FL:[.28,.12,.2],j:.5},
    getup:{hy:.62,lp:.7,hz:-.1,hp:-.4,R:[-.4,-.2,.6],L:[.38,-.2,.55],FR:[-.28,.08,-.32],FL:[.26,.08,.3]},
    win:{tw:-.4,lp:-.22,hp:-.55,R:[-.75,.85,.35],L:[.7,.8,.4],j:1,FR:[-.3,.08,-.15],FL:[.28,.08,.15]},
    thrown:{rx:-.2,ry:.12,lp:-.15,hp:-.5,R:[-.5,.6,.5],L:[.45,.6,.5],FR:[-.2,.15,-.1],FL:[.2,.2,.05],j:.9},
  },
  golpes:{
    LP:{st:6,ac:3,rc:10,dmg:5,garra:1,box:[.2,1.4,1.1,1.75],hs:16,bs:11,kb:.05,el:'garra',tr:'R',
      k:[[3,{R:[-.4,.6,.2],tw:-.6}],[6,{R:[-.05,.62,1.1],tw:.4,lp:.3,hz:.02}],[9,{R:[.05,.58,1.1],tw:.45,lp:.3,hz:.02}]]},
    HP:{st:14,ac:4,rc:21,dmg:12,garra:1,box:[.2,1.65,.5,2.1],hs:23,bs:16,kb:.1,el:'garra',tr:'R',
      k:[[9,{R:[-.65,1.15,-.05],tw:-.9,lp:-.18,hz:-.2,j:.8,L:[.35,.3,.6]}],[13,{R:[-.3,1.15,.75],tw:0,lp:.2}],[16,{R:[.15,.05,1.05],tw:.65,lp:.6,hz:.08,FL:[.22,.08,.45]}],[23,{R:[.35,-.2,.75],tw:.7,lp:.62,hz:.08,FL:[.22,.08,.45]}]]},
    LK:{st:7,ac:3,rc:11,dmg:5,box:[.2,1.15,.3,1],hs:16,bs:11,kb:.055,el:'golpe',
      k:[[4,{FR:[-.2,.5,.2]}],[7,{FR:[-.1,.65,.85],lp:-.08}],[10,{FR:[-.1,.65,.85],lp:-.08}],[15,{FR:[-.2,.3,.1]}]]},
    HK:{st:12,ac:5,rc:20,dmg:10,box:[.2,1.5,.8,2],hs:22,bs:16,kb:.13,el:'golpe',tr:'H',
      k:[[8,{lp:-.2,hz:-.28,hp:.2,R:[-.6,.2,-.1],L:[.55,.2,-.05]}],[12,{lp:.95,hz:.18,hp:.55,R:[-.55,.1,-.1],L:[.5,.1,-.1],hy:.94,FL:[.22,.08,.5]}],[17,{lp:.95,hz:.2,hp:.35,R:[-.55,.1,-.1],L:[.5,.1,-.1],hy:.94,FL:[.22,.08,.5]}],[22,{lp:.6,hz:.05,hp:-.2}]]},
    cLP:{st:6,ac:3,rc:10,dmg:4,garra:1,box:[.2,1.35,.5,1.2],hs:15,bs:11,kb:.045,el:'garra',tr:'R',
      k:[[3,{R:[-.4,.3,.2],tw:-.6}],[6,{R:[-.05,.3,1.1],tw:.35,lp:.55}],[9,{R:[.05,.25,1.1],tw:.4,lp:.55}]]},
    cHP:{st:9,ac:5,rc:24,dmg:11,box:[-.1,1.15,1.2,2.9],hs:24,bs:15,kb:.05,launch:.118,aire:1,el:'garra',tr:'R',
      k:[[5,{lp:.85,hp:.75,hy:.64}],[9,{lp:-.05,hp:.1,hy:1.02,j:.9,R:[-.6,.0,.1],L:[.55,0,.1]}],[13,{lp:-.3,hp:-.35,hy:1.08,j:1,R:[-.6,.0,-.1],L:[.55,0,-.1]}],[20,{lp:-.25,hp:-.3,hy:1.05}]]},
    cLK:{st:7,ac:3,rc:11,dmg:4,box:[.2,1.15,0,.4],lvl:'l',hs:15,bs:11,kb:.045,el:'golpe',
      k:[[4,{FR:[-.24,.2,.2]}],[7,{FR:[-.12,.13,.88],lp:.15}],[10,{FR:[-.12,.13,.88],lp:.15}]]},
    cHK:{st:12,ac:4,rc:24,dmg:9,garra:1,box:[.2,1.6,0,.5],lvl:'l',hs:20,bs:14,kb:.05,cae:1,el:'garra',tr:'R',
      k:[[8,{R:[-.85,-.1,.1],tw:-.9,lp:.55}],[12,{R:[-.2,-.45,.95],tw:.2,lp:.95,hy:.66}],[15,{R:[.4,-.42,.8],tw:.7,lp:.95,hy:.66}]]},
    jL:{st:6,ac:9,rc:4,dmg:6,garra:1,box:[0,1.2,.5,1.5],lvl:'h',hs:16,bs:12,kb:.05,el:'garra',tr:'R',
      k:[[6,{R:[-.1,.3,.95],lp:.45}],[15,{R:[-.05,.1,.95],lp:.5}]]},
    jH:{st:10,ac:7,rc:6,dmg:11,garra:1,box:[0,1.35,.1,1.6],lvl:'h',hs:22,bs:15,kb:.08,el:'garra',tr:'R',
      k:[[6,{R:[-.4,1.2,.1],L:[.4,1.2,.1],lp:-.2,j:1}],[10,{R:[-.2,.9,.8],L:[.2,.9,.8],lp:.3}],[14,{R:[-.1,-.1,.85],L:[.1,-.1,.85],lp:.75}],[20,{R:[-.1,-.2,.7],L:[.1,-.2,.7],lp:.75}]]},
    TH:{agarre:1,st:6,ac:2,rc:24,dmg:13,alc:1.05,gt:48,gr:26,sep:.95,
      k:[[6,{R:[-.1,.6,.95],L:[.12,.6,.95],lp:.3}],[11,{R:[-.1,.6,.95],L:[.12,.6,.95],lp:.3}]],
      gk:[[5,{R:[-.12,.65,.85],L:[.14,.65,.85],hp:.1}],[16,{R:[-.12,.85,.75],L:[.14,.85,.75],lp:-.15,j:1,hp:-.1}],[24,{R:[-.12,.75,.8],L:[.14,.75,.8],lp:0,j:1}],[27,{R:[-.3,.1,1],L:[.3,.1,1],lp:.7,hp:.4,j:.3}],[38,{R:[-.3,.05,.9],L:[.3,.05,.9],lp:.6}]]},
    zarpa:{esp:1,st:15,ac:12,rc:0,dmg:11,garra:1,box:[0,1.45,.2,1.9],hs:24,bs:17,kb:.08,cae:1,el:'hielo',tr:'R',salta:{t:8,vy:.075,vyH:.088,vx:.075,vxH:.1},rcSuelo:14,
      k:[[6,{hy:.7,lp:.55,R:[-.55,.3,-.1],L:[.4,0,.5]}],[13,{R:[-.4,1.2,.35],L:[.35,.9,.6],lp:-.05,j:1,FR:[-.24,.35,-.4],FL:[.22,.5,.15]}],[18,{R:[0,.1,1.05],L:[.3,.2,.6],lp:.6,j:1,FR:[-.24,.3,-.45],FL:[.22,.4,.2]}],[30,{R:[.1,-.05,.9],lp:.6,FR:[-.24,.25,-.3],FL:[.22,.3,.25]}]]},
    embestida:{esp:1,st:14,ac:18,rc:22,dmg:13,box:[0,1.4,.4,2.1],hs:24,bs:17,kb:.12,cae:1,el:'hielo',tr:'H',arm:[3,30],mueve:[[12,32,.08,.115]],
      k:[[8,{lp:.35,hz:-.32,hp:.5,R:[-.6,.0,-.2],L:[.55,.0,-.2],hy:.9}],[14,{lp:1.0,hz:.12,hp:.6,R:[-.55,.05,-.25],L:[.5,.05,-.25],hy:.88,correr:1}],[32,{lp:1.0,hz:.12,hp:.6,R:[-.55,.05,-.25],L:[.5,.05,-.25],hy:.88,correr:1}],[40,{lp:.6,hp:0,hy:.9}]]},
    abrazo:{esp:1,agarre:1,cmd:1,st:7,ac:3,rc:34,dmg:19,alc:1.35,gt:78,gr:52,sep:.8,cura:4,el:'hielo',
      k:[[4,{R:[-.8,.6,.3],L:[.75,.6,.3],lp:-.05,j:1}],[7,{R:[-.15,.5,1],L:[.18,.5,1],lp:.45,j:1}],[14,{R:[-.1,.4,.8],L:[.12,.4,.8],lp:.45}]],
      gk:[[6,{R:[-.1,.55,.8],L:[.12,.55,.8],lp:.25,j:1,hp:.3}],[22,{R:[-.12,.7,.72],L:[.14,.7,.72],lp:-.05,j:1,hp:.45,hy:1.05}],[40,{R:[-.12,.95,.62],L:[.14,.95,.62],lp:-.28,j:1,hp:-.2,hy:1.08}],[50,{R:[-.12,1.05,.5],L:[.14,1.05,.5],lp:-.32,j:1,hy:1.08}],[54,{R:[-.25,-.2,.95],L:[.25,-.2,.95],lp:.95,hy:.8,hp:.2,j:.4}],[68,{R:[-.25,-.2,.9],L:[.25,-.2,.9],lp:.85,hy:.8}]]},
    super:{esp:1,sup:1,st:12,ac:6,rc:34,dmg:16,box:[-1,3.6,0,3],hs:30,bs:24,kb:.04,congela:88,aire:1,inv:[0,16],el:'hielo',pausa:52,pausaEn:4,
      k:[[4,{lp:.6,hp:.6,hy:.82,R:[-.3,.1,.5],L:[.3,.1,.5],j:.1}],[11,{lp:.5,hp:.4,hy:.84,R:[-.25,.25,.4],L:[.25,.25,.4]}],[14,{lp:-.3,hp:-.65,R:[-.85,.75,.3],L:[.8,.75,.3],j:1.1,hy:1.06}],[40,{lp:-.28,hp:-.6,R:[-.85,.7,.3],L:[.8,.7,.3],j:1.1,hy:1.06}]]},
  },
  especiales:[
    {mov:'236236',b:'HP',id:'super',nombre:'Dead Moon',ver:'↓ ↘ → ↓ ↘ → + Y',nota:'Super. Needs a full meter. Freezes.'},
    {mov:'41236',b:'P',id:'abrazo',nombre:'Winter\'s Embrace',ver:'← ↙ ↓ ↘ → + X',nota:'Throw. Cannot be blocked.'},
    {mov:'236',b:'P',id:'zarpa',nombre:'Frost Claw',ver:'↓ ↘ → + X / Y',nota:'Leaping claw.'},
    {mov:'214',b:'K',id:'embestida',nombre:'Antler Charge',ver:'↓ ↙ ← + A / B',nota:'Absorbs one hit.'},
  ],
  mecanica:['Hunger','From the second claw hit in a row, recovers some of the gray health. Getting hit ends the streak.'],
},
vaelen:{
  nombre:'Vaelen',titulo:'The Faceless Scribe',color:'#9b7bf2',luz:0x9a78ff,
  vida:100,ancho:.34,alto:2,altoAg:1.35,cam:.034,corre:.075,atras:.031,salto:.13,saltoX:.046,
  golpes:{
    LP:{st:6,ac:3,rc:10,dmg:4,box:[.2,1.2,.9,1.6],hs:16,bs:11,kb:.06,el:'runa',tr:'R',k:[[6,{R:[-.05,.5,.8]}]]},
    HP:{st:13,ac:4,rc:18,dmg:10,box:[.2,2,.6,1.75],hs:22,bs:16,kb:.13,el:'runa',k:[[13,{R:[-.1,.5,.8]}]]},
    LK:{st:7,ac:3,rc:11,dmg:4,box:[.2,1.25,.2,1],hs:15,bs:11,kb:.055,el:'runa',tr:'R',k:[[7,{R:[-.05,0,.8]}]]},
    HK:{st:14,ac:5,rc:19,dmg:9,box:[.1,1.6,.2,2.2],hs:22,bs:16,kb:.08,el:'runa',tr:'R',k:[[14,{R:[-.05,.4,.8]}]]},
    cLP:{st:6,ac:3,rc:10,dmg:3,box:[.2,1.15,.5,1.1],hs:15,bs:11,kb:.05,el:'runa',tr:'R',k:[[6,{R:[-.05,.4,.8]}]]},
    cHP:{st:9,ac:5,rc:23,dmg:9,box:[-.1,1.15,1,2.6],hs:24,bs:15,kb:.05,launch:.118,aire:1,el:'runa',tr:'R',k:[[9,{R:[-.1,.9,.3]}]]},
    cLK:{st:7,ac:3,rc:11,dmg:3,box:[.2,1.25,0,.45],lvl:'l',hs:15,bs:11,kb:.05,el:'runa',tr:'R',k:[[7,{R:[-.05,-.2,.7]}]]},
    cHK:{st:12,ac:4,rc:24,dmg:8,box:[.1,1.95,0,.45],lvl:'l',hs:20,bs:14,kb:.05,cae:1,el:'runa',tr:'R',k:[[12,{R:[-.1,-.4,.6]}]]},
    jL:{st:6,ac:9,rc:4,dmg:5,box:[0,1.1,.3,1.2],lvl:'h',hs:16,bs:12,kb:.05,el:'runa',tr:'R',k:[[6,{R:[-.08,.15,.72],lp:.35}],[15,{R:[-.08,.1,.72],lp:.35}]]},
    jH:{st:10,ac:6,rc:6,dmg:9,box:[0,1.4,.1,1.6],lvl:'h',hs:21,bs:15,kb:.07,el:'runa',tr:'R',k:[[6,{R:[-.2,1,.1],L:[.2,1,.1],lp:-.15}],[10,{R:[-.12,.6,.65],L:[.12,.6,.65],lp:.3}],[14,{R:[-.1,0,.6],L:[.1,0,.6],lp:.6}],[20,{R:[-.1,-.05,.5],L:[.1,-.05,.5],lp:.6}]]},
    TH:{agarre:1,st:6,ac:2,rc:23,dmg:12,alc:1,gt:50,gr:30,sep:.95,el:'runa',k:[[6,{R:[-.05,.5,.8]}]],gk:[[6,{R:[-.05,.5,.8]}],[30,{R:[-.05,.8,.5]}]]},
    glifo:{esp:1,st:14,ac:2,rc:23,dmg:9,sinCaja:1,proy:{tipo:'glifo',en:14,vL:.048,vH:.074,y:1.05,box:[-.27,.27,-.32,.32],vida:170},hs:21,bs:16,kb:.09,el:'runa',tr:'R',k:[[14,{R:[-.05,.5,.8]}]]},
    sello:{esp:1,st:17,ac:2,rc:17,dmg:10,sinCaja:1,proy:{tipo:'sello',en:17,L:1.5,H:3,mecha:30,brota:6,box:[-.5,.5,0,2.1],vida:44},hs:24,bs:18,kb:.03,launch:.09,aire:1,cae:1,el:'runa',k:[[17,{R:[-.05,.9,.3]}]]},
    tinta:{esp:1,st:6,ac:8,rc:27,dmg:11,box:[-.7,1.15,.3,2.7],hs:24,bs:16,kb:.06,launch:.095,aire:1,cae:1,inv:[0,8],el:'runa',k:[[6,{R:[-.2,.95,.2],L:[.2,.95,.2]}]]},
    super:{esp:1,sup:1,st:14,ac:26,rc:30,dmg:33,golpesEn:[14,20,26,33],box:[-1.2,4.4,0,2.8],hs:30,bs:22,kb:.05,cae:1,aire:1,inv:[0,18],el:'runa',pausa:58,pausaEn:4,k:[[14,{R:[-.4,.7,.3],L:[.4,.7,.3]}]]},
  },
  especiales:[
    {mov:'236236',b:'HP',id:'super',nombre:'The Last Page',ver:'↓ ↘ → ↓ ↘ → + Y',nota:'Super. Needs a full meter.'},
    {mov:'623',b:'P',id:'tinta',nombre:'Rising Ink',ver:'→ ↓ ↘ + X / Y',nota:'Punishes jumps.'},
    {mov:'236',b:'P',id:'glifo',nombre:'Wandering Glyph',ver:'↓ ↘ → + X / Y',nota:'A flying letter. The Y version is faster.'},
    {mov:'214',b:'P',id:'sello',nombre:'Seal',ver:'↓ ↙ ← + X / Y',nota:'Bursts from the ground. X is near, Y is far.'},
  ],
  mecanica:['Script','Each special that touches the opponent, even if blocked, writes a letter. With three, the next special is stronger.'],
},
astrid:{
  nombre:'Astrid',titulo:'The Shadow of the Plague',color:'#7cc44f',luz:0x7dff4a,
  vida:98,ancho:.31,alto:1.85,altoAg:1.25,cam:.047,corre:.092,atras:.039,salto:.135,saltoX:.056,
  golpes:{
    LP:{st:5,ac:3,rc:8,dmg:4,box:[.2,1,1.05,1.55],hs:16,bs:11,kb:.05,el:'golpe',k:[[3,{L:[.1,.42,.1],tw:-.2}],[5,{L:[.02,.47,.72],tw:-.85}]]},
    HP:{st:11,ac:4,rc:17,dmg:10,box:[.2,1.6,.5,1.9],hs:22,bs:16,kb:.08,el:'corte',tr:'R',k:[[11,{R:[-.02,.3,.6]}]]},
    LK:{st:5,ac:3,rc:10,dmg:4,box:[.2,1.05,.3,.9],hs:15,bs:11,kb:.05,el:'golpe',k:[[5,{FR:[-.05,.62,.8]}]]},
    HK:{st:10,ac:4,rc:17,dmg:8,box:[.2,1.25,.8,1.6],hs:21,bs:15,kb:.12,el:'golpe',k:[[10,{FR:[-.03,1.15,.85]}]]},
    cLP:{st:5,ac:3,rc:8,dmg:3,box:[.2,1,.6,1.1],hs:15,bs:11,kb:.045,el:'golpe',k:[[5,{L:[.02,.34,.72]}]]},
    cHP:{st:8,ac:5,rc:21,dmg:8,box:[0,1.1,1,2.45],hs:24,bs:15,kb:.05,launch:.118,aire:1,el:'corte',tr:'R',k:[[8,{R:[-.12,.8,.4]}]]},
    cLK:{st:5,ac:3,rc:10,dmg:3,box:[.2,1.05,0,.4],lvl:'l',hs:15,bs:11,kb:.045,el:'golpe',k:[[3,{FR:[-.15,.2,.2]}],[5,{FR:[-.05,.14,.85],lp:.05}],[8,{FR:[-.05,.14,.85],lp:.05}]]},
    cHK:{st:9,ac:4,rc:22,dmg:8,box:[.2,1.55,0,.45],lvl:'l',hs:20,bs:14,kb:.05,cae:1,el:'golpe',k:[[9,{R:[-.2,-.1,.5]}]]},
    jL:{st:5,ac:9,rc:4,dmg:5,box:[0,1,.35,1.1],lvl:'h',hs:16,bs:12,kb:.05,el:'golpe',k:[[5,{FR:[-.05,.45,.75],lp:.25}],[14,{FR:[-.05,.45,.75],lp:.25}]]},
    jH:{st:9,ac:6,rc:6,dmg:8,box:[0,1.4,.1,1.5],lvl:'h',hs:21,bs:15,kb:.07,el:'golpe',k:[[9,{R:[-.1,.5,.5]}]]},
    TH:{agarre:1,st:5,ac:2,rc:22,dmg:12,alc:.95,gt:46,gr:24,sep:.8,ven:90,el:'veneno',k:[[5,{L:[0,.45,.7]}]],
      gk:[[5,{L:[.02,.5,.62],R:[-.35,.15,.1],tw:-.6}],[16,{L:[.06,.5,.6],R:[-.28,.42,.12],tw:-.5}],[22,{L:[.08,.48,.5],R:[-.08,.42,.42],tw:.1,lp:.1}],[24,{L:[.1,.46,.48],R:[-.08,.42,.44],tw:.1,lp:.1}],[27,{L:[.2,.35,.35],R:[-.14,.62,.34],tw:-.05,lp:-.1}],[36,{R:[-.2,.4,.3],L:[.22,.3,.3]}]]},
    bala:{esp:1,st:13,ac:2,rc:20,dmg:9,sinCaja:1,bala:1,proy:{tipo:'bala',en:13,vL:.27,vH:.17,vyH:.115,y:1.34,yH:1.55,box:[-.3,.3,-.13,.13],vida:50},ven:60,hs:19,bs:13,kb:.08,el:'veneno',
      k:[[6,{R:[-.2,.5,.35],L:[.2,.2,.1],tw:.1}],[11,{R:[-.08,.5,.78],L:[.24,.1,-.1],tw:.45,lp:.05}],[13,{R:[-.08,.5,.78],L:[.24,.1,-.1],tw:.45,lp:.05}],[15,{R:[-.1,.68,.62],L:[.26,.1,-.12],tw:.35,lp:-.12,hz:-.05}],[24,{R:[-.08,.5,.76],L:[.24,.1,-.08],tw:.42,lp:.02}]]},
    balaAlta:{esp:1,st:13,k:[[6,{R:[-.2,.5,.35],L:[.2,.2,.1],tw:.1}],[11,{R:[-.08,.92,.6],L:[.24,.1,-.1],tw:.4,lp:-.15,hp:-.3}],[13,{R:[-.08,.92,.6],L:[.24,.1,-.1],tw:.4,lp:-.15,hp:-.3}],[15,{R:[-.12,1.02,.4],L:[.26,.1,-.12],tw:.3,lp:-.28,hz:-.05,hp:-.3}],[24,{R:[-.08,.9,.58],L:[.24,.1,-.08],tw:.38,lp:-.12,hp:-.25}]]},
    frasco:{esp:1,st:16,ac:2,rc:20,dmg:6,sinCaja:1,proy:{tipo:'frasco',en:16,vL:.042,vH:.078,vy:.085,g:.0062,y:1.55,box:[-.17,.17,-.17,.17],vida:200,nube:210,radio:.75},ven:150,hs:18,bs:12,kb:.05,el:'veneno',k:[[16,{L:[.1,.6,.6]}]]},
    sombra:{esp:1,st:14,ac:1,rc:14,dmg:0,sinCaja:1,tp:14,inv:[5,17],el:'veneno',k:[[14,{hy:.7,lp:.5}]]},
    super:{esp:1,sup:1,st:12,ac:30,rc:28,dmg:32,ven:240,golpesEn:[12,17,22,27,32,38],box:[0,5,0,2.4],hs:30,bs:22,kb:.04,cae:1,aire:1,inv:[0,16],el:'veneno',pausa:52,pausaEn:4,
      k:[[4,{R:[-.25,.95,.1],L:[.2,.3,.2],hp:-.2,lp:-.12}],[11,{R:[-.08,.5,.78],L:[.24,.1,-.1],tw:.45}],...[12,17,22,27,32,38].flatMap((t,i)=>[[t,{R:[-.08+(i%2)*.08,.48,.78],L:[.24,.1,-.1],tw:.45-(i%2)*.3,lp:.06}],[t+2,{R:[-.12,.66,.6],L:[.27,.12,-.12],tw:.3,lp:-.1,hz:-.05}]]),[50,{R:[-.2,.75,.35],L:[.2,.15,.1],lp:-.05}]]},
  },
  especiales:[
    {mov:'236236',b:'HP',id:'super',nombre:'Plague Dance',ver:'↓ ↘ → ↓ ↘ → + Y',nota:'Super. Needs a full meter. Poisons.'},
    {mov:'236',b:'P',id:'bala',nombre:'Cursed Bullet',ver:'↓ ↘ → + X / Y',nota:'Uses one bullet. The Y version shoots upward.'},
    {mov:'214',b:'P',id:'frasco',nombre:'Plague Flask',ver:'↓ ↙ ← + X / Y',nota:'Leaves a poison cloud.'},
    {mov:'214',b:'K',id:'sombra',nombre:'Shadow Step',ver:'↓ ↙ ← + A / B',nota:'A appears behind. B retreats.'},
  ],
  mecanica:['Plague','Has three bullets that reload on their own. Poison drains health slowly but never lands the final blow.'],
},
voto:{ // el jefe final de la historia; en los demás modos se puede elegir. armJ = armadura que solo tiene como jefe
  nombre:'The Vow',titulo:'What Was Promised to the Fire',color:'#ff6a22',luz:0xff5a1c,
  vida:104,ancho:.5,alto:2.45,altoAg:1.85,cam:.03,corre:.066,atras:.022,salto:.128,saltoX:.046,
  golpes:{
    LP:{st:8,ac:3,rc:12,dmg:5,box:[.2,1.55,1,1.9],hs:18,bs:12,kb:.07,el:'puno',tr:'R',k:[[8,{R:[-.1,.6,.9]}]]},
    HP:{st:17,ac:4,rc:24,dmg:10.5,box:[.2,2.05,.6,2.2],hs:26,bs:18,kb:.15,el:'puno',tr:'R',armJ:[4,20],k:[[17,{R:[-.1,.6,1]}]]},
    LK:{st:9,ac:3,rc:12,dmg:4,box:[.2,1.35,.2,1.2],hs:16,bs:12,kb:.08,el:'puno',k:[[9,{FR:[-.1,.8,1]}]]},
    HK:{st:14,ac:5,rc:22,dmg:8,box:[.2,1.7,.7,2.1],hs:24,bs:17,kb:.17,el:'puno',armJ:[5,18],k:[[14,{FR:[-.1,1.3,1]}]]},
    cLP:{st:8,ac:3,rc:12,dmg:4,box:[.2,1.5,.4,1.3],hs:16,bs:12,kb:.06,el:'puno',tr:'H',k:[[8,{L:[.1,.3,.9]}]]},
    cHP:{st:12,ac:5,rc:26,dmg:9,box:[-.1,1.35,1,3.1],hs:24,bs:16,kb:.05,launch:.118,aire:1,el:'puno',tr:'R',k:[[12,{R:[-.1,.9,.6]}]]},
    cLK:{st:9,ac:3,rc:13,dmg:3.6,box:[.2,1.4,0,.5],lvl:'l',hs:16,bs:12,kb:.05,el:'puno',k:[[4,{FR:[-.28,.3,.2]}],[9,{FR:[-.16,.2,1.02],lp:.1}],[12,{FR:[-.16,.2,1.02],lp:.1}]]},
    cHK:{st:15,ac:4,rc:26,dmg:7.5,box:[.2,1.95,0,.6],lvl:'l',hs:20,bs:15,kb:.05,cae:1,el:'puno',tr:'R',k:[[15,{R:[-.2,-.5,.9]}]]},
    jL:{st:7,ac:9,rc:4,dmg:5,box:[0,1.35,.2,1.5],lvl:'h',hs:17,bs:12,kb:.05,el:'puno',k:[[7,{R:[-.1,.3,.9]}]]},
    jH:{st:12,ac:8,rc:8,dmg:9.5,box:[-.1,1.45,-.1,1.6],lvl:'h',hs:28,bs:17,kb:.09,el:'puno',tr:'R',k:[[12,{R:[-.1,-.1,.9]}]]},
    TH:{agarre:1,st:7,ac:2,rc:26,dmg:10.5,alc:1.15,gt:50,gr:28,sep:1.05,el:'puno',
      k:[[7,{R:[-.15,.55,.85],L:[.17,.55,.85],lp:.3}],[12,{R:[-.15,.55,.85],L:[.17,.55,.85],lp:.3}]],
      gk:[[5,{R:[-.17,.6,.8],L:[.19,.6,.8],hp:.1}],[17,{R:[-.2,1.05,.6],L:[.22,1.05,.6],lp:-.18,hp:-.15}],[25,{R:[-.2,1.05,.55],L:[.22,1.05,.55],lp:-.2}],[29,{R:[-.25,.15,.95],L:[.27,.15,.95],lp:.75,hp:.3,hy:1.1}],[40,{R:[-.25,.1,.9],L:[.27,.1,.9],lp:.7,hy:1.1}]]},
    puno:{esp:1,st:20,ac:3,rc:28,dmg:8,box:[.1,1.5,0,1.1],hs:24,bs:17,kb:.09,cae:1,el:'fuego',tr:'R',armJ:[6,20],suelo:1,proy:{en:21,vL:.062,vH:.09,box:[-.34,.34,0,1.05],vida:150},k:[[20,{R:[-.1,-.6,.8]}]]},
    carga:{esp:1,st:16,ac:20,rc:24,dmg:9.5,box:[0,1.45,.3,2.3],hs:25,bs:18,kb:.15,cae:1,el:'fuego',arm:[2,34],mueve:[[14,36,.082,.115]],
      k:[[9,{lp:.15,tw:-.8,hz:-.25,hy:1.16,R:[-.6,.1,-.2],L:[.35,.5,.35]}],[16,{lp:.75,tw:-1.05,hz:.1,hp:.3,hd:.7,hy:1.14,R:[-.6,.05,-.3],L:[.3,.4,.4]}],[36,{lp:.75,tw:-1.05,hz:.1,hp:.3,hd:.7,hy:1.14,R:[-.6,.05,-.3],L:[.3,.4,.4]}],[44,{lp:.45,tw:-.6,hy:1.2}]]},
    condena:{esp:1,agarre:1,cmd:1,st:9,ac:3,rc:36,dmg:16,alc:1.45,gt:80,gr:54,sep:.95,alza:1,el:'fuego',
      k:[[5,{R:[-.85,.6,.35],L:[.85,.6,.35],lp:0}],[9,{R:[-.2,.45,.95],L:[.22,.45,.95],lp:.45}],[16,{R:[-.18,.4,.85],L:[.2,.4,.85],lp:.45}]],
      gk:[[6,{R:[-.2,.5,.85],L:[.22,.5,.85],lp:.25,hp:.3}],[22,{R:[-.24,.95,.72],L:[.26,.95,.72],lp:-.05,hp:.1}],[40,{R:[-.28,1.45,.3],L:[.3,1.45,.3],lp:-.22,hp:-.35,hy:1.3}],[50,{R:[-.28,1.5,.1],L:[.3,1.5,.1],lp:-.32,hy:1.3}],[55,{R:[-.28,-.25,.9],L:[.3,-.25,.9],lp:1,hy:.95,hp:.2}],[70,{R:[-.28,-.25,.85],L:[.3,-.25,.85],lp:.92,hy:.95}]]},
    furia:{esp:1,st:26,ac:4,rc:26,dmg:2.2,box:[-2,2,0,2.6],hs:24,bs:20,kb:.24,cae:1,el:'fuego',inv:[0,56],k:[[26,{R:[-.8,.8,.3],L:[.8,.8,.3],lp:-.3}]]},
    super:{esp:1,sup:1,st:16,ac:22,rc:34,dmg:26,golpesEn:[16,24,32],box:[-1.4,4.4,0,2.4],hs:30,bs:24,kb:.05,cae:1,aire:1,inv:[0,18],el:'fuego',pausa:58,pausaEn:4,suelo:1,k:[[16,{R:[-.2,-.5,.8],L:[.2,-.5,.8]}]]},
  },
  especiales:[
    {mov:'236236',b:'HP',id:'super',nombre:'Debt of Ash',ver:'↓ ↘ → ↓ ↘ → + Y',nota:'Super. Needs a full meter.'},
    {mov:'41236',b:'P',id:'condena',nombre:'Broken Promise',ver:'← ↙ ↓ ↘ → + X',nota:'Throw. Cannot be blocked.'},
    {mov:'236',b:'P',id:'puno',nombre:'Hollow Ground',ver:'↓ ↘ → + X / Y',nota:'Punches the floor and sends a wave of fire.'},
    {mov:'214',b:'K',id:'carga',nombre:'Weight of the Vow',ver:'↓ ↙ ← + A / B',nota:'Absorbs one hit.'},
  ],
  mecanica:['Wrath','One weak hit cannot stop his attacks. At half health the fire breaks out: he moves faster and hits harder.'],
},
lobo:{
  nombre:'Fenric',titulo:'The Twin Fang',color:'#6fb4ff',luz:0x4aa8ff,vida:100,carga:1,ancho:.34,alto:2,altoAg:1.35,cam:.043,corre:.092,atras:.036,salto:.135,saltoX:.054,
  golpes:{
    LP:{st:5,ac:3,rc:10,dmg:4,box:[.2,1.15,1.1,1.7],hs:16,bs:11,kb:.05},
    HP:{st:12,ac:4,rc:20,dmg:10,box:[.2,2.1,.5,2],hs:22,bs:16,kb:.09,el:'corte',tr:'S'},
    LK:{st:6,ac:3,rc:10,dmg:4,box:[.2,1.15,.3,1]},
    HK:{st:11,ac:4,rc:18,dmg:8,box:[.2,1.4,.3,1.4],hs:21,bs:15,kb:.12},
    cLP:{st:5,ac:3,rc:10,dmg:3,box:[.2,1.15,.3,.95]},
    cHP:{st:8,ac:5,rc:23,dmg:9,box:[0,1.25,1.1,2.7],hs:24,bs:15,kb:.05,launch:.118,aire:1,el:'corte',tr:'S'},
    cLK:{st:6,ac:3,rc:10,dmg:3,box:[.2,1.15,0,.4],lvl:'l'},
    cHK:{st:10,ac:4,rc:23,dmg:8,box:[.2,1.85,0,.45],lvl:'l',cae:1,el:'corte',tr:'S'},
    jL:{st:5,ac:9,rc:4,dmg:5,box:[0,1.05,.35,1.1],lvl:'h'},
    jH:{st:9,ac:6,rc:6,dmg:9,box:[0,1.7,.1,1.5],lvl:'h',hs:21,bs:15,el:'corte',tr:'S'},
    TH:{agarre:1,st:5,ac:2,rc:22,dmg:12,alc:1,gt:46,gr:24,sep:.75},
    // Embate del Lobo: vuela con las espadas por delante y cruza media arena
    embate:{esp:1,st:14,ac:13,rc:21,dmg:11,box:[.2,1.95,.7,1.7],hs:23,bs:14,kb:.12,mueve:[[5,27,.085,.115]],el:'luna',tr:'S'},
    // Luna Creciente: sube girando y derriba a quien viene por el aire
    luna:{esp:1,st:5,ac:12,rc:0,cae:1,dmg:11,box:[-.1,1.3,.5,2.8],hs:24,bs:17,kb:.06,launch:.11,aire:1,inv:[0,8],salta:{t:5,vy:.115,vyH:.14,vx:.022},rcSuelo:19,el:'luna',tr:'S'},
    // Ciclón Gris: tres vueltas de espada mientras avanza
    remolino:{esp:1,st:12,ac:20,rc:20,dmg:13,golpesEn:[12,20,28],box:[-.7,1.75,.5,1.8],hs:24,bs:17,kb:.05,cae:1,mueve:[[8,28,.04,.06]],el:'luna',tr:'S'},
    // Salto del Lobo: cae sobre la cabeza del rival y rebota
    salto:{esp:1,st:22,ac:22,rc:0,dmg:10,box:[-.35,.95,-.25,1],lvl:'h',hs:26,bs:16,kb:.05,rebota:1,salta:{t:5,vy:.13,vyH:.148,busca:[.012,.1]},rcSuelo:13,el:'luna',tr:'S'},
    super:{esp:1,sup:1,st:12,ac:26,rc:30,dmg:34,golpesEn:[12,17,22,28,36],box:[0,3.1,0,2.5],hs:30,bs:22,kb:.05,cae:1,aire:1,inv:[0,16],mueve:[[10,30,.05,.05]],pausa:52,pausaEn:4,el:'luna',tr:'S'},
  },
  especiales:[
    {mov:'c4646',b:'HP',id:'super',nombre:'Twin Moons',ver:'Hold ←, then → ← → + Y',nota:'Super. Needs a full meter. Both swords keep the moonlight afterwards.'},
    {mov:'c28',b:'P',id:'luna',nombre:'Rising Moon',ver:'Hold ↓, then ↑ + X / Y',nota:'Beats jump-ins. Cannot be hit on the way up.'},
    {mov:'c28',b:'K',id:'salto',nombre:'Wolf Pounce',ver:'Hold ↓, then ↑ + A / B',nota:'Leaps onto the opponent. Must be blocked standing.'},
    {mov:'c46',b:'P',id:'embate',nombre:'Wolf Lunge',ver:'Hold ←, then → + X / Y',nota:'Flies across the arena, blades first. Y goes farther.'},
    {mov:'c46',b:'K',id:'remolino',nombre:'Grey Cyclone',ver:'Hold ←, then → + A / B',nota:'Spins forward and hits three times.'},
  ],
  mecanica:['Twin Fangs','Land three heavy or special hits and moonlight fills both swords: every hit is stronger for ten seconds.'],
},
lynk:{
  nombre:'Lynk',titulo:'The Lost Sentry',color:'#f0c25a',luz:0xffc04a,vida:96,ancho:.32,alto:1.85,altoAg:1.25,cam:.04,corre:.088,atras:.034,salto:.133,saltoX:.052,
  golpes:{
    LP:{st:5,ac:3,rc:9,dmg:4,box:[.2,1.15,1,1.65],hs:16,bs:11,kb:.05,el:'corte',tr:'S'},
    HP:{st:12,ac:4,rc:19,dmg:8,box:[.2,1.95,.5,2],hs:22,bs:16,kb:.09,el:'corte',tr:'S'},
    LK:{st:6,ac:3,rc:10,dmg:4,box:[.2,1.1,.3,1]},
    HK:{st:11,ac:4,rc:18,dmg:8,box:[.2,1.35,.4,1.5],hs:21,bs:15,kb:.12},
    cLP:{st:5,ac:3,rc:10,dmg:3,box:[.2,1.15,.3,.95]},
    cHP:{st:8,ac:5,rc:23,dmg:9,box:[0,1.25,1.1,2.6],hs:24,bs:15,kb:.05,launch:.118,aire:1,el:'corte',tr:'S'},
    cLK:{st:6,ac:3,rc:10,dmg:3,box:[.2,1.15,0,.4],lvl:'l'},
    cHK:{st:10,ac:4,rc:22,dmg:8,box:[.2,1.8,0,.45],lvl:'l',cae:1,el:'corte',tr:'S'},
    jL:{st:5,ac:9,rc:4,dmg:5,box:[0,1.05,.35,1.1],lvl:'h'},
    jH:{st:9,ac:6,rc:6,dmg:9,box:[0,1.65,.1,1.5],lvl:'h',hs:21,bs:15,el:'corte',tr:'S'},
    TH:{agarre:1,st:5,ac:2,rc:22,dmg:12,alc:1,gt:46,gr:24,sep:.75},
    // Luz de Guardia: golpea el aire con el escudo y suelta un disco dorado
    disco:{esp:1,st:14,ac:2,rc:23,dmg:9,sinCaja:1,proy:{tipo:'disco',en:14,vL:.052,vH:.08,y:1.1,box:[-.25,.25,-.42,.42],vida:150},hs:21,bs:16,kb:.09,el:'corte'},
    // Alba: tajo que sube con él
    alza:{esp:1,st:5,ac:12,rc:0,cae:1,dmg:10,box:[-.1,1.25,.5,2.7],hs:24,bs:17,kb:.06,launch:.11,aire:1,inv:[0,8],salta:{t:5,vy:.112,vyH:.137,vx:.022},rcSuelo:19,el:'corte',tr:'S'},
    // Envite: carga detrás del escudo y aguanta un golpe por el camino
    envite:{esp:1,st:14,ac:9,rc:23,dmg:9,box:[.2,1.1,.5,1.7],hs:24,bs:15,kb:.13,arm:[4,20],mueve:[[6,22,.075,.1]]},
    // Primera Luz: la espada y el escudo se vuelven un arco y suelta una flecha de luz. Tarda más que el disco, pero vuela mucho más rápido
    arco:{esp:1,st:21,ac:2,rc:23,dmg:10,sinCaja:1,proy:{tipo:'flecha',en:21,vL:.17,vH:.25,y:1.04,box:[-.9,.45,-.3,.16],vida:70},hs:23,bs:16,kb:.12,el:'corte'},
    // Estrella Fugaz: salta y baja la espada sobre el rival
    caida:{esp:1,st:22,ac:6,rc:20,dmg:11,box:[0,1.7,0,2],lvl:'h',hs:25,bs:16,kb:.08,cae:1,mueve:[[5,22,.045,.075]],el:'corte',tr:'S'},
    super:{esp:1,sup:1,st:12,ac:26,rc:30,dmg:34,golpesEn:[12,17,22,28,36],box:[0,2.8,0,2.5],hs:30,bs:22,kb:.05,cae:1,aire:1,inv:[0,16],mueve:[[10,30,.05,.05]],pausa:52,pausaEn:4,el:'corte',tr:'S'},
  },
  especiales:[
    {mov:'236236',b:'HP',id:'super',nombre:'The Last Watch',ver:'↓ ↘ → ↓ ↘ → + Y',nota:'Super. Needs a full meter.'},
    {mov:'623',b:'P',id:'alza',nombre:'Dawnbreak',ver:'→ ↓ ↘ + X / Y',nota:'Beats jump-ins. Cannot be hit on the way up.'},
    {mov:'236',b:'P',id:'disco',nombre:'Warding Light',ver:'↓ ↘ → + X / Y',nota:'A disc of light from the shield. Y is faster.'},
    {mov:'236',b:'K',id:'envite',nombre:'Shield Charge',ver:'↓ ↘ → + A / B',nota:'Rushes behind the shield and absorbs one hit.'},
    {mov:'214',b:'K',id:'caida',nombre:'Falling Star',ver:'↓ ↙ ← + A / B',nota:'Leaping overhead slash. Must be blocked standing.'},
    {mov:'214',b:'P',id:'arco',nombre:'Arrow of First Light',ver:'↓ ↙ ← + X / Y',nota:'Sword and shield become a bow of light. Slow to draw, very fast to land. Y is faster.'},
  ],
  mecanica:['Vigil','Every blocked hit lights a rune on the shield, and a perfect block lights two. With three, the next special is far stronger.'],
},
isolde:{
  nombre:'Isolde',titulo:'The Bell Widow',color:'#e58aa6',luz:0xff9dbc,vida:95,ancho:.32,alto:1.85,altoAg:1.25,cam:.033,corre:.074,atras:.03,salto:.13,saltoX:.046,
  golpes:{ // casi todo lo hace con la campana, de lejos y sin prisa: llega más que nadie y deja más hueco al fallar
    LP:{st:5,ac:3,rc:10,dmg:4,box:[.2,1.45,.8,1.6],hs:16,bs:11,kb:.05,el:'campana',tr:'R'},
    HP:{st:15,ac:4,rc:25,dmg:9,box:[.3,1.9,0,2.2],hs:24,bs:15,kb:.1,el:'campana',tr:'R'},
    LK:{st:7,ac:4,rc:12,dmg:4,box:[.2,1.6,.2,1.2],hs:17,bs:12,kb:.06,el:'campana',tr:'R'},
    HK:{st:14,ac:4,rc:22,dmg:7,box:[.2,2.05,.4,1.9],hs:22,bs:16,kb:.13,el:'campana',tr:'R'},
    cLP:{st:5,ac:3,rc:11,dmg:3,box:[.2,1.45,.5,1.2],hs:16,bs:11,kb:.05,el:'campana',tr:'R'},
    cHP:{st:10,ac:5,rc:24,dmg:9,box:[-.2,1.3,1,2.9],hs:24,bs:15,kb:.05,launch:.118,aire:1,el:'campana',tr:'R'},
    cLK:{st:6,ac:3,rc:11,dmg:3,box:[.2,1.35,0,.5],lvl:'l',hs:16,bs:11,kb:.05,el:'campana',tr:'R'},
    cHK:{st:13,ac:4,rc:27,dmg:7,box:[.2,2,0,.5],lvl:'l',cae:1,hs:22,bs:15,kb:.08,el:'campana',tr:'R'},
    jL:{st:5,ac:9,rc:4,dmg:5,box:[0,1.05,.35,1.2],lvl:'h',hs:17,bs:12,kb:.05,el:'campana',tr:'R'},
    jH:{st:9,ac:6,rc:6,dmg:9,box:[0,1.5,.1,1.6],lvl:'h',hs:21,bs:15,kb:.08,el:'campana',tr:'R'},
    TH:{agarre:1,st:5,ac:2,rc:22,dmg:12,alc:1,gt:46,gr:24,sep:.75,el:'campana'},
    // Peso Muerto: lanza la campana, la cadena se extiende y la trae de vuelta. No engancha: solo pega, y fuerte
    tiro:{esp:1,st:18,ac:13,rc:29,dmg:9,box:[.6,1.4,.75,1.7],lanza:{de:.6,L:2.7,H:3.8},caeH:1,hs:27,bs:18,kb:.15,el:'campana',tr:'R'},
    // Danza Fúnebre: tres vueltas con la campana alrededor
    ronda:{esp:1,st:14,ac:42,rc:25,dmg:10,golpesEn:[14,34,54],box:[-1.7,1.9,.7,1.7],hs:22,bs:15,kb:.06,mueve:[[12,54,.018,.03]],el:'campana',tr:'R'},
    // Campanada: sube de golpe
    campanada:{esp:1,st:6,ac:8,rc:24,dmg:10,box:[0,1.6,.6,3],hs:24,bs:17,kb:.06,launch:.118,aire:1,cae:1,inv:[0,9],el:'campana',tr:'R'},
    // Doblar: toca la campana y el tañido corre por el suelo
    doblar:{esp:1,st:22,ac:2,rc:24,dmg:8,sinCaja:1,proy:{tipo:'toque',en:22,vL:.085,vH:.12,y:0,box:[-.4,.4,0,.9],vida:150},hs:21,bs:16,kb:.08,el:'campana'},
    // Caída del Cielo: la manda hacia arriba y cae sobre el rival
    cielo:{esp:1,st:28,ac:5,rc:20,dmg:11,box:[1.1,2.3,0,2.2],lluvia:{L:1.7,H:3.2},lvl:'h',cae:1,hs:26,bs:17,kb:.06,el:'campana',tr:'R'},
    super:{esp:1,sup:1,st:12,ac:40,rc:34,dmg:32,golpesEn:[12,22,32,50],box:[-1.9,2.6,0,2.4],hs:32,bs:22,kb:.03,cae:1,aire:1,inv:[0,16],mueve:[[10,34,.045,.045]],pausa:52,pausaEn:4,el:'campana',tr:'R'},
  },
  especiales:[
    {mov:'236236',b:'HP',id:'super',nombre:'Requiem',ver:'↓ ↘ → ↓ ↘ → + Y',nota:'Super. Needs a full meter.'},
    {mov:'623',b:'P',id:'campanada',nombre:'Rising Toll',ver:'→ ↓ ↘ + X / Y',nota:'Beats jump-ins. Cannot be hit at the start.'},
    {mov:'236',b:'P',id:'tiro',nombre:'Dead Weight',ver:'↓ ↘ → + X / Y',nota:'Hurls the bell to the end of its chain. Y reaches farther and knocks down.'},
    {mov:'214',b:'P',id:'ronda',nombre:'Funeral Waltz',ver:'↓ ↙ ← + X / Y',nota:'Three turns with the bell, hitting on both sides.'},
    {mov:'214',b:'K',id:'cielo',nombre:'Heaven Falls',ver:'↓ ↙ ← + A / B',nota:'The bell drops from the sky. Must be blocked standing. A lands near, B lands far.'},
    {mov:'236',b:'K',id:'doblar',nombre:'Death Knell',ver:'↓ ↘ → + A / B',nota:'A toll that runs along the ground. B is faster.'},
  ],
  mecanica:['Passing Bell','Every heavy hit or special that connects tolls once, even if it is blocked. The third toll strikes the opponent again on its own.'],
},
paula:{
  nombre:'Paula',titulo:'Crusher of Toes',color:'#ff7ac0',luz:0xff6fc0,vida:98,ancho:.28,alto:1.36,altoAg:.95,cam:.046,corre:.096,atras:.04,salto:.14,saltoX:.056,
  golpes:{ // la más bajita, con el mazo más grande: baila a su alrededor y deja que el peso haga el resto
    LP:{st:5,ac:3,rc:9,dmg:4,box:[.1,1.25,.5,1.4],hs:16,bs:11,kb:.045,el:'puno',tr:0},
    HP:{st:13,ac:4,rc:20,dmg:11,box:[.1,1.95,0,2],hs:25,bs:16,kb:.12,el:'mazo',tr:'S'},
    LK:{st:6,ac:4,rc:10,dmg:4,box:[.1,1.25,.2,1],hs:16,bs:11,kb:.05,el:'puno',tr:0},
    HK:{st:14,ac:5,rc:18,dmg:9,box:[.1,1.95,.4,1.7],hs:23,bs:16,kb:.13,el:'mazo',tr:'S'},
    cLP:{st:5,ac:3,rc:10,dmg:3,box:[.1,1.25,.3,1],hs:16,bs:11,kb:.045,el:'puno',tr:0},
    cHP:{st:9,ac:5,rc:22,dmg:9,box:[-.1,1.45,.5,2.6],hs:24,bs:15,kb:.05,launch:.118,aire:1,el:'mazo',tr:'S'},
    cLK:{st:5,ac:3,rc:11,dmg:3,box:[.1,1.25,0,.45],lvl:'l',hs:16,bs:11,kb:.045,el:'puno',tr:0},
    cHK:{st:10,ac:5,rc:22,dmg:9,box:[.1,1.95,0,.55],lvl:'l',cae:1,hs:22,bs:15,kb:.08,el:'mazo',tr:'S'},
    jL:{st:5,ac:9,rc:4,dmg:4,box:[0,.95,.1,1],lvl:'h',hs:17,bs:12,kb:.05,el:'puno',tr:0},
    jH:{st:9,ac:6,rc:6,dmg:10,box:[0,1.6,-.1,1.6],lvl:'h',hs:22,bs:15,kb:.08,el:'mazo',tr:'S'},
    TH:{agarre:1,st:5,ac:2,rc:22,dmg:12,alc:.95,gt:46,gr:24,sep:.7,el:'mazo'},
    // Pirueta: gira de puntillas y el mazo gira con ella
    vals:{esp:1,st:13,ac:38,rc:17,dmg:13,golpesEn:[13,30,47],box:[-1.45,1.85,.3,1.7],hs:22,bs:15,kb:.05,mueve:[[8,48,.032,.05]],el:'mazo',tr:'S'},
    // Capullo: un golpe de golf hacia el cielo y ella se va detrás, girando
    rosa:{esp:1,st:5,ac:12,rc:0,cae:1,dmg:11,box:[-.1,1.45,.3,2.6],hs:24,bs:17,kb:.06,launch:.112,aire:1,inv:[0,8],salta:{t:5,vy:.115,vyH:.14,vx:.022},rcSuelo:17,el:'mazo',tr:'S'},
    // Aplastadedos: el golpe que le dio el nombre. Pequeño, rápido y directo a los pies
    dedos:{esp:1,st:15,ac:4,rc:18,dmg:11,box:[.1,1.8,0,.5],lvl:'l',hs:26,bs:16,kb:.03,mueve:[[4,14,.03,.075]],el:'mazo',tr:'S'},
    // Lucero: lanza una estrella al aire y le pega con el mazo
    lucero:{esp:1,st:21,ac:2,rc:21,dmg:9,sinCaja:1,proy:{tipo:'lucero',en:21,vL:.08,vH:.125,y:.85,box:[-.32,.32,-.35,.35],vida:150},hs:21,bs:16,kb:.08,el:'mazo',tr:'S'},
    // Gran salto: cruza el aire con las piernas abiertas y cae con todo el mazo
    gjete:{esp:1,st:23,ac:6,rc:18,dmg:13,box:[0,1.8,0,2],lvl:'h',hs:26,bs:16,kb:.08,cae:1,mueve:[[5,22,.05,.085]],el:'mazo',tr:'S'},
    super:{esp:1,sup:1,st:12,ac:41,rc:36,dmg:34,golpesEn:[12,22,32,51],box:[-1.9,2.6,0,2.6],hs:32,bs:22,kb:.03,cae:1,aire:1,inv:[0,16],mueve:[[10,34,.045,.045]],pausa:52,pausaEn:4,el:'mazo',tr:'S'},
  },
  especiales:[
    {mov:'236236',b:'HP',id:'super',nombre:'Curtain Call',ver:'↓ ↘ → ↓ ↘ → + Y',nota:'Super. Needs a full meter.'},
    {mov:'623',b:'P',id:'rosa',nombre:'Rosebud Rise',ver:'→ ↓ ↘ + X / Y',nota:'Beats jump-ins. Cannot be hit at the start.'},
    {mov:'236',b:'P',id:'vals',nombre:'Pirouette',ver:'↓ ↘ → + X / Y',nota:'Three turns on tiptoe, moving forward. Y travels farther.'},
    {mov:'214',b:'P',id:'dedos',nombre:'Toe Crusher',ver:'↓ ↙ ← + X / Y',nota:'Right on the toes. Must be blocked crouching. Y steps in from farther away.'},
    {mov:'236',b:'K',id:'lucero',nombre:'Falling Star',ver:'↓ ↘ → + A / B',nota:'Bats a star across the arena. B is faster.'},
    {mov:'214',b:'K',id:'gjete',nombre:'Grand Jeté',ver:'↓ ↙ ← + A / B',nota:'A long leap that lands hammer first. Must be blocked standing. Breaks armor.'},
  ],
  mecanica:['Encore','Every heavy hit or special that connects earns a star, as long as it is not the same move as last time. With three stars, the next special is bigger and hits much harder.'],
},
maia:{
  nombre:'Maia',titulo:'The Thunderous Stray',color:'#ff4a5e',luz:0xff3348,vida:92,carga:1,ancho:.3,alto:1.55,altoAg:1.05,cam:.05,corre:.106,atras:.044,salto:.142,saltoX:.06,
  golpes:{ // dos katanas y un trueno en los pies: la más rápida de todos, y de las que menos aguantan
    LP:{st:4,ac:3,rc:9,dmg:4,box:[.2,1.35,.8,1.6],hs:16,bs:11,kb:.045,el:'corte',tr:'S'},
    HP:{st:11,ac:4,rc:21,dmg:9,box:[.2,1.9,.5,2],hs:22,bs:14,kb:.09,el:'corte',tr:'S'},
    LK:{st:5,ac:3,rc:10,dmg:4,box:[.2,1.15,.3,1],hs:16,bs:11,kb:.05,el:'puno',tr:0},
    HK:{st:10,ac:4,rc:19,dmg:7,box:[.2,1.5,.4,1.5],hs:22,bs:16,kb:.11,el:'puno',tr:0},
    cLP:{st:4,ac:3,rc:10,dmg:3,box:[.2,1.25,.3,1],hs:16,bs:11,kb:.045,el:'corte',tr:'S'},
    cHP:{st:7,ac:5,rc:22,dmg:9,box:[0,1.35,.6,2.7],hs:24,bs:15,kb:.05,launch:.118,aire:1,el:'corte',tr:'S'},
    cLK:{st:5,ac:3,rc:10,dmg:3,box:[.2,1.15,0,.4],lvl:'l',hs:16,bs:11,kb:.045,el:'puno',tr:0},
    cHK:{st:9,ac:4,rc:23,dmg:7,box:[.2,1.8,0,.5],lvl:'l',cae:1,hs:22,bs:15,kb:.08,el:'puno',tr:0},
    jL:{st:4,ac:9,rc:5,dmg:4,box:[0,1.15,.2,1.1],lvl:'h',hs:17,bs:12,kb:.05,el:'puno',tr:0},
    jH:{st:8,ac:6,rc:7,dmg:9,box:[0,1.7,0,1.6],lvl:'h',hs:22,bs:15,kb:.08,el:'corte',tr:'S'},
    TH:{agarre:1,st:5,ac:2,rc:22,dmg:12,alc:1,gt:46,gr:24,sep:.75,el:'corte'},
    iai:{esp:1,st:12,ac:5,rc:25,dmg:10,box:[.1,1.9,.4,1.7],hs:24,bs:12,kb:.1,mueve:[[5,17,.14,.19]],el:'trueno',tr:'S'},
    grulla:{esp:1,st:5,ac:14,rc:0,cae:1,dmg:11,box:[-.3,1.3,.4,2.7],hs:24,bs:17,kb:.06,launch:.112,aire:1,inv:[0,8],salta:{t:5,vy:.118,vyH:.145,vx:.024},rcSuelo:23,el:'trueno',tr:'S'},
    rayo:{esp:1,st:15,ac:2,rc:24,dmg:8,sinCaja:1,proy:{tipo:'rayo',en:15,vL:.095,vH:.145,y:.95,box:[-.35,.35,-.45,.45],vida:150},hs:21,bs:15,kb:.07,el:'trueno',tr:'S'},
    petalos:{esp:1,st:10,ac:24,rc:23,dmg:10,golpesEn:[10,16,22,30],box:[-.1,1.8,.4,1.8],hs:22,bs:15,kb:.04,mueve:[[6,30,.04,.065]],el:'corte',tr:'S'},
    shunpo:{esp:1,st:18,ac:4,rc:17,dmg:8,box:[.1,1.7,.3,1.8],tp:14,inv:[5,16],hs:22,bs:14,kb:.07,el:'trueno',tr:'S'},
    super:{esp:1,sup:1,st:12,ac:42,rc:34,dmg:31,golpesEn:[12,18,24,50],box:[-.6,2.8,0,2.6],hs:32,bs:22,kb:.02,cae:1,aire:1,inv:[0,16],mueve:[[10,26,.06,.06]],pausa:52,pausaEn:4,el:'trueno',tr:'S'},
  },
  especiales:[
    {mov:'236236',b:'HP',id:'super',nombre:'Thousand Thunder Bloom',ver:'↓ ↘ → ↓ ↘ → + Y',nota:'Super. Needs a full meter.'},
    {mov:'c46',b:'P',id:'iai',nombre:'Thunderclap Draw',ver:'Hold ←, then → + X / Y',nota:'A flash of steel that crosses the arena. Y travels farther.'},
    {mov:'c28',b:'K',id:'grulla',nombre:'Rising Crane',ver:'Hold ↓, then ↑ + A / B',nota:'Beats jump-ins. Cannot be hit at the start.'},
    {mov:'236',b:'P',id:'rayo',nombre:'Raijin\'s Fang',ver:'↓ ↘ → + X / Y',nota:'A rising cut that throws lightning. Y is faster.'},
    {mov:'214',b:'P',id:'petalos',nombre:'Petal Storm',ver:'↓ ↙ ← + X / Y',nota:'Four thrusts, moving forward. Y travels farther.'},
    {mov:'214',b:'K',id:'shunpo',nombre:'Flash Step',ver:'↓ ↙ ← + A / B',nota:'Vanishes in petals. A cuts from behind, B reappears far away.'},
  ],
  mecanica:['Raijin\'s Drums','Heavy normals, charge specials and motion specials each beat a drum when they connect, as long as it is not the same kind as last time. With three drums, the next special is a thunderbolt and hits much harder.'],
},
emma:{
  nombre:'Emma',titulo:'The Stray of Light',color:'#ffe2a0',luz:0xffe9b8,vida:97,ancho:.28,alto:1.5,altoAg:1.03,cam:.045,corre:.095,atras:.044,salto:.142,saltoX:.058,
  golpes:{ // báculo de cristal y alas: molesta de lejos y en el aire, y de cerca vive de apartarse a tiempo
    LP:{st:5,ac:3,rc:9,dmg:4,box:[.1,1.25,.7,1.5],hs:16,bs:11,kb:.045,el:'puno',tr:0},
    HP:{st:12,ac:4,rc:21,dmg:9,box:[.1,2,.4,2.1],hs:23,bs:15,kb:.1,el:'luz',tr:'S'},
    LK:{st:5,ac:4,rc:11,dmg:4,box:[.1,1.2,.3,1.1],hs:16,bs:11,kb:.05,el:'puno',tr:0},
    HK:{st:11,ac:4,rc:20,dmg:8,box:[.1,1.8,.5,1.7],hs:22,bs:16,kb:.12,el:'luz',tr:'S'},
    cLP:{st:5,ac:3,rc:10,dmg:3,box:[.1,1.3,.3,1],hs:16,bs:11,kb:.045,el:'puno',tr:0},
    cHP:{st:8,ac:5,rc:22,dmg:9,box:[0,1.35,.6,2.7],hs:24,bs:15,kb:.05,launch:.118,aire:1,el:'luz',tr:'S'},
    cLK:{st:5,ac:4,rc:11,dmg:3,box:[.1,1.2,0,.42],lvl:'l',hs:16,bs:11,kb:.045,el:'puno',tr:0},
    cHK:{st:10,ac:4,rc:22,dmg:7,box:[.1,1.9,0,.5],lvl:'l',cae:1,hs:22,bs:15,kb:.08,el:'luz',tr:'S'},
    jL:{st:5,ac:9,rc:5,dmg:4,box:[0,1.05,.1,1.1],lvl:'h',hs:17,bs:12,kb:.05,el:'puno',tr:0},
    jH:{st:9,ac:6,rc:7,dmg:9,box:[0,1.65,-.1,1.6],lvl:'h',hs:22,bs:15,kb:.08,el:'luz',tr:'S'},
    TH:{agarre:1,st:5,ac:2,rc:22,dmg:12,alc:1,gt:46,gr:24,sep:.75,el:'luz'},
    destello:{esp:1,st:14,ac:2,rc:24,dmg:8,sinCaja:1,proy:{tipo:'luz',en:14,vL:.05,vH:.09,y:1.05,box:[-.35,.35,-.42,.42],vida:190},hs:21,bs:15,kb:.07,el:'luz',tr:'S'},
    alba:{esp:1,st:5,ac:14,rc:0,cae:1,dmg:11,box:[-.3,1.3,.4,2.7],hs:24,bs:17,kb:.06,launch:.112,aire:1,inv:[0,8],salta:{t:5,vy:.115,vyH:.142,vx:.022},rcSuelo:20,el:'luz',tr:'S'},
    flor:{esp:1,st:17,ac:2,rc:17,dmg:10,sinCaja:1,proy:{tipo:'sello',en:17,L:1.2,H:2.7,mecha:30,brota:6,box:[-.5,.5,0,2.1],vida:44},hs:24,bs:18,kb:.03,launch:.09,aire:1,cae:1,el:'luz',tr:'S'},
    picada:{esp:1,st:22,ac:22,rc:0,dmg:11,box:[-.2,1.3,-.3,1.1],lvl:'h',cae:1,hs:25,bs:16,kb:.08,salta:{t:6,vy:.118,vyH:.125,vx:.035,vxH:.062},rcSuelo:13,el:'luz',tr:'S'},
    velo:{esp:1,st:9,ac:12,rc:22,dmg:9,golpesEn:[9,15],borra:1,box:[-1.1,1.3,0,2.1],hs:22,bs:15,kb:.09,el:'luz',tr:'S'},
    super:{esp:1,sup:1,st:12,ac:44,rc:34,dmg:31,golpesEn:[12,20,28,36,50],box:[-1.2,3.2,0,2.6],hs:32,bs:22,kb:.02,cae:1,aire:1,inv:[0,16],pausa:52,pausaEn:4,el:'luz',tr:'S'},
  },
  especiales:[
    {mov:'236236',b:'HP',id:'super',nombre:'Break of Day',ver:'↓ ↘ → ↓ ↘ → + Y',nota:'Super. Needs a full meter.'},
    {mov:'623',b:'P',id:'alba',nombre:'First Light',ver:'→ ↓ ↘ + X / Y',nota:'Beats jump-ins. Cannot be hit at the start.'},
    {mov:'236',b:'P',id:'destello',nombre:'Lantern Moth',ver:'↓ ↘ → + X / Y',nota:'A moth of light. X drifts slowly, Y is faster.'},
    {mov:'214',b:'P',id:'flor',nombre:'Dawn Garden',ver:'↓ ↙ ← + X / Y',nota:'Plants a seed that blooms after a moment. Y plants it farther away.'},
    {mov:'236',b:'K',id:'picada',nombre:'Falling Star',ver:'↓ ↘ → + A / B',nota:'Flies up and dives staff first. Must be blocked standing. B travels farther.'},
    {mov:'214',b:'K',id:'velo',nombre:'Veil of Wings',ver:'↓ ↙ ← + A / B',nota:'Hits on both sides and erases projectiles.'},
  ],
  mecanica:['Three Moths','Every special that touches the rival, even a blocked one, brings a moth of light to her side. With three of them, the next special is bigger, hits harder and heals recent damage.'],
},
};
// The Vow parte de las posturas de Vornak, con la cadera más alta, los brazos más abiertos y las plantas en el suelo
{const P=DATOS.voto.poses={},an=(v,s)=>[s*(Math.abs(v[0])*1.05+.1),v[1],v[2]*.95],pie=v=>[v[0]*1.3,v[1]+.08,v[2]*1.15];
for(const[n,p]of Object.entries(DATOS.vornak.poses)){const q=P[n]={...p,j:0};if(q.hy)q.hy*=1.25;if(q.R)q.R=an(q.R,-1);if(q.L)q.L=an(q.L,1);for(const k of['FR','FL'])if(q[k])q[k]=pie(q[k])}
Object.assign(P.stand,{lp:.08,hp:.1,R:[-.62,.05,.4],L:[.6,.05,.42]})}
// Vaelen y Astrid parten de las posturas de Kaelor: casi todo su movimiento viene de las capturas
for(const[t,d]of[['vaelen',{stand:{hy:.96,R:[-.3,.1,.2]},air:{R:[-.4,.4,.2],L:[.4,.4,.2]}}],['astrid',{stand:{hy:.97},air:{R:[-.35,.3,.15],L:[.3,.4,.2]}}],['lobo',{stand:{hy:1.05,R:[-.38,.12,.3],L:[.36,.05,.3]},air:{R:[-.4,.35,.2],L:[.36,.45,.2]}}],['lynk',{stand:{hy:.96,R:[-.36,.1,.1],L:[.3,.1,.36]},air:{R:[-.4,.35,.2],L:[.32,.3,.3]}}],['isolde',{stand:{hy:.96,R:[-.3,.05,.25],L:[.26,.05,.3]},air:{R:[-.4,.35,.2],L:[.32,.3,.3]}}],['paula',{stand:{hy:.98,R:[-.3,.1,.2],L:[.26,.1,.3]},air:{R:[-.4,.35,.2],L:[.32,.3,.3]}}],['maia',{stand:{hy:.96,R:[-.3,.1,.2],L:[.26,.1,.3]},air:{R:[-.4,.35,.2],L:[.32,.3,.3]}}],['emma',{stand:{hy:.96,R:[-.3,.1,.2],L:[.26,.1,.3]},air:{R:[-.4,.35,.2],L:[.32,.3,.3]}}]]){
  const K=DATOS.kaelor.poses,P=DATOS[t].poses={};for(const n in K)P[n]={...K[n],...d[n]};
}
{const K=DATOS.kaelor.golpes,G=DATOS.lobo.golpes,de={embate:'ola',luna:'colmillo',remolino:'paso',salto:'jH'};for(const n in G){const k=K[de[n]||n];G[n].k=k.k;if(k.gk)G[n].gk=k.gk}}
{const K=DATOS.kaelor.golpes,G=DATOS.lynk.golpes,de={disco:'ola',alza:'colmillo',envite:'paso',caida:'jH',arco:'ola'};for(const n in G){const k=K[de[n]||n];G[n].k=k.k;if(k.gk)G[n].gk=k.gk}}
{const K=DATOS.kaelor.golpes,G=DATOS.isolde.golpes,de={tiro:'ola',ronda:'paso',campanada:'colmillo',doblar:'ola',cielo:'jH'};for(const n in G){const k=K[de[n]||n];G[n].k=k.k;if(k.gk)G[n].gk=k.gk}}
{const K=DATOS.kaelor.golpes,G=DATOS.paula.golpes,de={vals:'paso',rosa:'colmillo',dedos:'ola',lucero:'ola',gjete:'jH'};for(const n in G){const k=K[de[n]||n];G[n].k=k.k;if(k.gk)G[n].gk=k.gk}}
{const K=DATOS.kaelor.golpes,G=DATOS.maia.golpes,de={iai:'paso',grulla:'colmillo',rayo:'ola',petalos:'paso',shunpo:'ola'};for(const n in G){const k=K[de[n]||n];G[n].k=k.k;if(k.gk)G[n].gk=k.gk}}
{const K=DATOS.kaelor.golpes,G=DATOS.emma.golpes,de={destello:'ola',alba:'colmillo',flor:'ola',picada:'jH',velo:'paso'};for(const n in G){const k=K[de[n]||n];G[n].k=k.k;if(k.gk)G[n].gk=k.gk}}
{const G=DATOS.astrid.golpes;G.balaAlta={...G.bala,k:G.balaAlta.k,proy:{...G.bala.proy,alta:1}}}
/* ---------- Focus, especiales EX y Ultras ---------- */
// EX = versión reforzada de cada especial. Cuesta un cuarto de barra y usa los mismos dibujos que la normal, pero encendida.
const EX={
  kaelor:{ola:{dmg:12,cae:1,fuerza:2,proy:{vL:.105,vH:.105}},colmillo:{dmg:15,inv:[0,16]},paso:{dmg:12,cae:1,arm:[1,20],mueve:[[3,16,.125,.125]]}},
  vornak:{zarpa:{dmg:14,inv:[0,12]},embestida:{dmg:16,armN:2,arm:[1,32],mueve:[[12,32,.115,.115]]},abrazo:{dmg:23,alc:1.6,inv:[0,10]}},
  vaelen:{glifo:{dmg:12,cae:1,fuerza:2,proy:{vL:.092,vH:.092}},sello:{dmg:13,cae:1,proy:{mecha:19,box:[-.7,.7,0,2.3]}},tinta:{dmg:14,inv:[0,16]}},
  astrid:{bala:{dmg:12,cae:1,bala:0,ven:120,proy:{vL:.3,vH:.3}},frasco:{dmg:9,ven:220,proy:{nube:330,radio:1}},sombra:{rc:7,inv:[1,22]}},
  voto:{puno:{dmg:11,arm:[2,20],proy:{vL:.1,vH:.1}},carga:{dmg:12,armN:2,mueve:[[14,36,.115,.115]]},condena:{dmg:19,alc:1.7,inv:[0,12]}},
  lobo:{embate:{dmg:14,cae:1,arm:[1,26],mueve:[[5,27,.115,.115]]},luna:{dmg:14,inv:[0,16]},remolino:{dmg:16,inv:[0,12],mueve:[[8,28,.06,.06]]},salto:{dmg:13,inv:[0,14]}},
  lynk:{disco:{dmg:12,cae:1,fuerza:2,proy:{vL:.1,vH:.1}},alza:{dmg:14,inv:[0,16]},envite:{dmg:14,cae:1,armN:2,arm:[1,24],mueve:[[6,22,.12,.12]]},caida:{dmg:14,inv:[0,14]},arco:{dmg:13,cae:1,fuerza:2,proy:{vL:.3,vH:.3}}},
  isolde:{tiro:{dmg:15,cae:1,lanza:{de:.6,L:4.9,H:4.9}},ronda:{dmg:17,inv:[0,12],mueve:[[10,54,.045,.045]]},campanada:{dmg:14,inv:[0,16]},doblar:{dmg:11,cae:1,fuerza:2,proy:{vL:.14,vH:.14}},cielo:{dmg:15,inv:[0,12]}},
  paula:{vals:{dmg:16,inv:[0,12],mueve:[[8,48,.06,.06]]},rosa:{dmg:14,inv:[0,16]},dedos:{dmg:13,cae:1,mueve:[[4,14,.1,.1]]},lucero:{dmg:12,cae:1,fuerza:2,proy:{vL:.13,vH:.13}},gjete:{dmg:15,inv:[0,14],mueve:[[5,22,.095,.095]]}},
  maia:{iai:{dmg:14,cae:1,inv:[0,12],mueve:[[5,17,.2,.2]]},grulla:{dmg:14,inv:[0,16]},rayo:{dmg:12,cae:1,fuerza:2,proy:{vL:.15,vH:.15}},petalos:{dmg:16,inv:[0,12]},shunpo:{dmg:11,inv:[1,17]}},
  emma:{destello:{dmg:12,cae:1,fuerza:2,proy:{vL:.1,vH:.1}},alba:{dmg:14,inv:[0,16]},flor:{dmg:13,cae:1,proy:{mecha:19,box:[-.7,.7,0,2.3]}},picada:{dmg:14,inv:[0,14]},velo:{dmg:13,inv:[0,14],cae:1}},
};
// Ultra: una entrada que, si toca, sigue sola con golpes del personaje (pasos) y remata con una versión mayor del súper. [golpe, daño]
const ULTRAS={
  kaelor:{nombre:'Pyre of the Last Oath',de:'paso',g:{st:18,ac:6,box:[.1,1.8,0,2.2],mueve:[[4,18,.16,.16]]},pasos:[['LP',3],['HK',4],['HP',6],['super',19]]},
  vornak:{nombre:'Winter Without End',de:'embestida',g:{mueve:[[8,30,.115,.115]]},pasos:[['LP',4],['HP',6],['HK',5],['super',18]]},
  vaelen:{nombre:'Epilogue in Black',de:'tinta',g:{st:8,ac:10,box:[-.3,1.5,0,2.6],mueve:[[5,18,.14,.14]]},pasos:[['LP',3],['HK',5],['HP',5],['super',19]]},
  astrid:{nombre:'Waltz of the Black Plague',de:'HP',g:{mueve:[[4,15,.2,.2]]},pasos:[['LK',3],['HK',4],['HP',6],['super',19]]},
  voto:{nombre:'Judgement of Cinders',de:'carga',g:{mueve:[[10,36,.115,.115]]},pasos:[['LP',4],['HK',5],['HP',6],['super',19]]},
  lobo:{nombre:'Eclipse of the Pack',de:'embate',g:{mueve:[[5,27,.135,.135]]},pasos:[['HP',5],['remolino',9],['super',19]]},
  lynk:{nombre:'Oath of the Lost Sentry',de:'envite',g:{mueve:[[6,24,.145,.145]]},pasos:[['LP',3],['HK',5],['HP',6],['super',19]]},
  isolde:{nombre:'Requiem for the Unforsworn',de:'ronda',g:{st:14,ac:8,golpesEn:0,box:[.1,2,0,2.2],mueve:[[3,14,.16,.16]]},pasos:[['LP',3],['HK',5],['HP',6],['super',19]]},
  paula:{nombre:'The Grand Finale',de:'vals',g:{st:14,ac:8,golpesEn:0,box:[.1,2,0,2.2],mueve:[[3,14,.16,.16]]},pasos:[['LP',3],['HK',5],['HP',6],['super',19]]},
  maia:{nombre:'Night of a Thousand Storms',de:'iai',g:{st:14,ac:8,box:[.1,2,0,2.2],mueve:[[3,14,.16,.16]]},pasos:[['LP',3],['HK',5],['HP',6],['super',19]]},
  emma:{nombre:'The Longest Morning',de:'velo',g:{st:14,ac:8,golpesEn:0,borra:0,box:[.1,2,0,2.2],mueve:[[3,14,.16,.16]]},pasos:[['LP',3],['HK',5],['HP',6],['super',19]]},
};
// Golpes que rompen un Focus o una armadura
const ROMPE={kaelor:['paso'],vornak:['embestida'],vaelen:['sello'],astrid:['frasco'],voto:['carga'],lobo:['salto'],lynk:['envite'],isolde:['cielo'],paula:['gjete'],maia:['iai'],emma:['picada']};
for(const[t,d]of Object.entries(DATOS)){
  const G=d.golpes,U=ULTRAS[t];
  for(const id of ROMPE[t])G[id].romp=1;
  for(const id in EX[t]){const b=G[id],x=EX[t][id];G[id+'_ex']={...b,...x,base:id,ex:1,...(b.proy?{proy:{...b.proy,...x.proy}}:{})}}
  // Focus: cuanto más se carga, más pega. Desde el segundo nivel el rival se desploma y el tercero no se puede bloquear.
  [[5,0],[8,1],[11,1]].forEach(([dmg,q],n)=>{G['foco'+(n?n+1:'')]={base:'foco',foco:n+1,st:9,ac:4,rc:21,dmg,box:[.1,1.75,.3,2],hs:25,bs:17,kb:.07,derrumba:q,imbloq:n===2?1:0,romp:n===2?1:0,el:G.HP.el,tr:G.HP.tr,k:G.HP.k}});
  G.super.romp=1;
  const b=G[U.de];
  G.ultra={...b,lvl:'m',tr:b.tr||G.HP.tr,...U.g,base:U.de,esp:1,sup:1,ultra:1,romp:1,arm:0,cae:0,launch:0,inv:[0,(U.g.st||b.st)+3],rc:38,dmg:5,hs:60,kb:.03,pausa:84,pausaEn:4,nombre:U.nombre};
  G.ultra.pasos=U.pasos.map(([id,dmg],n)=>{const fin=n===U.pasos.length-1;
    return{...G[id],base:id,lvl:'m',esp:1,sup:1,ultra:2,romp:1,fin,dmg,hs:60,kb:.02,launch:fin?.1:0,cae:fin?1:0,congela:0,ven:fin?G[id].ven:0,proy:0,sinCaja:0,armJ:0,pausa:0,pausaEn:-1,inv:0,mueve:0,box:[-.6,4,0,3]}});
}
const regla=(g,id)=>{
  g.id=g.base||id;id=g.id;g.lvl=g.lvl||'m';g.rango=g.sup||g.foco?4:g.esp?3:/H/.test(id)&&id!=='TH'?2:1;
  g.cad=g.rango===2?id==='HP'?2:id==='cHP'?2.2:2.5:g.rango; // lugar en una cadena
  if(g.rango===1&&!g.agarre&&id[0]!=='j')g.hs+=3;
};
for(const c of Object.values(DATOS))for(const[id,g]of Object.entries(c.golpes)){regla(g,id);if(g.pasos)g.pasos.forEach(regla)}
