"""La respuesta a quien reporta, del lado de quien juega.

Qué deja este paso en el sitio:
 1. en-linea.js: el bloque ``recursos/moderacion.en-linea.js`` (los reportes propios y la tarjeta con la respuesta) y lo
    que ofrece a las demás páginas en ``MitopiaNube``.
 2. Al reportar, el sitio dice que habrá respuesta. De paso, si el reporte de un perfil no se pudo enviar, su botón se
    vuelve a encender (antes había que recargar la página).
 3. El chat de un club sin mensajes dice que todavía no hay; antes se quedaba en «Cargando mensajes…».
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso

BLOQUE = 'moderación'

EN_LINEA: tuple[parches.Cambio, ...] = (
    ('al conectar se revisa si ya contestaron un reporte',
     '      if (L.uid !== "admin-jrov") revisaPremios();\n',
     '      if (L.uid !== "admin-jrov") { revisaPremios(); revisaRespuestas(); }\n'),
    ('lo que se ofrece a las demás páginas',
     '    salir: function () { return cliente ?',
     '    misReportes: misReportes, leiMisRespuestas: leiMisRespuestas,\n'
     '    salir: function () { return cliente ?'),
)
ANTES_DEL_AVISO_FLOTANTE = '  /* ---------- aviso flotante ---------- */\n'

GRACIAS_POR_AVISAR = 'Gracias por avisar. Lo vamos a revisar y aquí mismo te contestaremos.'

EN_LOS_PERFILES: tuple[parches.Cambio, ...] = (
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
    ('un club sin mensajes lo dice, en vez de quedarse en «Cargando mensajes…»',
     '    if(!L.children.length)L.innerHTML=', '    if(!p(".chat-m",L))L.innerHTML='),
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
    for guion, cambios in (('jugadores.js', EN_LOS_PERFILES), ('portal.js', EN_EL_PORTAL)):
        sitio.cambia(guion, lambda texto, cambios=cambios: parches.aplica_cambios(texto, cambios))
    print('respuesta: quien reporta recibe contestación')
