# v23.2 · Ruedas, regalo y cofres de JROV + revisión de coherencia

## Arte de JROV
Originales en la carpeta del proyecto `mitopia-v23/ruedas-regalo-cofre/` (REGALO ABIERTO/CERRADO, RUEDAS DE LA SUERTE, COFRE DEL TESORO ABIERTO/CERRADO).

1. `recorta.py` recorta regalos y cofres sin fondo (rembg isnet-anime) en `cut/`.
2. `ruedas1.py` separa las 5 ruedas de la hoja (`w-<tipo>.png`).
3. `ruedas2.py [tipo…]` parte cada rueda en **disco** (gira, sin números) y **marco** (fijo: aro, centro y flecha). Guarda la geometría en `ruedas.json`. Si cambias `R` de una rueda, actualiza su línea en `ruedas.js` (proporción, centro x, centro y, diámetro del disco = 2R/ancho, radio del centro = rh/R) y, para la Clásica, `RUEDA` en `herramientas/juegos3d/src/tablero/tablero.js`.
4. Se duplican con Real-ESRGAN (`realesr-animevideov3 -s 2`) en `x2/` y `exporta.py` escribe `img/ruedas`, `img/premios` y las baldosas `img/web/baldosa-*.webp`.

## Dónde se usa cada rueda
- Fantasía: rueda.html (Rueda del Gran Árbol).
- Dulce: rueda.html?en=dulce (Torre Dona, Villa Dulce).
- Neón: rueda.html?en=aurora (Carrito de la suerte, Aldea Aurora).
- Clásica: ruleta del Gran Tablero.
- VIP / Dorada: lista en img/ruedas para un lugar o evento futuro.
`ruedas.js` → `Rueda22.crea(el, tipo, etiquetas[12])` y `.gira(k, ms)`.

## Coherencia (tierras.py)
`tierras.py` se corre sobre la copia de portal.js de antes de v23.2 y aplica todo en orden:
las 28 regiones viejas (quitadas en v22.0) pasan a las 9 tierras (visitas `visTie`, estampa diaria por tierra, sorpresa escondida por tierra, pasaporte, medallas, mirador, álbum, recuerdos, llaves y cofres), diseños de tienda con vistas del arte de JROV, MP en todos los precios, cofre abierto al abrir uno en Curiosidades, rueda por lugar, moneda vectorial en las ruedas y pie v23.2.
`mp_html.py` cambia «N M» por «N MP» en las páginas fijas.

## Pruebas
- `tierras_prueba.py`: 22 comprobaciones (estampa, sorpresa, pasaporte 3/9, mirador, álbum, cofres, llaves, recuerdos, ruedas, regalo, portada, errores JS).
- `tab.py`: juega el Gran Tablero en modo demo y fotografía la ruleta y el cofre.
- `capturas.py`: capturas para JROV.
- `ruedas3_prueba.py` (v23.3): 29 comprobaciones de las tres ruedas con 3 vueltas al día cada una (contador, cuarta vuelta rechazada, Diarias).

## v23.3 · tres vueltas al día por rueda
- Paso 9 de `tierras.py`: `$rmax=3`, `$rk(en)` (arbol/dulce/aurora), `$rg(k)` vueltas usadas hoy, `$rn` nombres y enlaces.
- La partida guarda `c.clasico.ruedas = {d: fecha, n: {arbol, dulce, aurora}}`; `c.clasico.rueda` (marca vieja) se pone cuando el Gran Árbol llega a 3, para que lo viejo siga funcionando.
- Los premios se calculan en el navegador (no hay validación en el servidor): la tabla `Ta` es la misma para las tres ruedas.
