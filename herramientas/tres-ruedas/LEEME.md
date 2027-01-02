# Las tres ruedas de la suerte (v35.1)

JROV, 1 de enero de 2027, sobre la rueda de la Torre Dona y la del Carrito de la suerte: «yo no recuerdo haberte pedido retirar esas
ruedas, eran muy funcionales». Eligió «Sí, regrésalas». **Las tres se quedan:** no volver a proponer quitarlas.

| Rueda | Dónde | Dirección | Da más seguido |
|---|---|---|---|
| Gran Árbol | Centro de Mitopía | `rueda.html` | Mitopuntos |
| Torre Dona | Villa Dulce | `rueda.html?en=dulce-torre-dona` | comida |
| Carrito de la suerte | Aldea Aurora | `rueda.html?en=aurora-carrito-de-la-suerte` | pinceles |

Cada una da tres vueltas al día. «Tu día» solo pide las del Gran Árbol; la misión de girar cuenta las de las tres.

## Dónde vive cada cosa

- **Qué rueda es, sus premios y sus pesos:** `../portal/src/economia/rueda.js` (y `rueda-que-gira.js`, `../enlinea/rueda.js`). Con cuenta
  sortea el servidor, con los mismos pesos: `supabase/v35.1-ruedas.sql`. Si cambia uno, cambia el otro; `pruebas/ruedas_servidor.py` lo revisa.
- **A dónde lleva cada lugar del mapa:** `../hojas/datos/lugares.json` y `../paquetes/datos/lugares.json`. El vendedor ambulante sigue en
  `tiendas.html?hoja=ambulante`, que siempre está en el Carrito.
- **Los dibujos:** `img/ruedas/` (disco y marco), de la hoja de JROV. El paso `marcos` les quitó los restos del recorte.

## Los pasos

```
pip install -r requirements.txt
python3 -I aplica.py textos
git archive 85a4f880 img/ruedas | tar -x -C <carpeta> && python3 -I aplica.py marcos --antes <carpeta>/img/ruedas
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

Antes de `textos` se corren, si cambió una tabla de lugares: `../hojas/aplica.py lugares`, `../paquetes/integra.py lugares` y
`../primera-pantalla/aplica.py moverse` (el letrero de cada lugar en el Mapa del sitio).

## Cómo se prueba

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"      # textos, marcos y direcciones
cd ../portal && node --test prueba/rueda.test.mjs                  # las tres páginas, de visita
cd pruebas && python3 ruedas_servidor.py                           # el servidor: vueltas, a la vez, premios y pesos
cd pruebas && python3 ruedas_nube.py <capturas>                    # en navegador, con cuenta y de visita, en computadora y celular
```
