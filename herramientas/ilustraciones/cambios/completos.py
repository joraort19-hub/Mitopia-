"""Los objetos de la espalda que se veían cortados por abajo, ya completos.

En la v24.2 cada celda de las hojas de JROV se recortó al 68 % de su alto para no llevarse el letrero, y a los objetos más
altos les faltó la parte de abajo. ``completa/completa.py`` los reconstruye en una carpeta; este paso pone esos dibujos en
``img/objetos/arte/`` y su icono en la hoja que ya tenía. No cambia nombres, precios ni tiendas.
"""
import os

from PIL import Image

from comun import imagenes
from comun.sitio import Sitio
from pasos.accesorios import LADO_DEL_DIBUJO, catalogo, icono, pon_el_icono
from pasos.muebles import CALIDAD_DEL_DIBUJO

from cambios import dato, sin_opciones

configura = sin_opciones


def ejecuta(opciones) -> None:
    if not opciones.arte:
        raise SystemExit('completos: hace falta --arte (la carpeta que dejó completa/completa.py)')
    sitio, hojas, con_cambios = Sitio(opciones.sitio), {}, set()
    donde_esta = catalogo(sitio)
    objetos = [id_ for grupo in dato('completos')['grupos'] for id_ in grupo['objetos']]
    for id_ in objetos:
        dibujo, lugar = imagenes.abre(os.path.join(opciones.arte, id_ + '.webp'), 'RGBA'), donde_esta[id_]
        imagenes.guarda_webp(imagenes.que_quepa(dibujo, LADO_DEL_DIBUJO), sitio.ruta('img/objetos/arte/%s.webp' % id_), CALIDAD_DEL_DIBUJO)
        hoja = 'img/objetos/accesorios-%s-%d.webp' % (lugar['ranura'], lugar['hoja'])
        if hoja not in hojas:
            hojas[hoja] = Image.open(sitio.ruta(hoja)).convert('RGBA')
        if pon_el_icono(hojas[hoja], lugar['columna'], lugar['fila'], icono(dibujo)):
            con_cambios.add(hoja)
    for hoja in con_cambios:
        imagenes.guarda_webp(hojas[hoja], sitio.ruta(hoja), CALIDAD_DEL_DIBUJO)
    print('completos: %d dibujos, %d hojas de iconos' % (len(objetos), len(con_cambios)))
