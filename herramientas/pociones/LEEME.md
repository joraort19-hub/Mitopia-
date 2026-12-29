# Las pociones (v29.0)

JROV pidió 50 pociones que se hagan con lo que ya existe en Mitopía, «incluso los objetos que no tienen ningún uso», y las ilustró.
Son 45 (cinco por tierra, una de cada clase) y 5 Grandes Elixires. Se hacen en la Botica de Doña Ruda, en Pueblo Cempasúchil.

| Qué es | Dónde se ve | Dónde está |
|---|---|---|
| El Caldero | `pociones.html` | `recursos/pociones/caldero.js`, `olla.js`, `remover.js` |
| El Pocionario y los cuentos | `pocionario.html` | `pocionario.js`, `cuentos.js`, `datos/cuentos.json` |
| Tu Botiquín | `botiquin.html` | `botiquin.js` |
| La Consulta | `consulta.html` | `consulta.js` |
| La trastienda de la Botica | `puesto.html?en=cempasuchil-botica-de-pociones` | `trastienda.js` |
| «En el caldero», en el Códice | `codice.html` | `en-el-codice.js` |
| Lo que hace cada una | todo el sitio | `../portal/src/pociones/` (`efectos.js`, `estado.js`, `usa.js`…) |
| El agua de cada tierra | los nueve mapas | `../portal/src/pociones/aguas.js` |
| Fama doble y hora dorada con cuenta | el Mundo en línea | `../../supabase/v29.0-pociones.sql` |

## Las reglas

Viven en `recursos/pociones/recetario.js` y sus cifras no se repiten en otro lado (`../portal/prueba/pociones.test.mjs` compara las
pocas que el portal también necesita).

- Una mezcla es **agua** de una tierra, un **fruto** (una comida) y un **tesoro** (un objeto de la familia que pide el acertijo).
- Al fallar se va el fruto y queda un poso que abona el Jardín; el agua y el tesoro vuelven. El caldero dice qué renglones se
  acertaron y el Pocionario lo recuerda.
- Al acertar se gastan el fruto y un frasco de agua, y el tesoro **descansa hasta mañana**: nunca se pierde.
- Remover tiene un ritmo por clase. Hacerlo bien da una dosis más; un tesoro de la misma tierra del agua, otra.
- Los utensilios de la colección (calderos, medidas y frascos) ayudan sin gastarse: `UTENSILIOS`, en `../tesoros/recursos/tesoros/papeles.js`.
- Los elixires piden tres pociones ya hechas y una reliquia.
- Hecha tres veces, una poción gana su frasco de gala, si lo tiene.
- Solo se toma una de cada poción al día y hace efecto una por clase. **Ninguna paga por encima del tope diario** ni se vende.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py dibujos --arte <carpeta «mitopía pociones» de JROV>
python3 -I aplica.py modulos
python3 -I aplica.py paginas
python3 -I aplica.py estilos
python3 -I aplica.py botica
python3 -I ../tesoros/aplica.py modulos
python3 -I ../surtido/aplica.py codice
python3 -I ../secretos/aplica.py modulos
python3 -I ../taller/aplica.py mando
(cd ../portal && npm run arma)
(cd ../juegos3d && python3 build.py)
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

`dibujos` solo hace falta cuando llega arte. **`supabase/v29.0-pociones.sql` va antes que el sitio.** Se puede correr varias veces y
el sitio anterior sigue funcionando con él.

## Cuando llegue un frasco que faltaba

`datos/dibujos.json` dice qué original de JROV le toca a cada poción. Doce usan un frasco **provisional**, hecho por
`dibujos/provisional.py` con partes de los suyos. El de Eclipse Dorado (`eclipse`) lo pinta `../ilustrador`.

1. Su poción pasa de `provisionales` a `de_jrov`, con el número de su archivo.
2. `python3 -I aplica.py dibujos --arte … --solo <poción>`.
3. Sale de `../taller/datos/pendientes.json` y se corre el paso `mando` del taller.

También puede llegar por el Centro de mando: el dibujo aprobado toma su lugar sin publicar otra versión.

## Para sumar o cambiar una poción

- Su receta, su acertijo, su queja y su porqué van en `datos/pociones.json`; después, `modulos` y armar el portal. `reglas.test.mjs`
  falla si dos comparten receta, si el fruto no se consigue o si ningún objeto sirve de tesoro.
- Lo que hace va en `../portal/src/pociones/efectos.js`. Si dura, ahí solo se enciende: el efecto lo pregunta el módulo al que le toca
  con `activaDe(...)` de `estado.js`.
- Si cambia la fama o la hora dorada, el servidor también tiene que saberlo.
- El Códice y la Ayuda **no cuentan recetas**: solo nombran las pociones que esa partida ya conoce.

## Pruebas

```
node --test pruebas/*.test.mjs
(cd ../portal && NODE_OPTIONS=--max-old-space-size=8192 npm run -s prueba)
for prueba in caldero paginas mundo en-el-sitio juego; do node pruebas/$prueba.cjs; done
python3 pruebas/pociones_servidor.py              # el SQL, en un Postgres local
```
