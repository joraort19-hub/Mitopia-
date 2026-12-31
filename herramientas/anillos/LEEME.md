# Los Anillos del Gran Árbol (v29.2)

JROV pidió el 28 de diciembre de 2026 «misterios, historias, leyendas, rumores» que se renueven «cada que se hace alguna
actualización al mundo de Mitopía», para dar «una percepción de que el mundo de Mitopía en realidad tiene vida propia», con
«total coherencia» y ganas «de resolver todos los misterios». Aquí está cómo quedó, cómo se le suma y **qué pasó de verdad**.

> **Este archivo cuenta el final.**

## La idea

Cada versión de Mitopía es un anillo del Gran Árbol. El anillo trae una palabra de la frase que el árbol lleva siglos diciendo
y abre algo que averiguar. Nadie tiene que acordarse: lo hace el cierre de cada versión. Si pasan días sin una, lo que sigue
abre solo, porque ya tiene fecha. Y a toda hora pasa algo, a la misma hora para todo el mundo.

| Dónde | Qué hay | Módulo (`recursos/anillos/`) |
|---|---|---|
| `cuaderno.html?hoja=anillos`, arriba | el tronco: un anillo por versión, que se toca, se recorre y habla | `disco.js`, `pagina.js` |
| pestaña Hoy | lo que está pasando, lo que falta por averiguar y cuándo llega más | `hoy.js`, `vida.js` |
| pestaña Misterios | «El undécimo asiento», en siete capítulos | `misterios.js`, `ramas.js` |
| pestaña Leyendas | diez, una por tierra y la que aparece al final | `leyendas-pestana.js` |
| pestaña Rumores | lo que se oyó en cada tierra, para comparar | `rumores-pestana.js` |
| pestaña El árbol | la frase y la crónica de cada versión | `arbol.js` |
| pestaña Tu cuaderno | lo que se lleva, los cabos sueltos y las letras | `cuaderno.js` |
| los lugares de cada capítulo | una hoja dorada debajo de la ilustración; al tocarla, una lente enseña el detalle | `rastro.js` |
| debajo de los nueve mapas | la tarjeta «¿Ya supiste?» de «Hoy por aquí» (la pone el portal, `mundo/anillos.js`) | `corrillo.js` |
| la portada y los mapas | el renglón «Ahora mismo» | `franja.js` |
| `copa.html?hoja=estadio` y `copa.html?hoja=campeones` | lo que cambia cuando se resuelve el último capítulo | `regreso.js` |

Las reglas y lo que se guarda (`clasico.anillos`) están en `reglas.js`, que no toca la página. No hay nada nuevo en Supabase.
El portal solo lleva la puerta (`../portal/src/mundo/anillos.js`) y dónde va cada cosa (`../portal/src/tablas/anillos.js`).

## Lo que abre con cada versión

`../paquetes/pasos/anillos.py` corre en **cada** cierre (`pasos/cierre.py`), sea de la herramienta que sea:

- Suma un anillo por versión nueva: su título, su grueso según lo larga que es la noticia, su crónica y su palabra.
- Abre un tema, el que más se ha pasado de su descanso:

| Serie | El primer día | Descansa al menos | Sin versiones, abre a los |
|---|---|---|---|
| capítulos | 1 | 3 días | 7 días |
| leyendas | 3 | 2 días | 4 días |
| paquetes de rumores | 1 (con tres días corriendo) | 3 días | 5 días |

- Lo que un jugador ya pudo ver no se cierra ni cambia de fecha. La memoria son los propios archivos del sitio
  (`anillos/anillos.js` y `anillos/agenda.js`): **no se borran**, salvo en el estreno (`cambios/cierre.py`).
- Si un lugar nombrado en los textos cambia de clave o de página, el cierre se detiene y dice cuál.
- Al terminar imprime cuánto queda guardado, y avisa con «OJO» cuando una serie se acaba.

## Cómo sumar

Todo está en `datos/`. Después: `revisa`, `modulos` y el cierre de siempre.

- **La crónica de una versión**: en `anillos.json`, `contados`, con su número. Sin ella el árbol usa una de `sin_contar`.
- **Una leyenda o un paquete de rumores**: al final de su lista, con un `id` que no exista. Un rumor corre por cuatro tierras; lo
  que se repite en las cuatro versiones es la `cierta`, y lleva a un `lugar` o a un `enlace`.
- **Un capítulo**: al final de `misterios.json`. Cada huella va en un punto de la ilustración (`x`, `y` en %) o, si el lugar no
  tiene, en un elemento de la página (`ancla`). Entre `[[corchetes]]`, las palabras que deja; en `de_mas`, las que sobran y las
  que se deducen. El premio del final lo da el último de la lista, así que una segunda temporada pide su propio cierre.
- **Más palabras del árbol**: al final de `frase-del-arbol.json`. Las dichas no se tocan.
- **Lo que pasa a toda hora**: `vida.json`. Las historias avanzan de paso en paso el mismo día y se reparten sin repetirse.

`revisa` detiene lo que dejaría un misterio sin solución: una respuesta que nadie dijo, una huella fuera del dibujo, letras
repetidas o un rumor que no corre por cuatro tierras.

## Lo que pasó de verdad

Hace cien años, dos vecinos, **Vaivén** y **Don Sabio**, jugaban el primer Duelo de Tesoros bajo el Gran Árbol. Iban tres a tres.
Vaivén dijo «Ahorita vuelvo» y cruzó el arco del Manantial Espejismo, hacia la **Ciudad del Espejismo**, por el mejor de sus tesoros:
una tarde que no se acaba. Dejó un zapato para que la puerta no se cerrara. **Cocolín** lo encontró mojado y lo recogió para
cuidarlo. Sin zapato, la puerta azota: por eso la ciudad aparece y se borra.

Allá el tiempo casi no corre: treinta años de aquí son un minuto. Para Vaivén pasaron tres minutos y manda recados en hojas, que al
caer de aquel lado suben de este. Don Sabio siguió esperando. Talló el undécimo asiento, borró del mapa el rincón de la ciudad para
que nadie más se perdiera, y pidió a cada tierra que dejara una luz prendida. Desde aquella tarde no se sienta.

En el capítulo 7 Vaivén vuelve por su zapato y empatan. Queda un cabo para una segunda temporada: el marcador del primer duelo lo
llevaba **alguien más**, con letra redonda y muy lenta. Es el árbol. Lo plantó alguien que también dijo «ahorita vuelvo»; lo dice la
frase, y las ochenta palabras que faltan lo van contando.

Los **Oyentes** vivieron aquí antes que nadie. Anotaron lo que decía el árbol, inventaron la escritura de ramas y repartieron tres
letras a cada tierra. La frase que entendieron, y que los hizo irse riendo, era una pregunta: «¿Te quedas?».

Es canon con la Copa del Gran Árbol (`../copa`): la Mesa Raíz, el asiento vacío (`#undecimo-asiento`), su placa raspada y el hueco
del Muro (`#hueco-del-muro`). Allá se ven y no se explican.

## La escritura de ramas

27 letras: tres alturas con tres maneras cada una. Las dos de arriba dicen la tierra y la de abajo, cuál de sus tres letras
(`escritura.js`). El reparto sale de `letras` en `leyendas.json`.

## Decisiones que conviene conocer

- **No es un juego**: sin tiempo, sin puntos y sin perder. Equivocarse no cuesta y las ayudas son gratis.
- **Los premios se dan una vez** y quedan fuera del tope diario: 500 MP por huella, 5,000 por capítulo y 25,000 al final, 1,000 por
  leyenda, 2,000 por frase leída y 1,500 por rumor.
- **Los capítulos van en orden**: uno abre cuando llega su fecha y se resolvió el de antes. Quien llega tarde no se pierde nada.
- **La página no adelanta nada**: el índice trae títulos y ganchos; el texto se descarga al abrir.
- **De visita se juega igual**: lo que se averigua se guarda en la partida de este dispositivo y se va a la cuenta el día que se crea.
- **El reloj es el del Centro de México** para todo el mundo, sin horario de verano.
- **Leer no cuenta como avance**: `guardadoDe` no toca la partida.
- **Rulito** cuenta el misterio porque ya era el cuentacuentos de Mitopía. Don Sabio no publica esta noticia: le toca de cerca.
- El tronco se pinta con WebGL2 (sin él, un lienzo quieto), a 2 píxeles por punto como máximo, y se detiene si no se ve.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py revisa
python3 -I aplica.py modulos
(cd ../portal && npm run arma)
python3 -I ../surtido/aplica.py reparto       # el buscador y su clave quedan como los deja el último paso que los toca
python3 -I ../sin-cuarto/aplica.py objetos
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

## Cómo se prueba

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"      # y ../paquetes/pruebas/prueba_anillos.py
node --test pruebas/*.test.mjs
node ../portal/node_modules/eslint/bin/eslint.js .
export NODE_PATH=<donde esté playwright>
node pruebas/investigacion.cjs [--capitulos c1,c2] [--pantalla celular] [--capturas <carpeta>]
node pruebas/leyendas.cjs
node pruebas/rumores.cjs
node pruebas/pagina.cjs
```

Sin comprobar: celulares y tabletas de verdad, iPhone y Safari, un lector de pantalla, la voz del árbol en bocinas de verdad y qué
tan difíciles resultan los acertijos.
