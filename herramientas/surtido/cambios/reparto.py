"""Qué vende cada tienda, del lado de quien juega.

Qué deja este paso en el sitio:
 1. datos.*.js: la tabla ``MDAT.surtido`` (``reglas/tabla.py``), que sale de ``datos/`` y del catálogo publicado.
 2. portal.js: el bloque «surtido» (``recursos/surtido.reglas.js`` y ``surtido.tiendas.js``): un solo pintor para todas
    las tiendas y una sola regla para comprar. Sustituye al surtido del Bazar, al de los puestos de las tierras, a los
    «Manjares de leyenda» y a las piezas de autor de cada puesto, que decidían cada uno por su cuenta.
 3. Todo lo que manda a comprar algo (el buscador, los encargos de los tenderos, la receta del día, el Cuarto) dice la
    tienda donde se vende de verdad.
 4. El libro del día anota lo que se compra en un mostrador como compra en tienda, esté en la página que esté.
 5. La hoja de estilos lleva ``recursos/surtido.css``.

Se puede volver a correr: no duplica nada.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso, reparto_de_hoy
from reglas.tabla import tabla_del_sitio

BLOQUE = 'surtido'
TABLA = 'MDAT.surtido='                                # dónde queda la tabla, en datos.*.js
PRINCIPIO_DE_LA_API = 'window.MITOPIA_CLASICA={retrato:be,'

# Lo que cada parte vieja del portal decidía por su cuenta: (de dónde, hasta dónde), las dos puntas incluidas.
SOBRAN: tuple[tuple[str, str], ...] = (
    ('function Xt(){for(var a=h.bazar||[]', 'return n}'),                                     # los doce del Bazar
    ('/* ---------- Puestos de las tierras ---------- */', '+"</a>"}).join("")+"</div>"};\n'),  # la página «puesto»
    ('var p0=M.puesto;', 'r.insertAdjacentHTML("afterend",html)});\n'),                       # sus piezas de autor
    ('/* Ambrosía y Néctar estelar: solo en el Bazar de Kiko */', 'catch(er){console.error(er)}};\n'),
    ('var P243=function(t){', 'return o};\n'),                                                # el surtido de cada puesto
)

EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    # ---- cuántas quedan y qué se puede comprar
    ('las piezas que quedan las dice el surtido, según qué es',
     'function Na(a,e){var t={mercado:12,boutique:4,pinceles:3,bazar:1}[a]||3,n=a+"|"+e+"|"+La(),r=X(n)(),o=r<.12?0:1+Math.floor(X(n+"b")()*t),'
     'i=c&&c.clasico.compras[La()];return Math.max(0,o-((i&&i[a+"|"+e])|0))}',
     'function Na(a,e,t){return $surtido.reglas.piezas(a,t,e)}'),
    ('las tarjetas preguntan por su tipo', ':s=Na(o,r),i&&', ':s=Na(o,r,n),i&&'),
    ('comprar: una sola regla para todas las tiendas',
     'if(!r)return["Ese objeto no está a la venta.",1];var o,i=!1;if(e==="com")o=r[5],i=(n==="bazar"?!!{ambrosia:1,nectar:1}[t]:n==="mercado")&&o>0;'
     'else if(e==="pin")o=r[1],i=n==="pinceles";else{if(o=r[2],r[5]||o<=0)return[r[0]+" es un premio especial: no se vende. Sale en la Rueda de la suerte, en los cofres y en el Gran Tablero.",1];'
     'if(n==="boutique")i=String(r[6]).indexOf("b:")===0;else if(n==="bazar"){if(!Ia())return["El Bazar está cerrado hoy.",1];if(i=Xt().indexOf(t)>=0,!i)return["Kiko ya no trae ese objeto hoy.",1]}'
     'else if(n.indexOf("t:")===0){if(i=P243(n.slice(2)).indexOf(t)>=0,!i)return["Ese puesto ya no trae ese objeto hoy. El surtido cambia cada día.",1]}'
     'if(c.owned.indexOf(t)>=0)return["Ya tienes "+r[0]+".",1]}if(!i)return["Ese objeto no se vende en esta tienda.",1];if(Na(n,t)<=0)',
     'var i=$surtido.reglas.impide(n,e,t);if(i)return[i,1];var o=$surtido.reglas.precio(e,t);'
     'if(e==="acc"&&c.owned.indexOf(t)>=0)return["Ya tienes "+r[0]+".",1];if(Na(n,t,e)<=0)'),
    ('lo que se compra va al renglón de las tiendas del libro del día', 'c.coins-=o,je(c,e+":"+t);var u=La(),', '$compraEnTienda(o),je(c,e+":"+t);var u=La(),'),
    ('después de comprar se vuelve a la misma tienda', '+"&tienda="+encodeURIComponent(o);Te(', '+"&tienda="+encodeURIComponent(o)+$surtido.regreso();Te('),
    ('quien entra para comprar vuelve a la misma tienda',
     'href:"entrar.html?volver="+encodeURIComponent(location.pathname.split("/").pop())}]});return}if(t.classList.contains("agotado"))',
     'href:"entrar.html?volver="+encodeURIComponent(location.pathname.split("/").pop()+$surtido.regreso().replace("&","?"))}]});return}if(t.classList.contains("agotado"))'),
    ('entrar.html acepta volver a una tienda',
     'M.entrar=function(){var a=R.get("volver")||"index.html";/^[\\w.-]+\\.html$/.test(a)',
     'M.entrar=function(){var a=R.get("volver")||"index.html";/^[\\w.-]+\\.html(\\?en=[a-z0-9-]+)?$/.test(a)'),
    ('la tarjeta de un producto puede decir su giro o su rareza',
     'function St(a,e,t,n,r){', 'function St(a,e,t,n,r,nota){'),
    ('la tarjeta de un producto puede decir su giro o su rareza (texto)',
     '+K(a,e,76)+"</div><b>"+b(o[0])+"</b><small>"+(a==="acc"?b(ea(o[1])):"")+\'</small><small class="exist">',
     '+K(a,e,76)+"</div><b>"+b(o[0])+"</b><small>"+b(nota!=null?nota:a==="acc"?ea(o[1]):"")+\'</small><small class="exist">'),
    # ---- pintar
    ('la tienda se pinta antes de revisar sus tarjetas', 'se("Esta página tuvo un problema al mostrarse. Recárgala.",!0)}Aa(),gn(),er()',
     'se("Esta página tuvo un problema al mostrarse. Recárgala.",!0)}$surtido.pinta(),Aa(),gn(),er()'),
    ('las piezas de autor las pone cada tienda con su propia tarjeta', 'window.MITOPIA_V244.piezas=MBT;\n', 'window.MITOPIA_V244.piezas=MBT;window.MITOPIA_V244.carta=carta;\n'),
    ('el surtido de los puestos ya no se ofrece aparte', 'REL:REL243,puesto:P243,autor:hoyAutor}', 'REL:REL243,autor:hoyAutor}'),
    ('la caravana ya no lleva su propia lista de comidas', 'ambrosia:1,nectar:1},BAZ245={ambrosia:1,nectar:1};', 'ambrosia:1,nectar:1};'),
    # ---- decir dónde se vende
    ('el buscador: de dónde sale un accesorio',
     'v=function(g){return g=String(g),g.indexOf("b:")===0?\'<a href="boutique-\'+g.slice(2)+\'.html">Boutique</a>\':g==="z"?\'<a href="bazar.html">Bazar (algunos días)</a>\''
     ':g.indexOf("t:")===0?\'<a href="puesto.html?t=\'+g.slice(2)+\'">Puesto de la tierra</a>\':g==="g:arbol"?',
     'v=function(g,o){return $surtido.enlaces("acc",o)||(g==="g:arbol"?'),
    ('el buscador: de dónde sale un accesorio (premios)',
     '<a href="misterio.html">Reliquia del misterio del Gran Árbol</a>\':"Premio especial (explora, adviento o rueda)"},f=function(g,m,y)',
     '<a href="misterio.html">Reliquia del misterio del Gran Árbol</a>\':"Premio especial (explora, adviento o rueda)")},f=function(g,m,y)'),
    ('el buscador: cada accesorio con su tienda', '(m[2]>0&&!m[5]?q(m[2])+" MP":"—")+"</td><td>"+v(m[6])+"</td></tr>"', '(m[2]>0&&!m[5]?q(m[2])+" MP":"—")+"</td><td>"+v(m[6],g)+"</td></tr>"'),
    ('el buscador: cada comida con su tienda',
     '"</a> · "+$e[Ja(g).tier]:\'<a href="mercado.html">Mercado</a>\')+"</td></tr>"}),f("Pinceles"',
     '"</a> · "+$e[Ja(g).tier]:$surtido.enlaces("com",g)||"Premio especial")+"</td></tr>"}),f("Pinceles"'),
    ('el buscador: cada pincel con su tienda',
     'q(m[1])+\' MP</td><td><a href="pinceles.html">Pinceles</a></td></tr>\'}),f("Especies"',
     'q(m[1])+" MP</td><td>"+$surtido.enlaces("pin",g)+"</td></tr>"}),f("Especies"'),
    ('los tenderos encargan algo que no venden ellos',
     'function wn(a){var e={mercado:1,boutique:1,bazar:1,pinceles:1};if(!e[a])return null;var t=ye(X("encargo"+a+D()));',
     'function wn(a){var e={mercado:1,boutique:1,bazar:1,pinceles:1};if(!e[a])return null;var t=ye(X("encargo"+a+D()),function(o){var i=$surtido.reglas.donde("com",o);return i.length&&i.indexOf(a)<0});'),
    ('una comida al azar puede tener condición', 'function ye(a){var e=Object.keys(h.com).filter(function(t){return!(h.platoDe&&h.platoDe[t])&&!{',
     'function ye(a,sirve){var e=Object.keys(h.com).filter(function(t){return(!sirve||sirve(t))&&!(h.platoDe&&h.platoDe[t])&&!{'),
    ('el encargo dice dónde se consigue',
     '"</b>? Te lo cambio por algo que no se vende.»")+"</p>"', '"</b>? Te lo cambio por algo que no se vende.»<br><small>Se vende en "+$surtido.enlaces("com",a.id)+".</small>")+"</p>"'),
    ('el encargo lleva a la tienda que lo vende', ':\'<a class="btn chico gris" href="mercado.html">Buscarlo</a>\')+"</div>"',
     ':\'<a class="btn chico gris" href="\'+$surtido.reglas.direccion($surtido.reglas.donde("com",a.id)[0])+\'">Buscarlo</a>\')+"</div>"'),
    ('los encargos en cadena dicen dónde se vende lo que piden',
     '\' <small class="nota">Cómpralo en el <a href="mercado.html">Mercado</a> o búscalo en tu <a href="mochila.html">mochila</a>.</small>\'',
     '\' <small class="nota">Se vende en \'+$surtido.enlaces("com",st[2])+\'; mira también en tu <a href="mochila.html">mochila</a>.</small>\''),
    ('la propuesta de Misha dice dónde se vende lo que falta',
     '(pi[2]?"":\' <small class="nota">Te falta alguno de los dos: búscalos en el Mercado.</small>\')',
     '(pi[2]?"":\' <small class="nota">\'+pi.slice(0,2).filter(function(cual){return!(c.inv[cual]>0)&&$surtido.reglas.donde("com",cual).length}).map(function(cual){'
     'return b(h.com[cual][0])+": "+$surtido.enlaces("com",cual)}).join(". ")+"</small>")'),
    ('la primera comida del Mitpet', 'Si se acaba, el Mercado del Centro de Mitopía vende de todo.', 'Si se acaba, cada tienda de comida vende lo suyo: la fruta está en el Supermercado y el pan, en la Panadería.'),
    ('las piezas del cuarto dicen sus tiendas',
     '<div class="in"><p>Cada tierra vende sus piezas en su puesto: \'+tierras().map(function(z){return\'<a href="puesto.html?t=\'+z+\'">\'+b(TN(z))+"</a>"}).join(" · ")+".</p>"',
     '<div class="in"><p>Cada tierra vende sus piezas en su puesto: \'+tierras().map(function(z){return\'<a href="\'+$surtido.reglas.direccion($surtido.reglas.puestoDe(z))+\'">\'+b(TN(z))+"</a>"}).join(" · ")+\'. Las de jardín están en la <a href="jardin.html">Floristería</a>.</p>\''),
    # ---- las curiosidades viven en el Baúl de las mareas
    ('el puesto de fin de semana del Centro es del Capitán Ancla',
     'href="curiosidades.html" style="\'+le(I[0],I[1])+\'" aria-label="Puesto de fin de semana: ir a Curiosidades" title="Puesto de fin de semana">',
     'href="curiosidades.html?en=coralina-baul-de-las-mareas" style="\'+le(I[0],I[1])+\'" aria-label="El Capitán Ancla vino de Ciudad Coralina con su baúl: ver las curiosidades" title="El baúl del Capitán Ancla, solo en fin de semana">'),
    ('la tienda de Pelusi se llama como lo que vende (última página visitada)', '"boutique.html":"Boutique","juegos.html"', '"boutique.html":"Tienda de Magia","juegos.html"'),
    ('la tienda de Pelusi se llama como lo que vende (encargos en cadena)',
     '"Boutique de Pelusi","El escaparate de la Boutique","«¡Voy a renovar el escaparate de la Boutique y necesito',
     '"Tienda de Magia de Pelusi","El escaparate de Pelusi","«¡Voy a renovar el escaparate de la Tienda de Magia y necesito'),
    ('Explorar tiendas: primero las de Mitopía, todas las del Centro',
     '[["mercado.html","Supermercado de Nutro","supermercado"],["boutique.html","Boutique de Pelusi","magia"],["bazar.html","Bazar de Kiko","bazar"],["pinceles.html","Pinceles de Pincelito","arte"]]'
     '.map(function(i){return\'<a class="tarjeta" href="\'+i[0]+\'"><div class="marco-obj"><img src="img/tenderos22/\'+i[2]+\'-retrato.webp" alt="" width="480" height="480" loading="lazy" style="width:100%;height:100%;object-fit:cover;border-radius:10px"></div><b>\'+b(i[1])+"</b><small>Tienda de Mitopía</small></a>"}).join("")+"</div>";o+=\'<div class="caja"><h2>Tiendas de jugadores (\'',
     '$surtido.retratos("isla")+\'<p class="centro"><a class="btn azul" href="biblia.html?ver=tiendas">Todas las tiendas, tierra por tierra</a></p>\';o+=\'<div class="caja"><h2>Tiendas de jugadores (\''),
    ('Explorar tiendas (el principio de la lista)', 'var o=\'<div class="tarjetas">\'+$surtido.retratos("isla")', 'var o=$surtido.retratos("isla")'),
    # ---- los letreros del mapa del Centro
    ('el letrero del Bazar no dice «Abierto» cuando Kiko no está (mapa)', '"Cajero 24 h":o?"¡Llegó mercancía!":"Abierto";e.insert', '"Cajero 24 h":s==="bazar.html"&&!Ia()?"Hoy no vino":o?"¡Llegó mercancía!":"Abierto";e.insert'),
    ('el letrero del Bazar no dice «Abierto» cuando Kiko no está (Centro)', '"Cajero 24 h":f?"¡Llegó mercancía!":"Abierto";r+=', '"Cajero 24 h":I==="bazar"&&!Ia()?"Hoy no vino":f?"¡Llegó mercancía!":"Abierto";r+='),
    ('solo brilla el letrero de quien recibió mercancía (mapa)', '<span class="estado-t\'+(o&&s!=="banco.html"?" nuevo":"")', '<span class="estado-t\'+(/mercancía/.test(d)?" nuevo":"")'),
    ('solo brilla el letrero de quien recibió mercancía (Centro)', '<span class="estado-t\'+(f&&I!=="banco"?" nuevo":"")', '<span class="estado-t\'+(/mercancía/.test(Xe)?" nuevo":"")'),
    ('las tiendas de las tierras y la Biblia se ven sin cuenta', 'mapa:1,tiendas:1,records:1', 'mapa:1,tiendas:1,puesto:1,biblia:1,records:1'),
    ('del Centro se va a todas las tiendas', '<a class="btn chico" href="curiosidades.html">\'+N("bolsa")+" Curiosidades</a>"', '<a class="btn chico" href="tiendas.html">\'+N("bolsa")+" Tiendas</a>"'),
    ('las postales se consiguen en el Baúl de las mareas', 'Se consiguen en <a href="curiosidades.html?ver=rec">Curiosidades</a>.',
     'Se consiguen con el Capitán Ancla, en el <a href="curiosidades.html?en=coralina-baul-de-las-mareas&ver=rec">Baúl de las mareas</a>.'),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def con_la_tabla(datos: str, tabla: dict) -> str:
    return parches.pon_bloque(datos, BLOQUE, '%s%s;' % (TABLA, parches.json_compacto(tabla)))


def portal(texto: str) -> str:
    for desde, hasta in SOBRAN:
        texto = parches.quita_entre(texto, desde, hasta)
    texto = _sin_las_paginas_que_ya_no_pinta(texto)
    texto = parches.aplica_cambios(texto, EN_EL_PORTAL)
    return parches.pon_bloque_antes(texto, PRINCIPIO_DE_LA_API, BLOQUE, recurso('surtido.reglas.js') + recurso('surtido.tiendas.js'))


def _sin_las_paginas_que_ya_no_pinta(texto: str) -> str:
    """Quita ``M.bazar`` y el primer ``M.buscar`` (hay otro después, que es el que manda)."""
    for pinta, sigue in (('M.bazar=function(){var a=p("#bazar-dyn");', 'M.banco='), ('M.buscar=function(){var a=p("#buscar-dyn");if(a){var e=String(R.get("q")||"").trim(),t=R.get("en")||"todo",n=p("#q"),r=p("#en");if(n&&(n.value=e),r&&(r.value=t),e.length<2', 'M.calculadora=')):
        desde = texto.find(pinta)
        if desde >= 0:
            texto = texto[:desde] + texto[texto.index(sigue, desde):]
    return texto


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    tabla = tabla_del_sitio(reparto_de_hoy(sitio))
    sitio.cambia(sitio.unico('datos.*.js'), lambda datos: con_la_tabla(datos, tabla))
    sitio.cambia('portal.js', portal)
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, BLOQUE, recurso('surtido.css')))
    print('reparto: %d tiendas · %d giros' % (len(tabla['tiendas']), len(tabla['giros'])))
