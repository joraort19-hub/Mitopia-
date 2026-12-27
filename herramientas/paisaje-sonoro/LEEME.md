# Paisaje sonoro

La música de Mitopía y el ambiente de sus lugares, hechos por código y sin un solo archivo de sonido (propuesta 9 de
JROV, 26 de diciembre de 2026; JROV eligió música generada por código en lugar de temas grabados).

- **Un tema por tierra**, más el del mapa del mundo: diez en total. Cada uno tiene su escala, su compás, su paso y
  su instrumento, para que una tierra se reconozca con los ojos cerrados.
- **Crece contigo.** En el mapa de una tierra suena la base (el fondo y el bajo). Dentro de un edificio entra la
  melodía. En un juego entra el ritmo, y la racha suma hasta tres adornos.
- **Retoma donde iba.** Cada corchea tiene su instante en el reloj del mundo, igual en todas las páginas: al abrir
  otra página, o un juego, el tema entra en la corchea que toca.
- **Cada lugar tiene su ambiente** (v26.5): el horno y la campanita en la panadería, monedas en el Banco, burbujas en
  Coralina. Son 27, y a cada lugar se le cuela algo de su tierra.
- **La música se gana en discos** (v26.5): el tema completo de cada tierra se pone en el Cuarto. El disco se gana
  jugando los tres juegos de la tierra; el del mapa del mundo, jugando el Gran Tablero.
- **Todo viene apagado en el portal.** La música y el ambiente se encienden cada uno con su botón, «♪ Música» y
  «≈ Ambiente», arriba en cada página, o en Ajustes (las preferencias `musica` y `ambiente`), y con el mismo botón se
  callan. Mientras están apagados, el portal ni siquiera descarga los sonidos.

## Los diez temas

| Tierra | Tónica y escala | Compás y paso | Voz | Carácter |
|---|---|---|---|---|
| Mapa del mundo (`central`) | si bemol mayor | 4/4 a 84 | flauta | ancho y tranquilo, para mirar a dónde ir |
| Centro de Mitopía | do mayor | 4/4 a 92 | flauta | de campo, la casa |
| Aldea Aurora | re mayor | 4/4 a 80 | campana | campanas despacio sobre la nieve |
| Caldera de Engranes | mi dórico | 4/4 a 112 | metal | una máquina que no se detiene |
| Ciudad Coralina | fa lidio | 4/4 a 76 | arpa | sube y baja como el agua |
| Pueblo Cempasúchil | la menor armónica | 3/4 a 132 | guitarra | un vals para la ofrenda |
| Isla Draco | si menor | 4/4 a 72 | órgano | un castillo viejo, con quintas huecas |
| Villa Dulce | sol mayor | 4/4 a 116 | cajita | una cajita de música que brinca |
| Ciudad de los Héroes | mi bemol mayor | 4/4 a 108 | trompeta | marcha con llamada |
| Oasis Espejismo | re, escala árabe | 4/4 a 88 | caramillo | serpentea sobre el tambor de mano |

## Cómo está ordenado

```
src/temas.js        los diez temas, escritos como se escribe una canción (ahí se explica la notación)
src/partitura.js    de un tema saca qué suena en cada corchea y en qué capa; no toca nada, se prueba sin navegador
src/bocina.js       cómo suena una nota, un soplo de ruido y un fondo de ruido (Web Audio); la usan el portal y los juegos
src/reproductor.js  toca un tema: programa las corcheas con el reloj del mundo
src/ruiditos.js     los sonidos sueltos de los ambientes: un pájaro, una moneda, la hoja de un libro
src/ambientes.js    de qué está hecho cada ambiente, y qué se cuela de cada tierra en sus lugares
src/ambientador.js  toca un ambiente: sus fondos sin parar y sus ruiditos de vez en cuando
src/portal.js       la entrada del portal: se compila a paisaje-sonoro.js
src/muestra.js      graba un tema o un ambiente a un archivo de sonido (lo usa muestra.cjs)
portal/             lo que va dentro de portal.js y de la hoja de estilos:
  paisaje.portal.js   qué tema y qué ambiente le toca a cada página, las preferencias y los botones
  discos.portal.js    los discos del Cuarto: cuáles tiene el jugador, el estante y el aviso
  paisaje.css         los botones y los discos
arma.py             compila paisaje-sonoro.js
muestra.cjs         deja un MP3 por tema o por ambiente, para oírlos sin abrir el sitio
pruebas/            de unidad, con Node, y de navegador
```

Quién toca qué:

- **El portal** pide `paisaje-sonoro.js` cuando algo está encendido. El archivo deja en `window.MitopiaPaisaje` dos
  aparatos con los mismos tres verbos, `toca`, `calla` y `estado`:
  `musica.toca(contexto, 'aurora', 'lugar')` y `ambiente.toca(contexto, 'cocina', 'aurora', 'lugar')`. Volver a pedir lo
  que ya suena no lo reinicia. Lo de `portal/` llega al sitio con el paso `paisaje` de `../v265`.
- **Los juegos** no pasan por ese archivo: su motor importa `src/partitura.js` y `src/bocina.js` al compilarse
  (`../juegos3d/src/motor/sonido.js`) y toca la partitura con el reloj del juego, para que la pausa la calle. En sus
  páginas el portal calla.

## Las capas

Cada sonido de la partitura lleva su capa, y se oye toda capa menor que la profundidad del sitio:

| Dónde estás | Profundidad | Se oye |
|---|---|---|
| un mapa | 1 | la base: el colchón del acorde y el bajo en el primer tiempo |
| un lugar | 2 | además, la melodía con la voz de la tierra |
| un juego | 3 | además, el ritmo: tambores, rasgueo y el bajo que camina |
| un juego con racha | 4 a 6 | además, los adornos: la sonaja, el brillo una octava arriba y la tercera |
| un disco en el Cuarto | 6 | todo, de principio a fin |

## Los ambientes

Un ambiente (`src/ambientes.js`) tiene **fondos**, que no paran (el fuego, el viento, gente que platica), y
**ruiditos**, que pasan de vez en cuando y al azar (una campanita, una moneda). Los ruiditos con tono se afinan en la
escala de la tierra, así que no desafinan con la música.

- **Al aire libre**, uno por mapa: `bosque`, `mar`, `nevada`, `maquinas`, `submarino`, `ofrenda`, `cumbre`, `golosinas`,
  `plaza` y `desierto`.
- **Puertas adentro**, por lo que se hace ahí: `horno`, `cocina`, `fonda`, `monedas`, `mercado`, `biblioteca`, `museo`,
  `estrellas`, `cueva`, `agua`, `forja`, `taller`, `costura`, `pintura`, `feria`, `refugio` y `hogar`.

Qué página tiene cuál se decide en tres tablas al principio de `portal/paisaje.portal.js`: por mapa, por tipo de página
y, para los lugares que no suenan como su página (las Grutas de hielo son un salón de juegos, pero suenan a cueva), por
la clave del lugar. Una página que no es un lugar (Ajustes, la Mochila) no tiene ambiente ni botón.

**Parejos y abajo de la música.** `fuerza` empareja lo fuerte que se oye cada ambiente. No se pone de oído: se mide.
`node muestra.cjs --ambientes` los graba y dice cuánto se oye cada uno (dB con ponderación A, la que imita al oído).
Hoy van de −57 a −55, y la música dentro de un lugar anda en −54.

**Para uno nuevo:** su renglón en `AMBIENTES`, sus páginas en las tablas del portal, y grabarlo para oírlo y poner su
`fuerza`. Las pruebas revisan que ninguna página pida un ambiente que no existe y que ninguno se quede sin usar.

## Los discos

Qué discos tiene un jugador se calcula de sus récords, con talento o sin él: no se compran, no se reclaman, y quien ya
había jugado los encuentra ganados. En su partida solo se guarda cuáles ya se le anunciaron y cuál dejó puesto
(`clasico.discos`). Los títulos están en `$DISCOS`, en `portal/discos.portal.js`; la portada de cada disco es el escudo de
su tierra, dibujado por JROV.

## Escribir o cambiar un tema

Todo está en `src/temas.js`. Una melodía se escribe por grados de la escala, una ficha por corchea:
`"3 - 5 6 5 - 3 -"` es mi largo, sol, la, sol largo, mi largo (en do mayor). Tres cuidados:

1. **Los tiempos fuertes pisan el acorde.** En el primer tiempo de cada compás (y en el tercero, en compás de
   cuatro) la nota de la melodía debe ser una de las tres de su acorde. Una prueba lo revisa: así una melodía
   escrita sin oírla no desafina contra su fondo.
2. **Oírlo antes de publicarlo:** `node muestra.cjs --a <carpeta> <tierra>` deja un MP3 con el tema creciendo
   por capas.
3. **Volver a compilar:** el portal (`python3 arma.py`, o el paso `paisaje` de `../v265`) y los juegos (su paso
   `juegos`), porque los dos llevan la partitura dentro.

Para una tierra nueva: su tema en `TEMAS` con el mismo identificador que usa el sitio, el ambiente de su mapa, lo que se
cuela de ella en sus lugares (`DE_LA_TIERRA`), el título de su disco, y su renglón en la tabla de arriba y en la prueba que
cuenta las tierras.

## Probar

```
node --test pruebas/*.test.mjs                              41 pruebas, sin navegador
node ../juegos3d/node_modules/eslint/bin/eslint.js .        revisión del código
NODE_PATH=<donde esté playwright> node pruebas/paisaje.cjs  el portal en un navegador, midiendo lo que sale a las bocinas
NODE_PATH=<donde esté playwright> node muestra.cjs          graba los diez temas (pide ffmpeg para dejar MP3)
NODE_PATH=<donde esté playwright> node muestra.cjs --ambientes   graba los 27 ambientes y mide qué tan fuerte se oye cada uno
```

## Lo que no hace

- No hay archivos de audio ni instrumentos grabados: todo son ondas simples con su envolvente. Suena a cajita
  de música, no a orquesta.
- Los navegadores solo dejan sonar después del primer toque en cada página. El tema retoma en su corchea, pero
  entre una página y la siguiente hay un silencio hasta ese toque (salvo en la aplicación instalada, donde el
  navegador suele dejarlo sonar de inmediato).
- Las melodías se escribieron con reglas de armonía y se revisaron con pruebas, no con el oído de un músico. Los
  ambientes se revisaron igual: midiéndolos y viendo su espectro, no oyéndolos.
