# Paisaje sonoro: la música de cada tierra (v26.3)

Quinta parte de la tercera etapa del pedido de JROV del 26 de diciembre de 2026 («mejora la calidad, gráficos,
motor y jugabilidad en los juegos»). JROV eligió que la música de Mitopía se genere por código, sin archivos de
sonido; esta versión es la banda sonora por capas de la propuesta 9.

- **Diez temas:** uno para el mapa del mundo y uno por tierra.
- **Crecen con el jugador:** en el mapa de una tierra suena la base, dentro de un edificio entra la melodía y en
  sus juegos entra el ritmo; una racha le suma adornos.
- **Siguen el reloj del mundo:** al cambiar de página el tema retoma donde iba.
- **Viene apagada.** Se enciende con el botón «♪ Música» que hay en cada página, o en Ajustes.

Con la misma compilación de los juegos entran arreglos de encuadre (ver «Pantallas angostas» y «Reglas del motor»
en el LEEME de `../juegos3d`):

- en un celular de pie los juegos se ven enteros, y el botón de pantalla completa acuesta el celular;
- la mascota se ve completa en los 27 (en 8 quedaba cortada, fuera de cuadro o tapada) y en Gol de héroe el
  balón espera a la vista;
- en Luciérnagas y Fantasmas ningún blanco nace ni vuela fuera de la pantalla;
- el letrero de ayuda de abajo dobla a dos renglones en pantallas angostas, y nada lo tapa (en Saltos de héroe lo
  tapaba la barra de carga);
- de pie ya no se asoma el borde del mundo: el cielo pintado del Trineo se desvanece hacia la bóveda y a la Torre
  del castillo no se le ve la base;
- los avisos que flotan al centro ya no pisan el marcador, y en los dos memoramas la sombra de un árbol ya no cae
  sobre las cartas.

`node ../juegos3d/prueba/encuadre.cjs` vigila todo eso.

La música misma (los temas, cómo se escribe uno y cómo suena cada nota) está en `../paisaje-sonoro`, con su LEEME.
Esta carpeta es la herramienta que llevó la versión al sitio.

**El paso `paisaje` se mudó a `../v265`.** Ponía en el portal el botón «♪ Música» y lo que decide qué tema le toca a
cada página. La v26.5 le sumó el ambiente de cada lugar y los discos del Cuarto, y su fuente quedó junto a la música,
en `../paisaje-sonoro/portal`. Aquí quedan los pasos que no dependen de eso.

## Cómo está ordenado

```
aplica.py         único punto de entrada: python3 -I aplica.py <paso> [--sitio <raíz>] [opciones]
cambios/          un módulo por paso; cada uno explica arriba qué cambia
recursos/         la noticia
datos/            version.json: la versión que se cierra y lo que entra a la copia sin conexión
pruebas/          de unidad: la noticia y la versión
```

`comun/`, `pasos/cierre.py` y `pasos/juegos3d.py` son los de `../paquetes/`: no se duplican.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py juegos      # compila ../juegos3d y reemplaza juegos3d/ del sitio (antes: npm install ahí)
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión, copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una. **El servidor no cambia en esta versión.**

## Quién decide qué

- **El portal** decide qué tema le toca a cada página y qué tan adentro está (`$paisajeDe`, en
  `../paisaje-sonoro/portal/paisaje.portal.js`), guarda la preferencia y pone el botón.
- **`paisaje-sonoro.js`** (compilado de `../paisaje-sonoro`) toca. El portal lo pide solo si la música está
  encendida: quien nunca la enciende no lo descarga.
- **Los juegos** tocan ellos mismos, con la misma partitura, compilada dentro de cada juego.

## Decisiones que conviene conocer

- **Una sola preferencia.** El botón mueve `musica`, la misma preferencia que ya existía en Ajustes para la «música
  de caja». Esa melodía de antes se quita: usaba la misma preferencia y sonaría encima. Su casilla de Ajustes se
  queda, con el nombre «Música de cada tierra».
- **Dónde va el botón.** Al final del caminito de migas, que está en todas las páginas menos la portada; en la
  portada tiene su propio renglón. Donde el botón no se ve, la música tampoco suena.
- **Páginas sin tierra** (Mi cuenta, la Mochila…): sigue el tema de la última tierra por la que pasó el jugador, y
  el del Centro de Mitopía si aún no pasó por ninguna.
- **En las páginas de juego y de Aventura el portal calla:** ahí el tema lo lleva el juego, para que no suenen dos.
- **En los juegos la música sigue como estaba:** encendida de inicio, con su botón de sonido y el menú de pausa.
- **El «Ambiente» de los mapas** (viento, mar, campanas) se dejó como estaba, con su propio botón. La v26.5 lo
  reemplazó por el ambiente de cada lugar.
- **El bloque del portal solo usa lo que alcanza.** Va al nivel principal de `portal.js`; las tablas de tierras
  del ambiente (`TI`, `tierra()`) viven dentro de otro bloque y desde ahí no existen. Por eso la tierra de la
  página sale de `$ti` y `$tt`. Una prueba con Node revisa que el bloque no use ningún nombre fuera de su alcance.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"     # la noticia y la versión
```

La música, lo que decide el portal y lo que sale a las bocinas se prueban en `../paisaje-sonoro`; lo que toca a los
juegos, en `../juegos3d` (`npm run prueba`).
