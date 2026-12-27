# El salto visual (v25.8)

Segunda de tres etapas del pedido de JROV del 26 de diciembre de 2026: «mejora la calidad, gráficos, motor y
jugabilidad en los juegos». La primera (v25.7) cambió el motor; esta cambia cómo se ve:

- **Teatro de papel** (propuesta 11): Trineo veloz estrena escenario hecho con ilustraciones de Aldea Aurora. Es la
  muestra para decidir si se lleva a las demás tierras.
- **Efectos con firma** (propuesta 13): cada una de las 9 tierras tiene un efecto propio en sus juegos.
- **Mapas con profundidad** (propuesta 6): el mapa del Centro de Mitopía se dibuja como un diorama vivo.

El código vive en otras carpetas, cada una con su LEEME: los juegos en `../juegos3d` (secciones «Teatro de papel» y
«Efectos con firma») y los mapas en `../mapa-vivo`. Esta carpeta es la herramienta que lleva la versión al sitio:
como el sitio no tiene una fuente ordenada, cada cambio es un paso exacto y repetible.

## Cómo está ordenado

```
aplica.py         único punto de entrada: python3 -I aplica.py <paso> [--sitio <raíz>] [opciones]
cambios/          un módulo por paso; cada uno explica arriba qué cambia
recursos/         la noticia de la portada
datos/            la versión que se cierra y lo que entra a la copia sin conexión
pruebas/          prueba_version.py (de unidad): la noticia y la versión
```

`comun/` (cambios sobre texto, el sitio como carpeta, la carpeta de una versión), `pasos/cierre.py` y
`pasos/juegos3d.py` son los de `../paquetes/`: no se duplican. El paso que compila los juegos era de la v25.7 y
pasó a `pasos/juegos3d.py` para que las dos versiones usen el mismo.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py juegos      # compila ../juegos3d y reemplaza juegos3d/ del sitio (antes: npm install ahí)
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión, copia sin conexión (siempre al final)
```

El paso `mapas`, que marcaba el mapa del Centro de Mitopía, se mudó a `../v267/` cuando llegaron los demás mapas.

Correr un paso dos veces deja lo mismo que correrlo una. Las piezas del teatro de papel (`img/teatro/trineo/`) no
las arma esta herramienta sino `../juegos3d/teatro/arma.py trineo`; el cierre solo las suma a la copia sin conexión.

## Qué cambió y por qué

| Tema | Qué pasaba | Qué se hizo |
|---|---|---|
| Escenario de Trineo veloz | Figuras de colores planos que no se parecían a las ilustraciones del sitio | Recortes de las ilustraciones de Aldea Aurora, parados como en un teatro de papel, con sombra, luz de faroles y una aurora que ondea (`juegos3d/src/motor/teatro.js`) |
| Las tierras se veían iguales | Los 27 juegos compartían cielo, suelo y materiales; solo cambiaban los colores | Un efecto propio por tierra, en `juegos3d/src/firmas/`: luz que baila bajo el mar, lava que fluye, arena con viento, espíritus luminosos, estrellas fugaces, pasto que se mece, gelatina que se bambolea, banderines y nieve que guarda la huella |
| El mapa del Centro de Mitopía | Una imagen quieta con adornos encima | La misma ilustración dibujada con profundidad: los planos se desplazan al mover el ratón o inclinar el celular, el río corre, la copa se mece, los globos flotan y pasan pájaros (`mapa-vivo/`) |

Decisiones que conviene conocer:

- **Los recortes de Trineo veloz son provisionales.** Salen de ilustraciones que JROV ya hizo para otra cosa. Las
  piezas definitivas las dibuja él con la ficha que se le entregó; al llegar, se cambian en la receta y el juego no
  se toca (`../juegos3d/LEEME.md`, «Teatro de papel»).
- **Nada es dibujo nuevo.** Los efectos se calculan en la tarjeta gráfica y el mapa usa la ilustración que ya estaba.
- **El mapa nunca deja de funcionar.** La imagen de siempre se queda debajo y sigue recibiendo los toques. Con «menos
  movimiento», en aparatos modestos o sin WebGL2, se ve como antes.
- **El acercamiento al tocar un edificio** ya existía en el portal (`zoom238`) y se conserva; el lienzo lo acompaña.
- **Los retratos guardados no se invalidan:** esta versión no toca los dibujos con los que se arman.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"     # de unidad (desde esta carpeta)
node ../v267/pruebas/mapas.cjs isla                                # el mapa del Centro de Mitopía en Chromium
node ../juegos3d/prueba/juegos.cjs                                 # los 27 juegos, dos partidas cada uno
node ../juegos3d/prueba/tablero.cjs                                # una partida completa del Gran Tablero
node ../v257/pruebas/portal.cjs                                    # el sitio de visita y con cuenta
```

Las de `../mapa-vivo/pruebas` y `../juegos3d/teatro/pruebas` prueban las herramientas que arman las imágenes. Las de
navegador necesitan Playwright para Node (`NODE_PATH` apuntando a donde esté instalado) y se corren de una en una.

## Lo que no entró

- **De los efectos con firma:** el contorno de tinta y los reflejos con mapa de entorno, que la propuesta pedía
  para todos los juegos. La curva de color sigue siendo la neutra del motor, que respeta los colores de las
  ilustraciones; no se le agregó una gradación «de cine».
- **De los mapas con profundidad:** los interiores (los otros 9 mapas llegaron en la v26.7). En iPhone, inclinar el celular no mueve el
  mapa (Safari pide un permiso que no se solicita); queda el vaivén lento.
- **Del teatro de papel:** las demás tierras, que esperan a que JROV vea la muestra.
- **Sin medir:** el ritmo en celulares reales. En la nube el navegador dibuja por software.

## Lo que sigue

- **Etapa 3, motivos para volver:** Talentos de especie, la Escalada del Gran Árbol, Aventuras por tierra,
  mecánicas propias para los juegos que hoy comparten molde y paisaje sonoro por código. Ahí también se pone al
  día el Gran Tablero.
