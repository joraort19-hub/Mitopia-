"""La tabla de correcciones (``datos/correcciones.json``) en todo el sitio y en lo que lo arma.

Corrige lo que se lee en las páginas y los guiones, y también en los recursos y las tablas de las herramientas con las que
se vuelven a armar, para que correr otra vez uno de sus pasos no regrese el texto de antes. Al final, «Qué hay de nuevo» repite lo
que ahora dicen las noticias. Cómo se separa lo que se lee del código: ``reglas/textos.py``. Se puede correr las veces que haga
falta: lo corregido ya no cambia.

Cambian nombres del catálogo, así que cambia también la clave de la copia que cada navegador guarda de él.
"""
from comun import catalogo
from comun.sitio import SE_COMPILAN, Sitio
from pasos import heraldo

from cambios import dato
from reglas import correcciones
from reglas.textos import del_archivo

DEL_SITIO = ('*.html', '*.js', 'tesoros/*.js', 'secretos/**/*.js', 'sucesos/*.js')
# De dónde salen los archivos del sitio que se arman solos.
DE_LAS_HERRAMIENTAS = tuple(
    'herramientas/%s/%s' % (herramienta, archivos)
    for herramienta in ('avisos-y-errores', 'centro', 'confianza', 'paquetes', 'pieles', 'primera-pantalla', 'secretos', 'surtido', 'tesoros', 'v265',
                        'v256', 'v257', 'v259', 'v260', 'v266', 'v268', 'pastel-gigante', 'paisaje-sonoro', 'juegos3d')
    for archivos in ('recursos/**/*.js', 'recursos/**/*.html', 'datos/**/*.json', 'src/**/*.js')) + ('portal/src/**/*.js', 'portal/src/**/*.json')
# Lo que se arma solo sale de su fuente, que sí se corrige; novedades.html se arma con las noticias y los datos de
# herramientas/paquetes; cruce.json dice qué dibujo es cada archivo que entregó JROV, con el nombre que traía.
APARTE = (*SE_COMPILAN, 'sw.js', 'novedades.html', 'herramientas/paquetes/datos/cruce.json')
# Lo que cuenta la historia del sitio, y hasta qué versión: conserva los nombres de entonces.
HISTORIA = {'herramientas/paquetes/datos/versiones-anteriores.json': (22, 1)}


def los_archivos(sitio: Sitio) -> list[str]:
    """Todos los que tienen algo que se lee."""
    return sorted({archivo for patron in DEL_SITIO + DE_LAS_HERRAMIENTAS for archivo in sitio.archivos(patron)} - set(APARTE))


def corregido(archivo: str, contenido: str, tabla: list[correcciones.Correccion]) -> str:
    return correcciones.corrige(archivo, contenido, del_archivo(archivo, contenido), tabla, HISTORIA.get(archivo, correcciones.HOY))


def configura(argumentos) -> None:
    """No necesita opciones."""


def ejecuta(opciones) -> None:
    sitio, tabla = Sitio(opciones.sitio), correcciones.lee(dato('correcciones'))
    cambiados = [archivo for archivo in los_archivos(sitio) if sitio.cambia(
        archivo, lambda contenido, archivo=archivo: corregido(archivo, contenido, tabla))]
    sitio.cambia(sitio.unico('datos.[0-9a-f]*.js'), lambda datos: catalogo.con_la_clave_de_la_copia(datos, dato('version')['version']))
    if heraldo.lo_tiene(sitio):
        heraldo.al_dia(sitio)
    print('textos: %d correcciones · %s' % (len(tabla), 'archivos cambiados: ' + ', '.join(cambiados) if cambiados else 'todo estaba al día'))
