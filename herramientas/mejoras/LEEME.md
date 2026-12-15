# Mejoras (las 30 propuestas aprobadas por JROV)

Orden para reconstruir: tierras.py (desde bak/portal.pre-tierras.js; pasos 12 a 17 inyectan v236.js a v241.js) → v236.py → v237.py → v238.py → v239.py → v240.py → v241.py → cierreNNN.py → renombra.py → build.py.

## v23.6 · Progreso
- `v236.js`: misiones del día, sellos de visita, libro de sabores, logros bronce/plata/oro, camino de niveles, primera hora con Don Sabio. Datos en `c.clasico.m236`.
  - Premios: se revisan en `Kn()` (en cada carga, antes de guardar) y se muestran como tarjetitas (`MITOPIA_V236.avisa`).
  - Pruebas: `MITOPIA_V236.m()`, `.guarda()`, `.mp()`.
- `v236.css`, `v236.py` (misiones/logros/sabores.html + enlaces), `cierre236.py`, `v236_prueba.py` (48).

## v23.7 · Tu criatura
- `v237.js`: expediciones (en `pet.exp`, máx. 3 al día, vuelven solas), encargos en cadena de 6 tenderos (`m237.cad`), vínculo y gustos (`pet.vin`, `pet.vinN`; gustos sembrados por especie+nacimiento), cartas al volver tras ≥18 h (`m237.cartas`, una al día), secretos de los mapas (3 brillos por mapa, 30 en total, `m237.hz`). Datos en `c.clasico.m237`.
  - Pruebas: `MITOPIA_V237.m()`, `.pets()`, `.gustos(i)`, `.envejece(horas)`.
- `v237.css`, `v237.py` (expediciones/encargos/hallazgos.html + enlaces), `cierre237.py`, `v237_prueba.py` (46).

## v23.8 · Imagen
- `v238.js`: capa `.vida238` sobre los 10 mapas (nubes, partículas y efecto según la tierra y su clima del día; de noche tinte azul y lucecitas, salvo si la imagen ya es la de noche `-n`), letrero «Hoy en X», zoom al tocar un lugar (`sessionStorage mitopia_zoom` → `.llega238` en la página siguiente), carta de objeto nuevo con rareza (envuelve `va` y `Wn`; legendario = confeti), sonido ambiente por tierra con WebAudio (preferencia `mitopia_pref.ambiente`, apagado por omisión), mochila en cuadrícula con filtros y buscador, `body[data-tierra]` y `--t238` para el color de cada tierra.
  - Pruebas: `MITOPIA_V238.clima(k)`, `.rareza(t,id)`, `.tierra()`, `.amb`.
  - Rarezas de accesorio: índice en `MDAT.rz` (Legendario…Único). En la Boutique no hay legendarios; están en el Bazar de Kiko.
- `v238.css` (lo agrega `v238.py` al CSS del portal entre `/* v23.8 · imagen */` y `/* fin v23.8 */`), `cierre238.py`, `v238_prueba.py` (65).
- Arte que falta (iconos, accesorios, tenderos en capas, parpadeo de especies): fichas en `/mnt/project-files/mitopia-v23/fichas-arte/` (generador `fichas/genera.py`).

## v23.9 · En línea
- SQL: `supabase/v23.9-en-linea.sql`, generado con `v239_sql.py` desde `v239.sql.in` (llena las listas de comida ≤4,500 MP y pinceles ≤40,000 MP de la rueda con `datos.*.js`). Aplicado en Supabase el 14-dic-2026 (migración `mitopia_v23_9_en_linea`). No borra nada; se puede volver a ejecutar.
  - Ruedas: `rueda_girar(p_rueda)` sortea con la misma tabla `Ta` del juego, 3 vueltas al día por rueda (`ruedas_giros`), acredita en la partida en la nube y devuelve `coins/inv/brushes/version`. `ruedas_hoy()`.
  - Torneo por tierra: `records_semana` (lo llena `registrar_record`), `torneo_tierra(semana)` (9 tierras en rueda desde el lunes 14-dic-2026 = Isla), `torneo_semana()`, `tabla_semanal(juego)`, `torneo_reclamar()` (últimas 4 semanas).
  - Cuenta familiar: `familiar` (PIN con bcrypt, 5 fallos = 15 min de espera), `familiar_estado/guardar/pin/quitar`, disparador `zz_familiar` en muro y plaza, `adm_familiar_quitar` para PIN olvidado (botón en el Centro de mando).
  - Trueques con depósito (`trueques`, 48 h, máx. 5 abiertos y 10 al día), retos (`retos`, 48 h, 5 al día), meta de la comunidad (`comunidad_metas/aportes/premios`, 20,000 MP).
  - Internas, sin permiso para jugadores: `mitopia_acredita`, `mitopia_quita`, `mitopia_pon`, `mitopia_aporta`, `mitopia_meta`, `mitopia_torneo_tabla`.
- `v239.js`: `S.rueda` con sesión en línea → `rueda.html?girar=1` → `rueda_girar`; renderers de torneo.html, trueques.html y familia.html; reloj familiar (`localStorage mitopia_reloj:<uid>`, descanso con PIN para +30 min). Espera a `window.MitopiaNube` (en-linea.js carga después de portal.js).
- `v239.css`, `v239.py` (páginas, enlaces del menú, caja de trueque/reto en jugadores.js, botón en mando-nube.js), `cierre239.py`.
- Pruebas: `herramientas/prueba-nube/v239_sql.py` (94, SQL) y `v239_nav.py` (48, navegador con dos jugadores). Preparar la base con `db.sh`.

## v24.0 · Mundo vivo
- SQL: `supabase/v24.0-mundo-vivo.sql` (aplicado en Supabase el 14-dic-2026, migración `mitopia_v24_0_mundo_vivo`). Clubes (`clubes`, `club_miembros`, `club_creados`, `club_premios`; nombre, lema, insignia y color de listas fijas en `club_palabras()`, sin texto libre ni chat; máx. 20 miembros; misión semanal = 15 partidas por miembro, mínimo 20; 10,000 MP a quien aportó; se apaga con la Plaza en la cuenta familiar), `torneo_tierra` con «Oasis Espejismo» y `rueda_girar` con una tabla por rueda (Torre Dona más comida, Carrito más pinceles; decisión de JROV).
- `v240.js` (paso 16 de tierras.py): fama por tierra (`m240.fama`, 5 niveles: Visitante → Leyenda) por visitar (1/día), abrir juegos de la tierra, saludar viajeros y hallar secretos; hora dorada sembrada por día y tierra (fama doble + propina 2,000 MP); 3 viajeros al día en los mapas (regalo + fama); noches especiales (luna llena calculada, lluvias de estrellas, solsticios) con estrella fugaz en mapa/isla; 11 fiestas del año con regalo y fama doble en su tierra; misterio del Gran Árbol (4 capítulos con las pistas de `m237.hz` + visitar las 9 tierras, final en isla.html `?accion=plantar240`); Gran Colección (7 categorías, niveles bronce/plata/oro/diamante, estatua en la Plaza); títulos; clubes (`M.clubes`); instalar con QR (`img/qr-mitopia.svg`, `beforeinstallprompt`); tablas por rueda en el cliente (`Ta` por rueda) y caja de premios en rueda.html.
- `v240.css`, `v240.py` (páginas mundo/misterio/coleccion/clubes/instalar, menú, sitio, sw), `cierre240.py`, `v240_prueba.py` (69). Pruebas de nube: `herramientas/prueba-nube/v240_sql.py` (41) y `v240_nav.py` (16).
- v236.js: los avisos nuevos se suman a la columna que ya está en pantalla (antes se encimaban).

## v24.1 · El mundo vivo en el servidor, estatuas para todos y chat de los clubes
- SQL: `supabase/v24.1-mundo-servidor.sql` (migración `mitopia_v24_1_mundo_servidor`; aplicar después de v23.9 y v24.0). Reemplaza `mitopia_familiar`, `familiar_estado`, `familiar_guardar` y `adm_borrar_mensaje` (agrega `sin_chat` y el lugar `club`).
- Mundo vivo con cuenta: tabla `mundo_jugador`; todo pasa por `mundo_accion(p_accion, p_arg, p_tz)` (visita, juego, viajero, estrella, fiesta, misterio, plantar, coleccion, titulo, hallazgo, estatua). `mundo_migrar(p_datos, p_tz)` pasa una sola vez lo del dispositivo (fama con tope de 200 por tierra, niveles como ya cobrados, capítulos solo con sus pistas, nada se paga de nuevo). La Gran Colección se calcula en el servidor (`mitopia_coleccion_pc`, listas de comidas, pinceles y especies dentro del SQL: si se agregan, hay que actualizarlas). La zona horaria se guarda y solo cambia una vez por semana.
- Hora dorada y viajeros: hash FNV-1a igual en `v240.js` (`fnv`) y en SQL (`mitopia_fnv`); `v241_sql.py` compara 60 días.
- Estatuas: `estatuas_plaza()` (sin cuentas en pausa ni con la Plaza apagada por la familia) y `mundo_perfil(id)`.
- Chat: `club_mensajes` (200 letras, 7 días visibles, se borran a los 30), `club_chat`, `club_chat_enviar` (filtro `mitopia_texto_problema`: groserías también con números, acentos, letras repetidas o separadas; teléfonos de 7+ dígitos, correos, @usuarios, enlaces, redes, direcciones con número, escuela, apellidos, «en persona», contraseñas; 5 por minuto, 300 al día, sin repetir), `club_chat_reportar` (dos personas = se oculta solo; llega a `reportes`), `club_chat_borrar`. Centro de mando: `adm_chat`, `adm_chat_mostrar`, caja «Chat de los clubes» en Moderación (`v241_mando.py` parcha mando-nube.js).
- Cliente: `v241.js` (paso 17 de tierras.py). Con sesión del Mundo en línea las acciones `?accion=` del mundo vivo devuelven «Un momento…» con `m241` en la URL y, al cargar, se llama al servidor y se recarga con el mensaje final. La partida solo se sube antes cuando va a haber premio (`conPremio`). `v241.css`, `v241.py`, `cierre241.py`.
- Pruebas: `herramientas/prueba-nube/v241_sql.py` (130) y `v241_nav.py` (50); `mando.py` ahora revisa la caja del chat (46).

## v24.5 · Mitpets, manjares de leyenda y sin saltos al cargar
- `v245.js` (paso 21 de tierras.py), `v245.py` (páginas y datos), `v245.css`, `v245_mando.js` (se inserta en mando-nube.js), `cierre245.py`. Reconstruir: `herramientas/v245/rebuild.sh`; todo con pruebas: `herramientas/v245/todas.sh`.
- Comidas especiales (decisión de JROV): pz_omelette_oro, pz_gelatina_oro, pz_sopa_luna, pz_pan_oro, ambrosia, nectar. Dejan las 4 necesidades al 100 % durante 5 días hábiles (`pet.lleno245`, lun–vie; comer otra alarga desde el final vigente). Ambrosía y Néctar solo en el Bazar de Kiko (Ultra legendario, 400,000 MP); salen del súper, de las ruedas y de los viajeros (cliente y SQL); el misterio del Gran Árbol da 1 Ambrosía.
- Máximo 5 criaturas (`da=5`); quien ya tenía más las conserva. Logro familia 1/3/5.
- Perfil: panel «Cuidados» con 4 barras y botones justo debajo del retrato. Enciclopedia de Mitpets: filtros, buscador, contador de conocidas y vista completa (flechas, Esc, enlaces `especies.html#id`).
- Ruedas: girar no recarga; la rueda gira en su sitio y el premio sale en ventana centrada (local o `rueda_girar` en servidor).
- Saltos al cargar: `.barra-piel` y `#lateral` ya vienen en el HTML y `html.cargando245` (pref.js, máx 2.5 s) oculta el contenido hasta que el portal termina de pintar. Las acciones de la misma página guardan y devuelven la posición (`mitopia_scroll245`) y el aviso flota. `herramientas/v245/audita.py <ancho>` mide CLS, imágenes deformadas o rotas y desbordes en todas las páginas.
- Centro de mando, Jugadores: Bloquear (1–30 días, motivo) / Desbloquear y Eliminar (hay que escribir el nick exacto). SQL `supabase/v24.5-mando-y-comidas.sql`: `suspensiones.bloqueo`, `adm_bloquear`, `mi_bloqueo` (el jugador bloqueado ve un aviso a pantalla completa), `adm_eliminar_jugador` (+ tabla `eliminados`, sin acceso público). Prueba `herramientas/prueba-nube/v245_sql.py`.
