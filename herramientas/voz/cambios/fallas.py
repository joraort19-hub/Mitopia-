"""Las fallas que salieron al leer todas las páginas.

 1. La portada anunciaba el Calendario de adviento «hasta el 24 dic» también después: el resto del año su lugar es del
    Calendario de Mitopía. pref.js dice si es temporada antes de que la página se dibuje, así que nada cambia a la vista.
 2. La Enciclopedia decía 43 Mitpets y son 37: la cuenta y los filtros salen ahora de las fichas que hay.
 3. La portada se llamaba «Mitopía · Mitopía» en la pestaña, y el saludo de una tienda nueva suponía que llega una mujer.
 4. Una misma rareza tenía dos nombres y dos colores: al comprar un objeto Súper raro la tarjeta decía «Muy raro», y lo Muy raro
    salía con el color de lo Raro. Cada objeto dice ahora la suya. («Común», que en los objetos es «Normal», va en la tabla.)
 5. Los títulos del Libro de hallazgos eran azul sobre azul (``voz.portal.css``).
 6. En la raíz del sitio sobraba un paquete de Python (``qrcode-….whl``) que se publicaba con las páginas.
"""
import os
import re
import shutil
from collections import Counter

from comun import parches
from comun.sitio import Sitio

from cambios import CARPETA, recurso

BALDOSA, CARPETA_DE_LA_BALDOSA = 'baldosa-fiestas.webp', 'img/web'          # la hace dibujos.py
SOBRA = 'qrcode-*.whl'

NOMBRE_DE_LA_PORTADA = 'Mitopía · Mundo virtual de criaturas míticas kawaii'
_ADVIENTO = ('href="adviento.html" style="background-image:url(img/web/baldosa-adviento.webp)">'
             '<span>Calendario de adviento<small>hasta el 24 dic</small></span></a>')
EN_LA_PORTADA: tuple[parches.Cambio, ...] = (
    ('el nombre en la pestaña', '<title>Mitopía · Mitopía</title>', '<title>%s</title>' % NOMBRE_DE_LA_PORTADA),
    ('el nombre al compartirla', '<meta property="og:title" content="Mitopía · Mitopía">', '<meta property="og:title" content="%s">' % NOMBRE_DE_LA_PORTADA),
    ('un calendario u otro, según la temporada', '<a class="baldosa" ' + _ADVIENTO,
     '<a class="baldosa en-adviento" ' + _ADVIENTO +
     '<a class="baldosa sin-adviento" href="calendario.html" style="background-image:url(img/web/baldosa-fiestas.webp)">'
     '<span>Calendario de Mitopía<small>las fiestas que vienen</small></span></a>'),
)

_FICHA = re.compile(r'<a class="mp245"[^>]*\bdata-tipo="(\w+)"')
_CUANTOS_DICE = re.compile(r'\bL[ao]s <b>\d+ Mitpets</b> de Mitopía')
_FILTRO = re.compile(r'(<button type="button" class="chico" data-f="(\w+)"[^>]*>[^<(]*\()\d+(?=\)</button>)')


def con_la_cuenta_de_fichas(enciclopedia: str) -> str:
    """La Enciclopedia con cuántos Mitpets hay de verdad, en total y de cada tipo."""
    por_tipo = Counter(_FICHA.findall(enciclopedia))
    enciclopedia, veces = _CUANTOS_DICE.subn('Los <b>%d Mitpets</b> de Mitopía' % sum(por_tipo.values()), enciclopedia)
    if veces != 1:
        raise parches.ParcheNoAplica('la Enciclopedia dice cuántos Mitpets hay %d veces y se esperaba 1' % veces)
    return _FILTRO.sub(lambda filtro: filtro[1] + str(por_tipo[filtro[2]]), enciclopedia)


def configura(argumentos) -> None:
    """No necesita opciones."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    shutil.copyfile(os.path.join(CARPETA, 'recursos', 'dibujos', BALDOSA), os.path.join(sitio.carpeta(CARPETA_DE_LA_BALDOSA), BALDOSA))
    sitio.cambia('index.html', lambda portada: parches.aplica_cambios(portada, EN_LA_PORTADA))
    sitio.cambia('especies.html', con_la_cuenta_de_fichas)
    sitio.cambia('pref.js', lambda pref: parches.pon_bloque_antes(pref, '/* lugares */', 'temporada', recurso('temporada.pref.js')))
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, 'una sola voz', recurso('voz.portal.css')))
    for archivo in sitio.archivos(SOBRA):
        os.remove(sitio.ruta(archivo))
    print('fallas: el adviento, la Enciclopedia, el nombre de la portada, las rarezas y lo que sobraba')
