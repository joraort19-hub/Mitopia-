"""Los temas del portal: seis, terminados también por dentro.

1. pref.js: el bloque «temas» (``recursos/temas.pref.js``) tiene la única lista de temas y dice cuál toca. Quien tenía elegido uno
   que salió queda como quien no ha elegido: ve el principal, sin que haya que tocar lo que guardó.
2. mando-nube.js: el Centro de mando ofrece los temas de esa misma lista.
3. pieles.css, la hoja del portal e img/pieles/: se retiran los colores, las reglas y los dibujos de los temas que salieron. Se suman
   los colores de adentro de Bosque dorado y de Navidad nevada, y los colores y el telón de los temas pintados pieza por pieza; lo
   demás de esos temas lo escribe herramientas/ilustrador (paso «temas»).

La v27.7 quitó «Principal». La v32.0 quitó Aurora, Real, Clásico, Nochebuena y Casita de jengibre: JROV pidió quedarse con seis
(30-dic-2026). El servidor deja de aceptarlos con ``supabase/v32.0-temas.sql``.

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio.
"""
import os
import re

from comun import parches
from comun.sitio import Sitio

from cambios import recurso

RETIRADOS = ('principal', 'aurora', 'real', 'clasico', 'nochebuena', 'jengibre')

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


# ------------------------------------------------------------------------------------------------ las hojas de estilo
_DE_UN_RETIRADO = re.compile(r'\[data-piel=(?:%s)\]' % '|'.join(RETIRADOS))
_REGLA = re.compile(r'([^{}]*)\{([^{}]*)\}\n?')
_COMAS = re.compile(r',(?![^()]*\))')              # las que separan selectores, no las de «:is(…)»


def sin_los_retirados(css: str) -> str:
    """El css sin los selectores de los temas que salieron; una regla que se queda sin ninguno se va entera.

    «:not([data-piel=clasico])» quería decir «con tema», que ahora es siempre: queda «:root», que pesa lo mismo.
    """
    css = css.replace(':not([data-piel=clasico])', ':root')

    def regla(hallazgo: re.Match) -> str:
        antes, cuerpo = hallazgo.groups()
        if not _DE_UN_RETIRADO.search(antes):
            return hallazgo.group(0)
        comentarios = ''.join(re.findall(r'\s*/\*.*?\*/\s*', antes, re.S))
        quedan = [uno.strip() for uno in _COMAS.split(re.sub(r'/\*.*?\*/', '', antes, flags=re.S)) if not _DE_UN_RETIRADO.search(uno)]
        if not quedan:
            return comentarios
        sangria = re.match(r'\s*', antes).group(0)
        return '%s%s{%s}%s' % (comentarios or sangria, ','.join(quedan), cuerpo, '\n' if hallazgo.group(0).endswith('\n') else '')
    return _REGLA.sub(regla, css)


def cambia_pieles(texto: str) -> str:
    texto = parches.pon_bloque(sin_los_retirados(texto), 'piezas', recurso('piezas.pieles.css'))
    return parches.pon_bloque(texto, 'por dentro', recurso('interior.pieles.css'))


# ------------------------------------------------------------------------------------------------ img/pieles/
def quita_los_dibujos(sitio: Sitio) -> int:
    """Borra los dibujos de los temas retirados y dice cuántos quitó. Las maquetas de JROV siguen en los archivos del proyecto."""
    sobran = [archivo for tema in RETIRADOS
              for archivo in sitio.archivos('img/pieles/%s-*.webp' % tema) + sitio.archivos('img/pieles/vista-%s*.webp' % tema)]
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
    sitio.cambia(sitio.unico('portal.*.css'), sin_los_retirados)
    print('temas: una sola lista, en pref.js; %d dibujos de temas retirados fuera' % quita_los_dibujos(sitio))
