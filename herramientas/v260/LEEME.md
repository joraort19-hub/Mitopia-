# La Escalada del Gran Árbol (v26.0)

Segunda parte de la tercera etapa del pedido de JROV del 26 de diciembre de 2026 («mejora la calidad, gráficos,
motor y jugabilidad en los juegos»): la propuesta 3 de las 20, que él aprobó con «aplica estos cambios».

Un modo de juego nuevo y un reto diario. Se sube el Gran Árbol piso por piso: cada piso es uno de los 27 juegos en
versión relámpago, de 10 a 16 segundos, con una meta que se dice antes de empezar («Junta 5 estrellas», «Baja la
colina sin chocar»). Cada 3 pisos se elige una de tres mejoras y todo corre un poco más rápido. La escalada termina
al tercer fallo. Todos reciben la misma escalada cada día, así que la tabla es justa y empieza de cero cada mañana.

| Mejora | Qué hace |
|---|---|
| Escudo | El próximo fallo no cuenta (se guardan 2 como mucho) |
| Tiempo extra | 4 segundos más en los próximos 3 pisos |
| Doble premio | Los próximos 3 pisos valen el doble |

Un piso logrado da 100 puntos más 10 por cada segundo que sobró (15 como mucho). Las reglas son una sola tabla,
`../juegos3d/src/escalada/reglas.js`, y lo que pide cada juego otra, `../juegos3d/src/datos/escalada.json`. Cómo
funciona por dentro está en el LEEME de `../juegos3d`, sección «La Escalada del Gran Árbol». Esta carpeta es la
herramienta que lleva la versión al sitio: como el sitio no tiene una fuente ordenada, cada cambio es un paso exacto
y repetible.

## Cómo está ordenado

```
aplica.py         único punto de entrada: python3 -I aplica.py <paso> [--sitio <raíz>] [opciones]
cambios/          un módulo por paso; cada uno explica arriba qué cambia
recursos/         pagina.html y salon.html (lo que se escribe en las páginas), escalada.portal.js y escalada.css
                  (lo que entra al portal) y la noticia
datos/            la versión que se cierra y lo que entra a la copia sin conexión
pruebas/          de unidad, del servidor y del camino en línea (ver abajo)
```

`comun/` (cambios sobre texto, el sitio como carpeta, imágenes, la carpeta de una versión), `pasos/cierre.py`,
`pasos/juegos3d.py` y `pasos/portadas.py` son los de `../paquetes/`: no se duplican.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py juegos      # compila ../juegos3d y reemplaza juegos3d/ del sitio (antes: npm install ahí)
python3 -I aplica.py escalada    # página del juego, portada, recuadro del Salón, $escalada en portal.js y registro en línea
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión, copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una. El paso `escalada` va después de los de la v25.9, porque se
engancha en lo que ellos dejaron.

**Al publicar, el servidor va primero**, y en orden: `../../supabase/v25.9-talentos.sql` y después
`../../supabase/v26.0-escalada.sql`. El sitio nuevo registra la escalada con `escalada_registrar` y pide la tabla
con `escalada_tabla`, que antes no existen. Al revés no hay problema: con las reglas nuevas, el sitio de antes sigue
funcionando igual. Antes de aplicarlo conviene comparar las dos funciones que redefine con las que hay en producción
(`registrar_record` y `adm_borrar_record`), por si alguna cambió fuera del repositorio.

## Qué cambió y por qué

| Tema | Qué se hizo |
|---|---|
| Un motivo para volver cada día | La Escalada: los 27 juegos en pisos de segundos, mejoras cada 3 pisos y una tabla que empieza de cero cada mañana |
| Dónde se encuentra | Recuadro destacado arriba del Salón de juegos y su propia página, `juego-escalada.html`, hecha con el molde de las demás |
| Tabla del día | En la página del juego: los 20 mejores de hoy, el lugar de quien mira y cuántos han subido. Se vuelve a pintar sola al terminar una escalada |
| Puntaje | El juego manda qué pasó en cada piso y qué mejoras se eligieron; el servidor repite la escalada con las mismas reglas y saca él los puntos |
| Ilustración | Ningún dibujo nuevo: la portada y el telón entre pisos son la ilustración del interior del árbol que ya estaba en el sitio, y la etiqueta usa el icono del árbol |
| Cierre de versión | `pasos/cierre.py` solo conocía las versiones 25.x en el pie de página; ahora lleva la cuenta hasta la 29.9 |

Decisiones que conviene conocer:

- **Se juega siempre sin talento.** La tabla del día compara a todos con las mismas reglas, así que la Escalada no
  usa los talentos de especie ni ofrece la casilla «Entrar sin talento».
- **Las tres mejoras son fijas** y siempre se ofrecen las mismas tres: la propuesta las nombraba «como escudo,
  tiempo extra o doble premio» y se dejaron esas.
- **Dentro de un piso no hay vidas.** El piso se gana o se pierde por su meta; lo que cuenta son los 3 fallos de la
  escalada.
- **La meta de cada juego la decidió quien programó**, buscando que se entienda en una frase y que el jugador
  automático de ese juego la logre con tiempo de sobra. Cambiarla es editar `escalada.json`.
- **El servidor guarda la mejor escalada del día de cada jugador** (tabla `escaladas`) y además su marca de siempre
  (`records`, sin talento), para los Salones de la fama. No acepta un puntaje suelto: `registrar_record` rechaza el
  juego `escalada`.
- **De visita se puede subir, pero no se guarda nada:** la página invita a crear la cuenta para entrar a la tabla.
- **Premio en Mitopuntos como cualquier juego:** hasta 3 partidas con premio al día, calculado con los puntos de la
  escalada. La cuenta de partidas con premio del día pasa de 81 a 84.
- **La Escalada está en la lista de juegos del sitio**, así que sale en los dos Salones de la fama y en el Centro de
  mando. No sale en las tablas de la semana ni en los retos entre jugadores, que siguen con los 27 juegos.
- **«Juega los 27 juegos» sigue pidiendo 27:** el Gran Tablero y la Escalada no cuentan para ese logro ni para el
  «récord en N de 27 juegos».
- **Los retratos guardados no se invalidan:** esta versión no toca los dibujos con los que se arman.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"     # de unidad (desde esta carpeta)
node --test pruebas/*.test.mjs                                     # el módulo del portal y que los textos digan las reglas
python3 pruebas/v260_servidor.py                                   # las reglas SQL en un Postgres local
python3 pruebas/v260_nube.py                                       # dos cuentas y una visita contra un Supabase de mentira
npm run prueba                (en ../juegos3d)                     # reglas de la escalada, retos y la escalada del día
node ../juegos3d/prueba/escalada.cjs                               # una escalada guiada de 9 pisos, en Chromium
node ../juegos3d/prueba/escalada.cjs --pisos                       # los 27 pisos de verdad, jugados por el bot de cada juego
```

`pruebas/escalada_portal.test.mjs` compara los textos de la página, del Salón y de la noticia con `reglas.js` y con
`escalada.json`: si una regla cambia y un texto se queda atrás, falla. `v260_servidor.py` hace lo mismo con el SQL:
manda al servidor escaladas al azar (`pruebas/escaladas_al_azar.mjs` las juega con las reglas del juego) y exige los
mismos puntos.

Las de navegador necesitan Playwright (`NODE_PATH` para las de Node) y se corren de una en una. Las dos de Python
que usan base de datos necesitan psycopg2 y un Postgres local; cómo levantarlo está en `../v256/LEEME.md`.

## Lo que no entró

- **El buscador del sitio no lista la Escalada.** Su catálogo de juegos ya venía atrasado (tampoco trae el Gran
  Tablero); ponerlo al día es un cambio aparte.
- **El Centro de mando en el navegador** no se probó, porque entrar pide la clave de la administración. Sus
  funciones del servidor sí.
- **Sin medir:** el rendimiento en celulares reales, si las metas quedan fáciles o difíciles para niños, y si el
  premio en Mitopuntos de una escalada larga está bien balanceado contra los demás juegos.

## Lo que sigue

Aventuras por tierra (empezando por el Centro de Mitopía), mecánicas propias para los juegos que hoy comparten molde, paisaje
sonoro por código y poner al día el Gran Tablero.
