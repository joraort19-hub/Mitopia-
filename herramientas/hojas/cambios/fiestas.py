"""Las doce fiestas, fuera del portal: la cinta con que se viste cada tierra (img/fiestas/cinta-<fiesta>.svg), el recuadro del
Heraldo y la lista de antes, que salía aparte en datos.js con otras fechas y otros nombres.

La lista, los cuentos y los colores están en ``../portal/src/datos/fiestas.json``. Se puede correr varias veces.
"""
import json
import os
import re

from comun import parches
from comun.sitio import Sitio

from cambios import CARPETA, cintas

LAS_DOCE = os.path.join(os.path.dirname(CARPETA), 'portal', 'src', 'datos', 'fiestas.json')
_EN_DATOS = re.compile(r'"fiestas":(?=\[)')
_EN_EL_HERALDO = ('<div class="caja" id=fiestas>', '</div></div>')
RECUADRO = ('<div class="caja" id=fiestas><h2>Las doce fiestas</h2><div class="in"><p>Cada mes trae una, con su cuento, su objeto y '
            'una tierra que se viste para celebrarla.</p><p><a class="btn" href="mundo.html?hoja=calendario">Ver el calendario</a></p></div></div>')
# Lo que adornaba el estandarte dibujado con código, que ya no se ve con ningún tema.
_ESTILOS_DE_ANTES = re.compile(r'(?:html\.noche a)?\.(?:fiesta-hoy|guirnalda|suceso-luz)\{[^}]*\}\n?|body\[data-suceso\][^{]*\{[^}]*\}\n?|'
                               r'\.mapa \.fest\{[^}]*\}\n?')


def lee_las_doce() -> list[dict]:
    with open(LAS_DOCE, encoding='utf-8') as archivo:
        return json.load(archivo)


def sin_la_lista_de_antes(datos: str) -> str:
    hallazgo = _EN_DATOS.search(datos)
    if not hallazgo:
        return datos
    _, fin = json.JSONDecoder().raw_decode(datos, hallazgo.end())
    return datos[:hallazgo.start()] + datos[fin:].lstrip(',')


def con_su_recuadro(noticias: str) -> str:
    inicio = noticias.index(_EN_EL_HERALDO[0])
    fin = noticias.index(_EN_EL_HERALDO[1], inicio) + len(_EN_EL_HERALDO[1])
    return noticias[:inicio] + RECUADRO + noticias[fin:]


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    fiestas = lee_las_doce()
    for fiesta in fiestas:
        sitio.escribe('img/fiestas/cinta-%s.svg' % fiesta['id'], cintas.dibuja(fiesta['id'], fiesta['colores']))
    sitio.cambia(sitio.unico('datos.*.js'), sin_la_lista_de_antes)
    sitio.cambia('noticias.html', con_su_recuadro)
    sitio.cambia(sitio.unico('portal.*.css'), lambda css: _ESTILOS_DE_ANTES.sub('', css))
    sitio.cambia('pieles.css', lambda css: parches.quita(parches.quita(css, 'html[data-piel]:root .estandarte .fiesta-hoy,'), 'html[data-piel]:root .estandarte .guirnalda,'))
    print('fiestas: %d cintas, el recuadro del Heraldo y una sola lista' % len(fiestas))
