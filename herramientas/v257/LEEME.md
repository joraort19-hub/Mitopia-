# El motor nuevo de los juegos (v25.7)

Primera de tres etapas del pedido de JROV del 26 de diciembre de 2026: «mejora la calidad, gráficos, motor y
jugabilidad en los juegos». Esta etapa cambia el motor por dentro y abre los juegos a quien llega de visita:

- **Rendimiento de consola** (propuesta 14): todo lo repetido se dibuja junto, las partículas se calculan en la
  tarjeta gráfica y la nitidez se ajusta sola.
- **Mitpets con vida** (propuesta 12): la ilustración de la criatura va sobre una malla flexible, como un títere.
- **Dirección de cine** (propuesta 15): una cámara aparte acompaña la acción y encuadra el final.
- **Jugar sin registrarse** (de la propuesta 16): el Salón de juegos y los juegos se pueden probar de visita.

El motor vive en `../juegos3d` (ahí está su LEEME, con sus reglas y sus pruebas). Esta carpeta es la herramienta que
lleva la versión al sitio: como el sitio no tiene una fuente ordenada, cada cambio es un paso exacto y repetible.

## Cómo está ordenado

```
aplica.py         único punto de entrada: python3 -I aplica.py <paso> [--sitio <raíz>] [opciones]
cambios/          un módulo por paso; cada uno explica arriba qué pasaba y qué cambia
recursos/         lo que se copia al sitio, escrito legible: el código de la visita y la noticia
datos/            la versión que se cierra y lo que entra a la copia sin conexión
pruebas/          prueba_*.py (de unidad) y portal.cjs (el sitio en Chromium, de visita y con cuenta)
```

`comun/` (cambios sobre texto, el sitio como carpeta, la carpeta de una versión) y `pasos/cierre.py` son los de
`../paquetes/`: no se duplican.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py juegos      # compila ../juegos3d y reemplaza juegos3d/ del sitio (antes: npm install ahí)
python3 -I aplica.py visita      # el Salón de juegos y los juegos se pueden probar sin cuenta
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión, copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una.

## Qué cambió y por qué

| Tema | Qué pasaba | Qué se hizo |
|---|---|---|
| Llamadas de dibujo | Cada árbol, ficha y obstáculo se dibujaba por separado: Trineo veloz hacía 329 llamadas por cuadro | Las piezas que comparten figura y material se dibujan en una sola llamada (`motor/lotes.js`). Trineo veloz hace 52 y ningún juego pasa de 81, con sombras y resplandor encendidos |
| Partículas | 260 imágenes sueltas que se movían una por una en cada cuadro | Un solo dibujo cuyo movimiento se calcula en la tarjeta gráfica (`motor/particulas.js`) |
| Celulares modestos | La nitidez era fija: en un aparato lento el juego se trababa | Niveles de calidad y nitidez que baja o sube sola para sostener el ritmo (`motor/rendimiento.js`); en el menú de pausa se puede elegir a mano |
| «Jugar otra vez» | Volvía a cargar la página entera | Arranca otra partida en el momento: la escena se vacía, sus recursos se liberan y la partida nueva nace limpia (`partida.js`, `motor/recursos.js`) |
| El Mitpet en el juego | Era su ilustración pegada en un plano rígido | La misma ilustración sobre una malla flexible: respira, se inclina, se encoge y se estira, parpadea, celebra y se entristece (`motor/titere.js`, con las medidas de cada especie en `datos/anclas.json`) |
| Cámara | Cada juego movía la única cámara que había | El juego mueve un «trípode» y otra cámara, la que se dibuja, lo sigue y agrega velocidad, sacudidas, cámara lenta y el encuadre del final (`motor/cine.js`) |
| Portada y final | Un letrero con el título al empezar y otro con los puntos al terminar | La portada se muestra sobre la escena viva, hay botón de pausa con ajustes y la partida termina con un acercamiento al Mitpet y una foto para guardar |
| Visitantes | `juegos.html` y cada `juego-*.html` mandaban a `entrar.html` | De visita se puede jugar con un Mitpet de muestra; la página y la tarjeta final invitan a crear la cuenta (`recursos/visita.portal.js`) |

Decisiones que conviene conocer:

- **De visita no se guarda nada.** Ni Mitopuntos, ni récords, ni partida, ni en el aparato ni en la nube. El portal
  le dice al juego que quien juega está de visita (`visita: true` en el mensaje «jugar») y el juego no anuncia premio.
- **El Gran Tablero sigue pidiendo cuenta.** Su premio es el Cofre del Gran Árbol, que se abre una vez al día por
  cuenta; de visita, su botón lleva a crear la cuenta y la página explica por qué.
- **El Mitpet de muestra** es una de las 37 especies, al azar, la misma mientras dure la visita. Se dibuja con la
  ilustración de su especie, sin pasar por el taller de retratos.
- **Con cuenta, nada cambia en las reglas:** tres partidas con premio al día por juego, y el servidor sigue
  cronometrando la partida y validando el récord.
- **Los retratos guardados no se invalidan:** esta versión no toca los dibujos con los que se arman.
- **Código que se fue:** las pruebas en Python de `../juegos3d/prueba` (usaban rutas de otra máquina y el motor
  anterior); las reemplazan `juegos.cjs`, `tablero.cjs` y `pruebas/portal.cjs`.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"     # de unidad, sin sitio ni navegador (desde esta carpeta)
node pruebas/portal.cjs                                            # el sitio en Chromium: de visita y con cuenta
node ../juegos3d/prueba/juegos.cjs                                 # los 27 juegos, dos partidas cada uno
node ../juegos3d/prueba/tablero.cjs                                # una partida completa del Gran Tablero
```

Las de navegador necesitan Playwright para Node (`NODE_PATH` apuntando a donde esté instalado) y se corren de una
en una: dos a la vez se estorban y dan fallos falsos.

## Lo que sigue

- **Etapa 2, el salto visual:** muestra de Teatro de papel en Trineo veloz con arte de JROV, efectos con firma por
  tierra y mapas con profundidad, empezando por el Centro de Mitopía.
- **Etapa 3, motivos para volver:** Talentos de especie, la Escalada del Gran Árbol, Aventuras por tierra,
  mecánicas propias para los juegos que hoy comparten molde y paisaje sonoro por código. Ahí también se pone al
  día el Gran Tablero, que conserva sus temporizadores propios.
