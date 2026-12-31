"""Los frascos de JROV: ``img/pociones/<poción>.webp`` y, donde hizo dos dibujos, también ``<poción>-gala.webp``.

``datos/dibujos.json`` dice qué original le toca a cada poción (un número N es «posiones (N).png» en su carpeta; los demás van con
su nombre). Los seis que no están ahí los pinta ``herramientas/ilustrador`` (``pinta.py pocion-<poción>``).

Del frasco de la Mesa de ofrenda sale también la medalla del logro «Mano de botica».
"""
import os

from comun import imagenes
from comun.sitio import Sitio

from cambios import dato

LADO = 480
CALIDAD = 84
DEL_LOGRO, MEDALLA = 'ofrenda', 'img/ui/log-pociones.webp'
ALTO_DE_LA_MEDALLA, CALIDAD_DE_LA_MEDALLA = 176, 88


def configura(argumentos) -> None:
    argumentos.add_argument('--arte', required=True, help='carpeta «mitopía pociones» de JROV')
    argumentos.add_argument('--solo', nargs='*', help='frascos por hacer, con el nombre de su archivo: «carta», «carta-gala»… (por omisión, todos)')


class Originales:
    """Los PNG de JROV, por número o por nombre."""

    def __init__(self, carpeta: str):
        self.carpeta = carpeta

    def abre(self, cual: int | str):
        archivo = 'posiones (%d).png' % cual if isinstance(cual, int) else cual
        return imagenes.abre(os.path.join(self.carpeta, archivo), 'RGBA')


def _frascos() -> dict:
    """De qué original sale cada frasco: ``{nombre del archivo: original}``."""
    suyos = dato('dibujos')
    return {pocion: cuales['dibujo'] for pocion, cuales in suyos.items()} | {pocion + '-gala': cuales['gala'] for pocion, cuales in suyos.items() if 'gala' in cuales}


def haz_la_medalla(sitio: Sitio) -> None:
    frasco = imagenes.que_quepa(imagenes.abre(sitio.ruta('img/pociones/%s.webp' % DEL_LOGRO), 'RGBA'), ALTO_DE_LA_MEDALLA)
    imagenes.guarda_webp(frasco, sitio.ruta(MEDALLA), CALIDAD_DE_LA_MEDALLA)


def ejecuta(opciones) -> None:
    sitio, originales = Sitio(opciones.sitio), Originales(opciones.arte)
    toca = {nombre: original for nombre, original in _frascos().items() if not opciones.solo or nombre in opciones.solo}
    for nombre, original in toca.items():
        dibujo = imagenes.que_quepa(imagenes.sin_orilla_transparente(originales.abre(original)), LADO)
        imagenes.guarda_webp(dibujo, sitio.ruta('img/pociones/%s.webp' % nombre), CALIDAD)
    if DEL_LOGRO in toca:
        haz_la_medalla(sitio)
    print('dibujos: %d frascos, %d de gala' % (len(toca), sum(nombre.endswith('-gala') for nombre in toca)))
