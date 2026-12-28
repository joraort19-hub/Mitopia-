"""La Carta de Mitopía: tres promesas públicas, y los caminos que llevan a ella.

Qué deja este paso en el sitio:
 1. ``carta.html``, con ``recursos/carta.html`` y la fecha de ``datos/carta.json``. Acerca de le hace de molde.
 2. acerca.html: la caja «La Carta de Mitopía», arriba de todo, con las tres promesas en un renglón cada una.
 3. marco.*.js: el enlace del pie, junto a los Términos de uso.
 4. El Mapa del sitio y el buscador.

Los estilos son el bloque «carta» de confianza.css, la hoja que ya comparten el Aviso, los Términos y Para familias. Que
las promesas se cumplan lo cuida el paso ``revisa``. Los Términos y la página para familias la nombran: esos textos viven
en ``../confianza/recursos``.
"""
from comun import catalogo, fechas, parches
from comun.sitio import Sitio
from pasos import mapa_del_sitio, paginas

from cambios import dato, recurso

PAGINA, TITULO = 'carta.html', 'La Carta de Mitopía'
DESCRIPCION = 'Tres promesas: tu partida no se borra, ni NFT ni venta de Mitopuntos, y ningún objeto pierde su función sin recibir otra'
PALABRAS = 'la carta de mitopia promesas partida no se borra nft moneda dinero objetos funcion compromiso'
MOLDE = 'acerca.html'
HOJA = 'confianza.css'

_HOJA_DEL_PORTAL = '<link rel="stylesheet" href="pieles.css">'
_LA_HOJA = '<link rel="stylesheet" href="%s">' % HOJA
_ABRE_EL_RESUMEN, _CIERRA_EL_RESUMEN = '<!--carta-->', '<!--/carta-->'
_ABRE_LOS_CREDITOS = '<div class="caja" id=creditos>'
EN_EL_PIE: tuple[parches.Cambio, ...] = (
    ('la Carta en los enlaces del pie', r'<a href=\"terminos.html\">Términos de uso</a><br>',
     r'<a href=\"carta.html\">La Carta de Mitopía</a><br><a href=\"terminos.html\">Términos de uso</a><br>'),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def con_su_hoja(pagina: str) -> str:
    return pagina if _LA_HOJA in pagina else parches.reemplaza(pagina, _HOJA_DEL_PORTAL, _HOJA_DEL_PORTAL + _LA_HOJA)


def la_carta(molde: str, fecha: str) -> str:
    con_letra = '%s de %s' % (fechas.dia(fecha), fecha[:4])
    contenido = recurso(PAGINA).replace('{{fecha}}', fecha).replace('{{fecha con letra}}', con_letra)
    pagina = paginas.con_titulo(molde, TITULO, DESCRIPCION)
    pagina = paginas.con_identidad(pagina, 'carta', '')
    return con_su_hoja(paginas.con_contenido(pagina, contenido))


def en_acerca(pagina: str) -> str:
    """Acerca de Mitopía con las tres promesas antes de los créditos."""
    pagina = parches.quita_entre(pagina, _ABRE_EL_RESUMEN, _CIERRA_EL_RESUMEN)
    resumen = _ABRE_EL_RESUMEN + recurso('acerca-carta.html').strip() + _CIERRA_EL_RESUMEN
    return con_su_hoja(parches.reemplaza(pagina, _ABRE_LOS_CREDITOS, resumen + _ABRE_LOS_CREDITOS))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia(HOJA, lambda hoja: parches.pon_bloque(hoja, 'carta', recurso('carta.css')))
    sitio.cambia(MOLDE, en_acerca)
    sitio.escribe(PAGINA, la_carta(sitio.lee(MOLDE), dato('carta')['vigente_desde']))
    sitio.cambia(sitio.unico('marco.*.js'), lambda marco: parches.aplica_cambios(marco, EN_EL_PIE))
    sitio.cambia(sitio.unico('catalogo.*.js'), lambda guion: catalogo.con_pagina(guion, PAGINA, TITULO, PALABRAS))
    sitio.cambia(sitio.unico('datos.[0-9a-f]*.js'),
                 lambda datos: catalogo.con_la_clave_de_la_copia(datos, dato('version')['version']))
    mapa_del_sitio.al_dia(sitio)
    print('carta: %s y sus enlaces' % PAGINA)
