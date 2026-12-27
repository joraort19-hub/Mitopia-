# Paisaje sonoro

La música de Mitopía, hecha por código y sin un solo archivo de sonido (propuesta 9 de JROV, 26 de diciembre de
2026; JROV eligió música generada por código en lugar de temas grabados).

- **Un tema por tierra**, más el del mapa del mundo: diez en total. Cada uno tiene su escala, su compás, su paso y
  su instrumento, para que una tierra se reconozca con los ojos cerrados.
- **Crece contigo.** En el mapa de una tierra suena la base (el fondo y el bajo). Dentro de un edificio entra la
  melodía. En un juego entra el ritmo, y la racha suma hasta tres adornos.
- **Retoma donde iba.** Cada corchea tiene su instante en el reloj del mundo, igual en todas las páginas: al abrir
  otra página, o un juego, el tema entra en la corchea que toca.
- **Viene apagada en el portal.** Se enciende con el botón «♪ Música» de cada página o en Ajustes (la preferencia
  `musica`), y con el mismo botón se calla. Mientras está apagada, el portal ni siquiera descarga la música.

## Los diez temas

| Tierra | Tónica y escala | Compás y paso | Voz | Carácter |
|---|---|---|---|---|
| Mapa del mundo (`central`) | si bemol mayor | 4/4 a 84 | flauta | ancho y tranquilo, para mirar a dónde ir |
| Isla del Gran Árbol | do mayor | 4/4 a 92 | flauta | de campo, la casa |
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
src/bocina.js       cómo suena una nota y cómo suena un soplo de ruido (Web Audio); la usan el portal y los juegos
src/reproductor.js  el reproductor del portal: programa las corcheas con el reloj del mundo
src/portal.js       la entrada del portal: se compila a paisaje-sonoro.js
src/muestra.js      graba un tema a un archivo de sonido (lo usa muestra.cjs)
arma.py             compila paisaje-sonoro.js
muestra.cjs         deja un MP3 por tierra, para oír los temas sin abrir el sitio
pruebas/            de unidad, con Node
```

Quién toca qué:

- **El portal** pide `paisaje-sonoro.js` cuando la música está encendida y le dice qué tierra y qué sitio
  (`MitopiaPaisaje.toca(contexto, 'aurora', 'lugar')`). Qué página es de qué tierra lo decide el portal: está en
  `../v263/recursos/paisaje.portal.js`.
- **Los juegos** no pasan por ese archivo: su motor importa `src/partitura.js` y `src/bocina.js` al compilarse
  (`../juegos3d/src/motor/sonido.js`) y toca la partitura con el reloj del juego, para que la pausa la calle.

## Las capas

Cada sonido de la partitura lleva su capa, y se oye toda capa menor que la profundidad del sitio:

| Dónde estás | Profundidad | Se oye |
|---|---|---|
| un mapa | 1 | la base: el colchón del acorde y el bajo en el primer tiempo |
| un lugar | 2 | además, la melodía con la voz de la tierra |
| un juego | 3 | además, el ritmo: tambores, rasgueo y el bajo que camina |
| un juego con racha | 4 a 6 | además, los adornos: la sonaja, el brillo una octava arriba y la tercera |

## Escribir o cambiar un tema

Todo está en `src/temas.js`. Una melodía se escribe por grados de la escala, una ficha por corchea:
`"3 - 5 6 5 - 3 -"` es mi largo, sol, la, sol largo, mi largo (en do mayor). Tres cuidados:

1. **Los tiempos fuertes pisan el acorde.** En el primer tiempo de cada compás (y en el tercero, en compás de
   cuatro) la nota de la melodía debe ser una de las tres de su acorde. Una prueba lo revisa: así una melodía
   escrita sin oírla no desafina contra su fondo.
2. **Oírlo antes de publicarlo:** `node muestra.cjs --a <carpeta> <tierra>` deja un MP3 con el tema creciendo
   por capas.
3. **Volver a compilar:** el portal (`python3 arma.py`, o el paso `paisaje` de la versión) y los juegos (su paso
   `juegos`), porque los dos llevan la partitura dentro.

Para una tierra nueva: su tema en `TEMAS` con el mismo identificador que usa el sitio, su renglón en la tabla de
arriba y en la prueba que cuenta las tierras.

## Probar

```
node --test pruebas/*.test.mjs                              18 pruebas, sin navegador
node ../juegos3d/node_modules/eslint/bin/eslint.js .        revisión del código
NODE_PATH=<donde esté playwright> node muestra.cjs          graba los diez temas (pide ffmpeg para dejar MP3)
```

La prueba de navegador del portal está con su versión: `../v263/pruebas/paisaje.cjs` mide lo que sale a las bocinas.

## Lo que no hace

- No hay archivos de audio ni instrumentos grabados: todo son ondas simples con su envolvente. Suena a cajita
  de música, no a orquesta.
- Los navegadores solo dejan sonar después del primer toque en cada página. El tema retoma en su corchea, pero
  entre una página y la siguiente hay un silencio hasta ese toque (salvo en la aplicación instalada, donde el
  navegador suele dejarlo sonar de inmediato).
- Las melodías se escribieron con reglas de armonía y se revisaron con pruebas, no con el oído de un músico.
