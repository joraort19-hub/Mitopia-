"""Un solo sistema para moverse (mejora 2): tiras cortas según el lugar y los demás enlaces en el Mapa del sitio.

Antes convivían los ocho menús, la tira «Ir a» (hasta 18 destinos), la barra de abajo y una nube de enlaces bajo
cada mapa. Quedan la barra de abajo (paso «cabecera») y una tira corta:

1. Tiras: cada página de un grupo de ``datos/tiras.json`` lleva los destinos esenciales de su lugar y, si hace
   falta, la página donde estás. Las tiras que ya eran cortas no se tocan.
2. Tierras: la tira de cada mapa empieza con su Aventura y su puesto, que en el celular toman el lugar de los
   botones grandes de arriba del mapa. Si otro módulo suma un botón grande con esas mismas clases (las botellas al
   mar de Ciudad Coralina), también pasa a la tira, con su propio nombre.
3. Nube de enlaces: la lista de lugares que repetía cada letrero bajo su mapa pasa al Mapa del sitio, en una
   caja por tierra; bajo el mapa queda un solo enlace a esa caja.
4. Hoja de estilo: ``recursos/moverse.css`` (en el celular, migas de un renglón y los botones de sonido sin texto).

Las cajas del Mapa del sitio se arman con los letreros (``<area>``) de cada mapa: si un mapa cambia, basta volver
a correr este paso.
"""
import html
import re
from typing import NamedTuple

from comun import parches
from comun.sitio import Sitio

from cambios import dato, recurso

BLOQUE = 'moverse'
TABLA_DE_TIRAS = 'tiras'
MAPA_DEL_SITIO = 'sitio.html'

TIRA = re.compile(r'<nav class="ir-a" aria-label="Ir a">.*?</nav>', re.S)
ENLACE = re.compile(r'<a\b([^>]*)>(.*?)</a>', re.S)
LETRERO = re.compile(r'<area\b[^>]*>')
BOTON_GRANDE = re.compile(r'<p class="([^"]+)">\s*<a\b([^>]*)>(.*?)</a>\s*</p>', re.S)      # (clases, atributos del enlace, contenido)
ROTULO_DEL_BOTON = re.compile(r'<span>(.*?)</span>', re.S)
ETIQUETA = re.compile(r'<[^>]+>')
LISTA_DE_ZONAS = re.compile(r'<p class="(?:lista-zonas|mas-lugares)">.*?</p>', re.S)
TITULO = re.compile(r'<h1>(.*?)</h1>', re.S)
SEPARADOR_DEL_LETRERO = ' · '

# Mapa del sitio: las cajas de lugares van entre estas marcas, antes de la caja de juegos.
ABRE_LOS_LUGARES = '<!--lugares-de-las-tierras-->'
CIERRA_LOS_LUGARES = '<!--/lugares-de-las-tierras-->'
CAJA_DE_JUEGOS = '<div class="caja"><h2>Juegos</h2>'
CAJA_VACIA = '<div class="caja"><h2>Boutique</h2><div class="in"><ul style="columns:3"></ul></div></div>'


class TablaMalHecha(ValueError):
    """``datos/tiras.json`` dice algo que no se puede cumplir."""


class Enlace(NamedTuple):
    """Un destino de la tira «Ir a»."""
    direccion: str
    texto: str
    actual: bool = False            # es la página donde estás
    solo_celular: bool = False      # en pantallas anchas ese destino ya tiene su botón grande

    def escrito(self) -> str:
        clase = ' class="cel"' if self.solo_celular else ''
        marca = ' aria-current="page"' if self.actual else ''
        return '<a%s href="%s"%s>%s</a>' % (clase, self.direccion, marca, self.texto)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


# ---------------------------------------------------------------- la tira de una página

def _atributo(etiqueta: str, nombre: str) -> str | None:
    hallado = re.search(r'\b%s="([^"]*)"' % nombre, etiqueta)
    return hallado.group(1) if hallado else None


def lee_la_tira(pagina: str) -> list[Enlace]:
    """Los destinos que hoy tiene la tira «Ir a» de una página (lista vacía si no tiene tira)."""
    tira = TIRA.search(pagina)
    if not tira:
        return []
    return [Enlace(_atributo(atributos, 'href'), texto, 'aria-current="page"' in atributos, 'class="cel"' in atributos)
            for atributos, texto in ENLACE.findall(tira.group(0))]


def escribe_la_tira(pagina: str, enlaces: list[Enlace]) -> str:
    """La página con su tira «Ir a» cambiada por ``enlaces``."""
    nueva = '<nav class="ir-a" aria-label="Ir a"><span>IR A:</span>%s</nav>' % ''.join(
        enlace.escrito() for enlace in enlaces)
    return TIRA.sub(lambda _: nueva, pagina, count=1)


def tira_del_grupo(esenciales: list[Enlace], de_antes: list[Enlace]) -> list[Enlace]:
    """Los destinos esenciales del grupo, con la página donde estás marcada (o sumada al final si no es uno)."""
    actual = next((enlace for enlace in de_antes if enlace.actual), None)
    if actual is None:
        return list(esenciales)
    tira = [enlace._replace(actual=enlace.direccion == actual.direccion) for enlace in esenciales]
    if not any(enlace.actual for enlace in tira):
        tira.append(Enlace(actual.direccion, actual.texto, actual=True))
    return tira


def _rotulo_del_boton(contenido: str) -> str:
    """Lo que dice un botón grande, sin su icono ni su renglón chico: «Botellas al mar»."""
    principal = ROTULO_DEL_BOTON.search(contenido)
    return html.unescape(ETIQUETA.sub('', principal.group(1) if principal else contenido)).strip()


def accesos_de_la_tierra(pagina: str, accesos: list[dict]) -> list[Enlace]:
    """Los accesos de una tierra, leídos de los botones grandes de arriba de su mapa y en su orden.

    Son su Aventura y su puesto, con el nombre corto de la tabla, y cualquier otro botón que lleve una de esas
    mismas clases (la hoja de estilo los esconde a todos en el celular), con el nombre que el botón trae.
    """
    nombres = {acceso['clase_del_boton']: acceso['texto'] for acceso in accesos}
    enlaces = []
    for clases, atributos, contenido in BOTON_GRANDE.findall(pagina):
        if nombres.keys().isdisjoint(clases.split()):
            continue
        enlaces.append(Enlace(_atributo(atributos, 'href'), nombres.get(clases) or _rotulo_del_boton(contenido), solo_celular=True))
    return enlaces


# ---------------------------------------------------------------- la tabla de tiras

def _enlaces(pares: list[list[str]]) -> list[Enlace]:
    return [Enlace(direccion, texto) for direccion, texto in pares]


def revisa_la_tabla(tabla: dict, sitio: Sitio) -> None:
    """Falla con un mensaje claro si la tabla nombra páginas que no existen, repite una o pasa del máximo."""
    maximo = tabla['maximo_de_destinos']
    vistas: set[str] = set()
    tiras = [(grupo['lugar'], grupo['tira'], grupo['paginas']) for grupo in tabla['grupos']]
    tiras += [(patron, tira, []) for patron, tira in tabla['tierras']['tiras'].items()]
    for lugar, tira, paginas in tiras:
        if len(tira) > maximo:
            raise TablaMalHecha('la tira de «%s» tiene %d destinos y el máximo es %d' % (lugar, len(tira), maximo))
        for pagina in [direccion for direccion, _ in tira] + paginas:
            if not sitio.existe(pagina):
                raise TablaMalHecha('«%s» nombra una página que no existe: %s' % (lugar, pagina))
        repetidas = vistas.intersection(paginas)
        if repetidas:
            raise TablaMalHecha('páginas en más de un grupo: ' + ', '.join(sorted(repetidas)))
        vistas.update(paginas)


def acorta_las_tiras(sitio: Sitio, tabla: dict) -> None:
    """Paso 1: las páginas de cada grupo quedan con la tira corta de su lugar."""
    for grupo in tabla['grupos']:
        esenciales = _enlaces(grupo['tira'])
        for pagina in grupo['paginas']:
            sitio.cambia(pagina, lambda texto: escribe_la_tira(texto, tira_del_grupo(esenciales, lee_la_tira(texto))))


# ---------------------------------------------------------------- las tierras y sus lugares

class Lugar(NamedTuple):
    """Un letrero del mapa de una tierra: a dónde lleva, cómo se llama y qué hay ahí."""
    direccion: str
    nombre: str
    que_hay: str


def lugares_del_mapa(pagina: str) -> list[Lugar]:
    """Los lugares de una tierra, en el orden de su mapa y sin repetir (cada lugar tiene edificio y letrero)."""
    lugares: dict[str, Lugar] = {}
    for letrero in LETRERO.findall(pagina):
        direccion, rotulo = _atributo(letrero, 'href'), _atributo(letrero, 'alt')
        if not direccion or not rotulo or direccion in lugares:
            continue
        nombre, _, que_hay = rotulo.partition(SEPARADOR_DEL_LETRERO)
        lugares[direccion] = Lugar(direccion, nombre, que_hay)
    return list(lugares.values())


def clave_de_la_tierra(pagina: str) -> str:
    """«ciudad-aurora.html» → «aurora»; «isla.html» → «isla»."""
    return pagina.removesuffix('.html').removeprefix('ciudad-')


def nombre_con_articulo(pagina: str, texto: str, excepciones: dict[str, str]) -> str:
    """«de Aldea Aurora», «del Centro de Mitopía»: el nombre de la tierra como va después de «lugares»."""
    if pagina in excepciones:
        return excepciones[pagina]
    return 'de ' + html.unescape(TITULO.search(texto).group(1)).strip()


def caja_de_lugares(clave: str, de_la_tierra: str, pagina: str, lugares: list[Lugar]) -> str:
    """La caja del Mapa del sitio con todos los lugares de una tierra."""
    renglones = ''.join(
        '<li><a href="%s">%s</a>%s</li>' % (lugar.direccion, lugar.nombre,
                                           ' <small>%s</small>' % lugar.que_hay if lugar.que_hay else '')
        for lugar in lugares)
    return ('<div class="caja lugares-de" id="lugares-%s"><h2>Lugares %s</h2><div class="in">'
            '<p class="nota">Los mismos letreros de <a href="%s">su mapa</a>, en lista.</p><ul>%s</ul></div></div>'
            % (clave, de_la_tierra, pagina, renglones))


def enlace_a_los_lugares(clave: str, de_la_tierra: str) -> str:
    """Lo que queda bajo el mapa en lugar de la nube de enlaces."""
    return '<p class="mas-lugares"><a href="%s#lugares-%s">Todos los lugares %s, en lista</a></p>' % (
        MAPA_DEL_SITIO, clave, de_la_tierra)


def tiras_de_las_tierras(sitio: Sitio, de_las_tierras: dict) -> dict[str, list[Enlace]]:
    """``{página de la tierra: sus destinos fijos}`` según los patrones de la tabla («ciudad-*.html»)."""
    tiras: dict[str, list[Enlace]] = {}
    for patron, pares in de_las_tierras['tiras'].items():
        for pagina in sitio.archivos(patron):
            tiras[pagina] = _enlaces(pares)
    return dict(sorted(tiras.items(), key=lambda par: (par[0] != 'isla.html', par[0])))


def arregla_las_tierras(sitio: Sitio, de_las_tierras: dict) -> list[str]:
    """Pasos 2 y 3 en cada mapa; devuelve las cajas de lugares para el Mapa del sitio."""
    cajas = []
    for pagina, fijos in tiras_de_las_tierras(sitio, de_las_tierras).items():
        texto = sitio.lee(pagina)
        clave = clave_de_la_tierra(pagina)
        de_la_tierra = nombre_con_articulo(pagina, texto, de_las_tierras['nombre_con_articulo'])
        if not LISTA_DE_ZONAS.search(texto):
            raise parches.ParcheNoAplica('%s no tiene la lista de lugares bajo su mapa' % pagina)
        cajas.append(caja_de_lugares(clave, de_la_tierra, pagina, lugares_del_mapa(texto)))
        texto = escribe_la_tira(texto, accesos_de_la_tierra(texto, de_las_tierras['accesos']) + fijos)
        texto = LISTA_DE_ZONAS.sub(lambda _: enlace_a_los_lugares(clave, de_la_tierra), texto, count=1)
        sitio.escribe(pagina, texto)
    return cajas


def pon_las_cajas(texto: str, cajas: list[str]) -> str:
    """El Mapa del sitio con las cajas de lugares (renovadas si ya estaban) y sin la caja que quedó vacía."""
    texto = parches.quita(texto, CAJA_VACIA)
    bloque = ABRE_LOS_LUGARES + ''.join(cajas) + CIERRA_LOS_LUGARES
    texto = parches.quita_entre(texto, ABRE_LOS_LUGARES, CIERRA_LOS_LUGARES)
    return parches.reemplaza(texto, CAJA_DE_JUEGOS, bloque + CAJA_DE_JUEGOS)


# ---------------------------------------------------------------- el paso

def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    tabla = dato(TABLA_DE_TIRAS)
    revisa_la_tabla(tabla, sitio)
    acorta_las_tiras(sitio, tabla)
    cajas = arregla_las_tierras(sitio, tabla['tierras'])
    sitio.cambia(MAPA_DEL_SITIO, lambda texto: pon_las_cajas(texto, cajas))
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, BLOQUE, recurso('moverse.css')))
    print('moverse: %d grupos con tira corta, %d tierras con sus lugares en el Mapa del sitio'
          % (len(tabla['grupos']), len(cajas)))
