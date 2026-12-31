# Mitopía propia y original (v31.1)

El 30 de diciembre de 2026 JROV aprobó que Mitopía se vea y se llame como nada más: mapas con detalles propios, nombres propios, una sola
identidad y nueve tierras repartidas en tres hilos. Aquí está lo que no necesitaba dibujos nuevos y el control que se queda para siempre.

## Los pasos

| Paso | Qué hace |
|---|---|
| `mapas` | saca del mapa del Centro la multitud de la Plaza y del de Coralina el pez, y cambia tres letreros pintados |
| `lema` | «Cuida a un Mitpet y descubre su mundo» (`datos/identidad.json`), igual en todas partes |
| `estandartes` | el lema en los seis estandartes que traían otro pintado |
| `letreros` | los letreros pintados de los veinte interiores más viejos, sin la palabra «Interior»; la Rama que Regala y la Poza de los Tintes estrenan el suyo |
| `nombres` | la Poza de los Tintes, la Rama que Regala y el Caracolario, en el sitio y en sus fuentes |
| `hilos` | Raíz, Chispa y Engrane: tres tierras cada uno, y lo que solo hay en cada tierra |
| `textos` | el pie, los Términos y los créditos dicen lo que se puede decir de los dibujos |
| `revisa` | el control de originalidad; no cambia nada y lo corre solo el cierre de cada versión |
| `cierre` | la noticia, la versión y la copia sin conexión |

```
pip install -r requirements.txt                     # numpy, Pillow y OpenCV: para mapas, estandartes, letreros y compara.py
python3 aplica.py mapas
python3 aplica.py estandartes
python3 aplica.py letreros
python3 -I aplica.py lema && python3 -I aplica.py nombres && python3 -I aplica.py hilos && python3 -I aplica.py textos
(cd ../portal && npm run arma)
python3 -I aplica.py revisa
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

Todos se pueden volver a correr: si ya está hecho, no tocan nada.

## El control de originalidad

Todo dibujo que se publica dice de dónde salió y pasó por una comparación. Son dos listas:

- `datos/registro.json`, a mano: por cada carpeta de imágenes, de dónde salieron sus dibujos (`jrov`, `codigo`, `deriva` o `sin-anotar`); los que
  están `porRetocar`, con lo que hay que rehacer cuando cambien (`conEl`), y los `revisados` a ojo que la comparación señaló sin razón.
- `datos/comparados.json`, lo escribe `compara.py --anota`: la huella de cada archivo ya comparado.

**Al sumar o cambiar un dibujo:**

1. Si estrena carpeta, anótala en `registro.json` con su origen.
2. `python3 compara.py <carpeta de referencias> --anota`. Compara solo lo nuevo, unos 2 segundos por dibujo. Las referencias no están en este
   repositorio porque no son nuestras: son las láminas que se juntaron como inspiración.
3. Si algo se parece, no se publica: se rehace, o se mira a ojo y se anota en `revisados` por qué no se parece.

La comparación busca los mismos rasgos acomodados igual, aunque estén volteados, así que encuentra un calco pero no una idea copiada: que un
lugar tenga lo mismo en el mismo orden se mira a ojo. Por eso los diez mapas están `porRetocar` aunque algunos salieran por debajo del
límite.

**Los mapas se conservan.** El 30 de diciembre JROV decidió que las ilustraciones de los mapas se quedan y que solo se editan o se quitan los
detalles que se parezcan a otros sitios. Cada retoque es una receta de `datos/mapas.json` y lo aplica el paso `mapas`, en todos los tamaños y
en lo de `conEl` (`../mapa-vivo` para el relieve y las zonas, `../nitidez/fondo.py` para el fondo de las páginas). Al terminar un mapa se quita
de `porRetocar`; cuando no quede ninguno, `revisa` pide quitar de `acerca.html` la frase de que los mapas se están retocando.

## Tres hilos, nueve tierras

La lista es `../portal/src/datos/tierras-y-hilos.json`. De ahí salen el distintivo de cada tierra, el orden del mapa del mundo y la tarjeta
«Solo aquí», que es la primera de «Hoy por aquí» (`../portal/src/mundo/solo-aqui.js`). La regla la cuida `revisa`: si la página de otra tierra
lleva también ahí, deja de ser «solo aquí» y la versión no se cierra. Si una dirección cambia, se cambia en esa lista y se corre `hilos`.

## Pruebas

Están contadas en `pruebas/__init__.py`.
