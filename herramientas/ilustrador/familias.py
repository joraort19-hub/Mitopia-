"""Los detalles del mundo van por familias: muchos dibujos que salen del mismo archivo, al mismo ancho y a la misma carpeta del sitio.

``datos/detalles.json`` los tiene agrupados; aquí cada uno queda con su propia receta, como los de ``datos/dibujos.json``: qué lo pinta,
de qué dibujos de JROV parte, cómo se llama su original y a dónde va. Los que son de JROV no llevan «receta»: nadie los pinta.
"""
import json
import os

AQUI = os.path.dirname(os.path.abspath(__file__))
CARPETA = 'detalles'            # donde quedan los originales, dentro de «<arte>/»


def _de_una_familia(familia: dict) -> dict[str, dict]:
    dibujos, va_a = familia['dibujos'], familia['va_a']
    medidas = {clave: valor for clave, valor in familia.items() if clave not in ('archivo', 'ancho', 'va_a', 'dibujos')}
    recetas = {}
    for nombre in dibujos:
        recetas[nombre] = medidas | {
            'original': '%s/%s.png' % (CARPETA, nombre),
            'va_a': va_a.format(nombre.partition('-')[2] or nombre),
        }
        if isinstance(dibujos, dict):
            como = dibujos[nombre]
            como = {'funcion': como} if isinstance(como, str) else como
            recetas[nombre] |= {'receta': (familia['archivo'], como['funcion'], familia['ancho']), 'de': tuple(como.get('de', ()))}
    return recetas


def detalles() -> dict[str, dict]:
    with open(os.path.join(AQUI, 'datos', 'detalles.json'), encoding='utf-8') as archivo:
        return {nombre: receta for familia in json.load(archivo)['familias'] for nombre, receta in _de_una_familia(familia).items()}
