# La salida del Pastel gigante (v27.8)

JROV lo pidió el 27 de diciembre de 2026: «elimina también el pastel gigante de las comidas gigantes y conserva los
objetos que daba». El Pastel gigante era una diaria: una rebanada gratis al día, que era en realidad una comida al azar de
hasta 4,000 MP. Tenía dos puertas, la Panadería del Centro y el salón de Villa Dulce, y un solo turno para las dos.

## Qué quedó

| Antes | Ahora |
|---|---|
| Diaria «Pastel gigante» y su lugar en la cuenta de pendientes | ya no está: hay una diaria menos |
| `pastel.html`, con la rebanada y un mostrador | la Panadería de Pompón Dulce, una tienda completa |
| `pastel.html?en=dulce-villa-dulce` | la Pastelería de Villa Dulce, con el mismo dibujo de JROV |
| Tarjeta en el Comedor de los Gigantes | quedan los otros cuatro: omelette, gelatina, sopa y pan |
| Menú: Eventos → Diarias | Menú: Tiendas → Panadería |

**Lo que daba se conserva.** Las 89 comidas que podían salir siguen en la mochila de quien las tenga, y cada una se vende
donde dice `herramientas/surtido`. Una prueba lo vigila (`test_todo_lo_que_daba_se_vende_en_una_tienda`).

Desde la v32.0 la Panadería es una hoja de `tiendas.html` y el paso `quita`, que cambió su página, ya no hace falta. La dirección de
antes se sigue abriendo porque ahí llevan los mapas, los secretos y lo que alguien haya guardado. Lo ya
publicado en El Heraldo se queda como se contó. En la partida queda `clasico.pastel` (la fecha de la última rebanada):
nadie la lee, y borrarla contaría como un avance por guardar en la nube.

## Lo que cambió en las tablas de otras herramientas

| Tabla | Cambio |
|---|---|
| `surtido/datos/tiendas.json`, `paginas.json`, `codice.json` | las dos son tiendas de página completa, con nombre y lema de tienda |
| `paquetes/datos/lugares.json` | nombre, frase y descripción de la pastelería; `pastel.html` entra a `sin_nombre_propio` |
| `paquetes/recursos/lugares.fuente.js` | la tira «IR A» dice el nombre del lugar cuando la página no tiene uno propio ahí |
| `primera-pantalla/datos/tiras.json` | la Panadería pasa de «Cada día» a «Tiendas del Centro» |
| `centro/datos/origenes.json` | lo que se gasta ahí cuenta como tienda, ya no como regalo |
| `secretos/datos/historias/dulce.json`, `tesoros/…/ecos.js` | la historia y los ecos hablan de la pastelería; el acertijo y su regalo son los mismos |
| `mejoras/v236.js` | la misión de los platillos gigantes lleva el icono de un platillo, no el del pastel |

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
NODE_PATH=/opt/node-tools/node_modules node pruebas/sin_pastel.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
```
