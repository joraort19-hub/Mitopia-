# v24.6 · auditoría de saltos al cargar

`rebuild.sh` reconstruye el sitio completo (tierras.py + mejoras v236–v246 + cierres + build.py).

## Herramientas
- `saltos.py <ancho> <salida.json> [patrón] [lento=1]`: recorre todas las páginas con sesión iniciada, red lenta (120 ms, 400 KB/s) y CPU ×4. Hace una visita previa (para que los avisos de primera vez no cuenten) y luego mide:
  - **A** carga desde arriba: CLS total y que el scroll no se mueva solo.
  - **B** baja a media página y recarga: el elemento que estaba en pantalla debe quedar en el mismo lugar (±8 px), sin brincos visibles (muestra cada 30 ms) y sin CLS.
- `atras.py <ancho> páginas…`: baja a media página, va a otra y regresa con «atrás».
- `sondaY.py <página> <ancho> <y>`: línea de tiempo de scrollY/alto/visible, llamadas a scrollTo y cada layout-shift con su rectángulo; al final lista qué cambió de alto después de revelar.
- `difalto.py <página> <ancho> [n]`: carga n veces y muestra qué partes cambian de alto entre visitas (contenido que cambia por diseño: dicho del tendero, vendedor ambulante, Don Sabio).
- `sinjs.py <página> <ancho>`: compara el primer dibujo (sin portal.js) con el final.

## Causas encontradas y cómo se corrigieron
1. El navegador restauraba la posición antes de que la página estuviera completa (con la barra y el lateral invisibles): `history.scrollRestoration="manual"`; al salir se guarda en `sessionStorage.mitopia_pos246` la posición y el elemento que estaba a media pantalla; al recargar o volver, el portal la pone justo antes de revelar (`restaura` en v245.js), anclada a ese elemento si arriba cambió algo.
2. El revelado (`listo` en v245.js) espera letras, el catálogo de objetos (`h.__cat`, puestos y tiendas) y a que el acomodo deje de cambiar (máx. 2.4 s; pref.js revela a los 3.2 s pase lo que pase).
3. `content-visibility:auto` en `.tarjeta`, `.noticia`, `.medalla`, `#records-dyn .caja` y la enciclopedia dibujaba lo de fuera de pantalla con un alto inventado (176–420 px): ahora `visible` (v246.css).
4. Colorear: el dibujo va en un cuadro fijo `.col-caja` (tierras.py paso 22 + v246.css).
5. Barra de cuenta con alto fijo mientras carga, y en ≥1100 px `grid-template-rows:auto auto auto 1fr auto` para que el estandarte no se estire mientras la página llega a medias.
