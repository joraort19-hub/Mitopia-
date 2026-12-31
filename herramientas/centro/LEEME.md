# Moderación y Centro de mando (versión 27.1)

Aprobado por JROV el 27 de diciembre de 2026: la mejora 30 («reglas y moderación que responde») y, de las 30 opciones para
reforzar el Centro de mando, la 14 a la 27 y la 29.

| Opción | Qué es | Dónde se ve |
|---|---|---|
| Mejora 30 | Reglamento, respuesta a quien reporta, cola de reportes y silencio general | `ayuda.html?hoja=reglamento` · Moderación |
| 14, 15 | Tablero de la economía y sus palancas (tope diario, interés del Banco, premios de las ruedas) | Economía |
| 16, 17, 18 | Alertas con medidas propias, partida congelada y copias de cada día | Moderación · ficha del jugador |
| 19, 20, 21, 22 | Calendario de eventos, interruptores, mantenimiento y destacados | Mundo |
| 23, 24 | Noticias escritas por JROV, encuestas y buzón | Heraldo · `noticias.html` |
| 25, 26, 27 | Semáforo, camino de los jugadores nuevos y qué se usa | Salud |
| 29 | Aviso en el celular: resumen de cada mañana y reporte grave | Salud |

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py reglamento   # la página y sus enlaces por todo el mundo
python3 -I aplica.py mundo        # lo que JROV decide y vale para todos: avisos, premio doble, cierres, destacados
python3 -I aplica.py respuesta    # la tarjeta con la respuesta a quien reporta
python3 -I aplica.py economia     # palancas, premio doble y libro del día
(cd ../v268 && python3 -I aplica.py medidor)    # el tope de los juegos toma su palanca de «economia»
(cd ../tesoros && python3 -I aplica.py modulos && python3 -I aplica.py paginas)    # lo mismo con el duelo y las botellas
python3 -I aplica.py heraldo      # noticias de JROV, encuesta y buzón
python3 -I aplica.py conteos      # conteos anónimos y errores de las páginas
python3 -I aplica.py mando        # el Centro de mando y sus pestañas
python3 -I aplica.py celular      # los avisos en el celular de JROV
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión, copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una. Cada archivo de `cambios/` dice arriba qué deja en el sitio.

## El día de la publicación

La v27.1 lleva dentro la 26.8, la 26.9 y la 27.0: salen juntas. Primero la base, después el sitio.

1. En Supabase, un archivo a la vez y en este orden (cada uno se puede correr dos veces): `supabase/v26.9-botellas.sql`,
   `v27.1.1-moderacion.sql`, `v27.1.2-centro.sql` y `v27.1.3-celular.sql`, que enciende las extensiones `pg_net` y `pg_cron`.
2. La función `supabase/functions/avisa-celular/` (`index.js` y `empuje.js`), **sin revisión de JWT**: la llama el propio
   servidor con un pase de un solo uso que caduca a los 10 minutos.
3. El sitio: fundir la rama en `main` con un commit de fusión, no aplastado, para que las ramas que van encima no choquen.
4. Mirar que la página publicada diga la huella de `version.json` y que el Centro de mando abra Moderación, Mundo,
   Economía, Heraldo y Salud.
5. JROV activa su dispositivo en Centro de mando → Salud → «Avisos en tu celular» y toca «Mandar un aviso de prueba». En
   iPhone, antes hay que añadir Mitopía a la pantalla de inicio.

No hay que guardar ningún secreto a mano: las llaves de los avisos se hacen en el navegador de JROV la primera vez que
activa un dispositivo y se quedan en el Vault de Supabase.

## Cómo está armado

- **`MITOPIA_MUNDO` (`mundo.pref.js`) es el único que lee lo que manda el servidor** (`mundo_vigente`): silencio, cierres,
  mantenimiento, palancas, premio doble, destacados, encuesta. Avisa con el evento `mitopia-mundo`.
- **`$palanca(nombre, de fábrica)` y `$porDoble(qué)`** (`../portal/src/economia/libro.js`) son el único lugar de donde el portal saca un
  número que JROV puede mover. Los de fábrica están en `datos/palancas.json`.
- **`MITOPIA_CONTEOS`** (`conteos.js`) es el único que cuenta usos: `cuenta(clave)`, y `empieza(juego)` y `termina(juego)` para los
  juegos que no viven en su marco. Las claves válidas las decide el servidor (`mitopia_es_conteo`). Quien juega ve lo que sumó hoy y
  lo apaga en Ajustes o en el Aviso de privacidad (`../portal/src/cuenta/tus-conteos.js`, la preferencia `conteos`). Lo nuevo de la
  v28.1 (qué se cuenta, por qué y su SQL) está en `../cimientos/LEEME.md`.
- **Cada pestaña del Centro vive en su archivo** (`mando-<nombre>.js`) y se apunta en `window.MITOPIA_PANELES`.

## Tres arreglos de paso

Los tres venían de antes, los encontraron las pruebas y los pone el paso `reglamento`:
- El pie de cada página se lee con cualquier tema (`pie.pieles.css`); con los claros, su texto quedaba blanco sobre claro.
- Los paneles de los menús Juegos y Tiendas se abren al centro del listón (`menus.portal.css`); en tabletas y ventanas
  medianas se salían de la pantalla y ensanchaban la página.
- En tabletas y ventanas medianas el listón de las noticias llega justo a las orillas (`noticias.pieles.css`); los 7 px que
  asoma en computadora ensanchaban la portada y El Heraldo.

## Decisiones que conviene conocer

**Manda el servidor.** Los letreros evitan que alguien escriba en balde, pero quien rechaza el texto, el regalo o el
trueque es un disparador de cada tabla. A quien administra no lo detiene nada de esto.

Reportes y Reglamento
- Las respuestas son tres textos fijos (`mitopia_respuestas()`). El Centro muestra las palabras exactas que se leerán.
  Contestar no sanciona a nadie: eso se hace antes, desde la ficha del jugador.
- Nunca se dice quién avisó, ni al reportado ni en la tarjeta. No se prometen plazos: en la cola, la espera se pone
  amarilla a las 24 horas y roja a los 3 días, y eso solo lo ve JROV.
- Los reportes no se pierden si se elimina la cuenta reportada: se guarda su nombre y se contestan solos.
- Las reglas salen del reglamento que JROV escribió para el Centro de Mitopía.

Mundo
- Quien juega ve un cambio en menos de un minuto, sin recargar.
- El mantenimiento cierra las páginas, no el guardado: nadie pierde lo que ya jugó.
- Los días de premio doble duplican también el tope diario; si no, quien ya juega mucho no ganaría nada ese día.
- Cancelar o rechazar un trueque se puede siempre, aunque los trueques estén apagados.
- Una botella al mar (v26.9) es un trueque a ciegas: con los trueques apagados, las botellas van y vienen solo entre los
  habitantes, y quien está en revisión no lanza. Si `v26.9-botellas.sql` se corre después de `v27.1.2-centro.sql`, hay que
  volver a correr este.

Economía y partidas
- El libro cuenta desde esta versión y sin la cuenta de JROV. Los premios automáticos van en «Regalos y diarias».
- Una partida congelada se sigue jugando, pero no regala, no cambia objetos y sale de las tablas de récords. Al
  descongelarla, sus marcas vuelven.
- La copia diaria guarda cómo estaba la partida antes del primer cambio del día; se conservan las últimas 10. Regresar a una
  copia guarda antes cómo está ahora, así que también se puede deshacer.

Heraldo
- La encuesta y el buzón son de opciones fijas, sin texto libre: no hay nada que moderar ni datos que se puedan escapar.

Salud y conteos
- Se cuentan dispositivos, no personas, sin nombre, cuenta ni número que los distinga. Si el navegador pide que no lo
  rastreen, o quien juega lo apaga, no se cuenta nada. Lo dice el Aviso de privacidad, sección 3.

Avisos en el celular
- Grave es acoso o datos personales; máximo 6 avisos por hora. El resumen llega a las 8:00, hora de México.
- Los avisos no llevan nombres ni textos de nadie: se leen en la pantalla bloqueada.
- En iPhone hay que añadir antes Mitopía a la pantalla de inicio: es regla de Apple.
- Tocar un aviso no se salta la entrada: si la sesión se cerró, pide entrar como siempre y recuerda la pestaña.

**Sin dibujos nuevos:** los iconos y retratos ya estaban en el sitio.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"   # de unidad (desde esta carpeta)
node --test pruebas/empuje.test.mjs                             # el cifrado de los avisos, con el ejemplo del RFC 8291
python3 pruebas/moderacion_servidor.py                          # las reglas del servidor, en un Postgres local
python3 pruebas/centro_servidor.py
DENO=<ruta de deno> python3 pruebas/celular_servidor.py         # además, la función de los avisos de punta a punta
pruebas/todas_las_de_navegador.sh [-c <capturas>] [revisión…]   # jugadores y JROV en Chromium, tres revisiones a la vez
```

Las del servidor y las de navegador piden el Postgres local que se describe en `../v256/LEEME.md`; `celular_servidor.py`,
también Deno y `pip install cryptography`. La contraseña de JROV que usan es inventada: ninguna prueba trae la verdadera.

Lo que ninguna prueba de aquí puede ver es un aviso llegando a un celular de verdad: se revisa al publicar, con el botón
«Mandar un aviso de prueba» de la pestaña Salud.
