"""El Aviso de privacidad, los Términos de uso y la página para familias (P1, P3 y P16).

Qué deja este paso en el sitio:
 1. ``privacidad.html``, ``terminos.html`` y ``ayuda.html?hoja=familias``, con el contenido de ``recursos/`` y los datos de
    ``datos/responsable.json``. Comparten la hoja de estilo ``confianza.css``.
 2. acerca.html: de quién es cada cosa y la privacidad en corto.
 3. pieles.css: con «Alto contraste», los botones de color y los textos de noche se leen, también en estas páginas.

Los enlaces que llevan a ellas se escriben en cada página; los del pie y del menú, en ``herramientas/hojas``.
"""
from comun import hojas, parches
from comun.sitio import Sitio
from pasos import paginas

from cambios import recurso
from cambios.responsable import con_sus_datos

ACERCA = 'acerca.html'
HOJA = 'confianza.css'
PAGINAS = {'privacidad.html': 'privacidad.html', 'terminos.html': 'terminos.html', 'ayuda.html?hoja=familias': 'familias.html'}   # {dirección: su texto en recursos/}

_ABRE_LA_PRIVACIDAD, _ABRE_LOS_CREDITOS = '<div class="caja" id=privacidad>', '<div class="caja" id=creditos>'


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def en_acerca(contenido: str) -> str:
    """Acerca de Mitopía termina con de quién es cada cosa y la privacidad en corto, con el enlace al Aviso completo."""
    contenido = parches.sustituye_entre(contenido, _ABRE_LOS_CREDITOS, _ABRE_LA_PRIVACIDAD, recurso('creditos.html').strip())
    return contenido.partition(_ABRE_LA_PRIVACIDAD)[0] + _ABRE_LA_PRIVACIDAD + recurso('privacidad-en-corto.html').strip()


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.escribe(HOJA, recurso(HOJA))
    hojas.cambia(sitio, ACERCA, en_acerca)
    for direccion, texto in PAGINAS.items():
        paginas.pon(sitio, direccion, con_sus_datos(recurso(texto)))
    sitio.cambia('pieles.css', lambda hoja: parches.pon_bloque(hoja, 'contraste', recurso('contraste.pieles.css')))
    print('paginas: %s' % ', '.join(PAGINAS))
