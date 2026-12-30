"""Tres hilos, nueve tierras: de qué hilo es cada tierra y qué hay solo ahí.

Raíz (naturaleza) es el Centro, Coralina y el Oasis; Chispa (magia), Draco, Aurora y Cempasúchil; Engrane (tecnología), la Caldera, los
Héroes y Villa Dulce. Los datos están en un solo lugar, herramientas/portal/src/datos/tierras-y-hilos.json, porque también los usa el portal
para la tarjeta «Solo aquí» de cada mapa (mundo/solo-aqui.js). Cómo se llaman los hilos lo dice herramientas/trenza/datos/hilos.json.

 1. El encabezado de cada tierra dice su hilo.
 2. En el mapa del mundo, «Todas las tierras» se ordena por hilo y cada tarjeta dice lo que solo hay ahí. Las cuatro aldeas de los platillos
    gigantes van aparte, porque no son tierras.

«Solo aquí» quiere decir que la página de ninguna otra tierra lleva ahí. El paso «revisa» lo comprueba.
"""
import json
import re

from comun import parches
from comun.sitio import Sitio

from cambios import recurso

LAS_TIERRAS = 'herramientas/portal/src/datos/tierras-y-hilos.json'
LOS_HILOS = 'herramientas/trenza/datos/hilos.json'
MAPA_DEL_MUNDO = 'mapa.html'
_TARJETA = re.compile(r'<a class="tierra" href="([^"]+)".*?</a>', re.S)
_REJILLA = '<div class="mapa-mundo" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;margin:12px 0 18px">'
_TITULO = '<h2 class="sub-mapa" style="margin:18px 0 8px;font:700 1.25em Fredoka,system-ui,sans-serif;color:var(--titulo)">%s</h2>'
_SOLO_AQUI = re.compile(r'<small class="solo-aqui">.*?</small>', re.S)
# Desde el título de la lista hasta que se cierra la caja.
_LISTA = re.compile(re.escape(_TITULO.split('%s')[0]) + r'(?:Todas las tierras|Tres hilos, nueve tierras)</h2>.*?(?=</div>\n</main>)', re.S)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def pagina_de(tierra: str) -> str:
    return 'isla.html' if tierra == 'isla' else 'ciudad-%s.html' % tierra


def _signo(hilo: dict) -> str:
    return '<i class="ic ic-%s" aria-hidden="true"></i>' % hilo['icono']


def _con_su_hilo(html: str, clave: str, hilo: dict) -> str:
    """El encabezado de la tierra: su nombre y, antes de lo que dice de ella, su hilo."""
    distintivo = '<span class="del-hilo" data-hilo="%s">%s%s</span>' % (clave, _signo(hilo), hilo['nombre'])
    html = re.sub(r'<span class="del-hilo[ "][^>]*>.*?</span>', '', html, count=1)
    cambiado, veces = re.subn(r'(</h1><p>)', lambda hallazgo: hallazgo.group(1) + distintivo, html, count=1)
    if not veces:
        raise parches.ParcheNoAplica('no se encontró el encabezado de la tierra')
    return cambiado


def _tarjeta(html: str, solo_aqui: dict) -> str:
    """La tarjeta de una tierra con lo que solo hay ahí, después de su descripción."""
    limpia = _SOLO_AQUI.sub('', html).replace('loading="eager"', 'loading="lazy"')      # todas quedan debajo del mapa: ninguna corre prisa
    cambiada, veces = re.subn(r'</small></span></a>\Z', '</small><small class="solo-aqui"><b>Solo aquí:</b> %s</small></span></a>' % solo_aqui['que'], limpia)
    if veces != 1:
        raise parches.ParcheNoAplica('una tarjeta del mapa del mundo cambió de forma')
    return cambiada


def _por_hilos(html: str, hilos: dict, tierras: dict) -> str:
    """La lista de tierras, en un apartado por hilo."""
    tarjetas = {hallazgo.group(1): hallazgo.group(0) for hallazgo in _TARJETA.finditer(html)}
    partes = [_TITULO % 'Tres hilos, nueve tierras',
              '<p class="hilos-dice">El tronco del Gran Árbol es una trenza de tres hilos y cada tierra cuida uno.</p>']
    for clave, hilo in hilos.items():
        suyas = [_tarjeta(tarjetas.pop(pagina_de(tierra)), dato['soloAqui']) for tierra, dato in tierras.items() if dato['hilo'] == clave]
        partes.append('<section class="un-hilo" id="%s"><h3>%s%s <small>%s. %s.</small></h3>%s%s</div></section>'
                      % (clave, _signo(hilo), hilo['nombre'], hilo['tema'], hilo['lema'], _REJILLA, ''.join(suyas)))
    partes += [_TITULO % 'Los platillos gigantes', _REJILLA, *tarjetas.values(), '</div>']
    cambiado, veces = _LISTA.subn(lambda _: ''.join(partes), html)
    if veces != 1:
        raise parches.ParcheNoAplica('no se encontró la lista de tierras del mapa del mundo')
    return cambiado


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    hilos, tierras = json.loads(sitio.lee(LOS_HILOS))['hilos'], json.loads(sitio.lee(LAS_TIERRAS))
    cambiados = sum(sitio.cambia(pagina_de(tierra), lambda html: _con_su_hilo(html, dato['hilo'], hilos[dato['hilo']]))
                    for tierra, dato in tierras.items())
    cambiados += sitio.cambia(MAPA_DEL_MUNDO, lambda html: _por_hilos(html, hilos, tierras))
    cambiados += sitio.cambia(sitio.unico('portal.*.css'), lambda estilos: parches.pon_bloque(estilos, 'los tres hilos', recurso('hilos.css')))
    print('hilos: %d archivos cambiados%s' % (cambiados, '' if cambiados else ' (todo estaba al día)'))
