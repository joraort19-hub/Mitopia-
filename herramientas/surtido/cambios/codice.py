"""El Códice de Mitopía: una ficha de cada objeto, comida, tienda y lugar.

Qué deja este paso en el sitio:
 1. codice.html, a partir de una página que ya existe, con sus guiones y su hoja de estilos.
 2. codice.js y codice.css, de ``recursos/``.
 3. codice.datos.js: lo que el sitio no sabe (``reglas/codice.py``): por qué cada tienda vende lo que vende y qué es y
    para qué sirve cada lugar. Los textos están en ``datos/codice.json``; lo demás sale de los mapas y las escenas.
 4. El portal: el bloque «codice» (``herramientas/portal/src/publico.js``), la puerta por la que la página ve el catálogo.
 5. El buscador y la ventana de «Ver de cerca» llevan a la ficha de cada cosa.
 6. sitio.html dice cuántas páginas hay: se cuentan aquí porque esta es la última que crea la versión.

Va después de «paginas» y de ``paquetes/integra.py lugares``: lee los mapas y lugares.js. Se puede volver a correr.

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio.
"""
import re

from comun import catalogo, parches
from comun.sitio import Sitio
from comun.texto import sin_acentos
from pasos import mapa_del_sitio, paginas

from cambios import dato, recurso, reparto_de_hoy
from cambios.paginas import pagina_mudada
from reglas import codice

PAGINA, GUION, HOJA, DATOS = 'codice.html', 'codice.js', 'codice.css', 'codice.datos.js'
MOLDE = 'farmacia.html'
LA_DE_ANTES = 'biblia.html'                            # hasta la v29.0 se llamó la Biblia de Mitopía: quien guardó esa dirección llega igual
# Las reglas de para qué sirve cada objeto (la maleta, el duelo y los papeles que solo algunas piezas pueden tomar) son de herramientas/tesoros: aquí solo se leen.
# «historias.js» es de herramientas/viajeros: la historia de cada producto. Los que siguen ponen un apartado en cada ficha: «En el caldero» (herramientas/pociones) y «En la Trenza» (herramientas/trenza).
GUIONES = ('tesoros/base.js', 'tesoros/maleta.js', 'tesoros/cartas.js', 'tesoros/papeles.js', DATOS, GUION, 'historias.js',
           'tesoros/pociones/libro.js', 'tesoros/pociones/en-el-codice.js', 'trenza/en-el-codice.js')
TABLA = 'window.MITOPIA_CODICE_DATOS='                # dónde quedan los datos, en codice.datos.js
GUION_DEL_PORTAL = '<script src="portal.js"></script>'
_DE_LA_TIERRA = re.compile(r'<a class="tierra" href="(?:isla|ciudad-([a-z]+))\.html".*?<small[^>]*>([^<]*)</small>', re.S)

def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def tierras_del_mapa(mapa: str) -> dict[str, str]:
    """``{tierra: cómo es}``, como lo dice la lista del mapa del mundo."""
    return {tierra or 'isla': que for tierra, que in _DE_LA_TIERRA.findall(mapa)}


def datos_del_codice(sitio: Sitio) -> dict:
    """``{productos, giros, lugares, tierras}``: lo que lleva codice.datos.js."""
    reparto, textos = reparto_de_hoy(sitio), dato('codice')
    del_sitio = parches.lee_tabla(sitio.lee(sitio.unico('datos.[0-9a-f]*.js')), 'window.MDAT=')
    escenas = parches.lee_tabla(sitio.lee('lugares.js'), 'LUGARES = ')
    lugares = codice.Lugares(reparto, del_sitio['tierras'], escenas, del_sitio['juegos'], textos, sitio.lee).todas()
    como_son = tierras_del_mapa(sitio.lee('mapa.html'))
    return {
        'productos': codice.productos(reparto), 'giros': codice.giros(reparto), 'lugares': lugares,
        'tierras': {tierra: como_son[tierra].rstrip('.') + '.' for tierra in del_sitio['tierras']},
    }


def pagina(sitio: Sitio) -> str:
    """codice.html: el molde de una tienda con el contenido, la hoja y los guiones del Códice."""
    de_la_pagina = dato('codice')['pagina']
    texto = paginas.con_titulo(sitio.lee(MOLDE), de_la_pagina['titulo'], de_la_pagina['descripcion'])
    texto = paginas.con_contenido(paginas.con_identidad(texto, 'codice', ''), recurso(PAGINA))
    guiones = ''.join('<script src="%s"></script>\n' % guion for guion in GUIONES)
    texto = parches.reemplaza(texto, GUION_DEL_PORTAL, guiones + GUION_DEL_PORTAL)
    return parches.reemplaza(texto, '</head>', '<link rel="stylesheet" href="%s">\n</head>' % HOJA)


def ejecuta(opciones) -> None:
    sitio, textos = Sitio(opciones.sitio), dato('codice')
    datos = datos_del_codice(sitio)
    sitio.escribe(DATOS, '/* Lo que el Códice sabe de cada cosa. Lo escribe herramientas/surtido, paso «codice». */\n'
                         '%s%s;\n' % (TABLA, parches.json_compacto(datos)))
    for archivo in (GUION, HOJA):
        sitio.escribe(archivo, recurso(archivo))
    sitio.escribe(PAGINA, pagina(sitio))
    sitio.escribe(LA_DE_ANTES, pagina_mudada(PAGINA, textos['pagina']['titulo'], tal_cual=True))
    sitio.escribe('mudada.js', recurso('mudada.js'))
    mapa_del_sitio.al_dia(sitio)
    sitio.cambia(sitio.unico('catalogo.*.js'), lambda guion: catalogo.con_pagina(guion, PAGINA, textos['pagina']['titulo'], sin_acentos('%(titulo)s %(palabras)s' % textos['pagina'])))
    sitio.cambia(sitio.unico('datos.[0-9a-f]*.js'), lambda guion: catalogo.con_la_clave_de_la_copia(guion, dato('version')['version']))
    print('codice: %d productos, %d lugares y %d tierras' % (len(datos['productos']), len(datos['lugares']), len(datos['tierras'])))
