"""Partida en la nube: se baja sola, sin preguntar.

Qué pasaba: al cambiar de dispositivo salía casi siempre el recuadro «Tu partida cambió en dos lugares» y había que
elegir una partida. La causa: el portal anota cosas con solo abrir una página (estampas, visitas, regalos del día);
en-linea.js lo tomaba por un cambio hecho en ese dispositivo y, como la nube también había cambiado, preguntaba.

Qué se cambia:
 1. en-linea.js: la sección «partida en la nube» queda como en recursos/nube.en-linea.js. Si la nube trae una
    versión más nueva, se baja y la página se recarga. Ya no existe el recuadro de elegir.
 2. Red de seguridad: si el dispositivo ya traía guardados sin subir desde antes de abrir la página (se jugó sin
    conexión), esa partida se guarda aparte 7 días y un aviso, que no estorba, ofrece recuperarla.
    Para saberlo, portal.js anota la hora del último guardado tal como estaba al abrir la página.
 3. Al volver a una página que se quedó abierta (otra pestaña, el celular bloqueado) se revisa la nube, para que
    no se juegue sobre una partida atrasada.
 4. Los mensajes que mandaban a «revisar el aviso de arriba» dicen ahora lo que pasa de verdad.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import Cambio, aplica, recurso

INICIO_DE_LA_SECCION = '  /* ---------- partida en la nube ---------- */\n'
FIN_DE_LA_SECCION = '  /* entrar desde otro dispositivo:'

AVISO_VIEJO = 'Primero hay que poner al día tu partida en la nube. Revisa el aviso de arriba e intenta otra vez.'
AVISO_NUEVO = 'No se pudo poner al día tu partida con la nube. Intenta otra vez en un momento.'
VECES_EN_EL_PORTAL = 3   # ruedas, mundo vivo y mundo en el servidor traen cada uno su copia del mensaje
MOTIVO_AL_RECIBIR = 'tu partida se está poniendo al día con la nube, intenta otra vez en un momento'   # va tras «No se pudieron recibir: »

CAMBIOS_EN_EN_LINEA: tuple[Cambio, ...] = (
    ('al conectar: sincroniza y, ya al día, ofrece el respaldo si lo hay',
     '      sincroniza(L);\n',
     '      sincroniza(L).then(function (alDia) { if (alDia) ofreceElRespaldo(L); });\n'),
    ('la subida de cada pocos segundos ya no espera a ningún recuadro',
     'if (avisado || subiendo || document.hidden && Math.random() < .5) return;',
     'if (subiendo || document.hidden && Math.random() < .5) return;'),
    ('la subida de cada pocos segundos usa la misma sincronización que todo lo demás',
     'if (last > meta.last) sincroniza(local() || L, true);',
     'if (last > meta.last) sincroniza(local() || L);'),
    ('al salir de la página se sube lo pendiente y al volver se trae lo nuevo de la nube',
     '      document.addEventListener("visibilitychange", function () { if (document.hidden) sincroniza(local() || L, true); });\n',
     '      /* al salir de la página sube lo pendiente; al volver, trae lo que otro dispositivo haya subido */\n'
     '      document.addEventListener("visibilitychange", function () { sincroniza(local() || L); });\n'),
    ('sincronizar a pedido de otra parte del sitio',
     'return L && yo ? sincroniza(L, true) : Promise.resolve(false);',
     'return L && yo ? sincroniza(L) : Promise.resolve(false);'),
)

CAMBIOS_EN_EL_PORTAL: tuple[Cambio, ...] = (
    ('anota la hora del último guardado tal como estaba al abrir la página',
     'function kt(){var a=_e(x);a&&a.__alt&&(',
     '/* v25.6: hora del último guardado al abrir la página, antes de lo que anota la visita (la usa en-linea.js) */'
     'var alAbrir256=-1;function kt(){var a=_e(x);alAbrir256<0&&(alAbrir256=a&&+a.last||0);a&&a.__alt&&('),
    ('la hora queda a la mano de en-linea.js',
     'llave:function(){try{return llave22()}catch(e){return!1}}}})();',
     'llave:function(){try{return llave22()}catch(e){return!1}},alAbrir:function(){return Math.max(0,alAbrir256)}}})();'),
)

CAMBIOS_EN_JUGADORES: tuple[Cambio, ...] = (
    ('los regalos se reciben solo con la partida al día',
     'N.sincronizaAhora().then(function () { return C.rpc("reclamar_regalos"); })',
     'N.sincronizaAhora().then(function (alDia) { return alDia ? C.rpc("reclamar_regalos") : { error: { message: "'
     + MOTIVO_AL_RECIBIR + '" } }; })'),
    ('mensaje al enviar un regalo', AVISO_VIEJO, AVISO_NUEVO),
)

CAMBIOS_EN_LA_HOJA: tuple[Cambio, ...] = (
    ('el recuadro de elegir partida deja su lugar al aviso del respaldo',
     '.nube-choque{border:3px solid var(--acento,#ff6fa5);box-shadow:0 6px 0 var(--borde2,#ddd);margin-bottom:16px}\n'
     '.nube-choque .btn{margin:6px 6px 0 0}\n',
     recurso('nube.en-linea.css')),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def cambia_en_linea(codigo: str) -> str:
    codigo = parches.sustituye_entre(codigo, INICIO_DE_LA_SECCION, FIN_DE_LA_SECCION, recurso('nube.en-linea.js'))
    return aplica(codigo, CAMBIOS_EN_EN_LINEA)


def cambia_el_portal(portal: str) -> str:
    portal = parches.reemplaza(portal, AVISO_VIEJO, AVISO_NUEVO, VECES_EN_EL_PORTAL)
    return aplica(portal, CAMBIOS_EN_EL_PORTAL)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('en-linea.js', cambia_en_linea)
    sitio.cambia('portal.js', cambia_el_portal)
    sitio.cambia('jugadores.js', lambda codigo: aplica(codigo, CAMBIOS_EN_JUGADORES))
    sitio.cambia('en-linea.css', lambda hoja: aplica(hoja, CAMBIOS_EN_LA_HOJA))
    print('nube: listo')
