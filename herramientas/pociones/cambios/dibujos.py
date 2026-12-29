"""Los frascos de JROV: ``img/pociones/<poción>.webp`` y, donde hizo dos dibujos, también ``<poción>-gala.webp``.

``datos/dibujos.json`` dice qué original le toca a cada poción (un número N es «posiones (N).png» en su carpeta; los demás van con
su nombre). Los seis que no están ahí los pinta ``herramientas/ilustrador`` (``pinta.py pocion-<poción>``).
"""
import os

from comun import imagenes
from comun.sitio import Sitio

from cambios import dato

LADO = 480
CALIDAD = 84


def configura(argumentos) -> None:
    argumentos.add_argument('--arte', required=True, help='carpeta «mitopía pociones» de JROV')
    argumentos.add_argument('--solo', nargs='*', help='pociones por hacer (por omisión, todas)')


class Originales:
    """Los PNG de JROV, por número o por nombre."""

    def __init__(self, carpeta: str):
        self.carpeta = carpeta

    def abre(self, cual: int | str):
        archivo = 'posiones (%d).png' % cual if isinstance(cual, int) else cual
        return imagenes.abre(os.path.join(self.carpeta, archivo), 'RGBA')


def ejecuta(opciones) -> None:
    sitio, originales = Sitio(opciones.sitio), Originales(opciones.arte)

    def guarda(nombre: str, dibujo) -> None:
        dibujo = imagenes.que_quepa(imagenes.sin_orilla_transparente(dibujo), LADO)
        imagenes.guarda_webp(dibujo, sitio.ruta('img/pociones/%s.webp' % nombre), CALIDAD)

    suyos = {pocion: cuales for pocion, cuales in dato('dibujos').items() if not opciones.solo or pocion in opciones.solo}
    for pocion, cuales in suyos.items():
        guarda(pocion, originales.abre(cuales['dibujo']))
        if 'gala' in cuales:
            guarda(pocion + '-gala', originales.abre(cuales['gala']))
    print('dibujos: %d frascos de JROV y %d de gala' % (len(suyos), sum('gala' in cuales for cuales in suyos.values())))
