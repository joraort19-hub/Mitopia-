# Atuendos bien puestos (v24.9)

Los 481 accesorios son ilustraciones de catálogo de JROV (vistas de frente). Antes se pegaban sobre la criatura con una
caja fija igual para todas las especies, por eso se veían encimados. Desde v24.9 el motor de dibujo (`motor/arte.html`,
bloque entre `/*N25<*/` y `/*N25>*/`) coloca cada pieza sobre la anatomía medida de cada especie.

## Qué hace el motor (mejoras/v249_motor.js)

- **Cabeza**: el sombrero se centra en la coronilla, con el ancho de la cabeza y su giro; el marco (viewBox) se abre para que no se corte.
- **Cara**: gafas y antifaces se alinean con los ojos (giro incluido) y se recortan con la silueta; el monóculo va sobre un ojo.
- **Cuello**: los colgantes cuelgan de un cordón dibujado; bufandas y collares rodean el cuello.
- **Pies**: una bota suelta (`img/objetos/arte/<id>-1.webp`) por cada pata medida; especies sin patas no llevan botas.
- **Mano**: el objeto se sujeta por su empuñadura y la pata se redibuja encima.
- **Espalda**: mochilas, caparazones, conchas y peluches van a la espalda (medio tapados por el cuerpo); las capas cuelgan desde
  los hombros con dobladillo ondulado y, en especies de cuatro patas o peces, se tienden sobre el lomo como un manto.
  Alas, halos, globos, estandartes y escudos conservan su colocación anterior.
- **Pinceles de disfraz**: si el dibujo pintado ya trae su atuendo, esas ranuras no se dibujan (`pinceles.py`). El Vestidor lo avisa (`mejoras/v249.js`).

## Archivos

| Archivo | Para qué |
|---|---|
| `medidas.py` | Medidas a mano por especie: coronilla, cuello, espalda, patas, mano; ajustes de mochila, manto y ojos |
| `pinceles.py` | Ranuras que no se dibujan con cada pincel de disfraz |
| `genera.py` | Arma los datos del motor (N25, N25I, N25NO), recorta las botas sueltas y calcula mochila y capa con la silueta |
| `piezas.py` | Empuñadura de cada objeto de mano |
| `aplica.py` | Genera `mejoras/v249_datos.json` y corre `mejoras/v249.py` (mete el motor en los 4 archivos de `motor/`) |
| `hoja.py`, `rev.py`, `revtodo.sh` | Hojas de revisión: especies × atuendos con el motor real |
| `mide.py` | Hojas con cuadrícula para medir una especie |
| `foto.py` | Capturas del Vestidor en el portal |

## Agregar una especie o corregir una pieza

1. `python3 mide.py <especie>` y leer en la cuadrícula coronilla, cuello, espalda y patas; anotarlas en `medidas.py`.
2. `python3 aplica.py` y `python3 rev.py <especie> paja,gafas,medallon,capah+botas,todo2 salida.png`.
3. Para una pieza nueva de cabeza, cara, cuello o mano, ajustar su fila en `CAB`, `CARA`, `CUE` o `MANO` de `genera.py`.
4. Prueba: `python3 ../mejoras/v249_prueba.py`.

## Límites conocidos

El arte sigue siendo de catálogo (de frente). La fase 2 son piezas dibujadas ya puestas, en dos capas (delante y detrás).
