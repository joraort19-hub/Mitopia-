"""Cierre de la versión: noticia, versión en el pie y copia sin conexión. Siempre al final.

Usa los mismos pasos que el cierre de herramientas/paquetes (pasos/cierre.py), con la noticia y la versión de esta
carpeta (recursos/noticia.html y datos/version.json). A la copia sin conexión entran los estandartes del tema principal,
que es el que ve quien no ha elegido; los del tema retirado salen solos porque ya no existen.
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
