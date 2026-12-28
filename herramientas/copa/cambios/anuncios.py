"""Los caminos que llegan a la Copa: el menú de todas las páginas, la Ayuda y el buscador.

 1. Menú: la Copa abre «Eventos» con su propia columna, y la sala del Duelo entra al «Salón» de «Juegos».
 2. Ayuda: qué es la Copa, una sola vez y con el texto de hoy.
 3. Buscador: las cinco páginas, con lo que alguien escribiría para encontrarlas (``busca`` en ``datos/paginas.json``). Los Diez
    responden también al nombre de cada quien.

Lo que se anuncia en la portada, los mapas, las tiendas y el listón de arriba lo pinta el portal
(``herramientas/portal/src/copa/en-el-mundo.js``), porque cambia con la hora.
"""
from comun import catalogo, parches
from comun.sitio import Sitio
from comun.texto import sin_acentos

from cambios import dato, recurso, sin_opciones

configura = sin_opciones

_AYUDA_ABRE, _AYUDA_CIERRA = '<div class="caja" id="la-copa">', '<!--/la-copa-ayuda-->'
_DONDE_VA_EN_LA_AYUDA = '<div class="caja"><h2>¿Por qué la página se recarga en cada clic?</h2>'
_NUEVO = '<span class=etiq>NUEVO</span>'


def _enlace(archivo: str, icono: str, nombre: str, nuevo: str = '') -> str:
    return r'<a href=\"%s\"><i class=\"ic ic-%s\" aria-hidden=\"true\"></i>%s%s</a>' % (archivo, icono, nombre, nuevo)


_LA_COPA = r'<section><h4><i class=\"ic ic-trofeo g\" aria-hidden=\"true\"></i>Copa del Gran Árbol</h4>' + ''.join((
    _enlace('estadio.html', 'arbol', 'Estadio de la Raíz', _NUEVO), _enlace('copa.html', 'trofeo', 'Las tres copas', _NUEVO),
    _enlace('estelar.html', 'reloj', 'Duelos en vivo'), _enlace('los-diez.html', 'personas', 'Los Diez'),
    _enlace('campeones.html', 'estrella', 'Muro de Campeones'))) + '</section>'
_LAS_DIARIAS = r'<section><h4><i class=\"ic ic-calendario g\" aria-hidden=\"true\"></i>Diarias</h4>'
_LA_ESCALADA = 'La Escalada del Gran Árbol</a>'
EN_EL_MARCO: tuple[parches.Cambio, ...] = (
    ('el menú Eventos, antes de las Diarias', _LAS_DIARIAS, _LA_COPA + _LAS_DIARIAS),
    ('el menú Juegos, después de la Escalada', _LA_ESCALADA, _LA_ESCALADA + _enlace('duelo.html', 'rayo', 'Duelo de tesoros')),
)


def en_la_ayuda(html: str) -> str:
    sin_ella = parches.quita_entre(html, _AYUDA_ABRE, _AYUDA_CIERRA)
    return parches.reemplaza(sin_ella, _DONDE_VA_EN_LA_AYUDA, recurso('entrada-ayuda.html').strip('\n') + _DONDE_VA_EN_LA_AYUDA)


def en_el_buscador(guion: str) -> str:
    for pagina in dato('paginas')['paginas']:
        palabras = [pagina['titulo'], pagina['busca']]
        if pagina['tipo'] == 'los-diez':
            palabras += [quien['nombre'] for quien in dato('combatientes')]
        guion = catalogo.con_pagina(guion, pagina['archivo'], pagina['titulo'], sin_acentos(' '.join(palabras)))
    return guion


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    cambios = {
        sitio.unico('marco.*.js'): lambda texto: parches.aplica_cambios(texto, EN_EL_MARCO),
        'ayuda.html': en_la_ayuda,
        sitio.unico('catalogo.*.js'): en_el_buscador,
        sitio.unico('datos.[0-9a-f]*.js'): lambda texto: catalogo.con_la_clave_de_la_copia(texto, dato('version')['version']),
    }
    cambiados = [archivo for archivo, cambio in cambios.items() if sitio.cambia(archivo, cambio)]
    print('anuncios: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
