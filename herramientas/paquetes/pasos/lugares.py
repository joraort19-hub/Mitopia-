"""Arma los lugares: cada letrero de cada tierra abre su página con su propia escena («página?en=<tierra>-<lugar>»).

1. Mapas: los letreros y la lista de zonas de cada tierra apuntan a «página?en=<lugar>».
2. lugares.js: las tablas de tierras y lugares + el código que viste la página (recursos/lugares.fuente.js).
3. pref.js: el trozo que pide lugares.js antes de que la página se pinte (recursos/lugares.pide.js).
4. Hoja de estilo: recursos/lugares.css al final de portal.*.css.

Un lugar existe cuando hay una ficha «int-<tierra>-<lugar>» con su escena exportada (paso «interiores»).
Las excepciones están en datos/lugares.json:
  nombres            lugares que no se llaman como su letrero
  frases             lugares cuyo anfitrión dice otra cosa que la frase de su ficha
  descripciones      lugares cuya ficha trae notas para quien dibuja: lo que se ve, sin ellas
  postales           lugares sin página: un toque del mapa de su tierra («?accion=…») muestra su escena como postal
  paginas_con_mapa   páginas cuyo contenido ya es un mapa grande: ahí la escena va en tamaño medio
  con_su_nombre      páginas sin nombre propio: el título, las migas y la pestaña dicen el nombre del lugar
  sin_nombre_propio  de esas, las que ahí no son nada más: su nombre tampoco sale en la pastilla ni en la barra «IR A»
  lugar_de_la_pagina páginas que están siempre en un lugar, aunque la dirección no lo pida
  alias              páginas que ya usaban «?en=» con otro valor: a qué lugar corresponde cada uno
"""
import re

from comun import datos, parches
from comun.sitio import Sitio
from comun.texto import clave

ANCHOS_WEBP = (640, 1280, 1920)
# Lugares que cambiaron de nombre en su letrero y conservan su clave: {clave del letrero: clave del lugar}.
RENOMBRADOS = {
    'coralina-caracolario': 'coralina-caracoles-de-coleccion',
    'draco-sala-de-los-vitrales': 'draco-capilla-de-los-vitrales',
}


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


# ---------------------------------------------------------------- 1. mapas

def sin_lugar(direccion: str) -> str:
    """La página que abre una dirección, con su hoja si la tiene: «tiendas.html?hoja=ambulante&en=…» sin el «en»."""
    return re.sub(r'[?&]en=[\w-]*', '', direccion)


class Letreros:
    """Reescribe los letreros de una tierra y recuerda qué página abre cada lugar."""

    def __init__(self, tierra: str, lugares: set[str], postales: set[str]):
        self.tierra = tierra
        self.lugares = lugares
        self.postales = postales
        self.pagina_de: dict[str, str] = {}

    def _lugar(self, rotulo: str) -> str:
        lugar = self.tierra + '-' + clave(rotulo)
        return RENOMBRADOS.get(lugar, lugar)

    def _destino(self, lugar: str, direccion: str) -> str:
        """Dirección que debe llevar el letrero de ``lugar`` y, de paso, anota su página."""
        if lugar in self.postales:                # siguen con su toque de siempre
            self.pagina_de[lugar] = direccion.split('?')[0]
            return direccion
        pagina = self.pagina_de[lugar] = sin_lugar(direccion)
        return '%s%sen=%s' % (pagina, '&' if '?' in pagina else '?', lugar)

    def area(self, hallazgo: re.Match) -> str:
        """Un ``<area>`` del mapa: su texto alternativo es «Letrero · qué hay ahí»."""
        etiqueta = hallazgo.group(0)
        direccion = re.search(r'href="([^"]*)"', etiqueta).group(1)
        rotulo = re.search(r'alt="([^"]*)"', etiqueta).group(1).split(' · ')[0]
        lugar = self._lugar(rotulo)
        if lugar not in self.lugares:
            return etiqueta
        return etiqueta.replace('href="%s"' % direccion, 'href="%s"' % self._destino(lugar, direccion))

    def enlace_de_zona(self, hallazgo: re.Match) -> str:
        """Un enlace de la lista de zonas: «Letrero <small>(qué hay ahí)</small>»."""
        direccion, texto = hallazgo.group(1), hallazgo.group(2)
        lugar = self._lugar(re.sub(r'<small>.*', '', texto).strip())
        if lugar not in self.lugares:
            return hallazgo.group(0)
        return '<a href="%s">%s' % (self._destino(lugar, direccion), texto)

    def lista_de_zonas(self, hallazgo: re.Match) -> str:
        return re.sub(r'<a href="([^"]*)">(.*?)(?=</a>)', self.enlace_de_zona, hallazgo.group(0))

    def aplica(self, pagina: str) -> str:
        pagina = re.sub(r'<area[^>]*>', self.area, pagina)
        pagina = re.sub(r'<p class="lista-zonas">.*?</p>', self.lista_de_zonas, pagina, flags=re.S)
        return self._enlaces_sueltos(pagina)

    def _enlaces_sueltos(self, pagina: str) -> str:
        """El Centro de Mitopía repite cada letrero como enlace de texto bajo el mapa, con el mismo rótulo completo."""
        for etiqueta in re.findall(r'<area[^>]*>', pagina):
            direccion = re.search(r'href="([^"]*)"', etiqueta).group(1)
            if 'en=' + self.tierra + '-' not in direccion:
                continue
            rotulo = re.search(r'alt="([^"]*)"', etiqueta).group(1)
            pagina = pagina.replace('<a href="%s">%s</a>' % (sin_lugar(direccion), rotulo),
                                    '<a href="%s">%s</a>' % (direccion, rotulo))
        return pagina


def apunta_los_letreros(sitio: Sitio, tierras: dict, lugares: set[str], postales: set[str]) -> dict[str, str]:
    """Reescribe los mapas y devuelve ``{lugar: página que abre}``."""
    pagina_de: dict[str, str] = {}
    for tierra, dato in tierras.items():
        letreros = Letreros(tierra, lugares, postales)
        sitio.cambia(dato['pagina'], letreros.aplica)
        pagina_de.update(letreros.pagina_de)
    sin_letrero = sorted(lugares - set(pagina_de))
    if sin_letrero:
        raise ValueError('lugares sin letrero en el mapa de su tierra: ' + ', '.join(sin_letrero))
    return pagina_de


# ---------------------------------------------------------------- 2. lugares.js

def _nombre(lugar: str, ficha: dict, reglas: dict) -> str:
    return reglas['nombres'].get(lugar) or ficha['nombre'].split(' · ')[0]


def _descripcion(nombre: str, ficha: dict, propia: str | None = None) -> str:
    """Texto alternativo de la escena: «Nombre: qué se ve», sin punto final.

    Lo que se ve es lo que dice la ficha, salvo que el lugar tenga su propio texto (``descripciones`` en
    datos/lugares.json).
    """
    que_se_ve = propia or re.search(r'Qué se ve: (.*?)(?: \| |$)', ficha['desc']).group(1).strip()
    texto = '%s: %s%s' % (nombre, que_se_ve[0].lower(), que_se_ve[1:])
    return re.sub(r'\s+', ' ', texto).rstrip('.')


def _anfitrion(sitio: Sitio, ficha: dict, frase_propia: str | None = None):
    """``[nombre, especie, frase]`` de quien recibe en el lugar, o 0 si la ficha no trae tendero.

    La frase es la de la ficha, salvo que el lugar tenga una propia (``frases`` en datos/lugares.json).
    """
    tendero = re.search(r'Tendero: (.+?) · especie sugerida: (\w+).*?frase: «(.*?)»', ficha['desc'])
    if not tendero:
        return 0
    nombre, especie, frase = tendero.group(1), clave(tendero.group(2)), tendero.group(3)
    if not sitio.existe('img/especies/%s.svg' % especie):
        raise FileNotFoundError('no hay retrato de la especie «%s» (%s)' % (especie, ficha['nombre']))
    return [nombre, especie, frase_propia or frase]


def tabla_de_lugares(sitio: Sitio, interiores: dict, pagina_de: dict, reglas: dict) -> dict:
    """``{lugar: [página, nombre, descripción, anfitrión o 0, tamaño de la escena o 0]}``, en orden alfabético."""
    tabla = {}
    for lugar, ficha in sorted(interiores.items()):
        for ancho in ANCHOS_WEBP:
            if not sitio.existe('img/interiores/int-%s-%d.webp' % (lugar, ancho)):
                raise FileNotFoundError('falta la escena de %s a %d px: corre antes el paso «interiores»' % (lugar, ancho))
        nombre = _nombre(lugar, ficha, reglas)
        tamano = 'chica' if pagina_de[lugar] in reglas['paginas_con_mapa'] else 0
        anfitrion = _anfitrion(sitio, ficha, reglas['frases'].get(lugar))
        tabla[lugar] = [pagina_de[lugar], nombre, _descripcion(nombre, ficha, reglas['descripciones'].get(lugar)), anfitrion, tamano]
    return tabla


def _rellena(fuente: str, tablas: dict) -> str:
    """Pone cada tabla en su hueco ``/*NOMBRE*/`` de un archivo fuente."""
    for hueco, tabla in tablas.items():
        fuente = parches.reemplaza(fuente, '/*%s*/' % hueco, parches.json_compacto(tabla))
    return fuente


def escribe_lugares_js(sitio: Sitio, tierras: dict, lugares: dict, reglas: dict) -> None:
    con_lugares = {lugar.split('-')[0] for lugar in lugares}
    tablas = {
        'TIERRAS': {tierra: [dato['nombre'], dato['pagina'], dato['color']]
                    for tierra, dato in tierras.items() if tierra in con_lugares},
        'LUGARES': lugares,
        'ALIAS': reglas['alias'],
        'CON_SU_NOMBRE': {pagina: 1 for pagina in reglas['con_su_nombre']},
        'SIN_NOMBRE_PROPIO': {pagina: 1 for pagina in reglas['sin_nombre_propio']},
        'POSTALES': {lugar: 1 for lugar in reglas['postales']},
    }
    sitio.escribe('lugares.js', _rellena(datos.recurso('lugares.fuente.js'), tablas))


# ---------------------------------------------------------------- 3 y 4. pref.js y estilos

def pide_lugares_en_pref(sitio: Sitio, tierras: dict, reglas: dict) -> None:
    postales_por_pagina: dict[str, dict[str, str]] = {}
    for lugar, accion in reglas['postales'].items():
        pagina = tierras[lugar.split('-')[0]]['pagina']
        postales_por_pagina.setdefault(pagina, {})[accion] = lugar
    trozo = _rellena(datos.recurso('lugares.pide.js'), {'POSTALES': postales_por_pagina, 'LUGAR_DE_LA_PAGINA': reglas['lugar_de_la_pagina']})

    def cambio(pref: str) -> str:
        # v25.4 dejó este trozo con otras marcas: se quita para que quede uno solo.
        pref = parches.quita_entre(pref, '/* v25.4 · lugares de cada tierra', '}catch(e){}})();\n')
        return parches.pon_bloque(pref, 'lugares', trozo)
    sitio.cambia('pref.js', cambio)


def pon_los_estilos(sitio: Sitio) -> None:
    def cambio(hoja: str) -> str:
        hoja = parches.quita_entre(hoja, '/* v25.4 · lugares', '/* fin v25.4 · lugares */\n')
        return parches.pon_bloque(hoja, 'lugares', datos.recurso('lugares.css'))
    sitio.cambia(sitio.unico('portal.*.css'), cambio)


# ---------------------------------------------------------------- el paso

def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    reglas = datos.lee('lugares')
    interiores = datos.fichas_de('int-')
    tierras = {tierra: dato for tierra, dato in datos.lee('tierras').items()
               if any(lugar.startswith(tierra + '-') for lugar in interiores)}

    pagina_de = apunta_los_letreros(sitio, tierras, set(interiores), set(reglas['postales']))
    lugares = tabla_de_lugares(sitio, interiores, pagina_de, reglas)
    escribe_lugares_js(sitio, tierras, lugares, reglas)
    pide_lugares_en_pref(sitio, tierras, reglas)
    pon_los_estilos(sitio)
    print('lugares: %d en %d tierras · %d con anfitrión' % (
        len(lugares), len(tierras), sum(1 for fila in lugares.values() if fila[3])))
