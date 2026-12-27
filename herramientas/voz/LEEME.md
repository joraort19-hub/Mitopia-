# Una sola voz y corrección completa de los textos (v27.9)

JROV aprobó el 27 de diciembre de 2026 dos de las veinte propuestas para hacer a Mitopía más profesional: P9, una guía de
estilo para que todo el sitio hable igual, y P8, la revisión de todas las páginas porque había datos que se contradecían.

| Dónde | Qué hay |
|---|---|
| `GUIA.md` | la guía completa: cómo se dice cada cosa, cómo no, y por qué |
| `estilo.html#como-habla` | la misma guía en diez reglas, para quien juega |
| `datos/guia.json` | lo que el revisor cuida: el patrón que no va, qué va en su lugar y sus excepciones, cada una con su porqué |
| `datos/correcciones.json` | la tabla de lo que se corrigió: `[decía, dice]`, por tema |
| `MITOPIA_VOZ` (pref.js) | fechas, horas y lugares dichos igual en todas las páginas |

## Los pasos, en el orden en que se corren

```
python3 aplica.py fechas     # «27 de diciembre, 7:12 a. m.» en todas las páginas
python3 aplica.py lugares    # «del Centro de Mitopía», «en la Caldera de Engranes»
python3 aplica.py fallas     # la carita de «regular», el adviento, las cuentas y las rarezas que no coincidían
python3 aplica.py letrero    # los fondos de página dicen «Centro de Mitopía»
python3 aplica.py sitio      # el Mapa del sitio por temas y el menú con los nombres de hoy
python3 aplica.py estilo     # «Cómo habla Mitopía» en la Guía de estilo
python3 aplica.py textos     # la tabla de correcciones, en el sitio y en lo que lo arma
python3 aplica.py revisa     # no cambia nada: dice qué se sale de la guía
python3 aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión y copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una. Cada archivo de `cambios/` dice arriba qué deja en el sitio.
`GUIA.md`, `README.md` y `LEEME.txt` se escribieron a mano. Los dibujos de `recursos/dibujos/` los hace `dibujos.py`.

## Quien escriba un texto nuevo

1. Lee `GUIA.md`. Es corta.
2. Escribe el texto en su lugar (el recurso o la tabla de su herramienta), no aquí.
3. Corre `revisa`. Si marca algo que tiene razón para salirse, anótalo como «permitido» en `datos/guia.json`, con su porqué.

El cierre de cualquier versión corre el revisor solo, también sobre la noticia que va a entrar. Si encuentra algo, la versión
no se cierra y no se escribe nada (`../paquetes/pasos/cierre.py`, `REVISORES`).

`correcciones.json` es la historia de esta corrección, no el lugar para los textos nuevos. Sirve también de red: si un paso
viejo regresa una frase de antes, `textos` la vuelve a corregir.

## Quien monte otra versión encima

Quedarse con los archivos del sitio de la versión nueva donde choquen y volver a correr los pasos de arriba. Para comprobar
que ninguna herramienta anterior regresa un texto viejo, se corren sus pasos en este orden y después otra vez los de aquí; la
segunda vuelta no debe cambiar nada:

pastel-gigante `quita` · surtido `reparto` y `paginas` · paquetes `integra.py lugares` · surtido `biblia` y `dibujos` ·
primera-pantalla `cabecera`, `moverse`, `portada` e `instante` · centro `mundo` y `economia` · tesoros `modulos` y `paginas` ·
v265 `paisaje` · secretos `modulos` y `paginas` · avisos-y-errores `avisos` y `errores` · pieles `temas` · confianza `paginas`.

**No correr** centro `conteos` (regresa el texto de la privacidad anterior a la 27.5), centro `reglamento` (repite una caja en
ayuda.html) ni primera-pantalla `mudanza`. Venía así de antes.

Los textos de los juegos en 3D están en `../juegos3d/src`: después de cambiarlos hay que compilar con `../juegos3d/build.py`.

## Decisiones que conviene conocer

- **El Mapa del sitio se arma solo** (`../paquetes/pasos/mapa_del_sitio.py`), a partir de los títulos de las páginas y de los
  temas de `../paquetes/datos/mapa-del-sitio.json`. Una página nueva sin tema detiene el cierre y dice cuál es.
- **Las noticias de antes de la 24.5 no se tocaron:** cuentan lo que pasó, con los nombres de entonces (`noticias_desde`).
- **Nada cambió en la base de datos.** Los títulos guardados con el nombre de antes se corrigen al mostrarse.
- **La carita de «regular» es provisional:** se armó con las dos de JROV, la feliz y la triste. Si dibuja la suya, se guarda con el
  mismo nombre, `recursos/dibujos/regular.webp`, y se corre `fallas`. Igual con `baldosa-fiestas.webp`, que es un recorte de
  su mapa de Pueblo Cempasúchil.
- **`letrero` solo repinta los fondos que conoce** (su huella está en `datos/fondos.json`). Si JROV manda otros, no los toca.

## Cómo se prueba

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"     # la tabla, el revisor, los lugares y los pasos
node --test pruebas/voz.test.mjs                                  # MITOPIA_VOZ
NODE_PATH=/opt/node-tools/node_modules node pruebas/paginas.cjs   # en el navegador, computadora y celular
```
