# Criaturas pintadas por JROV (v24.2)

Ilustraciones de la carpeta «GRÁFICOS MITOPIA / PERSONAJES» (pinceles Prehistoria, Faraónico, Navidad, Viejito y 18 sueltas).

1. `lista.py` → `lista.json` (archivo, especie, pincel). Los dragones verdes rechonchos son Gordis (sin especie todavía: no se usan); el dragón turquesa es Draco.
2. `seg.py` (BiRefNet, de 12 en 12 con `corre.sh`) → máscaras; `post.py` recorta fondo y letrero (tabla `CUT` para letreros pegados al pedestal).
3. Alineación con el dibujo base: `reg.py`/`reg2.py` (SIFT, si no IoU), `reg3.py` (SIFT relajado), `reg4/5/6.py` (por la cara) y, para 13 faraónicas sentadas, por los ojos a mano (`grid.py` + `ojosbase.py`). `ver.py`/`vercand.py` dibujan el contorno base encima para revisar.
4. `rect.py` → `n24p.json` (caja en unidades SVG y viewBox ampliado si el pedestal se sale) y `web/*.webp` → `img/especies/pintados/`.
5. `../espalda24/inject.py` mete `n242.js` en los 4 archivos del motor (se puede correr varias veces).
