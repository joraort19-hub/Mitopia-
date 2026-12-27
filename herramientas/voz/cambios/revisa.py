"""El revisor de la voz: dice qué texto se sale de la guía (GUIA.md, ``datos/guia.json``). No cambia nada.

El cierre de cada versión lo corre solo (``herramientas/paquetes/pasos/cierre.py``), con la noticia que está por entrar: si
algo no va, la versión no se cierra y aquí se ve qué es, dónde está y qué se dice en su lugar. Si una frase tiene razón para
salirse, se anota como «permitido» en la guía, con su porqué.

Revisa las páginas y los guiones del sitio; de El Heraldo, las noticias desde que vale cada regla.
"""
import sys

from comun.sitio import Sitio
from pasos.heraldo import con_las_fechas_dichas

from cambios import dato
from cambios.textos import DEL_SITIO
from reglas import guia
from reglas.textos import de_html, del_archivo

APARTE = ('sw.js',)
LA_NOTICIA = 'la noticia nueva'


def configura(argumentos) -> None:
    argumentos.add_argument('--con-noticia', action='store_true', help='revisa también la noticia que llega por la entrada estándar')


def las_fallas(sitio: Sitio, noticia: str = '') -> list[guia.Falla]:
    """Las del sitio y las de una noticia por entrar. La fecha de cada noticia se lee como la deja el cierre (``pasos/heraldo.py``)."""
    reglas = guia.lee(dato('guia'))
    noticia = con_las_fechas_dichas(noticia)
    halladas = list(guia.fallas(LA_NOTICIA, noticia, de_html(noticia), reglas))
    for archivo in sorted({archivo for patron in DEL_SITIO for archivo in sitio.archivos(patron)} - set(APARTE)):
        contenido = con_las_fechas_dichas(sitio.lee(archivo))
        halladas += guia.fallas(archivo, contenido, del_archivo(archivo, contenido), reglas)
    return halladas


def ejecuta(opciones) -> None:
    halladas = las_fallas(Sitio(opciones.sitio), sys.stdin.read() if opciones.con_noticia else '')
    if halladas:
        print('voz: %d textos se salen de la guía (herramientas/voz/GUIA.md)' % len(halladas))
        print('\n'.join('✗ ' + str(falla) for falla in halladas))
        sys.exit(1)
    print('voz: todos los textos siguen la guía.')
