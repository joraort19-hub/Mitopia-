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

La página conserva su dirección porque ahí llevan los mapas, los secretos y lo que alguien haya guardado. Lo ya
publicado en El Heraldo se queda como se contó. En la partida queda `clasico.pastel` (la fecha de la última rebanada):
nadie la lee, y borrarla contaría como un avance por guardar en la nube.

## Los pasos, en el orden en que se corren

El nombre, el lema y los letreros de las dos tiendas viven en las tablas de otras herramientas, así que después de
`quita` se corren las que las leen (desde `herramientas/`, unos ocho segundos en total):

```
(cd pastel-gigante && python3 -I aplica.py quita)
(cd surtido && python3 -I aplica.py reparto && python3 -I aplica.py paginas)
(cd paquetes && python3 -I integra.py lugares)
(cd surtido && python3 -I aplica.py codice && python3 -I aplica.py dibujos)
(cd primera-pantalla && python3 -I aplica.py moverse)
(cd centro && python3 -I aplica.py economia)
(cd tesoros && python3 -I aplica.py modulos && python3 -I aplica.py paginas)
(cd v265 && python3 -I aplica.py paisaje)
(cd secretos && python3 -I aplica.py modulos && python3 -I aplica.py paginas)
(cd avisos-y-errores && python3 -I aplica.py avisos && python3 -I aplica.py errores)
(cd pieles && python3 -I aplica.py temas)
(cd confianza && python3 -I aplica.py paginas)
(cd pastel-gigante && python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM)
```

`confianza` va por la clave de la copia del catálogo (`"ver"` en `datos.*.js`): la 27.8 la sube y los pasos de versiones
anteriores agregan la suya detrás; la 27.5 es la más alta de ellas, y con ella la clave ya no se mueve.

De `centro` solo va `economia`: `conteos` devuelve el texto de `acerca.html` a como estaba antes de la v27.5. Correr todo
dos veces deja lo mismo que correrlo una. **Para montarlo sobre otra versión**: fundir su rama, quedarse con *sus*
archivos del sitio donde choquen y volver a correr la lista.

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
