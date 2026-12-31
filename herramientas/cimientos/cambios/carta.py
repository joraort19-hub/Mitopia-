"""La Carta de Mitopía: tres promesas públicas, y su resumen en Acerca de.

Qué deja este paso en el sitio:
 1. ``acerca.html?hoja=carta``, con ``recursos/carta.html`` y la fecha de ``datos/carta.json``.
 2. acerca.html: la caja «La Carta de Mitopía», arriba de todo, con las tres promesas en un renglón cada una.

Los estilos van en su propia hoja, ``carta.css``. Que las promesas se cumplan lo cuida el paso ``revisa``. Los Términos y la
página para familias la nombran: esos textos viven en ``../confianza/recursos``.
"""
from comun import fechas, parches
from comun.sitio import Sitio
from pasos import paginas

from cambios import dato, recurso

PAGINA, TITULO = 'acerca.html?hoja=carta', 'La Carta de Mitopía'
ACERCA = 'acerca.html'
HOJA = 'carta.css'

_ABRE_EL_RESUMEN, _CIERRA_EL_RESUMEN = '<!--carta-->', '<!--/carta-->'
_ABRE_LOS_CREDITOS = '<div class="caja" id=creditos>'


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def la_carta(fecha: str) -> str:
    """El contenido de la Carta, con su fecha escrita."""
    con_letra = '%s de %s' % (fechas.dia(fecha), fecha[:4])
    return recurso('carta.html').replace('{{fecha}}', fecha).replace('{{fecha con letra}}', con_letra)


def en_acerca(pagina: str) -> str:
    """Acerca de Mitopía con las tres promesas antes de los créditos."""
    pagina = parches.quita_entre(pagina, _ABRE_EL_RESUMEN, _CIERRA_EL_RESUMEN)
    resumen = _ABRE_EL_RESUMEN + recurso('acerca-carta.html').strip() + _CIERRA_EL_RESUMEN
    return parches.reemplaza(pagina, _ABRE_LOS_CREDITOS, resumen + _ABRE_LOS_CREDITOS)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.escribe(HOJA, recurso(HOJA))
    sitio.cambia(ACERCA, en_acerca)
    paginas.pon(sitio, PAGINA, la_carta(dato('carta')['vigente_desde']))
    print('carta: %s y su resumen en %s' % (PAGINA, ACERCA))
