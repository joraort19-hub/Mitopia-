"""La carpeta ``sucesos/`` del sitio: cuál suceso sigue, su tarjeta y el mazo.

Copia ``recursos/sucesos/`` tal cual y arma ``mazo.js`` con ``datos/sucesos.json``. Se descarga aparte del portal, cuando la
página ya está lista. Se puede volver a correr.
"""
import json
import os

from comun.sitio import Sitio

from cambios import CARPETA, dato, recurso, sin_opciones

configura = sin_opciones

EN_EL_SITIO = 'sucesos'
GENERADO = '// ARCHIVO GENERADO por herramientas/sucesos (paso «modulos»): los sucesos se cambian en datos/sucesos.json.\n'


def los_archivos() -> dict[str, str]:
    """Lo que va en la carpeta del sitio: { nombre del archivo: contenido }."""
    archivos = {nombre: recurso('%s/%s' % (EN_EL_SITIO, nombre))
                for nombre in sorted(os.listdir(os.path.join(CARPETA, 'recursos', EN_EL_SITIO)))}
    renglones = ',\n'.join('  ' + json.dumps(suceso, ensure_ascii=False) for suceso in dato('sucesos'))
    archivos['mazo.js'] = '%sexport default [\n%s,\n];\n' % (GENERADO, renglones)
    return archivos


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.carpeta(EN_EL_SITIO)
    cambiados = [nombre for nombre, contenido in los_archivos().items() if sitio.escribe('%s/%s' % (EN_EL_SITIO, nombre), contenido)]
    print('modulos: %s' % (', '.join(cambiados) or 'todo estaba al día'))
