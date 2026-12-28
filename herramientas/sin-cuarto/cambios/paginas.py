"""El Cuarto sale de las páginas y de las hojas de estilo.

 1. Las Casas de los vecinos ya no enseñan un cuarto: abren con la calle de las Casitas (la ilustración completa) y ahí sale a
    recibirte el Mitpet de quien visitas. Lo demás de esa página lo pinta ``portal/src/paginas/vecinos.js``.
 2. Las noticias de antes que llevaban a los discos del Cuarto llevan a La Orquesta, que es donde están.
 3. Las hojas de estilo pierden las reglas que solo pintaban el Cuarto (``cambios/estilos.py``) y estrenan las de
    ``recursos/estilos.css``.

``cuarto.html`` no se borra: es una página mudada (``herramientas/surtido/datos/paginas.json``) y lleva a Tus tesoros a quien
guardó su dirección. Los demás enlaces los pone cada herramienta que hace la página: ver LEEME.md. Se puede volver a correr.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import estilos, recurso

BLOQUE = 'sin cuarto'
HOJAS = ('portal.*.css', 'extras.*.css', 'pieles.css')
LOS_DISCOS, DONDE_ESTAN_HOY = 'href="cuarto.html#discos"', 'href="orquesta.html#discos"'
HUECO_DE_LAS_CASAS = '<div id="casa-dyn"></div>'
_ABRE_LA_CALLE = '<figure class="escena22 calle-de-los-vecinos">'

EN_EXTRAS: tuple[parches.Cambio, ...] = (
    ('el índice de la hoja', 'jardín, cocina, cuarto, foto', 'jardín, cocina, foto'),
    ('el nombre de la sexta capa', 'sexta capa: cuarto, foto', 'sexta capa: foto'),
)


def configura(argumentos) -> None:
    pass


def con_la_calle(pagina: str) -> str:
    """Las Casas de los vecinos con su ilustración arriba de lo que pinta el portal."""
    pagina = pagina.replace('Visita su cuarto y déjales un recado', 'Toca a su puerta y déjales un recado')
    if _ABRE_LA_CALLE in pagina:
        pagina = parches.quita_entre(pagina, _ABRE_LA_CALLE, '</figure>\n')
    return parches.reemplaza(pagina, HUECO_DE_LAS_CASAS, recurso('casitas.html') + HUECO_DE_LAS_CASAS)


def sin_el_cuarto(hoja: str) -> str:
    """Una hoja de estilo sin el Cuarto. El bloque «muebles» entero era suyo."""
    abre, cierra = '/* muebles */', '/* fin muebles */\n'
    if abre in hoja:
        hoja = parches.quita_entre(hoja, abre, cierra)
    return estilos.sin_reglas(hoja)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('casa.html', con_la_calle)
    for con_noticias in ('noticias.html', *sitio.archivos('heraldo-*.html')):
        sitio.cambia(con_noticias, lambda pagina: pagina.replace(LOS_DISCOS, DONDE_ESTAN_HOY))
    for patron in HOJAS:
        sitio.cambia(sitio.unico(patron), sin_el_cuarto)
    sitio.cambia(sitio.unico('extras.*.css'), lambda hoja: parches.aplica_cambios(hoja, EN_EXTRAS))
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, BLOQUE, recurso('estilos.css')))
    print('paginas: la calle de los vecinos y las hojas de estilo sin el Cuarto')
