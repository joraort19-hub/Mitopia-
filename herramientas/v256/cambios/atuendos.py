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

from cambios import Cambio, Tramo, aplica, dato, quita_lo_que_sobra, quita_tramos

# ---------------------------------------------------------------- portal.js: retratos y partida

RETRATOS_SIN_NADA_PUESTO: tuple[Cambio, ...] = (
    ('todo retrato se pide al motor sin accesorios',
     'function be(a,e){e=e||{},a=Object.assign({},a,{growth:Je(a)});var t=aa(a,e)',
     '/* v25.6: los Mitpets ya no llevan ropa ni objetos puestos. Toda criatura que se manda a dibujar pasa por '
     'aquí, venga de la partida, de otra jugadora o de una estatua. */'
     'function sinPuesto256(a){return Object.assign({},a,{acc:{}})}'
     'function be(a,e){e=e||{},a=sinPuesto256(Object.assign({},a,{growth:Je(a)}));var t=aa(a,e)'),
    ('tampoco los dibujos que se piden aparte (criatura animada, foto de lado, fondo de pantalla)',
     'function tt(a){return ma().then(function(e){return new Promise(function(t){var n="x"+ ++ni;',
     'function tt(a){return a.pet&&(a.pet=sinPuesto256(a.pet)),ma().then(function(e){return new Promise('
     'function(t){var n="x"+ ++ni;'),
    ('al cargar la partida, cada criatura suelta lo que llevaba (las piezas siguen en la mochila)',
     'n.acc=n.acc||{},n.needs=n.needs||{h:85,e:85,f:85,l:85}',
     'n.acc={},n.needs=n.needs||{h:85,e:85,f:85,l:85}'),
    ('vender o regalar una pieza ya no tiene que quitársela a nadie',
     '(a.owned.splice(n,1),a.pets.forEach(function(o){for(var i in o.acc)o.acc[i]===t.id&&delete o.acc[i]}),'
     'a.galeria=',
     '(a.owned.splice(n,1),a.galeria='),
)

# ---------------------------------------------------------------- portal.js: el Vestidor

CODIGO_DEL_VESTIDOR: tuple[Tramo, ...] = (
    ('acciones de poner, quitar y quitar todo',
     'poner:function(a){var e=+a.get("i"),t=c.pets[e],n=a.get("id")', '["Esa criatura no existe.",1]},'),
    ('la página del Vestidor',
     'M.vestidor=function(){var a=p("#vestidor-dyn");',
     '. Visita la <a href="boutique.html">Boutique</a>.</p>\',a.innerHTML=r}},'),
    ('el espejo y el perchero',
     'var a=M.vestidor;M.vestidor=function(){a();', '+N("percha","g")+"</div>")}};'),
    ('cuál era el conjunto de tres piezas a juego',
     'function u(l){if(!l||!h.acc)return"";', 'v[j]>=3&&(f=j))}}),f}'),
    ('«antes y después» de un cambio de atuendo',
     'var s=M.vestidor;M.vestidor=function(){s&&s();', '.style.setProperty("--corte",this.value+"%")}),ke()}}};'),
    ('avisos de la v24.9: qué pieza no se dibujaba con cada pincel o especie',
     '/* v24.9 · Atuendos bien puestos.', '+tx.join(" ")+"</p>")\n}catch(x){console.error(x)}};\n})();\n\n'),
)

AVISO_DEL_CONJUNTO: tuple[Cambio, ...] = (
    ('ya no se anuncia el conjunto completo',
     'if(gi("brillo")&&U.classList.add("con-brillo"),l.transporte&&(U.dataset.tra=l.transporte.slice(4)),'
     '(_==="criatura"||_==="vestidor")&&Y()){var v=u(Y()),f=p("#contenido img[data-criatura]");'
     'v&&f&&!p(".conjunto-ok")&&(f.classList.add("con-conjunto"),f.insertAdjacentHTML("afterend",'
     '\'<p class="conjunto-ok"><b>Conjunto «\'+b(v)+"» completo:</b> lleva tres piezas a juego.</p>"))}}catch(g)',
     'gi("brillo")&&U.classList.add("con-brillo"),l.transporte&&(U.dataset.tra=l.transporte.slice(4))}catch(g)'),
)

# ---------------------------------------------------------------- portal.js: lo que mandaba al Vestidor

BOTON_DEL_PERFIL = '<a class="btn chico rosa" href="vestidor.html?i=\'+e+\'">Vestidor</a>'
VECES_EN_EL_PERFIL = 2          # el perfil de la criatura se arma en dos lugares

ENLACES_AL_VESTIDOR: tuple[Cambio, ...] = (
    ('mochila: los accesorios son piezas para comerciar, no enlaces al Vestidor, y se ven todos',
     '<div class="in"><div class="tarjetas">\'+c.owned.slice(0,60).map(function(o){var i=(h.acc||{})[o];'
     'return i?\'<a class="tarjeta" href="vestidor.html?r=\'+i[1]+\'"><div class="marco-obj">\'+K("acc",o,64)',
     '<div class="in"><p class="nota">Son piezas de colección para comerciar: ponlas a la venta en tu tienda o '
     'cámbialas en un trueque.</p><div class="tarjetas">\'+c.owned.map(function(o){var i=(h.acc||{})[o];'
     'return i?\'<div class="tarjeta"><div class="marco-obj">\'+K("acc",o,64)'),
    ('mochila: cierre de cada tarjeta y fuera «más en el Vestidor»',
     '"</b><small>"+b(ea(i[1]))+"</small></a>":""}).join("")+"</div>"+(c.owned.length>60?\'<p class="nota">Y \'+'
     '(c.owned.length-60)+\' más en el <a href="vestidor.html">Vestidor</a>.</p>\':"")+\'<p class="fila">',
     '"</b><small>"+b(ea(i[1]))+"</small></div>":""}).join("")+\'</div><p class="fila">'),
    ('ventana de «¡Comprado!»: un accesorio también manda a la mochila',
     'var n=a==="acc"?["Ir al vestidor","vestidor.html"]:a==="com"?["Ir a la mochila","mochila.html"]:'
     '["Ir a la fuente","fuente.html"],',
     'var n=a==="pin"?["Ir a la fuente","fuente.html"]:["Ir a la mochila","mochila.html"],'),
    ('ventana de «¡Comprado!»: texto',
     'texto:a==="acc"?"Ya es tuyo. ¡Póntelo en el Vestidor!":"Ya está en tu mochila.",',
     'texto:"Ya está en tu mochila.",'),
    ('Gran Colección: los accesorios se ven en la mochila',
     'acc?acc.length:0,"vestidor.html"]', 'acc?acc.length:0,"mochila.html"]'),
    ('reliquias del Gran Árbol',
     'REL_TX[REL243[id]]+". Ya está en tu vestidor."', 'REL_TX[REL243[id]]+". Ya está en tu mochila."'),
)

# ---------------------------------------------------------------- portal.js: textos y encargo

TEXTOS_QUE_INVITABAN_A_VESTIR: tuple[Cambio, ...] = (
    ('premio del cofre del Gran Tablero',
     '"Objetos para tu criatura: "', '"Objetos para tu colección: "'),
    ('ficha de un accesorio legendario',
     '"Quien lo porta entra en las leyendas del Gran Árbol."',
     '"Quien lo consigue entra en las leyendas del Gran Árbol."'),
    ('ficha de un accesorio raro',
     '"A las criaturas presumidas les encanta."', '"A los coleccionistas les encanta."'),
    ('ficha de un accesorio común',
     '["Sencillo, cómodo y con mucho encanto.","Un clásico que nunca pasa de moda.",'
     '"Perfecto para estrenar un día cualquiera."]',
     '["Sencillo y con mucho encanto.","Un clásico que nunca pasa de moda.",'
     '"Perfecto para empezar una colección."]'),
    ('lo que dice la tendera al vender un accesorio',
     '["Le va a quedar que ni mandado a hacer.","Ese me gustaba para mí… pero ya es suyo.",'
     '"¡Estreno, estreno! Luego me cuenta cómo le quedó."]',
     '["Buena pieza: de las que todos quieren en un trueque.","Ese me gustaba para mí… pero ya es suyo.",'
     '"¡Pieza de colección! Cuídela, que luego vale más."]'),
    ('almacén: ya no hay piezas puestas que esconder',
     'var e=pt(c).filter(function(t){return!(t[0].indexOf("acc:")===0&&c.pets.some(function(n){for(var r in '
     'n.acc)if(n.acc[r]===t[0].slice(4))return!0;return!1}))});a.innerHTML=',
     'var e=pt(c);a.innerHTML='),
    ('almacén: nota al pie',
     'Se mueve una pieza por fila. Los accesorios que tu criatura lleva puestos no aparecen aquí.</p>',
     'Se mueve una pieza por fila.</p>'),
    # «vestir» nunca fue una acción del portal: quedaban su lugar en esta lista, una frase y un renglón del diario.
    ('lista de acciones que la criatura comenta',
     '["comprar","comer","cuidar","pintar","vestir","adoptar","explorar"]',
     '["comprar","comer","cuidar","pintar","adoptar","explorar"]'),
)

# Renglones sueltos que ya no hacen falta, tal como están en portal.js.
SOBRAS_EN_EL_PORTAL = [
    # la limpieza de la v24.4 le quitaba a cada criatura las piezas retiradas que llevara puestas
    '  (c.pets||[]).forEach(function(p){for(var s in p.acc||{})QUITA244[p.acc[s]]!==void 0&&delete p.acc[s]});\n',
    'vestir:["¿Cómo me queda?","Hoy ando muy elegante."],',       # frase de la criatura al vestirse
    'vestir:"Me probé ropa nueva.",',                              # renglón de su diario
]

ENCARGO_DE_PELUSI: tuple[Cambio, ...] = (
    ('el contador «acc» cuenta los accesorios que tienes, no los que lleva puestos una criatura',
     'function maxAcc(){var n=0;c.pets.forEach(function(t){n=Math.max(n,Object.keys(t.acc||{}).length)});return n}\n',
     'function misAccesorios(){return c.owned.length}\n'),
    ('tabla de contadores', 'sabores:nSab,acc:maxAcc,vin:maxVin', 'sabores:nSab,acc:misAccesorios,vin:maxVin'),
    ('el encargo: del desfile al escaparate',
     '"El desfile de la Boutique","«¡Habrá desfile en la Plaza y necesito una modelo con estilo! '
     '¿Tu criatura se anima?»",',
     '"El escaparate de la Boutique","«¡Voy a renovar el escaparate de la Boutique y necesito piezas con estilo! '
     '¿Me ayudas a reunirlas?»",'),
    ('primer paso', '["Ponle un accesorio a tu criatura","acc",1,1]', '["Consigue un accesorio para tu colección","acc",1,1]'),
    ('último paso', '["Ponle 3 accesorios a la misma criatura","acc",3,1]', '["Reúne 3 accesorios en tu colección","acc",3,1]'),
    ('despedida',
     '"«¡Fue la estrella del desfile! Te regalo una pieza que no vendo en ninguna tienda»."',
     '"«¡El escaparate quedó precioso! Te regalo una pieza que no vendo en ninguna tienda»."'),
)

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

# Si después del paso queda alguna de estas marcas en portal.js (sin importar mayúsculas), algo no se quitó.
RASTROS_DEL_VESTIDOR = ('vestidor', 'mitopia_atuendos249', 'antes-desp', 'conjunto-ok', 'accion=poner', 'maxacc')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def cambia_el_portal(portal: str) -> str:
    portal = quita_tramos(portal, CODIGO_DEL_VESTIDOR)
    portal = aplica(portal, RETRATOS_SIN_NADA_PUESTO + AVISO_DEL_CONJUNTO + ENLACES_AL_VESTIDOR
                    + TEXTOS_QUE_INVITABAN_A_VESTIR + ENCARGO_DE_PELUSI)
    portal = quita_lo_que_sobra(portal, SOBRAS_EN_EL_PORTAL)
    portal = _quita_todas(portal, BOTON_DEL_PERFIL, VECES_EN_EL_PERFIL)
    en_minusculas = portal.lower()
    rastros = [marca for marca in RASTROS_DEL_VESTIDOR if marca in en_minusculas]
    if rastros:
        raise ValueError('en portal.js todavía hay rastros del Vestidor: ' + ', '.join(rastros))
    return portal


def _quita_todas(texto: str, sobra: str, veces: int) -> str:
    """Quita ``sobra``, que debe estar ``veces`` veces o ninguna (si el paso ya se había corrido)."""
    hallados = texto.count(sobra)
    if hallados not in (0, veces):
        raise ValueError('«%s…» aparece %d veces y se esperaban %d' % (sobra[:50], hallados, veces))
    return texto.replace(sobra, '')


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
    sitio.cambia('portal.js', cambia_el_portal)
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
