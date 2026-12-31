"""La cabecera de dos renglones: el mismo marcado en todas las páginas y una sola regla para cada cosa.

Antes eran cinco piezas apiladas (la barra de la cuenta, el estandarte a lo ancho, el listón de menús, la barra de quien juega y
el espacio entre ellas) que medían 460 px. Ahora la barra de quien juega va dentro del estandarte y la barra de la cuenta se
jubila: el buscador baja junto a los menús y lo demás ya estaba en la barra de quien juega.

Se puede volver a correr encima de otra versión: cambia lo que hay entre ``#sitio`` y ``<main>`` tenga la forma que tenga, quita de
las hojas de estilo toda regla de la cabecera de antes y pone la suya.
"""
import json
import os
import re
from pathlib import Path

from comun.estilos import sin_clases
from comun.parches import ParcheNoAplica, pon_bloque
from comun.sitio import Sitio

from cambios import CARPETA, recurso

HOJA = 'portal.*.css'
DE_LOS_TEMAS = 'pieles.css'
BLOQUE = 'cabecera de dos renglones'
COLUMNAS = 'columnas del portal'
LEMA = json.loads((Path(CARPETA).parent / 'originalidad/datos/identidad.json').read_text(encoding='utf-8'))['lema']      # está pintado en el estandarte
CABECERA = (
    '<header class="estandarte"><a class="logo" href="index.html" aria-label="Mitopía · ' + LEMA + '. Ir al inicio"></a>'
    '<div class="jugador" id="jugador"></div><nav class="tira" id="tira" aria-label="Menú principal"></nav>'
    '<form class="busca" action="buscar.html" method="get" role="search"><input type="search" name="q" placeholder="Buscar…" '
    'aria-label="Buscar en Mitopía"><button aria-label="Buscar"><i class="ic ic-lupa" aria-hidden="true"></i></button></form>'
    '</header>\n<aside id="lateral" aria-label="Accesos y tu Mitpet"></aside>\n'
)
_LA_DE_AHORA = re.compile(r'(/\* %s \*/\n.*?/\* fin %s \*/\n)' % (BLOQUE, BLOQUE), re.S)
_LO_DE_ANTES = re.compile(r'(id="sitio">).*?(?=<main\b)', re.S)

# De aquí salen partes de esas hojas: sin la cabecera de antes, volver a correr sus pasos no la trae de regreso.
LAS_FUENTES = ('acabados/recursos/paginas.css',
               'primera-pantalla/recursos/cabecera.css', 'primera-pantalla/recursos/instante.css')

# Las clases que solo vivían en la cabecera. Las reglas de las hojas que las mencionan salen todas; las nuevas van en el bloque.
DE_LA_CABECERA = ('estandarte', 'barra-piel', 'banderin', 'capa', 'cr', 'logo', 'logo-svg', 'sup', 'esq', 'busca', 'jugador',
                  'reloj', 'campana', 'necesidad')

# Reglas de los temas que mandaban en el orden de las piezas y en el listón, con más peso que las del bloque.
_DE_LAS_PIEZAS = re.compile(r'@media \(min-width:1100px\)\{html[^{}]*#sitio\{grid-template-rows:[^{}]*\}\}\n|'
                            r' html[^{}\n]*#sitio\{display:grid;[^{}]*\}\n|'
                            r'html\[data-piel\]:root \.tira(?:>div>button)?[,{][^{}\n]*(?:\{[^{}\n]*)?\}\n')

# La cabecera de antes cambiaba de dibujo en cada pantalla. En la de ahora cabe el de 1320 px, también en las de doble densidad.
_OTROS_DIBUJOS = re.compile(r'--p-ban(?:2|m|m2):[^;]*;')
_SUS_ARCHIVOS = ('img/pieles/*-2640.webp', 'img/pieles/*-m800.webp', 'img/pieles/*-m1200.webp',
                 'img/temas/*/estandarte-2x.webp', 'img/temas/*/estandarte-de-celular*.webp')

# Los comentarios que explicaban lo que se quita, para que no hablen de reglas que ya no están.
_COMENTARIOS_SIN_REGLA = [re.compile(patron, re.S) for patron in (
    r'/\* cabecera \*/\n/\* Cabecera que se recoge, lo que depende de los temas.*?/\* fin cabecera \*/\n',
    r'/\* -+ estandarte: fondo ilustrado \+ criaturas \+ menús -+ \*/\n',
    r'/\* -+ estandarte por capas \(cielo, nubes, criaturas, primer plano\) -+ \*/\n',
    r'/\* v24\.6 · sin saltos: mientras llegan las letras, la barra de cuenta[^\n]*\*/\n',
    r'/\* v24\.6 · sin saltos: mientras la página llega a medias, las filas de la cuadrícula.*?\*/\n',
    r'/\* Las partes del marco que pref\.js puso con lo de la página anterior[^\n]*\*/\n',
    r'/\* El buscador espera escondido a que el portal lo pase.*?\*/\n',
)]


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _con_cabecera(pagina: str) -> str:
    """La página con la cabecera de ahora. Las que solo mandan a otra no tienen cabecera y se quedan igual."""
    if 'id="sitio">' not in pagina:
        return pagina
    pagina = pagina.replace('.estandarte{height:250px}</style>', '</style>')
    nueva, veces = _LO_DE_ANTES.subn(lambda hallado: hallado.group(1) + '\n' + CABECERA, pagina, count=1)
    if veces != 1:
        raise ParcheNoAplica('la página no tiene un <main> después de #sitio')
    return nueva


def _sin_la_de_antes(hoja: str) -> str:
    """La hoja sin la cabecera anterior y sin las reglas que acomodaban las piezas. El bloque de este paso se queda en su lugar."""
    antes, bloque, despues = _LA_DE_AHORA.split(hoja, maxsplit=1) if _LA_DE_AHORA.search(hoja) else (hoja, '', '')

    def limpia(estilos: str) -> str:
        for resto in _COMENTARIOS_SIN_REGLA:
            estilos = resto.sub('', estilos)
        return _DE_LAS_PIEZAS.sub('', sin_clases(estilos, DE_LA_CABECERA))
    return limpia(antes) + bloque + limpia(despues)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    paginas = sum(sitio.cambia(pagina, _con_cabecera) for pagina in sitio.archivos('*.html'))
    hoja = sitio.unico(HOJA)
    sitio.cambia(hoja, lambda estilos: pon_bloque(_sin_la_de_antes(estilos), BLOQUE, recurso('cabecera.css')))
    sitio.cambia(DE_LOS_TEMAS, lambda estilos: pon_bloque(_OTROS_DIBUJOS.sub('', _sin_la_de_antes(estilos)), COLUMNAS, recurso('columnas.css')))
    for fuente in LAS_FUENTES:
        sitio.cambia('herramientas/' + fuente, _sin_la_de_antes)
    for sobra in (archivo for patron in _SUS_ARCHIVOS for archivo in sitio.archivos(patron)):
        os.remove(sitio.ruta(sobra))
    print('cabecera: %d páginas, %s y %s' % (paginas, hoja, DE_LOS_TEMAS))
