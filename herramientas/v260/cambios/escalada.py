"""La Escalada del Gran Árbol en el portal: su página, su recuadro en el Salón, su portada y la tabla del día.

La Escalada es el reto del día: se sube el Gran Árbol piso por piso, cada piso es uno de los juegos del Salón en
versión relámpago, y todos reciben la misma escalada. El juego vive en ``herramientas/juegos3d`` (``src/escalada/``);
para el portal es un juego más, así que casi todo lo hace lo que ya había: abrirlo, premiarlo y guardar su récord.

Qué deja este paso en el sitio:
 1. La portada (``img/juegos/escalada*.webp``, en los tamaños de las demás portadas): una franja de la ilustración
    del interior del Gran Árbol que ya estaba en el sitio. No es un dibujo nuevo.
 2. ``juego-escalada.html``: una página de juego de la Isla sirve de molde (de ahí salen el marco, las hojas de
    estilo y los guiones, con sus huellas) y el contenido es ``recursos/pagina.html``.
 3. El recuadro del reto del día en el Salón de juegos (``juegos.html``), después del Gran Tablero.
 4. La Escalada en la lista de juegos del sitio (``datos.*.js``): con eso tiene rótulo en su página y sale en el
    Salón de la fama de este dispositivo, en el mundial y en el Centro de mando.
 5. ``$escalada`` (recursos/escalada.portal.js) en portal.js: la tabla del día. Además, el Gran Tablero y la
    Escalada dejan de contar como juegos del Salón en el logro «Juega los 27 juegos» y en el resumen de la partida.
 6. ``en-linea.js``: al terminar, la escalada se manda al servidor con su registro de pisos, no con sus puntos.

Las reglas del servidor están en ``supabase/v26.0-escalada.sql``. Van primero: hasta que estén aplicadas, las
escaladas no se anotan y la tabla del día no carga (el juego sí se puede jugar).

Este paso va después del de la v25.9: sus cambios a portal.js parten de los de esa versión.
"""
import html

from comun import imagenes, parches
from comun.sitio import Sitio
from pasos import portadas

from cambios import recurso

JUEGO = 'escalada'
TITULO = 'La Escalada del Gran Árbol'
DESCRIPCION = 'El reto del día de Mitopía: sube el Gran Árbol piso por piso'

# ---------- la portada ----------

ILUSTRACION = 'img/arbol-dentro-2x.webp'       # el interior del Gran Árbol, 1280 × 1720
# La franja de la ilustración que se ve en la portada: los dos pisos de arriba, con la escalera entre ellos.
FRANJA_DE_LA_PORTADA = (0, 300, 1280, 1020)    # izquierda, arriba, derecha y abajo, en px; mide 16:9

# ---------- la página ----------

PAGINA = 'juego-%s.html' % JUEGO
MOLDE_DE_LA_PAGINA = 'juego-vuelohada.html'    # una página de juego de la Isla
ANTES_DEL_CONTENIDO = '<div id="aviso" class="aviso" role="status" hidden></div>\n'
DESPUES_DEL_CONTENIDO = '\n</main>'
HUECO_DE_LA_PORTADA = '<!--portada-->'
BOTON_DE_JUGAR = '<p><button id="jugar" class="verde-b grande">▶ ¡Jugar!</button></p>'

# ---------- el Salón de juegos ----------

ABRE_EL_RECUADRO = '<div class="caja destacado-escalada">'
CIERRA_EL_RECUADRO = '<!--/escalada260-->'
DESPUES_DEL_RECUADRO = '<p class="centro nota tal-leyenda">'   # la leyenda de los talentos, que sigue al Gran Tablero

# ---------- la lista de juegos del sitio (datos.*.js) ----------

EN_LA_LISTA_DE_JUEGOS: parches.Cambio = (
    'la Escalada entra a la lista de juegos, en la Isla',
    '"tablero":["El Gran Tablero","isla"]},"tierras":',
    '"tablero":["El Gran Tablero","isla"],"%s":[%s,"isla"]},"tierras":' % (JUEGO, parches.json_compacto(TITULO)))

# ---------- portal.js ----------

# El bloque con $escalada va al nivel principal de portal.js, justo antes de esta línea (igual que $talentos).
ANCLA_EN_EL_PORTAL = 'window.MITOPIA_CLASICA={retrato:be,'

CAMBIOS_EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('página de un juego: la tabla del día de la Escalada, con cuenta o de visita',
     'if(a){if(!x){$visita().juego(a,e);return}$talentos().juego(e);',
     'if(a){$escalada().pagina(e);if(!x){$visita().juego(a,e);return}$talentos().juego(e);'),
    # Cada juego da 3 partidas con premio al día: eran 27 juegos (81) y con la Escalada son 28 (84).
    ('diarias: la Escalada también da partidas con premio',
     'o>=81,o+"/81 partidas con premio"',
     'o>=84,o+"/84 partidas con premio"'),
    ('logros: el Gran Tablero y la Escalada no cuentan como juegos del Salón',
     'n=Object.keys(a.records||{}).length;return[["Primer hogar"',
     'n=$juegosDelSalonCon(a.records);return[["Primer hogar"'),
    ('resumen de la partida: «récord en N de 27 juegos» cuenta solo los del Salón',
     'var i=Object.keys(e.records||{}).length;i&&r.push("Llevas récord en <b>"',
     'var i=$juegosDelSalonCon(e.records);i&&r.push("Llevas récord en <b>"'),
)

# ---------- en-linea.js ----------

CAMBIOS_EN_LINEA: tuple[parches.Cambio, ...] = (
    # El servidor repite la escalada con su registro y saca él los puntos: los que diga el juego no se mandan.
    ('una escalada se registra con su registro de pisos',
     'return cliente.rpc("registrar_record", { p_sesion: id, p_puntos: pts, p_talento: typeof d.talento === "string" ? d.talento : "" })'
     '.then(function (r) { emite("record", r.data); });',
     'var anota = juego === "escalada" ? cliente.rpc("escalada_registrar", { p_sesion: id, p_registro: d.escalada && d.escalada.registro })\n'
     '            : cliente.rpc("registrar_record", { p_sesion: id, p_puntos: pts, p_talento: typeof d.talento === "string" ? d.talento : "" });\n'
     '          return anota.then(function (r) { emite("record", r.data); });'),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


# ---------- la portada ----------

def exporta_la_portada(sitio: Sitio) -> list[str]:
    """Recorta la portada de la ilustración del árbol y la deja en los tamaños de las portadas. Devuelve los archivos."""
    franja = imagenes.abre(sitio.ruta(ILUSTRACION), 'RGB').crop(FRANJA_DE_LA_PORTADA)
    archivos = []
    for sufijo, ancho in portadas.TAMANOS.items():
        archivo = 'img/juegos/%s%s.webp' % (JUEGO, sufijo)
        imagenes.guarda_webp(imagenes.a_lo_ancho(franja, ancho), sitio.ruta(archivo), portadas.CALIDAD)
        archivos.append(archivo)
    return archivos


# ---------- la página ----------

def arma_la_pagina(molde: str, contenido: str) -> str:
    """La página de la Escalada: el molde con su título, su descripción y su contenido."""
    titulo, descripcion = html.escape(TITULO + ' · Mitopía'), html.escape(DESCRIPCION)
    pagina = parches.sustituye_entre(molde, '<title>', '</title>', titulo)
    pagina = parches.sustituye_entre(pagina, '<meta name="description" content="', '">', descripcion)
    pagina = parches.sustituye_entre(pagina, '<meta property="og:title" content="', '">', titulo)
    pagina = parches.sustituye_entre(pagina, '<meta property="og:description" content="', '">', descripcion)
    pagina = parches.sustituye_entre(pagina, 'data-pagina="juego" data-id="', '"', JUEGO)
    contenido = parches.reemplaza(contenido.strip('\n'), HUECO_DE_LA_PORTADA, portadas.inicio_de_juego(JUEGO, html.escape(TITULO), BOTON_DE_JUGAR))
    return parches.sustituye_entre(pagina, ANTES_DEL_CONTENIDO, DESPUES_DEL_CONTENIDO, contenido)


# ---------- el Salón de juegos ----------

def pon_el_recuadro_del_salon(salon: str, recuadro: str) -> str:
    """Deja el recuadro de la Escalada en el Salón, entre el Gran Tablero y la lista de juegos. Si ya estaba, lo renueva."""
    salon = parches.quita_entre(salon, ABRE_EL_RECUADRO, CIERRA_EL_RECUADRO)
    return parches.reemplaza(salon, DESPUES_DEL_RECUADRO, recuadro.strip('\n') + DESPUES_DEL_RECUADRO)


# ---------- portal.js ----------

def cambia_el_portal(portal: str) -> str:
    portal = parches.pon_bloque_antes(portal, ANCLA_EN_EL_PORTAL, 'escalada260', recurso('escalada.portal.js'))
    return parches.aplica_cambios(portal, CAMBIOS_EN_EL_PORTAL)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    cambiados: list[str] = []

    def cambia(archivo: str, cambio) -> None:
        if sitio.cambia(archivo, cambio):
            cambiados.append(archivo)

    de_la_portada = exporta_la_portada(sitio)
    if sitio.escribe(PAGINA, arma_la_pagina(sitio.lee(MOLDE_DE_LA_PAGINA), recurso('pagina.html'))):
        cambiados.append(PAGINA)
    cambia('juegos.html', lambda salon: pon_el_recuadro_del_salon(salon, recurso('salon.html')))
    cambia(sitio.unico('datos.[0-9a-f]*.js'), lambda datos: parches.aplica_cambios(datos, (EN_LA_LISTA_DE_JUEGOS,)))
    cambia('portal.js', cambia_el_portal)
    cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, 'escalada260', recurso('escalada.css')))
    cambia('en-linea.js', lambda guion: parches.aplica_cambios(guion, CAMBIOS_EN_LINEA))

    print('escalada: portada en %d tamaños; %d archivos cambiados%s'
          % (len(de_la_portada), len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
