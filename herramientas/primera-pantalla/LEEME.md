# Lo primero que se ve en el celular (v27.0)

Las cinco primeras de las 40 mejoras que JROV revisó el 27 de diciembre de 2026, el bloque «Lo primero que se ve en el
celular». Van **encima de la v26.9** (los objetos con uso), que a su vez va encima de la v26.8 (el medidor del día).

| Mejora | Qué cambia | Paso |
|---|---|---|
| 1 Cabecera que se recoge | En el celular el estandarte es una franja y los ocho menús pasan al botón «Menú» de la barra de abajo | `cabecera` |
| 2 Un solo sistema para moverse | Tiras «Ir a» cortas según el lugar; los lugares de cada tierra, al Mapa del sitio | `moverse` |
| 3 Portada «Hoy en Mitopía» | Tu Mitpet en grande y tres tarjetas para hoy; el Heraldo baja un escalón; aviso opcional de la app | `portada` |
| 4 La primera hora como historia | Los seis pasos de Don Sabio son «la mudanza de tu Mitpet» | `mudanza` |
| 5 Páginas que abren al instante | El marco no parpadea entre páginas y la siguiente se prepara al tocar su enlace | `instante` |

Lo medido en un celular de 390 × 780, antes (v26.7) y ahora:

| | v26.7 | v27.0 |
|---|---|---|
| Dónde empieza el contenido de una página | píxel 370 | píxel 112 |
| Mapa del Centro de Mitopía | del 749 al 1025 (fuera de la primera pantalla) | del 420 al 690 (entero, arriba de la barra) |
| Con la guía de la primera hora abierta, dónde empieza la página | píxel 817 | píxel 471 |
| Destinos en la tira «Ir a» | hasta 18 | hasta 6 |

En computadora (más de 820 px de ancho) el listón de menús sigue arriba y no hay barra de abajo.

## Cómo está ordenado

```
aplica.py      único punto de entrada: python3 -I aplica.py <paso> [--sitio <raíz>] [opciones]
cambios/       un módulo por paso, y mirado.py, que usan dos de ellos; cada uno explica arriba qué cambia y por qué
recursos/      el código legible de cada bloque: <paso>.portal.js, <paso>.css, instante.pref.js, avisos.sw.js, noticia.html
datos/         tiras.json: la tira corta de cada lugar; version.json: la versión que se cierra
pruebas/       de unidad (Python y Node), de navegador y de la nube
```

Usa lo compartido de `herramientas/paquetes`: `comun/parches.py`, `comun/sitio.py` y `pasos/cierre.py`.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py cabecera
python3 -I aplica.py moverse
python3 -I aplica.py portada
python3 -I aplica.py mudanza
python3 -I aplica.py instante     # después de «cabecera»: usa su barra de abajo
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión y copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una. Si un paso no encuentra en el sitio el texto que esperaba,
falla diciendo cuál (`ParcheNoAplica`) en vez de adivinar.

Los bloques de código van en portal.js antes de `window.MITOPIA_CLASICA={retrato:be,`, entre marcas
`/* nombre */ … /* fin nombre */`: `cabecera`, `lo-mirado`, `portada`, `mudanza`, `instante`. En pref.js va el bloque
`instante` y en sw.js el bloque `avisos-de-hoy`.

## Decisiones que conviene conocer

**Cabecera (1)**
- El corte entre celular y computadora es el del portal: 820 px.
- La barra de abajo sale también de visita, con «Juegos» y «Entrar» en lugar de la criatura y la mochila.
- No hay barra en una página de juego (el juego ocupa la pantalla) ni al entrar o crear la cuenta (taparía el
  formulario al abrirse el teclado). Lo dice `$barraDeAbajoNoVa()`, y lo respeta también el arranque de pref.js.
- El menú completo copia sus enlaces del listón (`marco.*.js`), que sigue siendo la única lista de páginas: lo que
  se sume al listón aparece solo en la hoja. Las secciones se abren de una en una, y el nombre de la que abres queda
  siempre a la vista aunque se pliegue otra más arriba.
- La portada conserva su estandarte grande.
- El enlace del estandarte lleva dentro el dibujo del logo, que en los temas pintados no se ve y mide más que la franja.
  Va recortado (`overflow:hidden`) para que no tape las migas, los botones de sonido ni la «×» del vendedor ambulante.

**Moverse (2)**
- `datos/tiras.json` tiene diez grupos de páginas. Cada grupo comparte hasta cinco destinos; la página donde estás,
  si no es uno de ellos, se suma al final. Las páginas que no están en la tabla conservan su tira.
- En las tierras, los botones grandes de arriba del mapa (Aventura, puesto) se esconden en el celular y pasan a ser
  los primeros destinos de la tira. **Cualquier botón que lleve la clase `av-entrada` o `puesto243` entra a la tira
  solo**, con el nombre que trae (así entró «Botellas al mar» de Ciudad Coralina); no hay que tocar esta herramienta.
- La nube de enlaces bajo cada mapa pasó al Mapa del sitio: una caja por tierra armada con los letreros (`<area>`)
  de su mapa. Si un mapa cambia, basta volver a correr el paso.
- En el celular las migas muestran de dónde vienes y dónde estás, y los botones de sonido son solo su signo.

**Portada (3)**
- «Hoy en Mitopía» solo sale con cuenta. De visita la portada es la de siempre.
- Las tres tarjetas las decide `$hoyTarjetas` (sin página, con pruebas): *lo que volvió* (expedición de las últimas
  24 horas, cosecha, ventas de tu tienda, o lo que viene en camino), *lo que te espera* (la misión que sigue, las
  diarias, la fiesta) y *dónde te quedaste* (la última Aventura que abriste, si sigue a medias).
- La criatura que acompaña ya no sale flotando en la portada: ahí está en grande.
- `<div id="destacados-hoy" class="hoy-tarjetas" hidden>` va justo debajo de «Hoy». Lo llena el Centro de mando
  (hilo de moderación); aquí solo se le da lugar y estilo (tarjetas `a.hoy-tarjeta`).
- **Avisos de la app.** Sin servidor: la página deja en una caché (`avisos-de-hoy`) qué va a estar listo y cuándo, y
  el trabajador lo revisa cuando el sistema le da turno (*Periodic Background Sync*). Eso solo existe en la app
  instalada en Android; en iPhone y en computadora Ajustes lo dice y no ofrece el botón. El aviso llega en las
  horas siguientes, no al minuto. Nadie lo recibe sin encenderlo. En sw.js el manejador de `notificationclick`
  solo atiende etiquetas que empiezan con `hoy-`, y no se escucha `push`.

**Mudanza (4)**
- Cuándo se cumple cada paso y lo que premia no cambia (2,000 MP por paso y 10,000 al final): quien iba a medias
  con Don Sabio sigue donde iba. Cambia lo que se ve: escena en el lugar del paso, tira en las demás páginas,
  festejo al cumplirlo y final con regalo.
- Se retiró el recorrido de cinco tarjetas de la portada: la historia empieza desde «Hoy en Mitopía», donde el paso
  ocupa la tercera tarjeta.
- El regalo del final es la mochila `e24_hoja_menta`, que sirve en la maleta de expedición. Si el sitio no tuviera
  los objetos con uso (`window.MITOPIA_TESOROS`), sería el mueble «Baúl de viaje» del Cuarto.
- Con la mudanza en pantalla, la criatura que acompaña no abre su globo: en el celular tapaba el texto.
- La × la guarda para después; se retoma en Misiones del día.

**Instante (5)**
- **No se dibuja la página siguiente por adelantado** (ni `prerender` ni reglas de especulación): cada página cuenta
  su visita y ejecuta su acción al cargar, y dibujada antes de tiempo podría escribir encima de una partida más
  nueva. Solo se baja. Un enlace con `accion=` nunca se adelanta.
- Hay un solo preparador (`$alInstante`). Con ratón o teclado sobre un enlace se pide su página; con el dedo o el
  botón abajo, además sus hojas de estilo y sus dos primeras ilustraciones. Sustituye al `<link rel=prefetch>` que
  el portal ponía desde la v20. Con el ahorro de datos encendido no se adelanta nada.
- El marco (barra de la cuenta, listón, barra del jugador, menú lateral y barra de abajo) se guarda en
  `sessionStorage["mitopia_marco"]` con la página quieta, con los retratos como imágenes propias, y pref.js lo pone
  en la página siguiente antes del primer cuadro. El portal lo vuelve a pintar con los datos de ese momento, así
  que nunca queda un dato viejo. El marco de una cuenta no se le pone a otra.
- La página de la que vienes se queda a la vista hasta que la nueva está dibujada: la transición entre páginas
  (`@view-transition`) se detiene mientras `html.cargando245` sigue puesto.
- Al volver de una acción que recarga la página, el botón que tocaste sigue donde estaba aunque su cuenta haya
  cambiado («me gusta»: de 4 a 5) y la tarjeta de la mudanza se haya plegado arriba (`$mismoSalvoLaCuenta`).
- La nieve, las burbujas y las nubes de los mapas hacen el mismo recorrido con `transform`, sin que el navegador
  vuelva a acomodar la página en cada cuadro: ahora el mapa sale en la primera pantalla del celular.

**Mirar no cuenta como jugar (3 y 4)**
- La portada anota la última Aventura que abriste y la mudanza hasta qué paso ya se festejó, con solo abrir una
  página. Eso va en `clasico.mirado` (`$loMirado(partida)`) y `huella()` de en-linea.js lo deja fuera. Si contara
  como avance, mirar páginas en un aparato subiría la partida y le ganaría a lo que se jugó en otro y todavía no
  subía. **Lo que se anote con solo mirar una página va ahí**; viaja con la siguiente subida de verdad.

## Lo que se tocó de otras versiones

- Pruebas que miraban lo que esta versión cambió: `mejoras/v236_prueba.py` (Don Sabio es ahora la mudanza),
  `paquetes123/v254_prueba.py` (a un lugar de Villa Dulce se entra por el letrero del mapa) y
  `v256/pruebas/v256_prueba.py` (los menús con el dedo se revisan en tableta y hay un tema nuevo, `hoja`, para la hoja
  «Menú» del celular).
- Pruebas que ya venían atrasadas: `ruedas-regalo-cofre/tierras_prueba.py` y `mejoras/v240_prueba.py` (Centro de
  Mitopía, v26.4), `mejoras/v238_prueba.py` (el botón «≈ Ambiente» va en las migas desde la v26.5),
  `mejoras/v237_prueba.py` (fallaba a las horas en que la comida favorita está agotada) y `mejoras/v251_prueba.py`
  (reconoce las dos formas en que los juegos revisan quién les habla).
- `yr()` del portal (v20) ya no pide páginas: usa `$alInstante.prepara`.
- `tarjetaSabio()` e `Ir()` del portal (v23.6) quedan vacías.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"      # 65, de unidad (desde esta carpeta)
node --test pruebas/*.test.mjs                                      # 39, lo que cada bloque del portal y el trabajador deciden
NODE_PATH=<donde esté playwright> node pruebas/primera_pantalla.cjs [--solo <mejora>] [carpeta de capturas]
python3 pruebas/nube_al_mirar.py                                    # 10, pide el Postgres local (ver v256/LEEME.md)
```

La de navegador abre el sitio en celular (390 y 360 px) y en computadora, con cuenta, de visita, con cuenta recién
llegada y sin Mitpet. Tarda unos cinco minutos; con `--solo` se pueden correr las cinco mejoras a la vez. El vendedor
ambulante llega por ratos de diez minutos: la prueba lo despide para medir siempre la misma página. Para los avisos
simula un aparato que sí puede darlos.

## Lo que no se pudo comprobar desde la nube

- **Celulares de verdad.** Todo se miró en Chrome con tamaño de celular. Falta el dedo: si la barra de abajo estorba
  con la barra del navegador, si las tiras se deslizan cómodas.
- **iPhone y Safari.** La transición entre páginas detenida mientras carga la página nueva solo se pudo ver en
  Chrome. En un navegador que no tenga esa transición, las páginas cambian como antes y el marco adelantado sigue
  funcionando.
- **El aviso en un Android real.** Se probó el camino completo con un aparato simulado y la lógica del trabajador
  por separado, pero cuándo le da turno el sistema a la app instalada solo se ve en un teléfono.
- **La velocidad.** Con el procesador frenado cuatro veces, tocar un enlace y ver la página nueva tarda lo mismo que
  antes, con una diferencia dentro del ruido de la medición. Lo que cambia es que ya no se ve la página en blanco
  entre una y otra.
