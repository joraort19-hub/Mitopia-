# Reglas a la vista y moderación que responde (mejora 30)

Aprobada por JROV el 27 de diciembre de 2026: «reglamento a la vista, respuesta a quien reporta y silencio general en el
Centro de mando».

- **Reglamento** (`reglamento.html`): diez reglas talladas en el tronco del Gran Árbol, qué pasa con un reporte, qué pasa
  si alguien rompe una regla y la lista «Tus reportes». Se lee sin cuenta y sin conexión.
- **Respuesta a quien reporta:** al contestar JROV, una tarjeta lo dice en la página donde esté quien avisó.
- **Cola de reportes** en el Centro de mando: primero el que más ha esperado, con cuánto lleva; arriba, cuántos esperan y
  cuánto se tarda en contestar.
- **Silencio general:** nadie escribe en la Plaza, los muros, los clubes ni los lemas, y los regalos y trueques van sin
  nota. Se puede seguir jugando.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py reglamento   # la página y sus enlaces por todo el mundo
python3 -I aplica.py respuesta    # la tarjeta con la respuesta y el letrero del silencio donde se escribe
python3 -I aplica.py mando        # la cola de reportes y el silencio en el Centro de mando
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión, copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una. Antes de publicar el sitio hay que aplicar en Supabase
`supabase/v*-moderacion.sql`, que también se puede correr dos veces.

## Decisiones que conviene conocer

- **El que manda es el servidor.** El letrero del silencio evita que alguien escriba en balde, pero quien rechaza el texto
  es un disparador de cada tabla. A quien administra no lo calla.
- **Las respuestas son tres textos fijos** (`mitopia_respuestas()` en el SQL): «ya lo revisamos», «tomamos medidas» y «no
  encontramos falta». El Centro muestra las palabras exactas que se leerán. Contestar no sanciona a nadie: eso se hace
  antes, desde la ficha del jugador.
- **Nunca se dice quién avisó**, ni al reportado ni en la tarjeta.
- **No se prometen plazos.** En la cola, la espera se pone amarilla a las 24 horas y roja a los 3 días para que JROV lo
  note; quien reportó no ve ese tiempo.
- **Los reportes no se pierden** si se elimina la cuenta de quien fue reportado: se guarda su nombre y se contestan solos
  con «tomamos medidas».
- **El orden de las reglas:** primero cómo tratar a los demás (1, 2), luego lo que protege (3, 4, 5), el juego limpio
  (6, 7), la cuenta (8, 9) y al final qué hacer si algo sale mal (10). Salen del Reglamento de la Isla que escribió JROV.
- **Sin dibujos nuevos:** los iconos y el retrato de Don Sabio ya estaban en el sitio.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"      # de unidad (desde esta carpeta)
python3 pruebas/moderacion_servidor.py                              # las reglas del servidor, en un Postgres local
python3 pruebas/moderacion_nube.py [carpeta para las capturas]      # tres cuentas en Chromium: Luna, Sol y JROV
```

Las dos últimas piden el Postgres local que se describe en `../v256/LEEME.md`. La contraseña de JROV que usan es
inventada: ninguna prueba trae la verdadera.
