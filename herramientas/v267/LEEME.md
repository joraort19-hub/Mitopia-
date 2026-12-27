# Los diez mapas con profundidad (v26.7)

Lo que faltaba de la propuesta 6 de JROV (26 de diciembre de 2026): el mapa del Centro de Mitopía se dibuja como un
diorama vivo desde la v25.8; aquí lo hacen también el mapa del mundo y los de las otras ocho tierras.

Cada mapa mueve lo que JROV ya había dibujado en él; no hay dibujo nuevo:

| Mapa | Lo que se mueve |
|---|---|
| Mapa del mundo | el mar, los ríos y la lava; el dragón, el dirigible, los globos, los barcos y las serpientes marinas; las copas de los dos árboles y la gelatina gigante |
| Aldea Aurora | la aurora ondea; las sillas del teleférico, los pinos y las banderas se mecen; corre el agua del molino |
| Caldera de Engranes | la lava corre bajo los puentes; los faroles y el vapor se mecen; flotan los dirigibles |
| Pueblo Cempasúchil | la copa del árbol, el papel picado y los faroles se mecen |
| Ciudad Coralina | las algas se mecen; peces, submarinos, burbujas y la tortuga suben y bajan; tiemblan el agua y la fuente |
| Isla Draco | la cascada cae; el dirigible, los dragones y las rocas sueltas flotan; ondean las banderas |
| Villa Dulce | corren los ríos de jarabe y de chocolate; se mecen los algodones de azúcar, los pinos y las banderas; las nubes flotan |
| Ciudad de los Héroes | el mar y las fuentes tiemblan; los barcos suben y bajan; ondean las banderas |
| Oasis Espejismo | el río baja entre las dunas y se mecen las palmeras |

El código, las recetas y cómo se traza una están en `../mapa-vivo` (con su LEEME). Esta carpeta es la herramienta que
lleva la versión al sitio; el paso `mapas` era de la v25.8 y se mudó aquí con su prueba.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py mapas       # relieve y zonas de los diez mapas, mapa-vivo.js y la marca en cada página
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión, copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una.

## Decisiones que conviene conocer

- **Un letrero nunca se mueve.** Los letreros están pintados en la ilustración; uno rosa sobre el río de jarabe tenía
  el mismo color que el jarabe y sus letras corrían con él. Ahora ninguna zona viva pasa por encima de un letrero.
- **La laguna de Aldea Aurora no tiembla:** está helada.
- **El marco pintado del mapa del mundo no se desplaza**, para que sus esquinas queden siempre en su lugar.
- **Oasis Espejismo, la Caldera, Ciudad Coralina y el mapa del mundo no tienen pájaros:** su ilustración no tiene un
  cielo abierto por donde pasen.
- **No es clima.** Los lugares se siguen viendo siempre igual; no cae nieve ni lluvia.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"                  # de unidad (desde esta carpeta)
python3 -W error -m unittest discover -s ../mapa-vivo/pruebas -t ../mapa-vivo -p "prueba_*.py"   # la herramienta
node pruebas/mapas.cjs [mapa…]                                                  # los diez en Chromium
```

La de navegador necesita Playwright para Node (`NODE_PATH` apuntando a donde esté instalado).
