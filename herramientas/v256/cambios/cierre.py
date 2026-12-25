"""Cierre de la v25.6: noticia, versión en el pie y copia sin conexión. Siempre al final.

Usa los mismos pasos que el cierre de herramientas/paquetes (pasos/cierre.py), con la noticia y la versión de esta
carpeta (recursos/noticia.html y datos/version.json).

La clave de los retratos guardados no cambia: esta versión no trae dibujos nuevos, y la clave de cada retrato ya
incluye lo que la criatura lleva puesto, así que una criatura que estaba vestida se vuelve a dibujar sola, sin nada.

El manifiesto de la copia sin conexión se pone al día solo: salen el Vestidor y los dibujos borrados, y cambia la
huella de cada archivo tocado.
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
