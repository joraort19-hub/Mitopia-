# El medidor del día de los Mitopuntos (v26.8)

La mejora 11 de las 40 que JROV revisó el 27 de diciembre de 2026, «Tope diario a la vista»: *un medidor de los
Mitopuntos que pagan los juegos; al llenarse siguen dando récords y estrellas*.

Hasta la v26.7 cada juego pagaba 3 partidas al día. Para no dejar premio sin cobrar había que jugar 84 partidas (27
juegos y la Escalada), y quien lo hacía se llevaba hasta 2,520,000 Mitopuntos diarios. Desde esta versión hay **un solo
medidor para todos los juegos**: cada partida paga su premio mientras el medidor tenga lugar, la que ya no cabe entera
paga lo que quepa, y con el medidor lleno los juegos siguen dando récords, estrellas y discos, pero ya no Mitopuntos.
Empieza de cero cada día.

## Cómo está ordenado

```
aplica.py         único punto de entrada: python3 -I aplica.py <paso> [--sitio <raíz>] [opciones]
cambios/          un módulo por paso; cada uno explica arriba qué cambia
recursos/         el módulo del portal, la hoja de estilo, la tira del medidor, la explicación de la Ayuda y la noticia
datos/            medidor.json: las reglas (el tope y la experiencia); version.json: la versión que se cierra
pruebas/          de unidad (Python y Node) y medidor.cjs, en navegador
```

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py juegos      # compila ../juegos3d y reemplaza juegos3d/ del sitio (antes: npm install ahí)
python3 -I aplica.py medidor     # el tope en el portal, el medidor a la vista y los textos de la regla
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión, copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una. **El servidor no cambia en esta versión.**

## De dónde salió el tope: 150,000 Mitopuntos al día

JROV no dio cifra; pidió que se propusiera una con cuentas. Estas son, sobre la v26.7:

| Qué | Cuánto |
|---|---|
| Premio de una partida | `puntos × factor`, redondeado a 50, con tope de 30,000 (`../juegos3d/src/partida.js`) |
| Lo más que pagaban los juegos en un día | 84 partidas × 30,000 = 2,520,000 |
| Una partida típica, medida | 135 partidas de 15 juegos con un jugador automático de tres reflejos (0.06, 0.3 y 0.6 s): media 23,244, mediana 30,000, mínima 1,600 |
| Las marcas reales guardadas en producción | convertidas a premio, unas 16,800 por partida |
| El resto de lo que da un día | ruedas ≈ 93,600 · expediciones hasta 54,000 · banco hasta 50,000 · Cofre del Gran Tablero 10,000 a 100,000 |
| Precios | accesorios: mediana 21,000, tres de cada cuatro bajo 55,500, uno de cada diez sobre 300,000 · pinceles 38,000 a 120,000 · comidas, mediana 2,000 |

Con 150,000 el medidor se llena con **5 partidas perfectas o unas 7 a 9 normales (12 a 15 minutos)**. Lo más que pagan
los juegos baja a la diecisieteava parte; los juegos pasan de ser casi todo lo que se gana en un día a poco más de un
tercio, y un día de juego sigue alcanzando para un pincel o varios accesorios. Flight Rising, de donde viene la idea,
usa 75,000. La cifra vive en `datos/medidor.json`; una prueba cuida que sea múltiplo de 50, que quepan al menos dos
partidas perfectas y que no pase de la décima parte de lo de antes.

## Decisiones que conviene conocer

- **Entran al medidor los 27 juegos del Salón y la Escalada**, que ya se premiaba como un juego más. **Quedan fuera** el
  Cofre del Gran Tablero (uno al día; lo sortea el servidor) y los premios por estrella de las Aventuras (cada estrella
  se paga una sola vez): ninguno de los dos se puede repetir para sacar más.
- **La partida que ya no cabe entera paga lo que quepa.** Así el medidor siempre termina exacto en el tope y nadie
  pierde un premio por jugarlo al final.
- **La experiencia es de las primeras 30 partidas con premio del día** (`partidasConExperiencia`). Sin ese límite, muchas
  partidas de premio mínimo subirían de nivel sin parar, y cada nivel paga Mitopuntos: sería una puerta trasera al tope.
- **El tope lo dice un solo lugar, `$topeDelDia()`**, y el premio de toda partida pasa por un solo lugar,
  `$medidor().cobra(juego, puntos, premio, avisos)`. El cobro, la tira y los textos piden el tope cada vez; ninguna
  página lo trae escrito (solo la noticia de la versión). Así la palanca del Centro de mando (opción C15, «cambias el
  tope diario sin publicar una versión nueva») solo tiene que cambiar esa función, y un día de premio doble (C19), el
  premio antes de `cobra`.
- **El juego anuncia lo mismo que el portal paga.** El portal le dice cuánto queda en el mensaje `jugar`
  (`medidor: { queda }`) y, después de cada `fin`, en un mensaje `medidor`; la tarjeta final muestra
  `mín(premio, queda)` (`../juegos3d/src/medidor.js`). El juego manda siempre su premio entero: quien lo recorta es el
  portal.
- **Dónde se ve**: una tira con barra en el Salón (bajo «IR A») y bajo cada juego; la casilla «Hoy» de «Tus premios»; la
  tarjeta final del juego y el aviso al terminar; el renglón «Medidor de los juegos» de las Diarias; y en cada tarjeta
  del Salón, lo que ese juego ya pagó hoy. De visita también sale (desde la 33.0 lo ganado se guarda en el dispositivo).
- **Lo guardado va en la partida** (`clasico.medidor = { d: día, n: pagado, p: partidas que dieron experiencia,
  j: { juego: pagado } }`), como los Mitopuntos mismos, y se vacía solo al cambiar el día. Las cuentas por juego de la
  regla anterior (dentro de `clasico.premios[día]`) ya no se leen; ese cajón sigue sirviendo a la piñata y a las
  visitas a las casas, y el portal lo limpia solo cada día. Quien ya había jugado el día en que llega la versión
  empieza su medidor en cero.
- **Se quitó el doble de la «Poción de la fortuna»** al cobrar una partida: esa poción se retiró en la v24.4 y el
  portal vacía los efectos al cargar, así que ya no podía ocurrir.
- **El tope lo cuida el dispositivo, igual que los Mitopuntos.** El servidor sigue anotando para revisión los saltos
  raros de Mitopuntos al guardar (`supabase/mitopia.sql`, `guardar_partida`), pero no conoce el medidor. Llevarlo al
  servidor va con la mejora 14 (compras y ventas en servidor), que no está aprobada.

## Lo que se tocó de otras versiones

- Las plantillas de la Escalada (`../v260/recursos/pagina.html`) y de las Aventuras (`../v266/recursos/pagina.html`)
  dicen la regla nueva, igual que las páginas ya armadas.
- Dos pruebas en navegador esperaban «Te quedan 2 partidas con premio»: `../v257/pruebas/portal.cjs` y
  `../v260/pruebas/v260_nube.py` ahora revisan que el premio entre al medidor.
- Los pasos de versiones anteriores que parchan el portal (`visita`, `talentos`, `escalada`, `aventura`) no se vuelven
  a correr sobre el sitio de hoy; ya no se podía antes de esta versión, porque cada uno parte de lo que dejó el
  anterior.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"   # 39: los cambios del paso, la noticia y la versión
node --test ../portal/prueba/medidor.test.mjs                    # las cuentas del medidor
cd ../juegos3d && npm run prueba                                 # la tarjeta final del juego (medidor.test.mjs) y lo demás
cd ../juegos3d && NODE_PATH=/opt/node-tools/node_modules node ../v268/pruebas/medidor.cjs
```

`medidor.cjs` abre el sitio ya armado en computadora (1280×900) y en celular (390×780): el Salón con su tira, dónde no
debe salir (de visita, en el Gran Tablero), el cambio de día, una partida que paga y «Jugar otra vez», y el medidor
llenándose (paga justo lo que faltaba, no da experiencia de más) y ya lleno (ni un Mitopunto, pero cuenta la partida y
guarda el récord).

## Sin verificar

- **El balance.** La cifra sale de cuentas y de un jugador automático, no de niños jugando: puede pedir ajuste cuando
  haya datos reales. Cambiarla es una línea en `datos/medidor.json` y correr `medidor` y `cierre`.
- **Celulares de verdad.** Se probó en el navegador de la nube con medidas de celular.
