"""Lo que hace funcionar las hojas: qué página es esta (pref.js), quién pone la hoja (hojas.js), quién atiende las direcciones de
antes (404.html y sw.js) y cómo se ven las pestañas (hoja de estilo del portal)."""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso

_PRIMER_BLOQUE = '/* estados */\n'
_LLEVA = '<script src="direcciones.js" data-lleva></script>\n'
_EN_EL_404 = '<script src="pref.js"></script>\n'
_EMPIEZA_LA_NAVEGACION = " if(r.mode==='navigate'){"
_ATIENDE_LAS_DE_ANTES = ("/* v32.0 · una dirección de antes abre la de hoy sin preguntar a la red */\n"
                         " if(r.mode==='navigate'){const hoy=MITOPIA_MUDADA(r.url);if(hoy){e.respondWith(Response.redirect(hoy,302));return}\n  ")
_IMPORTA = "importScripts('direcciones.js');\n"
_ABRE_EL_TRABAJADOR = "const CACHE='mitopia-clasica-"


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _el_trabajador(guion: str) -> str:
    if _IMPORTA not in guion:
        guion = parches.reemplaza(guion, _ABRE_EL_TRABAJADOR, _IMPORTA + _ABRE_EL_TRABAJADOR)
        guion = parches.reemplaza(guion, _EMPIEZA_LA_NAVEGACION, _ATIENDE_LAS_DE_ANTES)
    return guion


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('pref.js', lambda pref: parches.pon_bloque_antes(pref, _PRIMER_BLOQUE, 'hojas', recurso('hojas.pref.js')))
    sitio.escribe('hojas.js', recurso('hojas.js'))
    sitio.cambia('404.html', lambda html: html if _LLEVA in html else parches.reemplaza(html, _EN_EL_404, _LLEVA + _EN_EL_404))
    sitio.cambia('sw.js', _el_trabajador)
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, 'hojas', recurso('hojas.css')))
    print('marco: listo')
