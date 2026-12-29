# El Ilustrador

Ilustraciones para Mitopía hechas con código, desde cero, con las de JROV como base: su luz, su contorno, sus colores y su manera
de componer. Nació en la v29.3 con las piezas de la Copa del Gran Árbol y sirve para las que faltan (`../taller/datos/pendientes.json`).

## Cómo se pinta

| Paso | Qué hace | Dónde |
|---|---|---|
| 1. Modelar | La pieza se construye con volumen: madera, metal, cristal, hojas y pasto, cada uno con su material | `dibujos/<pieza>.py`, con `estudio/comun.py` y `estudio/bosque.py` |
| 2. Iluminar | Luz cálida arriba a la izquierda y rebote violeta por detrás, como en los dibujos de JROV | igual |
| 3. Pasar el pincel | La foto se vuelve pintura: manchas con dirección, cerdas y sombras hacia el violeta | `estudio/acabado.py`, desde `dibujos/*_acabado.py` |
| 4. Entintar | La línea sale de una segunda foto que solo guarda formas y profundidad: queda limpia aunque haya vidrio o pelo | `tinta` y `silueta`, en `acabado.py` |

Las criaturas van por otro camino (`estudio/personaje.py`): se calca el dibujo de JROV, cada parte se infla como un cojín para que la
luz le dé vuelta y el pelo se pinta mechón por mechón siguiendo el cuerpo.

## Cómo se usa

Necesita Python 3.13 con `estudio/requirements.txt` (Blender va incluido, sin ventana). Pintar en grande tarda de uno a siete minutos por pieza.

```
<ese python> herramientas/ilustrador/pinta.py corona --arte <carpeta> --boceto     # chico y en segundos, para la composición
<ese python> herramientas/ilustrador/pinta.py corona --arte <carpeta>              # el original en grande
python3 -I herramientas/ilustrador/aplica.py dibujos --arte <carpeta> [--solo corona]
```

Los originales no se guardan en el repositorio: se vuelven a pintar iguales. `datos/dibujos.json` dice a dónde va cada uno y de qué tamaño.

## Para sumar un dibujo

1. Lee su ficha y mira tres dibujos de JROV de la misma familia. Lo que él ya dibujó se respeta: no se inventa otra versión.
2. Modélalo en `dibujos/`, saca bocetos hasta que la silueta se entienda a 64 píxeles y pinta en grande.
3. Míralo al 100 % junto a los suyos. Si no llega a su nivel, no entra.
4. Su receta va en `pinta.py`, su destino en `datos/dibujos.json`, y su pieza sale de `../taller/datos/pendientes.json`
   (después, el paso `mando` del taller).
5. Una pose de Los Diez se enciende con `"pose": true` en `../copa/datos/combatientes.json` y se llama `img/duelo/pose-<clave>.webp`.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py dibujos --arte <carpeta>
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

- Muy bien: objetos, frascos, trofeos, madera, metal, cristal, hojas y telas.
- Bien, de uno en uno: lugares (vigilar que las plantas no se vean de plástico) y criaturas que JROV ya dibujó.
- Sin probar: alas, capas de tela larga y comida.
- La línea nunca se saca del color: con vidrio o pelo sale sucia. Siempre de la segunda foto (`foto_lineas`).
- El oro necesita `metal` entre .7 y .8. Con 1.0 refleja el fondo y sale café.
- Las gemas, sin capa de barniz: con ella reflejan el estudio y pierden el color.
