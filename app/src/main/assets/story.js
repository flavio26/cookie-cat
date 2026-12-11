// Historia de Cookie. Cada misión es autocontenida (prepara entorno y personajes al empezar)
// para poder continuar la partida desde el inicio de cualquier misión.
export const SPEAKERS = {
  narr:   { name: '',          face: '📖', color: '#6b5b95' },
  cookie: { name: 'Cookie',    face: '🐱', color: '#f28c28' },
  bigotes:{ name: 'Bigotes',   face: '😼', color: '#8a8f98' },
  luna:   { name: 'Luna',      face: '🐈', color: '#c9c9e8' },
  mluna:  { name: 'Mamá de Luna', face: '🐈', color: '#e6e6e6' },
  lucia:  { name: 'Lucía',     face: '👧', color: '#e8505b' },
  mama:   { name: 'Mamá de Lucía', face: '👩', color: '#4f8a8b' },
  papa:   { name: 'Papá de Lucía', face: '👨', color: '#3d5a80' },
  bruto:  { name: 'Bruto',     face: '🐶', color: '#8d5524' },
  pesc:   { name: 'Pescadero', face: '🧔', color: '#2a9d8f' },
};

// Posiciones clave del mapa (x, z)
export const P = {
  start:   [-40, 50],
  shelter: [-36, 24],
  market:  [40, 32],
  fishman: [44, 19.5],
  plaza:   [7, 7],
  lunaSpot:[9, -8],
  park:    [-30, -30],
  bench:   [-30, -49.2],
  oldTree: [-55, -52],
  yard:    [30, -30],
  shed:    [58, -58],
  house:   [105, -95],
};

export const MISSIONS = [
  { title: 'Prólogo: La caja bajo la lluvia', mood: 'sad', steps: [
    { type: 'env', time: 'storm', rain: true },
    { type: 'place', npcs: {} },
    { type: 'cat', pos: P.start },
    { type: 'chapter', title: 'Cookie', sub: 'Un gato en busca de hogar' },
    { type: 'dialog', lines: [
      ['narr', 'Cookie era un gatito naranja que vivía en una casa con jardín y un sofá muy blandito.'],
      ['narr', 'Un día su familia llenó el coche de cajas... y se marchó sin él.'],
      ['narr', 'Ahora Cookie está solo, en una caja de cartón, en un callejón oscuro. Y llueve.'],
      ['cookie', 'Miau... ¿Hola? ¿Alguien me oye? Tengo frío...'],
      ['narr', 'Mueve a Cookie con el círculo de la izquierda. Salta con el botón grande. ¡Busca refugio!'],
    ]},
    { type: 'goto', pos: P.shelter, r: 3.5, text: 'Busca refugio bajo el toldo' },
    { type: 'dialog', lines: [
      ['cookie', 'Aquí no me mojo... Me haré una bolita y esperaré a que salga el sol.'],
      ['narr', 'Cookie se quedó dormido escuchando la lluvia. Soñó con su sofá.'],
    ]},
    { type: 'fade' },
    { type: 'env', time: 'day', rain: false },
    { type: 'dialog', lines: [
      ['narr', '¡Amaneció! El sol calienta los tejados y la ciudad huele a pan recién hecho... y a pescado.'],
      ['cookie', '¡Mi barriga ruge! Huele a pescado por allí...'],
    ]},
  ]},

  { title: 'Capítulo 1: Barriga vacía', mood: 'joy', steps: [
    { type: 'env', time: 'day', rain: false },
    { type: 'place', npcs: { pesc: P.fishman, bigotes: [48, 38] } },
    { type: 'chapter', title: 'Capítulo 1', sub: 'Barriga vacía' },
    { type: 'goto', pos: P.market, r: 6, text: 'Ve al mercado (sigue la flecha)' },
    { type: 'dialog', lines: [
      ['pesc', '¡Eh, gatito! Se me han caído unos boquerones de la caja... Si los encuentras, ¡son tuyos!'],
    ]},
    { type: 'collect', kind: 'fishq', items: [[30, 44], [52, 22], [24, 26]], text: 'Recoge los boquerones del mercado' },
    { type: 'dialog', lines: [
      ['cookie', '¡Ñam ñam ñam! ¡El mejor desayuno del mundo!'],
      ['bigotes', 'Vaya, vaya. Comes como si no hubieras comido en una semana, pequeño.'],
      ['cookie', '¿Quién eres tú?'],
      ['bigotes', 'Me llaman Bigotes. Llevo diez inviernos en estas calles. Y tú hueles a casa... a sofá.'],
      ['cookie', 'Mi familia se fue... y me dejó atrás.'],
      ['bigotes', 'Ya... Pasa más de lo que crees. Pero escucha: en la calle nadie está solo si no quiere. Habla con Bigotes cuando quieras.'],
    ]},
  ]},

  { title: 'Capítulo 2: El viejo Bigotes', mood: 'joy', steps: [
    { type: 'env', time: 'day', rain: false },
    { type: 'place', npcs: { pesc: P.fishman, bigotes: [42, 36] } },
    { type: 'chapter', title: 'Capítulo 2', sub: 'El viejo Bigotes' },
    { type: 'dialog', lines: [
      ['bigotes', 'Ven, te enseñaré la plaza. Allí la gente comparte el bocadillo. No te alejes de mí.'],
    ]},
    { type: 'follow', npc: 'bigotes', path: [[36, 28], [20, 12], [8, 8]], text: 'Sigue a Bigotes hasta la plaza' },
    { type: 'dialog', lines: [
      ['bigotes', 'Esta es la fuente. Agua fresca todo el año. Las palomas son tontas, pero no les hagas daño.'],
      ['bigotes', 'Tres reglas, chaval: cuidado con los coches, cuidado con Bruto, el perro del almacén... y nunca dejes de tener esperanza.'],
      ['cookie', '¿Esperanza de qué?'],
      ['bigotes', 'De que alguien, algún día, te mire y diga: "ese es mi gato".'],
      ['narr', 'Pulsa el botón MIAU para maullar. ¡Las palomas se asustan y a la gente le encanta!'],
    ]},
  ]},

  { title: 'Capítulo 3: Lágrimas de Luna', mood: 'joy', steps: [
    { type: 'env', time: 'day', rain: false },
    { type: 'place', npcs: { bigotes: [4, 10], luna: P.lunaSpot, mluna: [-32, -30] } },
    { type: 'chapter', title: 'Capítulo 3', sub: 'Lágrimas de Luna' },
    { type: 'talk', npc: 'luna', text: 'Alguien llora cerca de la fuente... ve a ver' },
    { type: 'dialog', lines: [
      ['luna', 'Snif... snif... He perdido a mi mamá. Estábamos en el parque y vino un coche muy ruidoso...'],
      ['cookie', 'No llores. Yo también perdí a mi familia. ¡Pero a ti te vamos a encontrar a tu mamá!'],
      ['luna', '¿De verdad? ¿Me acompañas?'],
      ['bigotes', 'El parque está al noroeste. Ve tú, Cookie. Mis patas ya no son lo que eran.'],
    ]},
    { type: 'escort', npc: 'luna', to: [-30, -30], r: 5, text: 'Lleva a Luna con su mamá al parque' },
    { type: 'dialog', lines: [
      ['mluna', '¡LUNA! ¡Mi pequeña! ¡Te he buscado por todas partes!'],
      ['luna', '¡Mamááá! ¡Cookie me ha traído! ¡Es el gato más valiente del mundo!'],
      ['mluna', 'Gracias, Cookie. Tienes un gran corazón. Ojalá encuentres tu propia familia.'],
      ['cookie', '(Me duele un poquito el pecho... pero es un dolor bonito.)'],
    ]},
    { type: 'effect', name: 'hearts' },
  ]},

  { title: 'Capítulo 4: La niña del banco', mood: 'joy', steps: [
    { type: 'env', time: 'day', rain: false },
    { type: 'place', npcs: { lucia: P.bench, luna: [-34, -28], mluna: [-32, -30] } },
    { type: 'chapter', title: 'Capítulo 4', sub: 'La niña del banco' },
    { type: 'dialog', lines: [
      ['narr', 'En un banco del parque, una niña con bufanda roja dibuja en un cuaderno.'],
    ]},
    { type: 'talk', npc: 'lucia', text: 'Acércate a la niña del banco' },
    { type: 'dialog', lines: [
      ['lucia', '¡Hala! ¡Qué gatito tan naranja! Pareces una galleta... ¡Te voy a llamar Cookie!'],
      ['cookie', '(¡Ya me llamo Cookie! ¿Cómo lo ha sabido?)'],
      ['lucia', 'Toma, te doy un poco de mi leche. Me llamo Lucía.'],
      ['lucia', 'Ojalá pudiera llevarte a casa... pero mamá dice que un gato es mucha responsabilidad.'],
      ['cookie', 'Miau... (Yo me portaría muy bien...)'],
    ]},
    { type: 'effect', name: 'hearts' },
    { type: 'toast', text: '¡Lucía te ha dado leche! Cookie ronronea feliz 💛' },
  ]},

  { title: 'Capítulo 5: La bufanda roja', mood: 'tense', steps: [
    { type: 'env', time: 'day', rain: false, wind: true },
    { type: 'place', npcs: { lucia: P.bench, bruto: P.yard } },
    { type: 'chapter', title: 'Capítulo 5', sub: 'La bufanda roja' },
    { type: 'dialog', lines: [
      ['narr', '¡Una ráfaga de viento! La bufanda roja de Lucía sale volando por encima de los árboles...'],
      ['lucia', '¡Nooo! ¡Mi bufanda! ¡Me la tejió mi abuela!'],
      ['narr', 'La bufanda ha caído en el tejado del almacén, al noreste. Allí vive Bruto...'],
    ]},
    { type: 'dog', on: true },
    { type: 'collect', kind: 'scarf', items: [[58, -58, 4.6]], text: 'Sube por las cajas al tejado y coge la bufanda. ¡Evita a Bruto!' },
    { type: 'dog', on: false },
    { type: 'dialog', lines: [
      ['bruto', '¡GUAU! ¡GUAU! ¡Baja de ahí, bola de pelo!'],
      ['cookie', '¡Lo siento, Bruto! ¡Es para una amiga!'],
    ]},
    { type: 'talk', npc: 'lucia', text: 'Devuelve la bufanda a Lucía' },
    { type: 'dialog', lines: [
      ['lucia', '¡Mi bufanda! ¡Cookie, eres un héroe! ¡Le contaré a mamá lo listo que eres!'],
      ['lucia', 'Uy, ya es tarde, me tengo que ir... ¡Mañana vuelvo, te lo prometo!'],
    ]},
    { type: 'effect', name: 'hearts' },
  ]},

  { title: 'Capítulo 6: Adiós, Bigotes', mood: 'sad', steps: [
    { type: 'env', time: 'sunset', rain: false },
    { type: 'place', npcs: { bigotes: [-54, -49] } },
    { type: 'chapter', title: 'Capítulo 6', sub: 'Adiós, Bigotes' },
    { type: 'dialog', lines: [
      ['narr', 'El sol se esconde. Hace días que nadie ve a Bigotes por la plaza...'],
      ['cookie', 'Bigotes siempre dormía bajo el árbol viejo del parque. Iré a buscarle.'],
    ]},
    { type: 'talk', npc: 'bigotes', text: 'Busca a Bigotes bajo el árbol viejo del parque' },
    { type: 'env', time: 'night', rain: false },
    { type: 'dialog', lines: [
      ['bigotes', 'Ah... Cookie. Sabía que vendrías. Siéntate conmigo un rato, ¿quieres?'],
      ['cookie', 'Bigotes, estás muy flaco... ¿Estás bien?'],
      ['bigotes', 'Estoy cansado, pequeño. Diez inviernos son muchos inviernos.'],
      ['bigotes', 'Toma, este cascabel. Me lo puso una niña hace muchos años... la única que me quiso de verdad.'],
      ['bigotes', 'Prométeme una cosa: no dejes de buscar tu hogar. Tú todavía estás a tiempo.'],
      ['cookie', 'Te lo prometo, Bigotes...'],
      ['bigotes', 'Buen chico... Voy a cerrar los ojos un ratito... mira qué estrellas...'],
    ]},
    { type: 'effect', name: 'star' },
    { type: 'dialog', lines: [
      ['narr', 'Bigotes se durmió bajo el árbol viejo y ya no despertó.'],
      ['narr', 'Esa noche, en el cielo, una estrella brilló más que todas las demás.'],
      ['cookie', 'Adiós, Bigotes... Cumpliré mi promesa.'],
    ]},
    { type: 'place', npcs: {} },
  ]},

  { title: 'Capítulo 7: La tormenta', mood: 'sad', steps: [
    { type: 'env', time: 'storm', rain: true },
    { type: 'place', npcs: { bruto: P.yard } },
    { type: 'chapter', title: 'Capítulo 7', sub: 'La tormenta' },
    { type: 'dialog', lines: [
      ['narr', 'Pasaron los días. Lucía no volvió al parque. Y llegó una tormenta enorme.'],
      ['cookie', 'Seguro que se ha olvidado de mí... Como todos.'],
      ['narr', 'Pero entonces, pegado a una farola, Cookie vio un cartel con un dibujo... ¡un gato naranja!'],
    ]},
    { type: 'collect', kind: 'poster', items: [[10, 12], [-38, 34], [36, 58]], text: 'Encuentra los 3 carteles de "¿Has visto a este gato?"' },
    { type: 'dialog', lines: [
      ['narr', 'Los carteles decían: "¿HAS VISTO A COOKIE? Gato naranja, muy valiente. Le queremos en casa. Llamar a Lucía".'],
      ['cookie', '¡Me está buscando! ¡Lucía me está buscando! ¡No se había olvidado de mí!'],
      ['narr', 'En el cartel venía su dirección: la casa amarilla al otro lado de la ciudad, al noreste.'],
    ]},
  ]},

  { title: 'Capítulo 8: Camino a casa', mood: 'tense', steps: [
    { type: 'env', time: 'storm', rain: true },
    { type: 'place', npcs: { bruto: [79, -72] } },
    { type: 'chapter', title: 'Capítulo 8', sub: 'Camino a casa' },
    { type: 'goto', pos: [80, -68], r: 5, text: 'Cruza la ciudad hacia la casa amarilla (cuidado con los coches)' },
    { type: 'dialog', lines: [
      ['bruto', 'Grrr... ¿Otra vez tú, bola de pelo?'],
      ['cookie', 'Por favor, Bruto. Voy a casa de Lucía. Me está esperando.'],
      ['bruto', '...'],
      ['bruto', 'Yo también tuve una niña, ¿sabes? Hace mucho. ... Venga, corre. Yo vigilo los coches.'],
      ['cookie', '¡Gracias, Bruto! ¡No eres tan malo!'],
      ['bruto', '¡Guau! ¡Que no se entere nadie!'],
    ]},
    { type: 'env', time: 'sunset', rain: false },
    { type: 'goto', pos: P.house, r: 4, text: 'Llega a la puerta de la casa amarilla' },
    { type: 'dialog', lines: [
      ['narr', 'La lluvia paró. Cookie, empapado, se sentó frente a la puerta y maulló con todas sus fuerzas.'],
      ['cookie', '¡MIAAAAU!'],
    ]},
    { type: 'place', npcs: { lucia: [105, -98.6], mama: [102.8, -99.2], papa: [107.3, -99.2] } },
    { type: 'dialog', lines: [
      ['lucia', '¡¡¡COOKIE!!! ¡Mamá, papá, es Cookie! ¡Ha venido solo!'],
      ['mama', 'No puede ser... ¿Ha cruzado toda la ciudad para encontrarte?'],
      ['papa', 'Lucía no ha parado de hablar de ti, de la bufanda, de los carteles... Llevamos días buscándote.'],
      ['mama', 'Un gato es mucha responsabilidad... pero creo que tú ya eres de la familia.'],
      ['lucia', '¿Eso es un sí? ¿¡ES UN SÍ!?'],
      ['mama', 'Es un sí. Bienvenido a casa, Cookie.'],
    ]},
    { type: 'effect', name: 'confetti' },
    { type: 'dialog', lines: [
      ['cookie', '(Bigotes... lo he conseguido. Tengo un hogar.)'],
      ['narr', 'Esa noche, Cookie durmió en un sofá muy blandito, con un cascabel en el cuello y una niña abrazada a él.'],
      ['narr', 'Y en el cielo, una estrella brillaba más que ninguna.'],
    ]},
    { type: 'end' },
  ]},
];
