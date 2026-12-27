"""Talentos de especie en el portal: qué talento conviene en cada juego, con quién se entra y récords por categoría.

Cada especie tiene uno de seis talentos y a cada juego le conviene uno. El reparto es una sola tabla,
``herramientas/juegos3d/src/datos/talentos.json``: la leen los juegos al compilarse y este paso para el portal.

Qué deja este paso en el sitio:
 1. Los iconos de los talentos en ``img/talentos/`` (provisionales, hechos por código; ver LEEME.md).
 2. Lo que es igual para todos queda escrito en las páginas, para que no brinque al cargar: el recuadro «Talento
    que conviene» en la página de cada juego, y la etiqueta del talento en cada tarjeta del Salón de juegos
    (``juegos.html``), del Refugio (``adoptar.html``) y de la Enciclopedia (``especies.html``).
 3. ``$talentos`` (recursos/talentos.portal.js) en portal.js, con la tabla adentro, para lo que depende de quién
    juega: quién entra al juego, entrar con otra criatura o sin talento, dónde cuenta el talento de la criatura que
    acompaña, la ficha de la criatura y los récords del dispositivo, que se guardan aparte con y sin talento.
 4. El mensaje «jugar» lleva el nivel de vínculo y si se pidió entrar sin talento; al terminar, la marca se manda
    al servidor con el talento que contó (``en-linea.js``).
 5. Las tablas en línea se ven por categoría: tablas de la semana (portal.js), Salón de la fama mundial
    (``jugadores.js``) y la lista de récords del Centro de mando (``mando-nube.js``).

Las reglas del servidor que guardan las dos categorías están en ``supabase/v25.9-talentos.sql``. Van primero:
hasta que estén aplicadas, el sitio de este paso no puede registrar marcas en línea.
"""
import html
import json
import os
import re

from comun import parches
from comun.sitio import Sitio

from cambios import recurso

_HERRAMIENTAS = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TABLA_DE_TALENTOS = os.path.join(_HERRAMIENTAS, 'juegos3d', 'src', 'datos', 'talentos.json')

# ---------- lo que queda escrito en las páginas ----------

# La etiqueta de un talento. `etiqueta` de recursos/talentos.portal.js escribe lo mismo desde el navegador.
ETIQUETA = ('<span class="tal-chip" style="--tal:{color}"><img class="tal-ico" src="{icono}" width="18" height="18" alt="">'
            '{nombre}</span>')
RENGLON_DE_TARJETA = re.compile(r'<small class="tal-linea"[^>]*>.*?</small>')

# El recuadro va entre el juego y «Cómo se juega». `#talento-dyn` lo llena $talentos cuando hay cuenta.
ABRE_EL_RECUADRO = '<div class="caja talento259">'
CIERRA_EL_RECUADRO = '<!--/talento259-->'
DESPUES_DEL_RECUADRO = '<div class="dos"><div class="caja"><h2>Cómo se juega</h2>'
RECUADRO = (
    ABRE_EL_RECUADRO
    + '<h2><img class="tal-ico" src="{icono}" width="26" height="26" alt="">Talento que conviene: {nombre}</h2><div class="in">'
    '<ul class="tal-grados"><li><b>Vínculo nivel {activa}</b> · {efecto}</li><li><b>Vínculo nivel {mejora_en}</b> · {mejora}</li>'
    '<li><b>Vínculo nivel {brilla}</b> · Deja una estela de su color.</li></ul>'
    '<p class="nota">Nacen con este talento: {especies}.</p>'
    '<div id="talento-dyn"><p class="nota">Entra con una criatura de este talento: despierta cuando su vínculo llega '
    'al nivel {activa}, y el vínculo crece al cuidarla.</p></div>'
    '</div></div>' + CIERRA_EL_RECUADRO)

TARJETA_DEL_SALON = re.compile(r'<small class="premio-juego" data-j="([a-z0-9]+)">')
TARJETA_DEL_REFUGIO = re.compile(r'(<a class="tarjeta cuna" href="[^"]*" data-esp="([a-z0-9]+)">.*?<b>(.*?)</b>.*?)(</a>)')
# En la Enciclopedia la etiqueta va al final del texto de la tarjeta, después de «Su día».
TARJETA_DE_LA_ENCICLOPEDIA = re.compile(r'(<a class="mp245" id="([a-z0-9]+)".*?<span class="mp245-dia">[^<]*</span>)(</span>)')

LEYENDA_DEL_SALON = (
    'el Salón explica las etiquetas de talento',
    'Jugar al Gran Tablero</a></p></div></div></div>',
    'Jugar al Gran Tablero</a></p></div></div></div><p class="centro nota tal-leyenda">Cada juego dice qué <b>talento</b> '
    'le conviene. Con ✔, ahí cuenta el de la criatura que te acompaña.</p>')
LEYENDA_DEL_REFUGIO = (
    'el Refugio explica las etiquetas de talento',
    'a los 2 días son jóvenes y al sexto día, adultas.</p>',
    'a los 2 días son jóvenes y al sexto día, adultas.</p><p class="centro nota tal-leyenda">Cada especie nace con un '
    '<b>talento</b> que le da ventaja en algunos juegos. Despierta al cuidarla.</p>')

# ---------- portal.js ----------

# El bloque con $talentos va al nivel principal de portal.js, justo antes de esta línea (igual que $visita).
ANCLA_EN_EL_PORTAL = 'window.MITOPIA_CLASICA={retrato:be,'
HUECO_DE_LA_TABLA = '/*TABLA_DE_TALENTOS*/null'

CAMBIOS_EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('el vínculo de una criatura se puede consultar desde fuera de su módulo',
     'gustos:function(i){return c&&c.pets[i]&&gustos(c.pets[i])}};',
     'gustos:function(i){return c&&c.pets[i]&&gustos(c.pets[i])},nivelDeVinculo:function(t){return nivelVin(t.vin|0)+1}};'),
    ('página de un juego: quién entra y con qué talento',
     'if(a){if(!x){$visita().juego(a,e);return}var t=3,',
     'if(a){if(!x){$visita().juego(a,e);return}$talentos().juego(e);var t=3,'),
    ('página de un juego: «Tu récord» muestra las dos categorías',
     'var i=c.clasico.records[e];wt("#record",i?q(i.p)+" puntos":"aún no tienes récord")',
     'wt("#record",$talentos().recordDe(e))'),
    ('el mensaje «jugar» lleva el vínculo y si se entra sin talento',
     'Jm(s.contentWindow,i,{tipo:"jugar",juego:e,pet:JSON.parse(JSON.stringify(i)),sonido:c.sound!==!1,musica:c.music!==!1})',
     'Jm(s.contentWindow,i,Object.assign({tipo:"jugar",juego:e,pet:JSON.parse(JSON.stringify(i)),sonido:c.sound!==!1,'
     'musica:c.music!==!1},$talentos().alJugar(i)))'),
    ('al terminar, el récord se guarda en la categoría de la partida',
     'var j=c.clasico.records,L=!j[e]||g>j[e].p;L&&(j[e]={p:g,t:Date.now()})',
     'var j=$talentos().marcasDeLaPartida(l.talento),L=!j[e]||g>j[e].p;L&&(j[e]={p:g,t:Date.now()})'),
    ('el aviso de récord dice si fue con talento',
     'L&&g>0&&y.push("¡Nuevo récord personal!")',
     'L&&g>0&&y.push(l.talento?"¡Nuevo récord personal con talento!":"¡Nuevo récord personal!")'),
    ('Salón de juegos: dónde cuenta el talento de la criatura que acompaña',
     'M.juegos=function(){x||$visita().salon();var a=',
     'M.juegos=function(){x||$visita().salon();$talentos().salon();var a='),
    ('ficha de la criatura: su talento',
     '"colores originales")+"</p>"+pr(t)',
     '"colores originales")+"</p>"+$talentos().deCriatura(t)+pr(t)'),
    ('Salón de la fama del dispositivo: lee la categoría que se está viendo',
     's=i&&i.clasico&&i.clasico.records&&i.clasico.records[n];',
     's=i&&i.clasico&&$talentos().marcasDelSalon(i.clasico)[n];'),
    ('Salón de la fama del dispositivo: el podio cuenta los récords de esa categoría',
     'w=E&&E.clasico&&E.clasico.records&&E.clasico.records[m];',
     'w=E&&E.clasico&&$talentos().marcasDelSalon(E.clasico)[m];'),
    # El podio se pone al principio de la página; las pestañas van después para quedar arriba de él.
    ('Salón de la fama del dispositivo: pestañas «Sin talento» y «Con talento»',
     'Re("mono",4,"El podio está vacío. ¡Juega y sube al primer lugar!"))}};',
     'Re("mono",4,"El podio está vacío. ¡Juega y sube al primer lugar!")),v.insertAdjacentHTML("afterbegin",$talentos().pestanasDelSalon())}};'),
    ('torneo: explica cómo se mide cada categoría',
     "según qué tan cerca estés de la mejor marca de la semana.</p>'",
     'según qué tan cerca estés de la mejor marca de la semana. Con talento te mides contra la mejor de todas; '
     "sin talento, contra la mejor sin talento.</p>'"),
    ('tablas de la semana: se elige la categoría',
     '</select></label></p><div class="ts239"></div>',
     '</select></label> <label>Tabla: <select class="cat259"><option value="">Sin talento</option>'
     '<option value="1">Con talento</option></select></label></p><div class="ts239"></div>'),
    ('tablas de la semana: la categoría elegida',
     'var sel=p(".sel239",e),out=p(".ts239",e),pinta=function(){',
     'var sel=p(".sel239",e),cat=p(".cat259",e),out=p(".ts239",e),pinta=function(){'),
    ('tablas de la semana: se pide la tabla de esa categoría',
     'llama("tabla_semanal",{p_juego:sel.value})',
     'llama("tabla_semanal",{p_juego:sel.value,p_con_talento:cat.value==="1"})'),
    ('tablas de la semana: la tabla vacía dice de qué categoría es',
     '\'<p class="vacio">Nadie ha jugado \'+b(NOMJ[sel.value])+\' esta semana.',
     '\'<p class="vacio">Nadie ha jugado \'+b(NOMJ[sel.value])+(cat.value?" con talento":" sin talento")+\' esta semana.'),
    ('tablas de la semana: cambiar de categoría vuelve a pintar',
     'sel.addEventListener("change",pinta);pinta();',
     'sel.addEventListener("change",pinta);cat.addEventListener("change",pinta);pinta();'),
    ('retos: se explican sin talento',
     'es invitar a alguien a superar tu marca en un juego:',
     'es invitar a alguien a superar tu marca sin talento en un juego:'),
    ('retos: la meta es la marca sin talento',
     'La meta es tu mejor marca (de la semana o de siempre). Hasta 5 retos al día.',
     'La meta es tu mejor marca sin talento (de la semana o de siempre) y se supera jugando sin talento. Hasta 5 retos al día.'),
)

# ---------- los otros guiones del sitio ----------

CAMBIOS_EN_LINEA: tuple[parches.Cambio, ...] = (
    ('la marca se registra con el talento que contó en la partida',
     'cliente.rpc("registrar_record", { p_sesion: id, p_puntos: pts })',
     'cliente.rpc("registrar_record", { p_sesion: id, p_puntos: pts, p_talento: typeof d.talento === "string" ? d.talento : "" })'),
)

CAMBIOS_EN_JUGADORES: tuple[parches.Cambio, ...] = (
    ('Salón de la fama mundial: selector de categoría',
     'var fm = caja("Salón de la fama mundial"), sel = el("select"); sel.setAttribute("aria-label", "Juego");',
     'var fm = caja("Salón de la fama mundial"), sel = el("select"), cat = el("select"); sel.setAttribute("aria-label", "Juego"); '
     'cat.setAttribute("aria-label", "Tabla");\n'
     '    [["", "Sin talento"], ["1", "Con talento"]].forEach(function (c) { var o = el("option", null, c[1]); o.value = c[0]; cat.appendChild(o); });'),
    ('Salón de la fama mundial: el selector va junto al del juego',
     'fm.appendChild(sel); var tb = el("ol", "jug-fama"); fm.appendChild(tb);',
     'fm.appendChild(sel); fm.appendChild(cat); var tb = el("ol", "jug-fama"); fm.appendChild(tb);'),
    ('Salón de la fama mundial: la nota explica las dos tablas',
     'solo entran los récords que se juegan conectado y que son posibles en el tiempo jugado."));',
     'solo entran los récords que se juegan conectado y que son posibles en el tiempo jugado. '
     'Las partidas con talento tienen su propia tabla."));'),
    # Una marca sin talento guarda '' en `talento`; una con talento, el nombre del talento.
    ('Salón de la fama mundial: solo las marcas de la categoría elegida',
     '.eq("juego", sel.value).order("puntos", { ascending: false }).limit(10)',
     '.eq("juego", sel.value)[cat.value ? "neq" : "eq"]("talento", "").order("puntos", { ascending: false }).limit(10)'),
    ('Salón de la fama mundial: cambiar de categoría vuelve a pintar',
     'sel.addEventListener("change", fama); fama();',
     'sel.addEventListener("change", fama); cat.addEventListener("change", fama); fama();'),
)

CAMBIOS_EN_EL_MANDO: tuple[parches.Cambio, ...] = (
    ('récords: columna con la categoría',
     '["Juego", "Lugar", "Jugador", "Puntos", "Fecha", ""]',
     '["Juego", "Tabla", "Lugar", "Jugador", "Puntos", "Fecha", ""]'),
    ('récords: la categoría de cada marca',
     't.appendChild(h("tr", null, [h("td", { text: nombreJuego(r.juego) }), h("td", { class: "c", text: ["", "🥇", "🥈", "🥉"][r.lugar] || String(r.lugar) }),',
     't.appendChild(h("tr", null, [h("td", { text: nombreJuego(r.juego) }), h("td", { text: r.talento ? "Con talento" : "Sin talento" }), '
     'h("td", { class: "c", text: ["", "🥇", "🥈", "🥉"][r.lugar] || String(r.lugar) }),'),
    ('récords: «Quitar» quita solo la marca de esa categoría',
     'if (!confirm("¿Quitar el récord de " + r.nick + " en " + nombreJuego(r.juego) + "?")) return; '
     'rpc("adm_borrar_record", { p_jugador: r.jugador, p_juego: r.juego })',
     'if (!confirm("¿Quitar el récord " + (r.talento ? "con talento" : "sin talento") + " de " + r.nick + " en " + nombreJuego(r.juego) + "?")) return; '
     'rpc("adm_borrar_record", { p_jugador: r.jugador, p_juego: r.juego, p_talento: r.talento || "" })'),
    ('ficha de un jugador: cada récord dice si fue con talento',
     'return [nombreJuego(r.juego), num(r.puntos) + " pts", cuando(r.fecha)];',
     'return [nombreJuego(r.juego) + (r.talento ? " (con talento)" : ""), num(r.puntos) + " pts", cuando(r.fecha)];'),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def lee_la_tabla() -> dict:
    with open(TABLA_DE_TALENTOS, encoding='utf-8') as archivo:
        return json.load(archivo)


def etiqueta(tabla: dict, talento: str) -> str:
    """La etiqueta de un talento: su icono y su nombre, con su color."""
    ficha = tabla['talentos'][talento]
    return ETIQUETA.format(color=html.escape(ficha['color']), icono=html.escape(ficha['icono']), nombre=html.escape(ficha['nombre']))


def enumera(cosas: list[str]) -> str:
    """«A, B y C»."""
    return cosas[0] if len(cosas) == 1 else '%s y %s' % (', '.join(cosas[:-1]), cosas[-1])


# ---------- páginas ----------

def nombres_de_las_especies(refugio: str) -> dict[str, str]:
    """especie → su nombre, tal como está escrito en las tarjetas del Refugio."""
    return {tarjeta.group(2): tarjeta.group(3) for tarjeta in TARJETA_DEL_REFUGIO.finditer(refugio)}


def recuadro_del_juego(tabla: dict, juego: str, nombres: dict[str, str]) -> str:
    """El recuadro «Talento que conviene» de un juego: qué hace el talento en cada nivel de vínculo y quién lo tiene."""
    del_juego = tabla['juegos'][juego]
    ficha, niveles = tabla['talentos'][del_juego['talento']], tabla['niveles']
    especies = sorted((especie for especie, suyo in tabla['especies'].items() if suyo == del_juego['talento']), key=nombres.__getitem__)
    return RECUADRO.format(
        icono=html.escape(ficha['icono']), nombre=html.escape(ficha['nombre']),
        activa=niveles['activa'], mejora_en=niveles['mejora'], brilla=niveles['brilla'],
        efecto=html.escape(del_juego['efecto']), mejora=html.escape(del_juego['mejora']),
        especies=enumera(['<a href="especies.html#%s">%s</a>' % (especie, html.escape(nombres[especie])) for especie in especies]))


def pon_el_recuadro(pagina: str, recuadro: str) -> str:
    """Deja el recuadro en la página de un juego, antes de «Cómo se juega». Si ya había uno, lo renueva."""
    pagina = parches.quita_entre(pagina, ABRE_EL_RECUADRO, CIERRA_EL_RECUADRO)
    return parches.reemplaza(pagina, DESPUES_DEL_RECUADRO, recuadro + DESPUES_DEL_RECUADRO)


def etiqueta_el_salon(salon: str, tabla: dict) -> str:
    """Cada tarjeta del Salón de juegos dice qué talento le conviene al juego."""
    def con_etiqueta(tarjeta: re.Match) -> str:
        juego = tarjeta.group(1)
        return '<small class="tal-linea" data-j="%s">%s</small>%s' % (juego, etiqueta(tabla, tabla['juegos'][juego]['talento']), tarjeta.group(0))

    salon = TARJETA_DEL_SALON.sub(con_etiqueta, RENGLON_DE_TARJETA.sub('', salon))
    return parches.aplica_cambios(salon, (LEYENDA_DEL_SALON,))


def etiqueta_el_refugio(refugio: str, tabla: dict) -> str:
    """Cada tarjeta del Refugio dice con qué talento nace la especie."""
    def con_etiqueta(tarjeta: re.Match) -> str:
        return '%s<small class="tal-linea">%s</small>%s' % (tarjeta.group(1), etiqueta(tabla, tabla['especies'][tarjeta.group(2)]), tarjeta.group(4))

    refugio = TARJETA_DEL_REFUGIO.sub(con_etiqueta, RENGLON_DE_TARJETA.sub('', refugio))
    return parches.aplica_cambios(refugio, (LEYENDA_DEL_REFUGIO,))


def etiqueta_la_enciclopedia(enciclopedia: str, tabla: dict) -> str:
    """Cada tarjeta de la Enciclopedia dice con qué talento nace la especie."""
    def con_etiqueta(tarjeta: re.Match) -> str:
        return '%s<small class="tal-linea">%s</small>%s' % (tarjeta.group(1), etiqueta(tabla, tabla['especies'][tarjeta.group(2)]), tarjeta.group(3))

    return TARJETA_DE_LA_ENCICLOPEDIA.sub(con_etiqueta, RENGLON_DE_TARJETA.sub('', enciclopedia))


# ---------- portal.js ----------

def tabla_para_el_portal(tabla: dict) -> dict:
    """Lo que el portal necesita de la tabla: de cada juego, solo su talento (los textos ya van en su página)."""
    return {**tabla, 'juegos': {juego: {'talento': del_juego['talento']} for juego, del_juego in tabla['juegos'].items()}}


def cambia_el_portal(portal: str, tabla: dict) -> str:
    modulo = parches.reemplaza(recurso('talentos.portal.js'), HUECO_DE_LA_TABLA, parches.json_compacto(tabla_para_el_portal(tabla)))
    portal = parches.pon_bloque_antes(portal, ANCLA_EN_EL_PORTAL, 'talentos259', modulo)
    return parches.aplica_cambios(portal, CAMBIOS_EN_EL_PORTAL)


def ejecuta(opciones) -> None:
    sitio, tabla = Sitio(opciones.sitio), lee_la_tabla()
    cambiados: list[str] = []

    def cambia(archivo: str, cambio) -> None:
        if sitio.cambia(archivo, cambio):
            cambiados.append(archivo)

    sitio.carpeta('img/talentos')
    for ficha in tabla['talentos'].values():
        if sitio.escribe(ficha['icono'], recurso('talentos/' + os.path.basename(ficha['icono']))):
            cambiados.append(ficha['icono'])

    nombres = nombres_de_las_especies(sitio.lee('adoptar.html'))
    for juego in tabla['juegos']:
        cambia('juego-%s.html' % juego, lambda pagina, juego=juego: pon_el_recuadro(pagina, recuadro_del_juego(tabla, juego, nombres)))
    cambia('juegos.html', lambda salon: etiqueta_el_salon(salon, tabla))
    cambia('adoptar.html', lambda refugio: etiqueta_el_refugio(refugio, tabla))
    cambia('especies.html', lambda enciclopedia: etiqueta_la_enciclopedia(enciclopedia, tabla))

    cambia('portal.js', lambda portal: cambia_el_portal(portal, tabla))
    cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, 'talentos259', recurso('talentos.css')))
    cambia('en-linea.js', lambda guion: parches.aplica_cambios(guion, CAMBIOS_EN_LINEA))
    cambia('jugadores.js', lambda guion: parches.aplica_cambios(guion, CAMBIOS_EN_JUGADORES))
    cambia('mando-nube.js', lambda guion: parches.aplica_cambios(guion, CAMBIOS_EN_EL_MANDO))

    print('talentos: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
