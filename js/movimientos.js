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
    idle:{c:'k_guardia',ciclo:1},crouch:{c:'k_agacha',ciclo:1},adelante:{c:'k_paso',amp:1.2},atras:{c:'k_pasob',amp:1.2},
    prejump:{c:'k_brinco',k:[[0,10],[4,34]]},air:{c:'k_brinco',vuelo:[36,74],aire:1},land:{c:'k_brinco',rec:[75,140]},
    run:{c:'k_corre',amp:1.12},back:{c:'k_huye',k:[[0,24],[22,144]]},
    block:{c:'k_cuelga',rec:[0,34]},blockc:{c:'k_cuelga',rec:[0,34],piernas:'k_agacha',hy:-.17,lp:.12},
    hit:{c:'k_golpe3',rec:[12,28,72]},hitm:{c:'k_golpe2',rec:[10,28,70]},hitc:{c:'k_golpe5',rec:[4,20,56]},
    hit2:{c:'e_golpeI',rec:[6,26,84]},hitm2:{c:'e_golpeD',rec:[6,28,84]},
    thrown:{c:'k_vuela',k:[[0,2],[10,7.5]]},launch:{c:'k_vuela',vuelo:[2,13],aire:.6},down:{c:'k_vuela',k:[[0,14],[5,20],[12,30],[20,42],[26,50]]},
    getup:[{c:'k_muere',k:[[0,112],[11,64]]},{desde:11,c:'k_levanta',k:[[11,8],[20,42]]}],
    win:{c:'k_gana',k:[[0,10],[250,272]]},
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
    idle:{c:'v_idle',ciclo:1},crouch:{c:'v_agazapa',ciclo:1},adelante:{c:'v_anda',amp:1.12},atras:{c:'v_anda',amp:1},
    prejump:{c:'v_salta',k:[[0,0],[4,2]]},air:{c:'v_salta',vuelo:[4,32],aire:1},land:{c:'v_salta',rec:[33,36]},
    run:{c:'v_carrera',amp:1},back:{c:'v_anda',k:[[0,40],[22,4]]},
    hit:{c:'k_golpe3',rec:[12,28,72],proc:'brazos'},hitm:{c:'k_golpe2',rec:[10,28,70],proc:'brazos'},hitc:{c:'k_golpe5',rec:[4,20,56],proc:'brazos',hy:.12},
    block:{c:'v_tapa',rec:[0,34]},blockc:{c:'v_tapa',rec:[0,34],hy:-.2,lp:.12},hit2:{c:'e_golpeI',rec:[6,26,84]},hitm2:{c:'e_golpeD',rec:[6,28,84]},thrown:{c:'u_vuela',k:[[0,0],[10,8]]},
    launch:{c:'v_muere',vuelo:[104,126],aire:.55},down:{c:'v_muere',k:CAIDA,hy:-.07},
    getup:[{c:'v_muere',k:[[0,150],[12,112]]},{desde:12,c:'v_brinca',k:[[12,130],[20,165]]}],
    win:[{c:'v_ruge',k:[[0,30],[260,290]]},{desde:260,c:'v_idle',ciclo:1}],win2:[{c:'v_flexiona',k:[[0,60],[190,250]]},{desde:190,c:'v_idle',ciclo:1}],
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
    idle:{c:'e_idle',ciclo:1},crouch:{c:'e_recoge',ciclo:1},adelante:{c:'e_anda',amp:1.1},atras:{c:'e_atras',amp:1},
    prejump:{c:'e_salta',k:[[0,10],[4,24]]},air:{c:'e_salta',vuelo:[42,68],aire:.95},land:{c:'e_salta',rec:[80,116]},
    run:{c:'e_corre',amp:1},back:{c:'e_retira',k:[[0,0],[17,20],[22,20]]},
    block:{c:'e_embozo',rec:[0,34]},blockc:{c:'e_embozo',rec:[0,34],hy:-.22,lp:.1},
    hit:{c:'e_sacude',rec:[0,10,42]},hitm:{c:'e_sacude1',rec:[0,10,42]},hitc:{c:'e_sacude2',rec:[0,10,42]},
    hit2:{c:'e_golpeD',rec:[6,28,84]},hitm2:{c:'e_golpeI',rec:[6,26,84]},
    thrown:{c:'e_voltea',k:[[0,2],[10,20]]},launch:{c:'e_voltea',vuelo:[2,38],aire:.6},down:[{c:'e_voltea',k:[[0,38],[6,50]]},{desde:6,c:'e_muere',k:[[6,150],[20,199]]}],
    getup:{c:'e_espectro',k:[[0,0],[20,78]]},
    win:[{c:'e_calma',k:[[0,0],[250,250]]},{desde:250,c:'e_idle',ciclo:1}],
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
    idle:{c:'a_acecha',ciclo:1},crouch:{c:'a_rodilla',ciclo:1},adelante:{c:'a_anda',amp:1.15},atras:{c:'a_atras',amp:1.1},
    prejump:{c:'a_salta',k:[[0,16],[4,34]]},air:{c:'a_salta',vuelo:[52,76],aire:.95},land:{c:'a_salta',rec:[84,112]},
    run:{c:'a_corre',amp:1.15},back:{c:'a_revuelo',k:[[0,24],[22,144]]},
    block:{c:'e_cubre',rec:[0,40],hy:.1},blockc:{c:'e_bloquea',rec:[8,30],piernas:'a_rodilla',lp:.1},
    hit:{c:'k_golpe3',rec:[12,28,72]},hitm:{c:'k_golpe2',rec:[10,28,70]},hitc:{c:'k_golpe5',rec:[4,20,56]},
    hit2:{c:'e_golpeI',rec:[6,26,84]},hitm2:{c:'e_golpeD',rec:[6,28,84]},
    thrown:{c:'k_golpe3',k:[[0,12],[10,29]]},launch:{c:'u_vuela',vuelo:[4,22],aire:.55},down:{c:'u_vuela',k:[[0,22],[10,34],[22,50]]},
    getup:{c:'u_levanta',k:[[0,6],[10,42],[20,78]]},
    win:[{c:'a_venia',k:[[0,0],[250,250]]},{desde:250,c:'a_acecha',ciclo:1}],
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
    idle:{c:'w_lucha',ciclo:1},crouch:{c:'v_idle',ciclo:1,hy:-.34,lp:.2},adelante:{c:'v_anda',amp:1.12,lp:-.12},atras:{c:'v_anda',amp:1,lp:-.18},
    prejump:{c:'v_brinca',k:[[0,46],[4,64]]},air:{c:'v_brinca',vuelo:[80,116],aire:1.25},land:{c:'v_brinca',rec:[128,165]},
    run:{c:'v_corre',amp:1.25},back:{c:'v_anda',k:[[0,40],[22,4]]},
    hit:{c:'w_dobla',rec:[4,20,64]},hitm:{c:'w_dobla1',rec:[4,20,58]},hitc:{c:'w_dobla2',rec:[4,20,64]},
    block:{c:'w_pecho',rec:[0,34]},blockc:{c:'w_pecho',rec:[0,34],hy:-.26,lp:.1},hit2:{c:'e_golpeI',rec:[6,26,84]},hitm2:{c:'e_golpeD',rec:[6,28,84]},thrown:{c:'w_cae',k:[[0,86],[10,104]]},
    launch:{c:'w_cae',vuelo:[86,122],aire:.5},down:{c:'w_cae',k:[[0,122],[8,136],[16,160],[26,200]]},
    getup:[{c:'v_muere',k:[[0,150],[12,112]]},{desde:12,c:'v_brinca',k:[[12,130],[20,165]]}],
    win:[{c:'w_cruza',k:[[0,0],[250,250]]},{desde:250,c:'w_lucha',ciclo:1}],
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
    idle:{c:'u_idle',ciclo:1},crouch:{c:'f_agacha',ciclo:1},adelante:{c:'f_anda',amp:1,arriba:'u_idle'},atras:{c:'f_atras',amp:1.4,arriba:'u_idle'},
    prejump:{c:'u_brinca',k:[[0,0],[4,10]]},air:{c:'u_aire',ciclo:1,aire:1},land:{c:'u_cae',rec:[14,40]},
    run:{c:'u_trota',amp:1,lp:.16},back:{c:'f_huye',k:[[0,24],[18,96],[22,110.4]]},
    block:{c:'f_rejas',rec:[0,34]},blockc:{c:'f_rejas',rec:[0,34],piernas:'f_agacha',hy:-.12,lp:.12},
    hit:{c:'e_golpeI',rec:[6,26,84]},hitm:{c:'e_golpeD',rec:[6,28,84]},hitc:{c:'k_golpe5',rec:[4,20,56]},
    thrown:{c:'f_vuela',k:[[0,2],[10,20]]},launch:{c:'f_vuela',vuelo:[2,38],aire:.6},down:[{c:'f_vuela',k:[[0,38],[6,50.6]]},{desde:5,c:'u_vuela',k:[[5,28],[12,36],[22,50]]}],
    getup:{c:'u_levanta',k:[[0,6],[10,42],[20,78]]},
    win:[{c:'v_ruge',k:[[0,30],[260,290]]},{desde:260,c:'u_idle',ciclo:1}],
  },
  golpes:{
    LP:{c:'f_punta',k:[[0,0],[5,34],[8,41],[18,84]],hy:-.1,lp:.1},
    cLP:{c:'f_bajo',k:[[0,0],[5,46],[8,53],[18,96]],piernas:'f_agacha',hy:-.16,lp:.14},
    HP:{c:'f_ancho',k:[[0,0],[12,70],[16,77],[36,156]],hy:-.1,lp:.1},
    LK:{c:'l_low',k:[[0,0],[6,46],[9,53],[19,132]],pieY:.6},
    HK:{c:'l_pisa',k:[[0,0],[11,46],[15,53],[33,132]],pieY:.4},
    cHP:{c:'u_tajoA',k:[[0,6],[5,11],[8,13.4],[13,17],[20,21],[36,26]]},
    cLK:[{c:'l_barre',k:[[0,0],[6,46],[9,53],[19,132]],pieY:.2,hy:-.3,lp:.15},{desde:12,c:'f_agacha',ciclo:1}],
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
isolde:{ // la campana y su cadena: nada de puños ni patadas
  estados:{
    idle:{c:'i_idle',ciclo:1},crouch:{c:'i_rodilla',ciclo:1},adelante:{c:'i_anda',amp:1},atras:{c:'i_atras',amp:1},
    prejump:{c:'i_salta',k:[[0,30],[4,60]]},air:{c:'i_aire',vuelo:[0,78],aire:1},land:{c:'i_salta',rec:[94,114]},
    run:{c:'i_corre',amp:1},back:{c:'i_salta',k:[[0,58],[6,70],[14,90],[22,112]]},
    block:{c:'i_tapa',rec:[0,34]},blockc:{c:'i_tapab',rec:[0,34]},
    hit:{c:'i_sufre',rec:[6,26,60]},hitm:{c:'i_dobla',rec:[6,26,60]},hitc:{c:'i_dobla',rec:[6,26,60],piernas:'i_rodilla'},hit2:{c:'e_golpeI',rec:[6,26,84]},hitm2:{c:'e_golpeD',rec:[6,28,84]},
    thrown:{c:'f_vuela',k:[[0,2],[10,20]]},launch:{c:'f_vuela',vuelo:[2,38],aire:.6},down:[{c:'f_vuela',k:[[0,38],[6,50.6]]},{desde:5,c:'u_vuela',k:[[5,28],[12,36],[22,50]]}],
    getup:{c:'u_levanta',k:[[0,6],[10,42],[20,78]]},
    win:{c:'i_despide',k:[[0,0],[170,170]]},
  },
  golpes:{
    LP:{c:'i_toca',k:[[0,16],[5,43.2],[8,50],[18,100]]},cLP:{c:'i_toca',k:[[0,16],[5,43.2],[8,50],[19,100]],piernas:'i_rodilla'},
    LK:{c:'i_pendulo',k:[[0,14],[7,44.4],[11,53],[23,110]]},cLK:{c:'i_pendulo',k:[[0,14],[6,44.4],[9,53],[20,110]],piernas:'i_rodilla'},
    HP:{c:'i_lena',k:[[0,6],[10,46],[15,62.4],[19,72],[44,134]]},HK:{c:'i_martillo',k:[[0,20],[5,32],[14,64],[18,76],[40,104]]},
    cHP:{c:'i_recoge',k:[[0,20],[10,61.2],[15,74],[39,160]]},cHK:{c:'i_friega',k:[[0,6],[13,50.4],[17,62],[44,108]]},
    jL:{c:'i_tambor',k:[[0,14],[5,44.4],[14,60],[24,94]],aire:1},jH:{c:'i_dobla2',k:[[0,14],[9,60],[15,74],[24,116]],aire:1},
    TH:{c:'i_empuja',k:[[0,14],[5,30],[10,40],[29,110]]},TH_g:{c:'i_empuja',k:[[0,20],[14,30],[24,46.8],[30,60],[46,112]]},
    tiro:{c:'i_molino',k:[[0,14],[17,96],[25,112],[31,120],[60,204]]},ronda:[{c:'i_martillo',k:[[0,20],[5,32],[14,64],[34,136]]},{desde:34,c:'i_martillo',k:[[34,65],[54,136],[60,150],[81,154]]}],
    campanada:{c:'i_vuelo',k:[[0,30],[6,74.4],[14,92],[20,110],[38,156]]},doblar:{c:'i_tanido',k:[[0,60],[14,118],[22,150],[30,158],[48,264]]},
    cielo:{c:'i_invoca',k:[[0,6],[14,50],[28,84],[33,94],[53,210]]},
    super:[{c:'i_invoca',k:[[0,20],[4,40],[5,84],[8,90]],pausa:[40,84]},{desde:7,c:'i_martillo',k:[[7,36],[12,64],[22,136]]},{desde:22,c:'i_martillo',k:[[22,65],[32,136],[38,150]]},{desde:38,c:'i_tanido',k:[[38,110],[50,150],[58,165],[86,264]]}],
  },
},
paula:{estados:{
  idle:{c:'p_guardia',ciclo:1},crouch:{c:'p_agacha',ciclo:1},adelante:{c:'p_anda',amp:1.1},atras:{c:'p_atras',amp:1.1},prejump:{c:'p_salta',k:[[0,6],[4,28]]},air:{c:'p_aire',vuelo:[0,30],aire:1},land:{c:'p_salta',rec:[62,114]},run:{c:'p_corre',amp:1.1},back:{c:'p_huye',k:[[0,2],[22,50]]},
  block:{c:'p_tapa',rec:[0,34]},blockc:{c:'p_tapab',rec:[0,34]},hit:{c:'e_golpeI',rec:[6,26,84]},hitm:{c:'e_golpeD',rec:[6,28,84]},hitc:{c:'k_golpe5',rec:[4,20,56]},
  thrown:{c:'f_vuela',k:[[0,2],[10,20]]},launch:{c:'f_vuela',vuelo:[2,38],aire:.6},down:[{c:'f_vuela',k:[[0,38],[6,50.6]]},{desde:5,c:'u_vuela',k:[[5,28],[12,36],[22,50]]}],getup:{c:'p_levanta',k:[[0,40],[7,130],[13,200],[20,262]]},
  win:{c:'p_triunfo',k:[[0,0],[150,174]]},win2:{c:'p_saluda',k:[[0,20],[120,144]]}},golpes:{ // los clips p_* hechos a mano van dos a uno: su cuadro 26 es el 13 del juego
  LP:{c:'p_mano',k:[[0,0],[5,36],[17,102]]},HP:{c:'p_hacha',k:[[0,0],[13,60],[37,180]]},LK:{c:'p_pie',k:[[0,0],[6,37.2],[20,108]]},HK:{c:'p_giro',k:[[0,0],[39,76]]},
  cLP:{c:'p_manob',k:[[0,0],[5,36],[18,102]]},cHP:{c:'p_golf',k:[[0,0],[9,24],[36,150]]},cLK:{c:'p_piebajo',k:[[0,0],[5,31.2],[19,82]]},cHK:{c:'p_barre',k:[[0,0],[42,82]]},
  jL:{c:'p_pieaire',k:[[0,0],[5,31.2],[14,45.2],[18,78]],aire:1},jH:{c:'p_picada',k:[[0,0],[9,30],[15,44.4],[21,78]],aire:1},TH:{c:'p_toma',k:[[0,0],[29,56]]},TH_g:{c:'p_lanza',k:[[0,0],[24,78],[46,180]]},
  vals:{c:'p_espiral',k:[[0,0],[71,180]]},rosa:{c:'p_rosa',k:[[0,0],[47,94]],aire:1.05},dedos:{c:'p_dedos',k:[[0,0],[15,60],[38,168]]},lucero:{c:'p_lucero',k:[[0,0],[21,40],[46,90]]},gjete:{c:'p_jete',k:[[0,10],[8,38],[21,86],[28,92],[49,118]]},
  super:[{c:'p_invoca',k:[[0,0],[4,14],[8,18]],pausa:[14,50]},{desde:6,c:'p_vals',k:[[6,12],[12,26],[22,60],[32,94],[36,106]]},{desde:35,c:'p_jete',k:[[35,24],[43,56],[51,86],[56,92],[64,106]]},{desde:62,c:'p_reverencia',k:[[62,14],[89,100]]}]}},
maia:{estados:{ // dos katanas; los clips m_* van dos a uno, como los p_*
  idle:{c:'m_guardia',ciclo:1},crouch:{c:'m_agacha',ciclo:1},adelante:{c:'m_anda',amp:1.1},atras:{c:'m_atras',amp:1.1},prejump:{c:'m_salta',k:[[0,6],[4,28]]},air:{c:'m_aire',vuelo:[0,78],aire:1},land:{c:'m_salta',rec:[62,114]},run:{c:'m_corre',amp:1.1},back:{c:'m_huye',k:[[0,2],[22,50]]},
  block:{c:'m_tapa',rec:[0,34]},blockc:{c:'m_tapab',rec:[0,34]},hit:{c:'e_golpeI',rec:[6,26,84]},hitm:{c:'e_golpeD',rec:[6,28,84]},hitc:{c:'k_golpe5',rec:[4,20,56]},
  thrown:{c:'f_vuela',k:[[0,2],[10,20]]},launch:{c:'f_vuela',vuelo:[2,38],aire:.6},down:[{c:'f_vuela',k:[[0,38],[6,50.6]]},{desde:5,c:'u_vuela',k:[[5,28],[12,36],[22,50]]}],getup:{c:'m_levanta',k:[[0,0],[20,42]]},
  win:{c:'m_vence',k:[[0,0],[99,198]]}},golpes:{
  LP:{c:'m_lp',k:[[0,0],[16,32]]},HP:{c:'m_hp',k:[[0,0],[16,32],[36,68]]},LK:{c:'m_lk',k:[[0,0],[18,36]]},HK:{c:'m_hk',k:[[0,0],[14,28],[33,64]]},
  cLP:{c:'m_clp',k:[[0,0],[17,34]]},cHP:{c:'m_chp',k:[[0,0],[34,68]]},cLK:{c:'m_clk',k:[[0,0],[18,36]]},cHK:{c:'m_chk',k:[[0,0],[18,36],[36,70]]},
  jL:{c:'m_jl',k:[[0,0],[18,36]],aire:1},jH:{c:'m_jh',k:[[0,0],[21,42]],aire:1},TH:{c:'m_toma',k:[[0,0],[29,58]]},TH_g:{c:'m_lanza',k:[[0,0],[46,92]]},
  iai:{c:'m_iai',k:[[0,0],[7,12],[12,23],[26,44],[42,74]]},grulla:{c:'m_grulla',k:[[0,0],[46,92]],aire:1.05},rayo:{c:'m_rayo',k:[[0,0],[41,82]]},petalos:{c:'m_petalos',k:[[0,0],[38,76],[57,104]]},
  shunpo:{c:'m_shunpo',k:[[0,0],[39,78]]},super:{c:'m_super',k:[[0,0],[88,176]],pausa:[8,12]}}},
emma:{estados:{ // báculo y alas; mezcla de clips de otros y suyos (em_*), elegida por el jugador
  idle:{c:'p_guardia',ciclo:1},crouch:{c:'e_agacha',ciclo:1},adelante:{c:'k_paso',amp:1},atras:{c:'xk_anda2',amp:1},prejump:{c:'em_salta',k:[[0,6],[4,28]]},air:{c:'x_aire',vuelo:[0,64],aire:1},land:{c:'em_salta',rec:[62,114]},run:{c:'k_corre',amp:1},back:{c:'p_huye',k:[[0,2],[22,50]]},
  block:{c:'x_cubrefin',rec:[0,14]},blockc:{c:'i_tapab',rec:[0,34]},hit:{c:'e_golpeI',rec:[6,26,84]},hitm:{c:'e_golpeD',rec:[6,28,84]},hitc:{c:'k_golpe5',rec:[4,20,56]},
  thrown:{c:'f_vuela',k:[[0,2],[10,20]]},launch:{c:'f_vuela',vuelo:[2,38],aire:.6},down:[{c:'f_vuela',k:[[0,38],[6,50.6]]},{desde:5,c:'u_vuela',k:[[5,28],[12,36],[22,50]]}],getup:{c:'u_levanta',k:[[0,6],[10,42],[20,78]]},
  win:{c:'p_triunfo',k:[[0,0],[174,174]]}},golpes:{
  LP:{c:'u_jab',k:[[0,2],[6,15],[16,37]]},HP:{c:'xk_alto',k:[[0,37],[13,68],[36,112]]},LK:{c:'e_patada',k:[[0,35],[6,49],[19,78]]},HK:{c:'p_pieaire',k:[[0,4],[12,33],[34,78]]},
  cLP:{c:'m_hp',k:[[0,10],[6,24],[17,48]]},cHP:[{c:'x_corta2',k:[[0,0],[5,10]]},{desde:4,c:'x_corta2',k:[[4,36],[7,39.5],[9,43],[34,80]]}],cLK:{c:'p_piebajo',k:[[0,22],[6,36],[19,65]]},cHK:{c:'x_deslizaini',k:[[0,0],[11,20],[20,34],[35,8]]},
  jL:{c:'x_corta2',k:[[0,32],[6,46],[18,72]],aire:1},jH:{c:'s_salto',k:[[0,28],[10,49],[21,80]],aire:1},TH:{c:'e_mano3',k:[[0,40],[6,54],[29,105]]},TH_g:{c:'e_empuja',k:[[0,58],[24,83],[46,131]]},
  destello:{c:'x_conjura1',k:[[0,0],[14,24],[39,32]]},alba:{c:'em_alba',k:[[0,0],[47,94]],aire:1.05},flor:{c:'x_invoca',k:[[0,145],[17,186],[35,226]]},picada:{c:'p_giro',k:[[0,0],[23,33],[55,76]]},
  velo:{c:'em_velo',k:[[0,0],[42,84]]},super:{c:'e_mano3',k:[[0,23],[4,30],[5,38],[13,54],[89,126]],pausa:[30,38]}}},
lynk:{ // espada y escudo
  estados:{
    idle:{c:'s_cubre',ciclo:1},crouch:{c:'y_bajo',ciclo:1},adelante:{c:'s_anda',amp:1},atras:{c:'s_anda',amp:1},
    prejump:{c:'y_hacha',k:[[0,8],[4,14]]},air:{c:'y_hacha',vuelo:[18,30],aire:1},land:{c:'y_hacha',rec:[50,78]},
    run:{c:'s_trota',amp:1.35,lp:.22},back:{c:'s_esquiva',k:[[0,58],[14,18],[21,2]]},
    block:{c:'y_encoge',rec:[0,34]},blockc:{c:'y_encoge',rec:[0,34],hy:-.2,lp:.12},
    hit:{c:'y_golpeA',rec:[0,8,26]},hitm:{c:'y_golpeM',rec:[0,8,20]},hitc:{c:'y_golpeB',rec:[0,8,26]},hit2:{c:'e_golpeI',rec:[6,26,84]},hitm2:{c:'e_golpeD',rec:[6,28,84]},
    thrown:{c:'y_ladea',k:[[0,6],[10,30]]},launch:{c:'y_ladea',vuelo:[6,54],aire:.6},down:{c:'y_ladea',k:[[0,56],[10,68],[26,74]]},
    getup:{c:'y_alza',k:[[0,0],[20,186]]},
    win:[{c:'s_combo2',k:[[0,3],[9,15],[14,19],[20,26],[30,40]]},{desde:28,c:'y_cielo',k:[[28,0],[278,250]]}],
  },
  golpes:{
    LP:{c:'s_combo1',k:[[0,11],[4,21],[6,25],[8,28],[11,32],[17,38]]},cLP:{c:'s_combo1',k:[[0,10],[5,23],[8,27],[18,44]],hy:-.24,lp:.1},
    HP:{c:'s_doble',k:[[0,28],[7,41],[12,47.5],[16,51],[24,62],[35,122]]},LK:{c:'y_baja',k:[[0,0],[6,40],[9,47],[19,114]]},HK:{c:'y_corta',k:[[0,0],[11,64],[15,71],[33,162]]},
    cHP:{c:'s_doble',k:[[0,14],[8,28],[13,34],[24,41],[36,44]]},cLK:{c:'y_empuja',k:[[0,0],[6,46],[9,53],[19,120]],hy:-.28,lp:.12},cHK:{c:'s_combo1',k:[[0,8],[7,20],[10,23],[14,27],[22,38],[36,60]],hy:-.28,lp:.22},
    jL:{c:'y_vuela',k:[[0,0],[5,46],[14,53],[24,120]],aire:1},jH:{c:'s_combo1',k:[[0,6],[9,20],[15,28],[24,40]],aire:1},
    TH:{c:'y_escudo',k:[[0,20],[5,30],[10,37],[29,50]]},TH_g:[{c:'y_escudo',k:[[0,30],[12,37]]},{desde:10,c:'s_doble',k:[[10,18],[19,27],[24,32],[31,41],[46,46]]}],
    disco:{c:'s_combo2',k:[[0,3],[9,15],[14,18.5],[19,23],[28,40],[39,98]]},envite:{c:'s_combo1',k:[[0,0],[7,5],[14,11],[23,14],[30,9],[46,0]]},
    alza:{c:'s_salto',k:[[0,0],[5,8],[17,26],[34,46],[42,66],[56,135]],aire:1.05},caida:{c:'s_salto',k:[[0,0],[6,8],[14,30],[22,43],[28,50],[36,70],[48,135]]},
    arco:[{c:'y_tensa',k:[[0,36],[7,54],[14,72],[19,80]]},{desde:21,c:'y_suelta',k:[[21,0],[24,10],[32,26],[46,80]]}],
    super:[{c:'s_combo2',k:[[0,2],[5,10],[12,14],[20,18],[24,23]],pausa:[10,14]},{desde:24,c:'s_combo1',k:[[24,10],[28,21],[31,28]]},{desde:31,c:'s_salto',k:[[31,10],[38,40],[42,46],[48,56],[68,135]]}],
  },
},
};
// Las capturas s_* de Lynk llevan licencia y no están en el repositorio: si faltan, las suplen otras libres.
// Cada una trae la correspondencia [cuadro de la captura que falta, cuadro de la que la suple].
if(!MOV3D.clips.s_idle){
  const LIBRE={s_idle:['y_idle'],s_cubre:['y_idle'],s_anda:['k_paso'],s_trota:['k_corre'],s_golpe:['y_rota',[0,0],[26,20],[84,64]],s_esquiva:['y_rueda',[6,4],[66,72]],s_combo1:['y_tajo',[11,6],[21,19],[25,24],[28,28],[38,40]],s_combo2:['y_tajo',[3,2],[17,23],[21,27],[50,38],[98,72]],
    s_doble:['k_golf',[8,0],[28,58],[34,65],[51,90],[130,144]],s_salto:['y_hacha',[0,5],[8,14],[26,27],[43,38],[50,46],[70,60],[135,80]]};
  const pasa=(P,x)=>{let i=1;while(i<P.length-1&&x>P[i][0])i++;const[a,b]=P[i-1],[c,d]=P[i];return b+(d-b)*Math.max(0,Math.min(1,(x-a)/(c-a)))};
  for(const g of [MOVER.lynk,MOVER.emma].flatMap(Object.values))for(const x of Object.values(g).flat()){
    const[c,...P]=LIBRE[x.c]||[];if(!c)continue;if(c[0]==='k'&&x.amp)x.arriba='y_idle';x.c=c;
    if(P.length){if(x.k)x.k=x.k.map(([t,v])=>[t,pasa(P,v)]);if(x.rec)x.rec=x.rec.map(v=>pasa(P,v));if(x.pausa)x.pausa=x.pausa.map(v=>pasa(P,v))}
  }
}
// Golpes que mostraban el arma extendida antes o después de hacer daño: [cuadro en que de verdad llega, cuadro en que debe verse].
// Se comprime o estira el reloj del clip alrededor de ese punto; los cuadros del combate no cambian.
const PEGA={kaelor:{cHP:[12,9]},vaelen:{HP:[17,14]},astrid:{HP:[14.5,12],cHP:[10,9]},voto:{cHK:[15,16]},lobo:{HP:[18,13],cHK:[14,11],luna:[8,6],remolino:[14,13]},
  lynk:{LP:[4,6],HP:[16,13],caida:[20.5,23]},isolde:{HK:[16.5,15],cHK:[15.5,14],ronda:[16.5,15]},maia:{HP:[10.3,12],iai:[12,13]},emma:{HP:[14.3,13]}};
for(const[t,L]of Object.entries(PEGA))for(const[g,[ve,da]]of Object.entries(L)){
  const s=[].concat(MOVER[t].golpes[g]).filter(x=>x.k&&(x.desde||0)<=ve).pop(),k=s.k,a=k[0][0],z=k[k.length-1][0];
  s.k=k.map(([c,v])=>[c<=ve?a+(c-a)*(da-a)/(ve-a):z-(z-c)*(z-da)/(z-ve),v]);
}
// Hasta dónde llega de verdad el arma, la mano o el pie cuando el golpe hace daño (medido); el actor da el paso que falta.
const LLEGA={kaelor:{LP:.88,HP:1.56,HK:.91,cHK:.63,colmillo:1.05,paso:1.34},
  vornak:{HP:1.18,cLP:.98,cHK:.97,zarpa:1.21},
  vaelen:{HP:1.57,HK:1.45,cLP:.67,cHP:.55,cLK:.82,cHK:1.00,tinta:.74},
  astrid:{LP:.87,HP:1.25,cLP:.81,cHP:.87,cHK:.97},
  voto:{HP:1.76,cHP:.89,cLK:1.20,cHK:1.64,carga:1.10},
  lynk:{HP:.98,cHP:1.01},
  isolde:{HK:1.73,cHP:1.15,cHK:1.64,ronda:1.72,cielo:1.94},
  paula:{LK:.72,HK:1.68,cLP:.43,cLK:.69,cHK:1.63,vals:1.53,dedos:1.65},
  maia:{HP:1.66,LK:.85,HK:.62,cHP:1.19,cLK:.83,cHK:1.55,iai:1.65,grulla:.67,petalos:1.69},
  emma:{LP:.69,HP:1.18,LK:1.01,HK:.75,cLP:1.12,cHP:.83,cLK:.59,cHK:.92,alba:.40}};
// Ataque de concentración (cargar y soltar), impulso, desplome y golpe definitivo: se arman con los clips de arriba.
for(const[t,foco,suelta,cae]of[
  ['kaelor',{c:'k_tajo3',k:[[0,14],[14,34],[62,42]]},{c:'k_tajo3',k:[[0,40],[9,50],[13,56],[19,63],[34,104]]},{c:'k_cede',k:[[0,10],[20,60],[40,90],[54,112],[72,190]]}],
  ['vornak',{c:'v_zarpazo',k:[[0,30],[14,54],[62,60]]},{c:'v_zarpazo',k:[[0,58],[9,73],[13,82],[18,91],[34,142]]},{c:'v_cede',k:[[0,2],[20,33.6],[54,84],[72,144]]}],
  ['vaelen',{c:'e_empuja',k:[[0,30],[14,54],[62,60]]},{c:'e_empuja',k:[[0,58],[9,80],[13,94],[34,148]]},{c:'e_cede',k:[[0,2],[38,104],[56,130],[74,140]]}],
  ['astrid',{c:'a_lanza',k:[[0,8],[14,30],[62,38]]},{c:'a_lanza',k:[[0,36],[9,56],[13,68],[34,110]]},{c:'a_cede',k:[[0,2],[20,50],[54,126],[72,216]]}],
  ['voto',{c:'v_directo',k:[[0,142],[14,156],[62,166]]},{c:'v_directo',k:[[0,162],[9,178],[13,188],[18,194],[34,222]]},{c:'w_cede',k:[[0,2],[38,80],[56,106],[74,116]]}],
  ['lobo',{c:'u_pesado',k:[[0,6],[14,22],[62,26]]},{c:'u_pesado',k:[[0,25],[9,31],[13,42],[17,47],[34,60]]},{c:'f_muere',k:[[0,2],[20,22.4],[54,56],[72,144]]}],
  ['lynk',{c:'s_doble',k:[[0,8],[14,21],[62,26]]},{c:'s_doble',k:[[0,26],[9,31],[13,34],[20,42],[34,70]]},{c:'y_vence',k:[[0,2],[38,104],[56,130],[74,140]]}],
  ['isolde',{c:'i_lena',k:[[0,6],[14,34],[62,44]]},{c:'i_lena',k:[[0,42],[9,62.4],[13,72],[34,134]]},{c:'i_cede',k:[[0,2],[20,60],[54,140],[72,200]]}],
  ['paula',{c:'p_hacha',k:[[0,0],[14,34],[62,42]]},{c:'p_hacha',k:[[0,40],[9,60],[13,70],[34,180]]},{c:'p_cede',k:[[0,2],[20,60],[54,140],[72,200]]}],
  ['maia',{c:'m_hp',k:[[0,0],[14,16],[62,19]]},{c:'m_hp',k:[[0,18],[9,26],[13,32],[34,68]]},{c:'m_cede',k:[[0,2],[20,60],[54,140],[72,200]]}],
  ['emma',{c:'em_hp',k:[[0,0],[14,16],[62,19]]},{c:'em_hp',k:[[0,18],[9,27],[13,32],[34,72]]},{c:'em_cede',k:[[0,2],[20,60],[54,140],[72,200]]}],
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
