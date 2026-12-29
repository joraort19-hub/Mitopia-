# La Copa del Gran Árbol (v29.1)

El torneo del Duelo de tesoros. JROV lo pidió el 28 de diciembre de 2026: que el Duelo fuera «algo cómo un deporte nacional», con
campaña dentro de Mitopía, diez combatientes más, un tablero estilo duelo de cartas y regalos que solo se dan el 29, 30 y 31. También
pidió quitar los temas religiosos; por eso la «Biblia de Mitopía» ahora es el **Códice de Mitopía** (lo lleva `herramientas/surtido`).

Cómo se ve, cómo habla y de qué colores es: [IDENTIDAD.md](IDENTIDAD.md).

## Qué hay

| Página | Qué es | Módulo (`recursos/copa/`) |
|---|---|---|
| `estadio.html` | El Estadio de la Raíz: caminos, duelo de la hora, los once asientos, rumores, tabla, la Fronda y la leyenda | `estadio.js` |
| `copa.html` | Las tres copas y tu llave | `torneo.js`, con `llave.js` |
| `estelar.html` | Los duelos en vivo entre Los Diez, las repeticiones y los pronósticos | `envivo.js`, con `transmision.js`, `partidos.js` y `tabla.js` |
| `los-diez.html` | Las fichas y el álbum de estampas | `fichas.js`, con `combatientes.js` |
| `campeones.html` | El Muro de Campeones, tu vitrina y el Heraldo Deportivo | `campeones.js` |

`comun.js` es lo que comparten. El tablero (cartas, firmas, campos, mazos y mesa) es de `herramientas/tesoros`. En el portal,
`herramientas/portal/src/copa/` tiene el calendario, lo que guarda la partida (`clasico.copa`), los regalos y los anuncios: la
portada, el listón, el mapa del Centro, la tienda y el banco.

## Reglas

- **Tres copas, una por día**, a la hora de México. Cada una abre en su día y las tres cierran juntas al terminar el 31.
- **Entrar es gratis y sin límite.** La llave tiene ocho lugares: quien juega y siete de Los Diez. Son tres duelos seguidos.
- **Quien pierde recibe ayuda:** su primera carta entra con 1 más por cada intento, hasta 3.
- **Los premios se entregan una sola vez**, fuera del medidor del día: 25,000, 35,000 y 50,000 MP, y 100,000 más con la Corona. Cada
  trofeo es también una carta del Duelo.
- **Nadie apuesta.** Decir a quién le vas no cuesta y acertar da 500 MP.
- **Todo sale de una semilla.** Los duelos entre Los Diez no se graban: con la misma semilla salen iguales en todos los aparatos.

## Archivos

- `datos/copa.json`: fechas, torneos, premios y títulos. `datos/programa.json`: los 46 duelos en vivo. `datos/resultados.json`: cómo
  salen, para que ninguna versión los cambie. `datos/combatientes.json`: Los Diez. `datos/paginas.json`: las cinco páginas.
- `supabase/v29.1-copa.sql`: el Muro (`copa_gana`, `copa_muro`), la Fronda (`copa_apoya`) y los dos títulos. Va antes que el sitio. Sin
  él todo funciona, menos el Muro de los demás.
- Los dibujos: `recursos/img/` tiene los paisajes de las cartas (`dibujos/pinta.cjs`); el emblema, las copas, la corona, el banderín, la
  hoja, el reverso, la mesa, el Estadio y las poses de Los Diez los pinta `../ilustrador` y quedan directo en `img/duelo/`.

## Cómo se aplica

```
python3 -I herramientas/copa/aplica.py modulos      # tesoros/copa, img/duelo y la tabla del portal
(cd herramientas/portal && npm run arma)            # si cambió la tabla o el portal
python3 -I herramientas/copa/aplica.py paginas
python3 -I herramientas/copa/aplica.py estilos
python3 -I herramientas/copa/aplica.py letrero      # el mapa de Isla Draco
python3 -I herramientas/surtido/aplica.py codice
python3 -I herramientas/copa/aplica.py buscador      # después de cambiar el nombre de un objeto o de una página
python3 -I herramientas/surtido/aplica.py reparto     # las tiendas acomodan por nombre
python3 -I herramientas/copa/aplica.py anuncios
python3 -I herramientas/copa/aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

Todos se pueden repetir.

## Cuidado con

- **Los resultados.** Si cambian las reglas del Duelo, el catálogo de objetos o un mazo de Los Diez, cambian los duelos ya contados.
  `partidos.test.mjs` avisa. Después del 29 de diciembre de 2026 no se vuelven a escribir: si una versión suma objetos, sus ids van en
  `LLEGARON_DESPUES` (`recursos/copa/combatientes.js`).
- **Las fechas** están en `datos/copa.json` y en el SQL. Una prueba las compara.
- **Otra edición** necesita su propia lista de premios: los de la primera no se repiten.

## Pruebas

```
node --test herramientas/copa/pruebas/copa.test.mjs herramientas/copa/pruebas/partidos.test.mjs
node herramientas/copa/pruebas/copa.cjs [--parte antes,enVivo,despues,llave,final,vivo] [--pantalla computadora|celular]
python3 herramientas/copa/pruebas/copa_servidor.py          # con el Postgres local de herramientas/v256
node herramientas/copa/pruebas/mide_la_copa.mjs 300         # qué tan difícil es
```

Medido con 30 tesoros al azar: quien piensa cada ronda gana la copa en alrededor de 4 de cada 10 intentos, y quien siempre pone la
carta más fuerte, en 2 de cada 10. Es una simulación, no gente jugando.
