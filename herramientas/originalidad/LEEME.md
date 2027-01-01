# Mitopía propia y original (v31.1, v32.1, v33.2, v33.3, v34.0 y v34.1)

El 30 de diciembre de 2026 JROV aprobó que Mitopía se vea y se llame como nada más: mapas con detalles propios, nombres propios, una sola
identidad y nueve tierras repartidas en tres hilos. Aquí está lo que no necesitaba dibujos nuevos y el control que se queda para siempre. La
32.1 retocó los mapas; la 33.2 terminó sus acabados y cambió de lugar y de casa nueve sitios de Aldea Aurora y Ciudad Coralina; la 33.3 puso
al día el mapa del mundo, donde el Centro y Aldea Aurora se ven en chico.

En la v34.0 los mapas estrenaron veintidós edificios que dibujó JROV: veinte repartidos en Caldera, Cempasúchil, Draco, Héroes y el Oasis, y
la Fonda de las algas y el arco de Ruinas sumergidas en Ciudad Coralina. Con ellos bajó otra vez el parecido de los tres que siguen en
`porRetocar` (los rasgos que coinciden pasaron de 240 a 51 en Héroes, de 350 a 24 en Cempasúchil y de 250 a 20 en Caldera).

En la v34.1 JROV mandó dibujados de nuevo los mapas del Centro y de Ciudad Coralina: reemplazan a los anteriores enteros. En el Centro cada
edificio y cada letrero sigue en su sitio. En Ciudad Coralina cambió todo de lugar, el mapa pasó a medir 16 a 9 y el castillo del fondo es
ahora el Refugio del arrecife: su letrero no venía pintado y se tomó del mapa anterior.

## Los pasos

| Paso | Qué hace |
|---|---|
| `zonas` | lo que se toca en los mapas, donde quedó cada edificio que se mudó y los tres letreros de Pueblo Cempasúchil que se encimaban |
| `mapas` | los dos mapas que JROV dibujó de nuevo (con `--jrov`) y los ocho retocados (siete tierras y el del mundo), en todos sus tamaños; el Centro, también de noche |
| `lema` | «Cuida a un Mitpet y descubre su mundo» (`datos/identidad.json`), igual en todas partes |
| `estandartes` | el lema en los estandartes que traían otro pintado |
| `letreros` | los letreros pintados de los veinte interiores más viejos, sin la palabra «Interior»; la Rama que Regala y la Poza de los Tintes estrenan el suyo |
| `nombres` | la Poza de los Tintes, la Rama que Regala y el Caracolario, en el sitio y en sus fuentes |
| `hilos` | Raíz, Chispa y Engrane: tres tierras cada uno, y lo que solo hay en cada tierra |
| `textos` | el pie, los Términos y los créditos dicen lo que se puede decir de los dibujos |
| `revisa` | el control de originalidad; no cambia nada y lo corre solo el cierre de cada versión |
| `cierre` | la noticia, la versión y la copia sin conexión |

```
pip install -r requirements.txt                     # numpy, Pillow y OpenCV: para mapas, estandartes, letreros y compara.py
python3 -I aplica.py zonas
python3 aplica.py mapas                              # con --jrov <carpeta> también los que JROV dibujó de nuevo
(cd ../mapa-vivo && for mapa in mundo isla aurora coralina caldera draco heroes cempasuchil dulce; do python3 -I arma.py $mapa; done)
python3 -I ../v266/aplica.py aventura                # si cambió el camino de una Aventura (../v266/datos/senderos.json)
python3 ../puertas-abiertas/aplica.py peso           # las copias de 1200 px; antes se borran las de los mapas que cambiaron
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
lugar tenga lo mismo en el mismo orden se mira a ojo.

## Los mapas se conservan

El 30 de diciembre JROV decidió que las ilustraciones de los mapas se quedan y que solo se editan o se quitan los detalles que se parezcan a
otros sitios. En el Centro pidió, además, cambiar de lugar los edificios y sacar el arcoíris; en Aldea Aurora y Ciudad Coralina, mover y
cambiar nueve casas. Los mapas que la comparación ya no señala salieron de `porRetocar`: el del mundo, el Centro, Aldea Aurora, Ciudad
Coralina, Isla Draco, Villa Dulce y el Oasis. Cuando no quede ninguno, `revisa` pide quitar de `acerca.html` la
frase de que algunos mapas se están retocando.

**Cuando JROV manda un mapa nuevo:** en `datos/mapas.json` se anota el nombre de su archivo en `original` (sale `parche`, a menos que le
falte algún letrero) y, si no mide 3 a 2, `aTresMedios`: de ahí sale la copia `-3x2`, con el mapa entero, para los marcos que comparten todas
las tierras (`CON_COPIA_EN_3_2` en `../portal/src/nucleo/pagina.js`, en `../surtido/recursos/codice.js` y en `../surtido/reglas/codice.py`).
Luego se sigue desde el paso 3 de abajo.

**Para retocar un mapa:**

1. Se pinta fuera del repositorio, sobre `img/<mapa>-2x.webp`, sin tocar los letreros (si uno se mueve, su lugar nuevo va en el paso 3).
2. `python3 saca-parches.py <parche> <mapa de antes> <mapa retocado>` guarda en `recursos/mapas/` solo lo que cambió y dice su esquina, que
   se anota en `datos/mapas.json`. Si ese mapa ya se había retocado, se agrega `--sobre <el retoque anterior>` y, antes del paso `mapas`,
   se devuelve `img/<mapa>*.webp` a como estaba antes del primer retoque (con git): así se guarda una sola vez y no pierde calidad.
3. Si algo se mudó, su caja y su letrero van en `datos/zonas.json`.
4. Si cambió algo que se mece, flota o es agua, se corrige la receta de `../mapa-vivo/<mapa>.json`; si una parada de la Aventura quedó
   encima de un letrero o de una puerta, su lugar en `../v266/datos/senderos.json`.
5. Se corren los pasos de arriba, se borra `img/<mapa>-1200.webp` y `../puertas-abiertas/aplica.py peso` la vuelve a sacar (y se la vuelve a
   poner a la página de las Aventuras). Al final, `compara.py --anota`. Si es el mapa del mundo, antes de `peso` va
   `../nitidez/fondo.py` y se borran `img/fondo/lados-*`: de él sale el fondo de las páginas.
6. Si se mudó un edificio que se reconoce en el mapa del mundo (`img/mapa-central*.webp`), también se muda ahí: son las mismas tierras en chico.

La versión de noche del Centro (`img/isla-n*.webp`, para la cabina de fotos y la espera al entrar) no se pinta: sale de la de día
(`cambios/noche.py`), con los letreros encendidos.

## Tres hilos, nueve tierras

La lista es `../portal/src/datos/tierras-y-hilos.json`. De ahí salen el distintivo de cada tierra, el orden del mapa del mundo y la tarjeta
«Solo aquí», que es la primera de «Hoy por aquí» (`../portal/src/mundo/solo-aqui.js`). La regla la cuida `revisa`: si la página de otra tierra
lleva también ahí, deja de ser «solo aquí» y la versión no se cierra. Si una dirección cambia, se cambia en esa lista y se corre `hilos`.

## Pruebas

Están contadas en `pruebas/__init__.py`.
