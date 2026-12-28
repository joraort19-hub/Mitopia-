"""Las tarjetas de objetos en todas las tiendas, la mochila, la caja fuerte y las colecciones: dibujo grande, sin marco cuadrado.

El HTML lo hace el portal con ``pieza`` (portal/src/partida/objetos.js). Aquí van los estilos y se jubilan los marcos de antes: la
vajilla pintada debajo de cada comida, los rayos cuadrados de lo legendario, los adornos de temporada pegados al marco, el listón
«Raro» que quedaba tapado y la escalera que cruzaba los nombres en el comedor.
"""
from comun.parches import aplica_cambios, pon_bloque, sin_lineas
from comun.sitio import Sitio

from cambios import HOJA, recurso, sin_opciones

configura = sin_opciones

JUBILADAS = (
    '.tarjeta[data-t=com] .marco-obj', '.tarjeta[data-t=com]:nth-child(', '.tarjeta[data-v',
    '.tarjeta[data-rz="3"] .marco-obj{', '.tarjeta[data-rz="4"] .marco-obj', '@keyframes destello{',
    '/* 130 · cada comida en su vajilla',
    '.tarjeta .ins{', 'body[data-pagina=mercado] .tarjetas>.tarjeta>.ins{',
    'body[data-pagina=mercado] .tarjetas>.tarjeta{', 'body[data-pagina=mercado] .tarjetas>.tarjeta:after{',
    'body[data-pagina=comedor] .tarjeta:before{',
    'body[data-motivo] .tarjeta[data-tienda', 'body[data-motivo=grecas] .tarjeta', 'body[data-motivo=olas] .tarjeta',
    'body[data-motivo=copos] .tarjeta', 'body[data-motivo=hojas] .tarjeta',
    'html.est-invierno .tarjeta.comprable', 'html.est-primavera .tarjeta.comprable', 'html.est-otono .tarjeta.comprable',
    '.estante{', '.estante .ico{', '.estante:empty{', '.int-bazar .estante', 'html.noche .estante', '@media (max-width:520px){.estante{',
    '#estante a{', '.deco-ran{',
    '.vista-r .vr-ico',
    '/* En el celular el marco de un producto mide 70 px', '@media (max-width:820px){:is(#surtido-dyn,.bib-tarjetas) .tarjeta .marco-obj{',
    '.rel243 .bloq243 .marco-obj{', '.cosa .marco-obj svg{', '.cosa small{', '.cosa .btn{',
)

CAMBIOS = (
    ('las etiquetas, sin las insignias', '.etiq,.ins{display:inline-block;', '.etiq{display:inline-block;'),
    ('los colores de las etiquetas', '.ins.oferta,.etiq.oferta{background:#e8590c}.ins.ultimo{background:#b4321f}'
     '.ins.tuyo{background:#1c7ed6}.ins.raro,.etiq.rosa{background:#c2255c}',
     '.etiq.oferta{background:#e8590c}.etiq.rosa{background:#c2255c}'),
    ('el contorno de las insignias', '.pags i,.ins,.etiq{', '.pags i,.etiq{'),
    ('el borde de lo legendario', '.tarjeta[data-rz="4"]{border-color:#e0a800}.tarjeta[data-rz="4"] .marco-obj{'
     'border:3px double #e0a800;background:radial-gradient(circle,#fff 40%,#0000 41%),'
     'repeating-conic-gradient(#ffe9a0 0 10deg,#fff 10deg 20deg);overflow:hidden}', '.tarjeta[data-rz="4"]{border-color:#e0a800}'),
    ('lo agotado', '.tarjeta.agotado .marco-obj,.tarjeta.agotado b,', '.tarjeta.agotado .pieza,.tarjeta.agotado b,'),
    ('la pincelada, del lado contrario a la lupa', '.tarjeta .trazo{position:absolute;right:6px;top:8px;',
     '.tarjeta .trazo{position:absolute;left:8px;top:10px;'),
    ('los platillos gigantes, sin el hueco de la escalera',
     '.tarjeta[data-plato] .marco-obj img{position:absolute;inset:0 0 0 6px;width:calc(100% - 6px);',
     '.tarjeta[data-plato] .marco-obj img{position:absolute;inset:0;width:100%;'),
)


def _estilos(hoja: str) -> str:
    return pon_bloque(aplica_cambios(sin_lineas(hoja, JUBILADAS), CAMBIOS), 'tarjetas', recurso('tarjetas.css'))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    hoja = sitio.unico(HOJA)
    print('tarjetas: %s' % ('%s al día' % hoja if sitio.cambia(hoja, _estilos) else 'sin cambios'))
