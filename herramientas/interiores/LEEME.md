# Interiores y tenderos de la Isla (v22.7)

20 ilustraciones de interior + 20 tenderos de JROV, uno por edificio de la isla (tabla en `datos.py`:
id, página, archivos de JROV, nombre nuevo, nombre viejo, frases, texto alternativo).

- `limpia.py`: quita el logo de refresco de marca del refrigerador de la Tienda de Comida (interior y tendero) y escribe «Refrescos».
- `imagenes.py`: img/interiores/<id>-{640,1280,1920,2720} y img/tenderos22/<id>-{800,1600,2400} (webp + avif; el tendero no pasa del ancho original) y un retrato de 480.
- `integra.py`: en cada página pone `<figure class="escena22">` (interior) y cambia el bloque `.interior.tendero` por
  `.interior.int-foto` (cartel del tendero + «dice» con frases que rotan). Boutique-* y mercado-2/3 llevan solo el cartel.
  Parte de copias en /root/w/interiores/bak (efímero).
- `nombres.py`: cambia en todo el sitio Don Dublón→Don Oro, Chef Merengue→Pelusa Hada, Nébula→Kiko, Abuela Lanita→Celeste,
  (Maestro) Pincelín→Pincelito, Madame Mishi→Pelusi. Los nombres de edificios (Banco Dublón, Mercado de Doña Panela) se quedan.
- `css.py`: bloque «v22.7 · interiores» al final de portal.*.css.
- `ver.py 1440|390`: capturas de las 22 páginas.

- `extra.py` (v22.8): carteles de JROV para Rueda (Brinco), Adviento (Pipín) y las 4 aldeas; solo cartel, sin escena. En el del pan se cambió el costal «FLOJK» por «HARINA».
