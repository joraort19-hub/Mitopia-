# Juegos 3D de Mitopía (v22.2)

Fuente de los 27 juegos y del Gran Tablero (three.js, WebGPU con respaldo WebGL2).

- `src/`: motor (`nucleo.js`, `kit.js`, `main.js`), un archivo por juego en `src/juegos/` y el tablero en `src/tablero/tablero.js` (coordenadas de la ilustración de JROV en `ANILLO_JROV` / `CENTRO_JROV`).
- `npm install` y luego `python3 build.py`: compila con esbuild y reemplaza la carpeta `juegos3d/` del sitio (ajusta la ruta `W` dentro de `build.py`).
- `portal/`: scripts que generan las páginas `juego-*.html`, `juegos.html` y el enlace con `portal.js` (trabajan sobre copias en `bak/`).
- `prueba/`: `juegos.py` (todos los juegos con toques al azar), `bot.py` (los juega bien), `tablero.py` (partidas completas del tablero), `portal.py` (punta a punta con cuenta), `previas.py` (rehace `img/juegos/*.webp`).
- Al terminar: agregar archivos nuevos al `MAN` de `sw.js` y correr `herramientas/build.py`.
