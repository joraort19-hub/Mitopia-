# Los objetos de colección con uso (v26.9 y v28.3)

Seis de los diez usos para objetos que JROV revisó el 27 de diciembre de 2026 (los que aprobó: 1, 2, 4, 6, 8 y 9). Desde
el 25 de diciembre los Mitpets ya no se visten, así que los accesorios del catálogo solo servían para comerciar.
Ahora cada pieza sirve por lo que ya trae escrito: su **familia** (qué clase de cosa es), su **rareza** y su **tierra**.

| Uso | Dónde se juega | Módulo |
|---|---|---|
| O1 La maleta de expedición | Expediciones | `maleta.js` |
| O2 Los sueños del Mitpet | la página de cada criatura y un aviso al empezar el día | `suenos.js` |
| O4 Cada objeto despierta en un lugar | cada lugar de Mitopía y el Libro de resonancias | `ecos.js`, `resonancias.js` |
| O6 Duelo de tesoros | `duelo.html`, con entrada en el Salón de juegos | `rivales.js`, `duelo.js` |
| O8 Botellas al mar | `botellas.html`, con entrada en Ciudad Coralina | `botellas.js` y `supabase/v26.9-botellas.sql` |
| O8 Cápsulas del tiempo | el Jardín | `capsulas.js` |
| O9 Objetos con historia | «Tus tesoros» (`tesoros.html`) | `cofre.js` y el bloque del portal |

La v28.3 retiró el Cuarto (`../sin-cuarto`) y sus 220 piezas llegaron con seis usos más. Para qué sirve cada pieza está escrito, una
por una, en `papeles.js`:

| Uso | Dónde se juega | Módulo |
|---|---|---|
| Casa de Subastas | `subastas.html`, el letrero del Centro de Mitopía | `subastas.js` |
| Se presta | `prestamos.html` | `prestamos.js` |
| La Orquesta | `orquesta.html`, con los discos | `orquesta.js` y `../paisaje-sonoro/src/orquesta.js` |
| La Flota | `flota.html`, con entrada en Expediciones | `flota.js` y `img/flota` |
| Ayudantes de cuerda | el Jardín | `ayudantes.js` |
| Amuleto de la semana | la página de cada Mitpet | `amuletos.js` |

Ningún uso viste al Mitpet ni necesita dibujos nuevos.

## Cómo está ordenado

```
aplica.py         único punto de entrada: python3 -I aplica.py <paso> [--sitio <raíz>] [opciones]
cambios/          un módulo por paso; cada uno explica arriba qué cambia
recursos/
  tesoros/        los módulos y su hoja de estilos: se copian tal cual a la carpeta tesoros/ del sitio
  pagina.html, entrada-*.html, noticia.html
datos/            paginas.json: las páginas nuevas; version.json: la versión que se cierra
pruebas/          de unidad (Python y Node), de navegador y de servidor
eslint.config.mjs
```

Los módulos de `recursos/tesoros/` van al sitio **legibles y sin compilar**, a diferencia de portal.js. Cada página
descarga solo los suyos (la tabla `DE_LA_PAGINA` de `../portal/src/tesoros/tesoros.js` dice cuáles); `base.js` va siempre. El
portal lleva únicamente lo que hace falta en todas las páginas: cuánto más vale una pieza por su historia, la limpieza de
las marcas de las piezas que ya no son del jugador y quién pide qué.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py modulos     # la carpeta tesoros/ del sitio
python3 -I aplica.py postales    # las postales de la Flota, recortadas de los mapas (img/flota)
python3 -I aplica.py paginas     # las páginas nuevas, las entradas a ellas y la Ayuda
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión, copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una. Si el texto de una entrada o de un módulo cambia, volver a
correr el paso lo renueva en su lugar.

Esta versión va **encima de la v26.8** (el medidor del día): el bloque usa `$medidorCuentas` y `$topeDelDia`.

**La página se muestra cuando los tesoros ya pintaron.** El portal guarda el contenido invisible mientras se arma
(la clase `cargando245`) y lo muestra de golpe. Como los módulos llegan después de que el portal pinta, el bloque
publica la promesa `$tesorosYaPintaron` y el paso `modulos` la suma a lo que el portal espera (junto con las letras y
el catálogo). Así el sueño, la maleta, las cápsulas o el aviso de un rincón no empujan lo que ya se estaba viendo. La
promesa se cumple siempre, también si un módulo no llega, y el portal conserva su límite de 2.4 segundos.

## Lo que comparten todos los usos (`base.js`)

- **Once familias**, que salen del nombre de la pieza: relojes, alas, mochilas y cofres, luces,
  guías, instrumentos, escudos y armas, juguetes, abrigos, herramientas, y joyas y amuletos (lo que no es de ninguna
  otra). Un objeto nuevo en el catálogo ya tiene familia sin tocar nada.
- **Nivel de 1 a 11**: el lugar de su rareza, de «Normal» a «Único en su tipo».
- **La rueda de las tierras**: las nueve en círculo, cada una vence a la siguiente.
- **La bitácora**: solo la llevan las piezas legendarias (los tres niveles más altos). Guarda los 40 sucesos más
  nuevos y cuatro cuentas: dueños, viajes, duelos ganados y sueños.

Todo lo que se guarda va en la partida, en `clasico.tesoros`, y viaja a la nube con ella. Cada módulo dice arriba qué
guarda.

## Decisiones que conviene conocer

**La maleta (O1).** Caben tres piezas, una por familia. Cada familia cambia una cosa del viaje y rinde en tres
niveles: sube uno si la pieza es de la tierra a la que va, otro si es «Súper rara» o mejor y otro si es el tesoro de
ese Mitpet. La maleta nunca acorta un viaje más de la mitad. Cada pieza descansa un día al volver. Todo se decide al
salir y se guarda en el viaje, para que cerrar la página no cambie el resultado.

| Familia | Qué hace en el viaje (niveles 1, 2 y 3) |
|---|---|
| Alas | vuelve 15, 25 o 35 % antes |
| Relojes | vuelve 10, 20 o 30 % antes |
| Mochilas y cofres | trae 10, 20 o 30 % más Mitopuntos |
| Escudos y armas | los Mitopuntos salen de la mitad de arriba de lo que da ese viaje, del cuarto de arriba, o son lo más que da |
| Guías | 6, 12 o 18 % más de suerte para traer un objeto, y averigua dónde despierta una de tus piezas |
| Luces | 20, 40 o 60 % más de suerte para traer una estampa |
| Joyas y amuletos | 5, 10 o 15 % más de suerte para estampas y objetos |
| Instrumentos | 4, 8 o 12 puntos más de vínculo |
| Juguetes | vuelve 10, 20 o 30 puntos más feliz y más unido |
| Abrigos | vuelve con 20, 35 o 50 puntos más de energía |
| Herramientas | trae 1, 2 o 3 comidas más |

**Los sueños (O2).** El Mitpet sueña con lo mismo hasta tres noches. Siete de cada diez veces es una pieza común
(niveles 1 a 3), una de cada cuatro una rara (4 a 6) y una de cada veinte una de las grandes; su personalidad y su
tierra favorita pesan el triple. Casi siempre es algo que se puede salir a comprar. Cumplirlo sube 8 puntos el
vínculo y la pieza queda como su **tesoro**: sigue en la mochila, rinde un nivel más en su maleta y suma 1 en el duelo.

**Los rincones (O4).** 88 lugares: los edificios del Centro de Mitopía y los interiores de las otras tierras. Cada
pieza despierta en uno de su tierra (las que no tienen tierra, en el Centro), elegido por su nombre y su familia:
siempre el mismo, sin lista pieza por pieza. Veinte piezas tienen rincón e historia escritos a mano (el Catalejo en
el Mirador, la Campanilla junto al Gran Árbol). Despertar una pieza da 1,000 Mitopuntos, una sola vez. El Libro dice
la tierra; el lugar exacto cuesta 500 o lo trae una guía en la maleta.

**El duelo (O6).** Mazo de seis cartas y tres en la mano. La rareza da la fuerza, la tierra suma 3 si vence a la de
la carta rival y cada familia tiene su habilidad. Un empate deja su punto en la mesa. Tres ligas con tope de peso
(18, 33 y 48) para que las piezas comunes también jueguen; a quien le faltan piezas se le prestan cartas de
práctica. Vencer a un rival por primera vez paga 2,000, 5,000 o 10,000 según la liga. Después, las tres primeras
victorias del día pagan 500, 1,000 o 1,500.

**El duelo y el medidor del día.** El premio de las victorias repetidas son Mitopuntos de juego, así que **entra al
medidor de la v26.8** como el de cualquier partida: paga lo que quepa y nada si ya está lleno (y entonces no gasta
uno de los tres pagos del día). El premio de la primera vez queda fuera, igual que las estrellas de las Aventuras:
se paga una sola vez. El paso `paginas` pone esto en la explicación del medidor de la Ayuda.

**Las cápsulas (O8).** Tres hoyos en el Jardín y tres plazos: 30 días, 90 días o un año. La pieza sale añeja y vale
10, 25 o 100 % más. Sacarla antes de tiempo la devuelve como entró. La marca de añeja nunca baja.

**Las botellas (O8).** Tres al día, y la marea guarda tres a lo más. Por cada botella lanzada, tres horas después
llega otra, de rareza parecida y de un objeto que no tengas. Nadie pesca más de lo que lanzó. **Una botella no lleva
texto escrito por nadie**: la nota se elige de una lista de ocho frases. El tesoro de un Mitpet no se puede lanzar.
Una pieza legendaria viaja con su bitácora (sin los nombres que alguien escribió) y con su marca de añeja, y llega
con un dueño más.

**Objetos con historia (O9).** Los puntos de historia salen de la bitácora: 1 por viaje, 2 por duelo ganado, 2 por
cada dueño anterior y 3 por cada hito (despertar en su rincón, ser el tesoro de un Mitpet, salir de una cápsula).
Con 5 puntos la pieza es «con historia» (+10 %), con 15 «célebre» (+20 %) y con 30 «de leyenda» (+35 %). Lo añejo
suma aparte. **Las marcas son de un solo ejemplar**: quien tiene dos iguales las ve valer lo de catálogo, para que
una bitácora no suba el precio de una copia.

**La Casa de Subastas.** Tres lotes al día, de piezas que no tienes; dos son legendarias. Cada tendero tiene un tope que
no se dice: se le nota en la cara, y si es tu amigo te avisa cuando ya casi no va más. Se vende una pieza propia al día, entre
tenderos. Debajo está el mostrador de precio fijo de Barnaby.

**Se presta.** Tres pedidos al día de una lista de 52. No se dice qué pieza se busca: se cuenta para qué la necesitan y hay dos
intentos. La pieza se queda cuatro horas y vuelve con Mitopuntos y amistad.

**La Orquesta.** Cinco sillas: melodía, acompañamiento, bajo, ritmo y adornos. Ensayar es libre. El concierto del día es en una tierra
distinta cada vez y da de una a tres estrellas; sus Mitopuntos entran al medidor del día. La primera vez con tres estrellas en una
tierra se premia aparte.

**La Flota.** Nueve destinos en tres caminos: aire, agua y ruedas. Son rincones sin letrero de los mapas de JROV, así que no hizo falta
ningún dibujo nuevo. Cada viaje cuenta entre las tres expediciones del día y da 30 % más.

**Los ayudantes y el amuleto** trabajan con la página cerrada: lo que hicieron se calcula al leer la partida
(`../portal/src/partida/mientras-no-estabas.js`). Hay un ayudante a la vez y un amuleto por semana.

## El servidor: `supabase/v26.9-botellas.sql`

Una tabla (`botellas`) y tres funciones (`botella_lanzar`, `botella_pescar`, `botellas_noticias`). No toca nada de
lo que ya existe. **Se aplica solo con el visto bueno de JROV.**

- El sitio puede publicarse antes: mientras el servidor no tenga estas reglas, o sin conexión, las botellas van y
  vienen entre los doce habitantes de Mitopía (60 % de las veces mandan algo de la misma rareza, 25 % un nivel menos
  y 15 % uno más).
- El servidor revisa que quien lanza tenga el objeto en su partida guardada y se lo quita ahí mismo. La página sube
  la partida antes de lanzar y anota la versión que el servidor devuelve, para que no se vuelva a bajar.
- Topes del servidor: 6 botellas en 24 horas (la página deja 3 por día), nunca la propia, nunca un objeto que ya
  tienes, rareza a dos niveles a lo más, y nunca más pescadas que lanzadas.
- Una cuenta en pausa no lanza. Una cuenta familiar con los trueques apagados solo manda botellas a los habitantes.
- La tabla no se puede leer ni escribir directamente: solo por las funciones.
- Lo que llega de otro jugador (su nombre y la bitácora de la pieza) se revisa contra las listas de este sitio antes
  de guardarse y se escapa al pintarse.

## Cómo se midió la dificultad del duelo

`node pruebas/mide_el_duelo.mjs [duelos por rival] [objetos del jugador]` juega miles de duelos con las reglas de
`duelo.js`. En cada uno el jugador tiene una colección distinta, sacada al azar del catálogo, y usa el mazo que le
arma «Armarlo solo». Con 400 duelos por rival y 30 objetos:

| Rival | Liga | Gana jugando al azar | Gana jugando la más fuerte | Gana pensando |
|---|---|---|---|---|
| Pétalo | 1 | 53 % | 57 % | 66 % |
| Pompón Dulce | 1 | 78 % | 76 % | 79 % |
| Nutro | 1 | 72 % | 50 % | 67 % |
| Pogu Peluche | 1 | 62 % | 56 % | 64 % |
| Pincelito | 2 | 67 % | 62 % | 70 % |
| Dr. Herbita | 2 | 60 % | 58 % | 68 % |
| Misha | 2 | 68 % | 65 % | 84 % |
| Aria | 2 | 54 % | 30 % | 53 % |
| Kiko | 3 | 77 % | 64 % | 84 % |
| Barnaby | 3 | 33 % | 23 % | 35 % |
| Don Oro | 3 | 31 % | 8 % | 48 % |
| Don Sabio | 3 | 38 % | 31 % | 38 % |

Lo que se buscó: que las dos primeras ligas se ganen más de la mitad de las veces, que pensar rinda más que jugar
siempre la carta más fuerte, y que los tres últimos rivales cuesten. Un duelo dura entre cinco y seis rondas. Estas
cifras son de un jugador automático: **con niños no se ha medido**.

## Cómo se prueba

De unidad, desde esta carpeta:

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"     # los pasos
node --test pruebas/*.test.mjs                                    # las reglas contra el catálogo
node /opt/node-tools/node_modules/eslint/bin/eslint.js .          # revisión del código
```

En el navegador, en computadora (1100 px) y en celular (390 px), desde la raíz del sitio. Con `--capturas <carpeta>`
guardan las pantallas:

```
NODE_PATH=/opt/node-tools/node_modules node herramientas/tesoros/pruebas/<uso>.cjs [--capturas <carpeta>]
```

`<uso>` es `maleta`, `suenos`, `resonancias`, `capsulas`, `duelo`, `cofre` o `botellas`. La de las botellas tarda
unos tres minutos: prueba el muelle con los habitantes y con un Mundo en línea de mentira. Todas abren la página con
`abre()` de `escenario.cjs`, que espera a que se muestre y falla si lo hizo antes de que el módulo pintara su parte.

El servidor de las botellas, en un Postgres local (cómo levantarlo está en `../v256/LEEME.md`):

```
python3 pruebas/botellas_servidor.py                               # las reglas SQL (19)
CHROME=/opt/pw-browsers/chromium python3 pruebas/botellas_nube.py   # dos jugadores, dos dispositivos (20)
```

## Lo que no se pudo comprobar

- Celulares reales: todo se revisó en un navegador con pantalla de 390 px.
- Las botellas entre jugadores en producción: se probaron contra un Supabase de mentira con las reglas SQL de
  verdad. Hasta que JROV apruebe aplicar el SQL, en el sitio las botellas van con los habitantes.
- La dificultad del duelo con niños.

## Lo que quedó fuera

- El menú principal no se tocó (vive en `marco.*.js` y lo lleva la v27.0). Se entra por la Mochila, el Salón de
  juegos, el Centro de Mitopía, Ciudad Coralina, Expediciones, la Ayuda y el mapa del sitio.
- El duelo entre jugadores: hoy se juega contra los doce tenderos.
- Dibujos: los iconos de las familias son los del sitio; la escena del mar y la botella están hechas por código y
  son provisionales.
