"""El Centro de mando: la cola de reportes con sus tiempos y el silencio general.

Qué cambia en mando-nube.js (pestañas Moderación y Resumen):
 1. Los reportes salen como una cola: primero el que más ha esperado, con cuánto lleva, y arriba cuántos esperan y cuánto
    se tarda en contestar. «Responder…» muestra las respuestas con las palabras exactas que leerá quien avisó (los textos
    viven en el servidor, ``mitopia_respuestas``) y sustituye al botón «Atendido», que no le decía nada a nadie.
 2. Silencio general: ponerlo, cambiarlo y quitarlo. El Resumen también lo dice mientras dura.

El bloque es ``recursos/moderacion.mando.js`` y sus estilos ``recursos/moderacion.portal.css``.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso

BLOQUE = 'moderación'
ANTES_DE_LA_PESTANA = '  /* ---------- Moderación ---------- */\n'

# La lista de reportes de antes, que la cola sustituye.
ABRE_LA_LISTA_DE_ANTES = '    function reportes() {\n'
CIERRA_LA_LISTA_DE_ANTES = '      }).catch(function (e) { fallo(cR.cuerpo, e); });\n    }\n'

EN_EL_CENTRO: tuple[parches.Cambio, ...] = (
    ('el orden de la pestaña Moderación',
     '    P.appendChild(h("div", { class: "dos" }, [cA, cR])); P.appendChild(cC);',
     '    var cS = caja("Silencio general");\n    [cS, cR, cA, cC].forEach(function (c) { P.appendChild(c); });'),
    ('lo que carga la pestaña Moderación',
     '    alertas(); reportes(); chatClubes();',
     '    silencioGeneral(cS.cuerpo); reportes(cR.cuerpo); alertas(); chatClubes();'),
    ('«Ver jugador» en el chat de los clubes usa la misma función',
     'boton("Ver jugador", "", function () { abre("jugadores", true); setTimeout(function () { var f = paneles.jugadores.querySelector(".mn-ficha"); '
     'if (f) abreFicha(m.de, f); }, 300); })',
     'boton("Ver jugador", "", function () { verJugador(m.de); })'),
    ('el Resumen dice si hay silencio',
     '      var dos = h("div", { class: "dos" });\n      /* jugadores nuevos por día',
     '      var ls = h("p", { class: "mn-aviso-actual tono-alerta", hidden: true }); P.appendChild(ls);\n'
     '      rpc("silencio_vigente").then(function (s) { if (!s) return; ls.hidden = false; ls.appendChild(h("b", { text: "🔇 Mitopía está en silencio: " })); '
     'ls.appendChild(document.createTextNode(textoSilencio(s))); }).catch(function () {});\n'
     '      var dos = h("div", { class: "dos" });\n      /* jugadores nuevos por día'),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def el_centro(texto: str) -> str:
    texto = parches.quita_entre(texto, ABRE_LA_LISTA_DE_ANTES, CIERRA_LA_LISTA_DE_ANTES)
    texto = parches.aplica_cambios(texto, EN_EL_CENTRO)
    return parches.pon_bloque_antes(texto, ANTES_DE_LA_PESTANA, BLOQUE, recurso('moderacion.mando.js'))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('mando-nube.js', el_centro)
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, BLOQUE, recurso('moderacion.portal.css')))
    print('mando: cola de reportes y silencio general')
