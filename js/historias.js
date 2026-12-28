// Las historias: quién es cada guerrero y qué busca. Las diez cuentan partes del mismo juramento.
// Orden de los hechos: Vaelen escribe el juramento y entierran a Vornak, y Fenric sale a buscarlo → 300 años → la peste sale del hielo → Astrid cambia una línea → arde el reino de Kaelor y a Lynk nadie llega a relevarlo, y la campana de Isolde toca por once muertos y no por doce, y Paula se queda sin el baile que le prometieron, y al otro lado del mar deja de tronar, y la maestra de Maia sale a buscar la tormenta
const HISTORIAS={
  kaelor:{texto:[
    'The Vow of Cinders was taken by twelve knights at a time. While any of them lived, the fire in the cathedral kept burning and the winter stayed outside the kingdom. This went on for three hundred years. Kaelor was the last man to take it.',
    'One night the fire climbed off the altar and into the roof, and by dawn the whole kingdom had burned. Kaelor dug eleven graves, one for each of the others, and hammered their broken swords into a crown.',
    'The vow will not let him die, so he burns inside his armor day and night. He has gone over the words he swore many times. One line is different from the one the older knights taught him.'],
    busca:'Whoever changed the vow.'},
  vornak:{texto:[
    'Vornak looked after the forest before there was a kingdom next to it. In winter he walked ahead of the herds to break the snow for them, and the villagers left bread for him at the edge of the trees.',
    'A king wanted to control the winter, and for that he needed Vornak. His knights chained him under the ice and built their cathedral close by. He lay there for three hundred years, starving, and heard the bells every hour. His heart froze and went on beating.',
    'When the kingdom burned, the ice broke and he walked home. The trees were dead. He can still smell one fire, on a knight who wears a crown of swords.'],
    busca:'The last fire. He means to put it out.'},
  vaelen:{texto:[
    'Vaelen was the king’s scribe. The king asked for a fire that would never go out, and Vaelen worked out how to write one: chain the forest guardian under the ice to hold back the winter, and have twelve knights swear to look after the flame.',
    'The vow also needed a signature that could never be taken back, so Vaelen signed it with a face. When the king saw what he had agreed to, he locked the archive with the scribe still inside.',
    'Three hundred years later, the ink began to move. Someone had rewritten a line of the vow and copied Vaelen’s handwriting to do it. The last page is still empty.'],
    busca:'A way to end the vow, and the face that signed it.'},
  astrid:{texto:[
    'Astrid was a doctor in a city that ran out of graves. The sickness came from old ice that had melted into the wells, and none of her medicines worked. Near the end, all she could offer her patients was a bullet.',
    'She had read about a fire that never went out. She broke into the Sealed Archive and changed one line of the vow, in the scribe’s handwriting, so that the fire would burn the sickness away. It burned down the kingdom.',
    'She is sick too, and will be for as long as the vow lasts. She has three bullets left and knows who they are for: the knight, the beast and the scribe.'],
    busca:'To end the vow before anyone finds out it was her.'},
  lobo:{texto:[
    'Fenric is a wolf. He was born in the pack that ran with Vornak, back when Vornak still looked after the forest.',
    'When the king’s knights took Vornak away in chains, the pack went after them. Only Fenric came back. He took the armor off a dead knight, picked up the two swords that had killed his brothers, and practiced until he could stand and fight like a man.',
    'Animals do not grow old in the Sunless Wood. Fenric searched it for three hundred years and never found the trail, because it ended under the ice. After the kingdom burned the ice melted, and one morning he caught Vornak’s scent on the wind.'],
    busca:'Vornak, and the people who made his chains.'},
  lynk:{texto:[
    'Lynk guarded the last gate on the mountain road, above the clouds. His orders were to hold it until the relief arrived at dawn.',
    'That night the sky over the kingdom turned red. He lit the beacon, and nobody lit theirs in reply. The other guards left one by one to look for their families.',
    'No relief came, so he kept the gate for seven more winters. He rang the bell every morning at sunrise, and over the years some of the light got into his sword. A sentry is allowed to leave his post for one reason, which is to fetch his relief.'],
    busca:'Whoever was supposed to relieve him.'},
  isolde:{texto:[
    'Isolde was the bell ringer at the cathedral, and everyone in the valley told the time by her. Her husband was one of the twelve knights. That was supposed to be a secret, and he told her anyway.',
    'On the night of the fire she stayed up in the tower and rang the bell each time a knight died. She had counted eleven when the tower collapsed and the bell came down with it.',
    'That leaves one knight alive, and she does not know which one. She chained the bell, put it on her shoulder and went to find out. She is still wearing her mourning veil.'],
    busca:'The twelfth knight. It might be her husband.'},
  paula:{texto:[
    'Paula grew up in the kingdom’s forge. The knights who came to have their armor mended taught her to dance while they waited. She had to stand on their boots to reach, and they named her the Crusher of Toes.',
    'The newest of the twelve promised her a dance at the midwinter feast. The fire broke out that same night. Her father sat her on a cart with the biggest hammer he had ever made, and went back in to get the others out.',
    'Seven years later the hammer is still bigger than she is. Once it starts swinging she cannot stop it, so she spins with it, using the steps the knights taught her.'],
    busca:'The dance she was promised.'},
  maia:{texto:[
    'Across the sea there is a mountain where a woman beat the drums every spring to call the thunder. The rain came after it, and then the cherry trees flowered. Maia was a stray who slept under the drums, and the woman took her in.',
    'One year the thunder went west, to a kingdom that was on fire, and stayed there. Her teacher took one of her two swords and went to bring it back. She told Maia to count the seconds after the lightning.',
    'Maia counted for seven years. Then she crossed the sea behind a storm and found her teacher’s sword standing in the ashes by a burned gate. She fights with both of them now.'],
    busca:'What happened to her teacher.'},
  emma:{texto:[
    'The light people live up in the mountains, with the moths. They have wings, and they go to whatever is brightest. For three hundred years that was the fire in the cathedral, so they flew down every midwinter and danced on the roof.',
    'Seven years ago Emma’s grandmother gave her the staff, and asked her to hold it for a minute. On the way down Emma saw a beacon on the mountain road and stopped to look at it. By the time she looked at the cathedral it was on fire, and everybody else had been on the roof.',
    'She has been looking behind lights ever since, in case they are there. So far it has been kitchens, and one very surprised miller. She is still holding the staff.'],
    busca:'Her family. She is going through the lights one by one.'},
  voto:{texto:[
    'The vow started as one page of writing. A king wanted a fire that would never go out, and his scribe wrote down how it should behave. They laid the page on an altar and lit it, and the fire has done what it says ever since.',
    'It kept the winter out for three hundred years, and it learned the name of every knight who swore to it. Then one night a line had changed. The new line said to burn, so it burned the kingdom it had been protecting.',
    'There is nobody left to keep warm, and the page still says to keep burning. The vow has made itself a body from the armor of the knights who swore to it, and climbed down from the altar.'],
    busca:'Someone who can tell it to stop.'},
};
const CASA={kaelor:'fuego',vornak:'hielo',vaelen:'runa',astrid:'peste',voto:'sol',lobo:'umbria',lynk:'alba',isolde:'torre',paula:'fragua',maia:'trueno',emma:'polilla'}; // el lugar de cada uno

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
