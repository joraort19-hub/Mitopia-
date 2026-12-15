# v24.3 · 210 objetos de JROV, puestos, cuarto de autor y reliquias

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
