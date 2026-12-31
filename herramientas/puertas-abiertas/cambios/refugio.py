"""El Refugio por amistades: los nueve Mitpets para empezar arriba, el formulario junto a ellos y, debajo del dibujo del lugar, los
que se ganan explorando su tierra. Los repartos salen de herramientas/portal/src/datos/amistades.json, el mismo que lee el portal.

También hace las caritas de 192 px (img/especies/chicos) que usan los avisos, las tarjetas de los mapas y la portada.
"""
import json
import re
from pathlib import Path

from PIL import Image

from comun.parches import ParcheNoAplica, pon_bloque
from comun.sitio import Sitio

from cambios import PORTAL, recurso

PAGINA = 'adoptar.html'
LADO_CHICO = 192
_TARJETA = re.compile(r'<a class="tarjeta cuna" .*?data-esp="(?P<especie>\w+)">.*?</a>', re.S)
_LO_QUE_ES = re.compile(r'(?<=</b>)(?:<small(?: class="vive")?>.*?</small>)+')
_LISTAS = re.compile(r'(?:<section class="refugio" id="te-esperan">|<div id="adoptar-dyn">).*?(?=\n</main>)', re.S)
_DIBUJO = re.compile(r'\n*<figure class="escena22">.*?</figure>', re.S)
_LUGAR = re.compile(r'<div class="interior tendero.*?</p></div>', re.S)
_NOTAS = re.compile(r'<p class="centro nota">Los Mitpets llegan.*?</p><p class="centro nota tal-leyenda">.*?</p>', re.S)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _amistades() -> dict:
    return json.loads((PORTAL / 'src/datos/amistades.json').read_text(encoding='utf-8'))


def _uno(patron: re.Pattern, texto: str, que: str) -> str:
    hallado = patron.search(texto)
    if not hallado:
        raise ParcheNoAplica('%s: no está %s' % (PAGINA, que))
    return hallado.group(0)


def _acomodada(pagina: str, amistades: dict, tierras: dict) -> str:
    """La página con sus dos listas, tenga las tarjetas juntas (como venían) o ya repartidas."""
    tarjetas = {hallada['especie']: hallada.group(0) for hallada in _TARJETA.finditer(pagina)}
    if set(tarjetas) != {especie for lista in amistades.values() for especie in lista}:
        raise ParcheNoAplica('%s: las especies no son las de amistades.json' % PAGINA)
    esperan, por_conocer = [], []
    for tierra, (primera, *demas) in amistades.items():
        esperan.append(_con_su_tierra(tarjetas[primera], tierras[tierra]))
        por_conocer += [_lleva_a(_con_su_tierra(tarjetas[especie], tierras[tierra]), tierra) for especie in demas]
    dibujo, lugar = _uno(_DIBUJO, pagina, 'la ilustración').strip(), _uno(_LUGAR, pagina, 'quien atiende')
    notas = _uno(_NOTAS, pagina, 'las notas')
    listas = (recurso('refugio.html').replace('{{esperan}}', ''.join(esperan))
              .replace('{{lugar}}', dibujo + lugar).replace('{{notas}}', notas).replace('{{por conocer}}', ''.join(por_conocer))).strip()
    if '<section class="refugio" id="te-esperan">' not in pagina:
        for parte in (dibujo, lugar, notas):
            pagina = pagina.replace(parte, '', 1)
    return _LISTAS.sub(lambda _: listas, pagina, count=1)


def _con_su_tierra(tarjeta: str, tierra: str) -> str:
    """Donde decía de qué clase es (eso está en su ficha), dice dónde vive: ahí se le conoce."""
    con_articulo = re.sub('^(?=(Centro|Oasis) )', 'el ', re.sub('^(?=(Caldera|Ciudad de los) )', 'la ', tierra))
    return _LO_QUE_ES.sub('<small class="vive">Vive en %s</small>' % con_articulo, tarjeta, count=1)


def _lleva_a(tarjeta: str, tierra: str) -> str:
    destino = 'isla.html' if tierra == 'isla' else 'ciudad-%s.html' % tierra
    return re.sub(r' href="[^"]*"', ' href="%s"' % destino, tarjeta, count=1)


def _caritas(sitio: Sitio, especies) -> int:
    dibujos = Path(sitio.raiz) / 'img/especies'
    carpeta = dibujos / 'chicos'
    carpeta.mkdir(exist_ok=True)
    hechas = 0
    for especie in especies:
        destino = carpeta / (especie + '.webp')
        if destino.exists():
            continue
        with Image.open(dibujos / (especie + '.webp')) as dibujo:
            dibujo = dibujo.convert('RGBA')
            dibujo.thumbnail((LADO_CHICO, LADO_CHICO), Image.LANCZOS)
            lienzo = Image.new('RGBA', (LADO_CHICO, LADO_CHICO))
            lienzo.paste(dibujo, ((LADO_CHICO - dibujo.width) // 2, LADO_CHICO - dibujo.height))
            lienzo.save(destino, 'WEBP', quality=84, method=6)
        hechas += 1
    return hechas


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    amistades = _amistades()
    tierras = json.loads(re.search(r'"tierras":(\{[^}]*\})', sitio.lee(sitio.unico('datos.*.js'))).group(1))
    sitio.cambia(PAGINA, lambda pagina: _acomodada(pagina, amistades, tierras))
    hoja = sitio.unico('portal.*.css')
    sitio.cambia(hoja, lambda estilos: pon_bloque(estilos, 'amistades', recurso('refugio.css')))
    hechas = _caritas(sitio, [especie for lista in amistades.values() for especie in lista])
    print('refugio: %s, %s y %d caritas nuevas' % (PAGINA, hoja, hechas))
