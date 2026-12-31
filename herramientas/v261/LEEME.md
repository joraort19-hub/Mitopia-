# Aventuras por tierra: el Centro de Mitopía (v26.1)

Tercera parte de la tercera etapa del pedido de JROV del 26 de diciembre de 2026 («mejora la calidad, gráficos,
motor y jugabilidad en los juegos»): la propuesta 2 de las 20, que él aprobó con «aplica estos cambios». La
propuesta decía que se podía estrenar tierra por tierra, empezando por el Centro de Mitopía; esta versión trae el Centro de Mitopía.

Hasta ahora cada juego era una partida suelta, al azar y sin final. Una Aventura es un camino con principio y meta:
10 niveles sobre el mapa de la tierra, 9 con sus tres juegos y, al final, el duelo con su guardián. Cada nivel tiene
una pista fija, escrita a mano, y una meta clara («Llega a la meta sin chocar», «Encuentra las 6 parejas»). Lograr
la meta da 1 estrella; con más puntos se ganan la segunda y la tercera. Las estrellas abren el camino.

| Niveles | Se abren con | Juegos |
|---|---|---|
| 1 a 3 | desde el principio | Vuelo de hadas, Memorama de la plaza, Pelota de la aldea |
| 4 a 6 | 4 estrellas | los mismos tres, más difíciles |
| 7 a 9 | 10 estrellas | los mismos tres, más difíciles |
| 10 | 18 estrellas | el duelo con Monedita: una carrera por el aire |

Los niveles, sus pistas y sus metas están en `../juegos3d/src/datos/aventuras.json`, y cómo los juega el motor, en el
LEEME de `../juegos3d`, sección «Aventuras por tierra». Esta carpeta es la herramienta que llevó la versión al sitio.

**El paso `aventura` se mudó a `../v266`**, con sus recursos, sus senderos y sus pruebas: la v26.6 llevó la Aventura a las
nueve tierras. Aquí quedan los pasos que no dependen de eso, y por qué se decidió cada cosa.

## Cómo está ordenado

```
aplica.py         único punto de entrada: python3 -I aplica.py <paso> [--sitio <raíz>] [opciones]
cambios/          un módulo por paso; cada uno explica arriba qué cambia
recursos/         la noticia
datos/            version.json: la versión que se cierra y lo que entra a la copia sin conexión
pruebas/          de unidad: la noticia y la versión
```

`comun/` (cambios sobre texto, el sitio como carpeta, la carpeta de una versión), `pasos/cierre.py`,
`pasos/juegos3d.py`, `pasos/portadas.py` y `pasos/paginas.py` son los de `../paquetes/`: no se duplican.
`pasos/paginas.py` nació aquí, con lo que la Escalada y la Aventura hacen igual para sacar una página nueva de otra.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py juegos      # compila ../juegos3d y reemplaza juegos3d/ del sitio (antes: npm install ahí)
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión, copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una. **El servidor no cambia en esta versión.**

## Qué cambió y por qué

| Tema | Qué se hizo |
|---|---|
| Un camino con final | `aventura-isla.html`: el mapa del Centro de Mitopía con un sendero de 10 paradas. Cada parada dice si está abierta, cuántas estrellas tiene y cuál toca |
| Niveles con meta | El motor de los juegos aprende pistas fijas, tableros fijos y metas por nivel; la tarjeta final muestra las estrellas |
| El guardián | El nivel 10 es un duelo con mecánica propia: una carrera contra Monedita, con impulso por cada aro y freno por cada choque |
| Lo que se guarda | Las mejores estrellas de cada nivel, en la partida guardada (`clasico.aventuras`). Repetir un nivel nunca las baja |
| Premios | 1,000 Mitopuntos por cada estrella nueva y 10,000 por vencer al guardián la primera vez: 40,000 en total por tierra, una sola vez |
| Dónde se encuentra | Un botón arriba del mapa del Centro de Mitopía y un recuadro en el Salón de juegos, después de la Escalada |
| De visita | La página se abre sin cuenta y los niveles se juegan con el Mitpet de muestra; las estrellas se guardan en el dispositivo (desde la 33.0; antes, solo mientras la página siguiera abierta) |
| Ilustración | Ningún dibujo nuevo: el sendero va sobre el mapa del Centro de Mitopía, el guardián usa el retrato de Monedita y la ficha del duelo, su ilustración del Árbol del Dinero |

Quién decide qué, para que ninguna regla esté escrita dos veces:

- **El juego** dice cuántas estrellas dio una partida (`../juegos3d/src/aventura/reglas.js`). No sabe cuáles tenía
  el jugador.
- **La tabla de niveles** dice cuántas estrellas pide cada nivel para abrirse y cuánto vale cada premio.
- **El paso `aventura`** copia de esa tabla a la página lo que el portal necesita: cada parada del sendero lleva
  escrito su juego, su meta y lo que pide; el recuadro lleva los premios.
- **El portal** (`herramientas/portal/src/juegos/aventura.js`) guarda las mejores estrellas, abre los niveles y paga. Antes de
  anotar una partida vuelve a leer la partida guardada, así una estrella ganada en otra pestaña no se paga dos veces.

Decisiones que conviene conocer:

- **El guardián del Centro de Mitopía es Monedita**, del Árbol del Dinero, porque ya tiene retrato e ilustración de JROV. La
  propuesta dejaba los guardianes ilustrados a su elección («si JROV quiere, 9 guardianes ilustrados»).
- **El duelo es una carrera.** La propuesta ponía de ejemplo «una carrera contra él o repetir su melodía».
- **Las estrellas se ganan por puntos:** 1 por lograr la meta y las otras dos por llegar a ciertos puntos. La
  tarjeta final dice cuántos pide la estrella que sigue.
- **Un nivel no se corta al lograr la meta:** sigue hasta el final de su pista o de su reloj. La primera versión
  lo cortaba, y la prueba con el jugador automático dejó ver el problema: en la pelota juntaba más puntos quien más
  veces la dejaba caer, porque tardaba más en lograr la meta. Ahora todos juegan el mismo trecho y sacar más puntos
  es siempre jugar mejor. Los puntos de cada estrella se sacaron con cuentas (ver el LEEME de `../juegos3d`).
- **En la Aventura sí cuentan los talentos de especie.** No hay tabla que comparar, así que la ventaja de la
  criatura es parte del juego.
- **Los niveles no tocan el Salón de juegos:** no gastan las partidas con premio del día, no cambian los récords y
  no se registran en el servidor.
- **El sendero va en su propia página** y no encima del mapa del Centro de Mitopía, que tiene sus edificios para tocar y su
  movimiento. El mapa de la Aventura es la misma ilustración, un poco apagada para que el camino se lea.
- **Con una estrella por nivel no se llega al duelo:** hay que volver por más. Con dos por nivel se llega sin
  repetir. Lo vigila `../portal/prueba/aventura.test.mjs`.
- **Las estrellas no van al servidor:** viajan con la partida guardada, como los récords de este dispositivo.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"     # la noticia y la versión (desde esta carpeta)
```

La página, el sendero y lo que guarda el portal se prueban en `../v266`; los niveles, en `../juegos3d`.

## Lo que no entró

- **Estrellas en el servidor.** Viajan con la partida guardada. No hay tabla de quién lleva más ni se comparan entre
  jugadores.
- **Un sendero con profundidad.** El mapa de la Aventura es la ilustración quieta, no el mapa vivo de `isla.html`.
