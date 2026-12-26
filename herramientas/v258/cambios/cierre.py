"""Cierre de la v25.8: noticia, versión en el pie y copia sin conexión. Siempre al final.

Usa los mismos pasos que el cierre de herramientas/paquetes (pasos/cierre.py), con la noticia y la versión de esta
carpeta (recursos/noticia.html y datos/version.json).

La clave de los retratos guardados no cambia: esta versión no toca los dibujos con los que se arman.

El manifiesto de la copia sin conexión se pone al día solo (datos/version.json, «al_manifiesto»): entran los
archivos recién compilados de juegos3d/ y salen los de la compilación anterior, y entran las piezas del teatro de
papel (img/teatro/trineo/), el relieve y las zonas de los mapas (img/vivo/) y mapa-vivo.js.
"""
from comun.sitio import Sitio
from pasos import cierre

from cambios import dato, recurso

configura = cierre.configura                      # las mismas opciones: --fecha y --hora de la noticia


def ejecuta(opciones) -> None:
    de_la_version = dato('version')
    noticia = cierre.llena_la_noticia(recurso('noticia.html'), de_la_version['version'], opciones.fecha, opciones.hora)
    huella = cierre.cierra(Sitio(opciones.sitio), de_la_version, noticia, retratos_nuevos=False)
    print('cierre: v%s · huella %s' % (de_la_version['version'], huella))
