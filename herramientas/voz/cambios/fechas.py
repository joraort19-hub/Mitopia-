"""Fechas y horas dichas igual en todo el sitio: «27 de diciembre, 7:12 a. m.» y, en las tablas, «27 dic, 7:12 a. m.».

Había siete formas distintas («27/12/2026», «2026-12-27 a las 07:12 HM», «19:12», «7:12 am»…). Ahora las arma una sola
función, ``MITOPIA_VOZ`` (``recursos/voz.pref.js``), que va en pref.js porque esa carga en todas las páginas antes que lo
demás. Las fechas de las noticias, que ya vienen escritas, las pone el cierre con ``comun.fechas``.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso

BLOQUE = 'voz'
_CORTA_VIEJA = '.toLocaleString("es-MX",{dateStyle:"short",timeStyle:"short"})'

CAMBIOS: dict[str, tuple[parches.Cambio, ...]] = {
    'portal.js': (
        ('movimientos del banco', 'new Date(r.t)' + _CORTA_VIEJA, 'MITOPIA_VOZ.enTabla(r.t)'),
        ('ventas de tu tienda', 'new Date(t.t)' + _CORTA_VIEJA, 'MITOPIA_VOZ.enTabla(t.t)'),
        ('visitas, en la administración', '"</td><td><small>"+new Date(n.t)' + _CORTA_VIEJA, '"</td><td><small>"+MITOPIA_VOZ.enTabla(n.t)'),
        ('el libro de visitas', '"<br><small>"+new Date(n.t)' + _CORTA_VIEJA, '"<br><small>"+MITOPIA_VOZ.diaYHora(n.t)'),
        ('la última copia', 'new Date(t.ult).toLocaleString("es-MX")', 'MITOPIA_VOZ.diaYHora(t.ult)'),
        ('cuándo ganaste un avatar', '"Ganado el "+new Date(e[n[0]]).toLocaleDateString("es-MX")', '"Lo ganaste el "+MITOPIA_VOZ.dia(e[n[0]])'),
        ('los récords', 'new Date(u[1].t).toLocaleDateString("es-MX")', 'MITOPIA_VOZ.diaCorto(u[1].t)'),
        ('cuentas de este dispositivo', 'new Date(r.creado||0).toLocaleDateString("es-MX")', 'MITOPIA_VOZ.diaCorto(r.creado||0)'),
        ('el reloj', '(d<12?" am":" pm")+" HM"', 'MITOPIA_VOZ.mitadDelDia(d)'),
        ('el diario de tu Mitpet, en su perfil', '"<p><b>"+b(j[0])+"</b> "', '"<p><b>"+MITOPIA_VOZ.dia(j[0])+"</b> "'),
        ('el diario de tu Mitpet, en la Biblioteca', '"<p><b>"+b(E[0])+"</b> "', '"<p><b>"+MITOPIA_VOZ.dia(E[0])+"</b> "'),
        ('cuándo llegó una carta', '"</b> · "+b(ca.d)+"</summary>', '"</b> · "+MITOPIA_VOZ.dia(ca.d)+"</summary>'),
        ('cuándo encontraste un brillo escondido', '<small class="nota">(\'+b(d)+")</small>', '<small class="nota">(\'+MITOPIA_VOZ.dia(d)+")</small>'),
        ('la hora de un mensaje', 'var d=new Date(s);return d.toLocaleTimeString("es-MX",{hour:"numeric",minute:"2-digit"})', 'return MITOPIA_VOZ.hora(s)'),
        ('hasta cuándo dura una pausa',
         '<b>\'+b(new Date(d.hasta).toLocaleString("es-MX",{weekday:"long",day:"numeric",month:"long",hour:"numeric",minute:"2-digit"}))+"</b>.</p>"',
         '<b>\'+b(MITOPIA_VOZ.diaYHora(d.hasta))+"</b></p>"'),
        ('hasta cuándo dura el tema de un evento',
         'new Date(g.hasta).toLocaleString("es-MX",{day:"numeric",month:"long",hour:"numeric",minute:"2-digit"}).replace(/\\.$/,""):"")+". Lo que elijas',
         'MITOPIA_VOZ.diaYHora(g.hasta):".")+" Lo que elijas'),
        ('hora dorada, en la lista de tierras', '">"+pad(hd)+":00 a "+pad(hd+1)+":00"+(ya?" · <b>¡ahora!',
         '">"+$deHoraAHora(hd)+(ya?" · <b>¡ahora!'),
        ('hora dorada, en cada tierra', '<b>"+pad(hd)+":00 a "+pad(hd+1)+":00</b>"', '<b>"+$deHoraAHora(hd)+"</b>"'),
        ('de qué hora a qué hora', 'var enHora=function(k)',
         'var $deHoraAHora=function(desde){var aLas=function(hora){return MITOPIA_VOZ.hora(new Date().setHours(hora,0,0,0))};'
         'return aLas(desde)+" a "+aLas(desde+1)};\nvar enHora=function(k)'),
    ),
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
