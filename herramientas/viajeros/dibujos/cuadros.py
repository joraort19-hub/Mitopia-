"""Los marcos del retrato de familia, dibujados con código: un SVG apaisado de 1600 × 1100 por marco, con la ventana vacía.

La foto se ve en la ventana (100, 100, 1400 × 800) y la dedicatoria se escribe en la placa de abajo; las dos medidas las usa
portal/src/viajeros/retrato-de-familia.js.
Uso:  python3 -I cuadros.py <carpeta de salida>
"""
import os
import sys

try:
    from dibujos.marcos import TINTA, bola, corazon, degradado, estrella, flor, forma, hoja, raya
except ImportError:
    from marcos import TINTA, bola, corazon, degradado, estrella, flor, forma, hoja, raya

ANCHO, ALTO = 1600, 1100
VENTANA = (100, 100, 1400, 800)
PLACA = (400, 912, 800, 148)


def pon(x: float, y: float, dibujo: str, giro: float = 0, escala: float = 1, espejo: bool = False) -> str:
    return '<g transform="translate(%g %g) rotate(%g) scale(%g %g)">%s</g>' % (x, y, giro, -escala if espejo else escala, escala, dibujo)


def caja(x: float, y: float, ancho: float, alto: float, color: str, orilla: float = 5, redondo: float = 0, mas: str = '') -> str:
    return '<rect x="%g" y="%g" width="%g" height="%g" rx="%g" fill="%s" stroke="%s" stroke-width="%g"%s/>' % (x, y, ancho, alto, redondo, color, TINTA, orilla, mas)


def bastidor(fuera: str, holgura: float = 14, redondo: float = 34) -> str:
    """El cuerpo del marco, con el hueco de la ventana calado."""
    x, y, ancho, alto = VENTANA
    izq, arriba, der, abajo = holgura, holgura, ANCHO - holgura, y * 2 + alto - holgura
    camino = 'M%g %gH%gQ%g %g %g %gV%gQ%g %g %g %gH%gQ%g %g %g %gV%gQ%g %g %g %gZ' % (
        izq + redondo, arriba, der - redondo, der, arriba, der, arriba + redondo, abajo - redondo, der, abajo, der - redondo, abajo,
        izq + redondo, izq, abajo, izq, abajo - redondo, arriba + redondo, izq, arriba, izq + redondo, arriba)
    hueco = 'M%g %gV%gH%gV%gZ' % (x, y, y + alto, x + ancho, y)
    return '<path d="%s%s" fill="%s" fill-rule="evenodd" stroke="%s" stroke-width="7" stroke-linejoin="round"/>' % (camino, hueco, fuera, TINTA)


def filete(dentro: float, color: str, grueso: float) -> str:
    x, y, ancho, alto = VENTANA
    return '<rect x="%g" y="%g" width="%g" height="%g" rx="%g" fill="none" stroke="%s" stroke-width="%g"/>' % (
        x - dentro, y - dentro, ancho + dentro * 2, alto + dentro * 2, dentro * .3, color, grueso)


def sombra_de_la_ventana() -> str:
    x, y, ancho, alto = VENTANA
    return ''.join('<path d="M%g %gH%gM%g %gV%g" stroke="#1b0f07" stroke-opacity="%g" stroke-width="%g" fill="none"/>' % (x, y + n, x + ancho, x + n, y, y + alto, .16 - n * .011, 3) for n in range(3, 15, 3))


def en_las_esquinas(dibujo: str, desde: float = 57) -> str:
    """Repite una esquina hecha para la de arriba a la izquierda."""
    abajo = VENTANA[1] * 2 + VENTANA[3] - desde
    derecha = ANCHO - desde
    return ''.join('<g transform="translate(%g %g) scale(%d %d)">%s</g>' % (x, y, a, b, dibujo) for x, y, a, b in ((desde, desde, 1, 1), (derecha, desde, -1, 1), (desde, abajo, 1, -1), (derecha, abajo, -1, -1)))


def placa(claro: str, medio: str, orilla: str, nombre: str = 'placa') -> tuple[str, str]:
    x, y, ancho, alto = PLACA
    definicion = '<linearGradient id="%s" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (nombre, claro, medio)
    clavos = ''.join(pon(cx, y + alto / 2, bola(8, orilla, ancho=3)) for cx in (x + 28, x + ancho - 28))
    return definicion, caja(x, y, ancho, alto, 'url(#%s)' % nombre, 6, 30) + '<rect x="%g" y="%g" width="%g" height="%g" rx="22" fill="none" stroke="%s" stroke-width="4"/>' % (x + 10, y + 10, ancho - 20, alto - 20, orilla) + clavos


def madera():
    definicion, letrero = placa('#fff2cc', '#f2cf7c', '#b57a1c')
    vetas = ''.join(raya('M%g %gC%g %g %g %g %g %g' % (40, y, 480, y + s, 1060, y - s, 1560, y + s * .4), '#7a431c', 2.4) for y, s in ((30, 7), (52, -6), (78, 5), (925, 6), (949, -7), (972, 5)))
    vetas += ''.join(raya('M%g %gC%g %g %g %g %g %g' % (x, 40, x + s, 340, x - s, 640, x + s * .4, 960), '#7a431c', 2.4) for x, s in ((32, 6), (56, -6), (80, 5), (1522, 5), (1545, -6), (1569, 6)))
    canto = forma('M-46 -46H78Q90 -46 86 -34Q70 8 30 10Q12 12 10 30Q8 70 -34 86Q-46 90 -46 78Z', 'url(#oro)', 5) + raya('M-32 -30H62M-30 -30V62', '#fff3c4', 4) + ''.join(pon(x, y, bola(7, '#ffe9a8', ancho=3)) for x, y in ((58, -20), (-20, 58), (-18, -18)))
    ramo = raya('M0 0C40 -20 90 -18 128 6C150 20 176 14 190 -4', '#5e3313', 7) + ''.join(pon(x, y, hoja(30, 10, '#d08a4c', '#5e331390'), giro) for x, y, giro in ((22, -8, -20), (44, -14, 150), (66, -14, 20), (92, -8, 160), (116, 2, 40), (140, 11, 170), (164, 10, 40), (190, -4, 60)))
    rosa = flor(26, 6, '#e09a58', '#ffd06a')
    ramos = ''.join(pon(800 + lado * 46, y, ramo, espejo=lado < 0) + pon(800 + lado * 250, y + 2, rosa, escala=.8) for lado in (1, -1) for y in (56,)) + pon(800, 56, rosa)
    ramos += ''.join(pon(x, 500 + lado * 44, '<g transform="rotate(%d)">%s</g>' % (90 * lado, ramo)) for x in (57, 1543) for lado in (1, -1)) + pon(57, 500, rosa) + pon(1543, 500, rosa)
    return degradado('tabla', '#c9834a', '#a8622f', '#bf7a42', '#99562a', giro=35) + degradado('oro', '#fff0b0', '#ffc93c', '#c98512') + definicion, \
        bastidor('url(#tabla)') + vetas + ramos + filete(9, '#7a431c', 9) + filete(3, '#f3c67f', 5) + sombra_de_la_ventana() + en_las_esquinas(canto) + letrero


def noche():
    definicion, letrero = placa('#fff6cf', '#ffd768', '#c08a1a')
    canto = forma('M-46 -46H70L52 -24H-4Q-24 -24 -24 -4V52L-46 70Z', 'url(#oro)', 5) + pon(6, 6, estrella(30, '#ffe27a', 5, .5, 4))
    rizo = raya('M0 0C30 -34 74 -26 74 4C74 24 48 26 46 8M74 4C96 -26 132 -20 138 4', '#ffd768', 5) + pon(152, 6, estrella(10, '#fff3b8', 4, .36, 2))
    luna = '<g transform="scale(5.2)">%s</g>' % forma('M4 -13A13 13 0 1 0 13 6A11 11 0 0 1 4 -13Z', '#ffe07a', 1) + raya('M-26 6Q-16 14 -8 4', TINTA, 5) + '<ellipse cx="-34" cy="24" rx="9" ry="6" fill="#ff9e7a" opacity=".6"/>' + raya('M-28 36Q-18 44 -8 36', TINTA, 4)
    nube = forma('M-60 16C-82 16 -80 -12 -56 -10C-52 -34 -18 -36 -10 -18C4 -38 42 -30 38 -8C64 -10 68 16 44 16Z', '#f4ecd2', 5)
    cielo = ''.join(pon(x, y, estrella(r, '#ffe58a' if n % 2 else '#fff', 4 if n % 3 else 5, .4 if n % 3 else .5, 2.4)) for n, (x, y, r) in enumerate(
        [(250, 40, 9), (330, 70, 7), (430, 44, 12), (1170, 44, 12), (1270, 70, 7), (1350, 40, 9), (42, 240, 9), (70, 330, 12), (40, 420, 7), (66, 610, 9), (44, 720, 12), (1558, 240, 9), (1530, 330, 12), (1560, 420, 7), (1534, 610, 9), (1556, 720, 12), (210, 950, 11), (300, 966, 8), (1300, 966, 8), (1390, 950, 11)]))
    rizos = ''.join(pon(800 + lado * 130, 58, rizo, espejo=lado < 0) for lado in (1, -1)) + ''.join(pon(x, 500 + lado * 10, '<g transform="rotate(%d)">%s</g>' % (90 * lado, rizo)) for x in (57, 1543) for lado in (1, -1))
    corona = pon(716, 84, nube, escala=.9) + pon(806, 76, luna, escala=.95) + pon(884, 88, nube, escala=.75)
    return degradado('azul', '#33428f', '#1f2a66', '#2c3a86', '#19225a', giro=40) + degradado('oro', '#fff0b0', '#ffc93c', '#c98512') + definicion, \
        bastidor('url(#azul)') + '<rect x="26" y="26" width="1548" height="948" rx="24" fill="none" stroke="#ffd768" stroke-width="5"/>' + cielo + rizos + filete(8, '#c98512', 10) + filete(6, '#ffe07a', 5) + sombra_de_la_ventana() + en_las_esquinas(canto) + corona + letrero


def liston():
    definicion, letrero = placa('#ffffff', '#ffdbe9', '#e87fab')
    perlas = ''.join('<circle cx="%g" cy="%g" r="8.5" fill="#fff" stroke="%s" stroke-width="2.4"/><circle cx="%g" cy="%g" r="2.6" fill="#ffd3e4"/>' % (x, y, '#8a4a63', x - 2.6, y - 2.6)
                     for x, y in [(x, y) for x in range(86, 1520, 28) for y in (78, 922)] + [(x, y) for y in range(106, 900, 28) for x in (78, 1522)])
    canto = forma('M-44 -44H64C70 -14 44 6 22 0C24 10 10 24 0 22C6 44 -14 70 -44 64Z', '#ffeef5', 5) + raya('M-26 40C-30 0 0 -30 40 -26M-14 14C-10 -4 -4 -10 14 -14', '#f29dbd', 5) + pon(-16, -16, flor(24, 5, '#ff9ec7', '#ffe27a'))
    cinta = forma('M0 -6C-40 -76 -150 -84 -158 -30C-162 30 -60 44 0 10Z', '#ff8fbc', 6) + raya('M-18 -6C-50 -40 -110 -56 -134 -34M-20 6C-60 16 -100 14 -124 0', '#d95c90', 5)
    cola = forma('M-10 6C-40 40 -96 46 -150 98L-116 100L-112 134C-70 82 -20 60 14 14Z', '#ff9ec7', 6)
    mono = cola + pon(0, 0, cola, espejo=True) + cinta + pon(0, 0, cinta, espejo=True) + forma('M-24 -28Q0 -40 24 -28Q32 0 24 26Q0 38 -24 26Q-32 0 -24 -28Z', '#ffb7d3', 6)
    corazones = ''.join(pon(x, y, corazon(17, '#ff7fae'), giro) for x, y, giro in ((44, 330, -10), (44, 500, 0), (44, 670, 10), (1556, 330, 10), (1556, 500, 0), (1556, 670, -10), (360, 44, -8), (560, 44, 6), (1040, 44, -6), (1240, 44, 8)))
    ondas = '<rect x="28" y="28" width="1544" height="944" rx="26" fill="none" stroke="#f6bcd3" stroke-width="7" stroke-dasharray="4 16" stroke-linecap="round"/>'
    return degradado('nacar', '#fffafc', '#ffe3ee', '#fff6fa', '#ffd9e8', giro=40) + definicion, \
        bastidor('url(#nacar)', redondo=44) + ondas + corazones + perlas + filete(5, '#f29dbd', 7) + sombra_de_la_ventana() + en_las_esquinas(canto) + pon(800, 72, mono, escala=.74) + letrero


CUADROS = [madera, noche, liston]


def dibuja(cuadro) -> str:
    definiciones, cuerpo = cuadro()
    return '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d"><defs>%s</defs>%s</svg>\n' % (ANCHO, ALTO, ANCHO, ALTO, definiciones, cuerpo)


def main() -> None:
    salida = sys.argv[1]
    os.makedirs(salida, exist_ok=True)
    for cuadro in CUADROS:
        with open(os.path.join(salida, cuadro.__name__ + '.svg'), 'w', encoding='utf-8') as archivo:
            archivo.write(dibuja(cuadro))
    print('%d cuadros' % len(CUADROS))


if __name__ == '__main__':
    main()
