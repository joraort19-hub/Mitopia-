# v22.5 · Fondo Mitopía Central y nitidez 2x/3x

- `audita.py ANCHO ALTO DPR salida.json`: mide en las 139 páginas cada imagen y fondo CSS contra su tamaño en pantalla × DPR (ratio < 1 = se ve borrosa). Ojo: en fondos con image-set lista todas las opciones; para saber cuál se descarga usar `cargado.py`.
- Ampliación: Real-ESRGAN ncnn (github.com/xinntao/Real-ESRGAN, release v0.2.5.0) con Vulkan por CPU (`apt install mesa-vulkan-drivers`). Fondo, objetos, recortes de especies, tenderos y vistas de juegos: `realesr-animevideov3 -s 2` (`cola.sh`).
- `fondo.py`: amplía al doble el mapa del mundo (`img/mapa-central-2x.webp`) y lo deja en img/fondo/central-3840.webp. Las que baja la gente (`lados-*`) salen de ahí: se borran y `../puertas-abiertas/aplica.py peso` las vuelve a sacar.
- `criaturas2x.py`: especies (arte 2×, capa de ojos, avatar 320 px), tiras b-/m-/e- a 480 px por cuadro. Las hojas usan background-size en %, así que el CSS no cambia.
- `integra.py obj|ten|web`: pasa las salidas al sitio con el mismo nombre (objetos y tenderos 2×, baldosas y andar 3×).
- El fondo solo se ve a los lados del sitio, en pantallas anchas: bloque «fondo» de portal.*.css (`../puertas-abiertas/recursos/fondo.css`).
- Íconos pixel art (img/web i-, b-, moneda, regalo…) usan image-rendering:pixelated.
- Retratos de criatura del portal: 640 y 192 px (antes 320 y 96), caché en IndexedDB `mitopia_arte2`.
