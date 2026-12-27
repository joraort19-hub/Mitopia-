"""Bosque dorado pasa a ser el tema principal y sale el que abría antes, «Principal» (pedido de JROV, 27-dic-2026).

1. pref.js: el bloque «temas» (``recursos/temas.pref.js``) tiene la única lista de temas y dice cuál toca. Quien tenía
   elegido el que sale queda como quien no ha elegido: ve el principal, sin que haya que tocar lo que guardó.
2. portal.js: el selector y Ajustes usan esa lista en lugar de su propia copia. Quitar «por temporada» deja a la persona
   sin elección (el principal) en vez de elegirle uno.
3. mando-nube.js: el Centro de mando ofrece los temas de esa misma lista.
4. pieles.css e img/pieles/: se retiran los colores y los dibujos del tema que sale.

Supabase no cambia: el servidor sigue aceptando la clave retirada, pero ya nada la manda, y si llegara, el portal pinta el
principal.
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


# ------------------------------------------------------------------------------------------------ portal.js
# El módulo de temas traía su lista y su manera de saber cuál toca: todo eso vive ahora en pref.js.
_LISTA_DEL_PORTAL = ('var PIELES=[[', 'function aplica(){')
_LO_QUE_QUEDA = '''var TEMAS=window.MITOPIA_TEMAS,HT=document.documentElement;
function pref(){try{return JSON.parse(localStorage.getItem("mitopia_pref")||"{}")||{}}catch(e){return{}}}
/* el recado de JROV cuando puso un tema para todos: a quien ya eligió el suyo solo le interesa si es un evento */
function nota(){var g=TEMAS.paraTodos();if(!g)return"";
if(TEMAS.evento())return'<p class="piel-evento">🎉 JROV puso el tema <b>'+b(TEMAS.nombre(g.piel))+"</b> para todo Mitopía"+(g.hasta?" hasta el "+new Date(g.hasta).toLocaleString("es-MX",{day:"numeric",month:"long",hour:"numeric",minute:"2-digit"}).replace(/\\.$/,""):"")+". Lo que elijas aquí se guarda y vuelve a verse cuando termine el evento.</p>";
return TEMAS.elegido()?"":'<p class="piel-evento">✨ Estás viendo el tema que JROV eligió para Mitopía: <b>'+b(TEMAS.nombre(g.piel))+"</b>. Si eliges otro, verás el tuyo.</p>"}
'''

CAMBIOS_EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('pintar el tema que toca',
     'function aplica(){var q=pref(),v=pielDe(efe());HT.setAttribute("data-piel",v);HT.classList.toggle("piel-evento",!!forz());',
     'function aplica(){var q=pref(),v=TEMAS.dibujo(TEMAS.puesto());HT.setAttribute("data-piel",v);HT.classList.toggle("piel-evento",!!TEMAS.evento());'),
    ('la lista que otros consultan', '},lista:PIELES,elige:', '},lista:TEMAS.LISTA,elige:'),
    ('el nombre en el menú lateral',
     'function nombre(){return nomDe(efe())+(forz()?" · evento":"")}',
     'function nombre(){return TEMAS.nombre(TEMAS.puesto())+(TEMAS.evento()?" · evento":"")}'),
    ('el selector marca el suyo',
     'function selector(){var quien247=z.activeElement,v=pref(),act=v.piel||"principal",d=',
     'function selector(){var quien247=z.activeElement,v=pref(),act=TEMAS.suyo(),d='),
    ('el selector enseña la lista', "nota()+'<div class=\"pieles\">'+PIELES.map(", "nota()+'<div class=\"pieles\">'+TEMAS.LISTA.map("),
    ('el selector dice cuál es el principal',
     '"<b>"+q[1]+"</b><small>"+q[2]+"</small></button>"',
     '"<b>"+q[1]+"</b><small>"+(q[0]===TEMAS.PRINCIPAL?"El tema principal. ":"")+q[2]+"</small></button>"'),
    ('por temporada dice qué se ve el resto del año',
     '(Navidad nevada del 1 de diciembre al 6 de enero)</label>',
     "(Navidad nevada del 1 de diciembre al 6 de enero; el resto del año, '+b(TEMAS.nombre(TEMAS.PRINCIPAL))+')</label>"),
    ('una sola manera de marcar el elegido',
     'if(t){guarda("piel",t.dataset.p);O("[data-p]",d).forEach(function(o){o.setAttribute("aria-pressed",o===t?"true":"false")});p(\'[data-o=auto]\',d).checked=!1}',
     'if(t){guarda("piel",t.dataset.p);marca();p(\'[data-o=auto]\',d).checked=!1}'),
    ('quitar «por temporada» regresa al principal',
     'if(o==="auto")guarda("piel",e.target.checked?"auto":"principal");',
     'if(o==="auto"){guarda("piel",e.target.checked?"auto":"");marca()}'),
    ('marcar el elegido',
     'z.body.appendChild(d);var cierra=function(){d.remove();var e=quien247',
     'z.body.appendChild(d);var marca=function(){var s=TEMAS.suyo();O("[data-p]",d).forEach(function(o){o.setAttribute("aria-pressed",o.dataset.p===s?"true":"false")})},'
     'cierra=function(){d.remove();var e=quien247'),
)


def cambia_portal(texto: str) -> str:
    inicio, fin = _LISTA_DEL_PORTAL
    if inicio in texto:
        texto = parches.sustituye_entre(texto, inicio, fin, '').replace(inicio, _LO_QUE_QUEDA, 1)
    return parches.aplica_cambios(texto, CAMBIOS_EN_EL_PORTAL)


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
    return _COLORES.sub('', texto)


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
    sitio.cambia('portal.js', cambia_portal)
    sitio.cambia('mando-nube.js', lambda codigo: parches.aplica_cambios(codigo, CAMBIOS_EN_EL_MANDO))
    sitio.cambia('pieles.css', cambia_pieles)
    print('temas: una sola lista, en pref.js; %d dibujos del tema retirado fuera' % quita_los_dibujos(sitio))
