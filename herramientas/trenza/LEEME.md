# La Trenza de Mitopía (v31.0)

JROV pidió el 30 de diciembre de 2026 que «todos los objetos deben tener, temática, propósito y un vínculo a los acontecimientos
importantes», con historias «alrededor de ellos, de los lugares, de los personajes y de todo», y que lo principal fueran «la magia, la
naturaleza y la tecnología […] cómo interactúan entre sí». Aquí está cómo quedó y cómo se le suma.

## La idea

El tronco del Gran Árbol es una trenza de tres hilos: **Raíz** (naturaleza), **Chispa** (magia) y **Engrane** (tecnología). Cada nudo
es algo que pasó, de los primeros brotes a hoy: 36 en total, de tres a ocho por tierra, y la punta. A la gente se le olvidó cómo fue;
a los objetos, no. Ningún hilo es el bueno ni el malo: cada nudo cuenta qué pasa cuando uno falta, cuando uno quiere todo o cuando los
tres jalan parejo, y siempre lo amarra una persona con las manos.

**La regla que queda:** todo lo que hay en Mitopía tiene su lugar en la Trenza. El paso `revisa` falla si un objeto del catálogo, un
lugar o un personaje se queda sin historia, así que un objeto nuevo se suma aquí el mismo día en que se pone a la venta.

## Cómo se juega

| Qué | Cómo | Da (una vez) |
|---|---|---|
| Oír una versión | con cualquier objeto propio de ese hilo que haya estado ahí, o gastando un hilito | 500 MP |
| Apretar el nudo | contestar tres preguntas con las tres versiones: qué hizo cada hilo | 3,000 MP |
| Todos los de una tierra | | 5,000 MP |
| Leer el secreto (nudo doble) | tres objetos de cada hilo y el nudo apretado | 1,000 MP |
| Oír lo que recuerda un objeto | tenerlo y tocarlo: en el nudo, en «Tus memorias», en la lupa o en el Códice | 200 MP |
| Los cabos de hoy | tres cada día, iguales para todo el mundo: quién estuvo, en dónde quedó (hay que ir) y cuál no estuvo | 300 MP cada uno y, con los tres, un hilito |
| La punta | el nudo 36, que se abre con los otros 35 apretados | 25,000 MP |

Nada se gasta salvo el hilito, nada se pierde y equivocarse no cuesta. Lo que abrió un objeto se queda abierto aunque el objeto se
venda. El primer nudo presta sus tres objetos: se puede jugar sin cuenta y sin haber comprado nada. Además hay tres logros, tres
títulos, dos misiones y una diaria.

## Dónde está cada cosa

| Dónde | Qué hay | Archivo |
|---|---|---|
| `trenza.html` | la trenza entera, dibujada con lo que ya se sabe de cada nudo | `recursos/trenza/telar.js`, `dibujo.js` |
| `trenza.html#<nudo>` | un nudo por dentro | `recursos/trenza/nudo.js` |
| `trenza.html#hoy`, `#memorias` | los cabos del día y las memorias | `cabos.js`, `memorias.js` |
| cada lugar | «Lo que pasó aquí», debajo de la ilustración (nunca encima) | `../portal/src/mundo/trenza.js` |
| los nueve mapas | «Un nudo flojo», en «Hoy por aquí» | el mismo |
| la ventana de cada personaje, la lupa y el Códice | en qué nudo estuvo y qué recuerda | el mismo, y `recursos/trenza/papel.js` |
| sucesos sorpresa | uno por tierra que lleva a su nudo | `../sucesos/datos/sucesos.json` |

Las reglas y lo que se guarda (`clasico.trenza`) están en `recursos/trenza/reglas.js`, y lo que cambia cada día, en `dia.js`: ninguno
de los dos toca la página. En Supabase solo cambian los títulos que acepta el Mundo en línea (`supabase/v31.0-trenza.sql`).

## Cómo sumar

- **Un objeto nuevo:** en `datos/objetos/<tierra>.json` (o `sin.json` si no es de ninguna), dentro del nudo que le toca:
  `"id": ["raiz|chispa|engrane", "Lo que recuerda, en una o dos frases."]`. Lo que recuerda es algo que hizo, no cómo se ve.
- **Un nudo:** en `datos/nudos/<tierra>.json`, con sus tres versiones (quién la cuenta y qué cuenta), quién lo amarró (`manos`), tres
  preguntas (una por hilo, que se contesten leyendo), su `ley`, su `secreto` y el `cabo` que lleva a otro nudo. `{mitpet}` solo vale en
  `manos` y en la `ley`. Si hay más de 36, cambia también el número de `supabase/v31.0-trenza.sql` en un archivo nuevo.
- **Un lugar o un personaje:** se nombra en `lugares` o `quienes` del nudo donde estuvo.

Lo que ya se contó manda sobre lo nuevo: `../secretos/datos/tierras.json`, `../anillos/LEEME.md` y las leyendas.

## Los pasos

```
python3 -I aplica.py revisa
python3 -I aplica.py modulos
python3 -I aplica.py dibujos      # el icono y las medallas; se pintan con pinta-dibujos.mjs solo si cambian
python3 -I aplica.py estilos
python3 -I aplica.py paginas
(cd ../portal && npm run arma)
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

`paginas` va después de los pasos de las otras herramientas: usa `hallazgos.html` como molde y suma su apartado a la Ayuda.

## Pruebas

Están contadas en `pruebas/__init__.py`. Las de navegador se corren con `NODE_PATH=$(npm root -g)` y aceptan `--capturas <carpeta>` y
`--pantalla computadora|celular`.
