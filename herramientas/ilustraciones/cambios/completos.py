"""Los dibujos que se veían cortados por abajo, ya completos: objetos de la espalda y cinco Mitpets faraónicos.

En la v24.2 cada celda de las hojas de JROV se recortó al 68 % de su alto para no llevarse el letrero, y a los objetos más
altos les faltó la parte de abajo. ``completa/completa.py`` los reconstruye en una carpeta; este paso pone esos dibujos en
``img/`` y, si son objetos, su icono en la hoja que ya tenía. No cambia nombres, precios ni tiendas.
"""
import os

from PIL import Image

from comun import imagenes
from comun.sitio import Sitio
from pasos.accesorios import CALIDAD, LADO_DEL_DIBUJO, catalogo, icono, pon_el_icono

from cambios import dato, sin_opciones

ALTO_DE_UN_MITPET = 900                # el de todos los de img/especies/pintados

configura = sin_opciones


def pon_un_mitpet(sitio: Sitio, carpeta: str, nombre: str) -> None:
    dibujo = imagenes.que_quepa(imagenes.abre(os.path.join(carpeta, nombre + '.webp'), 'RGBA'), ALTO_DE_UN_MITPET)
    imagenes.guarda_webp(dibujo, sitio.ruta('img/especies/pintados/%s.webp' % nombre), CALIDAD)


def pon_los_objetos(sitio: Sitio, carpeta: str, objetos: list[str]) -> int:
    """El dibujo de cada objeto y su icono. Devuelve cuántas hojas de iconos cambiaron."""
    donde_esta, hojas, con_cambios = catalogo(sitio), {}, set()
    for id_ in objetos:
        dibujo, lugar = imagenes.abre(os.path.join(carpeta, id_ + '.webp'), 'RGBA'), donde_esta[id_]
        imagenes.guarda_webp(imagenes.que_quepa(dibujo, LADO_DEL_DIBUJO), sitio.ruta('img/objetos/arte/%s.webp' % id_), CALIDAD)
        hoja = 'img/objetos/accesorios-%s-%d.webp' % (lugar['ranura'], lugar['hoja'])
        if hoja not in hojas:
            hojas[hoja] = Image.open(sitio.ruta(hoja)).convert('RGBA')
        if pon_el_icono(hojas[hoja], lugar['columna'], lugar['fila'], icono(dibujo)):
            con_cambios.add(hoja)
    for hoja in con_cambios:
        imagenes.guarda_webp(hojas[hoja], sitio.ruta(hoja), CALIDAD)
    return len(con_cambios)


def ejecuta(opciones) -> None:
    if not opciones.arte:
        raise SystemExit('completos: hace falta --arte (la carpeta que dejó completa/completa.py)')
    sitio, grupos = Sitio(opciones.sitio), dato('completos')['grupos']
    mitpets = [id_ for grupo in grupos if 'carpeta' in grupo for id_ in grupo['objetos']]
    objetos = [id_ for grupo in grupos if 'carpeta' not in grupo for id_ in grupo['objetos']]
    for nombre in mitpets:
        pon_un_mitpet(sitio, os.path.join(opciones.arte, 'especies/pintados'), nombre)
    hojas = pon_los_objetos(sitio, os.path.join(opciones.arte, 'objetos/arte'), objetos)
    print('completos: %d objetos, %d hojas de iconos, %d Mitpets' % (len(objetos), hojas, len(mitpets)))
