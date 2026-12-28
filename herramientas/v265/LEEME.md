# El ambiente de cada lugar y los discos (v26.5)

Lo que faltaba de la propuesta 9 de JROV: «cada edificio tiene su ambiente, como el horno y la campanita en la
Panadería, monedas en el Banco o burbujas en Coralina» y «las canciones se ganan como discos para ponerlas en el Cuarto».
La música por capas llegó en la v26.3.

Los discos estaban en el Cuarto, que se retiró en la v28.3: hoy están en la Orquesta (`orquesta.html`, ver `../tesoros`).

Para el jugador:

- cada mapa y cada edificio suena a lo que es, y a cada lugar se le cuela algo de su tierra;
- arriba en cada lugar hay dos botones, «≈ Ambiente» y «♪ Música», cada uno por su lado y los dos apagados de inicio;
- en la Orquesta hay un estante con diez discos: el de cada tierra se gana jugando sus tres juegos y el del mapa del
  mundo, jugando el Gran Tablero. Al ponerlo da vueltas, salen notas y suena el tema completo.

Cómo está hecho (los sonidos, qué le toca a cada página, los discos) y cómo se le cambia algo está en el LEEME de
`../paisaje-sonoro`. Esta carpeta es la herramienta que lleva la versión al sitio.

## Cómo está ordenado

```
aplica.py         único punto de entrada: python3 -I aplica.py <paso> [--sitio <raíz>] [opciones]
cambios/          un módulo por paso; cada uno explica arriba qué cambia
recursos/         la noticia
datos/            version.json: la versión que se cierra y lo que entra a la copia sin conexión
pruebas/          de unidad (ver abajo)
```

`comun/`, `pasos/cierre.py` y `pasos/juegos3d.py` son los de `../paquetes/`: no se duplican.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py juegos      # compila ../juegos3d y reemplaza juegos3d/ del sitio (antes: npm install ahí)
python3 -I aplica.py paisaje     # paisaje-sonoro.js, los bloques del portal, los botones y los discos
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión, copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una. **El servidor no cambia en esta versión.**

## Decisiones que conviene conocer

- **Había dos ambientes de antes, y se encimaban.** Uno (v21) sonaba solo en tres páginas, sin botón y encendido de
  inicio; el otro (v23.8) tenía su botón bajo los mapas. Los dos usaban la misma preferencia con valores de inicio
  contrarios: el botón decía «apagado» mientras los pájaros sonaban. Ahora hay uno solo, y el botón dice la verdad.
- **El ambiente viene apagado, como la música.** Nada suena en el portal sin que el jugador lo pida, y nada suena donde
  no se vea el botón para callarlo. A quien había encendido el ambiente se le queda encendido.
- **El ambiente va un poco abajo de la música**, para que juntos no compitan. Se midió, no se puso de oído.
- **Los discos se ganan jugando, no ganando:** basta un récord en cada juego de la tierra. No cuestan monedas.
- **La Escalada no cuenta para ningún disco:** mezcla los juegos de todas las tierras.
- **Los títulos de los discos son nuestros,** no de JROV; están juntos en `$DISCOS` para cambiarlos fácil.
- **La portada de cada disco es el escudo de su tierra,** dibujado por JROV; el vinilo es puro CSS.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"     # el paso sobre un portal de muestra y el del sitio, la noticia y la versión
```

Lo que suena y lo que ve el jugador se prueba en `../paisaje-sonoro`: `node --test pruebas/*.test.mjs` y, en un navegador,
`node pruebas/paisaje.cjs`.

## Lo que queda fuera

- Nadie ha oído los ambientes: se midieron y se revisó su espectro. `node muestra.cjs --ambientes` en
  `../paisaje-sonoro` los graba para oírlos sin abrir el sitio.
