// Contenido secundario de la 1.2.0: ropa, vecinos con regalos, encargos, rescates y poderes.

// Ropa del armario. slot: head | face | neck | back. how: cómo se consigue (texto del armario).
export const COSMETICS = [
  { id: 'gorra',    slot: 'head', name: 'Gorra roja',        icon: '🧢', how: 'Regalo de Pablo, en el parque' },
  { id: 'mago',     slot: 'head', name: 'Sombrero de mago',  icon: '🎩', how: 'Regalo de Merlín, junto al patio' },
  { id: 'pirata',   slot: 'head', name: 'Pañuelo pirata',    icon: '🏴‍☠️', how: 'Gana la carrera de Pablo' },
  { id: 'aureola',  slot: 'head', name: 'Aureola mágica',    icon: '😇', how: 'Encargo de Merlín: estrellas mágicas' },
  { id: 'lana',     slot: 'head', name: 'Gorro de lana',     icon: '🧶', price: 15 },
  { id: 'corona',   slot: 'head', name: 'Corona de héroe',   icon: '👑', how: 'Rescata a 8 animalitos' },
  { id: 'gafas',    slot: 'face', name: 'Gafas de sol',      icon: '🕶️', how: 'Regalo de Hans, el turista de la plaza' },
  { id: 'corazon',  slot: 'face', name: 'Gafas de corazón',  icon: '💖', price: 12 },
  { id: 'lazo',     slot: 'neck', name: 'Lazo rosa',         icon: '🎀', how: 'Regalo de Doña Pilar, en la acera' },
  { id: 'bandana',  slot: 'neck', name: 'Bandana azul',      icon: '💙', how: 'Regalo de Andrés, el cartero' },
  { id: 'bufanda',  slot: 'neck', name: 'Bufanda roja',      icon: '🧣', how: 'Termina el capítulo de la bufanda' },
  { id: 'pajarita', slot: 'neck', name: 'Pajarita',          icon: '🎗️', price: 8 },
  { id: 'capa',     slot: 'back', name: 'Capa de héroe',     icon: '🦸', how: 'Rescata a 3 animalitos' },
  { id: 'mochila',  slot: 'back', name: 'Mochila de cartero', icon: '🎒', how: 'Encargo de Andrés: cartas voladas' },
];

// Poderes: se desbloquean al terminar el capítulo indicado (after = id de misión).
export const POWERS = [
  { id: 'doble', name: 'Doble salto', icon: '🦘', after: 'bigotes', text: 'Pulsa SALTAR otra vez en el aire para saltar el doble de alto.' },
  { id: 'caza',  name: 'Cazador',     icon: '🐭', after: 'bigotes', text: 'Atrapa ratones y mariposas (salta a por ellas). Cada una da una golosina.' },
  { id: 'turbo', name: 'Turbo',       icon: '⚡', after: 'luna',    text: 'Botón TURBO: corre muy rápido unos segundos.' },
  { id: 'olfato',name: 'Olfato',      icon: '👃', after: 'banco',   text: 'Botón OLFATO: marca los pescaditos y bichos cercanos.' },
  { id: 'rugido',name: 'Maullido potente', icon: '📣', after: 'ladron', text: 'Tu MIAU asusta a Bruto: huye unos segundos y te deja pasar.' },
];

// Vecinos. look = opciones de makeHuman. gift: regalo al acercarte. quests: encargos en orden.
export const NEIGHBORS = [
  { id: 'rosa',   name: 'Rosa la pescadera', face: '👩‍🍳', color: '#2a9d8f', pos: [26, 22],
    look: { shirt: 0xf1faee, pants: 0x2a9d8f, hair: 0x8b4513, long: true, skirt: true },
    gift: { treats: 3, repeat: 180, line: '¡Hola, gatito! Toma, unas sardinitas recién pescadas. Vuelve dentro de un rato, que siempre sobra algo.' },
    quests: ['sardinas', 'reparto'] },
  { id: 'pablo',  name: 'Pablo', face: '👦', color: '#e76f51', pos: [-22, -63],
    look: { shirt: 0xe76f51, pants: 0x264653, hair: 0x3d2817, scale: 0.7 },
    gift: { item: 'gorra', line: '¡Un gato naranja! Toma mi gorra, a ti te queda mejor.' },
    quests: ['pelotas', 'carrera'] },
  { id: 'hans',   name: 'Hans el turista', face: '🧔', color: '#457b9d', pos: [-12, 12],
    look: { shirt: 0xf4a261, pants: 0x6c584c, hair: 0xd4a373 },
    gift: { item: 'gafas', line: 'Ja, ja! Hace mucho sol en esta ciudad. Toma, mis gafas de repuesto.' },
    quests: ['mapa'] },
  { id: 'pilar',  name: 'Doña Pilar', face: '👵', color: '#c77dff', pos: [7, 58],
    look: { shirt: 0xc77dff, pants: 0x4a4e69, hair: 0xcccccc, long: true, skirt: true, scale: 0.9 },
    gift: { item: 'lazo', line: 'Ay, qué gato más guapo. Ven, que te pongo este lazo rosa.' },
    quests: ['gafas'] },
  { id: 'andres', name: 'Andrés el cartero', face: '📮', color: '#1d3557', pos: [-7, -42],
    look: { shirt: 0x1d3557, pants: 0x1d3557, hair: 0x111111 },
    gift: { item: 'bandana', line: '¡Buenos días, minino! Esta bandana es del uniforme viejo. Para ti.' },
    quests: ['cartas', 'urgente'] },
  { id: 'merlin', name: 'Merlín el mago', face: '🧙', color: '#6d597a', pos: [20, -19],
    look: { shirt: 0x6d597a, pants: 0x3c096c, hair: 0xeeeeee, long: true },
    gift: { item: 'mago', line: '¡Abracadabra! Un sombrero mágico para un gato mágico.' },
    quests: ['estrellas'] },
  { id: 'lola',   name: 'Lola', face: '👧', color: '#ff8fab', pos: [-36, 14],
    look: { shirt: 0xff8fab, pants: 0x5a189a, hair: 0x6b3e26, scale: 0.7, long: true, skirt: true },
    quests: ['hamster'] },
];

// Encargos. Pasos: collect {kind, items:[[x,z,y]], text} · goto {pos, r, text, time?} · race {points, time, text}
// chase {from:[x,z], text} (atrapar algo que huye) · return {text} (volver al vecino).
export const QUESTS = {
  sardinas: { title: 'Las sardinas fugitivas', reward: { treats: 5 },
    intro: [['rosa', '¡Ay, gatito! Se me ha volcado la caja y las sardinas han salido rodando por el mercado.'], ['rosa', '¿Me ayudas a encontrar las 5? Te daré una buena recompensa.']],
    steps: [{ type: 'collect', kind: 'fishq', text: 'Encuentra las sardinas de Rosa', items: [[18, 30], [36, 40], [50, 26], [30, 56], [58, 48]] }, { type: 'return', text: 'Lleva las sardinas a Rosa' }],
    outro: [['rosa', '¡Todas! Eres el mejor ayudante del mercado. Toma, cinco golosinas para ti.']] },
  reparto: { title: 'Reparto a domicilio', reward: { treats: 6 },
    intro: [['rosa', 'Doña Carmen me ha pedido pescado, pero yo no puedo dejar el puesto.'], ['rosa', 'Llévaselo tú a su casa, cerca del refugio. ¡Rápido, que se calienta!']],
    steps: [{ type: 'goto', pos: [-38, 61], r: 3, time: 75, text: 'Lleva el pescado a casa de Doña Carmen' }],
    outro: [['cookie', '¡Miau! (Entregado, Doña Carmen te lo agradece)'], ['narr', 'Rosa te guarda seis golosinas por el reparto.']] },
  pelotas: { title: 'Las pelotas de Pablo', reward: { treats: 4 },
    intro: [['pablo', 'He perdido mis tres pelotas por el parque... ¿me las buscas?']],
    steps: [{ type: 'collect', kind: 'ball', text: 'Busca las pelotas de Pablo', items: [[-60, -60], [-20, -24], [-64, -36]] }, { type: 'return', text: 'Devuélvele las pelotas a Pablo' }],
    outro: [['pablo', '¡Bieeen! Ahora podemos jugar. Toma, golosinas.']] },
  carrera: { title: '¡A que no me ganas!', reward: { treats: 5, item: 'pirata' },
    intro: [['pablo', '¿Echamos una carrera? Pasa por todas las banderas antes de que se acabe el tiempo.'], ['pablo', 'Si ganas, te doy mi pañuelo de pirata. ¡Ya!']],
    steps: [{ type: 'race', time: 50, text: 'Pasa por las banderas', points: [[-40, -64], [-64, -46], [-56, -16], [-20, -18], [-18, -44]] }, { type: 'return', text: 'Vuelve con Pablo' }],
    outro: [['pablo', '¡Qué rápido eres! El pañuelo pirata es tuyo.']] },
  mapa: { title: 'El mapa de Hans', reward: { treats: 6 },
    intro: [['hans', '¡Oh, no! El viento ha roto mi mapa en cuatro trozos.'], ['hans', 'Sin él no encuentro el hotel. ¿Me los traes?']],
    steps: [{ type: 'collect', kind: 'letter', text: 'Recoge los trozos del mapa', items: [[14, 2], [-6, 26], [24, -6], [3, -24]] }, { type: 'return', text: 'Lleva los trozos a Hans' }],
    outro: [['hans', 'Danke, gato! Ya sé volver al hotel. Toma, golosinas de mi país.']] },
  gafas: { title: 'Las gafas de Doña Pilar', reward: { treats: 6 },
    intro: [['pilar', 'Hijo, se me han caído las gafas de leer encima de una caja del mercado y no llego.'], ['pilar', 'Tú que saltas tanto... ¿me las bajas?']],
    steps: [{ type: 'collect', kind: 'glasses', text: 'Sube a la caja y coge las gafas', items: [[34, 30, 0.8]] }, { type: 'return', text: 'Lleva las gafas a Doña Pilar' }],
    outro: [['pilar', '¡Ahora te veo bien! Qué gato más guapo. Toma, para ti.']] },
  cartas: { title: 'Cartas voladas', reward: { treats: 8, item: 'mochila' },
    intro: [['andres', '¡Una ráfaga de viento me ha volado las cartas por toda la ciudad!'], ['andres', 'Son cinco. Si me las traes, te doy la mochila de cartero.']],
    steps: [{ type: 'collect', kind: 'letter', text: 'Recoge las cartas voladas', items: [[-6.4, -70], [-30, 6.4], [6.4, 30], [40, -6.4], [-60, 5.2]] }, { type: 'return', text: 'Lleva las cartas a Andrés' }],
    outro: [['andres', '¡Todas! Toma la mochila, ya eres cartero oficial.']] },
  urgente: { title: 'Entrega urgente', reward: { treats: 8 },
    intro: [['andres', 'Tengo un paquete urgente para la casa amarilla, la de Lucía.'], ['andres', 'Tienes 80 segundos. ¡Corre!']],
    steps: [{ type: 'goto', pos: [105, -92], r: 3, time: 80, text: 'Lleva el paquete a la casa amarilla' }],
    outro: [['narr', '¡Paquete entregado a tiempo! Andrés te manda ocho golosinas.']] },
  estrellas: { title: 'Estrellas mágicas', reward: { treats: 6, item: 'aureola' },
    intro: [['merlin', 'Mi hechizo ha salido mal y las estrellas mágicas se han escapado.'], ['merlin', 'Algunas flotan alto: tendrás que saltar. ¡Tráeme las seis!']],
    steps: [{ type: 'collect', kind: 'star', text: 'Atrapa las estrellas mágicas', items: [[24, -26, 1.2], [36, -20, 0.4], [44, -40, 1.4], [28, -44, 0.4], [20, -60, 1.3], [40, -60, 0.4]] }, { type: 'return', text: 'Lleva las estrellas a Merlín' }],
    outro: [['merlin', '¡Magnífico! Toma esta aureola mágica, brilla casi tanto como tú.']] },
  hamster: { title: 'El hámster de Lola', reward: { treats: 7 },
    intro: [['lola', '¡Mi hámster Bolita se ha escapado! Corre muy rápido...'], ['lola', 'Atrápalo, por favor, pero con cuidado.']],
    steps: [{ type: 'chase', from: [-40, 30], text: 'Atrapa a Bolita, el hámster' }, { type: 'return', text: 'Lleva a Bolita con Lola' }],
    outro: [['lola', '¡Bolita! Gracias, gatito. Eres mi héroe.']] },
};

// Rescates que aparecen solos. kind: tree (sube de un salto) · box (maúlla 3 veces) · nest (lleva el pollito al nido)
// · puppy (lleva al perrito con su dueña) · pond (maúlla desde la orilla).
export const RESCUES = [
  { kind: 'tree',  text: 'Un gatito no puede bajar de un árbol', home: [-36, -36] },
  { kind: 'box',   at: [52, 44], text: 'Algo maúlla dentro de una caja', home: [44, 54] },
  { kind: 'box',   at: [-42, 74], text: 'Algo maúlla dentro de una caja', home: [-30, 72] },
  { kind: 'nest',  text: 'Un pollito se ha caído del nido' },
  { kind: 'puppy', at: [58, -30], text: 'Un perrito se ha perdido', home: [6.4, -60] },
  { kind: 'puppy', at: [-60, 40], text: 'Un perrito se ha perdido', home: [30, 6.4] },
  { kind: 'pond',  at: [-44.5, -22], shore: [-42, -22], text: 'Un gatito está atrapado en el estanque', home: [-30, -20] },
];
