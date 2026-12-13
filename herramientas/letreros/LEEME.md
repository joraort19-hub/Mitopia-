# Letreros de los mapas (v22.6)

Al pasar el cursor, tocar o enfocar un lugar de un mapa (mapa, isla, 8 ciudades, 4 aldeas) solo se ilumina
el contorno de su letrero pintado. Ya no hay brillo de silueta (img/brillo se quitó), ni globo azul `.etq`,
ni `title` en las `<area>`.

- Cada `<area>` lleva `data-etq="x|y|ancho|alto|radio"` en coordenadas `data-w` (960 de ancho).
  Las áreas que SON el letrero llevan `data-rotulo` (sin estrellita encima).
- `portal.js` → `gn()`: crea un `span.luz` por lugar (agrupado por `alt`) y le pone `.on`.
  Lugares sin letrero pintado (Globo, Museo, Río… de la isla) usan `span.luz.flota` con el nombre;
  `PF()` lo acomoda arriba, abajo, a los lados o al centro, el lugar que menos tape otros letreros.
- `cajas.py` saca las cajas: ciudades = primer rect de cada grupo; isla = cajas.json de isla22 emparejadas por texto;
  mapa = mapa-placas.json (placas de central/retoca.py) y rects de las aldeas; aldeas = cintas medidas a mano.
- `aplica.py` parte de copias en /root/w/etq/bak (efímero): si se cambian las áreas, volver a correr cajas.py y adaptar.
- Pruebas: prueba.py (cursor), flota.py (lugares sin letrero en 1440 y 390), toque.py (toque en iPhone 13 + noche), todas.py (todas encendidas).
- Si cambia el arte de un mapa hay que volver a medir sus letreros.
