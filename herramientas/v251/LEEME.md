# v25.1 · Blindaje (revisión de seguridad del 18 de diciembre de 2026)

Qué se revisó y qué herramienta lo comprueba.

| Tema | Corrección | Dónde | Prueba |
|---|---|---|---|
| Enlaces de fuera que hacían cosas en la cuenta (`?accion=…`) | Puerta de acciones: solo cuentan si la visita viene de Mitopía (página del portal o botón tocado aquí) | `mejoras/v251.js` (paso 27 de `tierras.py`) | `mejoras/v251_prueba.py` §2 |
| Avisos falsos en un enlace (`?aviso=…`) | Igual que las acciones | `mejoras/v251.js` | §2 |
| Página incrustada en otro sitio (clic a ciegas) | Guarda en `pref.js`: la página se oculta | `mejoras/v251.py` | §4 |
| Motores de dibujo y juegos atendían a cualquier página | No arrancan incrustados fuera y solo atienden mensajes del portal; política de contenido propia | `mejoras/v251.py`, `juegos3d/src/main.js` | §4, `v251/motor_sonda.py` |
| HTML colado por un parámetro (Vestidor, `r=`) | El parámetro solo acepta ranuras reales | `mejoras/v251.py` | §3, `v251/inyeccion.py` |
| Conexiones a cualquier servidor https | `connect-src` solo Mitopía y `*.supabase.co`; `form-action 'self'`; `referrer same-origin` | `mejoras/v251.py` | §1 |
| Contraseña escrita en la pestaña mientras conecta la nube | Se guarda ya derivada (SHA-256 síncrono) | `mejoras/v251.py` → `en-linea.js` | §3 |
| Presencia: nombre y página anunciados por el navegador | El nombre sale de `perfiles`; la página viaja sin parámetros | `mejoras/v251.py` → `en-linea.js` | pruebas de nube |
| Nombres que se hacen pasar por el equipo | Reservados en el portal y en el servidor; el nombre de la cuenta no cambia | `mejoras/v251.js`, `supabase/v25.1-seguridad.sql` | §3, `prueba-nube/seguridad_sql.py` |
| Muro, Plaza y lema sin filtro en el servidor | Mismo filtro del chat de clubes | `supabase/v25.1-seguridad.sql` | `prueba-nube/seguridad_sql.py` |
| Permisos y funciones de la base | `search_path` fijo, disparadores no llamables, sin lectura sin cuenta, tiempo real solo Plaza | `supabase/v25.1-seguridad.sql` | `prueba-nube/seguridad_sql.py` |
| Servidor de copias antiguo (enviaba copias cifradas a un dominio configurable) | Retirado: las copias en línea van por la nube | `mejoras/v251.py` | §1 |

## Herramientas
- `inyeccion.py`: abre las 132 páginas con los 82 parámetros llenos de HTML (con y sin sesión) y con una partida cuyos textos traen HTML. Falla si algo llega a ser un elemento de la página.
- `motor_sonda.py`: una página de otro origen incrusta los motores y les manda mensajes.
- `site.py` (raíz de herramientas): desde v25.1 las pruebas que abren `?accion=…` directamente dejan el mismo pase que deja un botón del portal (`S.PASE`); `v251_prueba.py` lo apaga para probar la puerta de verdad.

## Lo que no se puede resolver desde el código (GitHub Pages)
- No hay cabeceras propias (`frame-ancestors`, HSTS, `X-Content-Type-Options`): se suple con la guarda de `pref.js` y la política en `<meta>`.
- Todos los sitios de `joraort19-hub.github.io` comparten origen (y por lo tanto el almacenamiento del navegador). Un dominio propio lo separa.
