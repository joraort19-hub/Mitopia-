# Talentos de especie (v25.9)

Primera parte de la tercera etapa del pedido de JROV del 26 de diciembre de 2026 («mejora la calidad, gráficos,
motor y jugabilidad en los juegos»): la propuesta 1 de las 20, que él aprobó con «aplica estos cambios».

Cada una de las 37 especies recibe uno de seis talentos que cambia la forma de jugar, y cada uno de los 27 juegos
dice qué talento le conviene. El talento crece con el vínculo que ya existía: despierta en el nivel 2, mejora en
el 4 y en el 6 deja una estela. Los récords se guardan aparte con y sin talento, para que las tablas sigan justas.

| Talento | Qué hace | Especies |
|---|---|---|
| Alas | planea y da doble salto | Aeris, Celeste, Flamas, Pip, Plumas, Siseo, Zumbis |
| Aletas | nada más rápido y aguanta las corrientes | Burbu, Croac, Keta, Nebulo, Nutro, Pipín |
| Zancada | arranca veloz | Aullo, Brinco, Chispita, Pelusa, Zarpón, Zig |
| Fuerza | rompe un obstáculo por partida | Gordis, Jabato, Krok, Pintas, Rino, Ruge |
| Suerte | atrae lo que brilla cerca | Brotín, Kipo, Peco, Pelusi, Pompón, Rulito |
| Memoria | segundos extra y una pista | Draco, Ignis, Mono, Ruko, Trompo, Zen |

El reparto (qué especie, qué juego, qué texto) es una sola tabla: `../juegos3d/src/datos/talentos.json`. Lo que el
talento hace dentro de cada juego está en `../juegos3d` (su LEEME, sección «Talentos de especie»). Esta carpeta
es la herramienta que lleva la versión al sitio: como el sitio no tiene una fuente ordenada, cada cambio es un
paso exacto y repetible.

## Cómo está ordenado

```
aplica.py         único punto de entrada: python3 -I aplica.py <paso> [--sitio <raíz>] [opciones]
cambios/          un módulo por paso; cada uno explica arriba qué cambia
recursos/         talentos.portal.js y talentos.css (lo que entra al portal), los 6 iconos y la noticia
datos/            la versión que se cierra y lo que entra a la copia sin conexión
pruebas/          de unidad, de navegador, del servidor y del camino en línea (ver abajo)
```

`comun/` (cambios sobre texto, el sitio como carpeta, la carpeta de una versión), `pasos/cierre.py` y
`pasos/juegos3d.py` son los de `../paquetes/`: no se duplican.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py juegos      # compila ../juegos3d y reemplaza juegos3d/ del sitio (antes: npm install ahí)
python3 -I aplica.py talentos    # iconos, recuadro de cada juego, etiquetas, $talentos en portal.js y tablas en línea
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión, copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una.

**Al publicar, el servidor va primero.** `../../supabase/v25.9-talentos.sql` se aplica antes de subir el sitio: el
sitio nuevo registra cada marca con su talento, y el servidor de antes no conoce ese dato. Al revés no hay
problema: con las reglas nuevas, el sitio de antes sigue registrando marcas, que quedan como «sin talento».
Antes de aplicarlo conviene comparar las funciones que redefine con las que hay en producción (`registrar_record`,
`tabla_semanal`, `mitopia_torneo_tabla`, `reto_lanzar`, `adm_records`, `adm_borrar_record`, `adm_resumen` y
`adm_jugador`), por si alguna cambió fuera del repositorio.

## Qué cambió y por qué

| Tema | Qué pasaba | Qué se hizo |
|---|---|---|
| La especie no importaba al jugar | Todas las criaturas jugaban igual | Cada especie tiene un talento y cada juego dice cuál le conviene; el talento cambia el juego (doble salto, imán, arranque, pistas…) |
| El vínculo no servía en los juegos | Era solo un medidor del cuidado | El talento despierta en el nivel 2, mejora en el 4 y en el 6 deja una estela |
| Con quién se entra | El juego usaba a la criatura que acompaña, sin decirlo | La página del juego dice quién entra y cómo le va, deja cambiar de criatura ahí mismo y ofrece «Entrar sin talento» |
| Récords | Una marca por jugador y juego | Dos: sin talento y con talento. En el dispositivo, en el Salón de la fama mundial, en las tablas de la semana y en el Centro de mando |
| Torneo por tierra | Todos se medían contra la mejor marca de la semana | Sin talento, contra la mejor sin talento; con talento, contra la mejor de todas. A cada quien le cuenta lo que mejor le quedó |
| Retos entre jugadores | La meta era la mejor marca | La meta es la mejor marca sin talento y solo se supera jugando sin talento |

Decisiones que conviene conocer:

- **El reparto es una propuesta.** Qué talento tiene cada especie y cuál le conviene a cada juego lo decidió quien
  programó, buscando que cada talento tenga 6 o 7 especies y 3 a 6 juegos. Cambiarlo es editar `talentos.json`.
- **Un talento por juego.** Fuera del juego que le conviene, el talento no hace nada: así entrar con cualquier
  criatura nunca es peor que antes.
- **Los iconos son provisionales.** Los 6 de `recursos/talentos/` están hechos por código. Los definitivos los
  dibuja JROV con la ficha que se le entregó; al llegar se cambian esos archivos y se vuelve a correr `talentos`.
- **Lo que es igual para todos va escrito en la página** (recuadro del juego; etiquetas del Salón, del Refugio y
  de la Enciclopedia), y solo lo que depende de quién juega se arma en el navegador: así la página no brinca al
  cargar.
- **La categoría la dice el juego, igual que los puntos.** El servidor comprueba que el talento exista y que la
  partida sea posible en el tiempo jugado; no puede saber si el talento de verdad contó.
- **El récord con talento del dispositivo** se guarda en `clasico.recordsTalento`, junto a `clasico.records`. La
  medalla «Leyenda» sigue mirando las marcas sin talento.
- **De visita se juega sin talento:** el Mitpet de muestra no tiene vínculo.
- **Los retratos guardados no se invalidan:** esta versión no toca los dibujos con los que se arman.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"     # de unidad (desde esta carpeta)
node pruebas/talentos.cjs                                          # el sitio en Chromium, de visita y con cuenta
python3 pruebas/v259_servidor.py                                   # las reglas SQL en un Postgres local
python3 pruebas/v259_nube.py                                       # una partida en línea contra un Supabase de mentira
npm run prueba                (en ../juegos3d)                     # la tabla de talentos y sus reglas
node ../juegos3d/prueba/juegos.cjs --talento                       # los 27 juegos con su talento activo
node ../juegos3d/prueba/juegos.cjs                                 # los 27 juegos sin talento
```

Las de navegador necesitan Playwright (`NODE_PATH` para las de Node) y se corren de una en una. Las dos últimas de
Python necesitan psycopg2 y un Postgres local; cómo levantarlo está en `../v256/LEEME.md`.

## Lo que no entró

- **El Centro de mando en el navegador.** La lista de récords y la ficha del jugador muestran la categoría; se
  probaron sus funciones del servidor, pero no la pantalla, porque entrar pide la clave de la administración.
- **El Gran Tablero** no usa talentos.
- **Sin medir:** qué tanta ventaja da cada talento con jugadores reales. Los valores están en tablas al principio
  de cada juego o molde, para ajustarlos sin tocar la lógica.

## Lo que sigue

La Escalada del Gran Árbol, Aventuras por tierra (empezando por el Centro de Mitopía), mecánicas propias para los juegos que hoy
comparten molde, paisaje sonoro por código y poner al día el Gran Tablero.
