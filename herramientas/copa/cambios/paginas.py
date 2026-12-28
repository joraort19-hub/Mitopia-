"""Las cinco páginas de la Copa: el Estadio, la Copa, los duelos en vivo, Los Diez y el Muro de Campeones.

Salen de una página que ya existe, que hace de molde (``datos/paginas.json``), con la hoja de los tesoros, la del tablero, la de la
Copa y el catálogo de objetos. Su contenido lo pinta su módulo de ``tesoros/copa/``. La sala del Duelo (``duelo.html``) recibe la
hoja del tablero y el camino al Estadio. Después se pone al día el mapa del sitio.
"""
import html

from comun import parches
from comun.sitio import Sitio
from pasos import mapa_del_sitio, paginas

from cambios import dato, recurso, sin_opciones
from cambios.modulos import EN_EL_SITIO

configura = sin_opciones

HOJA_DE_PIELES = '<link rel="stylesheet" href="pieles.css">'               # las de los objetos van después de esta
DE_LOS_TESOROS, DEL_TABLERO, DE_LA_COPA = ('<link rel="stylesheet" href="%s">' % hoja for hoja in ('tesoros/tesoros.css', 'tesoros/duelo.css', '%s/copa.css' % EN_EL_SITIO))
HOJAS = DE_LOS_TESOROS + DEL_TABLERO + DE_LA_COPA
GUION_DEL_PORTAL = '<script src="portal.js"></script>'                      # el catálogo va antes de este
PATRON_DEL_CATALOGO = 'datos-obj.*.js'
LA_SALA = 'duelo.html'
_EL_DUELO_EN_IR_A, AL_ESTADIO = '<a href="duelo.html" aria-current="page">Duelo de tesoros</a>', '<a href="estadio.html">Estadio de la Raíz</a>'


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
    for hoja_del_molde in (HOJAS, DE_LOS_TESOROS):
        pagina = pagina.replace(hoja_del_molde, '')
    pagina = parches.reemplaza(pagina, HOJA_DE_PIELES, HOJA_DE_PIELES + HOJAS)
    guion = '<script src="%s"></script>' % catalogo
    return pagina if guion in pagina else parches.reemplaza(pagina, GUION_DEL_PORTAL, guion + '\n' + GUION_DEL_PORTAL)


def en_la_sala_del_duelo(pagina: str) -> str:
    if DEL_TABLERO not in pagina:
        pagina = parches.reemplaza(pagina, DE_LOS_TESOROS, DE_LOS_TESOROS + DEL_TABLERO)
    return pagina if AL_ESTADIO in pagina else parches.reemplaza(pagina, _EL_DUELO_EN_IR_A, _EL_DUELO_EN_IR_A + AL_ESTADIO)


def ejecuta(opciones) -> None:
    sitio, de_las_paginas = Sitio(opciones.sitio), dato('paginas')
    catalogo, molde, plantilla = sitio.unico(PATRON_DEL_CATALOGO), sitio.lee(de_las_paginas['molde']), recurso('pagina.html')
    cambios = [(pagina['archivo'], sitio.escribe(pagina['archivo'], arma_la_pagina(molde, plantilla, pagina, de_las_paginas['ir_a'], catalogo)))
               for pagina in de_las_paginas['paginas']]
    cambios.append((LA_SALA, sitio.cambia(LA_SALA, en_la_sala_del_duelo)))
    cambios.append((mapa_del_sitio.PAGINA, mapa_del_sitio.al_dia(sitio)))
    cambiados = [archivo for archivo, cambio in cambios if cambio]
    print('paginas: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
