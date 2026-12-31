"""La Carta de Mitopía: tres promesas públicas, su resumen en Acerca de y, cuando va a cambiar, el aviso en la portada.

Qué deja este paso en el sitio:
 1. ``acerca.html?hoja=carta``, con ``recursos/carta.html`` y la fecha de ``datos/carta.json``.
 2. acerca.html: la caja «La Carta de Mitopía», arriba de todo, con las tres promesas en un renglón cada una.
 3. index.html, si ``datos/carta.json`` anuncia un ``cambio``: qué día es, lo que dice la Carta y lo que va a decir. Sin ``cambio``, quita el aviso.

Los estilos van en su propia hoja, ``carta.css``. Que las promesas se cumplan lo cuida el paso ``revisa``. Los Términos y la
página para familias la nombran: esos textos viven en ``../confianza/recursos``.
"""
from comun import fechas, parches
from comun.sitio import Sitio
from pasos import paginas

from cambios import dato, recurso

PAGINA, TITULO = 'acerca.html?hoja=carta', 'La Carta de Mitopía'
ACERCA = 'acerca.html'
PORTADA = 'index.html'
HOJA = 'carta.css'

_ABRE_EL_RESUMEN, _CIERRA_EL_RESUMEN = '<!--carta-->', '<!--/carta-->'
_ABRE_LOS_CREDITOS = '<div class="caja" id=creditos>'
_ABRE_EL_AVISO, _CIERRA_EL_AVISO = '<!--cambio-de-la-carta-->', '<!--/cambio-de-la-carta-->'
_DEBAJO_DE_LO_DE_HOY = '<!--/hoy-en-mitopia-->'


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


def en_la_portada(pagina: str, cambio: dict[str, str] | None) -> str:
    """La portada con el cambio anunciado, debajo de lo de hoy. Sin cambio, la portada sin el aviso."""
    pagina = parches.quita_entre(pagina, _ABRE_EL_AVISO, _CIERRA_EL_AVISO)
    if not cambio:
        return pagina
    aviso = recurso('cambio-de-la-carta.html').strip()
    for marca, dice in (('dia', fechas.dia(cambio['desde'])), ('por que', cambio['por_que']), ('antes', cambio['antes']), ('ahora', cambio['ahora'])):
        aviso = aviso.replace('{{%s}}' % marca, dice)
    return parches.reemplaza(pagina, _DEBAJO_DE_LO_DE_HOY, _DEBAJO_DE_LO_DE_HOY + _ABRE_EL_AVISO + aviso + _CIERRA_EL_AVISO)


def ejecuta(opciones) -> None:
    sitio, de_la_carta = Sitio(opciones.sitio), dato('carta')
    sitio.escribe(HOJA, recurso(HOJA))
    sitio.cambia(ACERCA, en_acerca)
    paginas.pon(sitio, PAGINA, la_carta(de_la_carta['vigente_desde']))
    sitio.cambia(PORTADA, lambda pagina: en_la_portada(pagina, de_la_carta.get('cambio')))
    print('carta: %s, su resumen en %s%s' % (PAGINA, ACERCA, ' y el aviso de su cambio en ' + PORTADA if de_la_carta.get('cambio') else ''))
