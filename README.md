# Cookie: la historia de un gato naranja

Juego 3D de mundo abierto para Android (8.0 o superior). Funciona sin conexión y no tiene anuncios. Desde la 1.1.0 solo usa Internet para buscar actualizaciones.

## La historia
Cookie es un gato naranja al que abandonan en una noche de lluvia. Recorre la ciudad misión a misión: el mercado de pescado, el viejo gato Bigotes que se convierte en su maestro, la gatita Luna que busca a su madre, Lucía y su bufanda roja, el perro Bruto y su almacén, una despedida muy triste, una tormenta... y al final, una casa amarilla y una familia. En la 1.1.0 se suman Doña Carmen y su gaviota, un ladrón en el mercado, un hogar para Bruto y un epílogo bajo las estrellas.

13 misiones: un prólogo, 10 capítulos y 2 epílogos, con alegrías y tristezas.

## Contenido secundario (1.2.0)
- **Vecinos**: 7 personajes por la ciudad. Un 🎁 encima significa regalo; un **!** significa encargo; un **?** que te esperan para terminarlo.
- **10 encargos**: buscar sardinas, pelotas, cartas o las gafas de Doña Pilar, carreras con tiempo, repartos urgentes y atrapar al hámster Bolita. Dan golosinas 🍣 y algunas prendas.
- **Rescates**: aparecen solos cada uno o dos minutos (aviso rojo 🆘). Gatitos en árboles, en cajas (maúlla 3 veces) o en el estanque (maúlla desde la orilla), un pollito caído del nido y perritos perdidos. 3 rescates dan la capa y 8 la corona.
- **Armario** (botón 👕): 14 prendas en 4 huecos (cabeza, cara, cuello, espalda). Las que no se regalan se compran con golosinas.
- **Poderes**: doble salto y caza (ratones y mariposas) tras el capítulo de Bigotes, turbo tras Luna, olfato tras el banco y maullido potente (asusta a Bruto) tras el ladrón.
- **Capítulos nuevos**: si ya terminaste la historia, el menú muestra "Capítulos nuevos" para jugar solo Doña Carmen, el ladrón, el hogar de Bruto y la estrella.

## Actualizaciones automáticas
Desde la 1.1.0, al abrir el juego se mira (como mucho cada 3 horas) si hay una versión nueva en GitHub Releases de flavio26/cookie-cat. Si la hay, sale un aviso; con **Instalar** se descarga, se comprueba su SHA-256 y Android pide confirmar. La primera vez Android pide permitir "instalar apps desconocidas" para Cookie. **Más tarde** pospone el aviso 24 horas. Solo se aceptan descargas de ese repositorio.

## Controles
- **Mitad izquierda de la pantalla**: joystick para mover a Cookie.
- **Mitad derecha**: arrastra para girar la cámara.
- **SALTO**: saltar (sirve para trepar a cajas y tejados).
- **MIAU**: maullar, que se usa para hablar con los personajes.
- La brújula y el faro de luz marcan el objetivo. Recoge los 40 peces repartidos por la ciudad.
- **TURBO** / **OLFATO**: aparecen al ganar esos poderes. En PC: Q turbo, F olfato, R armario, E maullar.
- La partida se guarda sola.

## Compilar
Hace falta JDK 17, Android build-tools 35 y android.jar (API 35). No usa Gradle.
```
set JAVA_HOME=... & set ANDROID_BUILD_TOOLS=... & set ANDROID_JAR=...
set COOKIE_KEYSTORE=ruta\release.jks & set COOKIE_STORE_PASS=...
python scripts/build.py
```
Genera `dist/Cookie-<versión>.apk` y `dist/SHA256SUMS.txt`. La clave de firma nunca se sube al repositorio.

## Gráficos
Texturas procedurales (`textures.js`): adoquín, baldosa, asfalto, tierra, césped, madera, metal y fachadas. Hierba 3D que se mueve con el viento y gato con pelaje atigrado. Si el móvil va lento, el juego reduce la hierba y luego quita las sombras.

## Tests
`tests/extras.py` prueba vecinos, regalos, los 10 encargos, los 7 rescates, poderes, caza, armario y la cadena de capítulos nuevos. `tests/positions.py` comprueba que ningún punto de la historia cae dentro de un obstáculo y que las partidas de la 1.0.0 se migran bien. `tests/updater_logic.py` prueba la lógica del actualizador. `tests/playthrough.py` juega las 13 misiones de forma automática y `tests/mechanics.py` comprueba con física real la escalada al tejado y la persecución de Bruto (Playwright + Chrome).
