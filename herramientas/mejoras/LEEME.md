# Mejoras (las 30 propuestas aprobadas por JROV)

Orden para reconstruir: tierras.py (desde bak/portal.pre-tierras.js; pasos 12 a 15 inyectan v236.js a v239.js) → v236.py → v237.py → v238.py → v239.py → cierreNNN.py → renombra.py → build.py.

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
