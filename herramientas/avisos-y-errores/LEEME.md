# Avisos que no se enciman y errores con salida (v27.4)

Dos de las veinte mejoras «para hacer a Mitopía más profesional» que JROV aprobó el 27 de diciembre de 2026. Van **encima
de la v27.3** (los secretos de los interiores) montada sobre la v27.2 (qué vende cada tienda y el Códice).

| Mejora | Qué cambia | Paso |
|---|---|---|
| P14 Avisos que no se enciman | Todo lo que flota (premios, resultados, conexión, versión nueva, tu Mitpet y su globo) vive en una sola columna que espera su turno y se quita de encima de los botones | `avisos` |
| P15 Cargas y errores con salida | Cuando algo tarda o falla, un dibujo dice qué pasa y ofrece «Reintentar» o «Volver al mapa» | `errores` |

## Cómo está ordenado

```
aplica.py      único punto de entrada: python3 -I aplica.py <paso> [--sitio <raíz>] [opciones]
cambios/       un módulo por paso; «errores» se reparte en el portal, el Mundo en línea y las páginas
recursos/      el código legible de cada bloque: <paso>.<archivo del sitio>; reglas-que-salen.* son las que se retiran
dibujos/       dos estados en SVG (cuenta y falla); dibujos.cjs los convierte en img/estados/*.webp. Los demás los pintó JROV
               y los pone herramientas/ilustraciones
datos/         version.json: la versión que se cierra
pruebas/       de unidad (Python y Node) y de navegador
```

Usa lo compartido de `herramientas/paquetes`: `comun/parches.py`, `comun/sitio.py` y `pasos/cierre.py`.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py avisos
python3 -I aplica.py errores
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión y copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una. Si un paso no encuentra en el sitio el texto que esperaba,
falla diciendo cuál (`ParcheNoAplica`) en vez de adivinar.

**Para montarla encima de otra versión** (la v27.5 de los textos legales): fundir su rama, quedarse con *sus* archivos del
sitio donde choquen y volver a correr los tres pasos. Así se montó sobre la v27.1, la v27.2, la v27.3 y la v27.5. Los
juegos no pasan por aquí: si choca `juegos3d/`, se vuelve a compilar con `python3 herramientas/juegos3d/build.py`.

**Si lo que llega es una versión de más abajo** (tiendas, secretos), van en este orden: la lista de `surtido/LEEME.md`
sin su cierre, los pasos `dibujos`, `modulos` y `paginas` de `secretos`, y al final los tres de aquí. Correr esa misma
lista sobre el sitio ya terminado no cambia nada.

## Lo que pueden usar las demás versiones

**`window.MITOPIA_AVISOS`** (el rincón; está en portal.js)

| Llamada | Para qué |
|---|---|
| `mensaje(elemento, { dura, alLeerse })` | Pone una tarjeta en la fila. Sale cuando le toca y se va sola |
| `quita(elemento)` | La retira antes de tiempo |
| `base()` | El renglón de abajo, donde van la conexión y el Mitpet |
| `cuandoSeDesocupe(acción)` | Corre algo cuando ya no hay ninguna ventana abierta |
| `lugarDelAviso()` | El `#aviso` de la página. Basta escribir en él y quitarle `hidden`: el rincón lo muestra |

**`window.MITOPIA_ESTADO`** (las tarjetas; está en pref.js, para que funcione aunque portal.js no llegue)

| Llamada | Para qué |
|---|---|
| `pon(lugar, cual, opciones)` | Pinta un estado: `espera`, `falla`, `sin-senal` o `cuenta` |
| `fallo(lugar, error, opciones)` | El de una falla. Si lo que falló fue la conexión, sale «Se fue la señal» |
| `sinMundo(lugar, opciones)` | Por qué no hay Mundo en línea: falta la cuenta, falta conectarla o no hay señal. `opciones.para` dice qué se gana con la cuenta («…para entrar a los clubes») |
| `faltaCuenta(lugar, para, opciones)` | El de una página que pide cuenta |
| `dicho(error)` | Un error en palabras para quien juega; nunca el texto en inglés del navegador |

`opciones`: `titulo`, `texto`, `chica` (dentro de un recuadro), `salidas` y `alReintentar`.

- **Una página que se dibuja sola** lleva `<div data-espera></div>` en lugar de «Cargando…» (o deja el
  `<p class="centro">Cargando…</p>` de siempre: el paso `errores` lo cambia).
- **Un juego** se abre con `$marcoDelJuego.abre(lugar, dirección, título, otraVez)`: pone la espera, vigila que el juego
  arranque y, si no, lo explica. `ensena(ventana)` lo descubre antes, cuando el juego avisa que está listo.
- **Una página que no terminó de dibujarse** llama a `$laPaginaFallo(error)`.
- **Un guion que solo usa una página** (`codice.js`) no pide nada especial: si no llega y su hueco `…-dyn` quedó vacío, ahí
  sale la tarjeta.

## Decisiones que conviene conocer

**Avisos (P14)**
- La columna va abajo a la derecha; en el celular, arriba de la barra. Nada sale con una ventana abierta ni a la mitad de un duelo, y el reloj de
  cada aviso se detiene con el ratón encima.
- A la vez salen tres avisos en computadora y dos en el celular; lo demás hace fila.
- Los premios del día (sellos, misiones, medallas, cofres) se juntan: dos tarjetas y «Y 4 premios más» (una en el celular),
  con su enlace a los logros, donde se ven todos. Lo que otra parte del portal avisa con `MITOPIA_V236.avisa` se dice una
  sola vez (un encargo terminado, una especie nueva), así que sale siempre en su propia tarjeta.
- Lo que no se alcanzó a leer (había una carta abierta, o tocaste otro enlace) sale en la página siguiente. Cuenta como
  leído a los 2 segundos a la vista. Se guarda en `sessionStorage["mitopia_por_leer"]`, por cuenta.
- Un aviso dura según lo que hay que leer: de 6.5 a 14 segundos.
- El Mitpet ya no camina por la pantalla. Respira en su esquina y se esconde si debajo hay un botón o un texto; lo mismo
  hace la pastilla de conexión. Su globo sale solo cuando no hay otra cosa que leer.
- En el celular no sobra una esquina: la cara del Mitpet es el icono de «Criatura» en la barra de abajo y la conexión es
  el primer renglón del menú.
- Escape cierra la ventana de encima, no todas.
- «Tienes un regalo esperando» sale una vez por visita; la cuenta sigue en la pastilla de conexión.

**Errores (P15)**
- Una espera no enseña su dibujo al instante (parpadearía): la página en blanco se cubre a los 3.2 segundos y las salidas
  aparecen a los 8. Mientras, solo se ve la tarjeta: lo demás sale ya dibujado, para que nada brinque (v35.0).
- Los dibujos son de JROV. Espera, sin señal y página perdida son escenas completas suyas (v28.2). En las otras dos va un
  Mitpet suyo con lo que explica la situación al lado: Rulito encuentra unos engranes trabados y Mono pide la llave; los
  dos llevan blanco detrás de los ojos, porque en su dibujo son transparentes.
- «Reintentar» vuelve a pedir solo lo que falló cuando se puede; si no, abre la página otra vez. Al volver la señal, lo
  que se quedó sin conexión se reintenta solo.
- Un «no hay» solo se dice cuando de verdad no hay. Buzón, perfil, muro y fama decían «no hay nada» también cuando el
  servidor no contestaba.

## Lo que se tocó de otras versiones

Volver a correr un paso viejo no debe deshacer esto, así que sus fuentes ya conocen lo nuevo: `centro` (moderacion,
reglamento, conteos), `secretos` (arranque, pagina), `primera-pantalla` (cabecera, instante, mudanza), `tesoros` (maleta,
resonancias, arranque, pagina), `paisaje-sonoro` (paisaje), `surtido` (reparto, paginas), `v256` (celular), `v260` (escalada),
`v266` (aventura) y `v268` (medidor). En `juegos3d/src/main.js` el juego
avisa a la página cuando no pudo arrancar. `prueba/arnes.cjs` acepta `prepara` (cortar la red antes de abrir) y `hasta`.

Las pruebas de esas versiones que miraban lo retirado (el Mitpet que camina, las tarjetas `.nube-aviso`) miran ahora el
rincón. `lee_avisos(pagina)`, en `coherencia/prueba.py`, cierra las ventanas y devuelve lo que hay por leer.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"      los pasos: idempotentes, sin restos de lo viejo
node --test pruebas/*.test.mjs                                    cada error, en palabras
node pruebas/premios.cjs                                          lo que no se leyó sale en la página siguiente
node pruebas/fallas.cjs [--parte 1/3] [--solo …] [--capturas …]   52 fallas provocadas, en laptop y en celular
node pruebas/cuarenta.cjs [--solo …] [--capturas …] [--informe …]  las 40 revisiones que pidió JROV
```

Las de navegador piden `NODE_PATH` con Playwright. `cuarenta.cjs` mide en cada situación, en varios momentos y a lo largo
de toda la página: que ningún aviso tape a otro, un botón, un texto, la barra o el menú; que ninguno se salga de la
pantalla ni corte su texto; que la página no se desborde, y que la consola no tenga ni un error.

## Lo que no se pudo comprobar

- Celulares reales, iPhone y Safari: todo se midió en Chromium con el tamaño y el dedo de un celular.
- Un lector de pantalla de verdad. Los avisos usan `role="status"` y `role="alert"`, y los dibujos llevan su descripción.
- Una red que falla a medias en la calle: las fallas se provocaron cortando la conexión, borrando archivos y haciendo que
  el servidor conteste con error o no conteste.
