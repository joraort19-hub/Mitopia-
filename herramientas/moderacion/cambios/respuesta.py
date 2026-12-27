"""La respuesta a quien reporta y el letrero del silencio general, del lado de quien juega.

Qué deja este paso en el sitio:
 1. en-linea.js: el bloque ``recursos/moderacion.en-linea.js`` (el silencio, los reportes propios y la tarjeta con la
    respuesta) y lo que ofrece a las demás páginas en ``MitopiaNube``. Las tres preguntas que cualquiera puede hacer
    al servidor sin cuenta (el aviso, el tema y el silencio) pasan por una sola función, ``consulta``.
 2. Cada lugar donde se escribe respeta el silencio: la Plaza, los muros, el lema, la nota de los regalos, el chat de
    los clubes y la nota de los trueques.
 3. Al reportar, el sitio dice que habrá respuesta. De paso, si el reporte de un perfil no se pudo enviar, su botón se
    vuelve a encender (antes había que recargar la página).
 4. El chat de un club sin mensajes dice que todavía no hay; antes se quedaba en «Cargando mensajes…».

El que manda es el servidor (``supabase/v*-moderacion.sql``): aunque alguien quitara el letrero, no guarda el texto.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso

BLOQUE = 'moderación'

EN_LINEA: tuple[parches.Cambio, ...] = (
    ('el aviso para todos pregunta con consulta()',
     '''      fetch(URL_ + "/rest/v1/rpc/aviso_vigente", { method: "POST", headers: { apikey: CFG.clave, "Content-Type": "application/json" }, body: "{}" })
        .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
''',
     '''      consulta("aviso_vigente").catch(function () { return null; })
'''),
    ('el tema para todos pregunta con consulta()',
     '''    return fetch(URL_ + "/rest/v1/rpc/tema_vigente", { method: "POST", headers: { apikey: CFG.clave, "Content-Type": "application/json" }, body: "{}" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (g) {
''',
     '''    return consulta("tema_vigente").then(function (g) {
'''),
    ('la función que pregunta',
     '''  /* aviso para todo el mundo: cualquiera lo ve, aunque no tenga cuenta */
  function avisoMundo(fresco) {
''',
     '''  /* lo que cualquiera puede preguntar al servidor, aunque no tenga cuenta */
  function consulta(funcion) {
    return fetch(URL_ + "/rest/v1/rpc/" + funcion, { method: "POST", headers: { apikey: CFG.clave, "Content-Type": "application/json" }, body: "{}" })
      .then(function (r) { if (!r.ok) throw new Error(funcion); return r.json(); });
  }
  /* aviso para todo el mundo: cualquiera lo ve, aunque no tenga cuenta */
  function avisoMundo(fresco) {
'''),
    ('al conectar se revisa si ya contestaron un reporte',
     '      if (L.uid !== "admin-jrov") revisaPremios();\n',
     '      if (L.uid !== "admin-jrov") { revisaPremios(); revisaRespuestas(); }\n'),
    ('lo que se ofrece a las demás páginas',
     'aviso: avisoMundo, tema: temaMundo,\n',
     'aviso: avisoMundo, tema: temaMundo,\n'
     '    silencio: silencio, respetaElSilencio: respetaElSilencio, misReportes: misReportes, leiMisRespuestas: leiMisRespuestas,\n'),
)
ANTES_DEL_AVISO_FLOTANTE = '  /* ---------- aviso flotante ---------- */\n'

GRACIAS_POR_AVISAR = 'Gracias por avisar. Lo vamos a revisar y aquí mismo te contestaremos.'

EN_LA_PLAZA: tuple[parches.Cambio, ...] = (
    ('la charla de la Plaza respeta el silencio',
     '  var cuenta2 = el("p", "plz-nota"); cin.appendChild(cuenta2);\n',
     '  if (enLinea) NUBE.respetaElSilencio(chips, [chips, form], "Por ahora nadie puede escribir, pero sí mandar gestos y jugar.");\n'
     '  var cuenta2 = el("p", "plz-nota"); cin.appendChild(cuenta2);\n'),
)
EN_LOS_PERFILES: tuple[parches.Cambio, ...] = (
    ('el lema respeta el silencio',
     'fl.appendChild(il); fl.appendChild(bl); dd.appendChild(fl);\n',
     'fl.appendChild(il); fl.appendChild(bl); dd.appendChild(fl);\n'
     '        N.respetaElSilencio(fl, [fl], "Por ahora no se puede cambiar el lema.");\n'),
    ('el muro respeta el silencio',
     'f.appendChild(i); f.appendChild(b); m.appendChild(f);\n',
     'f.appendChild(i); f.appendChild(b); m.appendChild(f);\n'
     '      N.respetaElSilencio(f, [f], "Por ahora nadie puede escribir, pero puedes seguir jugando.");\n'),
    ('la nota de un regalo respeta el silencio',
     '[s, cn, nt, b].forEach(function (x) { f.appendChild(x); }); g.appendChild(f);\n',
     '[s, cn, nt, b].forEach(function (x) { f.appendChild(x); }); g.appendChild(f);\n'
     '    N.respetaElSilencio(f, [nt], "Los regalos sí se pueden mandar, sin nota.");\n'),
    ('el reporte dice qué se reporta y que habrá respuesta',
     '[s, t, b].forEach(function (x) { f.appendChild(x); }); i.appendChild(f);\n',
     '[s, t, b].forEach(function (x) { f.appendChild(x); }); i.appendChild(f);\n'
     '    var nota = el("p", "plz-nota", "Nunca le decimos a nadie quién avisó. Las reglas y tus reportes están en el "), re = el("a", null, "Reglamento");\n'
     '    re.href = "reglamento.html"; nota.appendChild(re); nota.appendChild(document.createTextNode(".")); i.appendChild(nota);\n'),
    ('si el reporte falla, el botón se vuelve a encender',
     '.then(function (x) { aviso(x.error ? x.error.message : "Gracias. La administración revisará el reporte.", !!x.error); d.open = false; }); });\n',
     '.then(function (x) {\n'
     '      b.disabled = false; aviso(x.error ? x.error.message : "%s", !!x.error);\n'
     '      if (!x.error) { f.reset(); d.open = false; }\n'
     '    }); });\n' % GRACIAS_POR_AVISAR),
)
EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('el chat de los clubes respeta el silencio',
     'o.className="chat-msg"+(mal?" mal":"")};\n  var pinta=function(ms){',
     'o.className="chat-msg"+(mal?" mal":"")};\n'
     '  NB().respetaElSilencio(F,[F],"Por ahora nadie puede escribir, pero puedes leer y seguir jugando.");\n'
     '  var pinta=function(ms){'),
    ('un club sin mensajes lo dice, en vez de quedarse en «Cargando mensajes…»',
     '    if(!L.children.length)L.innerHTML=', '    if(!p(".chat-m",L))L.innerHTML='),
    ('la nota de los trueques respeta el silencio',
     '      var tf=p(".tq-form",e);tf&&tf.addEventListener("submit",',
     '      var tf=p(".tq-form",e);tf&&ctx.n.respetaElSilencio(p(".tq-nota",tf).closest("p"),[p(".tq-nota",tf).closest("p")],'
     '"Los trueques sí se pueden proponer, sin nota.");\n'
     '      tf&&tf.addEventListener("submit",'),
    ('al reportar en un club se dice que habrá respuesta',
     '"Gracias por avisar. Lo vamos a revisar."', '"%s"' % GRACIAS_POR_AVISAR),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def en_linea(texto: str) -> str:
    texto = parches.aplica_cambios(texto, EN_LINEA)
    return parches.pon_bloque_antes(texto, ANTES_DEL_AVISO_FLOTANTE, BLOQUE, recurso('moderacion.en-linea.js'))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('en-linea.js', en_linea)
    sitio.cambia('en-linea.css', lambda hoja: parches.pon_bloque(hoja, BLOQUE, recurso('moderacion.en-linea.css')))
    for guion, cambios in (('plaza.js', EN_LA_PLAZA), ('jugadores.js', EN_LOS_PERFILES), ('portal.js', EN_EL_PORTAL)):
        sitio.cambia(guion, lambda texto, cambios=cambios: parches.aplica_cambios(texto, cambios))
    print('respuesta: quien reporta recibe contestación y el silencio general se avisa donde se escribe')
