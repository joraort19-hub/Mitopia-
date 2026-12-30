"""Los detalles del mundo van por familias: muchos dibujos que salen del mismo archivo, al mismo ancho y a la misma carpeta del sitio.

``datos/detalles.json`` los tiene agrupados; aquí cada uno queda con su propia receta, como los de ``datos/dibujos.json``: qué lo pinta,
de qué dibujos de JROV parte, cómo se llama su original y a dónde va.
"""
import json
import os

AQUI = os.path.dirname(os.path.abspath(__file__))
CARPETA = 'detalles'            # donde quedan los originales, dentro de «<arte>/»


def _de_una_familia(familia: dict) -> dict[str, dict]:
    archivo, ancho, va_a = (familia[clave] for clave in ('archivo', 'ancho', 'va_a'))
    medidas = {clave: valor for clave, valor in familia.items() if clave not in ('archivo', 'ancho', 'va_a', 'dibujos')}
    recetas = {}
    for nombre, como in familia['dibujos'].items():
        como = {'funcion': como} if isinstance(como, str) else como
        recetas[nombre] = {
            **medidas,
            'receta': (archivo, como['funcion'], ancho),
            'de': tuple(como.get('de', ())),
            'original': '%s/%s.png' % (CARPETA, nombre),
            'va_a': va_a.format(nombre.partition('-')[2] or nombre),
        }
    return recetas


def detalles() -> dict[str, dict]:
    with open(os.path.join(AQUI, 'datos', 'detalles.json'), encoding='utf-8') as archivo:
        return {nombre: receta for familia in json.load(archivo)['familias'] for nombre, receta in _de_una_familia(familia).items()}
