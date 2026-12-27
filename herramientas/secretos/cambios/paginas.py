"""El Álbum de secretos y las entradas a él.

 1. Crea ``secretos.html`` a partir del Libro de hallazgos, que hace de molde. Su contenido lo pinta el módulo
    ``secretos/album.js``.
 2. Pone las entradas: el menú Ayuda de cada página, «Ir a» del Libro de hallazgos y del Cuarto, el mapa del sitio, el
    buscador y la Ayuda, que explica cómo se encuentran los secretos.

Se puede volver a correr: no duplica nada, y lo que ya estaba queda con el texto de hoy.
"""
import re

from comun import catalogo, parches
from comun.sitio import Sitio
from pasos import paginas

from cambios import CARPETA_EN_EL_SITIO, dato, recurso

PAGINA = 'secretos.html'
MOLDE = 'hallazgos.html'
TITULO = 'Álbum de secretos'
DESCRIPCION = 'La historia y el secreto de cada interior de Mitopía'
PALABRAS_DEL_BUSCADOR = 'album de secretos interiores acertijos historias recuerdos tesoros ilustraciones lugares'

HOJA_DEL_PORTAL = '<link rel="stylesheet" href="pieles.css">'
HOJA = '<link rel="stylesheet" href="%s/secretos.css">' % CARPETA_EN_EL_SITIO

_AYUDA_ABRE, _AYUDA_CIERRA = '<div class="caja" id="secretos-de-los-interiores">', '<!--/secretos-ayuda-->'
_DONDE_VA_EN_LA_AYUDA = '<div class="caja"><h2>¿Por qué la página se recarga en cada clic?</h2>'

EN_EL_MARCO: tuple[parches.Cambio, ...] = (
    ('el menú Ayuda, después del Libro de hallazgos',
     r'Libro de hallazgos<span class=etiq>NUEVO</span></a>',
     r'Libro de hallazgos</a><a href=\"secretos.html\"><i class=\"ic ic-estrella\" aria-hidden=\"true\"></i>Álbum de secretos<span class=etiq>NUEVO</span></a>'),
)
EN_LAS_PAGINAS: dict[str, tuple[parches.Cambio, ...]] = {
    'hallazgos.html': (
        ('«Ir a» del Libro de hallazgos', '<a href="hallazgos.html" aria-current="page">Libro de hallazgos</a>',
         '<a href="hallazgos.html" aria-current="page">Libro de hallazgos</a><a href="secretos.html">Álbum de secretos</a>'),
    ),
    'cuarto.html': (
        ('«Ir a» del Cuarto', '<a href="cuarto.html" aria-current="page">Cuarto</a>',
         '<a href="cuarto.html" aria-current="page">Cuarto</a><a href="secretos.html">Álbum de secretos</a>'),
    ),
}

_CUANTAS_PAGINAS = re.compile(r'(Todas las páginas de Mitopía \()(\d+)(\)\.)')
_ANCLA_EN_EL_SITIO = '<a href="hallazgos.html">Libro de hallazgos</a></li>'
_EN_EL_SITIO = '<li><a href="secretos.html">Álbum de secretos</a></li>'


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def la_pagina(molde: str) -> str:
    """secretos.html, a partir del Libro de hallazgos."""
    pagina = paginas.con_identidad(paginas.con_titulo(molde, TITULO, DESCRIPCION), 'secretos', '')
    pagina = paginas.con_contenido(pagina, recurso('pagina.html'))
    return pagina if HOJA in pagina else parches.reemplaza(pagina, HOJA_DEL_PORTAL, HOJA_DEL_PORTAL + HOJA)


def en_el_mapa_del_sitio(html: str) -> str:
    """La página en el mapa del sitio y una más en la cuenta. Si ya estaba, todo queda igual."""
    if _EN_EL_SITIO in html:
        return html
    html = parches.reemplaza(html, _ANCLA_EN_EL_SITIO, _ANCLA_EN_EL_SITIO + _EN_EL_SITIO)
    return _CUANTAS_PAGINAS.sub(lambda cuenta: '%s%d%s' % (cuenta.group(1), int(cuenta.group(2)) + 1, cuenta.group(3)), html)


def en_la_ayuda(html: str) -> str:
    """La pregunta sobre los secretos, una sola vez y con el texto de hoy."""
    sin_ella = parches.quita_entre(html, _AYUDA_ABRE, _AYUDA_CIERRA)
    return parches.reemplaza(sin_ella, _DONDE_VA_EN_LA_AYUDA, recurso('entrada-ayuda.html').strip('\n') + _DONDE_VA_EN_LA_AYUDA)


def ejecuta(opciones) -> None:
    sitio, version = Sitio(opciones.sitio), dato('version')['version']
    marco, buscador, datos = sitio.unico('marco.*.js'), sitio.unico('catalogo.*.js'), sitio.unico('datos.[0-9a-f]*.js')
    cambios = [(PAGINA, sitio.escribe(PAGINA, la_pagina(sitio.lee(MOLDE))))]
    cambios.append((marco, sitio.cambia(marco, lambda texto: parches.aplica_cambios(texto, EN_EL_MARCO))))
    cambios += [(pagina, sitio.cambia(pagina, lambda texto, los_suyos=los_suyos: parches.aplica_cambios(texto, los_suyos)))
                for pagina, los_suyos in EN_LAS_PAGINAS.items()]
    cambios.append(('sitio.html', sitio.cambia('sitio.html', en_el_mapa_del_sitio)))
    cambios.append(('ayuda.html', sitio.cambia('ayuda.html', en_la_ayuda)))
    cambios.append((buscador, sitio.cambia(buscador, lambda guion: catalogo.con_pagina(guion, PAGINA, TITULO, PALABRAS_DEL_BUSCADOR))))
    cambios.append((datos, sitio.cambia(datos, lambda texto: catalogo.con_la_clave_de_la_copia(texto, version))))
    cambiados = sorted(archivo for archivo, cambio in cambios if cambio)
    print('paginas: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
