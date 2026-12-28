"""Las cuatro páginas de las pociones: el Caldero, el Pocionario, el Botiquín y la Consulta.

Salen de una página que ya existe, que hace de molde (``datos/paginas.json``), con la hoja de los tesoros, la de las pociones y el
catálogo de objetos. Su contenido lo pinta su módulo de ``tesoros/pociones/``. Después se pone al día el mapa del sitio.
"""
import html

from comun import parches
from comun.sitio import Sitio
from pasos import mapa_del_sitio, paginas

from cambios import dato, recurso, sin_opciones
from cambios.modulos import EN_EL_SITIO

configura = sin_opciones

HOJA_DE_PIELES = '<link rel="stylesheet" href="pieles.css">'               # las de los objetos van después de esta
HOJAS = ''.join('<link rel="stylesheet" href="%s">' % hoja for hoja in ('tesoros/tesoros.css', '%s/pociones.css' % EN_EL_SITIO))
GUION_DEL_PORTAL = '<script src="portal.js"></script>'                      # el catálogo va antes de este
PATRON_DEL_CATALOGO = 'datos-obj.*.js'


def _ir_a(enlaces: list, la_actual: str) -> str:
    return ''.join('<a href="%s"%s>%s</a>' % (archivo, ' aria-current="page"' if archivo == la_actual else '', html.escape(nombre))
                   for archivo, nombre in enlaces)


def arma_la_pagina(molde: str, plantilla: str, de_la_pagina: dict, ir_a: list, catalogo: str) -> str:
    vuelve, vuelve_nombre = de_la_pagina['vuelve']
    contenido = plantilla.format(
        titulo=html.escape(de_la_pagina['titulo']), descripcion=html.escape(de_la_pagina['descripcion']), tipo=de_la_pagina['tipo'],
        vuelve=vuelve, vuelve_nombre=html.escape(vuelve_nombre), ir_a=_ir_a(ir_a, de_la_pagina['archivo']))
    pagina = paginas.con_titulo(molde, de_la_pagina['titulo'], de_la_pagina['descripcion'])
    pagina = paginas.con_contenido(paginas.con_identidad(pagina, de_la_pagina['tipo'], ''), contenido)
    for hoja_del_molde in (HOJAS, '<link rel="stylesheet" href="tesoros/tesoros.css">'):
        pagina = pagina.replace(hoja_del_molde, '')
    pagina = parches.reemplaza(pagina, HOJA_DE_PIELES, HOJA_DE_PIELES + HOJAS)
    guion = '<script src="%s"></script>' % catalogo
    return pagina if guion in pagina else parches.reemplaza(pagina, GUION_DEL_PORTAL, guion + '\n' + GUION_DEL_PORTAL)


def ejecuta(opciones) -> None:
    sitio, de_las_paginas = Sitio(opciones.sitio), dato('paginas')
    catalogo, molde, plantilla = sitio.unico(PATRON_DEL_CATALOGO), sitio.lee(de_las_paginas['molde']), recurso('pagina.html')
    cambios = [(pagina['archivo'], sitio.escribe(pagina['archivo'], arma_la_pagina(molde, plantilla, pagina, de_las_paginas['ir_a'], catalogo)))
               for pagina in de_las_paginas['paginas']]
    cambios.append((mapa_del_sitio.PAGINA, mapa_del_sitio.al_dia(sitio)))
    cambiados = [archivo for archivo, cambio in cambios if cambio]
    print('paginas: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
