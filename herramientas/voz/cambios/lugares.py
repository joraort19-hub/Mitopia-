"""Los nombres de las tierras con su artículo: «en la Caldera de Engranes», «del Centro de Mitopía», «al Oasis Espejismo».

Las frases que se arman solas pegaban el nombre tal cual («Fama en Caldera de Engranes»). Ahora lo piden con su preposición
a ``MITOPIA_VOZ.lugar`` (pref.js, paso «fechas»); en el portal, por la clave de la tierra, a ``$conLugar``
(``recursos/lugares.portal.js``). Los títulos ganados («Leyenda de Centro de Mitopía») se guardan como están, porque el
servidor los compara letra por letra, y se corrigen al enseñarlos.

En las páginas ya escritas, corrige el artículo que quedó separado del nombre por la etiqueta de un enlace
(``reglas/lugares.py``); el resto lo hace la tabla del paso «textos».
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso
from reglas.lugares import con_articulos

BLOQUE = 'lugares-en-frase'
ANCLA_EN_EL_PORTAL = 'window.MITOPIA_CLASICA={retrato:be,'

CAMBIOS_EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('estampa nueva', '"+$te+" de 4 de "+$tt[$ti]+" para', '"+$te+" de 4 "+$conLugar("de",$ti)+" para'),
    ('sorpresa escondida', 'la sorpresa escondida de "+$tt[$ti]+"!', 'la sorpresa escondida "+$conLugar("de",$ti)+"!'),
    ('sorpresa escondida, en el diario', 'una sorpresa escondida en "+($tt[$ti]||"Mitopía")+"!"', 'una sorpresa escondida "+$conLugar("en",$ti)+"!"'),
    ('estampas del álbum', 'aria-label="Estampa \'+i+" de "+b($tt[r])+', 'aria-label="Estampa \'+i+" "+b($conLugar("de",r))+'),
    ('recuerdo de una tierra', 'n:"Recuerdo de "+($tt[m]||m)', 'n:"Recuerdo "+$conLugar("de",m)'),
    ('visita primero (al usarlo)', '["Primero visita "+($tt[e.x.t||e.x.r]||"esa tierra")+"."', '["Primero visita "+$conLugar("",e.x.t||e.x.r||"esa tierra")+"."'),
    ('visita primero (en la lista)', '"<small>Visita primero "+b($tt[w.x.t||w.x.r]||"esa tierra")', '"<small>Visita primero "+b($conLugar("",w.x.t||w.x.r||"esa tierra"))'),
    ('un cofre cerrado', 'cuando ya visitaste "+($tt[e.x.t]||"su tierra")+"."', 'cuando ya visitaste "+$conLugar("",e.x.t||"su tierra")+"."'),
    ('la carta de un Mitpet', '.replace("{T}",$tt[tie]||"la isla")', '.replace(/(\\S+) \\{T\\}/,function(_,p){return $conLugar(p,tie)})'),
    ('estampa de una expedición', '"la estampa "+fal[0]+" de "+$tt[e.tie]', '"la estampa "+fal[0]+" "+$conLugar("de",e.tie)'),
    ('volvió, en el diario', '" por "+($tt[e.tie]||"Mitopía")+"."', '" "+$conLugar("por",e.tie)+"."'),
    ('volvió, en el aviso', '" volvió de "+$tt[e.tie]+"!"', '" volvió "+$conLugar("de",e.tie)+"!"'),
    ('salió, en el diario', 'W("Salí de "+d[0].toLowerCase()+" a "+$tt[tie]+".")', 'W("Salí de "+d[0].toLowerCase()+" "+$conLugar("a",tie)+".")'),
    ('salió, en el aviso', '" salió de "+d[0].toLowerCase()+" a "+$tt[tie]+". Vuelve', '" salió de "+d[0].toLowerCase()+" "+$conLugar("a",tie)+". Vuelve'),
    ('los tres secretos de un mapa', 'los 3 secretos de "+hzNombre(lug)+"!', 'los 3 secretos "+$conLugar("de",lug)+"!'),
    ('está de expedición', '" está de expedición en "+$tt[t.exp.tie]+"', '" está de expedición "+$conLugar("en",t.exp.tie)+"'),
    ('está de viaje, en su página', '[0].toLowerCase()+" en "+b($tt[t.exp.tie])+\'. Vuelve', '[0].toLowerCase()+" "+b($conLugar("en",t.exp.tie))+\'. Vuelve'),
    ('está de viaje, en la lista', '" en <b>"+b($tt[e.tie])+"</b></p>"', '" <b>"+b($conLugar("en",e.tie))+"</b></p>"'),
    ('las que volvieron', '" en "+b($tt[o.tie]||"")+": "', '" "+b($conLugar("en",o.tie))+": "'),
    ('dónde busca un brillo', 'escondido en el mapa de \'+b(hzNombre(k))+"', 'escondido en \'+b($elMapaDe(k))+"'),
    ('dónde está un secreto del misterio', 'escondido en el mapa de <a href="\'+lugarPag(lg)+\'">\'+b(lugarNom(lg))+"</a>', 'escondido en <a href="\'+lugarPag(lg)+\'">\'+b($elMapaDe(lg))+"</a>'),
    ('el mapa del mundo, en Secretos', 'HZN={central:"Mapa de Mitopía Central"}', 'HZN={central:"Mapa del mundo"}'),
    ('el mapa del mundo, en Mundo vivo', 'k==="central"?"Mitopía Central":$tt[k]||k', 'k==="central"?"Mapa del mundo":$tt[k]||k'),
    ('sube tu fama', '[1].toLowerCase()+" en "+$tt[k]+"!"', '[1].toLowerCase()+" "+$conLugar("en",k)+"!"'),
    ('título ganado', 'nv===4?"Ganaste el título «Leyenda de "+$tt[k]+"».', 'nv===4?"Ganaste el título «Leyenda "+$conLugar("de",k)+"».'),
    ('hora dorada', '"Hora dorada en "+$tt[$ti]', '"Hora dorada "+$conLugar("en",$ti)'),
    ('la fama de una fiesta', '" La fama en "+b($tt[f[5]])+" vale', '" La fama "+b($conLugar("en",f[5]))+" vale'),
    ('tu fama en una tierra', '"<b>Tu fama en "+b($tt[k])+": "', '"<b>Tu fama "+b($conLugar("en",k))+": "'),
    ('viajeros que ya saludaste', '</b> en "+(m.vis[o.k]===D()?b(lugarNom(o.k))+', '</b> en "+(m.vis[o.k]===D()?b($conLugar("",o.k))+'),
    ('viajeros por saludar', '\'<a href="\'+lugarPag(o.k)+\'">\'+b(lugarNom(o.k))+"</a>")', '\'<a href="\'+lugarPag(o.k)+\'">\'+b($conLugar("",o.k))+"</a>")'),
    ('quién está de visita', '\'<a href="\'+lugarPag(vs[0].k)+\'">\'+b(lugarNom(vs[0].k))+"</a>"', '\'<a href="\'+lugarPag(vs[0].k)+\'">\'+b($conLugar("",vs[0].k))+"</a>"'),
    ('sube tu fama, desde el servidor', '"¡Ya eres "+String(a.nombre).toLowerCase()+" en "+($tt[a.k]||a.k)+"!"', '"¡Ya eres "+V.nombreDeFama(a.nivel).toLowerCase()+" "+$conLugar("en",a.k)+"!"'),
    ('los niveles de fama se llaman igual en los dos lados', 'nivelF:nivelF,tabla:', 'nivelF:nivelF,nombreDeFama:function(nivel){return FN[nivel][1]},tabla:'),
    ('título ganado, desde el servidor', 'a.nivel===4?"Ganaste el título «Leyenda de "+$tt[a.k]+"».', 'a.nivel===4?"Ganaste el título «Leyenda "+$conLugar("de",a.k)+"».'),
    ('hora dorada, desde el servidor', '"Hora dorada en "+($tt[a.k]||a.k)', '"Hora dorada "+$conLugar("en",a.k)'),
    ('el título en tu estatua', 'b(m.tit||"Coleccionista de "', 'b(MITOPIA_VOZ.conArticulos(m.tit||"")||"Coleccionista de "'),
    ('el título en las estatuas de la Plaza', 'b(s.titulo||"Coleccionista de "', 'b(MITOPIA_VOZ.conArticulos(s.titulo||"")||"Coleccionista de "'),
    ('el título en el perfil', '" <b>«"+b(d.titulo)+"»</b>"', '" <b>«"+b(MITOPIA_VOZ.conArticulos(d.titulo))+"»</b>"'),
    ('al elegir título', '"Ahora tu título es «"+t+"»."', '"Ahora tu título es «"+MITOPIA_VOZ.conArticulos(t)+"»."'),
    ('al elegir título, desde el servidor', '"Ahora tu título es «"+arg+"»."', '"Ahora tu título es «"+MITOPIA_VOZ.conArticulos(arg)+"»."'),
    ('los títulos por elegir', "'+encodeURIComponent(t)+'\">'+b(t)+\"</a>\"", "'+encodeURIComponent(t)+'\">'+b(MITOPIA_VOZ.conArticulos(t))+\"</a>\""),
)
CAMBIO_EN_LOS_LUGARES = ('volver a la tierra', '"Volver a " + tierra.nombre', 'MITOPIA_VOZ.lugar("Volver a", tierra.nombre)')


def configura(argumentos) -> None:
    """No necesita opciones."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('portal.js', lambda portal: parches.pon_bloque_antes(
        parches.aplica_cambios(portal, CAMBIOS_EN_EL_PORTAL), ANCLA_EN_EL_PORTAL, BLOQUE, recurso('lugares.portal.js')))
    sitio.cambia('lugares.js', lambda lugares: parches.aplica_cambios(lugares, (CAMBIO_EN_LOS_LUGARES,)))
    corregidas = [pagina for pagina in sitio.archivos('*.html') if sitio.cambia(pagina, con_articulos)]
    print('lugares: %d frases que se arman solas y %d páginas, con el artículo de cada tierra' % (len(CAMBIOS_EN_EL_PORTAL) + 1, len(corregidas)))
