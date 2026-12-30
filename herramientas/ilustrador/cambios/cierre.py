"""Cierre de la versión de los dibujos: noticia, versión en el pie y copia sin conexión. Siempre al final.

Usa los mismos pasos que el cierre de herramientas/paquetes (pasos/cierre.py), con la noticia y la versión de esta
carpeta (recursos/noticia.html y datos/version.json). Ahí mismo, «retratos_nuevos» dice si cambió el dibujo de alguna especie
o de algún pincel: entonces los retratos que cada navegador tiene guardados se vuelven a armar.
"""
from comun.sitio import Sitio
from pasos import cierre

from cambios import dato, recurso

configura = cierre.configura                      # las mismas opciones: --fecha y --hora de la noticia


def ejecuta(opciones) -> None:
    de_la_version = dato('version')
    noticia = cierre.llena_la_noticia(recurso('noticia.html'), de_la_version['version'], opciones.fecha, opciones.hora)
    huella = cierre.cierra(Sitio(opciones.sitio), de_la_version, noticia, de_la_version['retratos_nuevos'])
    print('cierre: v%s · huella %s' % (de_la_version['version'], huella))
