# Mitopía a prueba de todo (v35.0)

JROV, 1 de enero de 2027: «un análisis completamente y fuertemente extensivo, buscando vulnerabilidades en la página de mitopía […] asegurándote
del correcto funcionamiento de las bases de datos y el correcto flujo de todos los procesamientos dentro de Mitopía».

Aquí viven las pruebas que intentan romper el sitio. Todas corren en la computadora de quien prueba, contra una copia: **ninguna toca la base de
verdad ni el sitio publicado**.

| Prueba | Qué intenta | Cuánto tarda |
|---|---|---|
| `datos_raros.py` | llamar a cada función del servidor con datos vacíos, enormes, al revés o de otro tipo, de visita, con cuenta y de administrador | medio minuto |
| `partidas_hostiles.py` | guardar una partida hecha a mano para detener los regalos, los trueques o el Centro de mando | 1 min |
| `a_la_vez.py` | pasar los topes pidiendo lo mismo veinte veces en el mismo instante | 1 min |
| `html_ajeno.cjs` | que una partida, un nombre o una dirección metan código en una página | 3 min |
| `toca_todo.cjs` | tocar cada botón, lista y formulario de cada página | 8 min |
| `mirada.cjs` | encontrar lo que salió roto, estirado, tapado, cortado o con una letra que no es de Mitopía | 4 min por pantalla |
| `../portal/prueba/al-azar.test.mjs` | las acciones de las páginas con direcciones al azar | 1 min |

Las de Python usan el Postgres local de `../v256/pruebas` (cómo encenderlo está en `../v256/LEEME.md`). Las de navegador aceptan `--parte 1/4`
para repartirlas y `--solo mapa` para una sola página.

## Lo que quedó cerrado

El detalle de cada cosa está en los comentarios de `supabase/v35.0-blindaje.sql`, que se puede correr de nuevo.

- **Una partida rota ya no detiene a los demás.** El servidor rechaza la que no puede leer, y las cuentas raras quedan anotadas.
- **Lo que otros ven de ti pasa por el filtro**: el nombre del jugador, el de su Mitpet y su dibujo.
- **Los topes valen aunque se pida todo a la vez**: vueltas, trueques, regalos y votos cuentan con la fila de cada jugador (`mitopia_de_uno_en_uno`).
- **Una dirección armada ya no cambia nada por dentro**: las acciones rechazan los nombres que usa JavaScript (`esDeCualquierObjeto`).
- **Un texto ajeno siempre sale como texto**: `escapa` en el portal y `textContent` en lo demás.

## Si sumas algo

- **Una función del servidor**: `security definer set search_path = public`, sus datos revisados antes de usarse, su tope contado después de pedir
  el turno, y `revoke` si solo la usan otras funciones. `datos_raros.py` la encuentra sola y la prueba.
- **Una acción de una página**: se registra en `../portal/src/nucleo/registro.js` y `al-azar.test.mjs` la prueba sin que haya que nombrarla.
- **Algo que pinta texto de otra persona**: `partida_hostil.cjs` lleva la partida con la que se prueba; si es un dato nuevo, se le agrega ahí.
