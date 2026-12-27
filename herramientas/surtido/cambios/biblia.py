"""La Biblia de Mitopía: una ficha de cada objeto, comida, tienda y lugar.

Qué deja este paso en el sitio:
 1. biblia.html, a partir de una página que ya existe, con sus guiones y su hoja de estilos.
 2. biblia.js y biblia.css, de ``recursos/``.
 3. biblia.datos.js: lo que el sitio no sabe (``reglas/biblia.py``): por qué cada tienda vende lo que vende y qué es y
    para qué sirve cada lugar. Los textos están en ``datos/biblia.json``; lo demás sale de los mapas y las escenas.
 4. portal.js: el bloque «biblia» (``recursos/biblia.portal.js``), la puerta por la que la página ve el catálogo.
 5. El buscador y la ventana de «Ver de cerca» llevan a la ficha de cada cosa.
 6. sitio.html dice cuántas páginas hay: se cuentan aquí porque esta es la última que crea la versión.

Va después de «paginas» y de ``paquetes/integra.py lugares``: lee los mapas y lugares.js. Se puede volver a correr.
"""
import re

from comun import catalogo, parches
from comun.sitio import Sitio
from comun.texto import sin_acentos
from pasos import paginas

from cambios import dato, recurso, reparto_de_hoy
from cambios.reparto import PRINCIPIO_DE_LA_API
from reglas import biblia

PAGINA, GUION, HOJA, DATOS = 'biblia.html', 'biblia.js', 'biblia.css', 'biblia.datos.js'
MOLDE = 'farmacia.html'
# Las reglas de para qué sirve cada objeto (maleta y duelo) son de herramientas/tesoros: aquí solo se leen.
GUIONES = ('tesoros/base.js', 'tesoros/maleta.js', 'tesoros/duelo.js', DATOS, GUION)
BLOQUE = 'biblia'
TABLA = 'window.MITOPIA_BIBLIA_DATOS='                # dónde quedan los datos, en biblia.datos.js
GUION_DEL_PORTAL = '<script src="portal.js"></script>'
_CUANTAS_PAGINAS = re.compile(r'Todas las páginas de Mitopía \(\d+\)')
_DE_LA_TIERRA = re.compile(r'<a class="tierra" href="(?:isla|ciudad-([a-z]+))\.html".*?<small[^>]*>([^<]*)</small>', re.S)

EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('la ventana de «Ver de cerca» lleva a la ficha',
     'pie:\'<p><span class="rz rz\'+n+\'">\'+(a==="acc"?b(t[3]):$e[n]||"Normal")+"</span>"+(a==="acc"?" · "+b(ea(t[1])):"")+\'</p><p class="ficha">«\'+b(lr(a,e,t))+"»</p>",botones:[{txt:"Cerrar",cls:"gris"}]',
     'pie:\'<p><span class="rz rz\'+n+\'">\'+(a==="acc"?b(t[3]):$e[n]||"Normal")+"</span>"+(a==="acc"?" · "+b(ea(t[1])):"")+\'</p><p class="ficha">«\'+b(lr(a,e,t))+"»</p>",botones:[{txt:"Para qué sirve",cls:"azul",href:$surtido.ficha(a,e)},{txt:"Cerrar",cls:"gris"}]'),
    ('el buscador lleva a la ficha de cada accesorio',
     'K("acc",g,40)+"</td><td><b>"+b(m[0])+"</b><br>', 'K("acc",g,40)+\'</td><td><b><a href="\'+$surtido.ficha("acc",g)+\'">\'+b(m[0])+"</a></b><br>'),
    ('el buscador lleva a la ficha de cada comida',
     'K("com",g,40)+"</td><td><b>"+b(m[0])+\'</b></td>', 'K("com",g,40)+\'</td><td><b><a href="\'+$surtido.ficha("com",g)+\'">\'+b(m[0])+\'</a></b></td>'),
    ('el buscador lleva a la ficha de cada pincel',
     'K("pin",g,40)+"</td><td><b>"+b(m[0])+\'</b></td>', 'K("pin",g,40)+\'</td><td><b><a href="\'+$surtido.ficha("pin",g)+\'">\'+b(m[0])+\'</a></b></td>'),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def tierras_del_mapa(mapa: str) -> dict[str, str]:
    """``{tierra: cómo es}``, como lo dice la lista del mapa del mundo."""
    return {tierra or 'isla': que for tierra, que in _DE_LA_TIERRA.findall(mapa)}


def datos_de_la_biblia(sitio: Sitio) -> dict:
    """``{productos, piezas, giros, lugares, tierras}``: lo que lleva biblia.datos.js."""
    reparto, textos = reparto_de_hoy(sitio), dato('biblia')
    del_sitio = parches.lee_tabla(sitio.lee(sitio.unico('datos.[0-9a-f]*.js')), 'window.MDAT=')
    escenas = parches.lee_tabla(sitio.lee('lugares.js'), 'LUGARES = ')
    lugares = biblia.Lugares(reparto, del_sitio['tierras'], escenas, del_sitio['juegos'], textos, sitio.lee).todas()
    como_son = tierras_del_mapa(sitio.lee('mapa.html'))
    return {
        'productos': biblia.productos(reparto), 'piezas': biblia.piezas(reparto), 'giros': biblia.giros(reparto), 'lugares': lugares,
        'tierras': {tierra: como_son[tierra].rstrip('.') + '.' for tierra in del_sitio['tierras']},
    }


def pagina(sitio: Sitio) -> str:
    """biblia.html: el molde de una tienda con el contenido, la hoja y los guiones de la Biblia."""
    de_la_pagina = dato('biblia')['pagina']
    texto = paginas.con_titulo(sitio.lee(MOLDE), de_la_pagina['titulo'], de_la_pagina['descripcion'])
    texto = paginas.con_contenido(paginas.con_identidad(texto, 'biblia', ''), recurso(PAGINA))
    guiones = ''.join('<script src="%s"></script>\n' % guion for guion in GUIONES)
    texto = parches.reemplaza(texto, GUION_DEL_PORTAL, guiones + GUION_DEL_PORTAL)
    return parches.reemplaza(texto, '</head>', '<link rel="stylesheet" href="%s">\n</head>' % HOJA)


def con_la_puerta(portal: str) -> str:
    portal = parches.aplica_cambios(portal, EN_EL_PORTAL)
    return parches.pon_bloque_antes(portal, PRINCIPIO_DE_LA_API, BLOQUE, recurso('biblia.portal.js'))


def ejecuta(opciones) -> None:
    sitio, textos = Sitio(opciones.sitio), dato('biblia')
    datos = datos_de_la_biblia(sitio)
    sitio.escribe(DATOS, '/* Lo que la Biblia sabe de cada cosa. Lo escribe herramientas/surtido, paso «biblia». */\n'
                         '%s%s;\n' % (TABLA, parches.json_compacto(datos)))
    for archivo in (GUION, HOJA):
        sitio.escribe(archivo, recurso(archivo))
    sitio.escribe(PAGINA, pagina(sitio))
    cuantas = len(sitio.archivos('*.html')) - len(dato('paginas')['mudadas'])
    sitio.cambia('sitio.html', lambda mapa: _CUANTAS_PAGINAS.sub('Todas las páginas de Mitopía (%d)' % cuantas, mapa))
    sitio.cambia('portal.js', con_la_puerta)
    sitio.cambia(sitio.unico('catalogo.*.js'), lambda guion: catalogo.con_pagina(guion, PAGINA, textos['pagina']['titulo'], sin_acentos('%(titulo)s %(palabras)s' % textos['pagina'])))
    sitio.cambia(sitio.unico('datos.[0-9a-f]*.js'), lambda guion: catalogo.con_la_clave_de_la_copia(guion, dato('version')['version']))
    print('biblia: %d productos, %d lugares y %d tierras' % (len(datos['productos']), len(datos['lugares']), len(datos['tierras'])))
