"""Cierre: noticia, versión en el pie y copia sin conexión. Siempre al final.

Usa los mismos pasos que el cierre de herramientas/paquetes (pasos/cierre.py), con la noticia y la versión de esta
carpeta. Como ya existe novedades.html, ese cierre también deja al día El Heraldo por meses y la lista de versiones.

Al terminar dice qué datos del responsable (``datos/responsable.json``) siguen sin darse: las páginas se leen completas
sin ellos, pero la ley los pide y conviene que no se olviden.

La clave de los retratos guardados no cambia: esta versión no toca los dibujos con los que se arman.
"""
from comun.sitio import Sitio
from pasos import cierre

from cambios import dato, recurso
from cambios.responsable import lo_que_falta

configura = cierre.configura                      # las mismas opciones: --fecha y --hora de la noticia


def ejecuta(opciones) -> None:
    de_la_version = dato('version')
    noticia = cierre.llena_la_noticia(recurso('noticia.html'), de_la_version['version'], opciones.fecha, opciones.hora)
    huella = cierre.cierra(Sitio(opciones.sitio), de_la_version, noticia, retratos_nuevos=False)
    print('cierre: v%s · huella %s' % (de_la_version['version'], huella))
    faltan = lo_que_falta(dato('responsable'))
    if faltan:
        print('ojo: el Aviso de privacidad todavía no dice %s del responsable' % ', '.join(faltan))
