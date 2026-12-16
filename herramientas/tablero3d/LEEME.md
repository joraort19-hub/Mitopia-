# Gran Tablero 3D (v24.8)
Ilustración de JROV «tablero dados Mitopia 3D premium V3» (repo privado de arte, `tablero-3d/`), 2048×2048 → `img/tablero/gran-tablero-3d.webp`.
- Casillas: centro de cada disco dibujado, en `juegos3d/src/tablero/tablero.js` (`ANILLO_JROV`, `CENTRO_JROV`, 59 casillas). `rejilla.py x0 y0 x1 y1 salida.jpg` recorta con rejilla de coordenadas; `dibuja.py` pinta el camino numerado para revisarlo.
- Recorrido: SALIDA frente al castillo → Oasis → Coralina → Aurora → Draco → Caldera → Cempasúchil → Villa Dulce → arcoíris sobre el castillo → monedas → META bajo el Gran Árbol.
- Atajos: puente de piedra del desierto (12→57, pedido por JROV; solo con 6 exacto, `SEIS_JROV`), puente de cristal de hielo (21→25), vagoneta (31→38), puente de caramelo (45→54). Resbalones: oasis (8→5), estornudo del dragón (29→26).
- `previa.py` rehace `img/juegos/tablero*.webp`. `mejoras/v248.py` copia el motor recompilado y actualiza el manifiesto de `sw.js`.
