"""Cierre de la versión de los Anillos: noticia, versión en el pie y copia sin conexión. Siempre al final.

Usa los mismos pasos que el cierre de herramientas/paquetes (pasos/cierre.py), con la noticia y la versión de esta
carpeta (recursos/noticia.html y datos/version.json).

Esta versión estrena los Anillos: mientras sea la más nueva, cada vez que se cierra la agenda empieza de cero, para que el
primer capítulo abra el día en que de verdad se publica. Desde la siguiente, la agenda ya es de los jugadores y no se toca.
"""
import os

from comun.sitio import Sitio
from pasos import anillos, cierre

from cambios import dato, recurso

configura = cierre.configura                      # las mismas opciones: --fecha y --hora de la noticia


def ejecuta(opciones) -> None:
    sitio, de_la_version = Sitio(opciones.sitio), dato('version')
    version = de_la_version['version']
    if cierre.la_mas_alta(sitio, version) == version:
        for archivo in filter(sitio.existe, (anillos.ANILLOS, anillos.AGENDA)):
            os.remove(sitio.ruta(archivo))
    noticia = cierre.llena_la_noticia(recurso('noticia.html'), version, opciones.fecha, opciones.hora)
    huella = cierre.cierra(sitio, de_la_version, noticia, retratos_nuevos=False)
    print('cierre: v%s · huella %s' % (version, huella))
