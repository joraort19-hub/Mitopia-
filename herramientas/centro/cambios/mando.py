"""El Centro de mando: la cola de reportes, el silencio general y las pestañas nuevas.

Qué cambia en mando-nube.js:
 1. Los reportes salen como una cola: primero el que más ha esperado, con cuánto lleva, y arriba cuántos esperan y cuánto
    se tarda en contestar. «Responder…» muestra las respuestas con las palabras exactas que leerá quien avisó (los textos
    viven en el servidor, ``mitopia_respuestas``) y sustituye al botón «Atendido», que no le decía nada a nadie.
 2. Silencio general: ponerlo, cambiarlo y quitarlo. El Resumen también lo dice mientras dura.
 3. Las alertas salen agrupadas por jugador y con medidas que JROV puede cambiar; en la ficha de cada jugador se puede
    congelar su partida o regresarla a una de sus copias.
 4. Las pestañas Mundo, Heraldo, Economía y Salud. Cada una vive en su archivo (``recursos/mando-<nombre>.js``), que se
    apunta en ``window.MITOPIA_PANELES`` antes de que mando-nube.js arme el Centro y recibe de él sus piezas. Salud lleva
    además la caja «Avisos en tu celular» (``mando-celular.js``); lo demás de esos avisos lo pone el paso ``celular``.

Los bloques son ``recursos/moderacion.mando.js`` y ``recursos/centro.mando.js``; los estilos, sus ``.portal.css``.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso

BLOQUE = 'moderación'
BLOQUE_DEL_CENTRO = 'centro'
# Cada archivo ``mando-<nombre>.js``, en el orden en que se cargan. Todos son una pestaña menos «celular», que es una caja de Salud.
PIEZAS = ('mundo', 'heraldo', 'economia', 'celular', 'salud')
GUION_DEL_CENTRO = '<script src="mando-nube.js"></script>'
ANTES_DE_LA_PESTANA = '  /* ---------- Moderación ---------- */\n'

# Las piezas de antes que ahora salen de los bloques: la lista de alertas y los campos de un premio.
ABRE_LAS_ALERTAS_DE_ANTES = '    function alertas() {\n'
CIERRA_LAS_ALERTAS_DE_ANTES = '      }).catch(function (e) { fallo(cA.cuerpo, e); });\n    }\n'
ABRE_EL_PREMIO = '  function formPremio(arma, nick, todos, listo) {\n'
CIERRA_EL_PREMIO = '      if (!confirm("¿Mandar " + txt'

# La lista de reportes de antes, que la cola sustituye.
ABRE_LA_LISTA_DE_ANTES = '    function reportes() {\n'
CIERRA_LA_LISTA_DE_ANTES = '      }).catch(function (e) { fallo(cR.cuerpo, e); });\n    }\n'

EN_EL_CENTRO: tuple[parches.Cambio, ...] = (
    ('lo que cambia para todos se vuelve a preguntar enseguida',
     '  function cargando(el) {',
     '  /* después de cambiar algo que vale para todos: esta página lo pregunta ya, las demás en menos de un minuto */\n'
     '  function avisaAlMundo() { cargado.resumen = 0; if (window.MitopiaNube && MitopiaNube.mundo) MitopiaNube.mundo(true); }\n'
     '  function cargando(el) {'),
    ('al publicar o quitar un aviso',
     ' try { sessionStorage.removeItem("mitopia_aviso_mundo"); } catch (e) {} var g = document.getElementById("aviso-general"); '
     'if (g) { var m = g.querySelector(".aviso-mundo"); if (m) m.remove(); if (!g.textContent.trim()) g.hidden = true; } '
     'if (window.MitopiaNube && MitopiaNube.aviso) MitopiaNube.aviso(true); f.reset(); pinta(); historial(); cargado.resumen = 0; })',
     ' avisaAlMundo(); f.reset(); pinta(); historial(); })'),
    ('al poner o quitar un tema',
     'Cada jugador lo ve en menos de 3 minutos." : "Tema quitado: cada quien vuelve a ver el suyo.");\n'
     '          try { localStorage.removeItem("mitopia_tema_global"); } catch (e) {}\n'
     '          if (window.MitopiaNube && MitopiaNube.tema) MitopiaNube.tema(true); else if (window.MITOPIA_PIEL && MITOPIA_PIEL.refresca) MITOPIA_PIEL.refresca();\n'
     '          cargado.resumen = 0; actual();',
     'Cada jugador lo ve en menos de un minuto." : "Tema quitado: cada quien vuelve a ver el suyo.");\n'
     '          avisaAlMundo(); actual();'),
    ('el orden de la pestaña Moderación',
     '    P.appendChild(h("div", { class: "dos" }, [cA, cR])); P.appendChild(cC);',
     '    var cS = caja("Silencio general");\n    [cS, cR, cA, cC].forEach(function (c) { P.appendChild(c); });'),
    ('lo que carga la pestaña Moderación',
     '    alertas(); reportes(); chatClubes();',
     '    silencioGeneral(cS.cuerpo); reportes(cR.cuerpo); alertas(cA.cuerpo); chatClubes();'),
    ('las pestañas que viven en su propio archivo',
     '  var paneles = {}, botones = {};\n',
     '  var APARTE = window.MITOPIA_PANELES || [];\n'
     '  APARTE.forEach(function (p) { PEST.splice(-1, 0, [p.id, p.icono, p.titulo]); });\n'
     '  var paneles = {}, botones = {};\n'),
    ('y lo que carga cada una',
     'moderacion: cargaModeracion, avisos: cargaAvisos };\n',
     'moderacion: cargaModeracion, avisos: cargaAvisos };\n'
     '  APARTE.forEach(function (p) { CARGA[p.id] = function () { p.carga(piezas(), paneles[p.id]); }; });\n'),
    ('en la ficha: congelar la partida y sus copias',
     '      dos.appendChild(c2); ficha.appendChild(dos);\n',
     '      dos.appendChild(c2); ficha.appendChild(dos);\n'
     '      if (cache.yo !== id) ficha.appendChild(revisionDePartida({ id: id, nick: pf.nick }));\n'),
    ('«Ver jugador» en el chat de los clubes usa la misma función',
     'boton("Ver jugador", "", function () { abre("jugadores", true); setTimeout(function () { var f = paneles.jugadores.querySelector(".mn-ficha"); '
     'if (f) abreFicha(m.de, f); }, 300); })',
     'boton("Ver jugador", "", function () { verJugador(m.de); })'),
    ('el Resumen empieza por la salud del sitio',
     '      P.appendChild(g);\n      if (r.aviso', '      P.appendChild(lineaDeSalud()); P.appendChild(g);\n      if (r.aviso'),
    ('el Resumen dice si hay silencio',
     '      var dos = h("div", { class: "dos" });\n      /* jugadores nuevos por día',
     '      var ls = h("p", { class: "mn-aviso-actual tono-alerta", hidden: true }); P.appendChild(ls);\n'
     '      rpc("silencio_vigente").then(function (s) { if (!s) return; ls.hidden = false; ls.appendChild(h("b", { text: "🔇 Mitopía está en silencio: " })); '
     'ls.appendChild(document.createTextNode(textoSilencio(s))); }).catch(function () {});\n'
     '      var dos = h("div", { class: "dos" });\n      /* jugadores nuevos por día'),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


# El formulario de un premio usa los mismos campos que un evento del calendario (``camposDePremio``).
FORMULARIO_DEL_PREMIO = '''    var campos = camposDePremio(null, { mitopuntos: 1e7, cantidad: 99 });
    var nota = h("input", { type: "text", maxlength: "120", placeholder: "Mensaje para " + (todos ? "todos" : nick), "aria-label": "Mensaje" });
    var f = h("form", { class: "mn-form mn-premio" }, [h("label", { text: todos ? "Premio para todos los jugadores del Mundo en línea:" : "Mandar un premio (le aparece al entrar):" }),
      h("div", { class: "mn-premio-campos" }, campos.campos.concat([h("label", { class: "ancho" }, ["Mensaje", nota])])),
      h("button", { class: "btn chico verde-b", text: todos ? "Mandar a todos 🎁" : "Mandar premio 🎁" })]);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var premio = campos.lee(); if (!premio) return;
      var args = { p_mitopuntos: premio.mitopuntos, p_tipo: premio.tipo || null, p_objeto: premio.objeto || null, p_cantidad: premio.cantidad || 0, p_nota: nota.value.trim().slice(0, 120), p_todos: !!todos };
      var txt = premioTxt(premio);
'''
AL_LIMPIAR_EL_PREMIO: parches.Cambio = ('al mandar un premio se limpian sus campos', 'f.reset(); tipo.dispatchEvent(new Event("change"));', 'f.reset(); campos.limpia();')


def el_centro(texto: str) -> str:
    texto = parches.quita_entre(texto, ABRE_LA_LISTA_DE_ANTES, CIERRA_LA_LISTA_DE_ANTES)
    texto = parches.quita_entre(texto, ABRE_LAS_ALERTAS_DE_ANTES, CIERRA_LAS_ALERTAS_DE_ANTES)
    texto = parches.sustituye_entre(texto, ABRE_EL_PREMIO, CIERRA_EL_PREMIO, FORMULARIO_DEL_PREMIO)
    texto = parches.aplica_cambios(parches.quita(texto, '  var listas = 0;\n'), (AL_LIMPIAR_EL_PREMIO,))
    texto = parches.aplica_cambios(texto, EN_EL_CENTRO)
    texto = parches.pon_bloque_antes(texto, ANTES_DE_LA_PESTANA, BLOQUE, recurso('moderacion.mando.js'))
    return parches.pon_bloque_antes(texto, ANTES_DE_LA_PESTANA, BLOQUE_DEL_CENTRO, recurso('centro.mando.js'))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('mando-nube.js', el_centro)
    for pieza in PIEZAS:
        sitio.escribe('mando-%s.js' % pieza, recurso('mando-%s.js' % pieza))
    guiones = ''.join('<script src="mando-%s.js"></script>' % pieza for pieza in PIEZAS)
    sitio.cambia('mando.html', lambda pagina: parches.reemplaza(pagina, GUION_DEL_CENTRO, guiones + GUION_DEL_CENTRO))
    for bloque, hoja_de in ((BLOQUE, 'moderacion.portal.css'), (BLOQUE_DEL_CENTRO, 'centro.portal.css')):
        sitio.cambia(sitio.unico('portal.*.css'), lambda hoja, bloque=bloque, hoja_de=hoja_de: parches.pon_bloque(hoja, bloque, recurso(hoja_de)))
    print('mando: cola de reportes, silencio, alertas por jugador, partidas congeladas y las piezas %s' % ', '.join(PIEZAS))
