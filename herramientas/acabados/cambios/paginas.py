"""Lo que se veía encimado, cortado o vacío al recorrer el sitio, página por página.

El HTML de casi todo lo hace el portal; aquí van los estilos, se jubilan los adornos que solo estorbaban (el árbol que ya no tenía
dibujo, el chorro sobre la Piscina, el tintero sin forma del libro de visitas, las rayas de las tablas) y se corrigen las otras hojas.
"""
import os
import re

from comun.parches import aplica_cambios, pon_bloque, reemplaza, sin_lineas
from comun.sitio import Sitio
from comun.version import CarpetaDeVersion

from cambios import CARPETA, HOJA, recurso, sin_opciones

configura = sin_opciones

JUBILADAS = (
    '.arbol-don{', '.arbol-don .cuelga{', '.arbol-don .cuelga a{',
    '@keyframes chorro{', 'body[data-pagina=visitas] main:before{', 'body[data-pagina=visitas] .caja{',
    'html .regla span{', 'html.noche .regla span{',
    '.baldosa span{background:var(--borde);',
    '.puesto243 .btn img{', '.tema-banco .tabla{',
    '.cuna{', '.cuna .marco-obj{', '/* v22.1 cunas */', 'html.noche .tarjeta.cuna b', '.cuna b{', '.cuna small{',
    'body[data-pagina=adoptar] .tarjeta .marco-obj{', '.cuna:hover .bb,', '#casa-dyn .fila.centro{',
)

CAMBIOS = (
    ('las rayas de las tablas', 'table.tabla td{background:repeating-linear-gradient(#fff 0 27px,#dfe8f5 27px 28px);border-top:0}'
     'table.tabla tr:nth-child(even) td{background:repeating-linear-gradient(var(--tinte1) 0 27px,#dfe8f5 27px 28px)}',
     'table.tabla td{background:#fff}table.tabla tr:nth-child(even) td{background:var(--tinte1)}'),
    ('las rayas de las tablas, de noche', 'html.noche table.tabla td,html.noche table.tabla tr:nth-child(even) td{'
     'background:repeating-linear-gradient(var(--papel) 0 27px,#3a3566 27px 28px);color:var(--texto)}',
     'html.noche table.tabla td{background:var(--papel);color:var(--texto)}'
     'html.noche table.tabla tr:nth-child(even) td{background:color-mix(in srgb,var(--papel) 88%,#fff);color:var(--texto)}'),
    ('el chorro de la Piscina', 'body[data-pagina=fuente] main:before{position:static!important;display:block;margin:0 auto -8px}'
     'body[data-pagina=fuente] main:before,.tema-pinceles .interior:after{', '.tema-pinceles .interior:after{'),
    ('las baldosas', 'html.noche .baldosa span,html.noche .pie-applet', 'html.noche .pie-applet'),
    ('el contorno de los letreros', '.noticia-cab,.baldosa span,.pie-applet,.tira .mega h4,button.verde-b',
     '.noticia-cab,.pie-applet,.tira .mega h4,button.verde-b'),
    ('las constelaciones que titilan', '@keyframes titila{50%{opacity:.6}}html:not(.quieto) .const-si circle:nth-child(odd){animation:titila 3s',
     '@keyframes titila{50%{opacity:.8}}html:not(.quieto) .const-si img{animation:titila 4s'),
    ('los botones apagados', 'button:disabled{cursor:not-allowed;opacity:.7}',
     'button:disabled:disabled{cursor:not-allowed;opacity:.75;text-shadow:none;color:#444}'),
)

EXTRAS = ('.regla{', '.regla span{', '.regla span i{', '.regla .ya i{', '.cielo-n{', '.const{', '.const.si{')

# Cuentan o entregan objetos de colección nada más abrir, y el catálogo les llegaba después: la Gran Colección decía «Accesorios
# 0 de 0», la estatua de la Plaza salía de un nivel menos y las puertas de adviento con objeto daban siempre comida.
CON_CATALOGO = ('coleccion.html', 'mundo.html', 'plaza.html', 'adviento.html')
GUION_DEL_PORTAL = '<script src="portal.js"></script>'

# De noche, el calendario de fiestas y la Gran Colección se quedaban en tarjetas blancas. Ya son oscuras como las demás, y la tinta
# de día que llevaban salió del bloque de los cimientos.
LO_LEGIBLE_DE_NOCHE = CarpetaDeVersion(os.path.join(os.path.dirname(CARPETA), 'cimientos')).recurso('noche.pieles.css')

# En la Guía de estilo, cada color de la paleta lleva su nombre en una etiqueta.
_MUESTRA = re.compile(r'(<div style="background:(#[0-9a-f]{6})">)([^<]+<br>\2)(</div>)')

DEL_CALENDARIO = (
    ('el día de hoy', '.cal-c.hoy{background:#fff3b0;box-shadow:inset 0 0 0 3px #3b2416}',
     '.cal-c.cal-hoy{background:#fff3b0;box-shadow:inset 0 0 0 3px #3b2416}'),
    ('el orden de los fondos', '.cal-c.con-fiesta{background:#ffe9f1}', '.cal-c.con-fiesta:not(.cal-hoy){background:#ffe9f1}'),
)


def _con_catalogo(pagina: str, catalogo: str) -> str:
    etiqueta = '<script src="%s"></script>' % catalogo
    return pagina if etiqueta in pagina else reemplaza(pagina, GUION_DEL_PORTAL, etiqueta + '\n' + GUION_DEL_PORTAL)


def _principal(hoja: str) -> str:
    return pon_bloque(aplica_cambios(sin_lineas(hoja, JUBILADAS), CAMBIOS), 'paginas', recurso('paginas.css'))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    catalogo = sitio.unico('datos-obj.*.js')
    archivos = (
        (sitio.unico(HOJA), _principal),
        (sitio.unico('extras.[0-9a-f]*.css'), lambda hoja: sin_lineas(hoja, EXTRAS)),
        (sitio.unico('nuevo.[0-9a-f]*.css'), lambda hoja: aplica_cambios(sin_lineas(hoja, ('.cal-c.hoy.con-fiesta{',)), DEL_CALENDARIO)),
        ('estilo.html', lambda pagina: _MUESTRA.sub(r'\1<span>\3</span>\4', pagina)),
        ('pieles.css', lambda hoja: pon_bloque(hoja, 'noche legible', LO_LEGIBLE_DE_NOCHE)),
        *((pagina, lambda texto: _con_catalogo(texto, catalogo)) for pagina in CON_CATALOGO),
    )
    cambiados = [archivo for archivo, cambio in archivos if sitio.cambia(archivo, cambio)]
    print('paginas: %s' % ('%s al día' % ', '.join(cambiados) if cambiados else 'sin cambios'))
