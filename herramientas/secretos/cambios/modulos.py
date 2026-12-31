"""Las historias, los módulos de los secretos y su bloque en el portal.

 1. Copia ``recursos/secretos/`` a la carpeta ``secretos/`` del sitio: las reglas, el mirador, el álbum, la repisa de
    los tesoros y la hoja de estilos. Van tal cual, legibles; cada página pide solo los suyos.
 2. Arma con los datos ``secretos/tablas.js`` (qué lugares hay, en qué página está cada uno, las tierras y el final de
    todo) y un ``secretos/historias/<tierra>.js`` por tierra, que se descarga al abrir un lugar de ella.
 3. Pone en el portal el bloque ``secretos`` (``portal/src/tesoros/secretos.js``) y suma los títulos de los secretos a la
    lista de títulos del jugador.

La página de cada lugar se lee de ``lugares.js`` y la de cada edificio del Centro, de las hojas del sitio: si uno se muda de
página, basta volver a correr este paso.
Se puede volver a correr: no duplica nada.

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio.
"""
import json
import os
import re

from comun import hojas, parches
from comun.sitio import Sitio

from cambios import CARPETA, CARPETA_EN_EL_SITIO, dato, las_historias

FUENTE_DE_LOS_MODULOS = os.path.join(CARPETA, 'recursos', CARPETA_EN_EL_SITIO)
# El Río y la Orilla no tienen página: su ilustración sale en una postal al tocarlos en el mapa del Centro.
POSTALES = {'isla-rio': 'isla.html?accion=manantial', 'isla-orilla-del-rio': 'isla.html?accion=playa'}
EDIFICIOS = {'tiendas': 'subastas.html'}             # los edificios cuya página no se llama como su clave

GENERADO = '// ARCHIVO GENERADO por herramientas/secretos (paso «modulos»): los textos se cambian en su carpeta datos/.\n'

_ARTICULO = re.compile(r'^(el|la|los|las) ')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _escrito(valor) -> str:
    return json.dumps(valor, ensure_ascii=False, indent=1)


def nombre_de(en_frase: str) -> str:
    """«las Casitas de los vecinos» → «Casitas de los vecinos». Si el artículo es parte del nombre, la historia trae su ``nombre``."""
    nombre = _ARTICULO.sub('', en_frase)
    return nombre[0].upper() + nombre[1:]


def paginas_de_los_lugares(sitio: Sitio) -> dict[str, str]:
    """La dirección de cada lugar: los edificios del Centro (la página o la hoja de su nombre), los vestidos con «?en=…» y las postales."""
    edificios = {hojas.clave_de(vista.direccion): vista.direccion for vista in hojas.vistas(sitio)}
    lugares = parches.lee_tabla(sitio.lee('lugares.js'), '  var LUGARES = ')
    return edificios | {clave: hojas.con_el_lugar(fila[0], clave) for clave, fila in lugares.items()} | POSTALES | EDIFICIOS


def las_tablas(paginas: dict[str, str]) -> str:
    """El contenido de secretos/tablas.js."""
    lugares = {
        clave: {'tierra': tierra, 'nombre': historia.get('nombre') or nombre_de(historia['lugar']), 'enFrase': historia['lugar'],
                'pagina': paginas[clave]}
        for tierra, historias in las_historias().items() for clave, historia in historias.items()}
    return (GENERADO + '\n// Cada tierra: el hilo de su historia, cómo termina, el tesoro que deja y el título que se gana.\n'
            'export const TIERRAS = %s;\n\n// Los lugares con secreto. `enFrase` es el nombre con su artículo.\nexport const LUGARES = %s;\n\n'
            '// Lo que se cuenta al completar las nueve tierras.\nexport const EPILOGO = %s;\n'
            % (_escrito(dato('tierras')), _escrito(lugares), _escrito(dato('epilogo'))))


def la_historia(historias: dict[str, dict]) -> str:
    """El contenido de secretos/historias/<tierra>.js."""
    return '%sexport default %s;\n' % (GENERADO, _escrito(historias))


def _los_archivos(sitio: Sitio) -> dict[str, str]:
    """Lo que va en la carpeta del sitio: { nombre del archivo: contenido }."""
    archivos = {}
    for nombre in sorted(os.listdir(FUENTE_DE_LOS_MODULOS)):
        with open(os.path.join(FUENTE_DE_LOS_MODULOS, nombre), encoding='utf-8') as fuente:
            archivos[nombre] = fuente.read()
    archivos['tablas.js'] = las_tablas(paginas_de_los_lugares(sitio))
    for tierra, historias in las_historias().items():
        archivos['historias/%s.js' % tierra] = la_historia(historias)
    return archivos


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.carpeta(CARPETA_EN_EL_SITIO + '/historias')
    cambiados = [archivo for archivo, cambio in (
        *((CARPETA_EN_EL_SITIO + '/' + nombre, sitio.escribe(CARPETA_EN_EL_SITIO + '/' + nombre, contenido))
          for nombre, contenido in _los_archivos(sitio).items()),
    ) if cambio]
    print('modulos: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
