# Las ilustraciones de JROV (v28.2)

JROV pidió el 28 de diciembre de 2026 más diseños en Avatares y llenar el mundo de Mitopía con los dibujos de su carpeta,
«de una manera muy lógica» y con «una perspectiva muy artística y estética». Después pidió que ninguna ilustración saliera
recortada: «se necesita acomodar, de manera estética y con un acomodo totalmente perfecto».

| Qué | Cuánto | Dónde se ve |
|---|---|---|
| Avatares | 12 obras de autor y 41 retratos de bolsillo | `album.html?hoja=avatares`, el retrato de arriba y el pasaporte |
| Objetos | 275 piezas y 32 accesorios (seis llegaron con la v29.4; de `../ilustrador` llegaron 133 con la v29.9, 19 con la v30.1, 34 con la v30.3 y 12 con la v30.4), más un órgano de burbujas redibujado | las tiendas de cada tierra y su ficha en el Códice |
| Jardín | la escena del claro, la maceta, el brote, la flor y 17 piezas que hacen algo | `jardin.html` |
| Lugares | el Gran Árbol por dentro, con su farolito, y el Mirador con sus nueve tierras y su barandal (v29.4) | `arbol.html`, `arbol.html?hoja=mirador` |
| Constelaciones | las 23 que dibujó JROV; las otras 18 son de `../ilustrador` (v29.4) | `cielo.html` y la Enciclopedia |
| Mundo | partículas, cielo de hoy, puestos, sorpresas, adviento, piñata, Modo foto, cartas y pantallas vacías | mapas y páginas de cada cosa |
| Completados | 207 objetos de la espalda y 5 Mitpets faraónicos | donde ya estaban |
| Acomodo | el retrato, los retratos chicos de los Mitpets (`img/especies/*.svg`, ya de cuerpo entero), los interiores con secreto, portadas, mapas, tarjetas y Mirador | 224 páginas y lugares |

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py avatares  [--arte <carpeta>]
python3 -I aplica.py objetos   [--arte <carpeta>]
python3 -I aplica.py completos --arte <carpeta de completa.py>
python3 -I aplica.py dibujos   [--arte <carpeta>] [--solo <destino>…]
python3 -I aplica.py acomodo
python3 -I aplica.py jardin
(cd ../portal && npm run arma)
```

Sin `--arte` solo se ponen el código y los estilos: los dibujos ya publicados se quedan como están. Después de `objetos` se
corre la lista de `../surtido/LEEME.md`, luego `../secretos` (`paginas`) y la de `../cimientos/LEEME.md`, con su `inventario`. Al
final, el cierre de aquí:

```
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

Cada vez que entran objetos hace falta un `supabase/v*-coleccion.sql` que los sume a la Gran Colección del servidor (v28.2, v28.3, v29.4, v29.9, v30.1, v30.3, v30.4 y v34.0).
`pruebas/coleccion_servidor.py` comprueba que cuente los mismos que el sitio.

## Los dibujos que estaban cortados

En la v24.2, `../espalda24/corta.py` recortó cada celda de las hojas de JROV al 68 % de su alto para no llevarse el letrero, y a
los objetos más altos les faltó la parte de abajo. JROV ya no tiene esas hojas, así que `completa/completa.py` los reconstruye: sigue
el contorno hasta cerrarlo, pinta por dentro con la red LaMa y repasa la línea. Se corre una sola vez, en la computadora de quien
trabaja; el sitio no usa nada de eso. Los originales cortados siguen en la historia del repositorio (antes de la v28.2).

Qué se le hizo a cada uno está en `datos/completos.json`. En la misma carpeta, `jardin.py` hace la escena del claro con la «Fuente de los
deseos» de JROV, `patio.py` quita la piñata de su patio y `tablero.py` arma la portada y el icono del Gran Tablero.

## Cada ilustración, completa

`pruebas/completas.cjs` abre cada página y cada lugar y mide lo que le falta a cada dibujo: lo que corta su marco, lo que le tapa otro
elemento y si quedó estirado. Falla si algo pasa del 3 % y no está en `PERMITIDAS`, con su porqué. Conviene correrla con cada página o
marco nuevo. Tres reglas que salieron de ahí:

- El botón, el letrero o la invitación van **debajo** del dibujo, no encima (`.portada-juego`, `.tarjeta.maquina`, `html.con-secreto`).
- Un marco compartido tiene la forma de lo que enseña: 3:2 para los mapas y 16:9 para portadas e interiores. El mapa del Centro mide
  4:3; en esos marcos se usa `img/isla-3x2*.webp` (`vistaDeTierra` en el portal).
- Una figura con patas o cola va con `object-fit: contain`; `cover` es solo para escenas con la misma forma que su marco.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
NODE_PATH=/opt/node-tools/node_modules node pruebas/completas.cjs [--modo celular] [--parte 0/4] [página…]
(cd ../portal && node --test prueba/avatares.test.mjs prueba/jardin.test.mjs)
```

## Decisiones que conviene conocer

- **Dibujos repetidos**: con la regla de JROV del 24 de diciembre (se reemplaza solo si se ve mejor) se quedaron el pandero, el abanico y la
  diadema de «Mitopía arte nuevo», y el cofre, la lámpara de cúpula y el reloj de agua de «Entorno de pruebas». No se usaron
  `cur-ins-ocarina` ni `gramofono-campanilla`: ya hay una ocarina y un gramófono.
- **`n25-her-panoleta-marinero-puerto-viejo.png`** trae unas sandalias aladas y así entró. La pañoleta y el biombo de celosía son objetos nuevos: van con los demás
  de `../taller/datos/pendientes.json`.
- **Las sorpresas y los puestos** que JROV no dibujó (cuatro y cinco) los pintó el Ilustrador en la v29.7: `../ilustrador/LEEME.md`.
- **Los cuatro fondos de cuarto** son estudios del Modo foto, porque JROV pidió quitar el Cuarto.
