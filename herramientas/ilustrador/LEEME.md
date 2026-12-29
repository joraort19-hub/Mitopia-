# El Ilustrador

Ilustraciones para Mitopía hechas con código, desde cero, con las de JROV como base: su luz, su contorno, sus colores y su manera
de componer. Nació en la v29.3 con las piezas de la Copa del Gran Árbol, en la v29.4 dibujó las 18 constelaciones y los seis frascos de
pociones que faltaban, y sirve para lo que sigue pendiente (`../taller/datos/pendientes.json`).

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

**Una criatura que JROV ya dibujó se calca de su original** (`dibujos/avellana.py`): silueta, proporciones, sombras y pelo. De la pose
solo cambia lo que la ficha pide. Va con color plano y sombra de orilla limpia (`tinte`, `tono`), mechones afilados (`mechas`) y filo de
luz (`orilla_viva`), sin inflar las partes.

**Una constelación también se calca** (`dibujos/constelaciones.py`): toma el dibujo de su especie, lo pinta de noche con los azules y
violetas de las de JROV y pone encima las estrellas y las uniones de `datos/constelaciones.json`. `"piso": true` le quita la sombra del
suelo a la que la trae pintada. `pinta.py constelacion-<especie>`.

**Un lugar se modela con volumen y sol** (`escenas/`, con Blender sin ventana) y después se pasa a pincel y tinta. Así salió el Estadio:
JROV comparó las dos versiones y eligió esta, por su luz y su profundidad.

| Archivo | Para qué |
|---|---|
| `escenas/modelo.py` | Formas, materiales, luces y la foto con sus capas |
| `escenas/bosque.py` | Troncos, corteza, musgo, follaje, helechos, flores, hongos y piedras |
| `escenas/acabado.py` | Pincel con rumbo, cerdas, tinta sacada de la forma (nunca del color) y ajuste de color |
| `escenas/estadio.py`, `estadio_acabado.py` | El lugar y su pintura final |

## Cómo se usa

Necesita Python 3.13 con `estudio/requirements.txt` y, para los lugares, también `escenas/requirements.txt`. Una pieza en grande tarda
unos 15 segundos y un lugar, varios minutos.

```
<ese python> herramientas/ilustrador/pinta.py corona --arte <carpeta> --ancho 500     # boceto, para la composición
<ese python> herramientas/ilustrador/pinta.py corona --arte <carpeta>                 # el original en grande
<ese python> herramientas/ilustrador/mide.py --arte <carpeta>                         # margen, centro, piezas sueltas, luz, color y línea
python3 -I herramientas/ilustrador/aplica.py dibujos --arte <carpeta> [--solo corona]
```

Los originales no se guardan en el repositorio: se vuelven a pintar iguales. `datos/dibujos.json` dice a dónde va cada uno y de qué tamaño.

## Para sumar un dibujo

1. Lee su ficha y mira tres dibujos de JROV de la misma familia. Lo que él ya dibujó se respeta: no se inventa otra versión.
2. Dibújalo en `dibujos/`, saca bocetos hasta que la silueta se entienda a 64 píxeles y pinta en grande.
3. Míralo al 100 %, unión por unión, junto a los suyos. Si no llega a su nivel, no entra.
4. Su receta va en `pinta.py`, su destino en `datos/dibujos.json`, y su pieza sale de `../taller/datos/pendientes.json`
   (después, el paso `mando` del taller).
5. Una pose de Los Diez se enciende con `"pose": true` en `../copa/datos/combatientes.json` y se llama `img/duelo/pose-<clave>.webp`.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py dibujos --arte <carpeta>
python3 -I aplica.py nitidez
python3 -I ../copa/aplica.py modulos
python3 -I ../tesoros/aplica.py modulos
(cd ../portal && npm run arma)
python3 -I ../taller/aplica.py mando
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

## Cómo se prueba

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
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
- Muy bien: objetos, frascos, trofeos, madera, metal, cristal, hojas, telas, muebles y lugares.
- Bien, de una en una y calcadas: criaturas que JROV ya dibujó. Sin probar: alas, capas largas y comida.
