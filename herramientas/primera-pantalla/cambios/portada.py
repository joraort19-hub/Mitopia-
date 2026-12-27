"""Portada «Hoy en Mitopía» (mejora 3) y el aviso opcional de la app instalada.

Al entrar con tu cuenta, lo primero de la portada es tu Mitpet en grande y tres tarjetas: lo que volvió, lo que te
espera y dónde te quedaste. El Heraldo queda un escalón abajo.

1. index.html: el hueco ``<section id="hoy" hidden>`` arriba de «Tu Heraldo de hoy», y debajo el de los destacados
   que se eligen desde el Centro de mando (``#destacados-hoy``; lo llena otro módulo, aquí solo se le da lugar y estilo).
2. portal.js: los bloques ``$hoyEnMitopia`` (recursos/portada.portal.js) y ``$avisosDeHoy`` (recursos/avisos.portal.js),
   y las misiones del día a la mano de la portada (``MITOPIA_V236.misiones``). La última Aventura abierta se anota
   con lo mirado (ver ``cambios/mirado.py``): no cuenta como avance para la nube.
3. Hoja de estilo: recursos/portada.css.
4. sw.js: el bloque que revisa lo pendiente y avisa (recursos/avisos.sw.js). Solo actúa si la persona encendió los
   avisos, y solo existe en la app instalada en Android (ver LEEME.md).
"""
from comun import parches
from comun.sitio import Sitio

from cambios import ANCLA_EN_EL_PORTAL, al_cargar, mirado, recurso

BLOQUE = 'portada'
BLOQUE_DE_AVISOS = 'avisos-de-hoy'
PORTADA = 'index.html'

# index.html: el hueco va entre estas marcas, justo antes de «Tu Heraldo de hoy».
ABRE_EL_HUECO = '<!--hoy-en-mitopia-->'
CIERRA_EL_HUECO = '<!--/hoy-en-mitopia-->'
EL_HERALDO = '<div class="caja heraldo-tuyo" id="heraldo-tuyo">'
DESTACADOS = '<div id="destacados-hoy"'

ARRANQUE = al_cargar('var portada=$hoyEnMitopia();portada.empieza();$avisosDeHoy(portada).empieza()')

CAMBIOS_EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('las misiones del día quedan a la mano de la portada',
     'muestra:function(){muestraAvisos()}};',
     'muestra:function(){muestraAvisos()},'
     # [{texto, icono, pagina, va, meta, premio, hecha}], en el orden de la página de misiones
     'misiones:function(){var m=m236(),mi=m.mis;return mi.l.map(function(l){var o=poolDe(l[0]);return o?{texto:textoMision(o,l[1]),'
     'icono:o[2],pagina:o[3],va:l[3]?l[1]:Math.max(0,Math.min(l[1],o[5](mi.b,m))),meta:l[1],premio:l[2],hecha:!!l[3]}:null})'
     '.filter(Boolean)}};'),
)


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


def cambia_el_portal(portal: str) -> str:
    codigo = recurso('portada.portal.js').rstrip('\n') + '\n' + recurso('avisos.portal.js').rstrip('\n') + '\n' + ARRANQUE
    portal = parches.pon_bloque_antes(portal, ANCLA_EN_EL_PORTAL, BLOQUE, codigo)
    return parches.aplica_cambios(portal, CAMBIOS_EN_EL_PORTAL)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    mirado.pon(sitio)
    sitio.cambia(PORTADA, pon_el_hueco)
    sitio.cambia('portal.js', cambia_el_portal)
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, BLOQUE, recurso('portada.css')))
    sitio.cambia('sw.js', lambda trabajador: parches.pon_bloque(trabajador, BLOQUE_DE_AVISOS, recurso('avisos.sw.js')))
    print('portada: listo')
