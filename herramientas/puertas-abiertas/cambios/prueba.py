"""La prueba con personas: la cinta y las preguntas de quien participa, y en el Centro de mando la invitación y las respuestas.

Lo que hace la página está en el portal (herramientas/portal/src/cuenta/prueba.js); quien guarda las respuestas es el servidor
(supabase/v33.0-puertas-abiertas.sql). Correr antes ``npm run arma`` en herramientas/portal.
"""
from pathlib import Path

from comun.parches import pon_bloque, reemplaza
from comun.sitio import Sitio

from cambios import CARPETA, recurso

GUION = 'mando-prueba.js'
_ANTES_DE = '<script src="mando-mundo.js"></script>'      # el primero de los que pone el paso «mando» del Centro, que los pone juntos


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _con_su_guion(pagina: str) -> str:
    suyo = '<script src="%s"></script>' % GUION
    return reemplaza(pagina.replace(suyo, ''), _ANTES_DE, suyo + _ANTES_DE)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    hoja = sitio.unico('portal.*.css')
    sitio.cambia(hoja, lambda estilos: pon_bloque(estilos, 'prueba con personas', recurso('prueba.css')))
    sitio.escribe(GUION, recurso(GUION))
    sitio.escribe('mando-salud.js', (Path(CARPETA).parent / 'centro/recursos/mando-salud.js').read_text(encoding='utf-8'))
    sitio.cambia('mando.html', _con_su_guion)
    print('prueba: %s, %s y mando.html' % (hoja, GUION))
