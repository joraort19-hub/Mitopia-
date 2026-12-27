"""Jugar de visita: quien todavía no tiene cuenta puede entrar al Salón de juegos y jugar.

Qué pasaba: ``juegos.html`` y cada ``juego-*.html`` mandaban a ``entrar.html`` a quien no tuviera cuenta, así que
un visitante nuevo no podía probar ni un juego antes de registrarse.

Qué se cambia en portal.js:
 1. El Salón de juegos y las páginas de juego entran a la lista de páginas que un visitante puede ver.
 2. Sin cuenta, esas dos páginas las atiende ``$visita`` (recursos/visita.portal.js): se juega con un Mitpet de
    muestra, no se guarda nada y la página invita a crear la cuenta. Con cuenta, todo sigue igual.
 3. La bienvenida de la portada ofrece «Prueba un juego» junto a «Crea tu cuenta gratis».

El Gran Tablero sigue pidiendo cuenta: su premio es el Cofre del Gran Árbol, que se abre una vez al día por cuenta.
El juego sabe que quien juega está de visita por el dato ``visita`` del mensaje «jugar» (juegos3d/src/main.js).
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso

# El bloque con $visita va al nivel principal de portal.js, justo antes de esta línea (igual que $menus).
ANCLA_EN_EL_PORTAL = 'window.MITOPIA_CLASICA={retrato:be,'

CAMBIOS_EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('páginas que se ven sin cuenta',
     'tiendas:1,records:1};function ee(){',
     'tiendas:1,records:1,juegos:1,juego:1};function ee(){'),
    ('página de un juego, de visita',
     'M.juego=function(){var a=p("#applet"),e=A;if(a){var t=3,',
     'M.juego=function(){var a=p("#applet"),e=A;if(a){if(!x){$visita().juego(a,e);return}var t=3,'),
    ('Salón de juegos, de visita',
     'M.juegos=function(){var a=c?c.clasico.premios[D()]||{}:{};',
     'M.juegos=function(){x||$visita().salon();var a=c?c.clasico.premios[D()]||{}:{};'),
    ('la bienvenida de la portada ofrece probar un juego',
     '<a class="btn verde-b chico" href="entrar.html">Crea tu cuenta gratis</a></div>\'',
     '<a class="btn verde-b chico" href="entrar.html">Crea tu cuenta gratis</a> '
     '<a class="btn azul chico" href="juegos.html">Prueba un juego</a></div>\''),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def cambia_el_portal(portal: str) -> str:
    portal = parches.pon_bloque_antes(portal, ANCLA_EN_EL_PORTAL, 'visita257', recurso('visita.portal.js'))
    return parches.aplica_cambios(portal, CAMBIOS_EN_EL_PORTAL)


def ejecuta(opciones) -> None:
    cambio = Sitio(opciones.sitio).cambia('portal.js', cambia_el_portal)
    print('visita: portal.js %s' % ('cambiado' if cambio else 'ya estaba al día'))
