# v24.3 · 210 objetos de JROV, puestos, cuarto de autor y reliquias

> El Cuarto se retiró en la v28.3 y las piezas que lo decoraban son objetos de colección: ver `../sin-cuarto/LEEME.md`. Lo que
> sigue cuenta cómo se hizo la v24.3.

Hojas de origen (carpeta GRÁFICOS MITOPIA/OBJETOS/«OBJETOS RAROS Y UNICOS, VARIOS POR CAPAS MEJOR RESOLUCION»):
ul = «50 OBJETOS ULTRA RAROS Y ÚNICOS», c1/c2 = las dos hojas de 50 de caricatura, f1–f6 = familias
(casa de autor, alta costura, autómatas, reliquias del Gran Árbol, alta cocina, instrumentos).
Los PNG por capas no se usaron: son variantes distintas, no capas del mismo dibujo.

Orden:
1. `celdas.py`  corta cada celda (rejillas medidas a mano) → celdas/
2. `seg2.py`    máscara con rembg isnet-general-use → mask_is/
3. `corta.py`   aplica la máscara (quita restos chicos y el número) → cortes/
4. `arregla.py` limpia huecos color crema (c1-13, c1-25, c1-27, ul-17) y el abanico c2-42
5. Real-ESRGAN realesr-animevideov3 ×2 → up2/
6. `tabla.py`   nombre, lugar y rareza de los 210
7. `objetos243.py` (parte de copias en bak/; idempotente) integra todo y escribe obj243.json:
   - sube precios de 404 objetos raros (Mega raro 45–60k, Ultra raro 120–200k, Legendario 250–350k,
     Ultra legendario 600–900k, Único 1.5–2.5 M MP)
   - pasa los 755 objetos r:<región> a t:<tierra> (Puesto de cada tierra, 12 al día)
   - 144 accesorios o24_* (5 reemplazan dibujos viejos por nombre), 61 muebles m24_*, 10 reliquias (g:arbol),
     3 Únicos solo por explorar
   - REGENERA las tres copias del catálogo: catalogo.*.js (buscador), datos-obj.*.js y obj-<slot>.*.js
     (tiendas). Si solo se cambia catalogo, los objetos no se pueden comprar.
8. `espalda24/inject.py` mete las cajas de dibujo de obj243.json al motor.
9. `rebuild.sh` reconstruye el sitio completo (tierras.py paso 19 = módulo mejoras/v243.js).

Servidor: supabase/v24.3-coleccion.sql (denominador de accesorios 2,332 y Gordis en la Gran Colección),
aplicado como migración mitopia_v24_3_coleccion.

## v24.4 · fuera los diseños viejos y piezas de autor por capas
- `objetos244.py`: deja solo los accesorios con arte de JROV (481), los reparte por tierra (`tema.py`) y tienda
  (común → Boutique, raro → puesto de su tierra, lo más raro → Bazar), rehace la Boutique y limpia las hojas de íconos.
  `quitados.json` = id → [MP que se devuelven, nombre, ranura] de los 1,851 retirados.
- `nuevos-por-capas/`: los 40 objetos de «NUEVOS OBJETOS POR CAPAS 15-12-2026» (familias 7–10).
  `corta.py` recorta la capa del objeto y la de efectos (misma celda 5×2 de 544×765, quita fondo blanco, números y huecos);
  `integra.py` escribe `img/objetos/arte/n24_*.webp`, `img/objetos/fx/n24_*.webp` y `nuevos.json` (lo lee tierras.py paso 20).
  Originales en la carpeta del proyecto `mitopia-v24/nuevos-objetos-capas/`.
- Las piezas se venden siempre en el puesto de su tierra (Aurora, Isla, Héroes, Caldera) y se acomodan en el Cuarto;
  la capa de efecto va detrás del objeto y «respira» (se apaga con movimiento reducido).
- `rebuild.sh` corre todo; prueba: `herramientas/mejoras/v244_prueba.py` (33).

## v24.6 · 70 piezas de autor más por capas y familias 1 y 3 redibujadas
- Origen: repo privado de JROV `joraort19-hub/mitopia-arte-jrov`, carpeta `nuevos-objetos-capas-v2/` (copia en la carpeta del proyecto
  `mitopia-v24/arte-jrov-15dic/`). Hojas 5×2 de 544×765: final (con sombra) + efecto. Las de «kd0b» traen el nombre escrito abajo: se quita.
- `piezas246/corta.py` → /root/w/arte246/out (objeto, efecto y caja.json); `piezas246/montaje.py` hace hojas de revisión.
- `piezas246/integra246.py` (lo llama `nuevos-por-capas/integra.py`) escribe arte y efecto, y añade a nuevos.json las 70 piezas `n246_*`
  y el efecto + proporción de 20 muebles `m24_*` redibujados (familias 1 Casa de autor y 3 Autómatas).
- Reparto por uso (JROV eligió «Las dos (60 objetos)» para las familias 4–6: las de las fichas siguen como estaban, las nuevas entran):
  Isla = tesoros del bosque del Gran Árbol, Villa Dulce = cocina de hadas, Ciudad Coralina = instrumentos, Aldea Aurora = neón,
  Oasis Espejismo = jardines, Isla Draco = obras maestras (5 Únicos de 1,500,000 MP), y una pieza de cada fiesta en su tierra.
- tierras.py paso 22 (v246.js): proporción de los redibujados, «Único» en las tarjetas, puestos agrupados por familia.
- Prueba: `mejoras/v246_prueba.py` (34). `v246/saltos.py` audita saltos con red y CPU lentas y recarga a media página.
