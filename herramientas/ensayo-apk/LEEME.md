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

## Probarla en Android sin un celular

`pruebas/simulador.cjs <apk>` instala la app y la usa: cuenta, galería, Descargas, panel, pantalla completa y una página
que se cae. Sirve igual con un celular conectado por USB o con el simulador de Google (paquetes `emulator`,
`platform-tools` y `system-images;android-35;default;x86_64`, de dl.google.com).

Donde el simulador no tiene aceleración (la nube no trae `/dev/kvm`) sirve para probar **la app**, no la lógica de las
páginas: calcula mal algunas cuentas (`undefined | 0` le da -1), así que un error de JavaScript que solo salga ahí se
comprueba antes en un Chrome normal. Tarda minutos en cada paso y pide tres cuidados:

1. Encenderlo con `ANDROID_I_WANT_MY_TCG=yes emulator -avd <nombre> -accel off -no-window -no-audio -no-snapshot -gpu
   swiftshader_indirect`.
2. Darle más paciencia a Android, que si no se reinicia solo: `adb root`, `adb shell stop`,
   `adb shell setprop ro.hw_timeout_multiplier 50` y `adb shell start`.
3. **Su navegador (WebView 124.0.6367.219) se cierra con cualquier página, hasta con una vacía.** Al arrancar revisa la
   suma de un archivo suyo con instrucciones que el simulador calcula mal sin aceleración. No es un fallo de la app. Se
   arregla solo en el simulador, haciendo que use la suma sencilla, antes del `adb shell start` del paso 2:

```
cd /data/local/tmp && cp /product/app/webview/webview.apk wv.apk
printf '\353' | dd of=wv.apk bs=1 seek=$((0x7428000+0x1797449)) count=1 conv=notrunc     # antes decía 74 (je); queda EB (jmp)
chmod 644 wv.apk && chcon u:object_r:system_file:s0 wv.apk
mount -o bind /data/local/tmp/wv.apk /product/app/webview/webview.apk
```
