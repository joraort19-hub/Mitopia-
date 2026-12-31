"""Los temas del portal que JROV dibuja pieza por pieza: qué lleva cada uno, de qué dibujo suyo sale y cuánto mide puesto.

Cada tema es un archivo de ``datos/temas/``. ``hojas`` dice qué archivos de JROV usa. Lo demás son sus piezas, por la manera en que
el navegador las pone; ``caja`` (x, y, ancho y alto) es su lugar en la hoja, y todas las medidas de la hoja van en sus pixeles:

- ``bandas``: botones, letreros y listones, que se estiran a lo ancho. ``puntas``: cuánto mide cada punta, que nunca se deforma.
  ``liso``: entre las puntas no hay nada que se repita. ``redondo``: el radio de cada punta de lo que llena un medidor.
- ``marcos``: se estiran a los dos lados. ``cortes``: sus esquinas (arriba, derecha, abajo, izquierda). ``lado``: cuánto mediría en
  la página el dibujo entero, y de ahí sale su grueso. ``fuera``: cuánto se asoma de su caja. ``borde``: hasta dónde lo tapa el marco.
- ``sueltos``: van enteros.
- ``fondos``: a todo lo ancho, en varios tamaños (``altos``).

``alto`` es lo que mide la pieza en la página: en pixeles, o en «em» si crece con su letra (y ``em`` dice cuánto mide esa letra).
"""
import glob
import json
import os
import re

AQUI = os.path.dirname(os.path.abspath(__file__))
NITIDEZ = 2              # pixeles de la imagen por cada uno de la página
LETRA = 17               # lo que mide un «em» en los botones


def temas() -> dict[str, dict]:
    """Los temas por su clave."""
    leidos = {}
    for ruta in sorted(glob.glob(os.path.join(AQUI, 'datos', 'temas', '*.json'))):
        with open(ruta, encoding='utf-8') as archivo:
            leidos[os.path.splitext(os.path.basename(ruta))[0]] = json.load(archivo)
    return leidos


def direccion(tema: str, pieza: str) -> str:
    return 'img/temas/%s/%s.webp' % (tema, pieza)


def _con_unidad(alto) -> tuple[float, str]:
    numero, unidad = re.fullmatch(r'([\d.]+)(\w*)', str(alto)).groups()
    return float(numero), unidad or 'px'


def escala(pieza: dict) -> float:
    """Cuántos pixeles de la imagen terminada salen de cada pixel de la hoja. Nunca se agranda."""
    if 'lado' in pieza:
        ancho = pieza['caja'][2] if 'caja' in pieza else 2048
        return min(1, NITIDEZ * pieza['lado'] / ancho)
    numero, unidad = _con_unidad(pieza['alto'])
    return min(1, NITIDEZ * numero * (pieza.get('em', LETRA) if unidad == 'em' else 1) / pieza['caja'][3])


def _corto(numero: float) -> str:
    return ('%.2f' % numero).rstrip('0').rstrip('.')


def borde_de_banda(tema: str, nombre: str, pieza: dict) -> str:
    """El valor de «border-image» de un botón: cada punta con su proporción, y nunca más de la mitad del botón."""
    numero, unidad = _con_unidad(pieza['alto'])
    izquierda, derecha = (round(punta * escala(pieza)) for punta in pieza['puntas'])
    por_alto = [_corto(numero * punta / pieza['caja'][3]) + unidad for punta in pieza['puntas']]
    return 'url(%s) 100%% %d 0 %d/100%% min(%s,50%%) 0 min(%s,50%%)/0 round' % (direccion(tema, nombre), derecha, izquierda, por_alto[1], por_alto[0])


def borde_de_marco(tema: str, nombre: str, pieza: dict) -> str:
    """Lo mismo para un marco. En celular todo se achica con «--e»."""
    ancho = pieza['caja'][2] if 'caja' in pieza else 2048
    cortes = ' '.join(str(round(corte * escala(pieza))) for corte in pieza['cortes'])
    grueso = ' '.join('calc(%spx*var(--e))' % _corto(corte * pieza['lado'] / ancho) for corte in pieza['cortes'])
    return 'url(%s) %s%s/%s/calc(%dpx*var(--e)) round' % (direccion(tema, nombre), cortes, ' fill' if pieza.get('relleno') else '', grueso, pieza['fuera'])
