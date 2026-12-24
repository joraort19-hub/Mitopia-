# Atuendos «ya puestos» (fase 2, v25.2)

JROV dibuja cada pieza sobre el maniquí común (fichas en `mitopia-v24/fichas-arte/atuendos-puestos/`, PNG de 2048, el doble del maniquí de 1024) en dos capas:
`<id>-d` (delante, va encima de la criatura) y `<id>-t` (detrás, va detrás de la cabeza).

> **v25.5.** La Corona de aurora boreal y el Sombrero de copa jardín secreto recibieron un dibujo nuevo de otro diseño
> (paquetes 5 y 6) y ya no usan estas capas: se visten con ese dibujo, como los demás accesorios. Salieron de `N26.json`,
> de la tabla `N26` de los motores y de `img/objetos/puestos/`; en la tabla MAPA de `integra.py` quedan solo como registro
> de lo que se integró en v25.2. Lo hace `herramientas/paquetes` (paso `accesorios`).

- `integra.py`: tabla MAPA (archivo de JROV → pieza), recorta cada capa por su silueta, la guarda en `img/objetos/puestos/<id>-d.webp` / `-t.webp`
  y escribe `N26.json`: por pieza `k` (c = cabeza, o = cara con dos ojos, m = monóculo), cajas `d`/`t` en unidades del maniquí,
  `p` (perfil de abajo de la capa delante en 40 franjas, para no tapar los ojos) y `e` (escala opcional; las gafas del visionario van a 0.72).
- `herramientas/mejoras/v252_motor.js` + `v252.py`: bloque `/*N26<*/` en los 4 motores. Envuelve `N25pon` solo para las piezas de N26:
  cabeza = coronilla del maniquí (512,185) sobre la coronilla de la especie, alto ajustado a la línea de los ojos, y se sube lo justo para
  tapar a lo más una décima parte de cada ojo; cara = punto medio de los ojos (462,420) con la distancia entre ojos como escala y el ángulo de los ojos;
  monóculo o especie de un ojo = ojo cercano (552,420). Las especies que miran a la derecha llevan el dibujo en espejo.
  La capa detrás se mete justo antes del cuerpo (envoltura de `N25fin`). Las reglas de pinceles (N25NO) siguen igual.
- `rev2.py especies salida sitio [tam]`: hoja de revisión especies × 15 columnas (SITIO=… para otra copia del sitio). `zoom.py`: ampliar celdas.
- Prueba: `herramientas/mejoras/v252_prueba.py` (15 comprobaciones).

Pieza nueva: agregarla a MAPA en `integra.py`, correr `integra.py`, luego `v252.py` y la prueba.
