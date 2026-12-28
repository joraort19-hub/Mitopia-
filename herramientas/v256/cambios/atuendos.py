"""Los Mitpets ya no se visten: la ropa y los objetos quedan como piezas para comerciar e intercambiar.

Qué pidió JROV (25-dic-2026): quitar la opción de probar ropa y objetos en los Mitpets, porque se veían mal y no
se logró ajustarlos a los diseños. Quedan solo como artículos para comerciar e intercambiar; por ahora los
Mitpets se personalizan nada más con pinceles.

Qué se cambia:
 1. Retratos: todo dibujo de una criatura se pide al motor sin accesorios, venga de donde venga (la partida, otra
    jugadora, una estatua). La regla vive en una sola función de portal.js. Al cargar la partida, lo que alguna
    criatura llevara puesto se suelta: las piezas nunca salieron de la lista de accesorios («owned»), así que
    nadie pierde nada. Lo que se publica en línea y lo que llega de otras jugadoras tampoco lleva nada puesto.
 2. El Vestidor desaparece: su página, su código (poner y quitar, el espejo, «antes y después», el conjunto de
    tres piezas, los avisos de la v24.9) y sus reglas de estilo.
 3. Todo lo que mandaba al Vestidor: menú, tiras «Ir a», perfil de la criatura, mochila, ventana de «¡Comprado!»,
    Gran Colección, guía, mapa del sitio y botones de noticias viejas. La Sastrería de Tuercas (Caldera de
    Engranes) abre ahora la Boutique.
 4. Textos que invitaban a vestir a la criatura, y el encargo de Pelusi, que pedía ponerle accesorios: ahora pide
    reunirlos (si no, ya no se podría terminar).
 5. El almacén deja de esconder «lo que tu criatura lleva puesto».

Lo que no se toca: el motor de dibujo (motor/) conserva su código de atuendos y el arte por capas sigue en img/;
ya nadie los pide. JROV dijo «por ahora»: si los atuendos vuelven, se deshace el punto 1 y se repone el Vestidor.
"""
import os

from comun import parches
from comun.sitio import Sitio

from cambios import Cambio, aplica, dato, quita_lo_que_sobra

# ---------------------------------------------------------------- lo que se publica en línea

# en-linea.js y plaza.js limpian cada criatura que sale a la nube o llega de ella: ya no copian lo puesto.
COPIA_DE_LO_PUESTO = ('    if (p.acc && typeof p.acc === "object") HUECOS.forEach(function (h) { if (typeof p.acc[h] === '
                      '"string" && RE_ID.test(p.acc[h])) o.acc[h] = p.acc[h]; });\n')
SIN_COPIA_DE_LO_PUESTO = '    /* v25.6: los Mitpets ya no llevan nada puesto; «acc» viaja siempre vacío */\n'
RANURAS = '["cabeza", "cara", "cuello", "espalda", "mano", "pies", "aura", "ropa"]'

CAMBIOS_EN_EN_LINEA: tuple[Cambio, ...] = (
    ('la criatura publicada no lleva nada puesto', COPIA_DE_LO_PUESTO, SIN_COPIA_DE_LO_PUESTO),
    ('lista de ranuras, que ya nadie usa',
     'RE_COL = /^#[0-9a-fA-F]{3,8}$/, HUECOS = %s;' % RANURAS, 'RE_COL = /^#[0-9a-fA-F]{3,8}$/;'),
)
CAMBIOS_EN_LA_PLAZA: tuple[Cambio, ...] = (
    ('las criaturas de la Plaza no llevan nada puesto', COPIA_DE_LO_PUESTO, SIN_COPIA_DE_LO_PUESTO),
)
RANURAS_EN_LA_PLAZA = '  var HUECOS = %s;\n' % RANURAS       # la lista de ranuras, que ya nadie usa

# ---------------------------------------------------------------- páginas, menú y lugares

PAGINA_DEL_VESTIDOR = 'vestidor.html'
ENLACE_EN_IR_A = '<a href="vestidor.html">Vestidor</a>'
RENGLON_DEL_MAPA_DEL_SITIO = '<li>%s</li>' % ENLACE_EN_IR_A
BOTON_DE_NOTICIA = '<p><a class="btn verde-b" href="vestidor.html">👒 Ir al Vestidor</a></p>'
PAGINAS_CON_NOTICIAS = ('index.html', 'noticias.html')
ENTRADA_DEL_MENU = ('<a href=\\"vestidor.html\\"><i class=\\"ic ic-percha\\" aria-hidden=\\"true\\"></i>'
                    'Vestidor</a>')

CAMBIOS_EN_LA_GUIA: tuple[Cambio, ...] = (
    ('primeros pasos: pintar, ya no vestir',
     '<li>Viste a tu criatura en el <a href="vestidor.html">Vestidor</a> y píntala en la '
     '<a href="fuente.html">Piscina Arcoíris</a>.</li>',
     '<li>Pinta a tu criatura en la <a href="fuente.html">Piscina Arcoíris</a> con tus pinceles mágicos.</li>'),
)

# La Sastrería de Tuercas abría el Vestidor; como las demás tiendas de ropa de las tierras, ahora abre la Boutique.
SASTRERIA = 'caldera-sastreria-de-tuercas'
VECES_EN_EL_MAPA = 2            # el mapa de Caldera trae cada letrero en sus dos tamaños
CAMBIOS_EN_CALDERA: tuple[Cambio, ...] = (
    ('lista de zonas bajo el mapa',
     '<a href="vestidor.html?en=%s">Sastrería de Tuercas <small>(vestidor)</small></a>' % SASTRERIA,
     '<a href="boutique.html?en=%s">Sastrería de Tuercas <small>(boutique)</small></a>' % SASTRERIA),
)
LETRERO_DE_ANTES = 'href="vestidor.html?en=%s" alt="Sastrería de Tuercas · vestidor"' % SASTRERIA
LETRERO_NUEVO = 'href="boutique.html?en=%s" alt="Sastrería de Tuercas · boutique"' % SASTRERIA
# La frase nueva del anfitrión también está en herramientas/paquetes/datos/lugares.json («frases»), para que
# volver a generar lugares.js con «integra.py lugares» dé este mismo resultado.
CAMBIOS_EN_LUGARES: tuple[Cambio, ...] = (
    ('página que viste la Sastrería', '"%s":["vestidor.html",' % SASTRERIA, '"%s":["boutique.html",' % SASTRERIA),
    ('lo que dice el Maestro Puntada',
     '["Maestro Puntada","zarpon","Pruébate lo que quieras, sin prisa."]',
     '["Maestro Puntada","zarpon","Telas finas y piezas de colección: mira sin prisa."]'),
)

CAMBIOS_EN_LA_HOJA: tuple[Cambio, ...] = (
    ('comentario de la sección',
     '/* 183 · bazar con alfombras y tapices; 190 · vestidor; 194 · el Gran Árbol por dentro */',
     '/* 183 · bazar con alfombras y tapices; 194 · el Gran Árbol por dentro */'),
)
CAMBIOS_EN_LA_HOJA_DE_EXTRAS: tuple[Cambio, ...] = (
    ('comentario de la sexta capa', 'enciclopedia en cartas, bazar, vestidor, Gran Árbol --- */',
     'enciclopedia en cartas, bazar, Gran Árbol --- */'),
)

def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def cambia_el_mapa_de_caldera(pagina: str) -> str:
    pagina = aplica(pagina, CAMBIOS_EN_CALDERA)
    return parches.reemplaza(pagina, LETRERO_DE_ANTES, LETRERO_NUEVO, VECES_EN_EL_MAPA)


def quita_los_enlaces_de_las_paginas(sitio: Sitio) -> None:
    # Primero las páginas donde el enlace va dentro de un renglón propio; después, la tira «Ir a» de las demás.
    sitio.cambia('sitio.html', lambda pagina: quita_lo_que_sobra(pagina, [RENGLON_DEL_MAPA_DEL_SITIO]))
    sitio.cambia('guia.html', lambda pagina: aplica(pagina, CAMBIOS_EN_LA_GUIA))
    for pagina in sitio.archivos('*.html'):
        sitio.cambia(pagina, lambda html: quita_lo_que_sobra(html, [ENLACE_EN_IR_A]))
    for pagina in PAGINAS_CON_NOTICIAS:
        sitio.cambia(pagina, lambda html: html.replace(BOTON_DE_NOTICIA, ''))
    sitio.cambia('ciudad-caldera.html', cambia_el_mapa_de_caldera)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    if sitio.existe(PAGINA_DEL_VESTIDOR):
        os.remove(sitio.ruta(PAGINA_DEL_VESTIDOR))
    sitio.cambia('en-linea.js', lambda guion: aplica(guion, CAMBIOS_EN_EN_LINEA))
    sitio.cambia('plaza.js', lambda guion: quita_lo_que_sobra(aplica(guion, CAMBIOS_EN_LA_PLAZA),
                                                              [RANURAS_EN_LA_PLAZA]))
    sitio.cambia(sitio.unico('marco.*.js'), lambda marco: quita_lo_que_sobra(marco, [ENTRADA_DEL_MENU]))
    sitio.cambia('lugares.js', lambda lugares: aplica(lugares, CAMBIOS_EN_LUGARES))
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: aplica(
        quita_lo_que_sobra(hoja, dato('estilos_del_vestidor')['portal.*.css']), CAMBIOS_EN_LA_HOJA))
    sitio.cambia(sitio.unico('extras.*.css'), lambda hoja: aplica(hoja, CAMBIOS_EN_LA_HOJA_DE_EXTRAS))
    quita_los_enlaces_de_las_paginas(sitio)
    print('atuendos: listo')
