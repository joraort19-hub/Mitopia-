# v24.7 · gráficos de interfaz de JROV y fluidez de las acciones

## Gráficos (carpeta `ui247/`)
- `corta.py` recorta las 50 hojas de «objetos-premium-y-faltantes» (repo privado de arte) en 145 piezas: 84 iconos a color, 14 escudos de antigüedad, marcos y medallas de logros, 5 rangos (con versión gris), 8 medallas del pasaporte, icono de la app y moneda MP. Hojas de 10 en cuadrícula 5×2; las de 4 y 7 por componentes.
- `assets.py` las deja en tamaño web (`img/ic/*.webp` 160 px, `img/ui/*.webp`, iconos 192/512/maskable/iPhone, `compartir.jpg`, que desde la v34.2 se arma en `../compartir`) y escribe `caja247.json` (dónde va el efecto y el listón dentro de cada pieza).
- `rev.py` arma hojas de revisión; `foto.py ancho 'pagina.html#selector'` toma capturas y lista errores de JS.
- `mejoras/v247.js|css|py`, `cierre247.py`; `tierras.py` paso 23.

## Fluidez de las acciones (`v247/acciones.py`)
`acciones.py ancho salida.json [patrón|lista,separada] [máx_botones]` toca hasta 8 botones por página (pestañas, filtros, comprar, alimentar, girar, abrir y cerrar ventanas) y mide: que el scroll no se mueva solo, que el botón tocado no se corra, que no haya corrimiento horizontal al abrir ventanas, que al volver a la misma página tras una acción quedes donde estabas, el CLS de la página a la que llegas y los errores de JS. Las tarjetitas de premio y la guía de Don Sabio se quitan antes de medir.

Qué encontró y cómo quedó:
1. El aviso de una acción (`#aviso`, «Foto guardada», «Compartir»…) se metía arriba de la página: en Chrome el ancla del scroll lo disimulaba pero el aviso quedaba fuera de la vista; en iPhone (sin ancla de scroll) era un brinco. Ahora, con la página ya visible, flota abajo (regla en `html.vivo247`, porque el portal reescribe la clase del aviso) y se va solo a los 6.5 s o al tocarlo.
2. Acciones que recargan la misma página (guardar ajustes, cocinar, colgar un listón, cambiar nombre, «me gusta»): v24.5 volvía a los mismos píxeles; si arriba aparecía algo nuevo quedabas corrido (44 px en el Gran Árbol). Ahora el ancla es el botón que tocaste (`__toque247`, guardado en `mitopia_pos246.__ult`) y `restaura()` lo busca por su texto dentro del mismo bloque.
3. «Acercar» en el mapa de la Isla hacía crecer el mapa 270 px en el celular y el botón se iba: ahora acerca dentro del mismo cuadro.
4. Ventana de temas: el foco vuelve al botón que la abrió sin mover la página.
5. De paso: la cocina podía dar Ambrosía (Manzana + Manzana) y los premios al azar (pesca, frutos, piñata, cofres, cosechas, encargos) podían dar Ambrosía o Néctar. Quedan fuera: solo se compran en el Bazar de Kiko.

Resultados: 193 acciones a 1280 y 193 a 390 sin brincos; saltos al cargar 131/131 a ambos anchos; «atrás» 10/10. Prueba: `mejoras/v247_prueba.py` (25).
