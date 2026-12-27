"""El medidor del día: un solo tope para los Mitopuntos que pagan los juegos, siempre a la vista.

Antes cada juego pagaba 3 partidas al día (84 con la Escalada). Ahora todas las partidas del Salón y de la Escalada
llenan un mismo medidor: pagan mientras tenga lugar y, al llenarse, los juegos siguen dando récords, estrellas y
discos, pero ya no Mitopuntos. El tope y lo demás de la regla están en ``datos/medidor.json``; cambiarlos ahí y volver
a correr este paso basta: en el sitio el número lo dice un solo lugar, ``$topeDelDia`` de portal.js, y las páginas no
lo traen escrito.

Qué deja este paso en el sitio:
 1. portal.js: ``$topeDelDia``, ``$medidor`` y sus cuentas (recursos/medidor.portal.js); la página de un juego cobra
    el premio con él, le dice al juego cuánto queda y lo pinta; el Salón y las diarias lo muestran.
 2. La tira del medidor (recursos/tira.html) en el Salón de juegos y bajo el recuadro de cada juego que lo llena. El
    Gran Tablero no la lleva: su premio es el Cofre del día.
 3. Los textos que contaban la regla anterior: el Salón, la Escalada, las Aventuras, los juegos de cada tierra y la
    Ayuda, que además explica el medidor.
 4. La hoja de estilo: recursos/medidor.css.

El servidor no cambia: el medidor va en la partida guardada, como los Mitopuntos.

Va después de los pasos de la v26.0 y la v26.6: sus cambios parten del portal y de las páginas que dejaron.
"""
import re

from comun import parches
from comun.sitio import Sitio

from cambios import dato, recurso

# ---------- portal.js ----------

# El bloque con $medidor va al nivel principal de portal.js, justo antes de esta línea (igual que $escalada).
ANCLA_EN_EL_PORTAL = 'window.MITOPIA_CLASICA={retrato:be,'
HUECO_DE_LAS_REGLAS = '/*REGLAS_DEL_MEDIDOR*/null'

CAMBIOS_EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('página de un juego: «Hoy» y la tira muestran el medidor, no las partidas con premio',
     'var t=3,n=function(){return oe("premios")[e]|0},r=function(){wt("#premios-hoy",e==="tablero"?Tt():n()<t?'
     '"Te quedan <b>"+(t-n())+"</b> partidas con premio.":"Ya ganaste los premios de hoy. ¡Sigue jugando por diversión!");'
     'wt("#record",$talentos().recordDe(e))};r();',
     'var t=$medidor(),r=function(){e==="tablero"?wt("#premios-hoy",Tt()):t.juego();wt("#record",$talentos().recordDe(e))};r();'),
    ('el mensaje «jugar» dice cuánto le queda al medidor',
     'musica:c.music!==!1},$talentos().alJugar(i))),s.focus()}',
     'musica:c.music!==!1},$talentos().alJugar(i),t.alJugar())),s.focus()}'),
    # La Poción de la fortuna se retiró en la v24.4 con el Baúl de las Curiosidades: su doble premio ya no podía pasar.
    ('al terminar: ya no se cuentan las partidas con premio ni se busca la Poción de la fortuna',
     'kt();var f=n(),g=Math.max(0,Math.floor(+l.puntos||0)),m=l.mitopuntos!=null?de(Math.floor(+l.mitopuntos||0),0,6e4):'
     'de(Math.floor(+l.monedas||0)*100,0,6e4),y=[];(+(c.clasico.efectos||{}).doble||0)>Date.now()&&(m*=2,'
     'y.push("Poción de la fortuna: Mitopuntos dobles.")),c.stats.games=(c.stats.games|0)+1;',
     'kt();var g=Math.max(0,Math.floor(+l.puntos||0)),m=l.mitopuntos!=null?de(Math.floor(+l.mitopuntos||0),0,6e4):'
     'de(Math.floor(+l.monedas||0)*100,0,6e4),y=[];c.stats.games=(c.stats.games|0)+1;'),
    ('al terminar: el premio lo cobra el medidor',
     'L&&(j[e]={p:g,t:Date.now()}),f<t&&m>0?(oe("premios")[e]=f+1,c.coins+=m,fe(6,y),y.unshift("¡Bien jugado! Hiciste "+q(g)+'
     '" puntos y ganaste "+q(m)+" Mitopuntos.")):y.unshift(m>0?"Hiciste "+q(g)+" puntos. Hoy ya no hay premio en este juego.":'
     '"Hiciste "+q(g)+" puntos. Esta vez no hubo premio, pero tus partidas con premio de hoy siguen completas."),L&&g>0&&',
     'L&&(j[e]={p:g,t:Date.now()}),t.cobra(e,g,m,y),L&&g>0&&'),
    ('al terminar: el juego recibe lo que le queda al medidor',
     'Le(),se(y.join(" ")),r(),qe(),Wa(),ke()}}}),s.style.visibility="hidden"',
     'Le(),se(y.join(" ")),r(),t.avisa(s.contentWindow),qe(),Wa(),ke()}}}),s.style.visibility="hidden"'),
    ('Salón de juegos: el medidor y lo que cada juego pagó hoy',
     '$talentos().salon();var a=c?c.clasico.premios[D()]||{}:{};O(".premio-juego").forEach(function(e){var t=a[e.dataset.j]|0;'
     'e.textContent=x?t>=3?"✔ premios de hoy":3-t+" premios hoy":""})},',
     '$talentos().salon();$medidor().salon()},'),
    ('diarias: ya no se cuentan las partidas con premio',
     'r=e.premios[t]||{},o=0,i=Object.keys(e.explora[t]||{}).length;for(var s in r)o+=r[s];var u=[[',
     'i=Object.keys(e.explora[t]||{}).length,u=[['),
    ('diarias: el renglón de los juegos es el medidor',
     '["juegos.html","Juegos con premio","control",o>=84,o+"/84 partidas con premio"]',
     '$medidor().diaria()'),
)

# ---------- la tira ----------

ABRE_LA_TIRA = '<div class="medidor-dia"'
CIERRA_LO_PUESTO = '<!--/medidor268-->'
SALON = 'juegos.html'
ANTES_EN_EL_SALON = '<figure class="escena22">'          # la ilustración de la juguetería, que abre la página
PAGINAS_DE_JUEGO = 'juego-*.html'
SIN_MEDIDOR = ('juego-tablero.html',)                    # su premio es el Cofre del día, que no pasa por el medidor
# El pie del recuadro del juego («Mito3D · 70 segundos») y el cierre del recuadro: la tira va justo después.
_FIN_DEL_RECUADRO_DEL_JUEGO = re.compile(r'<div class="pie-applet">(?:<span>[^<]*</span>)+</div></div>')

# ---------- los textos ----------

ESCALADA = 'juego-escalada.html'
AVENTURAS = 'aventura-*.html'
AYUDA = 'ayuda.html'
TIERRAS = ('isla.html', 'ciudad-*.html')

# La frase que contaba la regla anterior y la que la cuenta ahora. Ninguna dice el tope: ese lo pinta el portal.
FRASE_DEL_SALON: parches.Cambio = (
    'Salón de juegos: el subtítulo',
    '<p>27 juegos en 3D · 3 partidas con premio en cada uno al día · y el Gran Tablero</p>',
    '<p>27 juegos en 3D que llenan tu medidor de hoy · y el Gran Tablero, con su Cofre aparte</p>')
FRASE_DE_LA_ESCALADA: parches.Cambio = (
    'la Escalada: cómo premia',
    'Tus puntos se vuelven Mitopuntos en tus partidas con premio del día, igual que en los demás juegos.',
    'Tus puntos se vuelven Mitopuntos mientras tu medidor de hoy tenga lugar, igual que en los demás juegos.')
FRASE_DE_UNA_AVENTURA: parches.Cambio = (
    'una Aventura: sus niveles no tocan el Salón',
    'Los niveles no gastan tus partidas con premio del Salón de juegos ni cambian tus récords.',
    'Los niveles no llenan tu medidor del Salón de juegos ni cambian tus récords.')
FRASE_DE_UNA_TIERRA: parches.Cambio = (
    'los juegos de una tierra: cómo premian',
    'Cada juego da premio en 3 partidas al día. <a href="juegos.html">',
    'Cada partida suma a tu medidor de hoy. <a href="juegos.html">')
FRASE_DE_LA_AYUDA: parches.Cambio = (
    'Ayuda: cómo se ganan Mitopuntos',
    '<p>Jugando (3 partidas con premio por juego al día), explorando las tierras,',
    '<p>Jugando (hasta llenar tu <a href="#medidor-de-hoy">medidor de hoy</a>), explorando las tierras,')

ABRE_LA_EXPLICACION = '<div class="caja" id="medidor-de-hoy">'
ANTES_EN_LA_AYUDA = '<div class="caja"><h2>¿Qué son las existencias?</h2>'    # la pregunta que sigue a «¿Cómo gano Mitopuntos?»


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


# ---------- textos ----------

def con_comas(numero: int) -> str:
    """«150000» → «150,000», como escribe los Mitopuntos el sitio."""
    return format(numero, ',')


def pon_la_frase(texto: str, frase: parches.Cambio) -> str:
    """Cambia la frase de la regla anterior por la nueva. Si ya estaba cambiada, no toca nada."""
    return parches.aplica_cambios(texto, (frase,))


def pon_la_explicacion(ayuda: str, explicacion: str) -> str:
    """Deja en la Ayuda la pregunta del medidor, después de «¿Cómo gano Mitopuntos?». Si ya estaba, la renueva."""
    ayuda = parches.quita_entre(ayuda, ABRE_LA_EXPLICACION, CIERRA_LO_PUESTO)
    return parches.reemplaza(ayuda, ANTES_EN_LA_AYUDA, explicacion.strip('\n') + ANTES_EN_LA_AYUDA)


# ---------- la tira ----------

def la_tira() -> str:
    """La tira del medidor como va en una página: vacía y escondida; el portal la llena."""
    return recurso('tira.html').strip('\n')


def pon_la_tira_en_el_salon(salon: str, tira: str) -> str:
    """Deja la tira arriba del Salón de juegos, antes de su ilustración. Si ya estaba, la renueva."""
    salon = parches.quita_entre(salon, ABRE_LA_TIRA, CIERRA_LO_PUESTO)
    return parches.reemplaza(salon, ANTES_EN_EL_SALON, tira + ANTES_EN_EL_SALON)


def pon_la_tira_bajo_el_juego(pagina: str, tira: str) -> str:
    """Deja la tira justo debajo del recuadro del juego. Si ya estaba, la renueva."""
    pagina = parches.quita_entre(pagina, ABRE_LA_TIRA, CIERRA_LO_PUESTO)
    recuadros = _FIN_DEL_RECUADRO_DEL_JUEGO.findall(pagina)
    if len(recuadros) != 1:
        raise parches.ParcheNoAplica('se esperaba un recuadro de juego y hay %d' % len(recuadros))
    return _FIN_DEL_RECUADRO_DEL_JUEGO.sub(lambda recuadro: recuadro.group(0) + tira, pagina)


# ---------- portal.js ----------

def cambia_el_portal(portal: str, reglas: dict) -> str:
    modulo = parches.reemplaza(recurso('medidor.portal.js'), HUECO_DE_LAS_REGLAS, parches.json_compacto(reglas))
    portal = parches.pon_bloque_antes(portal, ANCLA_EN_EL_PORTAL, 'medidor268', modulo)
    return parches.aplica_cambios(portal, CAMBIOS_EN_EL_PORTAL)


def paginas_con_medidor(sitio: Sitio) -> list[str]:
    """Las páginas de los juegos que llenan el medidor: los 27 del Salón y la Escalada."""
    return [pagina for pagina in sitio.archivos(PAGINAS_DE_JUEGO) if pagina not in SIN_MEDIDOR]


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    reglas, tira = dato('medidor'), la_tira()
    cambiados: list[str] = []

    def cambia(archivo: str, cambio) -> None:
        if sitio.cambia(archivo, cambio) and archivo not in cambiados:
            cambiados.append(archivo)

    cambia('portal.js', lambda portal: cambia_el_portal(portal, reglas))
    cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, 'medidor268', recurso('medidor.css')))

    cambia(SALON, lambda salon: pon_la_tira_en_el_salon(pon_la_frase(salon, FRASE_DEL_SALON), tira))
    con_medidor = paginas_con_medidor(sitio)
    for pagina in con_medidor:
        cambia(pagina, lambda juego: pon_la_tira_bajo_el_juego(juego, tira))

    cambia(ESCALADA, lambda escalada: pon_la_frase(escalada, FRASE_DE_LA_ESCALADA))
    for pagina in sitio.archivos(AVENTURAS):
        cambia(pagina, lambda aventura: pon_la_frase(aventura, FRASE_DE_UNA_AVENTURA))
    for patron in TIERRAS:
        for pagina in sitio.archivos(patron):
            cambia(pagina, lambda tierra: pon_la_frase(tierra, FRASE_DE_UNA_TIERRA))
    cambia(AYUDA, lambda ayuda: pon_la_explicacion(pon_la_frase(ayuda, FRASE_DE_LA_AYUDA), recurso('ayuda.html')))

    print('medidor: tope de %s Mitopuntos al día; la tira en el Salón y en %d juegos; %d archivos cambiados%s'
          % (con_comas(reglas['tope']), len(con_medidor), len(cambiados),
             ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
