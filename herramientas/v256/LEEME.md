# Mitopía en el celular (v25.6)

Los arreglos que pidió JROV el 25 de diciembre de 2026 en su nota «Arreglos para Mitopía», más el retiro de los
atuendos puestos, que pidió ese mismo día. Como el sitio no tiene una fuente ordenada, cada arreglo es un paso que
hace cambios exactos y repetibles sobre los archivos publicados: correr un paso dos veces deja lo mismo que correrlo una.

## Cómo está ordenado

```
aplica.py         único punto de entrada: python3 -I aplica.py <paso> [--sitio <raíz>] [opciones]
cambios/          un módulo por pedido; cada uno explica arriba qué pasaba y qué cambia
  __init__.py       lo que comparten: leer recursos y datos, aplicar cambios exactos, quitar lo que sobra
recursos/         lo que se copia al sitio, escrito legible: JavaScript, CSS y la noticia
datos/            listas que usan los pasos (reglas de estilo que sobran, versión que se cierra)
pruebas/          prueba_*.py (de unidad), v256_prueba.py (con Chrome) y v256_nube.py (la nube, con dos dispositivos)
```

`comun/` (cambios sobre texto, el sitio como carpeta) y `pasos/cierre.py` son los de `../paquetes/`: no se duplican.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py menus       # desplegables: un toque abre y se queda; otro toque elige; tocar fuera cierra
python3 -I aplica.py mochila     # Tu comida, Tu mochila, Pinceles mágicos, Accesorios
python3 -I aplica.py lugares     # sin clima ni noche en mapas y lugares
python3 -I aplica.py celular     # acomodo en pantallas angostas
python3 -I aplica.py nube        # la partida de la nube se baja sola
python3 -I aplica.py atuendos    # los Mitpets ya no se visten; fuera el Vestidor
python3 -I aplica.py buscador    # el buscador solo ofrece páginas que existen
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión, copia sin conexión (siempre al final)
```

Partiendo de la v25.5, correrlos en ese orden da exactamente los archivos de la v25.6.

## Qué cambió y por qué

| Pedido | Qué pasaba | Qué se hizo |
|---|---|---|
| Menús desplegables | La hoja de estilo abría el panel con `:hover` y `:focus-within`. En una pantalla táctil eso ocurre a medio toque: el panel aparecía bajo el dedo y el mismo toque elegía una opción | Los menús se abren y cierran solo con toque o clic (`$menus`, recursos/menus.portal.js). En el celular las ocho secciones se ven en dos filas, el panel cuelga del listón sobre un telón y cada opción lleva su insignia «NUEVO» debajo del texto. Con ratón y pantalla ancha siguen asomándose al pasar por encima |
| Mochila | «Tu mochila» se ponía antes que la comida | Va después; el recuadro de la comida se llama «Tu comida» |
| Clima y noche | De noche los mapas se oscurecían con un filtro, la Isla cambiaba a su dibujo nocturno y caían lluvia o niebla según el «clima del día» | Las ilustraciones se ven igual a cualquier hora. Se quitó el clima del día entero. Quedan las estaciones del año y el tema oscuro de la interfaz, que ya no toca los dibujos |
| Revisión en celular | La barra del jugador medía dos renglones y era transparente con un tema puesto; abajo se encimaban la criatura, el aviso «en línea» y el botón «Ambiente»; «Ir a» ocupaba hasta siete filas | Barra de un renglón y opaca, criatura a la derecha, aviso «en línea» recogido en un botón, «Ambiente» bajo el mapa, «Ir a» en un renglón que se desliza, botones más altos para el dedo |
| Partida en la nube | El portal anota cosas con solo abrir una página; eso se tomaba por un cambio hecho en el dispositivo y, si la nube también había cambiado, salía «Tu partida cambió en dos lugares» | La nube manda: su partida se baja sola. Si el dispositivo traía avance sin subir (se jugó sin conexión), esa partida se guarda aparte 7 días y un aviso que no estorba ofrece recuperarla |
| Atuendos | La ropa y los objetos puestos no se ajustaban a los diseños de las criaturas | Ninguna criatura se dibuja con algo puesto (una sola función: `sinPuesto256` en portal.js). Fuera el Vestidor, su código, sus estilos y todo lo que mandaba a él. Los accesorios siguen en la mochila de cada quien, para vender o cambiar |
| Buscador | Su lista de páginas era la de la v24.4: ofrecía 53 páginas que ya no existen, más el Vestidor | La lista se filtra contra las páginas que hay; el navegador vuelve a bajar su copia del catálogo |

Decisiones que conviene conocer:

- **Atuendos apagados, no borrados.** JROV dijo «por ahora». El motor de dibujo (`motor/`) conserva su código de atuendos
  y el arte por capas sigue en `img/`; ya nadie los pide. Si vuelven: deshacer `RETRATOS_SIN_NADA_PUESTO` en
  `cambios/atuendos.py` y reponer el Vestidor desde la v25.5.
- **Nadie pierde piezas.** Lo que una criatura llevaba puesto nunca salió de la lista de accesorios de la partida; al
  cargarla solo se vacía «lo puesto». La mochila y el Almacén rápido muestran ahora todas las piezas.
- **El encargo de Pelusi** pedía ponerle accesorios a la criatura: ya no se podría terminar. Ahora pide reunirlos
  («El escaparate de la Boutique»); quien lo tenía a medias conserva su avance.
- **La Sastrería de Tuercas** (Caldera de Engranes) abría el Vestidor; ahora abre la Boutique, con su misma escena. Su
  frase propia vive en `../paquetes/datos/lugares.json` («frases»), para que `integra.py lugares` regenere lo mismo.
- **Los retratos guardados no se invalidan**: la clave de cada retrato incluye lo que la criatura lleva puesto, así que una
  que estaba vestida se vuelve a dibujar sola. Por eso el cierre cambia el pie y no la clave de retratos.
- **El tema oscuro de la interfaz se queda** (de noche, o si se elige en Ajustes): cambia fondos y textos, no los dibujos.
- **Código viejo que no se tocó**: los tintes del Baúl de Curiosidades están retirados desde la v24.4 y su código sigue en
  portal.js sin que nada lo llame. Retirarlo es una limpieza aparte.
- **Límites de la nube**: si se cambia de página antes de uno o dos segundos, la bajada ocurre en la página siguiente; con
  dos dispositivos jugando a la vez de verdad, gana la última subida (como antes).

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"    # 19 de unidad, sin sitio ni navegador (desde esta carpeta)
python3 pruebas/v256_prueba.py                                   # el sitio en Chrome: 104 revisiones, unos 12 minutos
python3 pruebas/v256_prueba.py --solo menus,atuendos             # solo algunos temas
python3 pruebas/v256_nube.py                                     # la nube con dos dispositivos: 24 revisiones
```

`v256_prueba.py` necesita playwright y Pillow, y un Chrome en `/usr/bin/google-chrome` (o `CHROME=<ejecutable>`).
Sirve el sitio desde el disco y no sale a la red. Recorre los ocho menús opción por opción, las 128 páginas a 360 y
390 px, los mapas a las 22 h y a las 12 h, y una partida con criaturas vestidas.

`v256_nube.py` necesita además psycopg2 y un Postgres local donde dice `../prueba-nube/servidor.py`
(`host=/tmp port=5499 user=postgres`). Crea la base de pruebas en cada corrida con las reglas de `supabase/`.
Para levantar uno desechable:

```
su postgres -c "/usr/lib/postgresql/16/bin/initdb -D /tmp/pgd"
su postgres -c "/usr/lib/postgresql/16/bin/pg_ctl -D /tmp/pgd -o '-p 5499 -k /tmp' start"
```

Las pruebas de versiones anteriores siguen sirviendo. Las que revisaban algo que esta versión retira se pusieron al
día en el mismo cambio, para que ninguna falle «porque sí»:

| Prueba | Qué se le cambió |
|---|---|
| `../mejoras/v238_prueba.py` | Ya no busca el letrero del clima; de noche comprueba que el mapa se ve como de día y que el botón de ambiente no flota sobre la barra. |
| `../mejoras/v244_prueba.py` | Leía la partida abriendo el Vestidor; ahora abre la mochila. |
| `../mejoras/v249_prueba.py`, `v250_prueba.py`, `v251_prueba.py` | Sin las revisiones del Vestidor. El motor de atuendos se sigue probando (`v249`, `v252`, `v253`), porque se queda en el sitio. |
| `../paquetes/pruebas/v255_prueba.py` | El número de versión se comprueba como «25.5 o posterior», igual que ya hacía la de v25.4. |

Lo único que deja de aplicar es el paso 6 de `../prueba-nube/escenario2.py` (el recuadro de elegir partida ya no
existe; lo cubre `v256_nube.py`). `v251_prueba.py` señala `SUPABASE.md` cuando se corre sobre el repositorio: es la
advertencia del manual, no una llave. Conviene correrlas de una en una: dos pruebas de navegador a la vez se quitan
tiempo y alguna revisión con esperas cortas puede fallar sin motivo.
