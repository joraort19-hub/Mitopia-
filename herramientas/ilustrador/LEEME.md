# El Ilustrador

Lleva a Mitopía las ilustraciones que faltan, de dos maneras:

- **Las que dibuja JROV** (`recorta.py` y `datos/de-jrov.json`): llegan sobre papel crema; se les quita el papel y se mandan a su lugar.
- **Las que se pintan con código** (`pinta.py`), con las suyas como base: su luz, su contorno, sus colores y su manera de componer.

**Lo de JROV manda.** Cuando dibuja algo que estaba pintado con código y queda mejor, su dibujo toma el lugar y la receta se borra. Así
salieron en la v30.3 unas noventa piezas (los premios, el vínculo, la fama, las fiestas, ocho de Los Diez, los puestos y 24 objetos) y en la
v30.4, la Sala de los Vitrales y la Mesa Raíz.

## De un dibujo de JROV al sitio

`datos/de-jrov.json` dice de qué archivo suyo sale cada original y con qué ayuda: `tapa` (un hueco que no se abre), `abre` (uno que sí),
`macizo`, `suelo`, `parte` (solo un trozo de la lámina), `borra`, `sueltos` (cuánto mide lo más chico que se queda), `rayos` y `renglones`.
Además: `noche` (el centro de un cielo oscuro que se desvanece en redondo), `cuadro` (uno solo de una hoja con varios; se amplía, y por eso
pide `--modelos`) y `manchas` (los números de guía de un acomodo, que `remienda.py` cambia por un pedazo del mismo dibujo).
`recorta.py` explica cómo distingue el papel del dibujo.

```
<ese python> herramientas/ilustrador/recorta.py --jrov <la carpeta de JROV> --arte <carpeta> [premio-podio.png]
```

1. Mira el dibujo junto al que ya está en el sitio. Solo lo reemplaza si se ve mejor; si están iguales, se queda el que funciona.
2. Anota de dónde sale en `datos/de-jrov.json` y adónde va en `datos/dibujos.json` o en su familia de `datos/detalles.json`, sin receta.
3. Mira el recorte al 100 % sobre fondo claro y oscuro: sin halo, sin huecos tapados y sin nada cortado.
4. Borra la receta que hacía ese dibujo y lo que solo ella usaba.

**Un lugar entero** no lleva transparencia: `escena.py`, con las mismas carpetas, le quita el marco a su lámina y la amplía
(`datos/escenas.json`). Si la historia del lugar nombra algo que el dibujo nuevo no trae, `pega` lo toma del anterior: la Sala de los
Vitrales conserva el dragón tallado de su atril, porque ahí se abre su secreto. Los acertijos señalan cosas por su sitio: hay que revisar
que ahí sigan (`datos` de `../secretos`) y volver a sacar su recuerdo (`../secretos/aplica.py dibujos`).

**Una escena para fondo de pantalla** va entera a `foto.html?hoja=fondos`: se anota en `datos/fondos.json` y se corre el paso `fondos --jrov <su carpeta>`.

## Cómo se pinta

Las piezas y las criaturas salen de `estudio/`, un taller de dibujo escrito para esto. Cada forma sigue los mismos cinco pasos:

| Paso | Qué hace |
|---|---|
| 1. Trazo | Una curva suave por unos cuantos puntos; hace esquina solo donde se le pide |
| 2. Volumen | La forma sabe hacia dónde mira cada parte: inflada, plana con canto, tubo o torneada |
| 3. Luz | Viene de arriba a la izquierda y cae en pocos valores limpios, de la sombra a la luz de su materia (`MATERIAS`) |
| 4. Sombra propia | Cada parte oscurece un poco lo que tiene debajo: así se nota que se tocan |
| 5. Tinta | Línea café, más gruesa del lado de la sombra y afilada en las puntas |

| Archivo | Para qué |
|---|---|
| `estudio/lamina.py` | La mesa de dibujo: colores, curvas, materias y la clase `Lamina` |
| `estudio/naturaleza.py` | Hojas, ramas, corteza, musgo, piedras y pasto |
| `estudio/orfebre.py` | Piezas torneadas, gemas, grabado, filigrana, cordones y tubos que se cruzan de verdad |
| `estudio/vidrio.py` | Frascos de cualquier silueta: pared gruesa, líquido, burbujas, bocas, tapones, cinchos, conchas, perlas y espuma |
| `estudio/adornos.py` | Lo que visten los frascos: moños de cordel, red, dijes, cadenas, talavera, velitas y pan de muerto |
| `estudio/flores.py` | Cempasúchil pétalo por pétalo y el pincel de muchas formas a la vez |
| `estudio/materiales.py` | Materias que no son madera, hoja ni metal: telas, lana, papel, dulce, carbón y plumas |
| `estudio/dulceria.py` | Repostería: chispitas, crema batida, cerezas, bastones, gomitas, donas, ositos y masa horneada |
| `estudio/plumas.py` | Plumas con su cañón, alitas por capas y penachos |
| `estudio/invierno.py` | Copos, nieve que se acumula, carámbanos, pelusa y números |
| `estudio/mar.py` | Coral, estrellas, caracoles, algas, burbujas, escamas, valvas y peces |
| `estudio/mecanica.py` | Engranes, tuercas, manómetros, válvulas, caños, faroles, cuarzos y vapor |
| `estudio/espacio.py` | Muebles y edificios en tres cuartos: ancho, fondo y alto que se proyectan a la lámina |
| `estudio/panorama.py`, `rincones.py` | Vistas anchas con las nueve tierras a la hora que pide la escena, y el pedacito de suelo donde pasa una viñeta |
| `estudio/ampliar.py` | De un dibujo chico de JROV a uno ocho veces más grande y sin fondo |
| `estudio/personaje.py` | Un personaje en piezas que giran por sus coyunturas, y cómo pintar lo nuevo igual que él (`cel`, `tono`, `raya`, `bolas`) |

**Un personaje que JROV ya dibujó se pone en pose con su propio dibujo.** Sus 41 personajes están juntos en una hoja
(`PERSONAJES ALTERNOS` de su carpeta). `originales.py` saca de ahí al que toca, ocho veces más grande y recortado; su archivo en
`dibujos/` (`mechas.py`, `remiendo.py`) lo separa en piezas, las gira por sus coyunturas y pinta lo que la ficha pide de más: una
avalancha, unas cartas. La cara, el pelo y las sombras siguen siendo las suyas.

**Una constelación se calca** (`dibujos/constelaciones.py`): toma el dibujo de su especie, lo pinta de noche con los azules y
violetas de las de JROV y pone encima las estrellas y las uniones de `datos/constelaciones.json`. `"piso": true` le quita la sombra del
suelo a la que la trae pintada. `pinta.py constelacion-<especie>`.

**Un lugar se modela con volumen y sol** (`escenas/`, con Blender sin ventana) y después se pasa a pincel y tinta. Así salió el Estadio:
JROV comparó las dos versiones y eligió esta, por su luz y su profundidad.

**Las piezas de un juego de teatro de papel** (`dibujos/trineo*.py`) se pintan sueltas y de frente, cada una con su montoncito de nieve para
que se paren en el suelo. Los telones (`sierra`, `bosque`) se repiten en espejo, así que sus dos orillas acaban igual; el suelo se repite
por los cuatro lados. No van al sitio con `aplica.py`: la orilla de papel y la medida se las pone `../juegos3d/teatro/arma.py`.

**Los objetos de las tierras** (`dibujos/objetos_*.py`) van por tierra y por tamaño: lo que se lleva puesto o en la mano, lo de mesa y lo de
casa. `datos/objetos.json` dice qué función pinta cada uno; su nombre, su historia y su precio están en `../ilustraciones/datos/objetos.json`
y su familia, en `../sin-cuarto/datos/objetos.json`. Se piden como `objeto-<id>` y los lleva al sitio `../ilustraciones`.

**Los detalles del mundo van por familias** (`datos/detalles.json` y `familias.py`): los que salen del mismo archivo de `dibujos/`, al mismo
ancho y a la misma carpeta del sitio se anotan juntos, y ahí mismo dice qué función pinta cada uno y de qué dibujos de JROV parte. `chicos`
saca además copias menores, con su medida en el nombre. Quién pone cada uno en su página es el portal (`../portal/src`: `estampa` y
`escena`, de `nucleo/dibujos.js`); sus estilos son `recursos/detalles.css`, que coloca el paso `detalles`.

**Una criatura con oficio parte de su ficha de personaje** (`dibujos/viajeros_de_*.py`): `originales.py --fichas` la recorta con todo su tamaño, sin
ampliarla (`datos/fichas.json`), y la receta le pone lo que trae en las manos o a su lado. Los Mitpets no se visten. Las tierras de las
postales y de las noches especiales son las de JROV, enteras: `originales.py --tal-cual` (`datos/tal-cual.json`).

| Archivo | Para qué |
|---|---|
| `escenas/modelo.py` | Formas, materiales, luces y la foto con sus capas |
| `escenas/bosque.py` | Troncos, corteza, musgo, follaje, helechos, flores, hongos y piedras |
| `escenas/acabado.py` | Pincel con rumbo, cerdas, tinta sacada de la forma (nunca del color) y ajuste de color |
| `escenas/enseres.py` | Lo que cuelga y adorna afuera: faroles, banderines, telas, cuerdas y enredaderas |
| `escenas/estadio.py`, `estadio_acabado.py` | El Estadio por dentro y su pintura final |

## Cómo se usa

Necesita Python 3.13 con `estudio/requirements.txt` y, para los lugares, también `escenas/requirements.txt`. Una pieza en grande tarda
unos 15 segundos y un lugar, varios minutos.

```
<ese python> herramientas/ilustrador/pinta.py corona --arte <carpeta> --ancho 500     # boceto, para la composición
<ese python> herramientas/ilustrador/pinta.py corona --arte <carpeta>                 # el original en grande
<ese python> herramientas/ilustrador/mide.py --arte <carpeta>                         # margen, centro, piezas sueltas, luz, color y línea
python3 -I herramientas/ilustrador/aplica.py dibujos --arte <carpeta> [--solo corona]
```

Antes de pintar una pose hay que sacar a su personaje de la hoja. Los modelos que amplían vienen dentro de otro paquete; se baja, se
abre como zip y se apunta a su carpeta `models` (`realesrgan-x4plus-anime` y `realesr-animevideov3-x2`, licencia BSD-3). El paquete no
se instala, así que da igual para qué sistema y qué Python sea:

```
<ese python> -m pip download --no-deps --only-binary=:all: --python-version 3.10 --platform win_amd64 realesrgan-ncnn-py -d <carpeta>
<ese python> herramientas/ilustrador/originales.py --hoja <la hoja> --modelos <carpeta>/…/models --arte <carpeta> [mechas]
```

Para las criaturas, la misma orden con `--fichas <carpeta con las fichas de cada especie>`; para las tierras y el mar del Mirador, `--tal-cual <la carpeta de JROV>`, sin modelos.

Los originales no se guardan en el repositorio: se vuelven a recortar o a pintar iguales. `datos/dibujos.json` dice a dónde va cada uno y de qué tamaño.

## Para pintar uno con código

1. Lee su ficha y mira tres dibujos de JROV de la misma familia. Lo que él ya dibujó se respeta: no se inventa otra versión.
2. Dibújalo en `dibujos/`, saca bocetos hasta que la silueta se entienda a 64 píxeles y pinta en grande.
3. Míralo al 100 %, unión por unión, junto a los suyos. Si no llega a su nivel, no entra.
4. Su receta va en `pinta.py`, su destino en `datos/dibujos.json` (o los dos, en su familia de `datos/detalles.json`), y su pieza sale de `../taller/datos/pendientes.json`
   (después, el paso `mando` del taller).
5. La pose de cada uno de Los Diez se llama `img/duelo/pose-<clave>.webp`. Quien entre a la Copa necesita la suya.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py dibujos --arte <carpeta>
python3 -I aplica.py nitidez
python3 -I ../ilustraciones/aplica.py objetos --arte <carpeta>   # si entraron objetos; los demás pasos que siguen, en ../sin-cuarto/LEEME.md
python3 -I ../juegos3d/teatro/arma.py trineo --arte <carpeta>
python3 ../juegos3d/build.py                                   # si cambió algo de los juegos
python3 -I ../copa/aplica.py modulos
python3 -I ../tesoros/aplica.py modulos
python3 -I ../secretos/aplica.py modulos
python3 -I ../ilustraciones/aplica.py dibujos
(cd ../portal && npm run arma)
python3 -I aplica.py detalles
python3 -I aplica.py fondos
python3 -I ../taller/aplica.py mando
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

## Un tema pieza por pieza

JROV dibuja un tema del portal en unas doce hojas: fondo, estandarte (y el de celular), textura, marco grande, marco chico, tarjeta del
Mitpet, botones, menú, letreros y la escena de estreno. En la v34.0 sumó, para el cine, las maquinitas y los globos, una segunda tanda: su noche, el
escenario del telón, el emblema, el marco del retrato, el estampado, los medidores, los iconos, los ánimos y los listones o las luces. De
ahí a verlo puesto:

1. Las medidas, en `datos/temas/<clave>.json`: de qué hoja sale cada pieza, su caja, sus puntas o sus esquinas y cuánto mide en la
   página. `temas.py` explica cada dato. Se miden sobre el dibujo a tamaño real, no a ojo.
2. `cose.py --jrov <su carpeta>` corta las piezas a `img/temas/<clave>/`. `costuras.py` busca en su propio dibujo un tramo que empate
   consigo mismo: por eso un botón crece sin deformar sus puntas y sin que se le note la unión. Con `--solo cine/menu` va una sola.
3. `recursos/temas/<clave>.css`: sus colores, su letra y dónde caen las cosas en su tarjeta. `recursos/temas/montaje.css` es igual para
   todos: ahí se dice qué pieza viste cada parte del portal. `acabados.css` viste lo de la segunda tanda y solo entra en el tema que trae
   `escenario`; una pieza que falte deja las cosas como las dejó el montaje.
4. `python3 -I aplica.py temas` arma `piel-<clave>.css`, que solo se pide cuando ese tema está puesto.
5. `node vista.cjs <carpeta>` y `cose.py --vistas <carpeta>`: su miniatura para el selector.
6. Su alta en la lista de temas: `../pieles/LEEME.md`. Para ponerlo a todos desde el Centro de mando, también en `mitopia_es_tema()`.

- **Los marcos no van sobre los mapas ni sobre los interiores**: JROV pidió que nada tape los lugares (30 de diciembre).
- Una pieza lisa (`liso`) no se repite: se promedia. Repetir el grano del papel hace rayas.
- Si lo que se repite no empata (focos, puntadas, mimbre), se mueve el corte hasta que caiga entre dos.
- El color del botón dice qué hace, igual que en los demás temas: verde compra, azul lleva a otro lado, rojo mima, crema es otra opción.
- Donde un botón queda en puro icono (celular) no cabe la pieza: va liso, con los colores del tema.
- Con «Alto contraste» solo se quedan el estandarte y los colores.
- Con «Alto contraste» el encabezado va sobre el fondo del tema y no sobre su barra: por eso su letra es negra, o blanca de noche
  (`../pieles/recursos/piezas.pieles.css`).
- Falta por dibujar, y mientras usan los de siempre: los dibujos de estado y los punteros de los cuatro, y la segunda tanda de Retazos.

## Cómo se prueba

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
node pruebas/detalles.cjs                            # cada detalle del mundo en su lugar, en computadora y celular
node ../ilustraciones/pruebas/completas.cjs          # que nada salga cortado, en computadora y celular
```

## Lo que ya sabemos

- **Nada flota y nada atraviesa** (regla de JROV, 29 de diciembre): toda hoja sale de una rama, toda rama de otra más gruesa, y lo
  que cuelga se amarra de algo. Un brazo y su mano son una sola forma, no dos encimadas, y mide
  lo que en el dibujo original.
- Lo que nace de otra cosa se pinta antes que ella, para que la de adelante tape el arranque. Si va encima, se funde con `nace`.
- La rama se adelgaza hasta ser el rabo de su última hoja (`ramita`): sin escalón.
- Las tres copas usan la misma escala y el mismo centro (`FAMILIA`).
- Una botella acostada se dibuja parada sobre la misma mesa puesta de canto (`acostada`): así la luz sigue llegando de arriba a la izquierda.
- Los frascos de JROV llevan cordel con moño, no un nudo suelto (`lazada`), y su tapón se mete en la boca: lo de adentro lo tapa el labio.
- Una línea del mismo grueso en una punta delgada la vuelve un borrón: la tinta se adelgaza con la forma.
- Lo que se repite mucho y es delgado (red, estrías de una columna, pliegues de una cortina) va sin tinta por dentro: con ella se vuelve un
  enredo.
- Un coral, o cualquier cosa que se ramifica, se funde en una sola piel (`funde`): tubo por tubo se le ven las costuras.
- Muy bien: objetos, frascos, trofeos, madera, metal, cristal, hojas, telas, muebles y lugares.
- Una pieza se corta mirando el dibujo con su cuadrícula encima, y nunca por la línea: por dentro queda sin orilla y por fuera arrastra
  la del vecino. `entera` le quita las migajas. La unión se difumina solo donde los dos lados son del mismo color.
- Al girar una cabeza, la boca y los ojos cambian de humor: una sonrisa cerrada de cabeza parece tristeza.
- La nieve, la espuma y el humo se pintan bulto por bulto, del más lejano al más cercano (`bolas`); transparentes parecen burbujas.
- Un cartel sale sin letras: el listón va liso y el texto lo escribe la página encima, para que se lea a cualquier tamaño.
- Un tablero con ventanas (el de la Copa, la Mesa Raíz) se pone entero y lo de adentro se mide con su ancho (`cqw`): nada se estira por partes.
- Muy bien también: personajes de JROV en pose y telas.
- El blanco de los ojos se revisa sobre un fondo oscuro: al quitarle el papel a una criatura se puede ir con él, y sobre una página clara
  no se nota. Les pasó a siete especies y a 50 pinceles de disfraz, hasta la v30.0.
- Un icono se mira primero a 30 píxeles, que es como más se usa.
- El sitio de un dibujo se mide: el tablado de un podio, el primer renglón de un papel. Con esos números el texto cae adentro en cualquier
  pantalla, y `pruebas/detalles.cjs` lo vigila.
