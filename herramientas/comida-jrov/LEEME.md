# Comida de JROV (v23.4)
Originales de JROV en /mnt/project-files/mitopia-v23/comida-jrov/ (capas: *_3 = base, *_2 = detalles, *_1 = efectos; las hojas .jpeg con nombre dicen qué es cada una).
`python3 recorta.py <hoja-anterior.webp>` junta las tres capas, recorta cada comida (caja de 200 px dentro de la celda de 256, bordes suavizados para que los halos no queden cortados) y la pega en su celda de `img/objetos/comidas-0.webp` según las coordenadas de `MDAT.com` (las dos últimas cifras = columna, fila). El huevo de dino se compone con la base encima (el huevo estrellado va delante del cascarón).
Solo se cambian las 60 comidas que coinciden por nombre (36 de la hoja «Colección de platillos» + los 24 pedazos de los platillos gigantes). Concha rosa, Cubo de gelatina galaxia, Pedazo de omelette con corazón y Tazón de sopa de letras salen en las dos hojas: se usa el dibujo de la hoja de platillos.
«Galleta de jengibre» existe dos veces en los datos (galletajengibre del Mercado y jengibre del Mercado 2): el dibujo nuevo va solo en galletajengibre.
Las páginas de tienda ya traen la posición de cada celda, así que no hay que tocar HTML. `capturas.py` y `aldea.py` toman las capturas de revisión.

## v23.5 · las 56 restantes
Originales en /mnt/project-files/mitopia-v23/comida-jrov-2/ (hechas por JROV sobre plantilla-comida-hoja-2/3.png; orden = lista L de /mnt/project-files/mitopia-v23/comida-jrov/ficha-scripts/datos.py).
`python3 recorta2.py <hoja-v23.4.webp>`: capas _5/_4/_3 = hoja 2 (base, detalles, efectos) y _2/_1/(sin número) = hoja 3. Para cada comida prueba los efectos delante y detrás y se queda con lo que más se parece a la hoja con nombres (los halos de néctar estelar, manzana de luna y flor lunar van detrás; vapor y neón, delante). Las piezas de 169 a 200 px se agrandan hasta 1.2× para que todas midan parecido.
«jengibre» se llama ahora «Estrella de jengibre» (datos.*.js y mercado-2.html).
