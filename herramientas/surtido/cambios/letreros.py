"""Los letreros de los nueve mapas y los enlaces a las tiendas.

 1. En cada mapa, el letrero de una tienda abre su dirección de hoy y dice lo que vende, y el botón grande abre el puesto de su
    tierra.
 2. En las noticias, cada enlace a una tienda lleva a su dirección de hoy.

Lo que hay y lo que dice cada tienda sale de ``datos/tiendas.json``. Las páginas de las tiendas son hojas de ``tiendas.html`` o
la página del lugar que además vende: su hueco, ``#surtido-dyn``, lo llena el portal.

Después de este paso se corren, en este orden, los que leen los mapas: ``paquetes/integra.py lugares`` (las escenas de cada
lugar) y ``primera-pantalla/aplica.py moverse`` (las tiras «Ir a»). Se puede volver a correr: no duplica nada.
"""
import html
import re

from comun import hojas, parches
from comun.sitio import Sitio

from cambios import reparto_de_hoy
from reglas.tabla import tabla_del_sitio

MAPAS = ('isla.html', 'ciudad-*.html')

_LETRERO = re.compile(r'<area\b[^>]*>')
_DIRECCION = re.compile(r'href="([^"]*)"')
_NOMBRE = re.compile(r'alt="([^"·]*?)(?: · [^"]*)?"')      # el texto de un letrero es «Nombre · qué hay ahí»
_BOTON_DEL_PUESTO = re.compile(r'(<p class="puesto243"><a class="btn verde-b" href=")[^"]*(">(?:<img[^>]*>)?<span><i class="ic ic-tienda" aria-hidden="true"></i> )[^<]*(</span><small>)[^<]*(</small></a></p>)')
_ENLACE_A_UN_PUESTO = re.compile(r'puesto\.html\?t=([a-z]+)')
_ENLACE_A_UN_LUGAR = re.compile(r'[a-z0-9-]+\.html\?(?:hoja=[a-z0-9-]+&)?en=([a-z]+-[a-z0-9-]+)')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


class Direcciones:
    """A dónde lleva cada tienda y qué dice su letrero. Es lo mismo que ``direccion`` en portal/src/economia/surtido.js."""

    def __init__(self, tiendas: dict):
        self.tiendas = tiendas
        self.puestos = {tienda['tierra']: clave for clave, tienda in tiendas.items() if tienda.get('puesto')}

    def de(self, clave: str) -> str:
        pagina = self.tiendas[clave]['pagina']
        return pagina if hojas.clave_de(pagina) == clave else hojas.con_el_lugar(pagina, clave)

    def del_puesto(self, tierra: str) -> str:
        return self.de(self.puestos[tierra])

    def al_dia(self, texto: str) -> str:
        """El texto con cada enlace a una tienda llevando a su dirección de hoy."""
        texto = _ENLACE_A_UN_PUESTO.sub(lambda hallado: self.del_puesto(hallado.group(1)), texto)
        return _ENLACE_A_UN_LUGAR.sub(lambda hallado: self.de(hallado.group(1)) if hallado.group(1) in self.tiendas else hallado.group(0), texto)

    def clave_de(self, direccion: str) -> str:
        return next((clave for clave in self.tiendas if self.de(clave) == direccion), '')

    def del_letrero(self, nombre: str, tierra: str) -> str:
        """La tienda de esa tierra que se llama como el letrero, abra lo que abra hoy."""
        return next((clave for clave, tienda in self.tiendas.items() if tienda['tierra'] == tierra and tienda['nombre'] == nombre), '')


def con_letreros(mapa: str, direcciones: Direcciones, tierra: str) -> str:
    """El mapa de una tierra: cada letrero de tienda abre su tienda y dice qué vende, y el botón grande abre su puesto."""
    def letrero(hallado: re.Match) -> str:
        etiqueta = hallado.group(0)
        direccion, nombre = _DIRECCION.search(etiqueta), _NOMBRE.search(etiqueta)
        clave = nombre and direcciones.del_letrero(html.unescape(nombre.group(1)), tierra) or direccion and direcciones.clave_de(direccion.group(1))
        if not clave:
            return etiqueta
        etiqueta = _DIRECCION.sub('href="%s"' % direcciones.de(clave), etiqueta)
        return re.sub(r'alt="([^"·]*?)(?: · [^"]*)?"', lambda rotulo: 'alt="%s · %s"' % (rotulo.group(1), html.escape(direcciones.tiendas[clave]['lema'])), etiqueta)

    puesto = direcciones.tiendas[direcciones.puestos[tierra]]
    mapa, botones = _BOTON_DEL_PUESTO.subn(
        lambda boton: '%s%s%s%s%s%s%s' % (boton.group(1), direcciones.del_puesto(tierra), boton.group(2), html.escape(puesto['nombre']), boton.group(3), html.escape(puesto['lema']), boton.group(4)), mapa)
    if botones != 1:
        raise parches.ParcheNoAplica('el mapa de %s tiene %d botones de su puesto y se esperaba 1' % (tierra, botones))
    return _LETRERO.sub(letrero, mapa)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    direcciones = Direcciones(tabla_del_sitio(reparto_de_hoy(sitio))['tiendas'])
    cambiados = 0
    for patron in MAPAS:
        for archivo in sitio.archivos(patron):
            tierra = archivo.removesuffix('.html').removeprefix('ciudad-')
            cambiados += sitio.cambia(archivo, lambda mapa: con_letreros(direcciones.al_dia(mapa), direcciones, tierra))
    for con_noticias in ('noticias.html', *sitio.archivos('heraldo-*.html')):
        cambiados += sitio.cambia(con_noticias, direcciones.al_dia)
    print('letreros: %d páginas cambiadas' % cambiados)
