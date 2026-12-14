# PDF de mecánicas de los juegos (v23.3)
`python3 genera.py` arma `Mitopia-mecanicas-de-los-juegos.pdf` con Chrome (Playwright) a partir de una página HTML.
Los datos de cada juego (tiempo, vidas, multiplicador, puntos) están en la lista `J` y se revisaron contra `herramientas/juegos3d/src/juegos/*.js`; los títulos se leen de ahí (ajusta la ruta del inicio si cambia).
Si cambia un juego, actualiza su fila en `J` y vuelve a generar.
