# Capa de ojos (v22.3)

Con los pinceles, el motor recolorea toda la ilustración por luminancia y los ojos se perdían (ojos rojos, negros o deslavados). Ahora cada especie tiene `img/especies/<id>-ojos.webp`: la misma ilustración con solo los ojos visibles, que el motor dibuja encima del recoloreo y debajo de los adornos del pincel (parche de pirata, etc.).

- `grilla.py`: hojas con cuadrícula de la cabeza de cada especie para medir los ojos.
- `capa.py`: elipses medidas a mano (`E`) + ajuste al contorno del ojo; escribe las capas en `out/` y una hoja de prueba con el cuerpo en rojo.
- `parche.py`: inserta la capa en `motor/arte-w.js`, `arte.html`, `juegos.html`, `motor.html` (función N22svg).
- `prueba.py especies pinceles salida.png`: dibuja con el motor real.
- `blancos.py` (v30.0): devuelve el blanco que el recorte dejó hueco en siete especies (dibujo, capa de ojos y tiras de `criaturas/`) y en 50 pinceles de disfraz (`huecos.json`). Se puede repetir: lo lleno no se toca.
Para una especie nueva: agregar sus elipses a `E`, correr `capa.py` y copiar `out/<id>-ojos.webp` a `img/especies/`.
