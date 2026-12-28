# Tres especies se despiden (v28.0)

JROV lo pidió el 27 de diciembre de 2026: «elimina algunos personajes y todo rastro de ellos por favor estos son: Pelusa,
Brotín y a Rino». Los tres eran especies de Mitpet, y además salían en historias, tiendas y juegos. **Pelusi es otra
especie y no se toca.**

## Qué pasa con quien tenía uno

| Se va | Su Mitpet ahora es | Talento (el mismo) |
|---|---|---|
| Pelusa | Chispita | Zancada |
| Brotín | Rulito | Suerte |
| Rino | Jabato | Fuerza |

Conserva nombre, nivel, vínculo, pincel, accesorios e historia. El cambio lo hace el portal al cargar la partida
(`MDAT.n22m`) y se avisa una sola vez, igual que en la v25.0. Lo mismo vale para una partida vieja con una especie de antes
que ya llevaba a una de las tres (el conejo, el oso, el panda, el perezoso o el hipopótamo).

De los tres **solo queda su id en esas tablas de equivalencia**, que nadie ve: `MDAT.n22m` (datos.\*.js), `N22MAP` (motor) y
`ESP250` (portal.js). Quitarlas dejaría a esos Mitpets sin dibujo.

## Quién toma su lugar

| Donde salían | Ahora |
|---|---|
| Pelusa Hada, en la Panadería (dibujo, letrero, historia y secreto) | Pompón Dulce |
| Brotín, el cuentacuentos que visita los mapas | Rulito |
| Los retratos de Chef Merengue, Maese Viruta y Consejera Remache | Pompón, Rulito y Jabato |
| Un portero de Pelota | Jabato |
| Las filas de cinco Mitpets del estandarte del tema «Clásico» y del Comedor | las de `datos/filas.json` |
| Los iconos de cuatro logros | Zumbis, Gordis, Rulito y Nutro |
| Las noticias donde se les nombraba | la especie que los recibe, o Pompón Dulce |

La lámina de la Panadería es un **montaje con dos dibujos de JROV** (`ilustracion/panaderia.py`). Si algún día dibuja la suya, se
guarda en `img/tenderos22/` con los mismos nombres y tamaños.

## Los pasos, en el orden en que se corren

Los nombres, los anfitriones y las historias viven en tablas de otras herramientas, ya corregidas; después de `quita` se
corren las que las leen (desde `herramientas/`, unos diez segundos; los juegos, medio minuto):

```
(cd especies-retiradas && python3 -I aplica.py quita)
(cd especies-retiradas && python3 -I aplica.py filas)
(cd especies-retiradas && python3 -I aplica.py panaderia --lamina <original> --letra <Merriweather-Bold.ttf>)      # solo si cambia el dibujo
(cd juegos3d && python3 build.py)
(cd surtido && python3 -I aplica.py reparto && python3 -I aplica.py paginas)
(cd paquetes && python3 -I integra.py lugares)
(cd surtido && python3 -I aplica.py codice && python3 -I aplica.py dibujos)
(cd primera-pantalla && python3 -I aplica.py moverse)
(cd tesoros && python3 -I aplica.py modulos && python3 -I aplica.py paginas)
(cd secretos && python3 -I aplica.py modulos && python3 -I aplica.py paginas)
(cd confianza && python3 -I aplica.py paginas)
(cd voz && python3 -I aplica.py lugares && python3 -I aplica.py textos)
(cd especies-retiradas && python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM)
```

Correr todo dos veces deja lo mismo que correrlo una. **Para montarlo sobre otra versión**: fundir su rama, quedarse con *sus*
archivos del sitio donde choquen y volver a correr la lista. `v259 … talentos` ya no se puede correr sobre el sitio de hoy
(busca textos que la v27.9 cambió): la frase «Nacen con este talento» la corrige aquí `quita`.

## En el servidor

`supabase/v28.0-coleccion.sql` deja 34 especies en la Gran Colección; sin él nadie podría completarla. No borra datos y se puede
correr antes o después de publicar el sitio.

## Lo que cambió en las tablas de otras herramientas

| Tabla | Cambio |
|---|---|
| `juegos3d/src/datos/talentos.json`, `anclas.json`, `src/kit.js` | 34 especies; cada talento queda con 5 a 7 |
| `juegos3d/src/juegos/pelota.js` | otro portero |
| `surtido/datos/tiendas.json`, `paginas.json` | la Panadería es de Pompón Dulce |
| `paquetes/datos/cruce.json` | los tres retratos de anfitriones |
| `secretos/datos/historias/isla.json`, `tesoros/recursos/tesoros/rivales.js` | la historia, el secreto y el duelo de la Panadería |

Las carpetas de versiones viejas (`especies22`, `ojos`, `pintados24`, `nitidez`, `interiores`, `atuendos`, `mejoras`) y los SQL de antes
los siguen nombrando: cuentan cómo se hizo cada versión, no se publican como páginas y nadie los vuelve a correr.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
python3 pruebas/coleccion_servidor.py                                        # con Postgres local
NODE_PATH=/opt/node-tools/node_modules node pruebas/especies.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
```
