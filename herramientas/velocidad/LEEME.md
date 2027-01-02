# Que Mitopía cargue rápido (v35.0)

JROV, 1 de enero de 2027: «necesito que los tiempos de carga sean más rápidos y tarden menos en todos los dispositivos que usen mitopía».

Lo que hacía lenta la primera visita no era el peso total, sino el orden: con una política de seguridad en la página, el navegador pide cada
guion cuando llega a él, y antes que ellos bajaban 300 KB de dibujos que nadie veía todavía. La pantalla pasaba más de cuatro segundos vacía.

| Paso | Qué hace | Dónde se cambia |
|---|---|---|
| `imagenes` | Cada Mitpet en su pose, no en una hoja de diez cuadros; encabezados, iconos y dibujos de «no hay nada» también en AVIF | `cambios/imagenes.py` |
| `llegada` | La bienvenida de la portada se ve sin esperar al portal | `recursos/llegada.*` |
| `orden` | La cabeza de cada página anuncia sus guiones en orden y lo único que se ve sin ellos: el encabezado y la bienvenida | `cambios/orden.py` |
| `cierre` | La noticia, la versión y la copia sin conexión | `datos/version.json`, `recursos/noticia.html` |

```
pip install -r requirements.txt
python3 -I aplica.py imagenes && python3 -I aplica.py llegada && python3 -I aplica.py orden
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

Correr un paso dos veces deja lo mismo que correrlo una.

## Lo que se carga y lo que se edita

Toda página espera tres archivos que ahora van en su **copia ligera**: sin comentarios ni espacios, arreglada por `npm run arma` en
`../portal`. Se edita siempre el original.

| Se edita | Se carga |
|---|---|
| `portal.<huella>.css` | `portal-min.css` |
| `pieles.css` | `pieles-min.css` |
| `pref.js` | `pref-min.js` |

El portal también se partió: lo que casi nunca hace falta (las historias de los personajes y la tabla de objetos retirados) va en
`portal-historias.js` y `portal-retirados.js`, y solo se baja cuando alguien lo usa.

## Si sumas algo

- **Una página, o un guion en una página**: correr `orden`. Sin su anuncio, el guion nuevo llega al final de la fila.
- **Un Mitpet, o un Mitpet que cambia de dibujo**: cambiar su hoja `img/criaturas/m-<especie>.webp` y correr `imagenes --de-nuevo`.
- **Un encabezado, un icono o un dibujo de «no hay nada»**: se agrega en WebP y `imagenes` le hace su AVIF.
- **Un Mitpet en una página**: en el portal, `mascotaDePapel(especie, pose, ancho)`. En HTML, una `<img class="mo">` con su archivo de
  `img/criaturas/cuadros/` y sus medidas: la talla «c» llega a 80 px; «m», solo para las poses de `EN_GRANDE`.

## Las pruebas

Están contadas en `pruebas/__init__.py`. `carga.cjs` mide los tiempos en un celular sencillo, uno bueno y una computadora, con o sin cuenta;
con `--sitio` compara contra otra copia del sitio.
