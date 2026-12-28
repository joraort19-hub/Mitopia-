# Juegos 3D de Mitopía

Fuente de los 27 juegos del Salón y del Gran Tablero: three.js (`three/webgpu`), con WebGPU donde lo hay y WebGL2
donde no. Lo que el sitio publica en su carpeta `juegos3d/` sale de aquí, compilado con esbuild.

## Cómo está ordenado

```
src/main.js        arranque de la página y ciclo de las partidas (portada viva, jugar, pausa, final, otra vez)
src/nucleo.js      el motor: escena, luces, las dos cámaras, el bucle y la limpieza entre partidas
src/partida.js     la partida `J` que recibe cada juego: marcador, racha, vidas y temporizadores con el reloj del juego
src/talentos.js    talentos de especie: con qué talento entra una criatura a un juego y cuánto cuenta (ver abajo)
src/medidor.js     el medidor del día visto desde un juego: cuánto del premio anuncia la tarjeta final; no depende del motor
src/sorteo.js      el azar de una partida: al azar de verdad o, en un nivel de Aventura, siempre el mismo
src/reto.js        retos: una meta concreta para una partida de segundos («junta 5 estrellas»); no depende del motor
src/escalada/      la Escalada del Gran Árbol (ver abajo)
  reglas.js          puntos, fallos, mejoras y la escalada de cada día; no depende del motor
  escalada.js        el director: arma cada piso, le pasa el reloj y decide qué sigue
  letreros.js        el telón entre pisos, el anuncio de la meta, el resultado y las tarjetas de mejora
src/aventura/      Aventuras por tierra (ver abajo)
  reglas.js          cuántas estrellas da una partida y si la tabla de una tierra se puede recorrer; no depende del motor
  nivel.js           un nivel de la tabla, listo para jugarse: su reto, sus segundos y su pista
  duelo.js           lo que comparten los duelos: el guardián, como criatura con vida, y el marcador de quién va ganando
  duelo-carrera.js   duelo de carrera: los dos corren la misma pista
  duelo-melodia.js   duelo de melodía: los dos tocan la misma canción
  duelo-punteria.js  duelo de puntería: los dos buscan los mismos blancos
  duelo-<tierra>.js  el duelo de cada tierra, sobre el terreno de uno de sus juegos (el de Isla Draco es una subida)
src/kit.js         piezas compartidas: materiales, texturas pintadas, decorados, figuras fundidas
src/motor/         un módulo por oficio
  lotes.js           todo lo repetido se dibuja junto (InstancedMesh), sin que los juegos cambien su código
  particulas.js      chispas y confeti calculados en la tarjeta gráfica
  rendimiento.js     niveles de calidad y nitidez que se ajusta sola para sostener el ritmo
  render.js          cielo, sombras y resplandor
  cine.js            la cámara que se dibuja: velocidad, sacudidas, cámara lenta, acercamientos y el encuadre final
  pantalla.js        que un juego compuesto para 4:3 se vea entero en pantallas angostas, y la pantalla completa
  titere.js          el Mitpet con vida: su ilustración sobre una malla flexible, con parpadeo
  teatro.js          teatro de papel: escenarios hechos con recortes de ilustración (ver abajo)
  sombras.js         la mancha suave que hace de sombra de contacto bajo el Mitpet y los recortes
  hud.js             marcador, portada, menú de pausa y tarjeta final
  foto.js            la foto del final de la partida
  sonido.js          efectos por código y el tema de la tierra (la partitura es la del paisaje sonoro del sitio)
  entrada.js         teclado, ratón y toque en un solo idioma
  ajustes.js         preferencias que se guardan en el aparato (calidad, ahorro de batería, vibración)
  recursos.js        qué se comparte entre partidas y qué se libera al terminar cada una
src/firmas/        efectos con firma: un archivo por tierra y dos compartidos, ruido.js y cielo.js (ver abajo)
src/plantillas/    cinco moldes (corredor, atrapar, blancos, memoria, ritmo) que usan 17 de los juegos; cada juego les suma su regla propia
  recorrido.js       pistas fijas, escritas a mano fila por fila, para el molde corredor; no depende del motor
src/juegos/        un archivo por juego
src/tablero/       el Gran Tablero (ver abajo)
  reglas.js          el dado, lo que se gana y se pierde, la ruleta y el cofre; no depende del motor
  trazado.js         las 60 casillas, su tierra y los atajos; no depende del motor
  piezas.js          el tablero, los puentes, el dado, el cofre y los pedestales
  interfaz.js        lo que va sobre el juego: quién va, el botón del dado, las tarjetas, la ruleta y el cofre
  tablero.js         la partida: turnos, movimientos, cámara y final
src/datos/         anclas.json: cabeza, cuello, pies y ojos de cada especie, para el títere
                   talentos.json: los 6 talentos, el de cada especie y el que le conviene a cada juego
                   escalada.json: el piso que arma cada juego en la Escalada (su meta y sus segundos)
                   aventuras.json: los 10 niveles de cada tierra con Aventura, su guardián y los premios
datos/anclas.py    vuelve a medir esas anclas sobre las ilustraciones (img/especies)
teatro/            arma las piezas del teatro de papel de cada juego y las deja en img/teatro/<juego>/
web/               juego.html y juego.css, las plantillas de la página
prueba/            pruebas con Chromium (ver abajo)
eslint.config.mjs  qué revisa `npm run revisa` en el código
portal/            guiones antiguos que generaron las páginas juego-*.html (ya no se corren)
```

## Reglas del motor

- **Dos cámaras.** El juego mueve `m.camara` como si fuera un trípode; `Cine` la sigue con `m.vista`, que es la
  que se dibuja, y le suma sacudidas, acercamientos y el encuadre del final. Para proyectar a pantalla o lanzar un
  rayo se usan `m.aPantalla(punto)` y `m.rayo(nx, ny)`.
- **Se compone por lo que se ve.** Lo que debe quedar en un lugar de la pantalla se pone con
  `m.sueloEn(nx, ny, destino)`: el punto del suelo que se ve ahí, con `nx` y `ny` de −1 a 1 sobre la pantalla
  de diseño (4:3). Así se para la mascota en los moldes (`mascotaEn: [nx, ny]`) y así espera el balón. La
  pregunta contraria, «¿dónde de la pantalla se ve este punto?», es `m.enDiseno(punto, destino)`. Con
  coordenadas del mundo puestas a ojo, la mascota acababa cortada en cuanto cambiaba la cámara o la pantalla.
- **Lo que se toca, nace a la vista.** En el molde de blancos, un lugar al azar (`lugares` como función) solo
  se usa si el blanco se ve en la pantalla de diseño; si el blanco se mueve, el juego dice cuánto se aleja de
  su lugar (`vuelo: [x, y]`) y también eso cuenta.
- **La mascota mira a la pantalla.** El títere gira sobre su eje para dar la cara a la cámara y, cuando la
  cámara lo mira desde arriba (Calaveritas), se inclina hacia ella: de pie y de canto se vería aplastado.
- **Lo que adorna no tapa lo que se lee.** Ni con su sombra: los árboles de los memoramas se plantan con
  `arboleda()` (molde de memoria), que busca para cada uno un lugar donde su sombra no caiga sobre las cartas
  (`motor/sombra.js` hace la cuenta con el sol del ambiente y las medidas de `COPA_DE_ARBOL`). En el marcador,
  los avisos del centro nacen debajo de las fichas, lleven uno o dos renglones, y al subir no las pisan.
- **Lo repetido va por lote.** Una malla hecha con `malla()` que use una figura de `G` y un material guardado
  (`toon`, `brillante`) se dibuja junto con sus iguales en una sola llamada. Un material que se anima se pide con
  `unico: true`; si el objeto tiene muchas piezas, se funden con `fundidas()`.
- **El reloj es de la partida.** Nada de `setTimeout` ni `requestAnimationFrame` en un juego: `J.luego`, `J.espera`
  y `J.anima` corren con el reloj del juego, se detienen en pausa y mueren con la partida.
- **Nada nuevo en cada cuadro.** Los vectores de trabajo se declaran una vez, fuera de `update`.
- **Lo que una partida crea, se libera.** Al terminar, `liberaEscena` libera geometrías, materiales y texturas que
  no estén marcados con `comparte`. Para quitar algo a media partida: `retira(objeto)`.
- **Presupuesto:** un cuadro no pasa de 100 llamadas de dibujo, con sombras y resplandor. La prueba lo vigila.

## Teatro de papel

Un juego con teatro de papel arma su escenario con ilustraciones en vez de figuras 3D: cada pieza es una imagen
con transparencia parada en el mundo como un recorte de cartón, con orilla de papel y sombra de contacto. El
primero es Trineo veloz (`src/juegos/trineo.js`).

- **En el juego:** `const teatro = await abreTeatro('trineo', PIEZAS, luz)` carga las piezas (viven toda la
  sesión). `teatro.recorte(nombre, alto)` da un recorte parado en el suelo; `teatro.telon(nombre, {...})`, una tira
  curva de fondo que repite su imagen en espejo; `teatro.mosaico(nombre)`, una textura para el suelo;
  `teatro.halo(...)` y `teatro.luzEnElSuelo(...)`, la luz de un premio o un farol. Todas las copias de una pieza se
  dibujan en una sola llamada.
- **Las piezas** viven en el sitio, en `img/teatro/<juego>/<pieza>.webp`, y las arma `teatro/arma.py` a partir de
  la receta `teatro/<juego>.json`:

  ```
  python3 -I teatro/arma.py trineo        # vuelve a armar las piezas de Trineo veloz
  ```

  Una pieza sale de un dibujo ya recortado de JROV (`"archivo"`), de un trozo de una ilustración suya que ya está en
  el sitio (`"de"` + `"caja"`, provisional; necesita `pip install opencv-python-headless`) o de una figura sencilla
  hecha por código (`"dibujo"`, provisional). Las provisionales llevan en la receta de dónde salieron.
- **Cuando llega el dibujo de una pieza:** se guarda el PNG en el repositorio, en la receta se cambia el origen de
  la pieza por `"archivo": "<ruta>"` y se quita `"provisional"`, y se corre `arma.py`. El código del juego no cambia:
  solo conoce el nombre de la pieza. Después toca cerrar la versión, porque la copia sin conexión lista cada pieza.
- **Pruebas de la herramienta** (desde `teatro/`): `python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"`.

## Efectos con firma

Cada tierra tiene un efecto que la distingue, escrito una sola vez con nodos (TSL), que sirven igual en WebGPU y en
WebGL2. Viven en `src/firmas/`, un archivo por tierra, y un juego los pide con una o dos líneas.

| Archivo | Tierra | Qué da |
|---|---|---|
| `aurora.js` | Aldea Aurora | `cieloConAuroraViva`, `nevada`, `nieveQueBrilla`, `hieloPulido`, `huella` (los surcos del trineo y la raya de los patines) |
| `coralina.js` | Ciudad Coralina | `bajoElMar` (fondo con luz que baila, rayos de sol y corriente), `cieloBajoElAgua`, `laguna` |
| `caldera.js` | Caldera de Engranes | `campoDeLava`, `lavaDeCharco`, `laderaConLava`, `aireCaliente`, `brasas` |
| `oasis.js` | Oasis Espejismo | `arenaConViento`, `aguaDelOasis`, `espejismo`, `polvoAlViento` |
| `cempasuchil.js` | Pueblo Cempasúchil | `espectral` (espíritus con borde luminoso), `tapeteDePetalos`, `petalosAlViento` |
| `draco.js` | Isla Draco | `cieloDeDraco`, `brumaEncantada` |
| `granarbol.js` | Centro de Mitopía | `pradera` (pasto que se mece), `follaje` (copas que se ladean), `hojasQueCaen` |
| `dulce.js` | Villa Dulce | `gelatinas` (se bambolean juntas), `caramelo`, `sueloDeAzucar` |
| `heroes.js` | Ciudad de los Héroes | `cieloDeHeroes` (sol de rayos que giran), `banderines` |
| `cielo.js` | las tierras de noche | `cieloEstrellado`: estrellas que titilan, bruma de color y estrellas fugaces |
| `ruido.js` | todas | la textura de ruido compartida (`ruido`, `hilos`) y los `destellos` |

Cómo se enchufan:

- **Un cielo:** `ambiente(m, { cielo: CIELO, cieloVivo: cieloEstrellado(CIELO) })`. El efecto se calcula en la bóveda
  de siempre: no agrega figuras.
- **Un suelo:** `suelo(m, color, { material })` o, en los moldes, la opción `materialDelSuelo`. Los suelos que corren
  bajo el jugador devuelven `{ material, avanza }` y el juego llama `avanza(velocidad * dt)` en cada cuadro.
- **Algo que flota o cae** (brasas, pétalos, hojas, nieve, polvo): la función devuelve otra que se llama en cada
  cuadro con `dt`. Usa las partículas del motor, así que no agrega llamadas de dibujo.
- **La imagen que tiembla** (aire caliente, corriente del mar, espejismo): `J.m.ponDeformacion(deforma)` tuerce la
  imagen final. Viaja en el pase del resplandor: en la calidad más baja no se ve y el juego sigue igual. Se quita
  sola al terminar la partida.
- **Los moldes** aceptan un `update(J, dt, t)` propio para avanzar estos efectos.

Reglas de la casa:

- Las medidas de cada efecto (colores, tamaños, ritmos) van en una constante con nombre al inicio de su archivo.
- El ruido sale de una textura pequeña que se pinta una vez (`ruido.js`), no de cuentas largas en el sombreador:
  cuesta menos en un celular.
- Un material que varios objetos comparten se guarda con `comparte` y así sigue entrando a los lotes; uno que
  cambia por objeto (un espíritu que se desvanece) es propio y se libera con la partida.
- Un efecto nuevo se prueba en las dos vías: `node prueba/juegos.cjs <juego>` y otra vez con `--webgpu`.

Pendiente de la propuesta original: el contorno de tinta y los reflejos con mapa de entorno. La curva de color
sigue siendo la neutra del motor (`NeutralToneMapping`), que respeta los colores de las ilustraciones; no se le
agregó una gradación «de cine».

## Talentos de especie

Cada especie tiene uno de seis talentos (Alas, Aletas, Zancada, Fuerza, Suerte, Memoria) y a cada juego le conviene
uno. El talento cuenta solo cuando los dos coinciden, y crece con el vínculo entre la criatura y su jugador:

| Vínculo | Grado | Qué pasa |
|---|---|---|
| nivel 1 | 0, dormido | se juega como siempre |
| niveles 2 y 3 | 1, activo | el talento hace su efecto |
| niveles 4 y 5 | 2, mejorado | el efecto crece |
| nivel 6 | 2, mejorado | además la criatura deja una estela de su color |

Todo el reparto está en `src/datos/talentos.json`, que es la única tabla: la leen los juegos al compilarse y el
portal por medio de `../v259/aplica.py talentos`. Para cambiar el talento de una especie o de un juego, o los
textos que explican qué hace, se edita ahí y se vuelven a correr los pasos de la versión.

Cómo lo usa un juego: la partida trae `J.talento` (lo arma `src/talentos.js`). Cada efecto es una tabla con tres
valores, uno por grado, y el juego pide el que toca:

```js
const SALTOS_EN_EL_AIRE = [0, 1, 1];                       // sin talento, activo, mejorado
const saltosEnElAire = SALTOS_EN_EL_AIRE[J.talento.de('alas')];
```

`J.talento.de('alas')` da el grado si la criatura entró con Alas activo y 0 en cualquier otro caso, así que el
valor de «sin talento» es siempre el juego de antes. La Fuerza de los juegos con vidas y los segundos extra de
Memoria viven en `partida.js` (`J.rompe`, la duración), porque valen igual para todos. El marcador muestra el
talento activo (`hud.talento`) y la portada dice en un renglón lo que hace (`J.talento.loQueHace()`): el texto
`efecto` del juego y, ya mejorado, `efecto` más `mejora`. Donde la mejora cambia un número del efecto («4 segundos»
pasa a «7 segundos»), pegar las dos frases se contradice: ese juego trae además `mejorado`, la frase completa.

Quien pide «Entrar sin talento» en el portal juega con el talento dormido (`sinTalento` en el mensaje «jugar»).
Al terminar, el juego dice en `fin` qué talento contó (`talento`, o `''`): con eso el portal y el servidor guardan
la marca en su categoría, para que las tablas con talento y sin talento no se mezclen.

Los iconos (`img/talentos/*.svg`) son provisionales, hechos por código; los definitivos los dibuja JROV.

## La Escalada del Gran Árbol

Un modo hecho con los 27 juegos: se sube piso por piso, cada piso es un juego en versión relámpago con una meta,
cada 3 pisos se elige una mejora y todo corre un poco más rápido, y al tercer fallo termina. Todos reciben la misma
escalada cada día. Se abre como un juego más (`juego.html?j=escalada`), pero no es un módulo de `src/juegos/`: es un
director que va montando y desmontando juegos.

**Retos (`src/reto.js`).** Una partida normal se juega por puntos hasta que se acaba el tiempo. Una partida con reto
termina en cuanto su meta se logra o se vuelve imposible, y no tiene vidas. Hay cinco tipos:

| Tipo | La meta | Cómo se entera |
|---|---|---|
| `aciertos` | lograr tantos aciertos | `J.acierto()` |
| `racha` | tantos aciertos seguidos | `J.acierto()` y `J.fallo()` |
| `puntos` | sumar tantos puntos | `J.sumar()` |
| `pasos` | avanzar tanto en lo propio del juego | `J.paso(cuantos)`: cada juego dice qué es un paso (una gelatina apilada, una columna saltada, un metro subido) |
| `sinChocar` | aguantar hasta el final sin un golpe | `J.golpe()` y el reloj |

Los juegos no saben si hay reto: llaman a lo mismo de siempre y la partida (`partida.js`) lleva la cuenta. `J.paso`
existe para que la meta cuente exactamente lo que dice su texto; en una partida normal no hace nada. Al terminar,
el resultado trae `reto: { logrado, sobra }` (los segundos que quedaban).

**Qué pide cada juego (`src/datos/escalada.json`).** Por juego: `di` (la meta, como se le dice al jugador), `tipo`,
`cuanto` y `segundos`. Un juego que no esté ahí no sale en la Escalada. Para afinar una meta se edita esa tabla y se
corre `node prueba/escalada.cjs --pisos <juego>`, que la juega con el bot de ese juego y dice cuánto tiempo sobra.

**Versión relámpago.** Una partida de piso llega con `J.breve` en verdadero: el juego entra en acción sin
calentamiento (los moldes ponen el primer obstáculo o el primer blanco de inmediato y acortan su ronda). El ritmo
que sube por tramo no lo ve el juego: es `Motor.ritmo`, que multiplica el tiempo de juego en el bucle del motor, con
el paso acotado como siempre para que nada atraviese nada.

**Reglas (`src/escalada/reglas.js`).** Sin motor, para que las carguen igual el juego y las pruebas de Node: la tabla
`REGLAS`, las tres `MEJORAS`, `anotaPiso`, `tocaMejora`, `eligeMejora` y `repiteEscalada`, que rehace una escalada a
partir de su registro. `escaladaDelDia(dia, juegos)` da el juego de cada piso: una baraja que solo depende de la
fecha de Mitopía (hora del centro de México, la misma con la que el servidor cambia de día), en la que pasan todos
los juegos antes de que alguno se repita.

**El director (`src/escalada/escalada.js`).** Por cada piso: carga el juego, crea su partida con el reto y los
segundos que tocan, baja el telón, anuncia la meta, deja jugar, anota el resultado y libera la escena. Sus estados
(`preparando`, `intro`, `jugando`, `pausa`, `entrepisos`, `mejora`, `fin`) quedan a la vista de las pruebas en
`__mj.estado`. Se juega siempre sin talento. Al final avisa `fin` al portal con los puntos, los Mitopuntos y
`escalada: { dia, pisos, registro }`.

**El servidor decide el puntaje.** `registro` trae, por piso, si se logró y cuántos segundos sobraron, y la lista de
mejoras elegidas. `supabase/v26.0-escalada.sql` repite la escalada con las mismas cuentas de `reglas.js` y guarda
los puntos que le salen a él. **Si cambia un número en `REGLAS`, cambia también en el SQL**: lo vigila
`../v260/pruebas/v260_servidor.py`, que compara los dos con escaladas al azar.

Para verla suelta: `juegos3d/juego.html?j=escalada&demo`, y a gusto `rapido` (letreros de un instante),
`dur=<segundos>` (lo que dura cada piso), `dia=AAAA-MM-DD` u `orden=<juego,juego…>`. Dentro del portal esas opciones
no se leen: ahí la escalada es siempre la del día.

## Aventuras por tierra

Cada una de las nueve tierras tiene un camino de 10 niveles: 9 con sus tres juegos (tres de cada uno, alternados) y al
final el duelo con su guardián. Una partida normal es al azar y sin final; un nivel es siempre igual para todos y tiene
una meta («Llega a la meta sin chocar», «Encuentra las 6 parejas»). Los de carrera y los memoramas traen su pista o su
tablero escritos; en los demás, lo que sale al azar lo decide un sorteo con la semilla del nivel (ver «El sorteo»).

**La tabla (`src/datos/aventuras.json`).** Por nivel: `juego`, `titulo`, `di` (la meta, como se le dice al jugador),
`pide` (estrellas de la tierra que hay que juntar para que se abra), `reto` (uno de los de `src/reto.js`),
`estrellas` (los puntos que piden la segunda y la tercera), `segundos` si el juego no trae pista con largo propio, y
`pista`, lo fijo del nivel, que cada juego lee a su manera:

| Juego | Qué lee de `pista` |
|---|---|
| todos | `cuenta`: qué cuenta como paso para la meta: `premio`, `aro` o la regla propia del juego (`rampa`, `tercia`, `frasco`…, el nombre con que llama a `J.anotaRegla`) |
| todos | `ajustes`: otros valores para la tabla de reglas del juego (`{ "cada": 1.1 }`); un nombre que esa tabla no tenga es un error |
| los del molde corredor | `recorrido` (ver abajo) |
| los del molde memoria | `tablero`: columnas, filas, cámara y `reparto`, la carta de cada casilla; `especies`, las criaturas de las cartas |
| Pelota de la aldea | `estrellas`: dónde sale cada una, en orden; `segundaPelota`: a qué segundo entra |
| los duelos | `rival`: qué tan bueno es el guardián; cada clase de duelo dice en qué lo mide (ver «Los duelos») |

Un juego recibe su nivel en `J.nivel` (nulo en una partida normal) y no sabe nada de estrellas ni de tramos.

**El sorteo (`src/sorteo.js`).** Lo que decide el juego (qué sale, dónde, cada cuánto) se pide a `J.sorteo`, no a
`Math.random`. En una partida normal es azar de verdad. En un nivel sale de su semilla (`isla-3`), así que quien lo
repite se encuentra lo mismo y puede aprendérselo, y las estrellas se afinan con partidas que se pueden comparar. Lo
que solo adorna (chispas, nubes, árboles) sigue con `azar` y `elige`: si gastara números del sorteo, un cambio de
adorno cambiaría los niveles.

**Las reglas de un juego que un nivel puede ajustar** van en una tabla arriba del archivo (`LAGUNA`, `VAIVEN`…) y se
leen con `J.ajusta(TABLA)`.

**Pistas fijas (`src/plantillas/recorrido.js`).** Un recorrido es `{ rapidez, cada, filas }`: metros por segundo,
metros entre filas y una cadena por fila. Cada carácter es un carril: `.` nada, `1` a `9` el obstáculo de ese número,
`*` una hilera de premios, `o` un aro y `x` la pieza especial del juego (una rampa, un imán). En los juegos que vuelan, una fila son tres grupos, de abajo hacia arriba
(`'... .o. 2..'`). La pista termina en un arco de meta, una fila después de la última. `mejorCamino` busca el mejor
recorrido posible sin tocar obstáculos; las pruebas lo usan para exigir que toda pista se pueda pasar y que su meta
se alcance con margen.

**Estrellas (`src/aventura/reglas.js`).** Lograr la meta da 1 estrella; llegar a los puntos de `estrellas` da la
segunda y la tercera. `revisaLaTierra` avisa si una tabla no se puede recorrer: un nivel que pide más estrellas de
las que hay antes, o menos que el anterior. La tarjeta final dice cuántos puntos pide la estrella que sigue.

**Un nivel no se corta al lograr la meta.** En la Escalada un piso termina en cuanto se logra su meta; un nivel de
Aventura la celebra («¡Meta lograda!») y sigue hasta el final de su pista o de su reloj (`revisaElReto`, en
`src/partida.js`). Así todos tienen el mismo trecho para juntar puntos y sacar más es siempre jugar mejor. Si se
cortara, en la pelota juntaría más puntos quien más veces la deja caer, porque tarda más en lograr la meta. Perder
la meta (chocar en un nivel de «sin chocar», o que el guardián llegue antes) sí termina el nivel ahí mismo.

**Cómo se afinan las estrellas.** Con cuentas, no a ojo: la segunda estrella pide jugar bien y la tercera, casi
perfecto. En las pistas de carrera, lo más que se puede sacar es el largo de la pista por los puntos de cada metro
más lo que junta `mejorCamino`; una prueba exige que la tercera estrella no pida más que eso. En el memorama, la
tercera se gana sin equivocarse y usando hasta medio reloj. En la pelota, la tercera pide no dejarla caer o tocar
varias estrellas. El jugador automático confirma que cada meta se logra, pero no juega como un niño: la dificultad
real hay que verla con jugadores.

**Los duelos (`src/aventura/duelo-*.js`).** Tienen mecánica propia y no salen en el Salón de juegos. Cada uno pasa en el
terreno de un juego de su tierra, que lo presta con una función exportada (`paisaje`, `escenario`, `torre`):

| Clase | Tierras | Cómo se gana | Qué es `rival` |
|---|---|---|---|
| carrera | Centro de Mitopía (vuelo), Aldea Aurora (trineo), Caldera (vagoneta), Coralina (nado), Oasis (dunas) | cruzar la meta antes; algo de la pista impulsa (aro, rampa, imán, espejismo) y chocar frena | por cuánto multiplica la rapidez de la pista |
| melodía | Villa Dulce (Ritmo de caramelo), Ciudad de los Héroes (Ritmo de tambores) | tocar más notas de la misma canción | qué parte de las notas le salen, de 0 a 1 |
| puntería | Pueblo Cempasúchil (Calaveritas) | juntar primero los que pide la meta; el guardián toma el que más tiempo lleva a la vista | cada cuántos segundos toma uno |
| subida | Isla Draco (Torre del castillo) | llegar primero a los metros que pide la meta | metros por segundo |

Los puntos por ventaja (llegar antes, tocar más notas) son los que dan la segunda y la tercera estrella. El guardián es
un dibujo de JROV que ya estaba en el sitio (`guardian.retrato`): un Mitpet, con la misma vida que el de quien juega,
o el retrato de Monedita, en un medallón que vuela.

**Lo que no decide el juego.** El juego dice cuántas estrellas dio la partida y nada más: no sabe cuáles tenía el
jugador. Guardar las mejores, abrir los niveles y dar los Mitopuntos por cada estrella nueva es del portal
(`herramientas/portal/src/juegos/aventura.js`), que es quien tiene la partida guardada.

Para ver un nivel suelto: `juegos3d/juego.html?j=<juego>&demo&nivel=<tierra>-<número>`, por ejemplo
`?j=vuelohada&demo&nivel=isla-1`. Para afinar las estrellas de un nivel se corre
`node prueba/aventura.cjs isla --niveles <número>`, que lo juega con el bot de su juego e imprime los puntos de
cada intento.

**Para cambiar un nivel o sumar otra tierra:** los niveles en `aventuras.json` (las pruebas de `prueba/aventura.test.mjs`
revisan la tabla entera), un módulo para su duelo en `src/aventura/` dado de alta en `main.js`, y su sendero en
`../v266/datos/senderos.json`.

## El Gran Tablero

Cuatro jugadores (el Mitpet de quien juega y tres rivales) recorren 60 casillas por las nueve tierras; el primero
que llega abre el Cofre del Gran Árbol. Es el juego 28: no lleva reloj, puntos ni talento, y pide cuenta.

- **El premio lo decide el portal, no el juego.** Al llegar a la meta, el juego le manda
  `{ tipo: 'premioTablero', lugar }` y el portal contesta `{ tipo: 'premioTablero', premio, hoy, fuente }`. Los
  mensajes solo salen y entran por el mismo origen; si el portal no contesta en 8 segundos, el cofre lo dice y no
  da premio. En `fin` va `tablero: { premio, bolsa, lugar, objetos, comidas, fuente }`.
- **Corre con el reloj de la partida**, como los demás: tiene pausa y «Jugar otra vez» no recarga la página.
- **Cada jugador tiene un color** (`COLOR_DE_JUGADOR`), el mismo en su pedestal y en el aro de su retrato en la
  tira de abajo: con él se sabe quién es quién aunque dos criaturas se parezcan.
- **Nadie tapa a nadie.** Quienes comparten casilla (los cuatro, en la salida) se paran como en una foto de grupo, con el
  jugador al frente (`EN_GRUPO`, en `trazado.js`).
- **La cámara sigue a quien tira** y mira un poco adelante, porque las tarjetas salen en la parte de arriba. De
  pie tiene su propio encuadre (`CAMARA.dePie`): el del marco 4:3 dejaría el tablero muy chico.
- **Lo que manda es la casilla.** Lo que pasa en cada una está en la tabla `AL_CAER` de `tablero.js`; cuánto se gana
  o se pierde, en `reglas.js`; dónde está cada una y a dónde lleva, en `trazado.js`.

Para probarlo suelto: `?j=tablero&demo` y, además, `auto` (el dado se tira solo), `rapido` (animaciones cortas) y
`casilla=<0 a 58>` (empieza en esa casilla: sirve para ver el final sin jugar toda la partida). Dentro del portal
`casilla` no cuenta.

## La regla propia de cada juego de molde

Diecisiete juegos salen de cinco moldes. Para que no se sientan como el mismo juego con otro decorado, cada uno
trae una regla que solo él tiene. El molde no sabe de rampas ni de piñatas: avisa de lo que pasa (ganchos) y deja
pedirle cosas a la partida por medio de un objeto (`ruta` en las carreras, `mesa` en los demás). La regla vive en
el archivo del juego, junto a sus números, con un comentario que empieza por «La regla propia».

| Juego | Su regla | Con qué la hace |
|---|---|---|
| Trineo veloz | Rampas: lanzan al trineo por los aires, donde nada le estorba, con estrellas a lo largo del vuelo | `especial` con `vuelo`, `ruta.lanza` |
| Carrera de lava | A todo vapor: cada 12 cristales se corre imparable y valen doble | `alRecoger`, `ruta.acelera`, `ruta.valePor` |
| Vagoneta de engranes | El imán: por unos segundos los cristales de los tres rieles vienen solos | `especial`, `ruta.iman` |
| Nado entre corales | El aire: las burbujas se gastan y un aro de burbujas las repone; sin aire se pierde una vida | `alRecoger` |
| Carrera de dunas | Espejismos: lo que tiembla y no hace sombra se atraviesa, y da premio | obstáculo con `alAtravesar` |
| Vuelo de hadas | Aros seguidos: cada aro sin dejar pasar ninguno vale más | `alRecoger`, `alDejarPasar` |
| Lluvia de meteoritos | Cráteres al rojo vivo donde cae un meteorito | `alCaer`, `peligroEn` |
| Lluvia de dulces | La piñata: se llena con dulces y, al romperse, llueven puros dulces que valen doble | `alAtrapar`, `mesa.lluvia`, `mesa.valePor` |
| Estrellas fugaces | Constelaciones: seis aciertos seguidos dibujan una figura en el cielo | `alAcertar`, `alFallar` |
| Calaveritas traviesas | La calaverita que se escapa brinca a otra maceta y ahí vale doble | `seMuda` |
| Linterna valiente | La luz se queda un momento donde se tocó y atrapa al fantasma que pase | `alTocar`, `mesa.blancoBajo`, `mesa.acierta` |
| Bolas de nieve | Tercias: tres juguetes iguales seguidos | `alAcertar` |
| Luciérnagas del castillo | El frasco: lleno, se toca para atrapar de un golpe todas las que vuelan | `alAcertar`, `alTocar`, `bot` |
| Memorama de la plaza | «Se busca»: la pareja de la criatura que pide el letrero vale más | `alEmpezar`, `alHacerPareja`, `mesa.pendientes` |
| Memorama del oasis | El viento: cada tanto dos cartas boca abajo cambian de lugar | `mesa.intercambia` |
| Ritmo de tambores | El redoble: el tambor dorado abre unos segundos en que cualquier toque cuenta | `preparaCancion`, `alAcertar`, `alTocarEnVano`, `bot` |
| Ritmo de caramelo | Dulces saltarines: bajan por el carril de al lado y brincan al suyo; el color dice a cuál | `preparaCancion`, `mueveNota` |

Los ganchos de cada molde están descritos en el comentario de su función (`corredor`, `atrapar`, `blancos`,
`memoria`, `ritmo`). Lo que conviene saber:

- **Un gancho que da puntos va antes del acierto.** Con una meta (un piso de la Escalada), el acierto que la logra
  termina la partida y lo que se sume después ya no cuenta. Los moldes llaman a la regla en ese orden.
- **En una pista fija la pieza especial va donde esté escrita.** En un nivel de Aventura el recorrido trae todo lo que
  hay en la pista: la rampa o el imán salen donde dice `x`, no cada tantas unidades. Las demás reglas cuentan igual.
- **Cada regla anota cuando actúa** con `J.anotaRegla('rampa')`. No cambia nada del juego: es lo que lee la prueba
  para saber que la regla de verdad pasó (`J.reglas`).
- **Las piezas de una regla siguen las reglas del motor:** materiales compartidos de `kit.js` para que entren al
  lote, nada nuevo por cuadro, y lo que avisa de un peligro se ve antes de que cuente (el cráter crece antes de
  quemar, la última burbuja se encoge antes de reventar).

`node prueba/reglas.cjs` juega cada uno de los 17 con su bot hasta ver actuar su regla. Algunas piden algo que el
bot no hace solo y la prueba lo pone: un rato sin jugar (para que una calaverita se escape o sople el viento) o un
toque donde no hay nada (la linterna). Las que dependen del azar tienen dos intentos.

**Para darle regla a otro juego de molde:** escribirla en su archivo con los ganchos que ya hay; si falta uno,
sumarlo al molde con su renglón en el comentario de la función; anotar con `J.anotaRegla`, darla de alta en
`REGLAS` de `prueba/reglas.cjs`, contarla en la ayuda del juego (`meta.ayuda`) y en la tabla de arriba.

## La música de cada tierra

Un juego no trae música propia: toca el tema de su tierra, el mismo que suena en el mapa y en los edificios de esa
tierra. La partitura y la forma de sonar cada nota viven en `../paisaje-sonoro` (ver su LEEME); `motor/sonido.js`
las importa, así que un tema se corrige en un solo lugar y suena igual en el portal y en los juegos.

- **Cada juego nombra su tierra** en `meta.musica` (`'isla'`, `'aurora'`…), la misma de la tabla del portal que
  dice qué juego es de qué tierra. El Gran Tablero toca `'central'`, el tema del mapa del mundo.
- **Tres juegos no tienen tema** (Coro de sirenas, Ritmo de caramelo y Coco musical): en ellos el sonido es el
  juego, y un tema encima estorbaría.
- **Capas.** En el portal el tema crece conforme el jugador se adentra: la base en el mapa y la melodía dentro de
  un edificio. En un juego suena completo, con su ritmo, y la racha le suma hasta tres adornos (`J.son.capas`).
- **El reloj.** El tema entra en el paso que marca el reloj del mundo (por eso continúa donde iba en el portal) y
  de ahí avanza con el tiempo del juego: en pausa calla y en cámara lenta va más despacio.

`prueba/musica.test.mjs` cuida que cada juego nombre un tema que existe, que los tres juegos de una tierra
compartan el suyo y que el tema calle en pausa y con la música o el sonido apagados.

Las pruebas de navegador abren los juegos en silencio (`mudo`), así que ninguna de ellas oye la música. La que
la oye es `node prueba/sonido.cjs`: abre cada juego con el sonido encendido, mide lo que sale a las bocinas y
revisa que el tema sea el de la tierra que dice el portal, que avance y que el sonido nunca llegue al tope.
Para que una prueba pueda saber qué va sonando, el sonido lo dice en `m.son.sonando`.

## Pantallas angostas

Los juegos se compusieron mirando una pantalla 4:3, la del marco del portal. En pantalla completa manda la pantalla
del aparato, y en un celular de pie lo de los lados se quedaba fuera. `motor/pantalla.js` lo atiende de dos maneras:

- **El botón de pantalla completa acuesta el celular** cuando el navegador lo permite. Donde no (una computadora, un
  iPad) el juego entra a pantalla completa como siempre.
- **La cámara abre su campo de visión** en pantallas más angostas que 4:3, lo justo para mostrar el mismo ancho:
  lo que se podía tocar en 4:3 se puede tocar en cualquier celular de pie. El juego no se entera: sigue moviendo
  su trípode y `Cine` aplica la apertura a la vista.

De pie se ve más cielo y más suelo que en 4:3: la cámara llega a ver más del doble hacia arriba y hacia abajo.
Lo que en 4:3 terminaba fuera de cuadro ahí se asoma, así que:

- Un telón pintado no alcanza a cubrirlo: el del cielo se desvanece arriba y deja ver la bóveda, que lleva ahí
  su mismo color (`cieloConAuroraViva`, en `firmas/aurora.js`).
- Lo que no debe tener fin va con la cámara, como la bóveda: la torre de «Torre del castillo» no tiene base ni
  punta que se le pueda ver.
- Lo que nace o se retira fuera de la vista se cuenta con la pantalla más alta, no con la de 4:3 (`FUERA_DE_VISTA`
  en `juegos/ascenso.js`).

El letrero de ayuda de abajo dobla a dos renglones en vez de salirse. Lo que un juego ponga al pie de la pantalla
(una barra de fuerza o de carga) va a la altura `SOBRE_LA_AYUDA` de `motor/hud.js`, que libra el letrero también
cuando dobla.

Un juego nuevo se compone para 4:3 y se mira también de pie (`node prueba/mira.cjs <juego> --ancho 390 --alto 844`).
`node prueba/encuadre.cjs` lo vigila en los 27: abre cada uno en 4:3 y en un celular de pie y falla si la
mascota no se ve entera, si algo tapa el letrero de ayuda, si un aviso pisa el marcador o si el jugador automático
quiere tocar algo que quedó fuera de la pantalla. Lo que la prueba no ve (un borde del mundo que se asoma) se busca a ojo en sus capturas:
`--capturas <carpeta>`.

## Compilar

```
npm install               # una vez
python3 build.py          # compila y reemplaza juegos3d/ del sitio
python3 build.py --a /tmp/juegos   # compila a otra carpeta, para probar sin tocar el sitio
```

Los archivos compilados llevan en el nombre la huella de su contenido, así que después hay que poner al día la
copia sin conexión (`sw.js`): lo hace el cierre de la versión (por ejemplo `../v257/aplica.py cierre`).

## Probar

Las pruebas sirven el sitio desde el disco y corren el 3D por software, así que pasan igual sin tarjeta gráfica.
Necesitan Playwright para Node (`NODE_PATH` apuntando a donde esté instalado). Se corren de una en una.

```
node prueba/juegos.cjs                    # los 27 juegos, dos partidas seguidas cada uno (unos 20 minutos)
node prueba/juegos.cjs trineo,coro        # solo algunos
node prueba/juegos.cjs --webgpu           # lo mismo por WebGPU (sin la opción corren por WebGL2; tarda unos 30 minutos)
node prueba/tablero.cjs                   # el Gran Tablero: el dado y la pausa en dos pantallas, y dos partidas seguidas
node prueba/mira.cjs trineo --captura /tmp/trineo.png    # abre un juego, guarda una captura e imprime sus medidas
node prueba/juegos.cjs --talento          # los 27, cada uno con una criatura de su talento y vínculo de nivel 6
node prueba/escalada.cjs                  # una escalada guiada de 9 pisos: reglas, letreros, mejoras, final y «Jugar otra vez»
node prueba/escalada.cjs --pisos          # los 27 pisos de verdad: el bot de cada juego intenta su meta (--intentos N)
node prueba/aventura.cjs                  # los 90 niveles de Aventura, cada uno tres veces con el bot de su juego; o solo los de una tierra: aventura.cjs aurora
node prueba/reglas.cjs                    # los 17 juegos de molde, hasta ver actuar la regla propia de cada uno
node prueba/encuadre.cjs                  # los 27 en 4:3 y en celular de pie: mascota entera, ayuda a la vista y nada jugable fuera de cuadro
node prueba/sonido.cjs                    # los 27 con el sonido encendido: el tema de su tierra suena, avanza y no satura
npm run prueba                            # talentos, retos, Escalada, Aventuras, música y pantalla, sin navegador
npm run revisa                            # nombres sin definir o sin usar en src/ y prueba/ (unos segundos)
```

`npm run revisa` (ESLint, con las reglas de `eslint.config.mjs`) se corre antes de compilar una versión: una
importación que falta no la marca el compilador, y el juego que la usa no abre.

`juegos.cjs` revisa en cada juego que no haya errores, que la partida dé premio, que ningún cuadro pase del
presupuesto de llamadas de dibujo, que «Jugar otra vez» arranque sin recargar la página y que la segunda partida
no deje más geometrías ni texturas en memoria que la primera. Con `--compilado <carpeta>` prueba una compilación
que todavía no está en el sitio y con `--dur <segundos>` acorta las partidas. Donde tocar al azar no alcanza para
ganar premio, el juego trae un jugador automático (`J.bot`) que la prueba consulta en cada jugada; es el mismo que
intenta la meta de cada piso en `escalada.cjs --pisos` y la de cada nivel en `aventura.cjs`. Quien lo maneja desde
las pruebas es `juegaElBot`, de `prueba/arnes.cjs`, que también sirve con el juego dentro del portal. La prueba del
juego dentro del portal está en `../v257/pruebas/portal.cjs`.

Para abrir un juego suelto, sin portal ni cuenta: `juegos3d/juego.html?j=<juego>&demo`. Otros parámetros:
`rapido` (sin cuenta atrás), `mudo`, `gl` (fuerza WebGL2), `calidad=alta|media|baja`, `dur=<segundos>`, `esp=<especie>`,
`vin=<1 a 6>` (nivel de vínculo, para ver el talento), `sintalento` y `nivel=<tierra>-<número>` (un nivel de Aventura).

## El juego y el portal

El portal abre `juegos3d/juego.html?j=<juego>` dentro de un marco. El juego avisa `listo`; el portal contesta
`jugar` con la criatura del jugador, su retrato, su nivel de vínculo (`vinculo`), si pidió entrar sin talento
(`sinTalento`) y sus preferencias de sonido (o con `visita: true` y un Mitpet de muestra si quien juega no tiene
cuenta); al terminar, el juego avisa `fin` con los puntos, los Mitopuntos y el talento que contó. El portal decide
el premio; el servidor cronometra la partida y valida el récord, que guarda en su categoría (con o sin talento).
Los Mitopuntos de `fin` son los que la partida ganó; cuántos se pagan lo decide el medidor del día, que lleva el
portal (`../v268`): en `jugar` va `medidor: { queda }` y, después de cada `fin`, el portal manda `medidor` con lo que
queda. Con eso la tarjeta final anuncia lo mismo que el portal paga (`src/medidor.js`).
La Escalada agrega a `fin` su registro (`escalada`), y el servidor no valida su puntaje: lo calcula.
Para un nivel de Aventura el portal agrega a `jugar` `aventura: { tierra, nivel }` y el juego contesta en `fin` con
`aventura: { tierra, nivel, estrellas }` y sin Mitopuntos: los da el portal por cada estrella nueva.
