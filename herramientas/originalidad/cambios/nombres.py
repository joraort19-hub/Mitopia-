"""Tres lugares estrenan nombre propio: el de antes se parecía a los de otros portales.

«Piscina Arcoíris» pasa a «Poza de los Tintes», «Árbol del Dinero» a «La Rama que Regala» y la sala de los «Caracoles de colección»,
a «Caracolario». La página de La Rama se llamaba además «Árbol de donaciones»: el lugar tenía dos nombres y ahora tiene uno.

 1. Cambia el nombre en los textos del sitio y en las fuentes de donde salen (``FUENTES``), cada uno con el artículo que le toca: el
    Árbol era masculino y la Rama es femenina; la sala era femenina y el Caracolario es masculino. Ver ``renombra``.
 2. Hace los dos cambios que no salen de una regla (``CAMBIOS_A_MANO``).

No cambian las direcciones (fuente.html, donaciones.html, ``?en=coralina-caracoles-de-coleccion``), los identificadores ni los archivos de
imagen: los enlaces que ya existen siguen sirviendo. Tampoco la «Vitrina de caracoles de colección», que es un mueble. Los letreros
pintados en los mapas los cambia el paso «mapas», y portal.js se compila después desde su fuente.

Se puede volver a correr. Al terminar revisa que los nombres viejos no queden en lo que cambió.
"""
import re

from comun import parches
from comun.sitio import SE_COMPILAN, Sitio

# Qué nombre era, con qué artículo llegaba, cuál es ahora y con qué artículo se queda. «suelto» es como se escribe sin artículo.
_EL, _LA = 'el', 'la'
LUGARES = (
    (r'Piscina Arcoíris', _LA, 'Poza de los Tintes', _LA, 'Poza de los Tintes'),
    (r'Piscina(?! Arcoíris)', _LA, 'Poza', _LA, 'Poza'),
    (r'Árbol (?:del Dinero|de donaciones)', _EL, 'Rama que Regala', _LA, 'La Rama que Regala'),
    (r'[Ss]ala de los Caracoles de colección', _LA, 'Caracolario', _EL, 'Caracolario'),
    (r'Caracoles de colección', _EL, 'Caracolario', _EL, 'Caracolario'),
)
# El artículo solo o pegado a su preposición, de la más larga a la más corta.
_CON_ARTICULO = {
    _EL: {'de': 'del', 'a': 'al', '': 'el'},
    _LA: {'de': 'de la', 'a': 'a la', '': 'la'},
}


def _reglas() -> list[tuple[re.Pattern, str]]:
    reglas = []
    for viejo, llegaba, nuevo, queda, suelto in LUGARES:
        for preposicion in ('de', 'a', ''):
            antes, ahora = _CON_ARTICULO[llegaba][preposicion], _CON_ARTICULO[queda][preposicion]
            for escribe in (str, str.capitalize):
                # «a la» no es «para la»: la preposición empieza palabra. El artículo puede ir fuera del enlace que lleva el nombre.
                reglas.append((re.compile(r'\b%s((?: <a [^>]*>| ))%s' % (escribe(antes), viejo)), escribe(ahora) + r'\g<1>' + nuevo))
        reglas.append((re.compile(viejo), suelto))
    return reglas


REGLAS = _reglas()

# Lo que habla de otra cosa y no se toca: nombres de funciones y de archivos.
_CODIGO = re.compile(r'\w+Piscina\b|Piscina\w+')

# Lo que se decía con minúscula. En el Panteón de las ofrendas, que es otra puerta a la misma página, queda qué se hace ahí.
CON_MINUSCULA = (('Ir a la piscina', 'Ir a la Poza'), ('árbol de donaciones', 'donaciones'))

# (archivo, qué es, texto de antes, texto nuevo, cuántas veces). Corren después de ``renombra``.
CAMBIOS_A_MANO = (
    ('heraldo-2026-12.html', 'la noticia de la v22.9 contaba que el lugar recuperaba su nombre de antes',
     'la <a href="fuente.html">Poza de los Tintes</a> por fin se llama así y la flecha', 'la <a href="fuente.html">Poza de los Tintes</a> estrena nombre y la flecha', 1),
    ('donaciones.html', 'el renglón de arriba del título ya no repite el nombre',
     '</i>La Rama que Regala · <a href="isla.html">', '</i>Donaciones · <a href="isla.html">', 1),
)

# Los textos del sitio: las páginas y los guiones de la raíz, y las carpetas que se arman desde herramientas/.
TEXTOS = ('*.html', '*.js', 'secretos/**/*.js', 'tesoros/*.js', 'sucesos/*.js', 'trenza/**/*.js')
COMPILADOS = (*SE_COMPILAN, 'paisaje-sonoro.js')
# De dónde salen: si solo cambiara el sitio, el nombre viejo volvería la próxima vez que se arme.
FUENTES = tuple('herramientas/' + patron for patron in (
    'portal/src/**/*.js', 'portal/src/**/*.json', 'primera-pantalla/datos/tiras.json', 'tesoros/recursos/tesoros/*.js', 'surtido/recursos/*.js',
    'sucesos/datos/*.json', 'secretos/datos/historias/*.json', 'trenza/datos/**/*.json', 'ilustraciones/datos/objetos.json', 'letreros/etq.json', 'paquetes/datos/versiones-anteriores.json',
    'v256/recursos/noticia.html', 'v261/recursos/noticia.html', 'v264/recursos/noticia.html', 'voz/GUIA.md'))


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _sin_tocar_el_codigo(texto: str, cambia) -> str:
    """Aplica ``cambia`` a lo que queda entre los nombres de funciones y de archivos."""
    pedazos, desde = [], 0
    for nombre in _CODIGO.finditer(texto):
        pedazos += [cambia(texto[desde:nombre.start()]), nombre.group()]
        desde = nombre.end()
    return ''.join(pedazos + [cambia(texto[desde:])])


def _con_los_nombres(texto: str) -> str:
    for patron, nuevo in REGLAS:
        texto = patron.sub(nuevo, texto)
    for viejo, nuevo in CON_MINUSCULA:
        texto = texto.replace(viejo, nuevo)
    return texto


def renombra(texto: str) -> str:
    """El texto con los nombres nuevos y su artículo. Lo ya cambiado se queda igual."""
    return _sin_tocar_el_codigo(texto, _con_los_nombres)


def pendientes(texto: str) -> list[str]:
    """Dónde siguen los nombres viejos: cada aparición con un poco de lo que la rodea."""
    limpio = _CODIGO.sub('', texto)
    return [limpio[max(0, hallazgo.start() - 40):hallazgo.end() + 40].replace('\n', ' ')
            for viejo in (*(lugar[0] for lugar in LUGARES), *(viejo for viejo, _ in CON_MINUSCULA)) for hallazgo in re.finditer(viejo, limpio)]


def textos_del_sitio(sitio: Sitio) -> list[str]:
    return sorted({archivo for patron in (*TEXTOS, *FUENTES) for archivo in sitio.archivos(patron)} - set(COMPILADOS))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    textos = textos_del_sitio(sitio)
    cambiados = {archivo for archivo in textos if sitio.cambia(archivo, renombra)}
    for archivo, que_es, viejo, nuevo, veces in CAMBIOS_A_MANO:
        try:
            if sitio.cambia(archivo, lambda texto: parches.reemplaza(texto, viejo, nuevo, veces)):
                cambiados.add(archivo)
        except parches.ParcheNoAplica as error:
            raise parches.ParcheNoAplica('%s, %s: %s' % (archivo, que_es, error)) from None
    quedan = ['%s: «…%s…»' % (archivo, donde) for archivo in textos for donde in pendientes(sitio.lee(archivo))]
    if quedan:
        raise parches.ParcheNoAplica('los nombres viejos siguen en %d lugares:\n  %s' % (len(quedan), '\n  '.join(quedan)))
    print('nombres: %d archivos cambiados%s' % (len(cambiados), '' if cambiados else ' (todo estaba al día)'))
