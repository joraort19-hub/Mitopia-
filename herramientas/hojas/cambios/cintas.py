"""La cinta de papel picado de cada fiesta: banderitas de sus tres colores con su recorte, para vestir la orilla de un mapa.

Cada recorte es un agujero de verdad en el papel («evenodd»): por él se ve lo que haya detrás, de día y de noche.
"""
import re
from math import cos, pi, sin

ANCHO, ALTO, CADA = 50, 50, 56          # de una banderita, y de dónde a dónde se repite
CUERDA = 7                              # a qué altura cuelga


def _puntos(puntos: list[tuple[float, float]]) -> str:
    return 'M' + 'L'.join('%.1f %.1f' % punto for punto in puntos) + 'Z'


def _giro(radio: float, vuelta: float) -> tuple[float, float]:
    """Un punto a tanta distancia del centro; la vuelta va de 0 (arriba) a 1."""
    return radio * sin(2 * pi * vuelta), -radio * cos(2 * pi * vuelta)


def _estrella(picos: int, fuera: float, dentro: float) -> str:
    return _puntos([_giro(dentro if cual % 2 else fuera, cual / (2 * picos)) for cual in range(2 * picos)])


def _circulo(x: float, y: float, radio: float) -> str:
    return 'M%.1f %.1fa%.1f %.1f 0 1 0 %.1f 0a%.1f %.1f 0 1 0 %.1f 0Z' % (x - radio, y, radio, radio, 2 * radio, radio, radio, -2 * radio)


def _petalos(cuantos: int, lejos: float, radio: float) -> str:
    return ''.join(_circulo(*_giro(lejos, cual / cuantos), radio) for cual in range(cuantos))


def _engrane(dientes: int) -> str:
    puntos = []
    for cual in range(dientes):
        for avance, radio in ((-.26, 7.6), (-.16, 11), (.16, 11), (.26, 7.6)):
            puntos.append(_giro(radio, (cual + avance) / dientes))
    return _puntos(puntos) + _circulo(0, 0, 3.4)


# El recorte de cada fiesta, alrededor del centro de la banderita. Mide unos 22 de lado.
RECORTES = {
    'anio': _estrella(8, 11, 5.2) + _circulo(0, 0, 2.2),
    'amistad': 'M0 10C-13 1-12-9-5.5-9C-2-9 0-6.5 0-5C0-6.5 2-9 5.5-9C12-9 13 1 0 10Z',
    'primavera': _petalos(6, 7, 3.3) + _circulo(0, 0, 2.6),
    'ninez': 'M.6-12L8-3.5L.6-3.5ZM-.6-12L-.6-3.5L-8-3.5ZM.6-2.3L8-2.3L.6 6ZM-.6-2.3L-.6 6L-8-2.3ZM0 7.5L3.5 6L3.5 10.5L0 9L-3.5 10.5L-3.5 6Z',
    'huevos': 'M0-11C5-11 8.5-3 8.5 1L-8.5 1C-8.5-3-5-11 0-11ZM-8.4 3L-5.5 5.5L-2.8 3L0 5.5L2.8 3L5.5 5.5L8.4 3C8 8 4.5 11 0 11C-4.5 11-8 8-8.4 3Z',
    'verano': _circulo(0, 0, 4.6) + ''.join(
        _puntos([_giro(6.4, cual / 8 - .032), _giro(11.4, cual / 8), _giro(6.4, cual / 8 + .032)]) for cual in range(8)),
    'inventos': _engrane(8),
    'estrellas': 'M4-10L5.9-4.6L11.6-4.5L7.1-1L8.7 4.5L4 1.2L-.7 4.5L.9-1L-3.6-4.5L2.1-4.6ZM-3 0L-11 8L-1.8 2.2ZM0 5L-6 12L2 6Z',
    'patria': 'M0-11C1.5-11 2-10 2-9C6-8 7-4 7 0C7 3 8.5 5 10 6.5L-10 6.5C-8.5 5-7 3-7 0C-7-4-6-8-2-9C-2-10-1.5-11 0-11ZM-3 8L3 8C3 11-3 11-3 8Z',
    'otono': 'M0-12C2-9 3-8 6-8C5.5-5 6-3.5 10-2C7 0 6 2 6.5 5C4 4 2 4.5 .8 6L.8 12L-.8 12L-.8 6C-2 4.5-4 4-6.5 5C-6 2-7 0-10-2C-6-3.5-5.5-5-6-8C-3-8-2-9 0-12Z',
    'muertos': 'M0-11C7-11 10-6.5 10-2C10 1.5 8 3.5 5.5 4.5L5.5 10L-5.5 10L-5.5 4.5C-8 3.5-10 1.5-10-2C-10-6.5-7-11 0-11Z'
               + _circulo(-4, -2.2, 2.7) + _circulo(4, -2.2, 2.7) + 'M0 .8L1.6 3.6L-1.6 3.6ZM-2.9 6.2L-1.9 6.2L-1.9 10L-2.9 10ZM1.9 6.2L2.9 6.2L2.9 10L1.9 10Z',
    'navidad': _estrella(7, 11.5, 5) + _circulo(0, 0, 2.4),
}


def _pon(trazo: str, x: float, y: float, veces: float) -> str:
    """El mismo trazo, más grande y en su lugar. Las órdenes en mayúscula dicen dónde; las que van en minúscula, cuánto: solo crecen.
    En un arco («a») lo que no es distancia no se toca."""
    salida, orden, par = [], '', 0
    for pieza in re.findall(r'[A-Za-z]|-?\d*\.?\d+', trazo):
        if pieza.isalpha():
            orden, par = pieza, 0
            salida.append(pieza)
            continue
        valor = float(pieza)
        if orden != 'a' or par % 7 not in (2, 3, 4):
            valor *= veces
        if orden.isupper():
            valor += y if par % 2 else x
        par += 1
        salida.append('%g ' % round(valor, 2))
    return ''.join(salida)


def _papel() -> str:
    """La banderita: recta arriba, tres ondas abajo, y los agujeritos que llevan todas."""
    onda = ANCHO / 3
    orilla = 'M0 0H%d V%d' % (ANCHO, ALTO - 7) + ''.join('a%.2f 7 0 0 1 %.2f 0' % (onda / 2, -onda) for _ in range(3)) + 'Z'
    rombos = ''.join('M%g 2.8l2.4 2.4l-2.4 2.4l-2.4-2.4Z' % x for x in (7, 16, 25, 34, 43))
    gotas = ''.join(_circulo(onda * (cual + .5), ALTO - 6, 1.7) for cual in range(3))
    lados = ''.join('M%g %gl2 3.4l-2 3.4l-2-3.4Z' % (x, y) for x in (6, 44) for y in (15, 26))
    return orilla + rombos + gotas + lados


def dibuja(clave: str, colores: list[str]) -> str:
    """La cinta de una fiesta, lista para repetirse a lo ancho."""
    partes = []
    papel = _papel()
    for cual, color in enumerate(colores):
        x = cual * CADA + (CADA - ANCHO) / 2
        recorte = _pon(RECORTES[clave], ANCHO / 2, 25, 1.25)
        partes.append('<path fill="%s" fill-rule="evenodd" transform="translate(%g %d)" d="%s%s"/>' % (color, x, CUERDA, papel, recorte))
    largo = CADA * len(colores)
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d">%s'
            '<path d="M0 %d H%d" stroke="#6b4a2b" stroke-width="2.5"/></svg>\n') % (largo, ALTO + CUERDA + 2, largo, ALTO + CUERDA + 2, ''.join(partes), CUERDA, largo)
