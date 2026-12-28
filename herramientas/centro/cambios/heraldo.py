"""El Heraldo, del lado de quien juega: las noticias que JROV escribe en el Centro de mando, la encuesta y el buzón.

Qué deja este paso en el sitio:
 1. ``heraldo.js`` (nuevo), en la portada y en noticias.html: pone cada noticia en su lugar entre las del sitio.
 2. noticias.html: el buzón de recados y el lugar de la encuesta, antes de la primera noticia. El cajón del buzón viene
    escrito en la página para que nada se mueva cuando contesta el servidor.
 3. datos.*.js: quién puede firmar una noticia, con su retrato (``datos/cronistas.json``). El mismo catálogo llena la
    lista del Centro de mando.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import dato, recurso

BLOQUE = 'heraldo'
PRIMERA_NOTICIA = '<article class="noticia '
GUION_DEL_PORTAL = '<script src="portal.js"></script>\n'
GUION_DEL_HERALDO = '<script src="heraldo.js"></script>\n'


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def con_su_guion(pagina: str) -> str:
    if GUION_DEL_HERALDO in pagina:
        return pagina
    return parches.reemplaza(pagina, GUION_DEL_PORTAL, GUION_DEL_PORTAL + GUION_DEL_HERALDO)


def con_el_buzon(pagina: str) -> str:
    buzon = recurso('buzon.html')
    if buzon in pagina:
        return pagina
    antes, noticia, despues = pagina.partition(PRIMERA_NOTICIA)
    return antes + buzon + noticia + despues


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.escribe('heraldo.js', recurso('heraldo.js'))
    sitio.cambia('index.html', con_su_guion)
    sitio.cambia('noticias.html', lambda pagina: con_el_buzon(con_su_guion(pagina)))
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, BLOQUE, recurso('heraldo.portal.css')))
    sitio.cambia(sitio.unico('datos.[0-9a-f]*.js'), lambda datos: parches.pon_bloque(datos, 'cronistas', 'MDAT.cronistas=%s;' % parches.json_compacto(dato('cronistas'))))
    print('heraldo: las noticias de JROV, la encuesta y el buzón')
