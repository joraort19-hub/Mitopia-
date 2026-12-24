# v25.4 · Paquetes 1, 2 y 3 de ilustraciones de JROV (24-dic-2026)

Los «paquetes de 30» son las fichas de `Mitopia-fichas-en-paquetes-de-30.zip`. JROV entrega **una sola imagen final por ficha**,
con el nombre de la ficha en español (no el id), sin capas: objetos, medallas y criaturas en PNG transparente (2048 o 1024),
viñetas del misterio en PNG 1024 de orilla irregular e interiores en JPEG 2688×1512 vacíos (sin personajes ni texto).
Llegaron 90 archivos: 33 del paquete 1 y de las reliquias del 2, y **57 interiores** (27 del paquete 2 y 30 del 3).

## Qué cambia en el juego

| Arte | Dónde queda |
|---|---|
| 57 interiores (Isla 8, Aurora 12, Dulce 8, Coralina 8, Cempasúchil 8, Caldera 9, Draco 4) | Cada letrero del mapa abre su página de siempre con `?en=<tierra>-<lugar>` y la página se viste de ese lugar |
| Río y Orilla del río (Isla) | Son acciones de un toque: su ilustración sale como postal con el resultado |
| Aeris navideño, Burbu abuelito | Criaturas pintadas (`img/especies/pintados/`, tabla `N24P`) |
| Sombrero de mago, 7 colgantes, bufanda, 2 pares de botas | Reemplazan el dibujo del mismo objeto (mismo id, nombre, precio y tienda) |
| 10 reliquias del Gran Árbol | Igual: mismo objeto, dibujo nuevo |
| Medallas Comerciante, Ahorro, Constancia, Nivel 10 | Pasaporte (`img/ui/pas-*.webp` y `-gris`) |
| 6 viñetas del misterio | Una por capítulo en `misterio.html`, la del final, y las flores en el aviso de la Isla |

### Lugares (`?en=`)
- `lugares.js` (generado, no se edita a mano; desde v25.5 lo genera `herramientas/paquetes`, ver su LEEME) trae la tabla de lugares:
  clave → `[página, nombre, texto alternativo, anfitrión, clase]`. Solo se carga cuando hace falta: lo pide un trozo al final de `pref.js`.
- Con un lugar válido: migas y flecha de volver apuntan a la tierra, sale una pastilla «Lugar · Tierra», la escena del lugar
  (`figure.escena22.lug254`) y, si la ficha trae tendero, una tira «**Nombre** te recibe: «frase»» con el retrato de la especie
  (provisional mientras JROV no dibuje a esos personajes). La escena y el tendero propios de la página se ocultan fuera de la Isla.
- Todo corre antes del primer pintado (MutationObserver): no hay saltos al cargar.
- Sin `?en=` cada página queda exactamente como antes. Una clave que no existe o que es de otra página no hace nada.
- Una acción o formulario que vuelve a la misma página conserva el lugar (`sessionStorage mitopia_lugar` + referrer de la misma página).
- `buscar.html` usa `en` para otra cosa (el filtro): ahí nunca se piden lugares. `rueda.html?en=aurora|dulce` sigue igual (alias).
- Los interiores **no** entran al manifiesto sin conexión (pesan ~80 MB): se guardan al visitarlos.

### Atuendos
- Colgantes: el arte trae su cordón dibujado. `corta.py` separa el dije (`<id>-1.webp`) y el motor lo cuelga de su propio cordón
  (tabla nueva `N25C` = alto÷ancho del dije; marca `/*v254*/` en `N25pon`). En tienda y mochila se ve el dibujo completo.
- Botas: `<id>-1.webp` es una sola bota (una por pata). Sombrero de mago: se quita el busto sobre el que venía dibujado.
- `Fragmento del estandarte partido` va en la espalda con el dibujo clásico (sin `N25I`).

## Orden para rehacerlo todo

```
# Los tres primeros pasos (cruce de archivos con fichas, interiores y lugares) pasaron en v25.5 a herramientas/paquetes,
# que sirve para todos los paquetes. Desde esa carpeta:
python3 -I integra.py cruza      --arte <arte> --listas <carpeta de fichas (CSV)> --paquetes 1 2 3   # archivo → ficha (datos/cruce.json)
python3 -I integra.py interiores --arte <arte>   # interiores → img/interiores/int-<tierra>-<lugar>-{640,1280,1920}.{avif,webp} y -2688.avif
python3 -I integra.py lugares                    # lugares.js, letreros de los mapas, pref.js, estilos
# Lo propio de los paquetes 1 a 3 sigue aquí (lee el cruce de ../paquetes/datos/cruce.json):
python3 -I pintadas.py <arte> <sitio>           # 2 criaturas pintadas (alineadas con SIFT al dibujo base)
python3 -I corta.py    <arte> <recortes>        # dijes sin cordón, una bota, sombrero sin busto
python3 -I objetos.py  <arte> <recortes> <sitio> # 21 objetos: arte, íconos y motores (N24A, N25I, N25C)
python3 -I medallas.py <arte> <sitio>           # 4 medallas y 6 viñetas del misterio
python3 -I cierre254.py <sitio> <fecha> <hora>  # noticia n25-4, versión, manifiesto y huella
python3 v254_prueba.py                          # prueba (usa herramientas/site.py)
```

Todos se pueden correr varias veces. Necesitan Pillow (con AVIF), numpy y opencv-python-headless.

## Pendiente de arte
- Anfitriones de los lugares de otras tierras (hoy: retrato de la especie sugerida en la ficha).
- ~~Interiores de Oasis, Héroes y los que faltan de Draco~~: llegaron en el paquete 4 (v25.5, `herramientas/paquetes`).
- La ficha de «Flores doradas para la Isla» pedía una capa del tamaño del mapa; llegó un ramo suelto, que se usa en el aviso de la Isla.
