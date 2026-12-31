# Mapas despejados y sucesos sorpresa (v30.2)

JROV pidió quitar los personajes que aparecían sobre la imagen de cada lugar y los objetos que flotaban sobre los mapas («invade la
visibilidad de los lugares»), y en su lugar contar, con mensajes repentinos y una imagen, lo que va pasando mientras se navega.

## La regla que queda

**Encima de la ilustración de un mapa o de un lugar no va nada.** Solo la luz de la zona que se toca. Lo que hay para hacer va
debajo, en «Hoy por aquí», y lo que pasa se cuenta en el rincón de avisos. `pruebas/despejado.cjs` recorre todo el sitio y falla si algo
tapa una ilustración; sus excepciones están escritas ahí, cada una con su porqué.

| Antes, encima del mapa | Ahora |
|---|---|
| El personaje del día y los tenderos | tarjeta «Hoy por aquí» (`../portal/src/viajeros/personajes.js`), con el mismo saludo y premio |
| Hallazgos, huevos y objetos escondidos | botón «Explorar» (`../portal/src/mundo/explorar.js`), con los mismos premios |
| Agua para las pociones, fruto del Gran Árbol, tesoro enterrado, estrella y deseo de la noche | su tarjeta en «Hoy por aquí» (`../portal/src/mundo/por-aqui.js`) |
| Rumores y la hoja dorada del misterio (Anillos) | su tarjeta en «Hoy por aquí» |
| Lo más raro de cada tienda | un renglón debajo de la ilustración (`.lo-mas-raro`) |
| Pájaros, nubes, hojas y partículas de adorno | ya no están |

## Los sucesos sorpresa

Un suceso es una tarjeta del rincón de avisos: su ilustración entera, un título, una frase y, a veces, algo que recoger o a dónde ir.

- **El mazo** está en `datos/sucesos.json`. Todos usan dibujos que Mitopía ya tiene. `dibujo` es `mitpet` (el retrato de quien te
  acompaña), `acc:<id>`, `com:<id>` o una ruta de `img/` sin extensión.
- **Lo que pasa en un lugar** (una de cada cinco veces) no se escribe aquí: sale de la vida diaria de los Anillos
  (`../anillos/datos/vida.json`), la misma para todo el mundo, con la ilustración del lugar y hace cuánto pasó.
- **Cuál sigue**: no se repite ninguno hasta que ya salieron todos (se recuerda en cada dispositivo). Con `tierra` sale más seguido
  estando ahí; con `solo`, únicamente ahí; `horas` lo guarda para la noche.
- **Cuándo**: de 12 a 25 segundos después de abrir una página y, entre uno y otro, de seis a diez minutos. El primer día no sale
  ninguno, y después esperan su turno (`../portal/src/nucleo/turnos.js`), si hay una carta abierta, si queda otro aviso por leer, si estás escribiendo o si la pestaña no está a la vista.
- **Regalos**: de 300 a 1,500 MP o una comida, hasta 8 al día (`REGALOS_AL_DIA`), fuera del tope de los juegos. De visita, igual.
- **No salen** al jugar, en un duelo, al entrar, en la foto ni en lo legal (`SIN_SORPRESAS`), y se apagan en Ajustes, «Sonido y compañía».

| Archivo | Qué hace |
|---|---|
| `recursos/sucesos/reparte.js` | cuál sigue y cuánto esperar; no toca la página |
| `recursos/sucesos/sorpresa.js` | la tarjeta, la memoria del dispositivo y el momento de salir |
| `../portal/src/mundo/sucesos.js` | en qué páginas salen, los regalos y la puerta que reciben los módulos |

Para sumar uno: escribirlo en `datos/sucesos.json` (la guía de `../voz` aplica), correr `modulos` y mirar su tarjeta con
`pruebas/todas.cjs --capturas <carpeta>`.

## Los pasos

```
python3 -I aplica.py encimados     # fuera los estilos de lo que iba encima
python3 -I aplica.py estilos
python3 -I aplica.py ayuda
python3 -I aplica.py modulos
(cd ../portal && npm run arma)
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

## Pruebas

```
python3 -m unittest pruebas.prueba_pasos
node --test pruebas/*.test.mjs
export NODE_PATH=/opt/node-tools/node_modules
node pruebas/sorpresa.cjs --modo compu        # y celular, chico
node pruebas/todas.cjs
node pruebas/despejado.cjs --modo compu --parte 0/4        # …1/4, 2/4, 3/4; y --modo celular
```

El arnés de `../juegos3d/prueba` calla los sucesos en las demás pruebas de navegador: llegan cuando quieren y taparían lo que se
está tocando. `sucesos: true` los deja salir.
