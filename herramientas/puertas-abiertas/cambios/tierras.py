"""El mapa de cada tierra, a la vista al abrir su página: los botones grandes (la Aventura, el puesto y, en Coralina, las botellas al
mar) bajan de encima del mapa a justo debajo. Arriba quedan sus accesos en la tira «Ir a», como en el celular.

Va después de ``aventura`` de herramientas/v266 y de los pasos que ponen esos botones: los busca por su párrafo.
"""
import re

from comun.parches import ParcheNoAplica, pon_bloque
from comun.sitio import Sitio

from cambios import recurso

BLOQUE = 'el mapa primero'
_LAS_TIERRAS = ('isla.html', 'ciudad-*.html')
_ENTRE_LA_TIRA_Y_EL_MAPA = re.compile(r'(?<=</nav>)(?P<botones>\s*<p class="av-entrada">.*?)(?=<div class="mapa )', re.S)
_FIN_DEL_MAPA = '</map></div></div>'


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _el_mapa_primero(pagina: str) -> str:
    """La página con sus botones debajo del mapa. Si ya están ahí, o no es de una tierra, se queda igual."""
    hallado = _ENTRE_LA_TIRA_Y_EL_MAPA.search(pagina)
    if not hallado:
        return pagina
    if pagina.count(_FIN_DEL_MAPA) != 1:
        raise ParcheNoAplica('se esperaba un mapa en la página')
    pagina = pagina.replace(hallado['botones'], '', 1)
    return pagina.replace(_FIN_DEL_MAPA, '%s<div class="de-la-tierra">%s</div>' % (_FIN_DEL_MAPA, hallado['botones'].strip()), 1)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    hoja = sitio.unico('portal.*.css')
    tierras = sum(sitio.cambia(pagina, _el_mapa_primero) for patron in _LAS_TIERRAS for pagina in sitio.archivos(patron))
    sitio.cambia(hoja, lambda estilos: pon_bloque(estilos, BLOQUE, recurso('tierras.css')))
    print('tierras: %d páginas con su mapa primero, y %s' % (tierras, hoja))
