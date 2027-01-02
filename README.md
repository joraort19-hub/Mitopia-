# Mitopía

Cuida a un Mitpet y descubre su mundo. Mitopía es un mundo virtual de nueve tierras con páginas completas, tiendas con quien las atiende, mapas para tocar y juegos, varios en 3D. Se juega en https://joraort19-hub.github.io/Mitopia-/.

Es un sitio estático: se publica tal cual en GitHub Pages, sin compilar nada. La versión publicada está en `version.json` y al pie de cada página; lo que trajo cada una, en `novedades.html`.

**Mundo en línea:** con una cuenta gratuita de Supabase, quienes juegan se ven entre sí en todas las páginas, platican en la Plaza en vivo, se dejan mensajes en sus muros, se mandan regalos y compiten en un Salón de la fama mundial. Además, la partida completa (Mitopuntos, mochila, casa y Mitpets) se guarda en la nube y sigue a cada quien a cualquier dispositivo; los regalos, los récords y los nombres de la Plaza los verifica el servidor. Se enciende en unos 10 minutos siguiendo **[SUPABASE.md](SUPABASE.md)**. Sin configurarlo, las partidas se guardan solo en el navegador de cada persona.

## Verlo en tu computadora

Abre `index.html` con doble clic. Para probar también el modo sin conexión hace falta servirlo por http:

```bash
python3 -m http.server 8080
# y abre http://localhost:8080
```

## Publicarlo con GitHub Pages

1. Sube todo el contenido de esta carpeta a la rama `main` del repositorio (ver abajo).
2. En GitHub: **Settings → Pages → Build and deployment**, elige **Deploy from a branch**, rama `main`, carpeta `/ (root)`.
3. En uno o dos minutos queda en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.

El archivo `.nojekyll` le dice a GitHub que publique los archivos tal cual. Todas las rutas son relativas, así que funciona dentro de una subcarpeta.

### Cómo se cambia

Los cambios van en una rama y entran a `main` con una petición de cambios (*pull request*): lo que está en `main` es lo que se publica. Son miles de archivos y la página web de GitHub solo acepta 100 por arrastre, así que conviene usar Git o GitHub Desktop.

## Otros alojamientos

- **Cloudflare Pages o Netlify:** conecta el repositorio, sin comando de compilación y con la raíz como carpeta de salida. `_headers` ya trae las reglas de caché y de seguridad.
- **nginx:** hay un ejemplo en `nginx-ejemplo.conf`.

## Qué hay en el repositorio

| Ruta | Contenido |
|---|---|
| `*.html` | Las páginas del portal. Todas, por temas, en `sitio.html` |
| `portal.js`, `pref.js`, `marco.*.js`, `datos*.js`, `catalogo.*.js` | Lógica del portal, datos y catálogo de objetos |
| `portal-*.js`, `*-min.css`, `pref-min.js` | Lo que se arma desde `herramientas/portal/`: partes que se piden aparte y copias ligeras. No se editan |
| `secretos/`, `tesoros/` | Las historias y los acertijos de cada interior, y los usos de los objetos |
| `juegos3d/` | Los juegos en 3D, ya compilados; su código está en `herramientas/juegos3d/` |
| `*.css` | Estilos del portal y temas de tiendas |
| `motor/` | El dibujante de los Mitpets y los juegos en 2D |
| `img/` | Ilustraciones: el Centro de Mitopía, las otras ocho tierras (Aldea Aurora, Caldera de Engranes, Ciudad Coralina, Pueblo Cempasúchil, Oasis Espejismo, Isla Draco, Villa Dulce y Ciudad de los Héroes), Mitpets, objetos y fondos |
| `fuentes/` | Licencias de las tipografías (SIL Open Font License) |
| `sw.js`, `manifest.json`, `version.json` | Modo sin conexión e instalación como app web |
| `social-config.js` | **Aquí van las dos claves de Supabase** para encender el mundo en línea |
| `en-linea.js`, `jugadores.*`, `plaza.*` | Mundo en línea, perfiles, muros, regalos, récords mundiales y Plaza en vivo |
| `lib/` | Cliente oficial de Supabase (supabase-js 2.120.0, licencia MIT) |
| `supabase/` | Tablas y reglas de seguridad: `mitopia.sql` es la base y los demás, lo que sumó cada versión: se ejecutan en el orden de su número |
| `herramientas/` | Con lo que se arma y se prueba cada versión (ver «Sobre el código») |

## Sobre el código

Los archivos de la raíz son el sitio **ya construido** (buena parte, minificado). Los nombres con huella, como `marco.71c11f13.js`, están enlazados desde las páginas y desde `sw.js`. Por eso casi nada se edita a mano: cada tema tiene su carpeta en `herramientas/`, con el texto y los datos de donde sale.

```
herramientas/<tema>/
  LEEME.md        qué hace, en qué orden van sus pasos, decisiones y cómo se prueba
  aplica.py       corre un paso: python3 aplica.py <paso>; con --help dice cuáles hay
  cambios/        un módulo por paso; correrlo dos veces deja lo mismo que una
  recursos/ datos/  lo que se escribe en el sitio
  pruebas/
```

Lo que comparten está en `herramientas/paquetes/` (`comun/` y `pasos/`). Las carpetas `v24…` y anteriores son de versiones pasadas y se conservan como historia.

**El cierre.** El último paso de una versión es siempre `python3 aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM`. Pone la noticia, ordena El Heraldo y el Mapa del sitio, cambia la versión del pie y pone al día la lista `MAN` de `sw.js`, para que nadie siga viendo la copia guardada. Antes corre dos revisores, y si alguno encuentra algo no escribe nada:

- **Coherencia** (`herramientas/surtido`): cada objeto tiene dibujo, uso y la tienda que le corresponde.
- **Voz** (`herramientas/voz`): los textos siguen la guía de cómo habla Mitopía, [`herramientas/voz/GUIA.md`](herramientas/voz/GUIA.md). Léela antes de escribir algo que se vaya a leer en el sitio.

Las pruebas usan Python 3 (`pip install playwright pillow brotli`), Node y Chrome; las del mundo en línea, además, Postgres. Cada LEEME dice cómo se corren las suyas.

## App de Android

El APK y el AAB no van en el repositorio (están excluidos en `.gitignore`). Lo adecuado es adjuntarlos en **Releases**. Las llaves de firma nunca deben subirse.

## Cuentas y Centro de mando

Cada persona crea su cuenta en su propio navegador; las contraseñas se guardan como huella cifrada. Con el mundo en línea encendido, la partida se guarda también en la nube (la ven quien la juega y quien administra) y se comparten el perfil público, los muros, los regalos y los récords (detalle en SUPABASE.md); la contraseña nunca viaja tal cual. El Centro de mando es solo para la cuenta administradora. Más detalles en `LEEME.txt`.

## Licencia

Mitopía lleva tres licencias, que están completas en `LICENSE`:

| Qué | Licencia |
|---|---|
| El código (JavaScript, CSS, HTML, SQL y Python) | MIT |
| Los dibujos, personajes, música, historias y nombres | Todos los derechos reservados, © 2026 JROV |
| Las tipografías (`fuentes/`), supabase-js (`lib/`) y three.js (dentro de `juegos3d/`) | La de cada autor: SIL Open Font License 1.1 y MIT |

Los Términos de uso para quien juega están en `terminos.html` y el Aviso de privacidad, en `privacidad.html`.
