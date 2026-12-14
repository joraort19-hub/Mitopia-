# Mejoras (las 30 propuestas aprobadas por JROV)

## v23.6 · Progreso
- `v236.js`: módulo legible. `tierras.py` (paso 12) lo inyecta dentro del IIFE de portal.js, justo antes del arranque.
  - Datos en `c.clasico.m236`: `dias` (sellos de visita, nunca se reinician), `mis` (3 misiones del día: `{d,b(base),l:[[id,meta,premio,hecha]],cofre,com}`), `ev` (eventos del día: cocinar, comprar), `sab` (libro de sabores), `log` (medallas `<id><0|1|2>`), `nc` (último cofre de nivel), `guia` (Don Sabio: p, fin, oculta, vet), `ruedasTot`.
  - Premios: se revisan en `Kn()` (en cada carga, antes de guardar) y se muestran como tarjetitas abajo a la derecha (encima de la barra inferior en el celular).
  - Para pruebas: `MITOPIA_V236.m()` (datos), `.guarda()` (guarda la partida), `.mp()` (Mitopuntos).
- `v236.css`: va al final de portal.*.css entre `/* v23.6 · progreso */` y `/* fin v23.6 */`.
- `v236.py`: crea misiones.html, logros.html y sabores.html (de diarias/avatares/cocina), enlaces en diarias, marco (menú) y sitio.html, y las agrega al manifiesto de sw.js.
- `cierre236.py FECHA HORA`: noticia n23-6 y versión en build.py.
- `v236_prueba.py`: 48 comprobaciones.
Orden: tierras.py (desde bak/portal.pre-tierras.js) → v236.py → cierre236.py → renombra.py → build.py.
