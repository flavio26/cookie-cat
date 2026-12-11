# Cookie: la historia de un gato naranja

Juego 3D de mundo abierto para Android (8.0 o superior). Funciona sin conexión, no tiene anuncios y no pide permisos.

## La historia
Cookie es un gato naranja al que abandonan en una noche de lluvia. Recorre la ciudad misión a misión: el mercado de pescado, el viejo gato Bigotes que se convierte en su maestro, la gatita Luna que busca a su madre, Lucía y su bufanda roja, el perro Bruto y su almacén, una despedida muy triste, una tormenta... y al final, una casa amarilla y una familia.

9 misiones: un prólogo y 8 capítulos, con alegrías y tristezas.

## Controles
- **Mitad izquierda de la pantalla**: joystick para mover a Cookie.
- **Mitad derecha**: arrastra para girar la cámara.
- **SALTO**: saltar (sirve para trepar a cajas y tejados).
- **MIAU**: maullar, que se usa para hablar con los personajes.
- La brújula y el faro de luz marcan el objetivo. Recoge los 40 peces repartidos por la ciudad.
- La partida se guarda sola.

## Compilar
Hace falta JDK 17, Android build-tools 35 y android.jar (API 35). No usa Gradle.
```
set JAVA_HOME=... & set ANDROID_BUILD_TOOLS=... & set ANDROID_JAR=...
set COOKIE_KEYSTORE=ruta\release.jks & set COOKIE_STORE_PASS=...
python scripts/build.py
```
Genera `dist/Cookie-<versión>.apk` y `dist/SHA256SUMS.txt`. La clave de firma nunca se sube al repositorio.

## Tests
`tests/playthrough.py` juega las 9 misiones de forma automática y `tests/mechanics.py` comprueba con física real la escalada al tejado y la persecución de Bruto (Playwright + Chrome).
