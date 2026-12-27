"""El Aviso de privacidad, los Términos de uso y la página para familias (P1, P3 y P16), y sus enlaces.

Qué deja este paso en el sitio:
 1. ``privacidad.html``, ``terminos.html`` y ``familias.html``: salen de acerca.html, que hace de molde, con el
    contenido de ``recursos/`` y los datos de ``datos/responsable.json``. Comparten la hoja ``confianza.css``.
 2. portal.js: las tres se leen sin cuenta.
 3. marco.*.js: los enlaces del pie y del menú Ayuda, y el renglón de derechos, que decía que todo se guarda «solo en
    este dispositivo».
 4. Los textos que contaban otra cosa: Acerca de, Entrar, Ayuda y el retoque que en-linea.js les hacía al vuelo.
 5. El Mapa del sitio y el buscador.
 6. pieles.css: con «Alto contraste», los botones de color y los textos de noche se leen, también en estas páginas.

No hay dibujos nuevos: los iconos y la cara de Don Sabio ya estaban en el sitio.
"""
from typing import NamedTuple

from comun import catalogo, parches
from comun.sitio import Sitio
from pasos import paginas

from cambios import dato, mapa_del_sitio, recurso
from cambios.responsable import con_sus_datos

MOLDE = 'acerca.html'
HOJA = 'confianza.css'
_HOJA_DEL_PORTAL = '<link rel="stylesheet" href="pieles.css">'


class Pagina(NamedTuple):
    archivo: str
    titulo: str
    descripcion: str
    palabras: str             # con las que la encuentra el buscador, en minúsculas y sin acentos
    en_el_mapa_tras: str      # el renglón del Mapa del sitio al que sigue

    @property
    def tipo(self) -> str:
        return self.archivo.removesuffix('.html')


PAGINAS = (
    Pagina('privacidad.html', 'Aviso de privacidad', 'Qué guarda Mitopía, para qué, quién lo ve y cómo se borra',
           'aviso de privacidad datos personales servidor arco borrar cuenta', 'reglamento.html'),
    Pagina('terminos.html', 'Términos de uso', 'El trato entre tú y Mitopía, en palabras claras',
           'terminos de uso y condiciones edad permiso licencia dibujos derechos', 'privacidad.html'),
    Pagina('familias.html', 'Mitopía para familias', 'Lo que mamás, papás y quienes cuidan quieren saber antes de decir que sí',
           'mitopia para familias mamas papas padres madres tutores seguridad edad anuncios cuidado', 'terminos.html'),
)

EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('páginas que se ven sin cuenta', 'Ca={portada:1,entrar:1,ayuda:1,reglamento:1,',
     'Ca={portada:1,entrar:1,ayuda:1,reglamento:1,privacidad:1,terminos:1,familias:1,'),
)
EN_EL_MARCO: tuple[parches.Cambio, ...] = (
    ('el menú Ayuda', r'<i class=\"ic ic-arbol\" aria-hidden=\"true\"></i>Reglamento</a></section>',
     r'<i class=\"ic ic-arbol\" aria-hidden=\"true\"></i>Reglamento</a>'
     r'<a href=\"familias.html\"><i class=\"ic ic-casa\" aria-hidden=\"true\"></i>Para familias</a></section>'),
    ('los enlaces del pie', r'<a href=\"acerca.html#privacidad\">Privacidad</a><br><a href=\"reglamento.html\">Reglamento</a><br>',
     r'<a href=\"privacidad.html\">Privacidad</a><br><a href=\"reglamento.html\">Reglamento</a><br>'
     r'<a href=\"terminos.html\">Términos de uso</a><br><a href=\"familias.html\">Para familias</a><br>'),
    ('el renglón de derechos del pie',
     'Todas las criaturas, tierras, personajes y objetos son originales. Tus cuentas y partidas se guardan solo en este '
     'dispositivo: sin anuncios ni rastreo.',
     'Los dibujos, los personajes, la música y las historias son originales y todos los derechos están reservados. '
     'Sin anuncios.'),
)
EN_LAS_PAGINAS: dict[str, tuple[parches.Cambio, ...]] = {
    'ayuda.html': (
        ('cómo se lleva la partida a otro dispositivo',
         '<p>Sí: en <a href="ajustes.html">Ajustes</a> descarga tu partida o usa la copia en tu dominio, si está configurada.</p>',
         '<p>Sí: entra ahí con tu mismo nombre de jugador y tu contraseña, y tu partida llega sola. También puedes '
         'descargarla en <a href="ajustes.html">Ajustes</a> y abrirla en el otro.</p>'),
        ('la pregunta de cómo borrar la cuenta', '<div class="caja"><h2>Olvidé mi contraseña</h2>',
         '<div class="caja"><h2>¿Cómo borro mi cuenta?</h2><div class="in"><p>En <a href="ajustes.html#borrar-cuenta">Ajustes</a>, '
         'al final de la página, con tu nombre de jugador y tu contraseña. Se borra en ese momento y no se puede deshacer. Qué '
         'guardamos y qué se borra está en el <a href="privacidad.html">Aviso de privacidad</a>.</p></div></div>'
         '<div class="caja"><h2>Olvidé mi contraseña</h2>'),
        ('«Ir a» lleva a la página para familias, en lugar de al buscador, que ya está arriba',
         '<a href="buscar.html">Base de datos</a><a href="ajustes.html">Ajustes</a></nav>',
         '<a href="ajustes.html">Ajustes</a><a href="familias.html">Para familias</a></nav>'),
    ),
    'familia.html': (
        ('«Ir a» lleva a la página para familias', '<a href="familia.html" aria-current="page">Cuenta familiar</a></nav>',
         '<a href="familia.html" aria-current="page">Cuenta familiar</a><a href="familias.html">Para familias</a></nav>'),
    ),
}
# Entrar dice lo mismo en la página, en la pestaña y al compartirla.
ENTRAR_ANTES, ENTRAR_AHORA = 'Tu cuenta vive en este dispositivo', 'Guarda tu partida y síguela donde quieras'
AZULITO_ANTES = ('Tu cuenta y tu partida se guardan en <b>este dispositivo</b>; la contraseña, como huella cifrada. Para llevarlas a '
                 'otro lado usa <a href="ajustes.html">Ajustes</a>.')
AZULITO_AHORA = ('Tu partida se guarda en este dispositivo y en el <b>servidor de Mitopía</b>, para que la sigas en otro. Apunta tu '
                 'contraseña: no la podemos leer ni recuperar. Todo lo que guardamos está en el <a href="privacidad.html">Aviso de '
                 'privacidad</a>.')

_ABRE_LA_PRIVACIDAD, _ABRE_LOS_CREDITOS = '<div class="caja" id=privacidad>', '<div class="caja" id=creditos>'

# en-linea.js corregía al vuelo los textos del sitio: ya dicen la verdad y el retoque sobra.
_ABRE_EL_RETOQUE = '  /* con el mundo en línea encendido, los textos de privacidad dicen la verdad completa */\n  function privacidad() {\n'
_CIERRA_EL_RETOQUE = '    } catch (e) {}\n  }\n'
_LLAMA_AL_RETOQUE = '    setTimeout(privacidad, 50); setTimeout(privacidad, 1500);\n'


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def la_pagina(molde: str, pagina: Pagina) -> str:
    """Una de las tres páginas, a partir de Acerca de Mitopía."""
    texto = paginas.con_titulo(molde, pagina.titulo, pagina.descripcion)
    texto = paginas.con_identidad(texto, pagina.tipo, '')
    texto = paginas.con_contenido(texto, con_sus_datos(recurso(pagina.archivo)))
    return parches.reemplaza(texto, _HOJA_DEL_PORTAL, _HOJA_DEL_PORTAL + '<link rel="stylesheet" href="%s">' % HOJA)


def en_acerca(pagina: str) -> str:
    """Acerca de Mitopía: de quién es cada cosa y la privacidad en corto, con el enlace al Aviso completo."""
    pagina = parches.sustituye_entre(pagina, _ABRE_LOS_CREDITOS, _ABRE_LA_PRIVACIDAD, recurso('creditos.html').strip())
    return parches.sustituye_entre(pagina, _ABRE_LA_PRIVACIDAD, paginas.DESPUES_DEL_CONTENIDO, recurso('privacidad-en-corto.html').strip())


def en_entrar(pagina: str) -> str:
    """Entrar a Mitopía ya no dice que la cuenta vive solo en el dispositivo."""
    if ENTRAR_ANTES in pagina:
        pagina = pagina.replace(ENTRAR_ANTES, ENTRAR_AHORA)
    return parches.reemplaza(pagina, AZULITO_ANTES, AZULITO_AHORA)


def sin_el_retoque(en_linea: str) -> str:
    """en-linea.js sin la función que reescribía los textos de privacidad."""
    en_linea = parches.quita_entre(en_linea, _ABRE_EL_RETOQUE, _CIERRA_EL_RETOQUE)
    return parches.quita(en_linea, _LLAMA_AL_RETOQUE)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia(MOLDE, en_acerca)
    molde = sitio.lee(MOLDE)
    sitio.escribe(HOJA, recurso(HOJA))
    for pagina in PAGINAS:
        sitio.escribe(pagina.archivo, la_pagina(molde, pagina))
        sitio.cambia(sitio.unico('catalogo.*.js'),
                     lambda guion, pagina=pagina: catalogo.con_pagina(guion, pagina.archivo, pagina.titulo, pagina.palabras))
        sitio.cambia(mapa_del_sitio.PAGINA, lambda html, pagina=pagina: mapa_del_sitio.con_pagina(
            html, pagina.archivo, pagina.titulo, pagina.en_el_mapa_tras))
    sitio.cambia(mapa_del_sitio.PAGINA, lambda html: mapa_del_sitio.con_la_cuenta(html, sitio))
    sitio.cambia('portal.js', lambda texto: parches.aplica_cambios(texto, EN_EL_PORTAL))
    sitio.cambia(sitio.unico('marco.*.js'), lambda texto: parches.aplica_cambios(texto, EN_EL_MARCO))
    sitio.cambia('en-linea.js', sin_el_retoque)
    sitio.cambia('entrar.html', en_entrar)
    sitio.cambia('pieles.css', lambda hoja: parches.pon_bloque(hoja, 'contraste', recurso('contraste.pieles.css')))
    for archivo, cambios in EN_LAS_PAGINAS.items():
        sitio.cambia(archivo, lambda texto, cambios=cambios: parches.aplica_cambios(texto, cambios))
    sitio.cambia(sitio.unico('datos.[0-9a-f]*.js'),
                 lambda datos: catalogo.con_la_clave_de_la_copia(datos, dato('version')['version']))
    print('paginas: %s y sus enlaces' % ', '.join(pagina.archivo for pagina in PAGINAS))
