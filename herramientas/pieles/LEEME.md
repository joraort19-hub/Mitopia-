# Temas del portal

Un tema viste todo el portal: estandarte, marco, listones y botones. Los dibujó JROV en maquetas de 2720×1530.
Los estrenó la v23.0; desde la **v27.7** Mitopía abre con **Bosque dorado** y ya no existe el tema «Principal» de antes.
La **v30.3** sumó cuatro que JROV dibujó pieza por pieza: **Retazos**, **Noche de cine**, **Maquinitas** y **Cielo de globos**.
La **v32.0** dejó seis: Bosque dorado, esos cuatro y **Navidad nevada**. Salieron Aurora, Real, Clásico, Nochebuena y Casita de jengibre.

## Dónde vive cada cosa

| Qué | Dónde |
|---|---|
| La lista de temas, cuál es el principal y cuál le toca a cada quien (`window.MITOPIA_TEMAS`) | `recursos/temas.pref.js` → bloque `temas` de `pref.js`, que corre antes de pintar la página |
| Los colores de cada tema | `pieles.css`, en `html[data-piel=<clave>]` con variables `--p-*` |
| Los colores de las cajas, los títulos y los enlaces de cada página con Bosque dorado y Navidad nevada, de día y de noche | `recursos/interior.pieles.css` → bloque `por dentro` de `pieles.css`, con variables `--i-*` |
| Los dibujos | `img/pieles/<clave>-1320` y `-2640` (computadora), `-m800` y `-m1200` (celular), `vista-<clave>` y `-2x` (selector) |
| Los temas de piezas (`PIEZAS` en `temas.pref.js`) | sus colores para «Alto contraste», en `recursos/piezas.pieles.css`; todo lo demás, en `../ilustrador/` (paso `temas`) |
| La escena que se ve al elegir uno de piezas | `../portal/src/marco/estreno.js`; se toca para quitarla y con «Menos movimiento» no sale |
| El selector, la barra de arriba y el menú lateral | módulo de temas de `portal.js` (`window.MITOPIA_PIEL`) |
| El tema para todos | Centro de mando → Avisos y premios (`mando-nube.js`) y `herramientas/tema/LEEME.md` |

`localStorage.mitopia_pref.piel` guarda lo que eligió la persona. Si no eligió, o si eligió uno que ya no existe, ve el
principal: por eso quien tenía uno de los que salieron pasa a Bosque dorado sin tocarle nada guardado.

## Los pasos

```
python3 -I aplica.py temas                                     # la lista, el selector, el Centro de mando y los colores
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión y copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una. Para montarlo encima de otra versión: fundir su rama, quedarse
con *sus* archivos del sitio donde choquen y volver a correr los dos.

## Cambiar cuál es el principal

1. `PRINCIPAL` en `recursos/temas.pref.js` (y ese tema de primero en `LISTA`).
2. El dibujo del principal en `datos/version.json` → `al_manifiesto`, para que se vea sin conexión.
3. Correr `temas` y `cierre`.

## Quitar un tema

1. Su renglón en `LISTA` (y en `PIEZAS`, si es de piezas) de `recursos/temas.pref.js`.
2. Su clave en `RETIRADOS` de `cambios/temas.py`: el paso `temas` saca sus reglas de `pieles.css` y de la hoja del portal, y sus dibujos.
3. Su clave fuera de `mitopia_es_tema()`, en el SQL de la versión.

## Sumar un tema

1. **Dibujos.** `banners.py` recorta el estandarte de la maqueta, Real-ESRGAN (`realesr-animevideov3 -s 2`) lo amplía,
   `tamanos.py` saca los cuatro tamaños y `recorte.py` las vistas del selector.
2. **Colores.** Su bloque `html[data-piel=<clave>]` en `pieles.css`, con las mismas variables que los demás, y los de adentro en
   `recursos/interior.pieles.css`.
3. **Lista.** Su renglón en `LISTA`. El selector y el Centro de mando lo toman de ahí.
4. **Servidor.** Solo si JROV va a poderlo poner para todos: sumar la clave en `mitopia_es_tema()`, que es de donde la toman
   `adm_tema()`, la tabla `tema_global` y los eventos.

Ese es el camino de un tema de maqueta. Uno de piezas (marcos, botones, letreros y escenas en hojas sueltas) sigue el de
`../ilustrador/LEEME.md`, «Un tema pieza por pieza», y aquí solo suma su renglón en `LISTA`, su clave en `PIEZAS` y sus colores.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p 'prueba_*.py'      # los pasos y que cada tema esté completo
node --test pruebas/*.test.mjs                                     # qué tema le toca a cada quien
MITOPIA_BASE=<base> python3 pruebas/temas_nube.py [capturas]       # el tema para todos, con navegador y Postgres local
```

## Decisiones

- **Por qué Bosque dorado** y no otro: su pergamino y su madera combinan con los letreros y los mapas, sirve todo el año y se
  lee bien en la franja delgada del celular.
- **Por qué Navidad nevada** es la de Navidad: era la que ya se ponía sola «por temporada» y la más clara de las tres.
- «Por temporada» sigue igual: Navidad nevada del 1 de diciembre al 6 de enero, y el resto del año el principal.
- Las maquetas originales de JROV siguen en los archivos del proyecto, también las de los temas que se quitaron.
