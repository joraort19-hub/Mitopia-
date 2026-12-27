# Mitopía

Mundo virtual de criaturas míticas kawaii, al estilo de los portales clásicos de mascotas: páginas completas, tiendas con tendera, mapas para tocar y minijuegos. Versión **21.1**.

Es un sitio estático: se publica tal cual en GitHub Pages, sin compilar nada. Sin el mundo en línea, las partidas se guardan en el navegador de cada persona.

**Mundo en línea:** con una cuenta gratuita de Supabase, los jugadores se ven entre sí en todas las páginas, platican en la Plaza en vivo, se dejan mensajes en sus muros, se mandan regalos y compiten en un Salón de la fama mundial. Además, la partida completa (monedas, mochila, casa y criaturas) se guarda en la nube y sigue a cada jugador a cualquier dispositivo; los regalos, los récords y los nombres de la Plaza los verifica el servidor. Se enciende en unos 10 minutos siguiendo **[SUPABASE.md](SUPABASE.md)**. Sin configurarlo, Mitopía funciona igual que siempre.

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

### Cómo subir los archivos

Son unos 1,200 archivos, y la página web de GitHub solo acepta 100 por arrastre. Usa una de estas dos formas:

**GitHub Desktop:** clona tu repositorio, copia dentro todo el contenido de esta carpeta (incluidos `.gitignore` y `.nojekyll`, que son archivos ocultos), escribe un resumen y pulsa *Commit* y luego *Push*.

**Línea de comandos:**

```bash
git init
git add .
git commit -m "Mitopía v21.1"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/NOMBRE-DEL-REPO.git
git push -u origin main
```

Si el repositorio ya tiene una versión anterior, borra antes los archivos viejos para que no queden restos, y conserva la carpeta `.git`.

## Otros alojamientos

- **Cloudflare Pages o Netlify:** conecta el repositorio, sin comando de compilación y con la raíz como carpeta de salida. `_headers` ya trae las reglas de caché.
- **nginx:** hay un ejemplo en `nginx-ejemplo.conf`.

## Qué hay en el repositorio

| Ruta | Contenido |
|---|---|
| `*.html` | Las 136 páginas del portal |
| `portal.js`, `pref.js`, `marco.*.js`, `datos*.js`, `catalogo.*.js`, `obj-*.js` | Lógica del portal, datos y catálogo de objetos |
| `*.css` | Estilos del portal y temas de tiendas |
| `motor/` | Dibujante de criaturas y minijuegos |
| `img/` | Ilustraciones: el Centro de Mitopía, las ocho ciudades (Aldea Aurora, Caldera de Engranes, Ciudad Coralina, Pueblo Cempasúchil, Oasis Espejismo, Isla Draco, Villa Dulce y Ciudad de los Héroes), criaturas, objetos y fondos |
| `fuentes/` | Licencias de las tipografías (SIL Open Font License) |
| `sw.js`, `manifest.json`, `version.json` | Modo sin conexión e instalación como app web |
| `social-config.js` | **Aquí van las dos claves de Supabase** para encender el mundo en línea |
| `en-linea.js`, `jugadores.*`, `plaza.*` | Mundo en línea, perfiles, muros, regalos, récords mundiales y Plaza en vivo |
| `lib/` | Cliente oficial de Supabase (supabase-js 2.120.0, licencia MIT) |
| `supabase/mitopia.sql` | Tablas y reglas de seguridad para pegar en Supabase |
| `herramientas/` | Guiones de parcheo y de prueba; `herramientas/prueba-nube/` es la prueba de dos jugadores y dos teléfonos contra Postgres con las mismas reglas que Supabase |

## Sobre el código

Los archivos son el sitio **ya construido** (minificado). Los nombres con huella, como `portal.ec05d967.css`, están enlazados desde las páginas y desde `sw.js`.

Si cambias cualquier archivo que aparezca en la lista `MAN` de `sw.js`, hay que actualizar su huella ahí y el nombre de la caché, o los visitantes seguirán viendo la copia guardada. `herramientas/build.py` hace ese paso; sus rutas apuntan al entorno donde se armó la versión y hay que ajustarlas antes de usarlo.

Las pruebas de `herramientas/` usan Python 3 con Playwright y Chrome (`pip install playwright pillow brotli`).

## App de Android

El APK y el AAB no van en el repositorio (están excluidos en `.gitignore`). Lo adecuado es adjuntarlos en **Releases**. Las llaves de firma nunca deben subirse.

## Cuentas y Centro de mando

Cada persona crea su cuenta en su propio navegador; las contraseñas se guardan como huella cifrada. Con el mundo en línea encendido, la partida se guarda también en la nube (la ven su dueño y quien administra) y se comparten el perfil público, los muros, los regalos y los récords (detalle en SUPABASE.md); la contraseña nunca viaja tal cual. El Centro de mando es solo para la cuenta administradora. Más detalles en `LEEME.txt`.

## Licencia

Mitopía lleva tres licencias, que están completas en `LICENSE`:

| Qué | Licencia |
|---|---|
| El código (JavaScript, CSS, HTML, SQL y Python) | MIT |
| Los dibujos, personajes, música, historias y nombres | Todos los derechos reservados, © 2026 JROV |
| Las tipografías (`fuentes/`), supabase-js (`lib/`) y three.js (dentro de `juegos3d/`) | La de cada autor: SIL Open Font License 1.1 y MIT |

Los Términos de uso para quien juega están en `terminos.html` y el Aviso de privacidad, en `privacidad.html`.
