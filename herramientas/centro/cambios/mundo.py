"""El mundo de hoy: lo que JROV decide en el Centro de mando y vale para todos, del lado de quien juega.

Qué deja este paso en el sitio:
 1. pref.js: el bloque ``recursos/mundo.pref.js`` (``MITOPIA_MUNDO``), que lee lo último que llegó del servidor.
 2. en-linea.js: el bloque ``recursos/mundo.en-linea.js``. Una sola pregunta (``mundo_vigente``) sustituye a las que
    había para el aviso y para el tema, y trae también el silencio, el mantenimiento, lo que está cerrado, las palancas,
    los destacados y los días de premio doble. Aquí viven los letreros de lo que está en pausa (``respeta``).
 3. ``mundo.js`` (nuevo): lo que se ve. Solo se carga cuando hay algo que enseñar.
 4. Los lugares que se pueden cerrar o callar llevan su letrero: la Plaza, los muros, el lema, los regalos, el chat de
    los clubes, los trueques, la cuenta nueva y cada juego.
 5. datos.*.js: la lista de tiendas (``datos/tiendas.json``) que se pueden destacar.

El que manda es el servidor (``supabase/v*-moderacion.sql`` y ``v*-centro.sql``): aunque alguien quitara un letrero, no
guarda el texto, el regalo ni el trueque.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import dato, recurso

BLOQUE = 'mundo'
ANTES_DEL_AVISO_FLOTANTE = '  /* ---------- aviso flotante ---------- */\n'

# Las dos preguntas de antes, que «mundo_vigente» sustituye.
ABRE_EL_AVISO_DE_ANTES = '  /* aviso para todo el mundo: cualquiera lo ve, aunque no tenga cuenta */\n'
CIERRA_EL_TEMA_DE_ANTES = '      }).catch(function () { return c && c.g || null; });\n  }\n\n'

EN_LINEA: tuple[parches.Cambio, ...] = (
    ('lo que se ofrece a las demás páginas', 'aviso: avisoMundo, tema: temaMundo,\n', 'mundo: elMundo, consulta: consulta, respeta: respeta,\n'),
    ('al abrir cualquier página', 'setTimeout(function () { avisoMundo(false); temaMundo(false); }, 30);\n', 'setTimeout(sigueAlMundo, 30);\n'),
)
EN_LA_PLAZA: tuple[parches.Cambio, ...] = (
    ('la charla respeta el silencio y la Plaza se puede cerrar',
     '  var cuenta2 = el("p", "plz-nota"); cin.appendChild(cuenta2);\n',
     '  if (enLinea) {\n'
     '    NUBE.respeta("silencio", chips, [chips, form], "Por ahora nadie puede escribir, pero sí mandar gestos y jugar.");\n'
     '    NUBE.respeta("plaza", salas, [salas, cuerpo], "Mientras tanto, los juegos y las tierras siguen abiertos.");\n'
     '  }\n'
     '  var cuenta2 = el("p", "plz-nota"); cin.appendChild(cuenta2);\n'),
)
EN_LOS_PERFILES: tuple[parches.Cambio, ...] = (
    ('el lema respeta el silencio',
     'fl.appendChild(il); fl.appendChild(bl); dd.appendChild(fl);\n',
     'fl.appendChild(il); fl.appendChild(bl); dd.appendChild(fl);\n'
     '        N.respeta("silencio", fl, [fl], "Por ahora no se puede cambiar el lema.");\n'),
    ('el muro respeta el silencio',
     'f.appendChild(i); f.appendChild(b); m.appendChild(f);\n',
     'f.appendChild(i); f.appendChild(b); m.appendChild(f);\n'
     '      N.respeta("silencio", f, [f], "Por ahora nadie puede escribir, pero puedes seguir jugando.");\n'),
    ('los regalos: su nota respeta el silencio y se pueden poner en pausa',
     '[s, cn, nt, b].forEach(function (x) { f.appendChild(x); }); g.appendChild(f);\n',
     '[s, cn, nt, b].forEach(function (x) { f.appendChild(x); }); g.appendChild(f);\n'
     '    N.respeta("silencio", f, [nt], "Los regalos sí se pueden mandar, sin nota.");\n'
     '    N.respeta("regalos", f, [f], "Los que ya te mandaron siguen en tu buzón.");\n'
     '    N.respeta("congelado", f, [f], "");\n'),
)
EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('el chat de los clubes respeta el silencio',
     'o.className="chat-msg"+(mal?" mal":"")};\n  var pinta=function(ms){',
     'o.className="chat-msg"+(mal?" mal":"")};\n'
     '  NB().respeta("silencio",F,[F],"Por ahora nadie puede escribir, pero puedes leer y seguir jugando.");\n'
     '  var pinta=function(ms){'),
    ('los trueques: su nota respeta el silencio y se pueden poner en pausa',
     '      var tf=p(".tq-form",e);tf&&tf.addEventListener("submit",',
     '      var tf=p(".tq-form",e),tn=tf&&p(".tq-nota",tf).closest("p");\n'
     '      if(tf){ctx.n.respeta("silencio",tn,[tn],"Los trueques sí se pueden proponer, sin nota.");'
     'ctx.n.respeta("trueques",tf,[tf],"Los que ya están esperando no se pierden.");ctx.n.respeta("congelado",tf,[tf],"")}\n'
     '      tf&&tf.addEventListener("submit",'),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def en_linea(texto: str) -> str:
    texto = parches.quita_entre(texto, ABRE_EL_AVISO_DE_ANTES, CIERRA_EL_TEMA_DE_ANTES)
    texto = parches.aplica_cambios(texto, EN_LINEA)
    return parches.pon_bloque_antes(texto, ANTES_DEL_AVISO_FLOTANTE, BLOQUE, recurso('mundo.en-linea.js'))


def con_las_tiendas(datos: str) -> str:
    """``MDAT.tiendas``: ``{página: [nombre, su dibujo en img/, sin extensión]}``."""
    return parches.pon_bloque(datos, 'tiendas', 'MDAT.tiendas=%s;' % parches.json_compacto(dato('tiendas')))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('pref.js', lambda texto: parches.pon_bloque(texto, BLOQUE, recurso('mundo.pref.js')))
    sitio.cambia('en-linea.js', en_linea)
    sitio.cambia('en-linea.css', lambda hoja: parches.pon_bloque(hoja, BLOQUE, recurso('mundo.en-linea.css')))
    sitio.escribe('mundo.js', recurso('mundo.js'))
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, BLOQUE, recurso('mundo.portal.css')))
    sitio.cambia(sitio.unico('datos.[0-9a-f]*.js'), con_las_tiendas)
    for guion, cambios in (('plaza.js', EN_LA_PLAZA), ('jugadores.js', EN_LOS_PERFILES), ('portal.js', EN_EL_PORTAL)):
        sitio.cambia(guion, lambda texto, cambios=cambios: parches.aplica_cambios(texto, cambios))
    print('mundo: avisos, premio doble, destacados, cierres y mantenimiento')
