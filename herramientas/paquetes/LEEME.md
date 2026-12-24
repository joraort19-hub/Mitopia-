# Integración de los paquetes de ilustraciones

Los «paquetes de 30» son las fichas de `Mitopia-fichas-en-paquetes-de-30.zip`. JROV entrega **una imagen final por ficha**,
con el nombre de la ficha (no su id). Esta carpeta lleva esas imágenes al sitio: las cruza con su ficha, las exporta en los
tamaños que usa el juego y hace en el sitio los cambios que las muestran.

Nació en v25.5 (paquetes 4, 5 y 6) para sustituir a los guiones sueltos de `../paquetes123/`, de donde se mudaron el cruce,
los interiores y los lugares. Lo que solo sirvió para los paquetes 1 a 3 (pintadas, medallas, misterio) sigue allá.

## Cómo está ordenado

```
integra.py        único punto de entrada: python3 -I integra.py <paso> [opciones]
pasos/            un módulo por tarea; cada uno tiene configura(argumentos) y ejecuta(opciones)
comun/            lo que comparten los pasos
  sitio.py          el sitio como carpeta: leer, escribir solo si cambió, borrar, buscar archivos con huella
  parches.py        cambios exactos y repetibles sobre texto (reemplazos, bloques con marcas, tablas JSON dentro de JS)
  imagenes.py       abrir en sRGB y derechas, reducir, recortar, guardar WebP y AVIF
  recortes.py       quedarse con una pieza de un dibujo (dije sin cordón, una bota de un par)
  atuendos.py       dónde se dibuja cada accesorio sobre la criatura (la regla de v24.3, escrita una sola vez)
  fichas.py         leer la lista de un paquete y cruzar archivos con fichas
  texto.py          comparar nombres sin acentos ni signos
  datos.py          leer datos/ y recursos/
datos/            lo que cambia de un paquete a otro (JSON): ningún id ni medida de un objeto vive en el código
  cruce.json        ficha → archivo entregado (lo escribe el paso «cruza»)
  tierras.json      las 9 tierras y Mitopía: nombre, página y color
  lugares.json      nombres, postales y alias de los lugares
  premium.json      ficha de objeto premium → objeto del juego, color del resplandor y cómo se viste
  version.json      versión que se cierra y qué archivos nuevos entran a la copia sin conexión
recursos/         lo que se copia al sitio, escrito legible: JavaScript, CSS y la noticia
pruebas/          prueba_*.py (de unidad) y v255_prueba.py (el sitio ya integrado, con navegador)
```

Reglas con las que está escrito, para seguirlas al agregar algo:

- **El sitio publicado está comprimido y no tiene fuente que recompilar.** Cada cambio es un reemplazo exacto con ancla
  (`parches.reemplaza`), un bloque con marcas `/* nombre */ … /* fin nombre */` (`parches.pon_bloque`) o una tabla JSON
  (`parches.cambia_tabla`). Si el texto de partida no está, el paso **falla**; nunca adivina.
- **Todo se puede correr varias veces** y deja lo mismo: un archivo solo se escribe si cambia y una hoja de íconos
  solo se vuelve a comprimir si de verdad cambió un ícono.
- **El código nuevo del sitio se escribe legible en `recursos/`** y se inserta tal cual, con un comentario que dice de
  dónde viene. Lo generado (`lugares.js`) no se edita a mano.
- **Datos separados del código**: lo propio de un paquete va en `datos/`; los pasos son los mismos para el siguiente.
- Nombres en español y con intención (`pieza_de_enfrente`, `reacomodaElCuarto`), funciones cortas con su explicación,
  constantes con nombre en vez de números sueltos.

## Pasos, en el orden en que se corren

`--arte` es la carpeta con una subcarpeta por paquete (`p04`, `p05`…); `--sitio` es la raíz del sitio (por omisión, este repositorio).

```
python3 -I integra.py cruza      --arte <arte> --listas <listas del ZIP de fichas> --paquetes 4 5 6
python3 -I integra.py interiores --arte <arte>      # escenas → img/interiores/int-<tierra>-<lugar>-{640,1280,1920}.{avif,webp} y -2688.avif
python3 -I integra.py lugares                       # lugares.js, letreros de los mapas, pref.js, estilos
python3 -I integra.py portadas   --arte <arte>      # img/juegos/<id>{,-2x,-3x,-4x,-6x}.webp, tarjetas y pantalla de inicio de cada juego
python3 -I integra.py escudos    --arte <arte>      # img/escudos/esc-<tierra>-{64,128,256}.webp, encabezados, mapa, pasaporte, fama
python3 -I integra.py muebles    --arte <arte>      # piezas del cuarto: dibujo, resplandor, MB243/FX244, reacomodo
python3 -I integra.py accesorios --arte <arte>      # accesorios: dibujo, ícono, pieza para vestir y tablas de los 4 motores
python3 -I integra.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión, copia sin conexión (siempre al final)
```

`python3 -I integra.py <paso> --help` explica cada uno. Necesitan Pillow (con AVIF), numpy y opencv-python-headless.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"    # 42 pruebas de las herramientas, sin sitio ni navegador
python3 pruebas/v255_prueba.py                                   # el sitio en Chrome, a 1280 y a 390 px (necesita playwright)
```

Las pruebas de versiones anteriores siguen valiendo y se corren igual que antes (`../paquetes123/v254_prueba.py`,
`../mejoras/v2NN_prueba.py`).

## Qué trajo v25.5 (paquetes 4, 5 y 6)

| Arte | Dónde queda |
|---|---|
| 12 interiores (Héroes 6, Oasis 4, Draco 2) | Lugares con `?en=<tierra>-<lugar>`, igual que los 57 de v25.4. Ya están los 69 en sus 9 tierras |
| 27 portadas de juegos | Tarjetas de juego en cada mapa y en el Salón de juegos, pantalla de inicio de cada juego, miniatura en el Salón de la fama y en el torneo |
| 10 escudos (9 tierras y Mitopía) | Encabezado de cada mapa, tarjetas de «Todas las tierras», sellos del pasaporte, fama, clima, torneo y la pastilla de cada lugar. En portal.js: `$escudo(tierra, lado)` |
| 31 muebles premium | El mismo objeto con dibujo nuevo y un resplandor del color de su ficha (`img/objetos/fx/`, generado de su silueta) |
| 10 accesorios premium | El mismo objeto con dibujo nuevo, en la tienda y puesto |

Decisiones que conviene conocer:

- **Los 41 objetos premium ya existían** en el juego (misma ficha de nombre): conservan id, nombre, precio y tienda y
  cambian de dibujo, como en v24.6 y v25.4. Veinte de los muebles ya tenían un dibujo por capas de v24.6 y la bufanda,
  el collar y las botas uno del paquete 1: queda el más nuevo.
- **Lámpara medusa de cristal**: el dibujo nuevo es una lámpara de pie, así que pasó de `techo` a `piso`. Quien la tenía
  colgada la encuentra en el primer lugar libre del piso o guardada (`recursos/muebles.cuarto.js`); mientras tanto no se
  dibuja en una zona que no le toca, tampoco en cuartos ajenos.
- **Tapete constelación viva**: está dibujado desde arriba; en el cuarto se acuesta sobre el piso (`recursos/muebles.css`).
- **Corona de aurora boreal y Sombrero de copa jardín secreto**: tenían capas hechas a la medida en v25.2 (`img/objetos/puestos`),
  de otro diseño (tiara de cristales, sombrero morado). Para que lo que se compra sea lo que se ve puesto, ahora se visten
  con el dibujo nuevo y esas capas se retiraron. El Monóculo de cuarzo rosa conserva las suyas: es el mismo diseño.
- **Collar y botas**: el motor cuelga el dije de su propio cordón y pone una bota en cada pata, así que de cada dibujo se
  saca esa pieza (`<id>-1.webp`). Las zonas y los puntos del recorte están en `datos/premium.json`.
- Los interiores no entran a la copia sin conexión (pesan mucho; se guardan al visitarlos). Los escudos de 64 y 128 px sí.

## Para el siguiente paquete

1. Bajar las imágenes a `<arte>/pNN/` y correr `cruza --paquetes NN`. Si un nombre no coincide con su ficha, se agrega a
   `MANUAL` en `pasos/cruza.py`. Ojo: al copiar del PDF, el «(» antes de mayúscula llega como el carácter U+E081; el cruce ya lo tolera.
2. Según lo que traiga: datos en `datos/` (por ejemplo, una fila en `premium.json` por objeto) y el paso que corresponda.
   Si es un tipo de arte nuevo, un módulo nuevo en `pasos/` con `configura` y `ejecuta`, y su renglón en `PASOS` de `integra.py`.
3. Subir la versión en `datos/version.json`, escribir `recursos/noticia.html`, correr `cierre` y las pruebas.

## Pendiente de arte

- Anfitriones de los lugares (hoy: retrato de la especie que sugiere la ficha).
- Capas a la medida de la Corona de aurora boreal y del Sombrero de copa con el diseño nuevo, si se quiere que vuelvan a
  ajustarse a cada cabeza como las otras doce piezas de v25.2.
