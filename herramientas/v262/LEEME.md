# La regla propia de cada juego de molde (v26.2)

Cuarta parte de la tercera etapa del pedido de JROV del 26 de diciembre de 2026 («mejora la calidad, gráficos,
motor y jugabilidad en los juegos»). Atiende lo que abrió el pedido: 17 de los 27 juegos salen de 5 moldes y se
sentían como el mismo juego con otro decorado.

En esta versión cada uno de esos 17 gana una regla que solo él tiene. No son juegos nuevos ni cambia lo que ya
tenían (controles, puntos, talentos, premios): es una capa encima, que se explica en la ayuda de cada juego.

| Molde | Juego | Su regla |
|---|---|---|
| Carrera | Trineo veloz | Rampas que lanzan al trineo por los aires, con estrellas a lo largo del vuelo |
| Carrera | Carrera de lava | A todo vapor: cada 12 cristales se corre imparable y valen doble |
| Carrera | Vagoneta de engranes | Un imán que por unos segundos atrae los cristales de los tres rieles |
| Carrera | Nado entre corales | El aire: las burbujas se gastan y un aro de burbujas las repone |
| Carrera | Carrera de dunas | Espejismos: lo que tiembla y no hace sombra se atraviesa, y da premio |
| Carrera | Vuelo de hadas | Aros seguidos: cada aro sin dejar pasar ninguno vale más |
| Atrapar | Lluvia de meteoritos | Cráteres al rojo vivo donde cae un meteorito |
| Atrapar | Lluvia de dulces | La piñata: se llena con dulces y, al romperse, llueven puros dulces que valen doble |
| Blancos | Estrellas fugaces | Constelaciones: seis aciertos seguidos dibujan una figura en el cielo |
| Blancos | Calaveritas traviesas | La calaverita que se escapa brinca a otra maceta, y ahí vale doble |
| Blancos | Linterna valiente | La luz se queda un momento donde se tocó y atrapa al fantasma que pase |
| Blancos | Bolas de nieve | Tercias: tres juguetes iguales seguidos |
| Blancos | Luciérnagas del castillo | El frasco: lleno, se toca para atrapar de un golpe todas las que vuelan |
| Memoria | Memorama de la plaza | «Se busca»: la pareja de la criatura que pide el letrero vale más |
| Memoria | Memorama del oasis | El viento: cada tanto dos cartas boca abajo cambian de lugar |
| Ritmo | Ritmo de tambores | El redoble: el tambor dorado abre unos segundos en que cualquier toque cuenta |
| Ritmo | Ritmo de caramelo | Dulces saltarines: bajan por el carril de al lado y brincan al suyo |

Cómo está hecha cada una (los ganchos de su molde) está en el LEEME de `../juegos3d`, sección «La regla propia de
cada juego de molde». Esta carpeta es la herramienta que lleva la versión al sitio.

## Cómo está ordenado

```
aplica.py         único punto de entrada: python3 -I aplica.py <paso> [--sitio <raíz>] [opciones]
cambios/          un módulo por paso; cada uno explica arriba qué cambia
recursos/         la noticia
datos/            version.json: la versión que se cierra y lo que entra a la copia sin conexión
pruebas/          de unidad (ver abajo)
```

`comun/`, `pasos/cierre.py` y `pasos/juegos3d.py` son los de `../paquetes/`: no se duplican.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py juegos      # compila ../juegos3d y reemplaza juegos3d/ del sitio (antes: npm install ahí)
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión, copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una. **Ni el portal ni el servidor cambian en esta versión:**
todo vive dentro de los juegos.

## Decisiones que conviene conocer

- **La regla suma, no quita.** Ninguna cambia cuánto vale lo que el juego ya daba. Dos pueden costar una vida y se
  avisan antes: el cráter crece antes de quemar y la última burbuja de aire se encoge antes de reventar.
- **Los récords siguen en las mismas tablas.** Las reglas dan puntos extra, así que las marcas nuevas pueden salir
  algo más altas que las de antes de esta versión. No se reinició ninguna tabla.
- **En la Escalada cuentan igual** que en una partida normal: cada piso es el juego de verdad, en corto.
- **En un nivel de Aventura** cuentan las reglas de Vuelo de hadas (aros seguidos) y del Memorama de la plaza
  («Se busca»). Lo que piden las estrellas no se movió: se calculó sin la regla, así que ahora es una ayuda extra
  para llegar. Las piezas especiales (rampa, imán) no salen en pistas fijas, que traen escrito todo lo que llevan.
- **Los talentos no cambian.** Zancada y «a todo vapor» usan la misma carrera imparable; si coinciden, vale la
  más larga.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"     # la noticia nombra a los 17 juegos y la versión es la 26.2
```

Las reglas se prueban en el motor, desde `../juegos3d` (ver su LEEME, «Probar»):

```
npm run revisa                 # nombres sin definir o sin usar
npm run prueba                 # sin navegador: los 17 tienen regla, la anotan y la prueba espera lo que anotan
node prueba/reglas.cjs         # en navegador: juega cada uno con su bot hasta ver actuar su regla
node prueba/juegos.cjs         # los 27 juegos completos, como en cada versión
```

## Lo que no se pudo verificar

- El ritmo en celulares reales (la nube dibuja por software).
- Qué tan divertida o difícil resulta cada regla para niños: los números (cada cuánto sale una rampa, cuánto dura
  el aire, cuánto vale una tercia) salieron de cuentas y de partidas del jugador automático, no de jugadores.
