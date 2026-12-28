"""Las historias y los módulos de los Anillos.

 1. Copia ``recursos/anillos/`` a la carpeta ``anillos/`` del sitio: las reglas, el tronco, las pestañas, lo que va en los
    mapas y en los lugares, y la hoja de estilos. Van tal cual, legibles; cada página pide solo los suyos.
 2. Arma con los datos un ``misterios/<capítulo>.js`` por capítulo y un ``rumores/<paquete>.js`` por paquete, que se
    descargan al hacer falta; sus índices; ``leyendas.js`` y ``sucesos.js``.
 3. Pone al corriente ``anillos.js``, ``agenda.js`` y ``lugares.js`` (``pasos/anillos.py``, lo mismo que corre cada cierre).

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio. Se puede volver a correr.
"""
import json
import os

from comun.sitio import Sitio
from pasos import anillos

from cambios import CARPETA, CARPETA_EN_EL_SITIO, dato
from cambios.revisa import revisa

FUENTE_DE_LOS_MODULOS = os.path.join(CARPETA, 'recursos', CARPETA_EN_EL_SITIO)
GENERADO = '// ARCHIVO GENERADO por herramientas/anillos (paso «modulos»): los textos se cambian en su carpeta datos/.\n'
SAGA = {'titulo': 'El undécimo asiento',
        'entrada': 'El misterio más viejo de Mitopía, contado por Rulito mientras lo averigua contigo.'}


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _escrito(valor) -> str:
    return json.dumps(valor, ensure_ascii=False, indent=1)


def el_indice_del_misterio(capitulos: list[dict]) -> str:
    """Lo que hace falta saber de cada capítulo antes de abrirlo: cómo se llama, su gancho y dónde están sus huellas."""
    indice = [{'id': capitulo['id'], 'titulo': capitulo['titulo'], 'gancho': capitulo['gancho'],
               'pistas': [{'id': pista['id'], 'lugar': pista['lugar']} for pista in capitulo['pistas']]} for capitulo in capitulos]
    return '%sexport const SAGA = %s;\n\nexport const CAPITULOS = %s;\n' % (GENERADO, _escrito(SAGA), _escrito(indice))


def el_indice_de_los_rumores(paquetes: list[dict]) -> str:
    """Qué rumores trae cada paquete, en el orden en que abren."""
    return '%sexport const PAQUETES = %s;\n' % (
        GENERADO, json.dumps({paquete['id']: [rumor['id'] for rumor in paquete['rumores']] for paquete in paquetes}))


def los_archivos() -> dict[str, str]:
    """Lo que va en la carpeta del sitio: { nombre del archivo: contenido }."""
    archivos = {}
    for nombre in sorted(os.listdir(FUENTE_DE_LOS_MODULOS)):
        with open(os.path.join(FUENTE_DE_LOS_MODULOS, nombre), encoding='utf-8') as fuente:
            archivos[nombre] = fuente.read()
    capitulos, paquetes = dato('misterios'), dato('rumores')
    archivos['misterios/indice.js'] = el_indice_del_misterio(capitulos)
    archivos['rumores/indice.js'] = el_indice_de_los_rumores(paquetes)
    for carpeta, piezas in (('misterios', capitulos), ('rumores', paquetes)):
        for pieza in piezas:
            archivos['%s/%s.js' % (carpeta, pieza['id'])] = '%sexport default %s;\n' % (GENERADO, _escrito(pieza))
    archivos['leyendas.js'] = '%sexport const LEYENDAS = %s;\n' % (GENERADO, _escrito(dato('leyendas')))
    archivos['sucesos.js'] = '%sexport default %s;\n' % (GENERADO, _escrito(dato('vida')))
    return archivos


def ejecuta(opciones) -> None:
    males = revisa()
    if males:
        raise SystemExit('modulos: los textos no cuadran (paso «revisa»): ' + '; '.join(males))
    sitio = Sitio(opciones.sitio)
    for carpeta in ('', '/misterios', '/rumores'):
        sitio.carpeta(CARPETA_EN_EL_SITIO + carpeta)
    cambiados = [nombre for nombre, contenido in los_archivos().items() if sitio.escribe(CARPETA_EN_EL_SITIO + '/' + nombre, contenido)]
    print('modulos: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
    print(anillos.dilo(anillos.al_dia(sitio)))
