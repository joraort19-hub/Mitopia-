"""Cierre: noticia, versión en el pie y copia sin conexión. Siempre al final.

Usa los mismos pasos que el cierre de herramientas/paquetes (pasos/cierre.py), con la noticia y la versión de esta
carpeta. Como ya existe novedades.html, ese cierre también deja al día El Heraldo por meses y la lista de versiones.

Se niega a cerrar mientras falte un dato obligatorio del responsable (``datos/responsable.json``) o si alguna página
legal todavía enseña un hueco: un Aviso de privacidad sin quien responda no se puede publicar.

La clave de los retratos guardados no cambia: esta versión no toca los dibujos con los que se arman.
"""
from comun.sitio import Sitio
from pasos import cierre

from cambios import dato, recurso
from cambios.paginas import PAGINAS
from cambios.responsable import FALTA, lo_que_falta

configura = cierre.configura                      # las mismas opciones: --fecha y --hora de la noticia


class FaltaElResponsable(SystemExit):
    """No se puede cerrar: el Aviso de privacidad no dice quién responde."""


def comprueba_al_responsable(sitio: Sitio, responsable: dict) -> None:
    """Pasa solo si están los datos obligatorios y las páginas ya los llevan escritos."""
    faltan = lo_que_falta(responsable)
    if faltan:
        raise FaltaElResponsable('cierre: falta %s en datos/responsable.json' % ' y '.join(faltan))
    con_huecos = [pagina.archivo for pagina in PAGINAS if FALTA in sitio.lee(pagina.archivo)]
    if con_huecos:
        raise FaltaElResponsable('cierre: %s con huecos; corre otra vez el paso «paginas»' % ', '.join(con_huecos))


def cierra(sitio: Sitio, responsable: dict, fecha: str, hora: str) -> str:
    """Cierra la versión y devuelve su huella."""
    comprueba_al_responsable(sitio, responsable)
    de_la_version = dato('version')
    noticia = cierre.llena_la_noticia(recurso('noticia.html'), de_la_version['version'], fecha, hora)
    return cierre.cierra(sitio, de_la_version, noticia, retratos_nuevos=False)


def ejecuta(opciones) -> None:
    huella = cierra(Sitio(opciones.sitio), dato('responsable'), opciones.fecha, opciones.hora)
    print('cierre: v%s · huella %s' % (dato('version')['version'], huella))
