# El Cuarto se despide y sus objetos trabajan (v28.3)

JROV pidió quitar la decoración del Cuarto, con toda su temática, y darles un uso mejor a sus objetos. De veinte usos eligió
siete. Aquí está lo que salió y a dónde fue cada cosa; los usos nuevos viven con los demás, en `../tesoros`.

| Uso elegido | Dónde se juega | Dónde está |
|---|---|---|
| 1 Subastas de Barnaby | `subastas.html` | `../tesoros/recursos/tesoros/subastas.js` |
| 2 Se presta | `prestamos.html` | `prestamos.js` |
| 13 La Orquesta | `orquesta.html` | `orquesta.js` y `../paisaje-sonoro/src/orquesta.js` |
| 16 Ayudantes de cuerda | el Jardín | `ayudantes.js` |
| 17 La Flota | `flota.html` | `flota.js` |
| 18 Amuletos | la página de cada Mitpet | `amuletos.js` |
| 20 Utensilios de pociones | todavía en ningún lado | las reglas, en `papeles.js` |

Lo que hacen el ayudante y el amuleto mientras la página está cerrada lo calcula `../portal/src/partida/mientras-no-estabas.js`.

## A dónde fue cada cosa del Cuarto

- **Las 245 piezas** (las 220 del Cuarto y las 25 que JROV dibujó después, casi todas del Jardín) son objetos de colección, con el
  mismo id, precio y dibujo. Quien tenía una la encuentra en la Mochila; lo pasa `../portal/src/partida/lo-del-cuarto.js` al leer
  la partida, una sola vez, y se le avisa. Los ocho muebles sencillos de antes ya no existían como dibujo: se devuelve lo que costaron.
- **La Mueblería** cerró y cada pieza se vende en la tienda que le toca (`../surtido/datos/giros.json`).
- **Los discos** están en la Orquesta; **los tesoros de los secretos**, arriba del Álbum de secretos (`../secretos`). Los recuerdos ya
  no se cuelgan en la pared: siguen en el álbum.
- **A los vecinos** se les visita en su puerta: la calle de las Casitas, completa, y su Mitpet que sale al camino.
- **`cuarto.html`** es una página mudada (`../surtido/datos/paginas.json`) y lleva a Tus tesoros a quien guardó su dirección.
- **La luz que JROV pintó detrás de 183 piezas** se ve cuando se miran de cerca (`dibujoDeCerca`, en el portal).

La Carta de Mitopía pide darle función nueva a un objeto en el mismo cambio en que se le quita la que tenía. Por eso todo esto va en
una sola versión, y `../cimientos` sabe que las piezas cambiaron de clase (`pz` → `acc`) sin desaparecer.

## Cómo está ordenado

```
aplica.py    único punto de entrada: python3 -I aplica.py <paso> [--sitio <raíz>] [opciones]
cambios/     un módulo por paso; estilos.py quita de una hoja de estilo las reglas del Cuarto y deja lo demás tal cual
datos/       objetos.json: las 245 piezas con su familia; familias.json: cómo se llama cada una; version.json
recursos/    la calle de los vecinos, los estilos nuevos y la noticia
pruebas/     de unidad (prueba_*.py), de navegador (navegador.cjs) y del servidor (coleccion_servidor.py)
```

## Los pasos, en el orden en que se corren

Esta versión toca páginas que hacen otras herramientas, así que después de sus dos pasos se corren los de ellas. Desde
`herramientas/`, cada uno con `python3 -I`:

```
sin-cuarto/aplica.py objetos
sin-cuarto/aplica.py paginas
surtido/aplica.py reparto            surtido/aplica.py paginas            paquetes/integra.py lugares
tesoros/aplica.py modulos            tesoros/aplica.py postales           tesoros/aplica.py paginas
surtido/aplica.py biblia             surtido/aplica.py dibujos
primera-pantalla/aplica.py moverse   primera-pantalla/aplica.py mudanza
centro/aplica.py mundo               centro/aplica.py economia            centro/aplica.py conteos      centro/aplica.py mando
secretos/aplica.py modulos           secretos/aplica.py paginas           confianza/aplica.py paginas
cimientos/aplica.py inventario       voz/aplica.py lugares                voz/aplica.py textos          v265/aplica.py paisaje
sin-cuarto/aplica.py paginas         surtido/aplica.py revisa
sin-cuarto/aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

`paginas` se repite al final porque otros pasos vuelven a poner sus bloques en la hoja de estilo. Correr todo dos veces deja lo mismo.

En el servidor, después de `v28.2-coleccion.sql` va `supabase/v28.3-coleccion.sql`: la Gran Colección pasa de 510 a 755 accesorios.
**Se aplica solo con el visto bueno de JROV.**

## Cómo se prueba

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
node pruebas/navegador.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
python3 pruebas/coleccion_servidor.py          # pide un Postgres local: ../v256/LEEME.md
```

Las reglas de los siete usos se prueban en `../tesoros/pruebas/usos.test.mjs`.

## Lo que queda por hacer

- **Utensilios de pociones.** Las reglas están y se prueban (un caldero da más dosis, una medida alarga la poción y un frasco hace
  que el tesoro no descanse), pero no se enseñan: entran con las 50 pociones, que esperan sus dibujos.
- La clave `cuarto` sigue en el libro de cuentas del Centro de mando, con el nombre «La casa y el jardín»: el servidor la reconoce y
  los días ya anotados la llevan.
