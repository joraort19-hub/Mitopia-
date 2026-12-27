# v23.1 · Tema del portal para todos (lo fija JROV)

- SQL: `supabase/v23.1-tema.sql` (tabla `tema_global`, `tema_vigente()` para todos, `adm_tema(piel, modo, horas)` y `adm_temas()` solo admins). Aplicado en Supabase como migración `mitopia_v23_1_tema_global`.
- Modos: `forzar` (todos lo ven aunque hayan elegido otro; al vencer vuelve el suyo) y `omision` (solo quien no ha elegido).
- Cliente: `en-linea.js` `temaMundo()` pide `tema_vigente` sin sesión (desde la v27.1 llega con `mundo_vigente`) cada 3 min y lo guarda en localStorage `mitopia_tema_global` = {t, g:{piel,modo,hasta}}; `pref.js` lo aplica antes de pintar; el módulo de temas de `portal.js` (glo/forz/efe/nota, `MITOPIA_PIEL.refresca`) muestra el aviso en el selector y en Ajustes.
- Centro de mando: pestaña «Avisos y premios» → caja «Tema del portal para todos»; Resumen muestra el tema vigente.
- La lista de temas y cuál es el principal: `../pieles/LEEME.md`.
- Pruebas: `tema_sql.py` (Postgres local tras db.sh + este SQL) y, en navegador, `../pieles/pruebas/temas_nube.py`. `parche.py` es el parche aplicado al sitio construido (ya aplicado; no volver a correr).
