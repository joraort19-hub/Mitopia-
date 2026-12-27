"""La tierra del centro cambia de nombre: «Isla del Gran Árbol» pasa a «Centro de Mitopía».

JROV lo pidió el 27 de diciembre de 2026: «por favor cambia el nombre de "Isla del gran árbol" por: Centro de
Mitópia (lugar del Gran árbol)». El nombre es «Centro de Mitopía»; «Lugar del Gran Árbol» lo acompaña de subtítulo
donde hay espacio: la cabecera de su página, su letrero y su tarjeta en el mapa del mundo.

 1. En los textos del sitio cambia el nombre entero y su forma corta, «la Isla», cada uno con el artículo que le
    toca: el nombre era femenino y ahora es masculino. Ver ``renombra``.
 2. Hace los cambios que no salen de una regla (``CAMBIOS_A_MANO``): el subtítulo, la descripción de los dos
    mapas, la miga de las páginas y los botones que decían «la isla» con minúscula.
 3. Copia el mapa del mundo con la placa del centro vuelta a rotular (recursos/mapa/, hecha con placa.py).
 4. Vuelve a compilar paisaje-sonoro.js, que lleva escrito el nombre de cada tema.
 5. Pone en la hoja de estilos el bloque ``textos264`` (recursos/textos.css): los títulos y los botones que
    ahora son más largos se acomodan bien cuando no caben en un renglón.

No cambian los identificadores (``isla``, isla.html, aventura-isla.html, ``?t=isla``), las otras tierras que se
llaman isla (Isla Draco, Isla Errante, Isla del Puerto Blanco), los nombres propios de objetos («Tren de juguete
Expreso Isla») ni «la isla» como palabra común en cuentos, secretos y noticias viejas. Tampoco el nombre viejo
cuando va citado entre comillas angulares: así lo escribe la noticia que anuncia el cambio.

La forma corta no pasa a «el Centro»: en el mapa de esta tierra hay un edificio que se llama «Centro» (el
Ayuntamiento, con El Heraldo), y «las tiendas del Centro» se leería como las de ese edificio. Por eso «la Isla»
pasa al nombre entero.

Los juegos 3D toman el nombre al compilarse (paso ``juegos``) y el servidor, de supabase/v26.4-centro-de-mitopia.sql.
Se puede volver a correr: no duplica nada. Al terminar revisa que el nombre viejo no quede en lo que cambió.
"""
import os
import re
import shutil
import sys

from comun import parches
from comun.sitio import Sitio

from cambios import CARPETA, recurso

_PAISAJE_SONORO = os.path.join(os.path.dirname(CARPETA), 'paisaje-sonoro')
sys.path.insert(0, _PAISAJE_SONORO)

import arma  # noqa: E402  (herramientas/paisaje-sonoro/arma.py)

VIEJO, NUEVO = 'Isla del Gran Árbol', 'Centro de Mitopía'
CORTO_VIEJO = 'Isla'

# «la Isla», sin más, también era esta tierra. No lo es cuando sigue el nombre de otra…
OTRAS_ISLAS = ('Draco', 'Errante', 'del Puerto Blanco')
# …ni cuando es parte del nombre propio de un objeto, que va sin artículo.
OBJETOS_CON_ISLA = ('Tren de juguete Expreso Isla',)

# El artículo con el que llegaba el nombre y con el que se queda. Del más largo al más corto: «de la» antes que «la».
ARTICULOS = (('de la ', 'del '), ('De la ', 'Del '), ('a la ', 'al '), ('A la ', 'Al '), ('la ', 'el '), ('La ', 'El '))

# Entre comillas angulares el nombre viejo es una cita (la noticia del cambio lo nombra así) y se queda.
_ENTERO = r'(?<!«)%s(?!»)' % re.escape(VIEJO)
_CORTO = r'%s\b(?!%s)' % (CORTO_VIEJO, '|'.join(' ' + re.escape(otra) for otra in OTRAS_ISLAS))


def _con_articulo(nombre: str, nuevo: str) -> list[tuple[re.Pattern, str]]:
    """Las reglas que cambian un nombre (una expresión regular) cuando llega con artículo."""
    return [(re.compile(r'\b%s%s' % (viejo, nombre)), suyo + nuevo) for viejo, suyo in ARTICULOS]


# En orden: el nombre entero con su artículo, el nombre entero solo y la forma corta, que solo cuenta con artículo.
REGLAS = tuple(_con_articulo(_ENTERO, NUEVO) + [(re.compile(_ENTERO), NUEVO)] + _con_articulo(_CORTO, NUEVO))

# Lo que no debe quedar: el nombre entero, también como lo escribe un compilador («Isla del Gran \xC1rbol»), y la
# forma corta suelta. Antes de buscar se apartan las citas y los objetos, que sí pueden decir «Isla».
_QUEDA = re.compile(r'Isla del Gran|\b%s' % _CORTO)
SE_QUEDAN = ('«%s»' % VIEJO, *OBJETOS_CON_ISLA)


def renombra(texto: str) -> str:
    """El texto con el nombre nuevo y su artículo. Lo ya cambiado se queda igual."""
    for patron, nuevo in REGLAS:
        texto = patron.sub(nuevo, texto)
    return texto


def pendientes(texto: str) -> list[str]:
    """Dónde sigue el nombre viejo en un texto: cada aparición con un poco de lo que la rodea."""
    limpio = texto
    for permitido in SE_QUEDAN:
        limpio = limpio.replace(permitido, '·' * len(permitido))
    return [limpio[max(0, hallazgo.start() - 40):hallazgo.end() + 40].replace('\n', ' ') for hallazgo in _QUEDA.finditer(limpio)]


# (archivo, qué es, texto de antes, texto nuevo, cuántas veces). Corren después de ``renombra``: su texto de antes
# ya trae el nombre nuevo. El archivo puede llevar huella («nuevo.*.css»).
CAMBIOS_A_MANO = (
    # Cada mitad va junta (.junto, en recursos/textos.css): en un celular el renglón se parte solo entre las dos.
    ('isla.html', 'la cabecera lleva el subtítulo',
     '<h1>Centro de Mitopía</h1><p>Toca un edificio para entrar</p>',
     '<h1>Centro de Mitopía</h1><p><span class="junto">Lugar del Gran Árbol ·</span> '
     '<span class="junto">toca un edificio para entrar</span></p>', 1),
    ('isla.html', 'la descripción de la página dice qué lugar es',
     'content="Toca un edificio para entrar"',
     'content="El lugar del Gran Árbol: toca un edificio para entrar"', 2),
    ('isla.html', 'la descripción de su mapa',
     'alt="El Centro de Mitopía: un pueblo de caminos y un río, con el Gran Árbol al centro, ',
     'alt="El Centro de Mitopía, el lugar del Gran Árbol: un pueblo de caminos y un río, con el árbol en medio, ', 1),
    ('mapa.html', 'la descripción del mapa del mundo no repite «centro»',
     'alt="Mapa de Mitopía: al centro el Centro de Mitopía; alrededor ',
     'alt="Mapa de Mitopía: en medio, el Centro de Mitopía con su Gran Árbol; alrededor ', 1),
    ('mapa.html', 'el letrero del centro dice qué lugar es',
     'alt="Centro de Mitopía · el corazón de Mitopía"',
     'alt="Centro de Mitopía · el lugar del Gran Árbol"', 2),
    ('mapa.html', 'la tarjeta del centro lleva el subtítulo',
     '>El corazón de Mitopía: tiendas, juegos y la Piscina Arcoíris</small>',
     '>Lugar del Gran Árbol: tiendas, juegos y la Piscina Arcoíris</small>', 1),
    ('index.html', 'la baldosa del regalo diario: el nombre entero no cabe en un renglón y taparía el dibujo',
     'Regalo diario<small>en el Centro de Mitopía</small>', 'Regalo diario<small>de Monedita</small>', 1),
    ('arbol.html', 'la puerta del árbol sale al Centro de Mitopía',
     'alt="Salir a la isla"', 'alt="Salir al Centro de Mitopía"', 1),
    ('noticias.html', 'el adjetivo sigue al nombre',
     'Centro de Mitopía isométrica:', 'Centro de Mitopía isométrico:', 1),
    ('noticias.html', 'la noticia de los 20 edificios habla del mismo mapa que su título',
     'Toca un edificio en el mapa de la isla y asómate', 'Toca un edificio en el mapa del Centro de Mitopía y asómate', 1),
    ('nuevo.*.css', 'el adjetivo sigue al nombre',
     'el Centro de Mitopía viva,', 'el Centro de Mitopía vivo,', 1),
    ('portal.js', 'la miga de las páginas que vuelven a isla.html',
     '"isla.html":"Isla"', '"isla.html":"Centro de Mitopía"', 1),
    ('portal.js', 'el saludo de la tarde',
     '¿Damos una vuelta por la isla?', '¿Damos una vuelta por el Centro de Mitopía?', 1),
    ('portal.js', 'la casilla de Ajustes',
     'Sonido ambiente en la isla y en las tierras', 'Sonido ambiente en el Centro de Mitopía y en las tierras', 1),
    ('portal.js', 'la ventana de las tiendas',
     'aria-label="Ventana hacia la isla"', 'aria-label="Ventana hacia el Centro de Mitopía"', 1),
    ('portal.js', 'el botón del mirador',
     '>Salir a la isla</a>', '>Salir al Centro de Mitopía</a>', 1),
    ('portal.js', 'el diario, al descubrir un rincón',
     'Descubrimos un rincón secreto de la isla.', 'Descubrimos un rincón secreto del Centro de Mitopía.', 1),
    ('portal.js', 'los farolitos de tu rama',
     'Se ven colgados en la isla.', 'Se ven colgados en el Centro de Mitopía.', 1),
)

# Los textos del sitio: las páginas, los guiones y las hojas de estilo de la raíz, y sus dos archivos de lectura.
TEXTOS = ('*.html', '*.js', '*.css', '*.md', '*.txt')
# paisaje-sonoro.js no se cambia a mano: se compila de su fuente (herramientas/paisaje-sonoro).
COMPILADOS = (arma.GUION,)

MAPA_ROTULADO = ('mapa-central.webp', 'mapa-central-2x.webp', 'mapa-central-480.webp')

BLOQUE_DE_LA_HOJA = 'textos264'


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def textos_del_sitio(sitio: Sitio) -> list[str]:
    """Los archivos de texto de la raíz del sitio que este paso cambia."""
    return sorted({archivo for patron in TEXTOS for archivo in sitio.archivos(patron)} - set(COMPILADOS))


def _cambia_a_mano(sitio: Sitio) -> set[str]:
    cambiados = set()
    for patron, que_es, viejo, nuevo, veces in CAMBIOS_A_MANO:
        archivo = sitio.unico(patron)
        try:
            cambiado = parches.reemplaza(sitio.lee(archivo), viejo, nuevo, veces)
        except parches.ParcheNoAplica as error:
            raise parches.ParcheNoAplica('%s, %s: %s' % (archivo, que_es, error)) from None
        if sitio.escribe(archivo, cambiado):
            cambiados.add(archivo)
    return cambiados


def _copia_el_mapa(sitio: Sitio) -> set[str]:
    cambiados = set()
    for nombre in MAPA_ROTULADO:
        origen, destino = os.path.join(CARPETA, 'recursos', 'mapa', nombre), sitio.ruta('img/' + nombre)
        with open(origen, 'rb') as nuevo, open(destino, 'rb') as actual:
            if nuevo.read() != actual.read():
                shutil.copyfile(origen, destino)
                cambiados.add('img/' + nombre)
    return cambiados


def revisa(sitio: Sitio, archivos: list[str]) -> None:
    """Falla si en alguno de los archivos sigue el nombre viejo, y dice dónde."""
    quedan = ['%s: «…%s…»' % (archivo, donde) for archivo in archivos for donde in pendientes(sitio.lee(archivo))]
    if quedan:
        raise parches.ParcheNoAplica('el nombre viejo sigue en %d lugares:\n  %s' % (len(quedan), '\n  '.join(quedan)))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    textos = textos_del_sitio(sitio)
    cambiados = {archivo for archivo in textos if sitio.cambia(archivo, renombra)}
    cambiados |= _cambia_a_mano(sitio)
    cambiados |= _copia_el_mapa(sitio)
    if sitio.escribe(arma.GUION, arma.compila()):
        cambiados.add(arma.GUION)
    hoja = sitio.unico('portal.*.css')
    if sitio.cambia(hoja, lambda estilos: parches.pon_bloque(estilos, BLOQUE_DE_LA_HOJA, recurso('textos.css'))):
        cambiados.add(hoja)
    revisa(sitio, textos + list(COMPILADOS))
    print('nombre: %d archivos cambiados%s' % (len(cambiados), '' if cambiados else ' (todo estaba al día)'))
