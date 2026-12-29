# El taller de arte (v28.4)

Tres propuestas que JROV aprobó el 28 de diciembre de 2026: el Gran Árbol y el Mirador ilustrados (I11), el tablero de lo que falta
por ilustrar (I26) y subir un dibujo desde el Centro de mando (I27). Las otras seis de esta versión están en `../viajeros`.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py mirador
python3 -I aplica.py arbol
python3 -I aplica.py dibujos
python3 -I aplica.py mando
python3 -I aplica.py arreglos
(cd ../portal && npm run arma)
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

Antes del cierre van también los pasos de `../viajeros/LEEME.md`. **`supabase/v28.4.1-tarjeta.sql` y `supabase/v28.4.2-taller.sql` van
antes que el sitio.** Los dos se pueden correr varias veces y el sitio anterior sigue funcionando con ellos.

## El tablero de arte

`datos/pendientes.json` es la lista de lo que falta por ilustrar, en el orden en que conviene hacerlo: 13 grupos, cada uno con su
porqué, la guía en PDF que le toca y sus piezas. Cada pieza dice su lienzo, si lleva fondo, dónde se ve y qué archivos del sitio
cambia (`archivos`: ruta y ancho). Las que no tienen `archivos` esperan una versión que les dé su lugar.

- Cuando un dibujo ya quedó integrado en el sitio, su pieza sale de `pendientes.json` y se corre el paso `mando`.
- No están los puestos de la Caldera ni de Cempasúchil: el Taller del Hojalatero y el Tianguis de la Ofrenda ya llevan
  ilustración de JROV. De los siete que pedía el paquete 08 faltan cinco.

## El camino de un dibujo

1. En la pestaña «Arte» se elige la pieza y se suelta el archivo. `recursos/mando-arte-mesa.js` lo mide en el navegador y avisa si
   un borde sale cortado, si le falta transparencia, si es chico o si no tiene la forma de su lienzo.
2. El original llega al almacén privado `taller` y nadie más lo ve. «Verlo en su lugar» abre la página de verdad, en
   computadora y en celular, con el dibujo puesto.
3. Al aprobarlo, sus tamaños finales pasan al almacén público `dibujos` y `mundo_vigente()` avisa qué archivo cambia por cuál. El
   bloque `MITOPIA_DIBUJOS` de `pref.js` lo cambia en todas las páginas en menos de un minuto, sin publicar otra versión.
4. Si la nube no contesta o el archivo no llega, se ve el dibujo del sitio. Retirarlo devuelve el de antes.

Subir otra versión de una pieza aprobada no quita la que está a la vista hasta que se apruebe la nueva.

**Para integrar los aprobados en una versión del sitio**: `select pieza, archivo, vigente, muestras from public.dibujos where aprobado is
not null`. Cada entrada de `muestras` dice qué archivo del sitio reemplaza y dónde está en el almacén `dibujos`; se copian al
repositorio y, ya publicada esa versión, se retiran desde la pestaña «Arte». Si hace falta el original, `archivo` es su nombre en la
carpeta de ilustraciones de JROV.

## El Mirador y el Gran Árbol

Los ilustró JROV el 28 de diciembre de 2026 y entraron en la v29.4 (los exporta `../ilustraciones`, paso `dibujos`).

- **El Mirador** son capas: la vista (`img/mirador/cielo-ancho.webp` para computadora y `cielo-alto.webp` para celular), las nueve
  tierras a lo lejos y el barandal. `recursos/mirador.css` dice dónde va cada tierra en cada pantalla; `../portal/src/mundo/mirador.js`
  las enciende conforme se visitan. Al barandal se le quitó el telescopio de la izquierda para que no estorbe al Centro (`../ilustraciones/cambios/barandal.py`).
- **El Gran Árbol por dentro**: `cambios/arbol.py` dice en qué parte del dibujo se toca cada lugar. De la rama cuelgan los
  farolitos y los listones de cada quien (`../portal/src/mundo/arbol-por-dentro.js`); el farolito es uno de los faroles del mismo
  dibujo (`../ilustraciones/cambios/farolito.py`). Si el dibujo cambia, hay que volver a medir las dos cosas y la franja de la portada
  de La Escalada (`../v260/cambios/escalada.py`).

## Pruebas

```
python3 pruebas/taller_servidor.py              # el SQL, en un Postgres local
MITOPIA_BASE=m3 python3 pruebas/arte_nube.py    # subir, revisar, aprobar y retirar en el Centro de mando
node pruebas/muestras.cjs compu && node pruebas/muestras.cjs celular   # cada pieza, en su lugar
```
