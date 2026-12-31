"""Las escenas para fondo de pantalla de foto.html?hoja=fondos: enteras, sin nada encima y para cualquiera, con o sin cuenta.

``datos/fondos.json`` dice de qué dibujo de JROV sale cada una y qué se ve en ella. Con ``--jrov`` (su carpeta) se vuelven a exportar: el
archivo que se descarga, del tamaño en que la dibujó, y una muestra para la página. Sin eso, solo se escribe la página.
"""
import html
import os

from PIL import Image

from comun import hojas, imagenes, parches
from comun.sitio import Sitio

from cambios import dato

CARPETA, MUESTRA, CALIDAD = 'img/fondos', 900, 88
_ABRE, _CIERRA, _DESPUES_DE = '<section class="caja escenas-pantalla">', '<!--/escenas-pantalla-->', '<div id="fondos-dyn"></div>'

_DICE = ('<h2>Escenas para tu computadora</h2><div class="in"><p>Descárgalas enteras, sin marcas ni letreros. Son los lugares de los temas '
         'Noche de cine, Maquinitas y Cielo de globos, que se ponen en <a href="ajustes.html#pieles-dyn">Ajustes</a>, y el '
         '<a href="ciudad-draco.html">Puerto de dirigibles</a> de Isla Draco.</p>')


def configura(argumentos) -> None:
    argumentos.add_argument('--jrov', help='la carpeta de JROV, para volver a exportar las escenas')
    argumentos.add_argument('--solo', nargs='*', help='con --jrov, cuáles (por omisión, todas)')


def _exporta(sitio: Sitio, clave: str, original: str) -> None:
    escena = imagenes.abre(original, 'RGB')
    escena.save(sitio.ruta('%s/%s.jpg' % (CARPETA, clave)), quality=CALIDAD, optimize=True, progressive=True)
    imagenes.guarda_webp(imagenes.a_lo_ancho(escena, MUESTRA), sitio.ruta('%s/%s-%d.webp' % (CARPETA, clave, MUESTRA)))


def _escena(sitio: Sitio, clave: str, senas: dict) -> str:
    ruta = '%s/%s' % (CARPETA, clave)
    with Image.open(sitio.ruta(ruta + '.jpg')) as grande, Image.open(sitio.ruta('%s-%d.webp' % (ruta, MUESTRA))) as muestra:
        ancho, alto = grande.size
        medidas = 'width="%d" height="%d"' % muestra.size
    para = 'Para dos pantallas' if ancho > 3 * alto else 'Para una pantalla'
    return ('<li><img src="%s-%d.webp" %s alt="%s" loading="lazy" decoding="async"><b>%s</b><small>%s · %d × %d</small>'
            '<a class="btn chico azul" href="%s.jpg" download="mitopia-%s.jpg" aria-label="Descargar %s, %s">Descargar</a></li>') % (
        ruta, MUESTRA, medidas, html.escape(senas['dice']), senas['nombre'], para, ancho, alto, ruta, clave, senas['nombre'], para.lower())


def ejecuta(opciones) -> None:
    sitio, escenas = Sitio(opciones.sitio), dato('fondos')
    if opciones.jrov:
        os.makedirs(sitio.ruta(CARPETA), exist_ok=True)
        for clave in opciones.solo or escenas:
            _exporta(sitio, clave, os.path.join(opciones.jrov, escenas[clave]['de']))
    lista = ''.join(_escena(sitio, clave, senas) for clave, senas in escenas.items())
    seccion = '%s%s<ul>%s</ul></div></section>%s' % (_ABRE, _DICE, lista, _CIERRA)

    def pagina(texto: str) -> str:
        return parches.reemplaza(parches.quita_entre(texto, _ABRE, _CIERRA), _DESPUES_DE, _DESPUES_DE + seccion)

    print('fondos: %d escenas%s' % (len(escenas), '' if hojas.cambia(sitio, 'foto.html?hoja=fondos', pagina) else ' (sin cambios)'))
