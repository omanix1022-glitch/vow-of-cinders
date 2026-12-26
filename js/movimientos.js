// Qué captura de movimiento usa cada estado y cada golpe. Solo cambia cómo se ve: el tiempo y el alcance viven en datos.js.
//
// c = clip de movimientos3d.js. k = [cuadro del juego, cuadro del clip]: así el golpe del actor cae justo en los cuadros que pegan.
// Una lista de varios se encadena; "desde" dice en qué cuadro del juego entra cada uno.
// proc = partes que siguen usando las poses de datos.js (torso, brazos, piernas). piernas = clip aparte para las piernas.
// hy = sube o baja la cadera, lp = inclina el torso, aire = altura de la cadera en el salto, pieY = altura de la patada,
// mece = [de, a] vaivén lento entre dos cuadros, con respiración. dos = las dos manos en la espada.
// hit2 y hitm2 = la otra reacción: se alternan golpe a golpe para que un combo no repita siempre el mismo gesto.
// arriba = clip aparte (en bucle) para el pecho y los brazos. espejo = cambia izquierda por derecha.
// pausa = [de, a] cuadros del clip que corren durante la pausa del súper.

const CAIDA=[[0,127],[8,146],[14,166],[26,190]];
const MOVER={
kaelor:{
  estados:{
    idle:{c:'k_idle',mece:[150,158],hy:-.045,dos:1},crouch:{c:'k_agacha',ciclo:1},adelante:{c:'k_anda',amp:1.2},atras:{c:'k_atras',amp:1},
    prejump:{c:'k_salta',k:[[0,2],[4,9]]},air:{c:'k_salta',vuelo:[14,40],aire:.92},land:{c:'k_levanta',rec:[14,42]},
    run:{c:'k_corre',amp:1.12},back:{c:'k_atras',k:[[0,12],[22,42]]},
    block:{c:'k_cubre',rec:[14,30]},blockc:{c:'k_golpe4',rec:[2,40]},
    hit:{c:'k_golpe3',rec:[12,28,72]},hitm:{c:'k_golpe2',rec:[10,28,70]},hitc:{c:'k_golpe5',rec:[4,20,56]},
    hit2:{c:'e_golpeI',rec:[6,26,84]},hitm2:{c:'e_golpeD',rec:[6,28,84]},
    thrown:{c:'k_golpe3',k:[[0,12],[10,29]]},launch:{c:'v_muere',vuelo:[104,126],aire:.5},down:{c:'v_muere',k:CAIDA},
    getup:[{c:'k_muere',k:[[0,112],[11,64]]},{desde:11,c:'k_levanta',k:[[11,8],[20,42]]}],
    win:[{c:'k_idle4',k:[[0,0],[34,40],[80,108]]},{desde:80,c:'k_idle4',vaiven:[108,118]}],
  },
  golpes:{
    LP:{c:'k_guante',k:[[0,0],[5,34],[8,41],[17,84]]},
    cLP:{c:'k_punza',k:[[0,0],[5,48.4],[8,55.4],[17,114]],piernas:'k_agacha',hy:-.17},
    HP:{c:'k_tajo',k:[[0,16],[6,28],[10,37],[13,44],[21,50],[35,74]]},
    LK:{c:'k_baja',k:[[0,0],[6,46],[9,53],[19,116]]},
    HK:{c:'k_gira',k:[[0,0],[10,61.6],[14,68.6],[32,144]]},
    cHP:{c:'k_golf',k:[[0,0],[8,58],[13,65],[35,144]],hy:-.05},
    cLK:{c:'k_raspa',k:[[0,0],[6,46],[9,53],[19,112]],pieY:.4,hy:-.3,lp:.12},
    cHK:{c:'k_rueda',k:[[0,0],[10,67.6],[14,74.6],[37,162]],pieY:.13,hy:-.38,lp:.2},
    jL:{c:'k_corta',k:[[0,0],[5,42.4],[14,49.4],[20,108]],aire:1},
    jH:{c:'k_picada',k:[[0,0],[9,54.4],[15,61.4],[24,120]],aire:1},
    TH:{c:'k_conjuro',k:[[0,6],[5,21],[10,28],[29,64]]},
    TH_g:[{c:'k_conjuro',k:[[0,21],[12,34]]},{desde:10,c:'k_empuja',k:[[10,32.4],[18,54.4],[24,67.4],[31,76.4],[46,132]]}],
    ola:{c:'k_lanza',k:[[0,21.2],[8,53.2],[13,85.2],[17,93.2],[24,105.2],[43,180]],hy:-.08,lp:.08},
    colmillo:{c:'k_colmillo',k:[[0,26],[5,54],[9,64],[17,80],[30,106],[42,156]],aire:1.05},
    paso:{c:'k_clava',k:[[0,14.4],[5,32.4],[15,58.4],[20,74.4],[25,82.4],[41,162]],hy:-.1,lp:.12},
    super:{c:'k_invoca',k:[[0,20],[4,40],[5,104],[12,148],[34,176],[46,205],[62,262]],pausa:[40,104]},
  },
},
vornak:{
  estados:{
    idle:{c:'v_idle',ciclo:1},crouch:{c:'v_idle',ciclo:1,hy:-.27,lp:.3},adelante:{c:'v_anda',amp:1.12},atras:{c:'v_anda',amp:1},
    prejump:{c:'v_brinca',k:[[0,46],[4,64]]},air:{c:'v_brinca',vuelo:[80,116],aire:1,proc:'brazos'},land:{c:'v_brinca',rec:[128,165]},
    run:{c:'v_corre',amp:1.3},back:{c:'v_anda',k:[[0,40],[22,4]]},
    hit:{c:'k_golpe3',rec:[12,28,72],proc:'brazos'},hitm:{c:'k_golpe2',rec:[10,28,70],proc:'brazos'},hitc:{c:'k_golpe5',rec:[4,20,56],proc:'brazos',hy:.12},
    block:{c:'k_cubre',rec:[18,36]},blockc:{c:'k_cubre',rec:[18,36],hy:-.2,lp:.12},hit2:{c:'e_golpeI',rec:[6,26,84]},hitm2:{c:'e_golpeD',rec:[6,28,84]},thrown:{c:'u_vuela',k:[[0,0],[10,8]]},
    launch:{c:'v_muere',vuelo:[104,126],aire:.55},down:{c:'v_muere',k:CAIDA,hy:-.07},
    getup:[{c:'v_muere',k:[[0,150],[12,112]]},{desde:12,c:'v_brinca',k:[[12,130],[20,165]]}],
    win:[{c:'v_ruge',k:[[0,30],[260,290]]},{desde:260,c:'v_idle',ciclo:1}],
  },
  golpes:{
    LP:{c:'v_oso',k:[[0,0],[6,52],[9,59],[19,114]]},
    cLP:{c:'v_oso2',k:[[0,0],[6,49.6],[9,56.6],[19,114]],hy:-.27,lp:.2},
    HP:{c:'v_gorila',k:[[0,0],[14,79.6],[18,86.6],[39,168]]},
    LK:{c:'v_patada',k:[[0,0],[7,46],[10,53],[21,112]],pieY:.6},
    cHK:{c:'v_rasa',k:[[0,0],[12,67.6],[16,74.6],[40,144]],hy:-.33,lp:.35},
    jL:{c:'v_osoaire',k:[[0,0],[6,52],[15,59],[24,114]],aire:1},
    jH:{c:'v_gorilaaire',k:[[0,0],[10,67.6],[17,74.6],[24,144]],aire:1},
    zarpa:{c:'v_mazo',k:[[0,36],[8,86],[13,122],[17,159],[27,181],[44,282]],aire:1},
    embestida:{c:'v_cuatro',k:[[0,0],[12,70],[32,230],[40,280],[54,384]],hy:-.04},
    cHP:{c:'v_alza',k:[[0,0],[9,61.6],[14,68.6],[38,144]]},
    HK:{c:'v_cuernos',k:[[0,0],[12,54.4],[17,61.4],[37,132]]},
    cLK:{c:'v_patada2',k:[[0,0],[7,46],[10,53],[21,112]],pieY:.22,hy:-.27,lp:.2},
    TH_g:[{c:'v_sujeta',k:[[0,58],[8,76],[16,94]]},{desde:13,c:'v_aplasta',k:[[13,34],[20,92],[27,140],[34,162],[48,264]]}],
    abrazo:{c:'v_atrapa',k:[[0,36],[7,96],[12,106],[44,216]]},
    abrazo_g:[{c:'v_sujeta',k:[[0,72],[10,86],[16,78]]},{desde:16,c:'v_aplasta2',k:[[16,52],[27,96],[46,108],[53,164],[60,186],[78,300]],hy:.3,lp:-.2}],
    super:{c:'v_ruge',k:[[0,20],[4,30],[5,64],[12,74],[40,110],[52,135]],pausa:[30,64]},
  },
},
vaelen:{
  estados:{
    idle:{c:'e_idle',ciclo:1},crouch:{c:'e_agacha',ciclo:1},adelante:{c:'e_anda',amp:1.1},atras:{c:'e_atras',amp:1},
    prejump:{c:'e_salta',k:[[0,10],[4,24]]},air:{c:'e_salta',vuelo:[42,68],aire:.95},land:{c:'e_salta',rec:[80,116]},
    run:{c:'e_corre',amp:1},back:{c:'e_huye',k:[[0,2],[22,34]]},
    block:{c:'e_bloquea',rec:[8,30]},blockc:{c:'e_bloquea',rec:[8,30],piernas:'e_agacha',lp:.15},
    hit:{c:'e_golpe',rec:[8,26,78]},hitm:{c:'e_golpe1',rec:[14,36,70]},hitc:{c:'k_golpe5',rec:[4,20,56]},
    hit2:{c:'e_golpeD',rec:[6,28,84]},hitm2:{c:'e_golpeI',rec:[6,26,84]},
    thrown:{c:'k_golpe3',k:[[0,12],[10,29]]},launch:{c:'e_muere',vuelo:[98,122],aire:.5},down:{c:'e_muere',k:[[0,122],[9,140],[24,190]]},
    getup:[{c:'k_muere',k:[[0,112],[11,64]]},{desde:11,c:'k_levanta',k:[[11,8],[20,42]]}],
    win:[{c:'e_brota',k:[[0,10],[50,84]]},{desde:50,c:'e_brota',vaiven:[84,98]}],
  },
  golpes:{
    LP:{c:'e_mano1',k:[[0,32],[6,54],[9,64],[19,104]]},
    cLP:{c:'e_lanza',k:[[0,0],[6,55.6],[9,62.6],[19,120]],piernas:'e_agacha',lp:.12},
    HP:{c:'e_zancada',k:[[0,0],[13,76],[17,83],[35,174]]},
    LK:{c:'e_patada',k:[[0,0],[7,46],[10,53],[21,110]],pieY:.6},
    HK:{c:'e_patada2',k:[[0,0],[14,58],[19,65],[38,138]]},
    cHP:{c:'e_invoca',k:[[0,0],[9,53.2],[14,60.2],[37,132]]},
    cLK:{c:'e_patada3',k:[[0,0],[7,43.6],[10,50.6],[21,102]],pieY:.15,hy:-.27,lp:.15},
    cHK:{c:'e_gira',k:[[0,0],[12,77.2],[16,84.2],[40,144]],hy:-.35,lp:.3},
    jL:{c:'e_pateaaire',k:[[0,0],[6,43.6],[15,50.6],[24,102]],aire:.95},
    jH:{c:'e_lanzaaire',k:[[0,0],[10,70],[17,77],[24,156]],aire:.95},
    TH:{c:'e_mano1',k:[[0,32],[6,54],[11,66],[31,110]]},
    TH_g:[{c:'e_levanta',k:[[0,5.2],[9,45.2],[20,89.2]]},{desde:20,c:'e_arroja',k:[[20,32],[23,86],[30,108],[37,122],[53,216]]}],
    glifo:{c:'e_apunta',k:[[0,8],[7,46],[14,80],[20,94],[39,180]]},
    sello:{c:'e_alza',k:[[0,12],[10,36],[17,48],[24,62],[38,104]]},
    tinta:{c:'e_tinta',k:[[0,20],[6,66],[14,90],[41,216]]},
    super:{c:'e_dirige',k:[[0,1.2],[4,25.2],[5,135.2],[14,181.2],[40,245.2],[70,372]],pausa:[25.2,135.2]},
  },
},
astrid:{
  estados:{
    idle:{c:'a_idle',ciclo:1},crouch:{c:'a_rodilla',ciclo:1},adelante:{c:'a_anda',amp:1.15},atras:{c:'a_atras',amp:1.1},
    prejump:{c:'a_salta',k:[[0,16],[4,34]]},air:{c:'a_salta',vuelo:[52,76],aire:.95},land:{c:'a_salta',rec:[84,112]},
    run:{c:'a_corre',amp:1.15},back:{c:'a_huye',k:[[0,1],[22,30]]},
    block:{c:'e_cubre',rec:[0,40],hy:.1},blockc:{c:'e_bloquea',rec:[8,30],piernas:'a_rodilla',lp:.1},
    hit:{c:'k_golpe3',rec:[12,28,72]},hitm:{c:'k_golpe2',rec:[10,28,70]},hitc:{c:'k_golpe5',rec:[4,20,56]},
    hit2:{c:'e_golpeI',rec:[6,26,84]},hitm2:{c:'e_golpeD',rec:[6,28,84]},
    thrown:{c:'k_golpe3',k:[[0,12],[10,29]]},launch:{c:'u_vuela',vuelo:[4,22],aire:.55},down:{c:'u_vuela',k:[[0,22],[10,34],[22,50]]},
    getup:{c:'u_levanta',k:[[0,6],[10,42],[20,78]]},
    win:[{c:'a_baja',k:[[0,0],[46,60]]},{desde:46,c:'a_rodilla',ciclo:1}],
  },
  golpes:{
    LP:{c:'u_jab',k:[[0,2],[5,13],[8,20],[16,48]]},
    cLP:{c:'u_jab',k:[[0,2],[5,13],[8,20],[16,48]],piernas:'a_rodilla',lp:.12},
    HP:{c:'a_estocada',k:[[0,0],[11,82],[15,89],[32,180]]},
    LK:{c:'a_patada',k:[[0,0],[5,58],[8,65],[18,126]],pieY:.6},
    HK:{c:'a_hacha',k:[[0,0],[10,70],[14,77],[31,156]]},
    cHP:{c:'k_tajo4',k:[[0,33],[8,43],[13,54],[18,60],[34,98]]},
    cLK:{c:'a_patada2',k:[[0,0],[5,34],[8,41],[18,102]],pieY:.15,hy:-.27,lp:.15},
    cHK:{c:'a_medialuna',k:[[0,0],[9,58],[13,65],[35,126]],pieY:.2,hy:-.3,lp:.15},
    jL:{c:'a_pateaaire',k:[[0,0],[5,58],[14,65],[18,126]],aire:.95},
    jH:{c:'a_hachaaire',k:[[0,0],[9,58],[15,65],[21,126]],aire:.95},
    TH:{c:'k_conjuro',k:[[0,6],[5,21],[10,28],[29,64]]},
    TH_g:[{c:'a_sujeta',k:[[0,34],[6,60],[12,70]]},{desde:12,c:'a_quemarropa',k:[[12,26],[20,66],[24,72],[30,86],[46,204]]}],
    bala:{c:'u_dispara',k:[[0,0],[13,0],[16,6],[22,16],[40,38]]},balaAlta:{c:'a_idle',ciclo:1,proc:'torso brazos'},
    frasco:{c:'a_frasco',k:[[0,22.4],[9,58.4],[16,86.4],[23,104.4],[38,192]]},
    sombra:[{c:'a_esfuma',k:[[0,12],[13,66]]},{desde:14,c:'a_aparece',k:[[14,42],[29,186]]}],
    super:[{c:'a_idle',ciclo:1,proc:'torso brazos'},{desde:9,c:'u_apunta',ciclo:1}],
  },
},
voto:{
  estados:{
    idle:{c:'v_idle',ciclo:1,lp:-.14},crouch:{c:'v_idle',ciclo:1,hy:-.34,lp:.2},adelante:{c:'v_anda',amp:1.12,lp:-.12},atras:{c:'v_anda',amp:1,lp:-.18},
    prejump:{c:'v_brinca',k:[[0,46],[4,64]]},air:{c:'v_brinca',vuelo:[80,116],aire:1.25},land:{c:'v_brinca',rec:[128,165]},
    run:{c:'v_corre',amp:1.25},back:{c:'v_anda',k:[[0,40],[22,4]]},
    hit:{c:'k_golpe3',rec:[12,28,72],proc:'brazos'},hitm:{c:'k_golpe2',rec:[10,28,70],proc:'brazos'},hitc:{c:'k_golpe5',rec:[4,20,56],proc:'brazos'},
    block:{c:'k_cubre',rec:[18,36]},blockc:{c:'k_cubre',rec:[18,36],hy:-.2,lp:.12},hit2:{c:'e_golpeI',rec:[6,26,84]},hitm2:{c:'e_golpeD',rec:[6,28,84]},thrown:{c:'u_vuela',k:[[0,0],[10,8]]},
    launch:{c:'v_muere',vuelo:[104,126],aire:.65},down:{c:'v_muere',k:CAIDA,hy:-.06},
    getup:[{c:'v_muere',k:[[0,150],[12,112]]},{desde:12,c:'v_brinca',k:[[12,130],[20,165]]}],
    win:[{c:'v_flexiona',k:[[0,60],[190,250]]},{desde:190,c:'v_idle',ciclo:1,lp:-.14}],
  },
  golpes:{
    LP:{c:'w_corto',k:[[0,0],[8,58],[11,65],[23,120]]},
    cLP:{c:'w_reves',k:[[0,0],[8,53.2],[11,60.2],[23,120]],hy:-.3,lp:.2},
    HP:{c:'w_recto',k:[[0,0],[17,73.6],[21,80.6],[45,162]]},
    LK:{c:'w_empuja',k:[[0,0],[9,58],[12,65],[24,126]],pieY:.6},
    HK:{c:'w_circular',k:[[0,0],[14,82],[19,89],[41,168]]},
    cHP:{c:'k_tajo4',k:[[0,33],[12,43],[17,54],[23,60],[43,98]]},
    cLK:{c:'w_baja',k:[[0,0],[9,58],[12,65],[25,126]],pieY:.15,hy:-.3,lp:.2},
    cHK:{c:'v_zarpazo',k:[[0,48],[11,72],[16,83],[23,91],[45,138]],hy:-.3,lp:.5},
    jL:{c:'w_voladora',k:[[0,0],[7,46],[16,53],[20,96]],aire:1.25},
    jH:{c:'w_mazazo',k:[[0,0],[12,82],[20,89],[28,156]],aire:1.25},
    puno:{c:'w_suelo',k:[[0,21.2],[12,67.2],[20,92.2],[26,105.2],[51,192]],hy:-.42,lp:.45},
    carga:[{c:'v_corre',carrera:.085,hy:-.06,lp:.2},{desde:24,c:'w_embiste',k:[[24,4.4],[33,44.4],[40,56.4],[60,138]]}],
    furia:{c:'v_ruge',k:[[0,36],[14,56],[26,76],[40,96],[56,140]]},
    TH_g:[{c:'w_sujeta',k:[[0,58],[7,72],[16,112]]},{desde:13,c:'w_remata',k:[[13,26],[22,70],[29,97],[36,110],[50,192]]}],
    super:[{c:'v_ruge',k:[[0,20],[4,30],[5,86],[8,96]],pausa:[30,86]},{desde:8,c:'v_salto',k:[[8,89],[12,93],[16,106],[20,112],[52,132],[72,190]]}],
  },
},
lobo:{ // siempre con una espada en cada mano
  estados:{
    idle:{c:'u_idle',ciclo:1},crouch:{c:'e_agacha',ciclo:1,arriba:'u_idle',lp:.1},adelante:{c:'u_anda',amp:1.15,arriba:'u_idle',hy:-.1},atras:{c:'u_anda',amp:1,arriba:'u_idle',hy:-.1},
    prejump:{c:'u_brinca',k:[[0,0],[4,10]]},air:{c:'u_aire',ciclo:1,aire:1},land:{c:'u_cae',rec:[14,40]},
    run:{c:'u_trota',amp:1,lp:.16},back:{c:'e_huye',k:[[0,2],[22,34]],arriba:'u_idle'},
    block:{c:'g_patada',rec:[76,86]},blockc:{c:'g_patada',rec:[76,86],piernas:'e_agacha',hy:-.26,lp:.12},
    hit:{c:'e_golpeI',rec:[6,26,84]},hitm:{c:'e_golpeD',rec:[6,28,84]},hitc:{c:'k_golpe5',rec:[4,20,56]},
    thrown:{c:'u_vuela',k:[[0,0],[10,8]]},launch:{c:'u_vuela',vuelo:[4,22],aire:.6},down:{c:'u_vuela',k:[[0,22],[10,34],[22,50]]},
    getup:{c:'u_levanta',k:[[0,6],[10,42],[20,78]]},
    win:[{c:'v_ruge',k:[[0,30],[260,290]]},{desde:260,c:'u_idle',ciclo:1}],
  },
  golpes:{
    LP:{c:'f_punta',k:[[0,0],[5,34],[8,41],[18,84]],hy:-.1,lp:.1},
    cLP:{c:'f_bajo',k:[[0,0],[5,46],[8,53],[18,96]],piernas:'e_agacha',hy:-.3,lp:.14},
    HP:{c:'f_ancho',k:[[0,0],[12,70],[16,77],[36,156]],hy:-.1,lp:.1},
    LK:{c:'l_low',k:[[0,0],[6,46],[9,53],[19,132]],pieY:.6},
    HK:{c:'l_pisa',k:[[0,0],[11,46],[15,53],[33,132]],pieY:.4},
    cHP:{c:'u_tajoA',k:[[0,6],[5,11],[8,13.4],[13,17],[20,21],[36,26]]},
    cLK:[{c:'l_barre',k:[[0,0],[6,46],[9,53],[19,132]],pieY:.2,hy:-.3,lp:.15},{desde:12,c:'e_agacha',ciclo:1,arriba:'u_idle',lp:.1}],
    cHK:{c:'u_tajoB',k:[[0,6],[7,11.5],[10,13.4],[14,15.6],[22,21],[37,32]],hy:-.12,lp:.3},
    jL:{c:'f_pica',k:[[0,0],[5,34],[14,41],[20,84]],aire:1},
    jH:{c:'f_cae',k:[[0,0],[9,70],[15,77],[24,144]],aire:1},
    TH:{c:'u_directo',k:[[0,0],[5,14],[10,20],[29,58]],espejo:1},
    TH_g:[{c:'u_directo',k:[[0,16],[12,28]],espejo:1},{desde:10,c:'f_empuja',k:[[10,34.4],[18,56.4],[24,67.4],[31,76.4],[46,132]]}],
    embate:{c:'f_taladro',k:[[0,0],[7,46.4],[12,60.4],[27,84.4],[35,102.4],[48,138]]},
    salto:[{c:'f_brinca',k:[[0,14],[5,36],[16,68]],aire:1},{desde:13,c:'f_hunde',k:[[13,38],[22,68],[30,80],[44,102],[60,180]],aire:1}],
    luna:{c:'f_pirueta',k:[[0,2],[5,26],[9,44],[17,78],[34,118],[46,150],[56,174]],aire:1.05},
    remolino:{c:'f_giro',k:[[0,4],[8,34.4],[12,47.4],[28,76.4],[36,92.4],[52,150]],hy:-.12,lp:.1},
    super:[{c:'f_equis',k:[[0,10],[4,16],[5,30],[9,44],[12,58],[15,70]],pausa:[16,30],hy:-.1,lp:.1},{desde:14,c:'f_patada',k:[[14,28.4],[18,54.4],[22,72.4]]},{desde:21,c:'f_giro',k:[[21,33.4],[23,47.4],[32,76.4]],hy:-.12,lp:.1},{desde:31,c:'f_sube',k:[[31,24.4],[36,48.4],[46,68.4],[68,138]],hy:-.1,lp:.1}],
  },
},
};
// Ataque de concentración (cargar y soltar), impulso, desplome y golpe definitivo: se arman con los clips de arriba.
for(const[t,foco,suelta,cae]of[
  ['kaelor',{c:'k_tajo3',k:[[0,14],[14,34],[62,42]]},{c:'k_tajo3',k:[[0,40],[9,50],[13,56],[19,63],[34,104]]},{c:'k_muere',k:[[0,30],[14,58],[36,68],[54,112]]}],
  ['vornak',{c:'v_zarpazo',k:[[0,30],[14,54],[62,60]]},{c:'v_zarpazo',k:[[0,58],[9,73],[13,82],[18,91],[34,142]]},{c:'v_muere',k:[[0,40],[16,86],[36,110],[54,190]],hy:-.07}],
  ['vaelen',{c:'e_empuja',k:[[0,30],[14,54],[62,60]]},{c:'e_empuja',k:[[0,58],[9,80],[13,94],[34,148]]},{c:'e_muere',k:[[0,40],[16,86],[36,110],[54,190]]}],
  ['astrid',{c:'a_lanza',k:[[0,8],[14,30],[62,38]]},{c:'a_lanza',k:[[0,36],[9,56],[13,68],[34,110]]},{c:'k_muere',k:[[0,30],[14,58],[36,68],[54,112]]}],
  ['voto',{c:'v_directo',k:[[0,142],[14,156],[62,166]]},{c:'v_directo',k:[[0,162],[9,178],[13,188],[18,194],[34,222]]},{c:'v_muere',k:[[0,40],[16,86],[36,110],[54,190]],hy:-.06}],
  ['lobo',{c:'u_pesado',k:[[0,6],[14,22],[62,26]]},{c:'u_pesado',k:[[0,25],[9,31],[13,42],[17,47],[34,60]]},{c:'k_muere',k:[[0,30],[14,58],[36,68],[54,112]]}],
]){
  const E=MOVER[t].estados,G=MOVER[t].golpes,s=[].concat(G.super).map(x=>({...x})),b=[].concat(G[DATOS[t].golpes.ultra.base]).map(x=>({...x}));
  E.foco=foco;G.foco=suelta;E.derrumbe=cae;E.dash={...E.run};
  // el definitivo empieza con el gesto del súper y sigue con el especial en que se basa
  const gesto=s[0].k?{...s[0],k:s[0].k.filter(q=>q[0]<=5)}:{c:'a_lanza',k:[[0,8],[4,14],[5,30]],pausa:[14,30]};
  b[0].desde=5;b[0].w=30;G.ultra=[t==='astrid'?{c:'a_baja',k:[[0,0],[4,6],[5,28]],pausa:[6,28]}:gesto,...b]; // Astrid saluda antes de su vals
  // y termina con el súper, ya sin la pausa del principio
  if(s[0].k){s[0].k=s[0].k.filter(q=>q[0]>=5);s[0].k[0]=[0,s[0].k[0][1]];delete s[0].pausa}
  G.superU=s;
}
