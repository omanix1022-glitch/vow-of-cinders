// Las historias: quién es cada guerrero y qué busca. Las nueve cuentan partes del mismo juramento.
// Orden de los hechos: Vaelen escribe el juramento y entierran a Vornak, y Fenric sale a buscarlo → 300 años → la peste sale del hielo → Astrid cambia una línea → arde el reino de Kaelor y a Lynk nadie llega a relevarlo, y la campana de Isolde toca por once muertos y no por doce, y Paula se queda sin el baile que le prometieron
const HISTORIAS={
  kaelor:{texto:[
    'For three hundred years, twelve knights at a time swore the Vow of Cinders. As long as one of them stood, the cathedral fire would never die, and the long winter would stay outside the kingdom. Kaelor was the last to take it.',
    'One night the fire left the altar. It climbed the walls, crossed the rooftops and took the whole kingdom before dawn. Kaelor buried eleven brothers and made a crown from their broken swords.',
    'The vow still holds, so he cannot die. He burns inside his armor and remembers the words he swore. They were not the words his brothers had taught him.'],
    busca:'The name of whoever changed the vow.'},
  vornak:{texto:[
    'Before there was a kingdom, Vornak kept the forest. He led the herds through the snow, and the villages left bread for him where the trees began.',
    'Then a king wanted a winter that would obey. His knights chained Vornak alive beneath the ice and built their cathedral within sight of the grave. For three hundred years he listened to its bells. Hunger took his face. His heart froze, but it never stopped.',
    'When the kingdom burned, the ice cracked and the chains gave way. He came home to dead trees under a dead moon. One warm thing is left in the world, and it wears a crown of swords.'],
    busca:'The last fire, so he can put it out.'},
  vaelen:{texto:[
    'A king once asked for a fire that would never die. Vaelen found the words for it: a guardian under the ice to hold the winter, and twelve knights to feed the flame.',
    'A vow like that has to be signed with something that cannot be replaced. Vaelen signed with a face. The king read the price, sealed the archive and left the scribe inside, where nobody would ever ask about it.',
    'Three centuries later, the ink woke Vaelen. One line of the vow had been changed, in handwriting that looked exactly like the scribe’s own. The last page is still blank.'],
    busca:'An ending for the vow, and the face it was signed with.'},
  astrid:{texto:[
    'Astrid was a doctor in a city that had run out of graves. The sickness came up through the wells, out of very old ice, and no medicine could touch it. In the end, a bullet was the only mercy she had left.',
    'She had heard of a fire that never dies. She broke into the Sealed Archive, found the vow and changed one line, copying the scribe’s hand, so the fire would burn the plague away. It burned everything else.',
    'What is left of the plague lives in her blood. It will die when the vow does, so she keeps three bullets loaded: one for the knight, one for the beast and one for the scribe.'],
    busca:'An end to the vow, before anyone learns what she did.'},
  lobo:{texto:[
    'Fenric was not born a knight. He was a wolf, one of the pack that ran beside Vornak in the years when the forest still had a keeper.',
    'When the king’s knights came with their chains, the pack followed the keeper’s scent into the snow. One wolf came back. He took the armor off a dead knight, and the two swords that had killed his brothers, and learned to stand the way they stood.',
    'The Sunless Wood does not let its own grow old. For three hundred years Fenric searched it for a trail that the ice had swallowed. Then a kingdom burned, the ice let go, and one morning the wind carried a scent he knew.'],
    busca:'The keeper he lost, and whoever forged the chains.'},
  lynk:{texto:[
    'Above the clouds, where the road leaves the kingdom, there is one last gate. Lynk was its sentry. He swore to keep the watch until the relief came, and the relief was due at dawn.',
    'That night the sky turned red behind the mountains. He lit the beacon, as his orders said, and no other fire answered. One by one, the rest of the guard went down the road to look for their families.',
    'Lynk stayed. Every morning for seven winters he rang the bell, and the first light found him at the wall, until some of it stayed in his sword. A sentry may leave his post for only one reason: to find whoever was meant to take it.'],
    busca:'The relief that never came.'},
  isolde:{texto:[
    'Isolde rang the bells of the cathedral, for weddings and for the dead, and the whole valley set its hours by her hands. Her husband was one of the twelve knights. Only she was told.',
    'The night the fire left the altar, she stayed in the tower and rang once for every knight who fell. Then the tower broke and the great bell came down, and nothing was left to ring. She had counted eleven.',
    'There were twelve. One is still alive, and nobody can tell her which. She put a bell and its chain on her shoulder and went down to ask. She still wears the veil, in case the answer is the wrong one.'],
    busca:'The one knight her bell did not ring for.'},
  paula:{texto:[
    'Paula’s father kept the forge. The knights brought him their armor, and while they waited they taught his daughter to dance. She was so small that she stood on their boots, so they gave her a title: Crusher of Toes.',
    'The last of the twelve promised her a dance at the midwinter feast. That night the fire left the altar. Her father put her on a cart with the biggest hammer he had ever made, and went back to open the other doors.',
    'Seven winters later the hammer is still bigger than she is. She cannot stop it once it starts, so she turns with it, the way she was taught. And a promise is a promise.'],
    busca:'The dance she was promised.'},
  voto:{texto:[
    'A king asked for a fire that would never die, and somebody wrote it down. That was all it was at first: one page of words, burning on an altar, and it meant to keep every one of them.',
    'For three hundred years it held the winter outside the walls. Twelve by twelve, the knights gave it their names, and it learned them all. Then one night a line of the page was different, and it did what the new line said. It had never learned to do anything else.',
    'There is nobody left to keep warm, and the winter is still at the door. So it stood up from the altar, in a body made of everyone who ever swore to it.'],
    busca:'Someone who can tell it to stop.'},
};
const CASA={kaelor:'fuego',vornak:'hielo',vaelen:'runa',astrid:'peste',voto:'sol',lobo:'umbria',lynk:'alba',isolde:'torre',paula:'alba'}; // el lugar de cada uno

// Sin acciones: elegir guerrero. Con acciones: el menú de la historia de t0 (las pone Cuento)
function historias(t0,acciones,volver=titulo){
  const ve=t=>{
    const d=DATOS[t],h=HISTORIAS[t],c=$('menu').querySelector('.relato');c.style.setProperty('--c',d.color);
    c.innerHTML=`<h1>${d.nombre}</h1><h2>${d.titulo}</h2>${h.texto.map(p=>`<p>${p}</p>`).join('')}<p class="busca"><b>Seeks</b>${h.busca}</p>`;c.scrollTop=0;
    J.arena=CASA[t];J.act=[actor(t,0)];J.man=[maniqui(0,1,t)];J.act[0].pr=null;J.act[0].mezcla=1;esc.usar(J.arena,J.act);
  };
  abrir('historia',{clase:'historia',atras:volver,items:acciones||[...CUENTAN.map(t=>[DATOS[t].nombre,()=>Cuento.elige(t),()=>ve(t)]),['Back',titulo]],html:'<div class="relato"></div>'});
  if(acciones)ve(t0);else if(t0)marcar(CUENTAN.indexOf(t0),true);
}
// El guerrero queda a la izquierda y el texto a la derecha, con cualquier forma de pantalla
const camHistoria=()=>{const alto={vornak:.35,voto:.6}[J.man[0].tipo]||0,d=4.7+alto;return{x:d*.134*esc.cam.aspect,y:1.35,d,look:1.12+alto*.4,r:5}};
