# Los secretos de los interiores (v27.3)

JROV pidió el 27 de diciembre de 2026 que las ilustraciones de los interiores tuvieran un propósito: una mini historia
en cada lugar, secretos que se descubren con acertijos y regalos exclusivos con lógica, «sin llegar a algo como un
juego». Aquí está cómo quedó y cómo se cambia.

Cada interior ilustrado (89: 20 edificios del Centro, 8 lugares más del Centro y 61 de las otras ocho tierras) invita a
explorarlo. La invitación abre el **mirador**: la ilustración en grande, la leyenda del lugar y un acertijo de cuatro
versos que describe un detalle del dibujo. Al tocarlo se cuenta el secreto y el lugar da un **recuerdo** que solo existe
ahí. Con todos los de una tierra se cuenta el final de su historia y se gana su **tesoro**; con las nueve, el epílogo.

| Dónde | Qué hay | Módulo |
|---|---|---|
| Cada interior, y las postales del Río y la Orilla | «Aquí hay un secreto» sobre la ilustración | `entrada.js` |
| El mirador, a pantalla completa | historia, acertijo, pistas, curiosidades y hallazgo | `mirador.js` |
| `secretos.html`, el Álbum de secretos | los recuerdos por tierra, los que faltan y los finales | `album.js` |
| El Cuarto | la repisa de los tesoros y los recuerdos en la pared | `repisa.js` |
| Mundo vivo | diez títulos nuevos para elegir | el bloque del portal |

## Cómo está ordenado

```
aplica.py            único punto de entrada: python3 -I aplica.py <paso> [--sitio <raíz>] [opciones]
cambios/             un módulo por paso; cada uno explica arriba qué cambia
datos/
  historias/<tierra>.json   las historias, por clave de lugar (la misma de lugares.js y de data-lugar)
  tierras.json              el hilo, el final, el tesoro y el título de cada tierra
  epilogo.json, version.json
recursos/
  secretos/          los módulos y su hoja de estilos: se copian tal cual a la carpeta secretos/ del sitio
  tesoros/           los nueve tesoros (dibujos provisionales por código, mientras JROV los ilustra)
  arranque.portal.js el bloque que va dentro de portal.js
  pagina.html, entrada-ayuda.html, noticia.html
pruebas/
eslint.config.mjs
```

Los módulos van al sitio **legibles y sin compilar**, como módulos de JavaScript. En portal.js queda solo lo que hace
falta en todas las páginas: qué edificios tienen historia, los títulos y la puerta por la que los módulos usan el portal
(`puerta()`). Al entrar a un interior se descargan `entrada.js`, `reglas.js`, `piezas.js` y la hoja de estilos; el
mirador y las historias de esa tierra, hasta que alguien toca la invitación.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py dibujos     # los medallones (recortes de las ilustraciones) y los tesoros, a img/secretos/
python3 -I aplica.py modulos     # la carpeta secretos/ del sitio y el bloque «secretos» de portal.js
python3 -I aplica.py paginas     # el Álbum, las entradas a él, la Ayuda, el Mapa del sitio y el buscador
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión, copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una. **`modulos` lee de `lugares.js` en qué página vive cada lugar**:
si otra versión muda un interior de página, basta volver a correrlo.

## Una historia

```json
"banco": {
  "lugar": "el Banco",                 cómo se nombra dentro de una frase, con su artículo
  "escena": "banco",                   la ilustración, img/interiores/<escena>-<ancho>
  "leyenda": "…",                      lo que se cuenta al llegar
  "acertijo": ["…", "…", "…", "…"],    cuatro versos que describen el detalle sin nombrarlo
  "pista": "…",                        la primera ayuda, con palabras
  "secreto": { "x": 0, "y": 0, "r": 0, "recuerdo": "…", "relato": "…" },
  "obsequio": { "comida": "…", "porque": "…" },
  "curiosidades": [{ "x": 0, "y": 0, "r": 0, "texto": "…" }, …]
}
```

`x` y `y` van en % del ancho y del alto de la ilustración; `r`, en % del ancho. El recuerdo es un medallón recortado
justo ahí, así que **si JROV cambia una ilustración hay que revisar los puntos de ese lugar** y volver a correr
`dibujos`. Cuando el dibujo repite el detalle del acertijo (los dos relojes del Banco), los otros van en
`secreto.gemelos` y también cuentan. `pruebas/prueba_datos.py` avisa si un interior nuevo se queda sin historia, si dos
zonas se enciman o si una comida no existe.

Para cambiar el dibujo de un tesoro: poner el de JROV en `recursos/tesoros/` con el nombre `tesoro-<tierra>`, ajustar la
extensión en `elTesoro` (`recursos/secretos/piezas.js`) y en `cambios/dibujos.py`, y correr los cuatro pasos.

## Decisiones que conviene conocer

**No es un juego.** No hay tiempo, puntos, vidas ni manera de perder, y tocar donde no hay nada solo contesta qué tan
cerca se anda. El Salón de juegos sigue siendo el lugar para jugar.

**Las tres pistas son gratis**: con palabras, con la zona iluminada y con el lugar exacto. Nadie se queda sin saber
cómo sigue la historia por no dar con un detalle; quien quiera resolverlo a solas, no las pide.

**El recuerdo es un recorte de la propia ilustración.** El premio es el arte de JROV, y no hizo falta ningún dibujo
nuevo para los 89.

**Los premios** se dan una sola vez: 1,000 MP y una comida que viene al caso por lugar, 5,000 MP por tierra y 25,000 MP
por las nueve. Suman 159,000 MP en total, lo que la v26.8 deja ganar en los juegos en poco más de un día. Quedan fuera
de ese medidor porque no se repiten.

**Los tesoros no se compran ni se venden.** Una vez al día cada uno le sube 15 de una necesidad al Mitpet que vive en
el Cuarto; el gesto sale de su historia (la Escama tibia lo seca, el Pastelito le da una rebanada).

**En la pared caben cuatro recuerdos**: son los huecos que dejan libres las lámparas y los muebles del Cuarto.

**Mirar no cuenta como avance.** La nube compara lo que hay en `clasico`; por eso `guardadoDe` no toca la partida y
solo `apunta` escribe, cuando de verdad se encontró, se leyó o se colgó algo.

**Convive con los rincones de la v26.9 y el ambiente de la v26.5**: la invitación va dentro de la ilustración y el
aviso de «algo vibra» sigue fuera de ella. El mirador no toca el sonido del lugar.

Todo lo que se guarda va en la partida, en `clasico.secretos` (arriba en `reglas.js` dice qué), y viaja a la nube con
ella. No hay nada nuevo en Supabase.

## Cómo se prueba

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"      # 26, de unidad (desde esta carpeta)
node --test pruebas/*.test.mjs                                      # 12, las reglas y los títulos
node /opt/node-tools/node_modules/eslint/bin/eslint.js .
export NODE_PATH=<donde esté playwright>
node pruebas/mirador.cjs [--capturas <carpeta>]                     # en computadora y en celular
node pruebas/album_y_cuarto.cjs [--capturas <carpeta>]
node pruebas/los_lugares.cjs [--parte 1/4] [--pantalla computadora] [--tierra isla]
```

Sin comprobar: celulares y tabletas de verdad, iPhone y Safari, un lector de pantalla y qué tan difíciles resultan los
acertijos para niñas y niños.
