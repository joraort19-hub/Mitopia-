# Mapas con profundidad

La ilustración de un mapa, dibujada como un diorama vivo (propuesta 6 de JROV, 26 de diciembre de 2026). Sin dibujo
nuevo: todo sale de la ilustración que ya está en el sitio.

- **Profundidad:** el cielo, las colinas, el suelo y lo que está de pie se desplazan apenas, cada plano a su paso,
  al mover el ratón o inclinar el celular. Si nadie lo mueve, el mapa tiene un vaivén lento.
- **Zonas vivas:** el agua corre por su cauce (o la lava, o el jarabe), el mar tiembla, las copas, las banderas, las
  algas y los faroles se mecen, y los globos, los barcos y los peces suben y bajan. Se mueve lo que está pintado; no se
  le agrega nada (los pájaros que cruzaban el cielo salieron en la v30.2, con todo lo demás que iba sobre los mapas).
- **Lo que no cambia:** la imagen de siempre se queda en su sitio, debajo. Sigue recibiendo los toques (sus
  `<area>`), es lo que lee un lector de pantalla y es lo que se ve si el lienzo no llega a encenderse. El
  acercamiento al tocar un edificio es el que ya tenía el portal (`zoom238`); el lienzo lo acompaña.

Lo tienen los diez mapas: el del mundo (`mundo`), el del Centro de Mitopía (`isla`) y los de las otras ocho tierras.

## Cómo está ordenado

```
mapa-vivo.js      lo que corre en el sitio: un lienzo WebGL2 encima de la imagen del mapa (se copia a la raíz)
<mapa>.json       la receta de un mapa: dónde está el horizonte, por dónde corre el río, qué se mece
arma.py           de la receta y la ilustración saca las dos imágenes de datos del mapa
relieve.py        qué tan cerca está cada punto (0 lejos, 1 cerca) y hacia dónde corre el agua
zonas.py          dónde hay agua, dónde algo se mece y dónde algo flota
pagina.py         lee de la página del mapa sus zonas tocables y sus letreros
figuras.py        geometría sobre rejillas: líneas, cajas, elipses, polígonos, cauces, color
pruebas/          de unidad, sin sitio ni navegador
```

Las dos imágenes de datos quedan en `img/vivo/`, sin pérdida y pequeñas (unos 20 KB entre las dos):

| Archivo | Canal rojo | Canal verde | Canal azul |
|---|---|---|---|
| `<mapa>-relieve.webp` | profundidad | corriente, de izquierda a derecha | corriente, de arriba a abajo |
| `<mapa>-zonas.webp` | agua | lo que se mece | lo que flota |

## De dónde sale la profundidad

1. **El fondo** viene de la receta: una línea de horizonte, una de colinas y el suelo, que va de «lejos» en el
   horizonte a «cerca» en el borde de abajo. Lo que no cabe en esas líneas (el mar, un acantilado, las nubes debajo
   de una isla que flota) va como plano suelto: `lejanos` detrás de los edificios, `primer_plano` delante de todo.
2. **Lo que está de pie** viene de la página: cada `<area>` del mapa es un edificio, y todo su rectángulo toma la
   profundidad del suelo donde pisa. Así se mueve de una pieza, como un recorte parado. La receta dice cuáles
   zonas están acostadas (plazas, fuentes, playas) y no se levantan.
3. **Los letreros** están horneados en la ilustración; su caja también viene de la página (`data-etq`). Cada uno
   queda en un solo plano para que el texto nunca se incline ni se estire, y ninguna zona viva pasa por encima.

El desplazamiento gira alrededor del suelo a media altura, que es donde están las puertas: lo que el portal pone
encima del mapa (habitantes, humo, el Mitpet que camina) no se despega de su edificio más de un par de pixeles.

## Sumar otro mapa

1. Escribir `<mapa>.json` con las medidas base de su página (las de sus `<area>`). `arma.py` explica cada campo.
   El cauce de un río se traza río abajo, punto por punto; el agua se reconoce por su color dentro de ese corredor
   y de los estanques, así que los puentes y las orillas quedan fuera solos.
2. Armarlo y mirarlo: `python3 -I arma.py <mapa>` deja las dos imágenes en `img/vivo/`.
3. Agregarlo a `MAPAS` en el paso `mapas` (`../v267/cambios/mapas.py`), que marca su página con `data-vivo` y pide
   `mapa-vivo.js`.
4. Agregar su caso a la prueba de navegador (`../v267/pruebas/mapas.cjs`).

Lo que toca la orilla de abajo se queda en `cerca` o apenas más adelante: junto al borde el desplazamiento se apaga,
y un farol que llega hasta ahí con mucha profundidad se dobla al inclinar el mapa.

Un interior no necesita río ni horizonte: basta el suelo
y lo que esté de pie.

## Reglas de la casa

- **El movimiento es sutil.** El desplazamiento máximo es de un par de centésimas del ancho del mapa. Si un cambio
  hace que un letrero se deforme o que un toque caiga en el edificio de al lado, está mal.
- **Quien no puede o no quiere, ve la imagen de siempre:** con «menos movimiento» (del sistema o del sitio), con
  ahorro de datos, en aparatos de poca memoria o pocos núcleos y donde no hay WebGL2, `mapa-vivo.js` no hace nada.
  Si los primeros cuadros salen lentos, se apaga solo y no vuelve a intentarlo mientras dure la visita al sitio.
- **No gasta de más:** dibuja a 30 cuadros por segundo en calma, se detiene si el mapa sale de la pantalla o la
  pestaña queda oculta, y no crea objetos en cada cuadro.
- **No trae de vuelta el clima ni la noche.** Los lugares se ven siempre igual; solo se mueve lo que ya estaba
  dibujado.
- `mapa-vivo.js` de esta carpeta es la fuente. El del sitio es su copia: se cambia aquí y se vuelve a correr el
  paso `mapas`.

## Pruebas

```
python3 -W error -m unittest discover -s pruebas -t . -p "prueba_*.py"   # de unidad (desde esta carpeta)
node ../v267/pruebas/mapas.cjs [mapa…]                                  # los mapas en Chromium
```

La de navegador comprueba, en cada mapa, que el lienzo queda justo encima de la imagen y no estorba los toques, que
lo vivo se mueve con el ratón quieto y un letrero no, que lo lejano se desplaza al mover el ratón y que tocar un
edificio entra a su página; en el del Centro de Mitopía, además, el acercamiento y que con «menos movimiento» queda
la imagen.

## Lo que falta

- Los interiores: cada uno pide su receta.
- En iPhone, inclinar el celular no mueve el mapa: Safari pide un permiso con un toque y no se pide; ahí queda el
  vaivén lento.
- El ritmo en celulares reales no está medido: en la nube el navegador dibuja por software.
