"""Los frascos: ``img/pociones/<poción>.webp`` y, donde JROV hizo dos dibujos, también ``<poción>-gala.webp``.

``datos/dibujos.json`` dice qué original le toca a cada poción (un número N es «posiones (N).png» en la carpeta de JROV; los
demás van con su nombre) y de dónde sale cada frasco provisional. Al llegar un dibujo que faltaba, su poción pasa de «provisionales» a «de_jrov» y se corre este paso.
"""
import os

from comun import imagenes
from comun.sitio import Sitio
from dibujos import provisional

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


def frasco_provisional(receta: dict, plan: dict, originales: Originales):
    frasco = originales.abre(receta['base'])
    if receta.get('sin_adornos'):
        frasco = provisional.sin_adornos(frasco)
    if 'tinte' in receta:
        frasco = provisional.tinta(frasco, receta['tinte'], plan['zonas'])
    if 'cuelga' in receta:
        de_donde = plan['colgantes'][receta['cuelga']]
        colgante = provisional.colgante(originales.abre(de_donde['de']), de_donde['centro'], de_donde['radio'])
        frasco = provisional.con_colgante(frasco, colgante, receta['en'], receta.get('escala', 1))
    return frasco


def ejecuta(opciones) -> None:
    sitio, plan, originales = Sitio(opciones.sitio), dato('dibujos'), Originales(opciones.arte)

    def guarda(nombre: str, dibujo) -> None:
        dibujo = imagenes.que_quepa(imagenes.sin_orilla_transparente(dibujo), LADO)
        imagenes.guarda_webp(dibujo, sitio.ruta('img/pociones/%s.webp' % nombre), CALIDAD)

    def pedidas(grupo: str) -> dict:
        return {pocion: receta for pocion, receta in plan[grupo].items() if not opciones.solo or pocion in opciones.solo}

    suyas, provisionales = pedidas('de_jrov'), pedidas('provisionales')
    for pocion, cuales in suyas.items():
        guarda(pocion, originales.abre(cuales['dibujo']))
        if 'gala' in cuales:
            guarda(pocion + '-gala', originales.abre(cuales['gala']))
    for pocion, receta in provisionales.items():
        guarda(pocion, frasco_provisional(receta, plan, originales))
    print('dibujos: %d frascos de JROV, %d de gala y %d provisionales' % (
        len(suyas), sum('gala' in cuales for cuales in suyas.values()), len(provisionales)))
