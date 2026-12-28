"""Las ventanas que enseñan un objeto: el dibujo en grande y sin marco (comprar, confirmar, agotado, pedazos, ruedas, cartas).

El HTML lo hace el portal (portal/src/nucleo/ventanas.js y partida/objetos.js). Aquí van sus estilos y se jubilan los de antes:
la bolsa cuadrada con el emblema de la tienda en medio, la caja que se destapaba, el tendero asomado y los rayos cuadrados.
"""
from comun.parches import aplica_cambios, pon_bloque, sin_lineas
from comun.sitio import Sitio

from cambios import HOJA, recurso, sin_opciones

configura = sin_opciones

# Reglas enteras que ya nadie usa: en la hoja, una por línea.
JUBILADAS = (
    '.dlg-cuerpo .marco-obj{',
    '/* diálogos: tendera asomada, bolsa con sello, confeti */',
    '.asoma{', '@keyframes asoma{',
    '.bolsa{', '.bolsa:before{', '.bolsa i{', '.bolsa .ico{',
    '.ten{', '.ten.brinca{', '.ten,.asoma{',
    '@keyframes abre-caja{',
    '.dlg-cuerpo.comprado .marco-obj', 'html:not(.quieto) .dlg-cuerpo.comprado .marco-obj',
    '/* 135 · el empaque cambia con la tienda',
    '.tema-mercado .dlg-cuerpo.comprado', '.tema-boutique .dlg-cuerpo.comprado', '.tema-bazar .dlg-cuerpo.comprado',
    '.tema-pinceles .dlg-cuerpo.comprado',
    '.ico.vuela{',
    '.rz238 .bolsa,', '.rayos238{', '@keyframes rr238{',
)

CAMBIOS = (
    ('el globo con tendero al lado', '.azulito:has(>img):before,.azulito:has(>.ten):before{display:none}'
     '.azulito:has(>img),.azulito:has(>.ten){padding-left:16px}',
     '.azulito:has(>img):before{display:none}.azulito:has(>img){padding-left:16px}'),
    ('el tendero en celular', '.libro-abierto{columns:1}.ten{width:136px;height:136px}', '.libro-abierto{columns:1}'),
    # El recuadro cortaba la X y las orejas del listón; el confeti ya trae su propio recorte.
    ('la ventana con brillo, sin recortar', '.rz238{position:relative;overflow:hidden}', '.rz238{position:relative}'),
    ('los rayos quietos', '.quieto .rayos238,.quieto .rz238 .dlg-cab{animation:none}', '.quieto .rz238 .dlg-cab{animation:none}'),
)


def _estilos(hoja: str) -> str:
    return pon_bloque(aplica_cambios(sin_lineas(hoja, JUBILADAS), CAMBIOS), 'ventanas', recurso('ventanas.css'))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    hoja = sitio.unico(HOJA)
    print('ventanas: %s' % ('%s al día' % hoja if sitio.cambia(hoja, _estilos) else 'sin cambios'))
