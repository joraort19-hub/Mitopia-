"""Las palancas de la economía y el libro del día, del lado de quien juega.

Qué deja este paso en el sitio:
 1. portal.js, bloque ``recursos/economia.portal.js``: de ahí salen el interés del banco, su máximo, los premios de las
    ruedas y el premio doble. Antes cada número estaba escrito donde se usaba (tres veces el interés, siete los premios).
 2. El libro del día: al guardar una partida se anota cuánto ganó y gastó, y en qué parte de Mitopía
    (``datos/origenes.json``). De ahí sale el tablero de la pestaña Economía.
 3. en-linea.js: los premios de JROV se anotan aparte en el libro, y el libro por sí solo no hace subir la partida.
 4. calculadora.html y rueda.html dicen los números que valen hoy.

``datos/palancas.json`` son los números de fábrica, los mismos que ``mitopia_ajuste`` en el servidor
(``pruebas/prueba_datos.py`` revisa que coincidan). El tope diario de los juegos y su premio doble viven en el medidor
(``../v268/recursos/medidor.portal.js``), que usa ``$palanca`` y ``$porDoble`` de este bloque: después de este paso hay que
volver a correr ``medidor`` de ``../v268``.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import dato, recurso

BLOQUE = 'economía'

EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('cada vez que se guarda la partida se anota en su libro',
     'function Le(){if(!x)return!1;c.last=Date.now();', 'function Le(){if(!x)return!1;$libro(c,$origenDe(_));c.last=Date.now();'),
    ('quien cambia la partida por su cuenta también anota',
     'alAbrir:function(){return Math.max(0,alAbrir256)}}', 'alAbrir:function(){return Math.max(0,alAbrir256)},anota:$libro}'),
    ('cobrar los intereses',
     'var e=Math.min(5e4,Math.floor(a.boveda*.01));return a.boveda+=e',
     'var e=$interesDe(a.boveda);if(!e)return["Por ahora el banco no paga intereses. Tus ahorros siguen seguros.",1];return a.boveda+=e'),
    ('los intereses de hoy, en el banco',
     '<td class="n">\'+(e.interesClasico===D()?"✔ cobrados":q(Math.min(5e4,Math.floor(e.boveda*.01)))+" MP")',
     '<td class="n" id="interes-del-banco">\'+$interesDeHoy()'),
    ('la calculadora', 's=i>=1e4?Math.min(5e4,Math.floor(i*.01)):0', 's=i>=1e4?$interesDe(i):0'),
    ('la calculadora dice el interés de hoy',
     'if(a){var t=function(){var n=Math.max(0,Math.floor(+a.value||0)),r="<tr><th>Días</th>',
     'if(a){var t=function(){p("#interes-hoy").textContent=$diceElInteres();var n=Math.max(0,Math.floor(+a.value||0)),r="<tr><th>Días</th>'),
    ('y se pone al día si JROV lo mueve', 'e.innerHTML=r};a.addEventListener("input",t),t()}},M.reabastecimiento',
     'e.innerHTML=r};a.addEventListener("input",t),addEventListener("mitopia-mundo",t),t()}},M.reabastecimiento'),
    ('girar una rueda sin cuenta en la nube',
     'var s=["Ganaste 5,000 Mitopuntos.","Ganaste 10,000 Mitopuntos.","","¡Ganaste 25,000 Mitopuntos!","La rueda se detuvo en «¡Nada!». Mañana tendrás más suerte.","",'
     '"¡¡Ganaste 50,000 Mitopuntos!!",""][o];if([0,1,3,6].indexOf(o)>=0&&(c.coins+=[5e3,1e4,0,25e3,0,0,5e4][o]),o===2){',
     'var $mp=$premiosDeLaRueda()[o],s=$dichoDeLaRueda(o,$mp);c.coins+=$mp;if(o===2){'),
    ('lo que dice al ganar comida', 'je(c,"com:"+u),s="Ganaste "+h.com[u][0]+"."}if(o===5){', 'je(c,"com:"+u),s=$dichoDeLaRueda(o,0,u)}if(o===5){'),
    ('lo que dice al ganar un pincel', 'je(c,"pin:"+d),s="¡Ganaste el "+h.pin[d][0]+"!"}return o===7', 'je(c,"pin:"+d),s=$dichoDeLaRueda(o,0,d)}return o===7'),
    ('el premio mayor', 'return o===7&&(t.ruedaGrande=1,c.coins+=1e5,s="¡¡PREMIO MAYOR!! Ganaste 100,000 Mitopuntos."),t.ruedaRes=o', 'return o===7&&(t.ruedaGrande=1),t.ruedaRes=o'),
    ('las rebanadas de la rueda',
     'TX=["5,000","10,000","Comida","25,000","¡Nada!","Pincel","50,000","100,000"],W=window.Rueda22&&Rueda22.crea(a,RQ[0],SL.map(function(o){return"<b>"+TX[o]+"</b>"+IC[o]}));',
     'W=window.Rueda22&&Rueda22.crea(a,RQ[0],SL.map(function(o){return"<b></b>"+IC[o]})),$rotula=function(){$rotulaLaRueda(a,SL)};$rotula();addEventListener("mitopia-mundo",$rotula);'),
    ('la lista «Premios de la rueda»', 't.map(function(l){return"<li><b>"+b(l[0])+"</b> <span>"+l[1]+" %</span></li>"})',
     't.map(function(l,i){return"<li><b>"+b($listaDeLaRueda()[i])+"</b> <span>"+l[1]+" %</span></li>"})'),
    ('el cuadro del premio de la rueda',
     'var premio=function(o,obj,msg,rk){', 'var premio=function(o,obj,msg,rk,mp){'),
    ('el cuadro no vuelve a escribir los premios', ',MP=[5e3,1e4,0,25e3,0,0,5e4,1e5],t=obj?', ',t=obj?'),
    ('ni los busca',
     """(MP[o]>=5e4?" bolsa":MP[o]>=25e3?" pila":"")+'" aria-hidden="true"><span class="moneda"></span></span>';nom=q(MP[o])+" Mitopuntos\"""",
     """(mp>=5e4?" bolsa":mp>=25e3?" pila":"")+'" aria-hidden="true"><span class="moneda"></span></span>';nom=q(mp)+" Mitopuntos\""""),
    ('el premio que sorteó este dispositivo', 'premio(o,ob,[r[0]].concat(ms).join(" "),rk);fin()', 'premio(o,ob,[r[0]].concat(ms).join(" "),rk,$premiosDeLaRueda()[o]);fin()'),
    ('el premio que sorteó el servidor',
     '" Ya usaste tus "+$rmax+" vueltas de hoy en esta rueda."),rk);fin()', '" Ya usaste tus "+$rmax+" vueltas de hoy en esta rueda."),rk,d.mp);fin()'),
)
# Los premios que salen en cualquier página (subir de nivel, misiones, logros, vínculo…) los da $regala, que los anota con
# los regalos y no con la página donde tocó: (de qué es, lo que rodea a la cuenta, los Mitopuntos).
REGALOS: tuple[tuple[str, str, str], ...] = (
    ('subir de nivel', 'var t=c.level*2e3;%s,e.push(', 't'),
    ('sellos de visita', 'if(v[0]===m.dias){%s;', 'v[1]'),
    ('misiones', 'm.misTot++;%s;', 'l[2]'),
    ('cofre de las misiones', 'mi.cofre=1;%s;', '1e4'),
    ('logros', 'm.log[k]=Date.now();%s;', 'TP[t]'),
    ('camino de niveles', 'var pr=2e3*m.nc;%s;', 'pr'),
    ('cada paso de la guía', 'var st=GS[g.p];g.p++;%s;', '2e3'),
    ('toda la guía', 'g.fin=1;%s;', '1e4'),
    ('vínculo', 'var pr=3e3*nv;%s;', 'pr'),
    ('expediciones', 'out=[];\n    %s;', 'e.mp'),
    ('cada paso de un encargo', 's.p++;%s;', 'PASO_MP'),
    ('un encargo completo', 'var pr=ch[7],t=pr[0],ex="";%s;', 't'),
    ('fama', 'm.famaN[k]=nv;%s;', 'FPR[nv]'),
    ('hora dorada', 'm.propD[$ti]=hoy;%s;', '2e3'),
)

# Dos lugares escriben lo que sorteó el servidor; los dos empiezan igual y solo cambia cómo buscan el nombre de la comida.
ABRE_EL_DICHO = 'var s=["Ganaste 5,000 Mitopuntos.",'
CIERRA_EL_DICHO = '¡¡PREMIO MAYOR!! Ganaste 100,000 Mitopuntos."][o]'
EL_DICHO = 'var s=$dichoDeLaRueda(o,d.mp,d.objeto)'

EN_LINEA: tuple[parches.Cambio, ...] = (
    ('los premios de JROV se anotan aparte', '          S.last = Date.now(); M().escribe(L.uid, S);', '          M().anota(S, "premios"); S.last = Date.now(); M().escribe(L.uid, S);'),
    # El libro se deduce de lo demás. Si contara como un cambio, abrir una página en un dispositivo haría que la nube
    # tirara lo que otro está por subir.
    ('el libro solo no hace que la partida suba', 'hambre, hora del último guardado) */', 'hambre, hora del último guardado, libro del día) */'),
    ('el libro queda fuera de la huella', 'delete c.last; delete c.firma; delete c._f;', 'delete c.last; delete c.firma; delete c._f; delete c.libro;'),
)
EN_LA_CALCULADORA = ('El banco paga 1 % diario, hasta 50,000 Mitopuntos por día.', 'El banco paga <span id="interes-hoy">1 % diario, hasta 50,000 Mitopuntos por día</span>.')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def el_dicho_del_servidor(portal: str) -> str:
    while CIERRA_EL_DICHO in portal:
        hasta = portal.index(CIERRA_EL_DICHO)
        desde = portal.rindex(ABRE_EL_DICHO, 0, hasta)
        portal = portal[:desde] + EL_DICHO + portal[hasta + len(CIERRA_EL_DICHO):]
    return portal


def el_portal(portal: str) -> str:
    regalos = [(que, rodea % ('c.coins+=' + mp), rodea % ('$regala(%s)' % mp)) for que, rodea, mp in REGALOS]
    portal = el_dicho_del_servidor(parches.aplica_cambios(portal, (*EN_EL_PORTAL, *regalos)))
    bloque = recurso('economia.portal.js')
    for hueco, datos in (('/*PALANCAS*/null', 'palancas'), ('/*ORIGENES*/null', 'origenes')):
        bloque = parches.reemplaza(bloque, hueco, parches.json_compacto(dato(datos)))
    return parches.pon_bloque_antes(portal, 'window.MITOPIA_CLASICA={retrato:be,', BLOQUE, bloque)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('portal.js', el_portal)
    sitio.cambia('en-linea.js', lambda texto: parches.aplica_cambios(texto, EN_LINEA))
    sitio.cambia('calculadora.html', lambda pagina: parches.reemplaza(pagina, *EN_LA_CALCULADORA))
    print('economía: palancas, premio doble en las ruedas y libro del día')
