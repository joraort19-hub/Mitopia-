# Qué vende cada tienda, la Biblia y el Revisor (v27.2)

JROV pidió el 27 de diciembre de 2026 más coherencia: «el objeto, comida o producto se debe de vender en la tienda que
por coherencia y por lógica tendría que vender ese producto». Después aprobó dos propuestas que se apoyan en lo mismo:
**P6, la Biblia de Mitopía**, y **P7, el Revisor de coherencia**. Las tres viven aquí porque salen de las mismas tablas.

| Qué | Dónde se ve | De dónde sale |
|---|---|---|
| El reparto: 799 productos en 44 tiendas | cada tienda y su letrero del mapa | `reglas/reparto.py` y las tablas de `datos/` |
| La Biblia: una ficha de cada cosa y cada lugar | `biblia.html` | `reglas/biblia.py`, `datos/biblia.json`, `recursos/biblia.js` |
| El Revisor | al cerrar cualquier versión, o a mano | `reglas/coherencia.py`, `cambios/revisa.py` |

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py reparto                          # la tabla en datos.*.js y lo que el portal hace con ella
python3 -I aplica.py paginas                          # las páginas de las tiendas, los letreros de los mapas y los enlaces
(cd ../paquetes && python3 -I integra.py lugares)     # las escenas de cada lugar: lee los mapas
python3 -I aplica.py biblia                           # la Biblia: lee los mapas y lugares.js
python3 -I aplica.py dibujos                          # los dibujos que se veían borrados
(cd ../primera-pantalla && python3 -I aplica.py moverse)
(cd ../centro && python3 -I aplica.py mundo && python3 -I aplica.py economia && python3 -I aplica.py conteos)
(cd ../tesoros && python3 -I aplica.py modulos && python3 -I aplica.py paginas)
(cd ../v265 && python3 -I aplica.py paisaje)
python3 -I aplica.py revisa                           # no cambia nada: dice qué falta
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

Los de otras herramientas van en medio porque leen lo que estos cambian (los mapas, el bloque de las tiendas). Correr
todo dos veces deja lo mismo que correrlo una. **Para traer cambios de una versión de abajo**: fundir su rama, dejar los
archivos del sitio como en ella y volver a correr la lista completa.

## Dónde se vende cada cosa

Cada producto tiene un **giro** (qué clase de cosa es: pan, dulce, luces, armas…) y casi siempre una **tierra**. Cada
tienda dice de qué giros se ocupa. Con eso basta:

1. Lo de una tierra se vende en la tienda de esa tierra que lleva su giro.
2. Si ahí nadie lo lleva, va a la **casa** del giro: la tienda de Mitopía que se dedica a eso.
3. Lo que es de todas las tierras se vende donde ese giro es de los `comunes` de la tienda.
4. Lo legendario sale de uno en uno, en la vitrina de su tienda. Lo que solo cabría en un puesto lo trae Kiko.
5. Las piezas del cuarto van con la tienda de su familia. Cuatro tienen la suya, con el porqué escrito.
6. `tambien`: lo suelto que una tienda lleva por ser lo que es, con su `tambien_porque`.

Nada se adivina: si las tablas no reconocen un producto, el reparto se detiene y dice cuál es.

| Tabla | Qué dice |
|---|---|
| `tiendas.json` | las 44 tiendas: nombre, tierra, página, de qué se ocupan |
| `giros.json` | los 34 giros, cómo se dice uno («un helado») y cuál es su casa |
| `comidas.json`, `accesorios.json`, `pinceles.json`, `muebles.json` | cómo se reconoce cada clase de producto |
| `paginas.json` | qué páginas cambian y cuáles se mudaron |
| `biblia.json` | qué es y para qué sirve cada lugar, cuando no está escrito en otra parte |
| `coherencia.json` | qué tiene que vender un lugar por su nombre, y de qué familia puede ser cada clase de objeto |

### Para sumar un producto

1. Anotarlo en el catálogo del sitio, con su dibujo.
2. Si es una comida, ponerle giro y tierra en `comidas.json`. Un objeto se reconoce por cómo empieza su nombre: si es de
   una clase nueva, añadir la palabra en `accesorios.json`. Una pieza del cuarto va por su familia, en `muebles.json`.
3. Correr la lista de arriba. Si falta algo, `reparto` o `revisa` dicen qué y en qué tabla se arregla.

### Para sumar una tienda

Un renglón en `tiendas.json`. Si no tiene letrero en un mapa ni escena dibujada, decir cómo es en `biblia.json`
(`tiendas`). `forma` es `tienda` si ocupa su página, `mostrador` o `plegado` si la página tiene otro quehacer.

## La Biblia

La página se arma en el navegador con lo que el sitio ya sabe (nombres, precios, qué hay hoy en cada tienda, para qué
sirve cada familia). `biblia.datos.js` solo lleva lo que no está en otra parte: por qué cada tienda vende lo que vende
y qué es cada lugar. Por eso una ficha nunca contradice a la tienda.

Direcciones: `biblia.html?q=farol`, `?ver=com|acc|pin|pz` (con `&giro=`), `?ver=tiendas`, `?ver=lugares&tierra=`,
`?ver=<tipo>:<id>`, `?ver=lugar:<clave>`, `?ver=tierra:<tierra>`.

**Para que otra parte de Mitopía cuente algo en las fichas** (las pociones, los secretos de los interiores), su guion se
carga después de `biblia.js` y antes de `portal.js`, y registra su apartado:

```js
MITOPIA_BIBLIA.apartado({ id: 'pociones', titulo: 'En el caldero', para: (ficha) => ficha.clase === 'com', pinta: (ficha) => '<p>…</p>' });
```

`ficha` trae `clase` (`com`, `acc`, `pin`, `pz`, `lugar` o `tierra`), `id`, `nombre` y `tierras`. `pinta` devuelve HTML ya escapado.

## El Revisor

`cierra()`, el cierre que comparten todas las herramientas (`paquetes/pasos/cierre.py`), lo corre antes de escribir
nada. Si encuentra una falla, la versión no se cierra y el error dice qué arreglar. Comprueba que:

- **dibujo**: cada producto tenga el suyo y se vea (un dibujo borrado no cuenta), y que cada tienda y lugar tenga su
  escena y su retrato;
- **uso**: cada comida alimente, cada objeto trabaje en la maleta y en el duelo con una familia que le va, cada pincel
  pinte y cada pieza tenga su sitio en el cuarto; y que la Biblia publicada cuente lo de hoy;
- **tienda**: cada producto se venda donde dice el reparto, ninguna tienda esté vacía, cada letrero del mapa abra su
  tienda, y un lugar llamado «Juguetería» o «Nevería» venda juguetes o helados;
- **nombre**: todo tenga nombre y no haya dos iguales.

Lo que no puede ver: si un dibujo es *bonito* o si representa bien lo que dice su nombre. Eso lo sigue mirando una persona.
Tampoco vigila a quien publique sin pasar por un cierre.

Lo que encontró al estrenarse: «Alas de libélula pixeladas» estaba en la tienda con el dibujo casi borrado, y los dos
sellos contaban como joyas. Mirando sus vecinas apareció media ala borrada en «Alas de la Aurora Boreal».

## Cómo se prueba

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"      # las reglas, las tablas, los pasos y el revisor
node --test pruebas/biblia.test.mjs pruebas/reglas.test.mjs        # lo que responde la Biblia y lo que hay hoy en cada tienda
NODE_PATH=/opt/node-tools/node_modules node pruebas/tiendas.cjs    # las 44 tiendas, en computadora y celular
NODE_PATH=/opt/node-tools/node_modules node pruebas/biblia.cjs     # las 928 fichas, una por una
```

Las de navegador aceptan `--pantalla computadora|celular` (para correr las dos a la vez) y `--capturas <carpeta>`.

## Decisiones que conviene conocer

- **Cambió dónde se compra, no lo que se tiene**: ningún precio, dibujo o id cambió, y nada sale de ninguna mochila.
- **Las direcciones viejas siguen sirviendo**: los pasillos del mercado y de la boutique llevan a la tienda de hoy.
- **La Juguetería del Dragón** abría un juego. Ahora vende juguetes y su juego se abre desde adentro. No tiene interior
  dibujado: su ficha enseña el mapa de Isla Draco. Si JROV lo dibuja, entra por `paquetes/integra.py interiores`.
- **Los dos dibujos rehechos** (`recursos/dibujos/`) salen del propio arte de JROV. Para poner los suyos basta
  guardarlos ahí con el mismo nombre y correr `dibujos`.
