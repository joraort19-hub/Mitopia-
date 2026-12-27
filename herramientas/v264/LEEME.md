# Centro de Mitopía y el Gran Tablero (v26.4)

Dos pedidos de JROV en una versión.

- **El nombre.** El 27 de diciembre de 2026 pidió: «por favor cambia el nombre de "Isla del gran árbol" por: Centro
  de Mitópia (lugar del Gran árbol)». La tierra del centro se llama **Centro de Mitopía** y lleva de subtítulo
  «Lugar del Gran Árbol» donde hay espacio: la cabecera de su página y su tarjeta y su letrero en el mapa del mundo.
- **El Gran Tablero**, sexta parte de la tercera etapa de su pedido del 26 de diciembre («mejora la calidad, gráficos,
  motor y jugabilidad en los juegos»). Era el único juego que seguía con el motor de antes. Qué cambió por dentro y
  cómo está ordenado: «El Gran Tablero» en el LEEME de `../juegos3d`.

Para el jugador, el Gran Tablero ahora:

- tiene fichas más grandes, cada una sobre un pedestal del color de su jugador, y ninguna tapa a otra en una casilla;
- tiene una cámara que sigue de cerca a quien tira, y otra para el celular de pie;
- pone las tarjetas arriba, sin tapar la ficha, y se cierran al tocarlas;
- tiene pausa y «Jugar otra vez» sin volver a cargar la página;
- ya no pone el botón del dado encima de la lista de turnos en un celular de pie.

Las reglas, los premios y el trato con el portal no cambiaron.

## Cómo está ordenado

```
aplica.py         único punto de entrada: python3 -I aplica.py <paso> [--sitio <raíz>] [opciones]
placa.py          vuelve a rotular la placa del centro del mapa del mundo; se corrió una vez (ver abajo)
cambios/          un módulo por paso; cada uno explica arriba qué cambia
recursos/         textos.css (los textos que se alargaron), la noticia y mapa/ (el mapa del mundo ya rotulado)
datos/            version.json: la versión que se cierra y lo que entra a la copia sin conexión
pruebas/          de unidad, del servidor y de navegador (ver abajo)
```

`comun/`, `pasos/cierre.py` y `pasos/juegos3d.py` son los de `../paquetes/`: no se duplican.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py juegos      # compila ../juegos3d y reemplaza juegos3d/ del sitio (antes: npm install ahí)
python3 -I aplica.py nombre      # los textos, el mapa del mundo, la música y la hoja de estilos
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión, copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una.

**El servidor sí cambia:** `supabase/v26.4-centro-de-mitopia.sql`. El título «Leyenda de <tierra>» y la tierra del
torneo de la semana se arman allá con el nombre. Se aplica junto con la publicación. Mientras el sitio y el servidor
no digan lo mismo, lo único que falla es elegir el título «Leyenda de…» de esta tierra.

## Decisiones que conviene conocer

- **Se escribe «Mitopía»**, con la tilde como en la marca, y no «Mitópia» como venía en el mensaje.
- **«La Isla», sin más, pasa al nombre entero** y no a «el Centro»: en el mapa de esta tierra hay un edificio que se
  llama «Centro» (el Ayuntamiento, con El Heraldo), y «las tiendas del Centro» se leería como las de ese edificio.
- **El artículo cambia con el nombre:** «de la Isla» pasa a «del Centro de Mitopía» y «a la Isla» a «al Centro de
  Mitopía». Lo que el código arma juntando pedazos queda sin artículo («Leyenda de Centro de Mitopía», «Juego de
  Centro de Mitopía»), igual que con las demás tierras: el servidor compara ese texto letra por letra.
- **Los identificadores no cambian** (`isla`, `isla.html`, `aventura-isla.html`, `?t=isla`): los enlaces guardados,
  los récords y las estrellas siguen valiendo.
- **También cambian las noticias viejas**, para que quien las lea encuentre el lugar del que hablan.
- **No cambian** Isla Draco, Isla Errante ni Isla del Puerto Blanco, que son otros lugares; tampoco el «Tren de juguete
  Expreso Isla», que es el nombre de un objeto, ni «la isla» como palabra común en cuentos y secretos.
- **`motor/`, la aplicación de antes, no se tocó:** ninguna página del portal enlaza a ella.
- **La placa del mapa** se rotuló con la misma letra (Fredoka seminegra), el mismo tamaño y el mismo renglón que
  traía; el resto del dibujo es el de JROV. `placa.py` parte del mapa de la v26.3 y no se corre sobre uno ya
  rotulado: cada guardado en WebP pierde un poco de nitidez.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"     # las reglas del nombre, el paso sobre un sitio de muestra, lo que quedó en el sitio, la noticia y la versión
python3 pruebas/v264_servidor.py                                    # títulos y torneo en un Postgres local (ver LEEME.md de ../v256)
NODE_PATH=/opt/node-tools/node_modules node pruebas/nombre.cjs      # navegador: el nombre donde lo ve el jugador, en computadora y en celular
```

El Gran Tablero se prueba en `../juegos3d`: `npm run prueba` (reglas y trazado) y `node prueba/tablero.cjs`.
