"""Dibujos que se veían borrados: los de ``recursos/dibujos/<id del objeto>.png`` toman el lugar de los del sitio.

El revisor encontró unas alas casi invisibles: al quitarles el fondo, versiones atrás, se fue también el dibujo. Los
originales no están en el repositorio, así que se rehicieron con el propio arte de JROV:
 - «Alas de libélula pixeladas»: sus «Alas de libélula holográficas», pasadas a cuadritos como las otras pixeladas.
 - «Alas de la Aurora Boreal»: su ala izquierda, que estaba entera, limpia y repetida en espejo.

**Para poner el dibujo original**: guardarlo ahí con el mismo nombre (PNG con fondo transparente) y volver a correr el
paso. Escribe el dibujo en grande (img/objetos/arte) y su cuadro en la hoja; las hojas solo se guardan si algo cambió.
"""
import os

from PIL import Image

from comun import imagenes
from comun.sitio import Sitio
from pasos import accesorios

from cambios import CARPETA

DE_AQUI = os.path.join(CARPETA, 'recursos', 'dibujos')
CALIDAD_DE_LA_HOJA = 92                               # más que en otras versiones: los demás dibujos de la hoja se vuelven a comprimir


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    donde_esta, hojas, cambiadas = accesorios.catalogo(sitio), {}, set()
    objetos = sorted(archivo.removesuffix('.png') for archivo in os.listdir(DE_AQUI) if archivo.endswith('.png'))
    for objeto in objetos:
        dibujo = imagenes.sin_orilla_transparente(imagenes.abre(os.path.join(DE_AQUI, objeto + '.png'), 'RGBA'))
        imagenes.guarda_webp(imagenes.que_quepa(dibujo, accesorios.LADO_DEL_DIBUJO), sitio.ruta('img/objetos/arte/%s.webp' % objeto), accesorios.CALIDAD)
        lugar = donde_esta[objeto]
        hoja = 'img/objetos/accesorios-%s-%d.webp' % (lugar['ranura'], lugar['hoja'])
        if hoja not in hojas:
            hojas[hoja] = Image.open(sitio.ruta(hoja)).convert('RGBA')
        if accesorios.pon_el_icono(hojas[hoja], lugar['columna'], lugar['fila'], accesorios.icono(dibujo)):
            cambiadas.add(hoja)
    for hoja in sorted(cambiadas):
        hojas[hoja].save(sitio.ruta(hoja), 'WEBP', quality=CALIDAD_DE_LA_HOJA, method=5)
    print('dibujos: %d, con %d hojas cambiadas' % (len(objetos), len(cambiadas)))
