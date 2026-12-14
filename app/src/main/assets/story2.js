// Acto 2 (1.3.0): "Cookie, el héroe del barrio". Mismo formato de pasos que story.js.
// Pasos nuevos (los gestiona act2.js): gate (abre una puerta de la ciudad), lair (guarida), power (poder nuevo), life (+1 vida de gato).
export const SPEAKERS2 = {
  palomo: { name: 'Palomo Jefe', face: '🐦', color: '#7d8597' },
  garra:  { name: 'Garra',       face: '😾', color: '#5c677d' },
  farero: { name: 'Don Faustino, el farero', face: '👴', color: '#1d3557' },
  reyrata:{ name: 'Rey Rata',    face: '🐀', color: '#6c584c' },
  zorrito:{ name: 'Zorrito',     face: '🦊', color: '#e76f51' },
  mzorra: { name: 'Mamá Zorra',  face: '🦊', color: '#bc6c25' },
  tablon: { name: 'Tablón de la plaza', face: '📋', color: '#8d6e63' },
};

// entradas de las guaridas (calculadas igual que en act2.js: origen + 2 m hacia fuera)
export const P2 = {
  house: [105, -93], fishman: [44, 19.5],
  gateN: [0, 133], gateE: [133, 0], gateS: [0, -133], gateW: [-133, 0],
  lairN: [32, 148], lairE: [148, -44], lairS: [-32, -148], lairW: [-152, 24],
};

const HOME = { lucia: [104, -94], mama: [102, -93], papa: [107, -93] };

export const MISSIONS2 = [
  { id: 'a2_inicio', title: 'Acto 2 · 1. Un barrio con problemas', mood: 'joy', steps: [
    { type: 'env', time: 'day', rain: false },
    { type: 'place', npcs: HOME },
    { type: 'cat', pos: P2.house },
    { type: 'chapter', title: 'Acto 2', sub: 'Cookie, el héroe del barrio' },
    { type: 'dialog', lines: [
      ['narr', 'Pasaron unas semanas. Cookie tenía casa, collar y una niña que le leía cuentos antes de dormir.'],
      ['lucia', '¡Cookie! ¿Lo has oído? Han abierto las puertas viejas de la ciudad.'],
      ['papa', 'Las del norte, el este, el sur y el oeste. Detrás hay tejados, un puerto, alcantarillas y un bosque.'],
      ['mama', 'Y también problemas. Dice el pescadero que las palomas le roban las sardinas.'],
      ['cookie', '(¿Problemas en mi barrio? Esto es trabajo para un gato.)'],
    ]},
    { type: 'toast', text: '📔 Nuevo: el Diario de Cookie. Ahí verás todo lo que te queda por hacer.' },
    { type: 'place', npcs: { pesc: [44, 19.5] } },
    { type: 'talk', npc: 'pesc', text: 'Ve al mercado a hablar con el pescadero' },
    { type: 'dialog', lines: [
      ['pesc', '¡Cookie, menos mal! Las palomas bajan de los tejados del norte y se llevan mis sardinas.'],
      ['pesc', 'Se las llevan a su jefe, un palomo enorme. Yo no puedo subir ahí arriba... pero tú sí.'],
      ['cookie', '(Con el doble salto llego a cualquier tejado.)'],
    ]},
    { type: 'gate', id: 'n' },
    { type: 'goto', pos: P2.gateN, r: 4, text: 'Ve a la puerta norte (los Tejados)' },
  ]},

  { id: 'a2_tejados', title: 'Acto 2 · 2. Ladrones en los tejados', mood: 'joy', steps: [
    { type: 'env', time: 'day', rain: false },
    { type: 'place', npcs: {} },
    { type: 'gate', id: 'n' },
    { type: 'cat', pos: [0, 134] },
    { type: 'chapter', title: 'Capítulo 2', sub: 'Ladrones en los tejados' },
    { type: 'dialog', lines: [
      ['narr', 'Al otro lado de la puerta norte, las casas estaban tan juntas que los tejados formaban un camino.'],
      ['cookie', '(Ahí arriba brilla algo... ¡son las sardinas robadas!)'],
      ['narr', 'Sube por las cajas. Pulsa SALTAR otra vez en el aire para hacer el doble salto.'],
    ]},
    { type: 'collect', kind: 'fishq', items: [[-24, 146, 4], [-42, 150, 5.4], [-50, 158, 3], [-40, 166, 6.2]], text: 'Recupera las sardinas en los tejados' },
    { type: 'place', npcs: { palomo: [-38, 164, 6.2] } },
    { type: 'dialog', lines: [
      ['palomo', '¡Cruuu! ¿Quién se está comiendo MIS sardinas?'],
      ['cookie', 'Son del pescadero. Las robasteis.'],
      ['palomo', 'Robar es una palabra muy fea. Yo prefiero "tomar prestado para siempre".'],
      ['palomo', 'Si quieres que paremos, ven a mi palomar. ¡Nadie ha conseguido atraparme nunca! ¡Cruu!'],
    ]},
    { type: 'place', npcs: {} },
    { type: 'goto', pos: P2.lairN, r: 3, text: 'Entra en el palomar del Palomo Jefe' },
  ]},

  { id: 'a2_palomar', title: 'Acto 2 · 3. El palomar', mood: 'tense', steps: [
    { type: 'env', time: 'day', rain: false },
    { type: 'place', npcs: {} },
    { type: 'gate', id: 'n' },
    { type: 'cat', pos: [32, 147] },
    { type: 'chapter', title: 'Guarida 1', sub: 'El palomar' },
    { type: 'dialog', lines: [
      ['narr', 'El palomar era un laberinto de cajas, plumas y botones viejos.'],
      ['cookie', '(Si empujo las cajas sobre los botones, se abrirá la puerta. Si se atasca una, piso el botón 🔄 de la entrada.)'],
      ['narr', 'Cuidado con las palomas guardianas: si te pillan pierdes una vida de gato. ¡Pero la partida nunca se acaba!'],
    ]},
    { type: 'lair', id: 'palomar' },
    { type: 'dialog', lines: [
      ['palomo', '¡Cruu! ¡Vale, vale, me rindo! Eres el gato más ágil que he visto nunca.'],
      ['palomo', 'Devolveremos las sardinas. A cambio... ¿nos dejas las migas de pan de la plaza?'],
      ['cookie', 'Trato hecho. Las migas son vuestras.'],
      ['palomo', 'Te enseño un truco de tejado: agárrate a la hiedra y sube por las paredes.'],
    ]},
    { type: 'power', id: 'trepar' },
    { type: 'life' },
    { type: 'effect', name: 'confetti' },
    { type: 'dialog', lines: [['narr', 'El pescadero recuperó sus sardinas. Y desde ese día, las palomas solo comen migas.']] },
  ]},

  { id: 'a2_puerto', title: 'Acto 2 · 4. El puerto sin luz', mood: 'joy', steps: [
    { type: 'env', time: 'sunset', rain: false },
    { type: 'place', npcs: { garra: [146, 12], farero: [152, 30] } },
    { type: 'cat', pos: [118, 0] },
    { type: 'chapter', title: 'Capítulo 4', sub: 'El puerto sin luz' },
    { type: 'dialog', lines: [
      ['narr', 'Esa tarde llegó un olor a mar desde la puerta del este.'],
      ['cookie', '(Hay un muro cubierto de hiedra... ¡ahora puedo trepar!)'],
      ['narr', 'Camina contra una pared con hiedra 🌿 para subir por ella.'],
    ]},
    { type: 'gate', id: 'e' },
    { type: 'goto', pos: [142, 6], r: 4, text: 'Trepa el muro de hiedra y entra en el puerto' },
    { type: 'talk', npc: 'garra', text: 'Habla con el gato del puerto' },
    { type: 'dialog', lines: [
      ['garra', '¿Un gato de ciudad en MI puerto? Me llamo Garra. ¿Qué buscas, naranjito?'],
      ['cookie', 'Me han dicho que aquí hay problemas.'],
      ['garra', 'Las gaviotas se llevan el pescado de los barcos. Y encima el faro está apagado.'],
      ['garra', 'Sin faro, los barcos no encuentran el puerto de noche. Habla con el farero.'],
    ]},
    { type: 'talk', npc: 'farero', text: 'Habla con el farero' },
    { type: 'dialog', lines: [
      ['farero', 'Ay, gatito. Las gaviotas han hecho un nido enorme en lo alto de mi faro y tapan la luz.'],
      ['farero', 'Y con estas rodillas yo ya no subo. Pero antes, ¿me ayudas a recuperar el pescado de los barcos?'],
    ]},
    { type: 'collect', kind: 'fishq', items: [[172, 20, 0.5], [186, 21, 0.5], [178, 25, 1.4], [176, 15, 1.4], [150, 45]], text: 'Recupera el pescado (salta desde el muelle a los barcos)' },
    { type: 'talk', npc: 'farero', text: 'Vuelve con el farero' },
    { type: 'dialog', lines: [
      ['farero', '¡Gracias, gatito! Ahora el faro. La puerta está al sur del muelle.'],
      ['farero', 'Dentro hay botones viejos y una llave. Yo los usaba para subir la lámpara.'],
    ]},
    { type: 'place', npcs: {} },
    { type: 'goto', pos: P2.lairE, r: 3, text: 'Entra en el faro' },
  ]},

  { id: 'a2_faro', title: 'Acto 2 · 5. Subir al faro', mood: 'tense', steps: [
    { type: 'env', time: 'sunset', rain: false },
    { type: 'place', npcs: {} },
    { type: 'gate', id: 'e' },
    { type: 'cat', pos: [147, -44] },
    { type: 'chapter', title: 'Guarida 2', sub: 'El faro' },
    { type: 'dialog', lines: [
      ['narr', 'Dentro del faro, el viento silbaba entre las escaleras rotas.'],
      ['cookie', '(La llave está en lo alto de una pared con hiedra. Y al fondo, la Gaviota Capitana.)'],
    ]},
    { type: 'lair', id: 'faro' },
    { type: 'env', time: 'night', rain: false },
    { type: 'dialog', lines: [
      ['gaviota', '¡Squaaa! ¡Vale, vale! Nos buscaremos un nido sin bombillas.'],
      ['narr', 'Cookie apartó el nido con cuidado y el faro volvió a brillar sobre el mar.'],
      ['garra', '¡Lo has encendido! Vale, naranjito, eres de los buenos.'],
      ['garra', 'Te enseño lo que sabemos los gatos de puerto: a nadar. Sí, sí, los gatos podemos nadar si queremos.'],
    ]},
    { type: 'power', id: 'nadar' },
    { type: 'life' },
    { type: 'effect', name: 'confetti' },
  ]},

  { id: 'a2_rio', title: 'Acto 2 · 6. Lo que trajo la corriente', mood: 'sad', steps: [
    { type: 'env', time: 'day', rain: false },
    { type: 'place', npcs: { lucia: [104, -94], mama: [102, -93] } },
    { type: 'cat', pos: P2.house },
    { type: 'chapter', title: 'Capítulo 6', sub: 'Lo que trajo la corriente' },
    { type: 'dialog', lines: [
      ['lucia', 'Cookie... mis juguetes han desaparecido. Mi peluche, mi pelota y mi muñeca de trapo.'],
      ['mama', 'Anoche alguien entró por la rejilla del jardín. Dejó unas huellas pequeñitas.'],
      ['cookie', '(¿Huellas pequeñitas? Esto huele a rata.)'],
    ]},
    { type: 'collect', kind: 'paw', items: [[96, -116], [116, -118], [120, -100]], text: 'Sigue las huellas de rata (el OLFATO 👃 ayuda)' },
    { type: 'dialog', lines: [['cookie', '(Las huellas van hacia el sur... hacia las alcantarillas.)']] },
    { type: 'gate', id: 's' },
    { type: 'goto', pos: P2.gateS, r: 4, text: 'Ve a la puerta sur' },
    { type: 'dialog', lines: [['narr', 'Detrás de la puerta había un canal de agua oscura. Ahora que sabes nadar, ¡al agua!']] },
    { type: 'collect', kind: 'paw', items: [[10, -150], [-8, -158], [-12, -146.5]], text: 'Cruza el canal nadando y sigue las huellas' },
    { type: 'goto', pos: P2.lairS, r: 3, text: 'Entra en la cloaca del Rey Rata' },
  ]},

  { id: 'a2_cloaca', title: 'Acto 2 · 7. El Rey Rata', mood: 'tense', steps: [
    { type: 'env', time: 'day', rain: false },
    { type: 'place', npcs: {} },
    { type: 'gate', id: 's' },
    { type: 'cat', pos: [-32, -147] },
    { type: 'chapter', title: 'Guarida 3', sub: 'La cloaca del Rey Rata' },
    { type: 'dialog', lines: [
      ['reyrata', '¿Quién se atreve a entrar en el palacio del Rey Rata? ¡Guardias!'],
      ['cookie', '(Agua, cajas y ratas guardianas. Menos mal que ya sé nadar.)'],
    ]},
    { type: 'lair', id: 'cloaca' },
    { type: 'dialog', lines: [
      ['reyrata', '¡Ay, ay! ¡No me comas! Los reyes no se comen.'],
      ['cookie', 'No te voy a comer. Solo quiero los juguetes de Lucía.'],
      ['reyrata', 'Es que... aquí abajo nadie juega conmigo. Solo quería tener cosas bonitas.'],
      ['cookie', 'Si los devuelves, te prometo que vendré a jugar. Y traeré amigos.'],
      ['reyrata', '¿De verdad? ...Vale. Toma, esta piedra brilla en la oscuridad. Átala a tu cascabel.'],
    ]},
    { type: 'power', id: 'luz' },
    { type: 'life' },
    { type: 'effect', name: 'hearts' },
  ]},

  { id: 'a2_juguetes', title: 'Acto 2 · 8. Los juguetes de Lucía', mood: 'joy', steps: [
    { type: 'env', time: 'day', rain: false },
    { type: 'gate', id: 's' },
    { type: 'place', npcs: { reyrata: [-29, -148.5] } },
    { type: 'cat', pos: [-32, -148] },
    { type: 'dialog', lines: [
      ['reyrata', 'Escondí los juguetes por las alcantarillas, uno en cada rincón oscuro.'],
      ['reyrata', '¡Con tu cascabel de luz los verás!'],
    ]},
    { type: 'collect', kind: 'toy', items: [[30, -188], [46, -160], [-53, -178]], text: 'Encuentra los 3 juguetes de Lucía' },
    { type: 'place', npcs: HOME },
    { type: 'goto', pos: [105, -96], r: 3, text: 'Lleva los juguetes a Lucía' },
    { type: 'dialog', lines: [
      ['lucia', '¡Mi peluche! ¡Mi pelota! ¡Mi muñeca! ¡Cookie, eres el mejor!'],
      ['papa', 'Este gato es un detective.'],
      ['lucia', '¿El Rey Rata estaba triste? Pues le haremos una fiesta. ¡Todo el mundo merece amigos!'],
    ]},
    { type: 'effect', name: 'hearts' },
  ]},

  { id: 'a2_zorro', title: 'Acto 2 · 9. Un aullido en el bosque', mood: 'sad', steps: [
    { type: 'env', time: 'night', rain: false },
    { type: 'place', npcs: {} },
    { type: 'cat', pos: [-118, 0] },
    { type: 'chapter', title: 'Capítulo 9', sub: 'Un aullido en el bosque' },
    { type: 'dialog', lines: [
      ['narr', 'Esa noche, un llanto agudo llegó desde la puerta oeste.'],
      ['cookie', '(Es un cachorro... y suena muy asustado.)'],
      ['narr', 'El bosque está muy oscuro, pero tu cascabel de luz 🔔 ilumina el camino.'],
    ]},
    { type: 'gate', id: 'w' },
    { type: 'collect', kind: 'paw', items: [[-140, -6], [-147, -16], [-152, 6]], text: 'Sigue las huellas por el bosque' },
    { type: 'goto', pos: P2.lairW, r: 3, text: 'Las huellas entran en una madriguera' },
  ]},

  { id: 'a2_madriguera', title: 'Acto 2 · 10. La madriguera', mood: 'tense', steps: [
    { type: 'env', time: 'night', rain: false },
    { type: 'place', npcs: {} },
    { type: 'gate', id: 'w' },
    { type: 'cat', pos: [-152, 23] },
    { type: 'chapter', title: 'Guarida 4', sub: 'La madriguera' },
    { type: 'dialog', lines: [
      ['narr', 'La madriguera era vieja, llena de raíces, piedras y erizos dormilones.'],
      ['cookie', '(El cachorro está al fondo. Está tan asustado que huye... tengo que alcanzarlo con calma.)'],
    ]},
    { type: 'lair', id: 'madriguera' },
    { type: 'dialog', lines: [
      ['zorrito', '¡Snif! ¿No me vas a hacer daño?'],
      ['cookie', 'Claro que no. ¿Cómo te llamas?'],
      ['zorrito', 'Zorrito. Perseguí una mariposa, crucé el río por las piedras... y ya no sé volver con mi mamá.'],
      ['cookie', 'Te llevaré con ella. Prometido.'],
      ['zorrito', 'Mi mamá dice que con una hoja grande se puede planear. ¡Toma la mía! Mantén SALTAR pulsado en el aire.'],
    ]},
    { type: 'power', id: 'planear' },
    { type: 'life' },
    { type: 'effect', name: 'hearts' },
  ]},

  { id: 'a2_casa_zorro', title: 'Acto 2 · 11. Volver a casa', mood: 'joy', steps: [
    { type: 'env', time: 'night', rain: false },
    { type: 'gate', id: 'w' },
    { type: 'place', npcs: { zorrito: [-152, 21], mzorra: [-192, 0] } },
    { type: 'cat', pos: [-152, 19] },
    { type: 'chapter', title: 'Capítulo 11', sub: 'Volver a casa' },
    { type: 'dialog', lines: [
      ['zorrito', 'Mi casa está al otro lado del río bravo. Yo salto por las piedras, ¡pero tú tendrás que planear!'],
      ['narr', 'Sube por los tocones hasta el tronco alto, salta hacia el río y mantén SALTAR pulsado.'],
    ]},
    { type: 'escort', npc: 'zorrito', to: [-192, 2], r: 4, text: 'Lleva a Zorrito con su mamá (planea sobre el río)', msg: '¡Zorrito te sigue! 🦊' },
    { type: 'dialog', lines: [
      ['mzorra', '¡Zorrito! ¡Mi cachorro!'],
      ['zorrito', '¡Mamá! ¡Cookie me ha salvado! ¡Y ha volado sobre el río!'],
      ['mzorra', 'Gracias, gato naranja. Este bosque siempre será tu casa también.'],
      ['narr', 'Para volver, trepa por el árbol con hiedra de esta orilla y planea otra vez.'],
    ]},
    { type: 'effect', name: 'confetti' },
  ]},

  { id: 'a2_heroe', title: 'Acto 2 · 12. El héroe del barrio', mood: 'joy', steps: [
    { type: 'env', time: 'sunset', rain: false },
    { type: 'place', npcs: { lucia: [6, 7], mama: [8.5, 4], papa: [3.5, 8.5], pesc: [-6, 7], abuela: [-8.5, 4], bruto: [-3.5, 8.5], luna: [6, -7], mluna: [8.5, -4], palomo: [-6, -7], garra: [-8.5, -4], reyrata: [0, -9], zorrito: [0, 9.5] } },
    { type: 'cat', pos: [0, 12] },
    { type: 'chapter', title: 'Capítulo 12', sub: 'El héroe del barrio' },
    { type: 'dialog', lines: [
      ['narr', 'El sábado, todo el barrio se reunió en la plaza.'],
      ['lucia', '¡Bienvenidos a la fiesta de Cookie, el héroe del barrio!'],
      ['palomo', '¡Cruu! Yo he traído migas. Muchas migas.'],
      ['garra', 'Y yo pescado del puerto. Del bueno, naranjito.'],
      ['reyrata', 'Y yo... ¡yo he venido! ¡Tengo amigos!'],
      ['zorrito', '¡Y yo he planeado desde un tejado! ...Bueno, casi.'],
      ['abuela', 'Cookie, mira el tablón de la plaza: los vecinos siempre necesitan ayuda.'],
      ['lucia', 'Y apúntalo todo en tu Diario. ¡Aún quedan huellas doradas y fotos de Bigotes por encontrar!'],
      ['cookie', '(Mi barrio. Mis amigos. Y muchas aventuras por delante.)'],
    ]},
    { type: 'effect', name: 'confetti' },
  ]},
];
