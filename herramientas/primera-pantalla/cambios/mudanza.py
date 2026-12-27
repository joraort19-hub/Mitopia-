"""La primera hora como historia (mejora 4): los seis pasos de Don Sabio son «la mudanza de tu Mitpet».

1. portal.js, bloque ``$mudanza`` (recursos/mudanza.portal.js): las tarjetas de la historia. En el lugar de cada
   paso, la escena con lo que el Mitpet pide; en las demás páginas, una tira; al cumplirlo, el festejo; al final, su
   primer objeto con función y la invitación a su primera foto. El objeto es una mochila para la maleta de
   expedición si el sitio ya les da uso a los accesorios (``window.MITOPIA_TESOROS``); si no, un mueble del Cuarto.
2. portal.js, módulo de progreso (v23.6): los pasos toman sus textos de la mudanza, sus tarjetitas de premio hablan
   de ella y la tarjeta de Don Sabio deja su lugar. Cuándo se cumple cada paso y lo que premia no cambia, así que
   quien iba a medias sigue donde iba.
3. portal.js: se retira el recorrido de cinco tarjetas de la portada; la historia empieza desde «Hoy en Mitopía».
4. Hasta qué paso ya se festejó se anota con lo mirado (ver ``cambios/mirado.py``): no cuenta como avance para la nube.
5. Hoja de estilo: recursos/mudanza.css. Con la mudanza en pantalla, la criatura que acompaña no abre su globo, que
   en el celular tapaba el texto de la guía.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import ANCLA_EN_EL_PORTAL, al_cargar, mirado, recurso

BLOQUE = 'mudanza'
ARRANQUE = al_cargar('$mudanza().empieza()')

# Los pasos de la guía: [título, texto, página, botón, ¿cumplido?]. Los textos vienen de $mudanzaGuion().PASOS.
ABRE_LOS_PASOS = '/* Primera hora guiada con Don Sabio */\n'
CIERRA_LOS_PASOS = 'var SABIO='
PASOS_DE_LA_MUDANZA = (
    'var GS=[function(){return c.pets.length>0},function(){return(c.stats.comidas|0)>0},'
    'function(){return $tc(c.clasico.visTie||{})>0},function(){return(c.stats.games|0)>0},'
    'function(){return(c.clasico.m236.ruedasTot|0)>0||ruedasHoy()>0},function(){return(c.clasico.m236.misTot|0)>0}]'
    '.map(function(cumplido,i){var paso=$mudanzaGuion().PASOS[i];return[paso.titulo,paso.cuenta,paso.pagina,paso.boton,cumplido]});\n'
)

# La tarjeta de Don Sabio: su función queda vacía porque la mudanza pone la suya al cargar.
ABRE_LA_TARJETA = '/* Tarjeta de Don Sabio arriba de la página mientras dura la primera hora */\n'
CIERRA_LA_TARJETA = '/* ---- páginas nuevas ---- */'
TARJETA_DE_LA_MUDANZA = 'function tarjetaSabio(){}      /* ahora es «la mudanza de tu Mitpet»: la pone $mudanza */\n\n'

# El recorrido de bienvenida de la portada (cinco tarjetas): se retira entero.
ABRE_EL_RECORRIDO = 'function Ir(){'
CIERRA_EL_RECORRIDO = 'var Fr=ee;'

CAMBIOS_EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('la tarjetita de premio de cada paso habla de la mudanza',
     '{var st=GS[g.p];g.p++;c.coins+=2e3;fe(3,msg);avisa(SABIO,"Don Sabio: ¡muy bien!","Paso "+g.p+" de "+GS.length+": "+st[0]+".",MP(2e3),1)}',
     '{g.p++;c.coins+=2e3;fe(3,msg);avisa.apply(null,$mudanzaPremio(g.p-1,MP(2e3)))}'),
    ('al terminar llega el regalo de la mudanza',
     'avisa(SABIO,"¡Terminaste la primera hora!","Don Sabio dice: «Ya conoces lo principal de Mitopía. Ahora el mundo es tuyo».",MP(1e4))',
     'avisa.apply(null,$mudanzaTermina(g,MP(1e4)))'),
    ('el recuadro de la página de misiones se llama como la historia',
     '" Primera hora con Don Sabio</h2>', '" La mudanza de tu Mitpet</h2>'),
    ('el recuadro de la página de misiones: mudanza terminada',
     '"¡Terminaste la primera hora guiada!"', '"¡Terminaron la mudanza! Tu Mitpet ya vive en Mitopía."'),
    ('el recuadro de la página de misiones: seguir con la mudanza',
     '>Mostrar la guía otra vez</button>', '>Seguir con la mudanza</button>'),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def cambia_el_portal(portal: str) -> str:
    portal = parches.pon_bloque_antes(portal, ANCLA_EN_EL_PORTAL, BLOQUE, recurso('mudanza.portal.js').rstrip('\n') + '\n' + ARRANQUE)
    portal = parches.sustituye_entre(portal, ABRE_LOS_PASOS, CIERRA_LOS_PASOS, PASOS_DE_LA_MUDANZA)
    portal = parches.sustituye_entre(portal, ABRE_LA_TARJETA, CIERRA_LA_TARJETA, TARJETA_DE_LA_MUDANZA)
    portal = parches.sustituye_entre(portal, ABRE_EL_RECORRIDO, CIERRA_EL_RECORRIDO, '}')
    return parches.aplica_cambios(portal, CAMBIOS_EN_EL_PORTAL)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    mirado.pon(sitio)
    sitio.cambia('portal.js', cambia_el_portal)
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, BLOQUE, recurso('mudanza.css')))
    print('mudanza: listo')
