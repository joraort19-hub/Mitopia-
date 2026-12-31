# Cimientos para durar (v28.1)

JROV aprobó el 27 de diciembre de 2026 las mejoras 36, 38 y 39 de la lista de 40 (la 37, una llave para recuperar la cuenta, la quitó
después: «omite esto»). Lo que hizo cada una y dónde vive:

| Mejora | Qué quedó | Dónde |
|---|---|---|
| 36. Código del portal ordenado | `portal.js` se arma desde una fuente por módulos | `../portal/` (su LEEME.md) |
| 38. La Carta de Mitopía | tres promesas públicas y un revisor que no deja romperlas | aquí |
| 39. Medir sin espiar | dónde se quedan los que llegan, qué se juega de verdad y qué página nadie abre, sin saber de quién | `../centro/recursos/conteos.js` y `mando-salud.js`, `../portal/src/cuenta/tus-conteos.js`, `supabase/v28.1-cimientos.sql` |

De paso se corrigió lo que no se leía de noche con el tema principal, que venía de antes (abajo, «De noche»).

## La Carta

`acerca.html?hoja=carta` son promesas en nombre de JROV: **su texto se cambia solo si él lo pide**, y la Carta misma promete que un cambio se avisa
antes en la portada, con lo que decía y lo que va a decir. El texto está en `recursos/carta.html` y la fecha, en `datos/carta.json`.

**Para cambiarla** se publica dos veces. Primero, el aviso: en `datos/carta.json` va `cambio`, con el día (`desde`, una semana después o
más), `por_que`, la frase de `antes` tal como está y la de `ahora`; el paso `carta` lo pone en la portada. Llegado el día, el cambio: se
cambia la frase en `recursos/carta.html`, `vigente_desde` pasa a ser ese día, se borra `cambio` y se corre `carta` otra vez, que quita
el aviso. Si el día llega y no se ha hecho, `revisa` no deja cerrar ninguna versión.

| Promesa | Quién la cuida |
|---|---|
| Tu partida no se borra | `revisa`: ningún SQL borra cuentas ni partidas más que de una en una |
| Ni NFT ni venta de Mitopuntos | `revisa`: nada en el sitio nombra una forma de cobrar ni una cartera digital |
| Ningún objeto pierde su función sin recibir otra | `../surtido`, paso `revisa`: todo tiene uso. Y `revisa`: lo que se vendió sigue en el catálogo o el portal devuelve lo que costó |

Los tres revisores corren solos en el cierre de cualquier versión (`REVISORES`, en `../paquetes/pasos/cierre.py`). Si una promesa se
rompe, la versión no se cierra.

**Si una versión trae objetos nuevos**, hay que correr `inventario`: los suma a `datos/vendidos.json`, la lista de todo lo que se ha
vendido. De ahí no se quita nada. **Si un objeto se retira**, su precio va en `../portal/src/datos/objetos-retirados.json`; hoy el portal
solo sabe devolver accesorios, y para retirar una comida o un pincel hay que enseñarle primero (`partida/retirados.js`). Si una cosa
cambia de clase sin desaparecer, como las piezas del Cuarto en la v28.3, se anota en `CAMBIARON_DE_CLASE` (`cambios/revisa.py`).

Quien siente que una promesa no se cumplió lo dice en el Buzón, con el tema «La Carta de Mitopía», y JROV lo ve en la pestaña Heraldo
del Centro de mando.

## Los conteos

La tabla del servidor sigue siendo día, clave y cuántos: no hay dónde decir quién. Lo nuevo son más claves:

| Clave | Para saber |
|---|---|
| `embudo:mudanza1` a `embudo:mudanza6`, `embudo:semana` | en qué paso de la primera hora se van los nuevos, y cuántos siguen a la semana |
| `termina:<juego>`, `repite:<juego>` | qué juego se deja a medias y a cuál se vuelve |
| `pagina:<página>` | qué páginas nadie abre |

Se borran a los 400 días, para comparar con el mismo mes del año anterior. Lo que dice el Aviso de privacidad, sección 3
(`../confianza/recursos/privacidad.html`), y lo que hace `conteos.js` tienen que coincidir: si cambia uno, cambia el otro y la fecha de
los textos.

## De noche

Los papeles que siguen claros de noche (las fichas de los tesoros, el calendario, las entradas del mundo) conservan su tinta de día, y
lo que se escribe directo sobre la página se aclara. Va en `recursos/noche.pieles.css` y al final de `../tesoros/recursos/tesoros/tesoros.css`.
`pruebas/noche_navegador.cjs` abre todas las páginas y dice qué texto no se distingue de su fondo: conviene correrla con cada tema o
página nueva.

## Los pasos, en el orden en que se corren

Desde `herramientas/`:

```
(cd portal && npm run arma)
(cd tesoros && python3 -I aplica.py modulos)
(cd centro && python3 -I aplica.py conteos && python3 -I aplica.py heraldo && python3 -I aplica.py mando)
(cd confianza && python3 -I aplica.py paginas)
(cd cimientos && python3 -I aplica.py carta && python3 -I aplica.py noche && python3 -I aplica.py inventario)
(cd surtido && python3 -I aplica.py paginas && python3 -I aplica.py codice)
(cd voz && python3 -I aplica.py textos)
(cd cimientos && python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM)
```

Correr todo dos veces deja lo mismo que correrlo una. **Para montarlo sobre otra versión**: fundir su rama, quedarse con *sus* archivos
del sitio donde choquen y volver a correr la lista.

## Al publicar

1. `supabase/v28.1-cimientos.sql`, después de todos los de antes (el de la 28.0 incluido) y **antes que el sitio**: sin él, el servidor
   descarta las claves nuevas y el Buzón no recibe el tema de la Carta. No borra nada de los jugadores.
2. La fecha del día en `datos/carta.json` y en `../confianza/datos/textos.json`. La segunda la leen los Términos, el Aviso y el portal,
   que con ella enseña una vez en la portada que los textos cambiaron y qué (`que_cambio`). Luego, `confianza paginas`, `cimientos carta` y
   `cimientos cierre`.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
NODE_PATH=/opt/node-tools/node_modules node pruebas/carta.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
NODE_PATH=/opt/node-tools/node_modules node pruebas/noche_navegador.cjs [--dia] [--ancho 390] [--parte 1/4]
```

Las de los conteos están en `../centro/pruebas/` (`centro_servidor.py` y `salud_nube.py`) y en `../portal/prueba/conteos.test.mjs`.
