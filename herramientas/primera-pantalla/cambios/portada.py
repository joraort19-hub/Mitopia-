"""Portada «Hoy en Mitopía» (mejora 3) y el aviso opcional de la app instalada.

Al entrar con tu cuenta, lo primero de la portada es tu Mitpet en grande y tres tarjetas: lo que volvió, lo que te
espera y dónde te quedaste. El Heraldo queda un escalón abajo.

1. index.html: el hueco ``<section id="hoy" hidden>`` arriba de «Tu Heraldo de hoy», y debajo el de los destacados
   que se eligen desde el Centro de mando (``#destacados-hoy``; lo llena otro módulo, aquí solo se le da lugar y estilo).
2. El portal: los bloques ``$hoyEnMitopia`` y ``$avisosDeHoy`` (herramientas/portal/src/portada/hoy.js),
   y las misiones del día a la mano de la portada (``MITOPIA_V236.misiones``). La última Aventura abierta se anota
   con lo mirado (ver ``cambios/mirado.py``): no cuenta como avance para la nube.
3. Hoja de estilo: recursos/portada.css.
4. sw.js: el bloque que revisa lo pendiente y avisa (recursos/avisos.sw.js). Solo actúa si la persona encendió los
   avisos, y solo existe en la app instalada en Android (ver LEEME.md).

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import mirado, recurso

BLOQUE = 'portada'
BLOQUE_DE_AVISOS = 'avisos-de-hoy'
PORTADA = 'index.html'

# index.html: el hueco va entre estas marcas, justo antes de «Tu Heraldo de hoy».
ABRE_EL_HUECO = '<!--hoy-en-mitopia-->'
CIERRA_EL_HUECO = '<!--/hoy-en-mitopia-->'
EL_HERALDO = '<div class="caja heraldo-tuyo" id="heraldo-tuyo">'
DESTACADOS = '<div id="destacados-hoy"'

def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def pon_el_hueco(pagina: str) -> str:
    """La portada con el hueco de «Hoy en Mitopía» y, si nadie lo puso ya, el de los destacados."""
    pagina = parches.quita_entre(pagina, ABRE_EL_HUECO, CIERRA_EL_HUECO)
    hueco = recurso('portada.html').strip()
    antes_de = DESTACADOS          # si otro módulo ya puso sus destacados, «Hoy en Mitopía» va justo arriba
    if DESTACADOS not in pagina:
        hueco += recurso('portada.destacados.html').strip()
        antes_de = EL_HERALDO
    return parches.reemplaza(pagina, antes_de, ABRE_EL_HUECO + hueco + CIERRA_EL_HUECO + antes_de)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    mirado.pon(sitio)
    sitio.cambia(PORTADA, pon_el_hueco)
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, BLOQUE, recurso('portada.css')))
    sitio.cambia('sw.js', lambda trabajador: parches.pon_bloque(trabajador, BLOQUE_DE_AVISOS, recurso('avisos.sw.js')))
    print('portada: listo')
