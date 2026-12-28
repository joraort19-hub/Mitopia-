"""Fechas y horas dichas igual en todo el sitio: «27 de diciembre, 7:12 a. m.» y, en las tablas, «27 dic, 7:12 a. m.».

Había siete formas distintas («27/12/2026», «2026-12-27 a las 07:12 HM», «19:12», «7:12 am»…). Ahora las arma una sola
función, ``MITOPIA_VOZ`` (``recursos/voz.pref.js``), que va en pref.js porque esa carga en todas las páginas antes que lo
demás. Las fechas de las noticias, que ya vienen escritas, las pone el cierre con ``comun.fechas``.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso

BLOQUE = 'voz'

CAMBIOS: dict[str, tuple[parches.Cambio, ...]] = {
    'plaza.js': (
        ('la hora de un mensaje', 'var h = new Date(); p.appendChild(el("time", null, ("0" + h.getHours()).slice(-2) + ":" + ("0" + h.getMinutes()).slice(-2)));',
         'p.appendChild(el("time", null, MITOPIA_VOZ.hora(new Date())));'),
    ),
    'jugadores.js': (
        ('desde cuándo juega', 'desde " + new Date(p.creado).toLocaleDateString("es-MX")', 'desde el " + MITOPIA_VOZ.dia(p.creado)'),
    ),
    'mando-nube.js': (
        ('lo de hace más de un mes', 'new Date(t).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" })', 'MITOPIA_VOZ.diaCorto(t)'),
        ('fecha y hora en las listas', 't ? new Date(t).toLocaleString("es-MX", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "—"',
         'MITOPIA_VOZ.enTabla(t) || "—"'),
    ),
    'mando-mundo.js': (
        ('la hora de México, escrita como las demás', 'hour: "numeric", minute: "2-digit" }); }',
         'hour: "numeric", minute: "2-digit" }).replace(/\\s?([ap])\\.\\s?m\\./, "\\u00a0$1.\\u00a0m."); }'),
    ),
    'pref.js': (
        ('hasta qué hora', 'd.toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" });', 'MITOPIA_VOZ.hora(d);'),
        ('hasta qué día', '" hasta el " + d.toLocaleDateString("es-MX", { day: "numeric", month: "long" }) + " a " + hora', '" hasta el " + MITOPIA_VOZ.dia(d) + " a " + hora'),
    ),
    'heraldo.js': (
        ('cuándo salió una noticia de JROV', '" el " + cuando.slice(0, 10) + " a las " + cuando.slice(11) + " HM"', '" el " + MITOPIA_VOZ.diaYHora(cuando)'),
    ),
}


def configura(argumentos) -> None:
    """No necesita opciones."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    for archivo, cambios in CAMBIOS.items():
        sitio.cambia(archivo, lambda contenido, cambios=cambios: parches.aplica_cambios(contenido, cambios))
    sitio.cambia('pref.js', lambda pref: parches.pon_bloque_antes(pref, '/* lugares */\n', BLOQUE, recurso('voz.pref.js')))
    print('fechas: %d formas distintas de decirlas, ahora una' % sum(map(len, CAMBIOS.values())))
