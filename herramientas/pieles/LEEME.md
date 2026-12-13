# v23.0 · Temas del portal (maquetas de JROV)

- Originales: `/mnt/project-files/PORTAL PRINCIPAL.jpeg` (principal) y `TEMAS PORTAL 1-3`, `TEMAS PORTAL NAVIDAD 1, 2, 4` (2720×1530).
- `banners.py`: recorta el estandarte de cada maqueta (orillas transparentes por relleno desde las esquinas) → `out/`. Luego Real-ESRGAN `realesr-animevideov3 -s 2` → `x2/`.
- `tamanos.py`: img/pieles/<id>-1320/2640.webp (compu) y <id>-m800/m1200.webp (celular, ventana centrada en el logo). `recorte.py`: vistas previas (vista-<id>.webp).
- `pieles.css`: todo cuelga de `html[data-piel=<id>]`; variables --p-* por tema. `clasico` deja el diseño anterior.
- `pref.js` pone data-piel antes de pintar (mitopia_pref.piel, .pielFondo; `auto` = Navidad nevada del 1 dic al 6 ene).
- `pieles.js` (inyectado en portal.js antes de `window.MITOPIA_CLASICA=`): barra superior, menú lateral, criatura activa, selector (`window.MITOPIA_PIEL`) y bloque `#pieles-dyn` de ajustes.html.
