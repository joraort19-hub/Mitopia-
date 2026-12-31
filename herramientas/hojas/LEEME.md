# Menos páginas, más ordenadas (v32.0)

JROV aprobó el 30 de diciembre de 2026 las listas «Quitar», «Juntar» y «Pausar» de la revisión total y sus propuestas 16 a 22: «aplica también
todas estas propuestas de manera lógica y muy ordenada». El sitio pasó de 172 páginas a 60 archivos sin que se perdiera nada de nadie.

| Propuesta | Qué quedó | Dónde se cambia |
|---|---|---|
| 16 Cuaderno de misterios | la Trenza, el misterio, los Anillos, los secretos, los hallazgos y la bitácora, en `cuaderno.html` | `datos/paginas.json`, `recursos/propias` |
| 17 Álbum | las colecciones, en `album.html`, con cuánto le falta a cada una | `../portal/src/mundo/coleccion.js` |
| 18 Tu día en cinco | un cuidado, una partida, un hallazgo, un encargo y una sorpresa, en `diarias.html` | `../portal/src/mundo/tu-dia.js` |
| 19 Lo social por etapas | trueques y retos, con 25 activos a la semana; clubes, con 100; la meta de la comunidad, con 300. Los enciende JROV | `../centro/recursos/mando-mundo.js`, `supabase/v32.0-social.sql` |
| 20 Menos páginas | las hojas (abajo) | esta carpeta |
| 21 Seis temas | Bosque dorado, Retazos, Noche de cine, Maquinitas, Cielo de globos y Navidad nevada, también por dentro | `../pieles`, `../ilustrador`, `supabase/v32.0-temas.sql` |
| 22 Doce fiestas | una al mes, con cuento, objeto y una tierra que se viste | `../portal/src/datos/fiestas.json`, `supabase/v32.0-fiestas.sql` |

## Las hojas

Varias páginas viven juntas en un archivo, cada una en su hoja: `comedor.html` es el Comedor y `comedor.html?hoja=sopa`, el Valle de la Sopa.

- Cada hoja tiene un renglón `<meta name="hoja">`, con su título y lo que va en el `<body>` (de ahí sabe el portal qué pintar), y un
  `<template data-hoja>` con su contenido. La primera es la portada: se abre con el puro nombre del archivo.
- `MITOPIA_HOJA` (primer bloque de `pref.js`) dice en qué página estás. Nadie más lee la dirección para saberlo: `MITOPIA_HOJA.es(otra)`
  compara y `MITOPIA_HOJA.con('accion=x')` arma un enlace a la misma.
- `hojas.js` pone el contenido antes de que nada se pinte; las demás hojas no bajan ni sus imágenes.
- `data-cuando="adviento"` en un enlace: solo se ve en esa temporada. `data-cuando="cuenta"`, en el menú: no sale de visita.
  `data-social="clubes"`: solo si esa parte está encendida.
- **Las direcciones de antes se siguen abriendo** (`direcciones.js`): las contesta `sw.js` sin preguntar a la red y, si no está, `404.html`. Por
  ese camino pasa lo que dice qué se quiere ver, nunca una acción.

**Para cambiar el contenido de una hoja se edita su página.** Tienen su fuente aparte solo la Carta (`../cimientos`), los textos legales y
para familias (`../confianza`), el Reglamento (`../centro`) y el Códice (`../surtido`): sus pasos la ponen con `paginas.pon`.
Una herramienta que lea páginas usa `comun/hojas.py` (`vistas`, `vista`, `existe`, `cambia`), que no distingue entre un archivo y una hoja.

## Sumar una página

1. ¿Cabe en una que ya existe? Se escribe en `recursos/propias/<clave>.html`, se anota en `datos/paginas.json` (sin archivo) y se corre `junta`.
2. Va en el menú (`datos/menu.json`) y en el Mapa del sitio (`../paquetes/datos/mapa-del-sitio.json`); el cierre avisa si falta ahí.
3. Una página que se quita se anota en `datos/salen.json` con la que la reemplaza, y se corre `direcciones`.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py junta          # con --desde <otra copia>, si una rama trae todavía los archivos sueltos
python3 -I aplica.py direcciones    # las de hoy en el sitio y en las herramientas que siguen trabajando; borra las que salen
python3 -I aplica.py lugares        # los seis lugares que cambian de oficio
python3 -I aplica.py textos         # lo que nombraba algo que ya no está
python3 -I aplica.py fiestas        # las cintas de papel picado y el recuadro del Heraldo
python3 -I aplica.py menu           # el menú y los enlaces del pie
python3 -I aplica.py marco          # pref.js, hojas.js, 404.html, sw.js y los estilos de las pestañas
(cd ../primera-pantalla && python3 -I aplica.py moverse)    # si cambió el letrero de un mapa: su lista en el Mapa del sitio
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

Correr un paso dos veces deja lo mismo que correrlo una. **Para montarla sobre otra versión**: fundir su rama, traer con `junta --desde` lo que
cambió en páginas que aquí ya son hojas y volver a correr la lista.

Con esta versión se jubilaron los pasos `paginas` de `anillos`, `copa`, `pociones`, `secretos`, `sin-cuarto`, `tesoros` y `trenza`, `quita` de
`pastel-gigante` y `sitio` de `voz`: creaban archivos sueltos. El Mapa del sitio y el buscador se arman solos en el cierre.

## Lo social, por etapas

Está en pausa de fábrica: `mitopia_ajuste('apagados')` en el servidor y `recursos/mundo.pref.js` en el sitio. El Centro de mando, pestaña Mundo, dice
cuánta gente activa hay y qué ya se puede abrir; JROV lo enciende con un toque. Pausar **no borra nada**: quien ya tenga un club o un trueque
abierto lo sigue viendo y puede cerrarlo.

## Antes de publicar el sitio: Supabase

`supabase/v32.0-social.sql`, `v32.0-temas.sql` y `v32.0-fiestas.sql`, en cualquier orden y antes que el sitio. Ninguno borra datos y los tres se
pueden correr varias veces.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"    # que cada hoja, pestaña y dirección de antes abra lo suyo
node --test pruebas/*.test.mjs                                    # las direcciones de antes, con lo que pedían
python3 pruebas/etapas_servidor.py                                # lo social, los temas y las fiestas en un Postgres local
```
