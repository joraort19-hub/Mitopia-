# Lo que acompaña a quien viaja (v28.4)

De las 30 propuestas del 28 de diciembre de 2026, JROV eligió nueve. Estas seis van juntas porque comparten los 41 retratos de
bolsillo y las historias de los objetos; el Mirador, el tablero de arte y la subida de dibujos están en `../taller`.

| Propuesta | Dónde se ve | Dónde está |
|---|---|---|
| I21 Lupa de coleccionista | la lupa de cada tarjeta en tiendas, Mochila, Códice… | `../portal/src/economia/lupa.js`, `datos/historias.json` |
| I6 Marcos de avatar | `album.html?hoja=avatares`, el retrato de arriba, el perfil | `../portal/src/cuenta/marcos.js`, `../portal/src/datos/marcos-de-avatar.json`, `dibujos/marcos.py` |
| I7 Tarjeta de viajero | al tocar el nombre de alguien | `../portal/src/viajeros/tarjeta.js`, `supabase/v28.4.1-tarjeta.sql` |
| I8 Los 41 retratos cobran vida | «Hoy por aquí», debajo de cada mapa, uno al día en cada uno | `../portal/src/viajeros/personajes.js`, `../portal/src/datos/personajes.json` |
| I9 Calcomanías | chat del club, Plaza, muros, notas de regalo y cartas | `../portal/src/viajeros/calcomanias.js` |
| I10 Retrato de familia | al final de Mis Mitpets | `../portal/src/viajeros/retrato-de-familia.js`, `dibujos/cuadros.py` |

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py historias
python3 -I aplica.py marcos
python3 -I aplica.py personajes
python3 -I aplica.py cuadros
python3 -I aplica.py en_linea
python3 -I aplica.py estilos
(cd ../portal && npm run arma)
```

El cierre de la versión es el de `../taller`. **`supabase/v28.4.1-tarjeta.sql` va antes que el sitio**: el sitio nuevo escribe la
tarjeta al conectar una cuenta.

## Reglas para quien siga

- **Un producto nuevo necesita su historia.** `historias.test.mjs` falla si a alguno le falta. Se escribe en
  `datos/historias.json`; las de los objetos de JROV están en `../ilustraciones/datos/objetos.json`. El Códice enseña la misma.
- **Un retrato nuevo en Avatares necesita su personaje**: su tierra, su lugar y su historia en `personajes.json`. El paso
  `personajes` saca su figura sin fondo y su calcomanía.
- **Una calcomanía viaja como texto** (`:azulin:`), así pasa por los filtros de siempre y el servidor no necesita saber de ella. Solo
  salen las de quienes ya conociste; quien la recibe la ve aunque no conozca al personaje.
- **La tarjeta no lleva texto libre**: son claves, cifras y el nombre de una tierra, y el servidor lo revisa. Si algún día enseña otro
  dato, cambia también el Aviso de privacidad (`../confianza`).
- Conocer a alguien da 2,000 MP una sola vez, y completar un mapa, 10,000 MP más. No cuentan para el tope diario, que es de los juegos.

## Pruebas

```
(cd ../portal && NODE_OPTIONS=--max-old-space-size=8192 npm run -s prueba)
node pruebas/retrato.cjs compu && node pruebas/retrato.cjs celular
MITOPIA_BASE=m1 python3 pruebas/tarjeta_nube.py
MITOPIA_BASE=m2 python3 pruebas/calcomanias_nube.py
```
