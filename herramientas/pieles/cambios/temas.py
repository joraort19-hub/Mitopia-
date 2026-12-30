"""Bosque dorado pasa a ser el tema principal y sale el que abría antes, «Principal» (pedido de JROV, 27-dic-2026).

1. pref.js: el bloque «temas» (``recursos/temas.pref.js``) tiene la única lista de temas y dice cuál toca. Quien tenía
   elegido el que sale queda como quien no ha elegido: ve el principal, sin que haya que tocar lo que guardó.
2. El portal: el selector y Ajustes usan esa lista en lugar de su propia copia. Quitar «por temporada» deja a la persona
   sin elección (el principal) en vez de elegirle uno.
3. mando-nube.js: el Centro de mando ofrece los temas de esa misma lista.
4. pieles.css e img/pieles/: se retiran los colores y los dibujos del tema que sale. Se suman los colores y el telón de los
   temas pintados pieza por pieza; lo demás de esos temas lo escribe herramientas/ilustrador (paso «temas»).

Supabase no cambia: el servidor sigue aceptando la clave retirada, pero ya nada la manda, y si llegara, el portal pinta el
principal.

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio.
"""
import os
import re

from comun import parches
from comun.sitio import Sitio

from cambios import recurso

RETIRADO = 'principal'

# ------------------------------------------------------------------------------------------------ pref.js
_DE_ANTES_EN_PREF = ('/* v23.0 · tema del portal antes de dibujar */\n', '})();\n')
_ANCLA_EN_PREF = '/* lugares */\n'


def cambia_pref(texto: str) -> str:
    return parches.pon_bloque_antes(parches.quita_entre(texto, *_DE_ANTES_EN_PREF), _ANCLA_EN_PREF, 'temas',
                                    recurso('temas.pref.js'))


# ------------------------------------------------------------------------------------------------ mando-nube.js
CAMBIOS_EN_EL_MANDO: tuple[parches.Cambio, ...] = (
    ('los temas que se ofrecen',
     'var TEMAS = [["principal", "Principal"], ["bosque", "Bosque dorado"], ["aurora", "Aurora"], ["real", "Real"], '
     '["nevada", "Navidad nevada"], ["nochebuena", "Nochebuena"], ["jengibre", "Casita de jengibre"], ["clasico", "Clásico"], '
     '["auto", "Por temporada"]];',
     'var TEMAS = window.MITOPIA_TEMAS.LISTA.concat([["auto", "Por temporada"]]);     /* la lista está en pref.js */'),
    ('sin tema para todos',
     '"Ahora no hay tema para todos: cada quien ve el que eligió (o el Principal)."',
     '"Ahora no hay tema para todos: cada quien ve el que eligió, y quien no ha elegido, el principal (" + nombreTema(window.MITOPIA_TEMAS.PRINCIPAL) + ")."'),
)


# ------------------------------------------------------------------------------------------------ pieles.css
_COLORES = re.compile(r'html\[data-piel=%s\]\{[^}]*\}\n' % RETIRADO)


def cambia_pieles(texto: str) -> str:
    return parches.pon_bloque(_COLORES.sub('', texto), 'piezas', recurso('piezas.pieles.css'))


# ------------------------------------------------------------------------------------------------ img/pieles/
def quita_los_dibujos(sitio: Sitio) -> int:
    """Borra los dibujos del tema retirado y dice cuántos quitó."""
    sobran = sitio.archivos('img/pieles/%s-*.webp' % RETIRADO) + sitio.archivos('img/pieles/vista-%s*.webp' % RETIRADO)
    for archivo in sobran:
        os.remove(sitio.ruta(archivo))
    return len(sobran)


def configura(argumentos) -> None:
    """No tiene opciones propias."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('pref.js', cambia_pref)
    sitio.cambia('mando-nube.js', lambda codigo: parches.aplica_cambios(codigo, CAMBIOS_EN_EL_MANDO))
    sitio.cambia('pieles.css', cambia_pieles)
    print('temas: una sola lista, en pref.js; %d dibujos del tema retirado fuera' % quita_los_dibujos(sitio))
