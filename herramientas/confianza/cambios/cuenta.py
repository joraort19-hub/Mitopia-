"""«Borrar mi cuenta» en Ajustes (P2) y el permiso al crear una cuenta (P3).

Qué deja este paso en el sitio:
 1. ajustes.html: la caja «Borrar mi cuenta» al final, y su guion ``borrar-cuenta.js``, que solo pide esa página.
 2. en-linea.js: el bloque «borrar cuenta», que se lo pide al servidor (``borrar_mi_cuenta``, en
    supabase/v27.5.1-borrar-cuenta.sql), y un mensaje claro para quien abre en otro dispositivo una cuenta borrada.
 3. portal.js: el bloque «cuenta» (``MITOPIA_CUENTA``): comprobar la contraseña, olvidar la cuenta en el dispositivo y
    qué versión de los textos aceptó cada quien. La portada avisa una vez a quien ya tenía cuenta.
 4. entrar.html: para crear una cuenta hay que marcar que se es mayor de edad o se tiene permiso, y que se aceptan los
    Términos y el Aviso. La cuenta guarda qué versión de los textos aceptó.

La versión de los textos es su fecha, ``datos/textos.json``: al cambiarlos se cambia ahí y la portada vuelve a avisar.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import dato, recurso

GUION = 'borrar-cuenta.js'
_ANTES_DE_LO_PUBLICO = 'window.MITOPIA_CLASICA={retrato:be,'
_ANTES_DEL_AVISO_FLOTANTE = '  /* ---------- aviso flotante ---------- */\n'
_DONDE_TERMINAN_LOS_AJUSTES = '<div id="ajustes-dyn"></div>'
_GUION_DEL_PORTAL = '<script src="portal.js"></script>\n'
_ABRE_LA_CAJA, _CIERRA_LA_CAJA = '<!--borrar-cuenta-->', '<!--/borrar-cuenta-->'

EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('la cuenta nueva pide el permiso', 'if(!r.reglas.checked)return e("#msg-crear","Marca la casilla de las reglas para continuar.");',
     'if(!r.reglas.checked)return e("#msg-crear","Marca la casilla de las reglas para continuar.");'
     'if(r.permiso&&!r.permiso.checked)return e("#msg-crear","Marca la casilla del permiso y los Términos para continuar.");'),
    ('la cuenta nueva recuerda qué textos aceptó', 'hash:Yt(d,s,l),creado:Date.now()}', 'hash:Yt(d,s,l),creado:Date.now(),terminos:$TEXTOS}'),
)
EN_EN_LINEA: tuple[parches.Cambio, ...] = (
    ('«borrar cuenta» se puede pedir desde fuera', 'misReportes: misReportes, leiMisRespuestas: leiMisRespuestas,',
     'misReportes: misReportes, leiMisRespuestas: leiMisRespuestas, borraLaCuenta: borraLaCuenta,'),
    ('quien abre una cuenta que ya se borró desde otro dispositivo',
     '? "Ese nombre ya lo usa otra persona en el mundo en línea." : texto(',
     '? "Ese nombre ya lo usa otra persona en el mundo en línea." : /foreign key/i.test(e && e.message || "") ? "Esta cuenta se '
     'borró del mundo en línea. Lo que ves solo está en este dispositivo; para quitarlo también de aquí, ve a Ajustes." : texto('),
)
_LAS_REGLAS = ' <a href="reglamento.html" target="_blank">Leer el Reglamento</a></p>'
EN_ENTRAR: tuple[parches.Cambio, ...] = (
    ('la casilla del permiso', _LAS_REGLAS,
     _LAS_REGLAS + '<p><label><input type="checkbox" name="permiso"> Soy mayor de edad o tengo permiso de mi mamá, mi papá o quien me '
     'cuida, y acepto los Términos y el Aviso de privacidad.</label> <a href="terminos.html" target="_blank">Leer los Términos</a> · '
     '<a href="privacidad.html" target="_blank">Leer el Aviso</a></p>'),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def en_ajustes(pagina: str) -> str:
    """Ajustes con la caja al final y su guion después del portal."""
    caja = _ABRE_LA_CAJA + recurso('borrar-cuenta.html').strip() + _CIERRA_LA_CAJA
    pagina = parches.quita_entre(pagina, _ABRE_LA_CAJA, _CIERRA_LA_CAJA)
    pagina = parches.reemplaza(pagina, _DONDE_TERMINAN_LOS_AJUSTES, _DONDE_TERMINAN_LOS_AJUSTES + caja)
    return parches.reemplaza(pagina, _GUION_DEL_PORTAL, _GUION_DEL_PORTAL + '<script src="%s"></script>\n' % GUION)


def en_el_portal(portal: str) -> str:
    bloque = recurso('cuenta.portal.js').replace('{{vigentes_desde}}', dato('textos')['vigentes_desde'])
    portal = parches.pon_bloque_antes(portal, _ANTES_DE_LO_PUBLICO, 'cuenta', bloque)
    return parches.aplica_cambios(portal, EN_EL_PORTAL)


def en_en_linea(en_linea: str) -> str:
    en_linea = parches.pon_bloque_antes(en_linea, _ANTES_DEL_AVISO_FLOTANTE, 'borrar cuenta', recurso('cuenta.en-linea.js'))
    return parches.aplica_cambios(en_linea, EN_EN_LINEA)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.escribe(GUION, recurso(GUION))
    sitio.cambia('ajustes.html', en_ajustes)
    sitio.cambia('entrar.html', lambda pagina: parches.aplica_cambios(pagina, EN_ENTRAR))
    sitio.cambia('portal.js', en_el_portal)
    sitio.cambia('en-linea.js', en_en_linea)
    sitio.cambia('pieles.css', lambda hoja: parches.pon_bloque(hoja, 'cuenta', recurso('cuenta.portal.css')))
    print('cuenta: borrar la cuenta, permiso y textos vigentes desde %s' % dato('textos')['vigentes_desde'])
