"""Los dibujos aprobados en el Centro de mando toman su lugar en todas las páginas, sin esperar a otra versión.

Qué deja este paso en el sitio:
 1. pref.js: el bloque ``recursos/dibujos.pref.js`` (``MITOPIA_DIBUJOS``), que cambia cada archivo por su dibujo aprobado.
 2. En la política de seguridad de cada página, permiso para mostrar imágenes de la nube de Mitopía y de ninguna otra parte
    (la dirección sale de ``social-config.js``).

La lista de aprobados llega con ``mundo_vigente`` (``supabase/v28.4.2-taller.sql``).
"""
import re

from comun import parches
from comun.sitio import Sitio

from cambios import recurso, sin_opciones

configura = sin_opciones

_NUBE = re.compile(r'\burl:\s*"(https://[a-z0-9]+\.supabase\.co)"')
_IMAGENES = re.compile(r"img-src 'self' data: blob:(?: https://[a-z0-9]+\.supabase\.co)?;")


def la_nube(sitio: Sitio) -> str:
    hallada = _NUBE.search(sitio.lee('social-config.js'))
    if not hallada:
        raise parches.ParcheNoAplica('social-config.js no dice cuál es la nube de Mitopía')
    return hallada.group(1)


def con_permiso(html: str, nube: str) -> str:
    return _IMAGENES.sub("img-src 'self' data: blob: %s;" % nube, html, count=1)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    nube = la_nube(sitio)
    sitio.cambia('pref.js', lambda texto: parches.pon_bloque(texto, 'dibujos', recurso('dibujos.pref.js')))
    paginas = [pagina for pagina in sitio.archivos('*.html') if _IMAGENES.search(sitio.lee(pagina))]
    for pagina in paginas:
        sitio.cambia(pagina, lambda html: con_permiso(html, nube))
    print('dibujos: %d páginas pueden mostrar los aprobados' % len(paginas))
