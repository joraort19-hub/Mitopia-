"""Las palancas de la economía y el libro del día, del lado de quien juega.

Qué deja este paso en el sitio:
 1. portal.js, bloque ``recursos/economia.portal.js``: de ahí salen el interés del banco, su máximo, los premios de las
    ruedas y el premio doble. Antes cada número estaba escrito donde se usaba (tres veces el interés, siete los premios).
 2. El libro del día: al guardar una partida se anota cuánto ganó y gastó, y en qué parte de Mitopía
    (``datos/origenes.json``). De ahí sale el tablero de la pestaña Economía.
 3. calculadora.html y rueda.html dicen los números que valen hoy.

``datos/palancas.json`` son los números de fábrica, los mismos que ``mitopia_ajuste`` en el servidor
(``pruebas/centro_servidor.py`` revisa que coincidan).
"""
from comun import parches
from comun.sitio import Sitio

from cambios import dato, recurso

BLOQUE = 'economía'

EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('cada vez que se guarda la partida se anota en su libro',
     'function Le(){if(!x)return!1;c.last=Date.now();', 'function Le(){if(!x)return!1;$libro(c,$origenDe(_));c.last=Date.now();'),
    ('quien cambia la partida por su cuenta también anota',
     'window.MITOPIA_CLASICA={retrato:be,', 'window.MITOPIA_CLASICA={anota:$libro,retrato:be,'),
    ('cobrar los intereses',
     'var e=Math.min(5e4,Math.floor(a.boveda*.01));return a.boveda+=e',
     'var e=$interesDe(a.boveda);if(!e)return["Por ahora el banco no paga intereses. Tus ahorros siguen seguros.",1];return a.boveda+=e'),
    ('los intereses de hoy, en el banco', 'q(Math.min(5e4,Math.floor(e.boveda*.01)))', 'q($interesDe(e.boveda))'),
    ('la calculadora', 's=i>=1e4?Math.min(5e4,Math.floor(i*.01)):0', 's=i>=1e4?$interesDe(i):0'),
    ('la calculadora dice el interés de hoy',
     'M.calculadora=function(){var a=p("#calc-n"),e=p("#calc-t");if(a){',
     'M.calculadora=function(){var a=p("#calc-n"),e=p("#calc-t");if(a){p("#interes-hoy").textContent=$diceElInteres();'),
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
# Dos lugares escriben lo que sorteó el servidor; los dos empiezan igual y solo cambia cómo buscan el nombre de la comida.
ABRE_EL_DICHO = 'var s=["Ganaste 5,000 Mitopuntos.",'
CIERRA_EL_DICHO = '¡¡PREMIO MAYOR!! Ganaste 100,000 Mitopuntos."][o]'
EL_DICHO = 'var s=$dichoDeLaRueda(o,d.mp,d.objeto)'

EN_LINEA: tuple[parches.Cambio, ...] = (
    ('los premios de JROV se anotan aparte', '          S.last = Date.now(); M().escribe(L.uid, S);', '          M().anota(S, "premios"); S.last = Date.now(); M().escribe(L.uid, S);'),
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
    portal = el_dicho_del_servidor(parches.aplica_cambios(portal, EN_EL_PORTAL))
    bloque = recurso('economia.portal.js')
    for hueco, datos in (('/*PALANCAS*/null', 'palancas'), ('/*ORIGENES*/null', 'origenes')):
        bloque = parches.reemplaza(bloque, hueco, parches.json_compacto(dato(datos)))
    return parches.pon_bloque_antes(portal, 'window.MITOPIA_CLASICA={anota:$libro,', BLOQUE, bloque)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('portal.js', el_portal)
    sitio.cambia('en-linea.js', lambda texto: parches.aplica_cambios(texto, EN_LINEA))
    sitio.cambia('calculadora.html', lambda pagina: parches.reemplaza(pagina, *EN_LA_CALCULADORA))
    print('economía: palancas, premio doble en las ruedas y libro del día')
