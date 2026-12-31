"""Un solo lema: el de datos/identidad.json, escrito igual en todas partes.

Había tres: «Mundo virtual de criaturas míticas kawaii» en la pestaña y en lo que se ve al compartir, «criaturas míticas kawaii» junto al
logo de cada página, y otro pintado en los estandartes (ese lo cambia el paso «estandartes»). El lema dice qué se hace aquí.

Cambia las páginas, la portada del portal (portal.js se compila después) y el README. La guía de la voz (herramientas/voz) ya lo tiene.
Al terminar revisa que no quede ninguno de los lemas viejos en lo que se publica.
"""
import re

from comun import parches
from comun.sitio import Sitio

from cambios import dato

_VIEJOS = re.compile(r'criaturas míticas kawaii|[Mm]undo de criaturas digitales')
_PUBLICADO = ('*.html', '*.js', '*.css', '*.webmanifest', '*.md', '*.txt', 'herramientas/portal/src/**/*.js')
_PORTAL = 'herramientas/portal/src/portada/portada.js'


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def con_otro_lema(sitio: Sitio) -> list[str]:
    """Lo que se publica y todavía dice uno de los lemas viejos."""
    return [archivo for patron in _PUBLICADO for archivo in sitio.archivos(patron) if archivo != 'portal.js' and _VIEJOS.search(sitio.lee(archivo))]


def ejecuta(opciones) -> None:
    sitio, lema = Sitio(opciones.sitio), dato('identidad')['lema']
    que_ofrece = '%s: nueve tierras, juegos e historias, gratis y sin anuncios.' % lema
    junto_al_logo = ('<small>criaturas míticas kawaii</small></a>', '<small>%s</small></a>' % lema)
    cambiados = sum(sitio.cambia(pagina, lambda html: html.replace(*junto_al_logo)) for pagina in sitio.archivos('*.html'))
    a_mano = {
        'index.html': (
            ('el nombre en la pestaña y al compartirla', 'Mitopía · Mundo virtual de criaturas míticas kawaii', 'Mitopía · ' + lema, 2),
            ('lo que dice al compartirla', 'content="Mitopía: mundo virtual de criaturas míticas kawaii"', 'content="%s"' % que_ofrece, 2),
        ),
        _PORTAL: (('la bienvenida a quien llega sin cuenta', '</b> Un mundo virtual de criaturas míticas kawaii. <a', '</b> %s. <a' % lema, 1),),
        'README.md': (
            ('de qué trata', 'Mundo virtual de criaturas míticas kawaii, los Mitpets, al estilo de los portales clásicos de mascotas: páginas completas,',
             '%s. Mitopía es un mundo virtual de nueve tierras con páginas completas,' % lema, 1),),
        'LEEME.txt': (
            ('de qué trata', 'Un mundo virtual de páginas completas al estilo de los portales de mascotas de los 2000:\n  estandarte ilustrado,',
             '%s.\n  Un mundo virtual de nueve tierras, hecho de páginas completas: estandarte ilustrado,' % lema, 1),),
    }
    for archivo, cambios in a_mano.items():
        for que_es, viejo, nuevo, veces in cambios:
            try:
                cambiados += sitio.cambia(archivo, lambda texto: parches.reemplaza(texto, viejo, nuevo, veces))
            except parches.ParcheNoAplica as error:
                raise parches.ParcheNoAplica('%s, %s: %s' % (archivo, que_es, error)) from None
    quedan = con_otro_lema(sitio)
    if quedan:
        raise parches.ParcheNoAplica('un lema viejo sigue en: ' + ', '.join(quedan))
    print('lema: %d cambios%s' % (cambiados, '' if cambiados else ' (todo estaba al día)'))
