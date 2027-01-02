# El portal

`portal.js` es el archivo que cargan todas las páginas de Mitopía: la partida, las cuentas, el marco, las tiendas, los
cuidados, el mundo… **No se edita a mano: se arma desde esta carpeta** (desde la v28.1; antes era un solo archivo
compactado que se cambiaba con parches).

```
npm ci              # una vez, en esta carpeta
npm run arma        # src/ → portal.js y lo demás que sale de aquí (abajo), en la raíz del sitio
npm run coincide    # no escribe nada: falla si portal.js no es lo que sale de src/
npm run revisa      # el revisor de código y el formato
npm run prueba      # las pruebas
```

El cierre de cada versión (`../paquetes/pasos/cierre.py`) pone la versión en `src/version.js` y lo arma él mismo.

`arma` escribe seis archivos, y ninguno se edita a mano:

- `portal.js`, el que cargan todas las páginas.
- `portal-historias.js` y `portal-retirados.js`, de `src/aparte/`: tablas largas que solo se piden en la página que las usa.
- `portal-min.css`, `pieles-min.css` y `pref-min.js`: las copias sin comentarios ni espacios de `portal.401d75d6.css`, `pieles.css` y
  `pref.js`. Las páginas cargan las copias; se edita el original y se vuelve a armar.

## Qué hay

```
src/principal.js     el arranque: qué se pone a andar en cada página y en qué orden. Es el único que hace algo al cargarse
src/paginas.js       qué pinta cada página, por el data-pagina de su <body>
src/acciones.js      qué hace cada ?accion=… de una dirección, qué se revisa antes y qué sigue si salió bien
src/publico.js       lo que el portal les presta a los demás archivos del sitio (en-linea.js, tesoros/, secretos/, codice.js…)
src/version.js       la versión del pie y la clave de los retratos guardados

src/nucleo/          lo que usan todos: almacén, avisos, fechas, números, ventanas, errores, la tabla de páginas
src/partida/         cargar, poner al día y guardar la partida; lo que ya no existe se devuelve aquí
src/cuenta/          cuentas de este dispositivo, sesión, visita, pasaporte, preferencias, diario y progreso
src/marco/           barra del jugador, menús, pie, temas, volver, y las páginas que abren al instante
src/portada/         «Hoy en Mitopía» y la mudanza
src/mitpet/          el dibujo, los cuidados, el vínculo, los talentos y las expediciones
src/economia/        tiendas, banco, ruedas, curiosidades, el medidor del día y el libro del día
src/juegos/          el puente con los juegos 3D, la Escalada y las Aventuras
src/mundo/           tierras, mapas, fiestas, hallazgos, viajeros, el misterio
src/paginas/         las páginas que no son de ninguno de los anteriores (jardín, mochila, insignias…)
src/tesoros/         la puerta a las carpetas tesoros/ y secretos/ del sitio
src/sonido/          efectos, música de cada tierra, ambientes y discos
src/enlinea/         lo que necesita el Mundo en línea

src/aparte/          las tablas largas que viajan en su propio archivo
src/datos/           tablas del portal, en JSON
src/tablas/          lo que se toma de los datos de otras herramientas, ya recortado: se calcula al armar
src/para-las-pruebas.js   lo que las pruebas en navegador pueden pedir (window.MITOPIA_PRUEBAS)
prueba/              las pruebas y navegador.mjs, el navegador de mentira en el que corren
```

## Cómo se cambia

- **Una página nueva:** su `data-pagina` en `src/paginas.js`, con las funciones que la pintan, en orden. Se abre sin cuenta;
  lo que trata con otras personas enseña la tarjeta de «falta tu cuenta» (`MITOPIA_ESTADO`, en `pref.js`).
- **Una acción nueva:** su renglón en `src/acciones.js`. Una acción que no está ahí no existe, aunque alguien la escriba en
  la dirección. Las que cambian la partida pasan por la puerta de `src/nucleo/direccion.js`.
- **Un aviso o una tarjeta de error:** `src/nucleo/avisos.js` y `src/nucleo/errores.js`; no se escribe en la página a mano.
- **Un precio, un premio o un lugar de una tabla:** en `src/datos/`. Los talentos, las tierras con escudo y los secretos
  salen de los datos de su herramienta (`src/tablas/`): se cambian allá y se vuelve a armar.
- **Algo que otro archivo del sitio necesita del portal:** en `src/publico.js`, y solo eso.
- Los textos siguen `../voz/GUIA.md`; el cierre los revisa ya armados.

Reglas de la casa: un módulo no hace nada al cargarse, solo ofrece funciones; empieza con una frase que dice de qué se
encarga; los nombres van en español; y la partida se lee de `partida/partida.js`, nunca del almacén.

El portal corre tal cual en navegadores de 2020 en adelante (`target` en `build.mjs`). El armador traduce la forma de
escribir, pero no agrega funciones que falten: nada de `Object.hasOwn`, `.at()` o `structuredClone`.

## Las pruebas

- `paginas.test.mjs` abre **cada página del sitio**, de visita y con cuenta, y falla si alguna deja un error.
- `tablas.test.mjs` revisa que toda página y toda acción que nombra el sitio existan en las tablas.
- `armado.test.mjs` revisa que `portal.js` sea lo que sale de esta fuente.
- `paginas.test.mjs` abre todas las páginas del sitio y pide memoria; si Node se cierra a media vuelta (SIGABRT o SIGSEGV), se corre
  con `NODE_OPTIONS=--max-old-space-size=8192 npm run prueba`.
- Una prueba que necesita un portal distinto (una página que falla al dibujarse, por ejemplo) lo arma con un módulo cambiado:
  `arma({ 'paginas/jardin.js': codigo => … })`. Si el cambio no encuentra lo que busca, falla y lo dice.
- `al-azar.test.mjs` manda a cada acción direcciones inventadas (números enormes, nombres reservados, letras donde va un número) y
  falla si alguna tira un error, deja Mitopuntos negativos o toca lo que no es suyo.
- Las demás cuidan las cuentas: el medidor del día, las Aventuras, qué hay en cada tienda, cuánto vale una pieza, qué dice
  la portada, qué música suena en cada lugar, y que la partida se guarde y se lea igual.

Corren en Node con un navegador de mentira (jsdom): cuidan lo que el portal hace, no cómo se ve. Cómo se ve se mira en un
navegador de verdad, con las pruebas de cada herramienta.

## Qué pasó con los parches

Las herramientas de cada tema (`../v256` … `../v268`, `../primera-pantalla`, `../tesoros`…) conservan sus pasos para lo
demás del sitio: páginas, hojas de estilo, imágenes, `en-linea.js`. Lo que hacían en `portal.js` ya está en `src/`, y si un
paso intenta escribir ahí, falla y dice a dónde ir (`SE_COMPILAN`, en `../paquetes/comun/sitio.py`).

Las carpetas anteriores a esa forma de trabajar (`../mejoras`, `../tema`, `../eco`, `../interiores`, `../coherencia`,
`../letreros`, `../paquetes123`, `../especies22`, `../v245` … `../v251` y los `patch_*.py`) se quedan como historia: dicen
cómo se hizo cada versión y no se vuelven a correr.
