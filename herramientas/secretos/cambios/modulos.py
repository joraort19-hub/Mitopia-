"""Las historias, los módulos de los secretos y su bloque en portal.js.

 1. Copia ``recursos/secretos/`` a la carpeta ``secretos/`` del sitio: las reglas, el mirador, el álbum, la repisa del
    Cuarto y la hoja de estilos. Van tal cual, legibles; cada página pide solo los suyos.
 2. Arma con los datos ``secretos/tablas.js`` (qué lugares hay, en qué página está cada uno, las tierras y el final de
    todo) y un ``secretos/historias/<tierra>.js`` por tierra, que se descarga al abrir un lugar de ella.
 3. Pone en portal.js el bloque ``secretos`` (``recursos/arranque.portal.js``) y suma los títulos de los secretos a la
    lista de títulos del jugador.

La página de cada lugar se lee de ``lugares.js``: si un lugar se muda de página, basta volver a correr este paso.
Se puede volver a correr: no duplica nada.
"""
import json
import os
import re

from comun import parches
from comun.sitio import Sitio

from cambios import CARPETA, CARPETA_EN_EL_SITIO, dato, las_historias, recurso

FUENTE_DE_LOS_MODULOS = os.path.join(CARPETA, 'recursos', CARPETA_EN_EL_SITIO)
CENTRO = 'isla'
# El Río y la Orilla no tienen página: su ilustración sale en una postal al tocarlos en el mapa del Centro.
POSTALES = {'isla-rio': 'isla.html?accion=manantial', 'isla-orilla-del-rio': 'isla.html?accion=playa'}

GENERADO = '// ARCHIVO GENERADO por herramientas/secretos (paso «modulos»): los textos se cambian en su carpeta datos/.\n'

BLOQUE = 'secretos'
# El bloque va al nivel principal de portal.js, antes de la línea que pone en marcha el paisaje sonoro: así empieza
# después de que el portal pintó la página.
ANCLA_EN_EL_PORTAL = '(function(a){z.readyState==="loading"?z.addEventListener("DOMContentLoaded",a):a()})(function(){try{var paisaje=$paisaje();'
EDIFICIOS_EN_EL_BLOQUE = 'var $SECRETOS_EDIFICIOS = {};                  // el paso «modulos» escribe aquí la tabla'
TITULOS_EN_EL_BLOQUE = 'var $SECRETOS_TITULOS = {};                    // el paso «modulos» escribe aquí la tabla'

CAMBIOS_EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('los títulos que se ganan con los secretos, en la lista de títulos',
     'm.mis.fin&&L.push("Guardián del Gran Árbol");CT.forEach',
     'm.mis.fin&&L.push("Guardián del Gran Árbol");L=L.concat($titulosDeSecretos());CT.forEach'),
    ('y Mundo vivo dice que también se ganan así',
     'resolviendo el misterio del Gran Árbol o completando niveles de la Gran Colección.',
     'resolviendo el misterio del Gran Árbol, completando la historia de una tierra en el Álbum de secretos o completando '
     'niveles de la Gran Colección.'),
)
_ARTICULO = re.compile(r'^(el|la|los|las) ')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _escrito(valor) -> str:
    return json.dumps(valor, ensure_ascii=False, indent=1)


def nombre_de(en_frase: str) -> str:
    """«las Casitas de los vecinos» → «Casitas de los vecinos»."""
    nombre = _ARTICULO.sub('', en_frase)
    return nombre[0].upper() + nombre[1:]


def paginas_de_los_lugares(lugares_js: str) -> dict[str, str]:
    """La dirección de cada lugar vestido con «?en=…», según la tabla de lugares.js."""
    lugares = parches.lee_tabla(lugares_js, '  var LUGARES = ')
    return {clave: '%s?en=%s' % (fila[0], clave) for clave, fila in lugares.items()} | POSTALES


def las_tablas(paginas: dict[str, str]) -> str:
    """El contenido de secretos/tablas.js."""
    lugares = {
        clave: {'tierra': tierra, 'nombre': nombre_de(historia['lugar']), 'enFrase': historia['lugar'],
                'pagina': paginas.get(clave, clave + '.html')}
        for tierra, historias in las_historias().items() for clave, historia in historias.items()}
    return (GENERADO + '\n// Cada tierra: el hilo de su historia, cómo termina, el tesoro que deja y el título que se gana.\n'
            'export const TIERRAS = %s;\n\n// Los lugares con secreto. `enFrase` es el nombre con su artículo.\nexport const LUGARES = %s;\n\n'
            '// Lo que se cuenta al completar las nueve tierras.\nexport const EPILOGO = %s;\n'
            % (_escrito(dato('tierras')), _escrito(lugares), _escrito(dato('epilogo'))))


def la_historia(historias: dict[str, dict]) -> str:
    """El contenido de secretos/historias/<tierra>.js."""
    return '%sexport default %s;\n' % (GENERADO, _escrito(historias))


def el_bloque() -> str:
    """El bloque del portal con sus dos tablas: los edificios del Centro con ilustración y los títulos."""
    edificios = {clave: 1 for clave in las_historias()[CENTRO] if not clave.startswith(CENTRO + '-')}
    titulos = {tierra: datos['titulo'] for tierra, datos in dato('tierras').items()} | {'fin': dato('epilogo')['tituloDelJugador']}
    bloque = recurso('arranque.portal.js')
    bloque = parches.reemplaza(bloque, EDIFICIOS_EN_EL_BLOQUE, 'var $SECRETOS_EDIFICIOS = %s;' % parches.json_compacto(edificios))
    return parches.reemplaza(bloque, TITULOS_EN_EL_BLOQUE, 'var $SECRETOS_TITULOS = %s;' % parches.json_compacto(titulos))


def cambia_el_portal(portal: str) -> str:
    portal = parches.pon_bloque_antes(portal, ANCLA_EN_EL_PORTAL, BLOQUE, el_bloque())
    return parches.aplica_cambios(portal, CAMBIOS_EN_EL_PORTAL)


def _los_archivos(sitio: Sitio) -> dict[str, str]:
    """Lo que va en la carpeta del sitio: { nombre del archivo: contenido }."""
    archivos = {}
    for nombre in sorted(os.listdir(FUENTE_DE_LOS_MODULOS)):
        with open(os.path.join(FUENTE_DE_LOS_MODULOS, nombre), encoding='utf-8') as fuente:
            archivos[nombre] = fuente.read()
    archivos['tablas.js'] = las_tablas(paginas_de_los_lugares(sitio.lee('lugares.js')))
    for tierra, historias in las_historias().items():
        archivos['historias/%s.js' % tierra] = la_historia(historias)
    return archivos


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.carpeta(CARPETA_EN_EL_SITIO + '/historias')
    cambiados = [archivo for archivo, cambio in (
        *((CARPETA_EN_EL_SITIO + '/' + nombre, sitio.escribe(CARPETA_EN_EL_SITIO + '/' + nombre, contenido))
          for nombre, contenido in _los_archivos(sitio).items()),
        ('portal.js', sitio.cambia('portal.js', cambia_el_portal)),
    ) if cambio]
    print('modulos: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
