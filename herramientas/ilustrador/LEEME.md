# El Ilustrador

Ilustraciones para Mitopía hechas con código, desde cero, con las de JROV como base: su luz, su contorno, sus colores y su manera
de componer. Nació en la v29.3 con las piezas de la Copa del Gran Árbol, en la v29.4 dibujó las 18 constelaciones y los seis frascos de
pociones que faltaban, en la v29.5 puso en pose a Los Diez, les talló su mesa y pintó el cartel de la Copa, en la v29.7 levantó cinco puestos de
mercado, pintó cuatro sorpresas y los nueve tesoros de los interiores, y completó doce objetos que venían cortados, en la v29.8 pintó el
paisaje de Trineo veloz y los seis iconos de talento, en la v29.9 pintó los 133 objetos que les faltaban a las nueve tierras, en la v30.0 los 120
dibujos de los detalles del mundo (copas, medallas de fama, cartas, fiestas, secretos, viajes, noches y postales), en la v30.1 las 19 curiosidades
que quedaban sueltas (`dibujos/curiosidades_de_*.py`), y sirve para lo que sigue pendiente (`../taller/datos/pendientes.json`).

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
| `estudio/ampliar.py` | De un dibujo chico de JROV a uno ocho veces más grande y sin fondo |
| `estudio/pares.py` | Remates para los objetos de JROV: el lado que se refleja, colores que se funden, caños, ruedas y copos |
| `estudio/personaje.py` | Un personaje en piezas que giran por sus coyunturas, y cómo pintar lo nuevo igual que él (`cel`, `tono`, `raya`, `bolas`) |

**Un personaje que JROV ya dibujó se pone en pose con su propio dibujo.** Sus 41 personajes están juntos en una hoja
(`PERSONAJES ALTERNOS` de su carpeta). `originales.py` saca de ahí al que toca, ocho veces más grande y recortado; su archivo en
`dibujos/` (`torito.py`, `cosmo.py`…) lo separa en piezas, las gira por sus coyunturas y pinta lo que la ficha pide de más: una regadera,
una avalancha, un libro. La cara, el pelo y las sombras siguen siendo las suyas.

**Una criatura sin original grande se calca** (`dibujos/avellana.py`): silueta, proporciones, sombras y pelo. De la pose
solo cambia lo que la ficha pide. Va con color plano y sombra de orilla limpia (`tinte`, `tono`), mechones afilados (`mechas`) y filo de
luz (`orilla_viva`), sin inflar las partes.

**Una constelación también se calca** (`dibujos/constelaciones.py`): toma el dibujo de su especie, lo pinta de noche con los azules y
violetas de las de JROV y pone encima las estrellas y las uniones de `datos/constelaciones.json`. `"piso": true` le quita la sombra del
suelo a la que la trae pintada. `pinta.py constelacion-<especie>`.

**Un objeto que venía cortado se completa** (`dibujos/espalda.py`, `alas*.py`, `mochilas.py`, `halo.py`): de lo que JROV pintó se conserva
todo, ampliado con `originales.py --objetos`; lo que faltaba se pinta debajo con `cel`, siguiendo sus mismas plumas, nervios o tornillos. La
unión va por una línea que ya estaba en su dibujo.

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

**Una criatura con oficio parte de su ficha de personaje** (`dibujos/viajeros.py`): `originales.py --fichas` la recorta con todo su tamaño, sin
ampliarla (`datos/fichas.json`), y la receta le pone lo que trae en las manos o a su lado. Los Mitpets no se visten. Las tierras de las
postales y de las noches especiales son las de JROV, enteras: `originales.py --tal-cual` (`datos/tal-cual.json`).

**Un icono** (`dibujos/talentos.py`) es un solo objeto con contorno grueso. Se mira primero a 18 píxeles, que es como más se usa.

**Los puestos de mercado son una familia** (`escenas/mercado.py` y `puesto_<tierra>.py`): la misma cámara, el mismo sol y el mismo tamaño de
base que el Puesto del Centro y el Bazar del Oasis, que son de JROV. Cada uno pone lo suyo: de qué está hecho, qué lo cubre y qué vende. La
mercancía va grande, porque en el mapa el puesto mide 190 píxeles. `pinta.py puesto-<tierra>`.

**Un lugar que JROV ya dibujó se cambia solo en lo que la ficha pide** (`escenas/vitrales*.py`). La Sala de los Vitrales conserva sus
vitrales, sus muros, su techo, el atril y las repisas; en vez de bancas y altar lleva el taller de la Maga Prisma. Los muebles se modelan
con la misma cámara de su dibujo (`vitrales_planos.py`: el punto de fuga y la altura de los ojos se midieron en su piso), y el corte entre
su piso y el nuevo sigue las juntas de las losas, así que no se ve. Los acertijos del lugar señalan cosas por su sitio: esas no se mueven.

| Archivo | Para qué |
|---|---|
| `escenas/modelo.py` | Formas, materiales, luces y la foto con sus capas |
| `escenas/bosque.py` | Troncos, corteza, musgo, follaje, helechos, flores, hongos y piedras |
| `escenas/acabado.py` | Pincel con rumbo, cerdas, tinta sacada de la forma (nunca del color) y ajuste de color |
| `escenas/enseres.py` | Lo que cuelga y adorna afuera: faroles, banderines, telas, cuerdas y enredaderas |
| `escenas/muebles.py` | Tablas, libreros, libros, frascos, cristales, asientos y telescopio |
| `escenas/mercado.py` | Lo que comparten los puestos: suelo, mostrador, toldo, canastas, costales, barriles, faroles, montones de fruta, cámara y luz |
| `escenas/puesto_<tierra>.py`, `puesto_acabado.py` | Los puestos de Villa Dulce, Aldea Aurora, Ciudad Coralina, Isla Draco y Ciudad de los Héroes, y la pintura final de los cinco |
| `escenas/estadio.py`, `estadio_acabado.py` | El Estadio por dentro y su pintura final |
| `escenas/edificio.py`, `edificio_acabado.py` | El Estadio por fuera, recortado, para el mapa del Centro |
| `escenas/vitrales_planos.py`, `vitrales.py`, `vitrales_acabado.py` | La Sala de los Vitrales: cámara, piso y vitrales; el taller; y todo junto con el dibujo de JROV |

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
abre como zip y se apunta a su carpeta `models` (`realesrgan-x4plus-anime` y `realesr-animevideov3-x2`, licencia BSD-3):

```
<ese python> -m pip download --no-deps realesrgan-ncnn-py -d <carpeta>
<ese python> herramientas/ilustrador/originales.py --hoja <la hoja> --modelos <carpeta>/…/models --arte <carpeta> [torito]
```

Para los objetos que se completan, la misma orden con `--objetos <carpeta con sus dibujos cortados>`; para las criaturas, con
`--fichas <carpeta con las fichas de cada especie>`; para las tierras y el mar del Mirador, `--tal-cual <la carpeta de JROV>`, sin modelos.

La Sala de los Vitrales pide el dibujo de JROV en `<carpeta>/originales/sala-de-los-vitrales.png`: es
`img/interiores/int-draco-capilla-de-los-vitrales-2688.avif` como estaba en la v29.5, guardado como PNG.

Los originales no se guardan en el repositorio: se vuelven a pintar iguales. `datos/dibujos.json` dice a dónde va cada uno y de qué tamaño.

## Para sumar un dibujo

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
python3 -I ../taller/aplica.py mando
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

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
  enredo. Su grupo se anota en `GRUPOS` de `mercado.py` y en `puesto_acabado.py`.
- Un coral, o cualquier cosa que se ramifica, se funde en una sola piel (`funde`): tubo por tubo se le ven las costuras.
- Muy bien: objetos, frascos, trofeos, madera, metal, cristal, hojas, telas, muebles y lugares.
- Una pieza se corta mirando el dibujo con su cuadrícula encima, y nunca por la línea: por dentro queda sin orilla y por fuera arrastra
  la del vecino. `entera` le quita las migajas. La unión se difumina solo donde los dos lados son del mismo color.
- Al girar una cabeza, la boca y los ojos cambian de humor: una sonrisa cerrada de cabeza parece tristeza (Cosmo la lleva abierta).
- La nieve, la espuma y el humo se pintan bulto por bulto, del más lejano al más cercano (`bolas`); transparentes parecen burbujas.
- Un cartel sale sin letras: el listón va liso y el texto lo escribe la página encima, para que se lea a cualquier tamaño.
- Lo que el sitio estira por partes (`border-image`) guarda lo redondo aparte: por eso el círculo de la mesa es otro dibujo.
- Muy bien también: personajes de JROV en pose, con alas, melena y telas. Sin probar: comida y multitudes.
- El blanco de los ojos se revisa sobre un fondo oscuro: al quitarle el papel a una criatura se puede ir con él, y sobre una página clara
  no se nota. Les pasó a siete especies y a 50 pinceles de disfraz, hasta la v30.0.
- El sitio de un dibujo se mide: la placa de un letrero, el primer renglón de un papel. Con esos números el texto cae adentro en cualquier
  pantalla, y `pruebas/detalles.cjs` lo vigila.
