# Aventuras por tierra en las nueve tierras (v26.6)

La propuesta 2 de JROV (26 de diciembre de 2026) pedía, en cada tierra, 10 niveles con sus juegos y un duelo con su
guardián. La v26.1 lo estrenó en el Centro de Mitopía; esta versión lo lleva a las otras ocho. Por qué una Aventura es
como es (cómo se ganan las estrellas, los premios, lo que se guarda) está en el LEEME de `../v261`; aquí va lo nuevo.

| Tierra | Guardián | El duelo |
|---|---|---|
| Centro de Mitopía | Monedita | carrera por el aire: los aros empujan (v26.1) |
| Aldea Aurora | Pipín | bajada en trineo: empuja cada rampa |
| Caldera de Engranes | Ignis | carrera de vagonetas: empuja cada imán |
| Ciudad Coralina | Keta | carrera bajo el agua: empuja cada aro de burbujas |
| Oasis Espejismo | Zarpón | carrera por las dunas: empuja cada espejismo que se atraviesa |
| Isla Draco | Draco | subir la torre antes de que él llegue volando |
| Pueblo Cempasúchil | Nebulo | encontrar más calaveritas que él |
| Villa Dulce | Pompón | los dos tocan la misma canción: gana quien toca más notas |
| Ciudad de los Héroes | Plumas | los dos tocan los tambores del desfile: gana quien toca más notas |

Los niveles, sus pistas y sus metas están en `../juegos3d/src/datos/aventuras.json`; los duelos, en
`../juegos3d/src/aventura/`; cómo se escriben unos y otros, en el LEEME de `../juegos3d`, «Aventuras por tierra».
Esta carpeta es la herramienta que lleva la versión al sitio.

## Cómo está ordenado

```
aplica.py         único punto de entrada: python3 -I aplica.py <paso> [--sitio <raíz>] [opciones]
cambios/          un módulo por paso; cada uno explica arriba qué cambia
recursos/         la página de una Aventura, sus entradas, la hoja de estilo, el módulo del portal y la noticia
datos/            senderos.json: el camino sobre el mapa de cada tierra; version.json: la versión que se cierra
pruebas/          de unidad (Python y Node) y aventura.cjs, en navegador
```

El paso `aventura` nació en la v26.1 para una sola tierra y se mudó aquí al llegar a las nueve.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py juegos      # compila ../juegos3d y reemplaza juegos3d/ del sitio (antes: npm install ahí)
python3 -I aplica.py guardianes  # la cara de cada guardián y la portada de su duelo
python3 -I aplica.py aventura    # la página de cada Aventura, sus entradas y el módulo que guarda las estrellas
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión, copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una. **El servidor no cambia en esta versión.**

## Decisiones que conviene conocer

- **Los guardianes nuevos son provisionales.** Son especies que JROV ya dibujó, escogidas porque van con la tierra. Él
  no ha dicho cuáles prefiere ni si quiere pintar guardianes propios: para cambiar uno basta su nombre y su especie en
  la tabla de niveles y sus imágenes en `datos/senderos.json`.
- **Cada duelo sale de un juego de su tierra**, con el mismo escenario: quien llegó hasta ahí ya sabe jugarlo. En las
  carreras lo que empuja es la regla propia de ese juego (v26.2).
- **Los tableros al azar llevan número de sorteo** (`sorteo`): un nivel reparte siempre las mismas cartas, el mismo
  orden o la misma melodía, y se puede aprender.
- **El Salón de juegos tiene un solo recuadro de Aventuras**, con una tarjeta por tierra: nueve recuadros iguales
  empujaban los juegos fuera de la pantalla.
- **Ninguna parada tapa un letrero pintado del mapa** en una computadora, que es donde se leen; una prueba lo cuida con
  las medidas que la página de cada mapa ya anota (`data-etq`). Por eso también cambió de forma el camino del Centro de
  Mitopía, que venía de la v26.1. En un celular no hay lugar bajo cada parada: sus estrellas van montadas en su orilla.
- **Los puntos de las estrellas 2 y 3 salieron de jugar cada nivel muchas veces** con un jugador automático de reflejos
  parecidos a los de una persona (`../juegos3d/prueba/aventura.cjs`), no de probarlos con niños.
- **Las metas de racha de los dos juegos de ritmo piden dos dedos:** a ratos bajan dos notas a la vez. El jugador
  automático las logra solo cuando juega aprisa; con un dedo no se puede.
- **«Se fue a otra maceta» (Pueblo Cempasúchil, nivel 4) se gana esperando el brinco:** ahí las calaveritas se asoman muy
  poco y duran más después de brincar. Con las reglas de siempre, quien jugaba bien no dejaba brincar a ninguna.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"     # de unidad (desde esta carpeta)
node --test pruebas/*.test.mjs                                     # las reglas de lo que guarda el portal
node pruebas/aventura.cjs [tierra…]                                # las páginas en Chromium
node ../juegos3d/prueba/aventura.cjs [tierra…]                     # los niveles en el motor
```

Las de navegador necesitan Playwright para Node (`NODE_PATH` apuntando a donde esté instalado) y se corren de una en una.
