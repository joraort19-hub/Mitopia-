# La app de ensayo (P18)

Una app de Android aparte, **Mitopía Ensayo**, para que JROV pruebe cada versión en su celular antes que los jugadores.
Pedida el 27 de diciembre de 2026. Se instala junto a la Mitopía de siempre, con otro icono y otro nombre, y no toca
las partidas ni los datos reales.

## Rehacerla para otra versión

```
herramientas/ensayo-apk/prepara.sh                                           # una vez por computadora (Ubuntu)
git fetch origin <rama>
python3 -I herramientas/ensayo-apk/arma.py --version-de origin/<rama>        # unos 10 segundos
NODE_PATH=/opt/node-tools/node_modules node herramientas/ensayo-apk/pruebas/navegador.cjs /mnt/project-files/mitopia-ensayo/Mitopia-ensayo-<versión>.apk
```

`--version-de` acepta cualquier rama o commit, publicado o no; `--carpeta` arma una carpeta tal como está. No hace falta
mezclar ni publicar nada. El APK queda en `/mnt/project-files/mitopia-ensayo/` y se instala encima del anterior: la
partida de ensayo se conserva.

**La firma.** Android solo actualiza una app si la nueva trae la misma firma. Está en
`/mnt/project-files/mitopia-ensayo/llave/`, fuera de este repositorio, que es público. Si se pierde hay que crear otra con
`--estrena-llave` y desinstalar la app del celular antes de poner la nueva. Es solo para el ensayo: la app de la tienda
necesitará la suya.

## Por qué no puede tocar nada real

- Se llama `com.jrov.mitopia.ensayo`: para Android es otra app, con su propio almacén.
- **No pide permiso de internet.** Sin él, Android no la deja salir a la red aunque una página lo intente.
- Lleva su propia `social-config.js`, sin servidor. `arma.py` se detiene si algún otro archivo nombra al servidor real, y
  también si la app terminada pide un permiso que no sea vibrar.

A cambio, lo que vive en el servidor sale sin conexión: la Plaza, los clubes, el chat, los regalos entre jugadores y el
Centro de mando.

## Qué trae

- **La franja** ámbar de arriba dice qué versión es. Va fuera de la página, así que no tapa nada.
- **El panel** (se toca la franja): ir a la portada, recargar, **mandar un informe** (página, celular, navegador y los
  fallos que dejaron las páginas) y **empezar de cero**.
- Si una página se cae, la app lo avisa y pregunta si volver a abrirla; no la reabre sola, para que no dé vueltas sin fin.
- Para probar con una partida como la de verdad: en la Mitopía real, Ajustes → «Descargar mi partida»; en la de ensayo,
  Ajustes → «cargar una copia». Es una copia: lo que pase en el ensayo se queda ahí.
- Fotos y postales van a la galería; la copia de la partida, a Descargas. Los juegos usan la pantalla completa.

## Cómo está ordenado

```
arma.py          único punto de entrada
prepara.sh       descarga las herramientas de Android (sin Android Studio)
fabrica/         contenido.py (qué se empaca), icono.py, android.py (compilar, firmar, revisar)
android/         la app: manifiesto, recursos y Java
  java/…/Rutas.java        qué archivo contesta cada dirección (sin nada de Android: se prueba en una computadora)
  java/…/Sitio.java        entrega los archivos que van dentro; lo de fuera lo rechaza y lo anota
  java/…/Puente.java       window.MitopiaApp: guardar y compartir
  res/raw/descargas.js     las descargas del portal, que el navegador de una app no guarda solo
  res/raw/tipos.properties qué extensiones se empacan y con qué tipo se entregan
  sitio/                   lo que reemplaza a archivos del sitio
pruebas/         prueba_app.py (reglas), navegador.cjs (el APK por dentro), simulador.cjs (el APK en Android)
```

## Decisiones

- El sitio va **dentro** de la app, completo: es exactamente la versión que se está probando y no necesita alojamiento.
- Donde un dibujo viene en AVIF y en WebP solo va el AVIF, el que ya usan los celulares: casi 100 MB menos. Quien pida el
  WebP recibe el AVIF.
- Sin `sw.js`: dentro de la app sobra, y podría enseñar páginas guardadas de la versión anterior.
- Android 10 o más nuevo: es lo mínimo que hoy pide Chrome.
- El número interno de la app son los minutos del reloj: siempre crece, así que cualquier APK nuevo se instala encima.
