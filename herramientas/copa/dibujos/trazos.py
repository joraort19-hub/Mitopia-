"""Los trazos que comparten los dibujos de la Copa: contornos, madera, hojas, raíces y cartas.

Todo va en SVG escrito a mano, con el contorno café y la luz de arriba a la izquierda de las ilustraciones de Mitopía.
Son provisionales donde haga falta una pieza de JROV: la lista está en herramientas/taller/datos/pendientes.json.
"""
import math
import random

TINTA = '#3b2416'
VERDE, VERDE_CLARO, VERDE_HONDO = '#1f5a41', '#3f8f63', '#123626'
ORO, ORO_CLARO, ORO_HONDO = '#f2b632', '#ffe58a', '#b87410'
MADERA, MADERA_CLARA, MADERA_HONDA = '#8a5a2b', '#e3b67c', '#5d3617'
CREMA, GRANATE, GRANATE_HONDO = '#fff6dc', '#b3322b', '#7c1f1b'


def degradado(clave, colores, x1=0, y1=0, x2=0, y2=1):
    """Un degradado recto. `colores`: [(dónde, color), …], de 0 a 1."""
    paradas = ''.join(f'<stop offset="{donde}" stop-color="{color}"/>' for donde, color in colores)
    return f'<linearGradient id="{clave}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">{paradas}</linearGradient>'


def halo(clave, colores, cx=.5, cy=.5, r=.5):
    paradas = ''.join(f'<stop offset="{donde}" stop-color="{color}"{f" stop-opacity=\"{opacidad}\"" if opacidad < 1 else ""}/>'
                      for donde, color, opacidad in colores)
    return f'<radialGradient id="{clave}" cx="{cx}" cy="{cy}" r="{r}">{paradas}</radialGradient>'


COMUNES = ''.join([
    degradado('oro', [(0, '#fff2b0'), (.35, ORO), (1, ORO_HONDO)], 0, 0, .6, 1),
    degradado('oro-hondo', [(0, ORO), (1, '#8a520a')]),
    degradado('verde', [(0, '#6fc07a'), (.5, '#3c8f57'), (1, VERDE)], 0, 0, .7, 1),
    degradado('raiz', [(0, '#b98048'), (.5, MADERA), (1, MADERA_HONDA)], 0, 0, .5, 1),
    halo('disco', [(0, '#f6d9a6', 1), (.7, '#dba869', 1), (1, '#b77a3e', 1)], .42, .36, .72),
])


def documento(ancho, alto, cuerpo, definiciones=''):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {ancho} {alto}" width="{ancho}" height="{alto}">'
            f'<defs>{COMUNES}{definiciones}</defs>{cuerpo}</svg>\n')


def n(numero):
    """Un número corto para el SVG."""
    return f'{numero:.1f}'.rstrip('0').rstrip('.')


def curva(puntos, cerrada=False):
    """Una línea suave que pasa por esos puntos (Catmull-Rom hecha béziers)."""
    total = len(puntos)
    punto = (lambda i: puntos[i % total]) if cerrada else (lambda i: puntos[min(max(i, 0), total - 1)])
    pasos = [f'M{n(puntos[0][0])} {n(puntos[0][1])}']
    for i in range(total if cerrada else total - 1):
        antes, desde, hasta, luego = punto(i - 1), punto(i), punto(i + 1), punto(i + 2)
        a = (desde[0] + (hasta[0] - antes[0]) / 6, desde[1] + (hasta[1] - antes[1]) / 6)
        b = (hasta[0] - (luego[0] - desde[0]) / 6, hasta[1] - (luego[1] - desde[1]) / 6)
        pasos.append(f'C{n(a[0])} {n(a[1])} {n(b[0])} {n(b[1])} {n(hasta[0])} {n(hasta[1])}')
    return ''.join(pasos) + ('Z' if cerrada else '')


def hoja(x, y, alto, giro=0, relleno='url(#verde)', nervio='#17492f', borde=TINTA, grueso=None):
    """Una hoja que nace en (x, y) y crece hacia arriba `alto`; `giro` la inclina, en grados."""
    grueso = grueso or max(1, alto * .05)
    m = alto / 100
    contorno = f'M0 0C{n(-46 * m)} {n(-22 * m)} {n(-40 * m)} {n(-70 * m)} 0 {n(-100 * m)}C{n(40 * m)} {n(-70 * m)} {n(46 * m)} {n(-22 * m)} 0 0Z'
    venas = ''.join(f'M0 {n(-alto_vena * m)}L{n(lado * largo * m)} {n((-alto_vena - 15) * m)}'
                    for alto_vena, largo in ((22, 21), (42, 24), (62, 17)) for lado in (-1, 1))
    return (f'<g transform="translate({n(x)} {n(y)}) rotate({n(giro)})"><path d="{contorno}" fill="{relleno}" stroke="{borde}" stroke-width="{n(grueso)}" stroke-linejoin="round"/>'
            f'<path d="M0 {n(6 * m)}V{n(-84 * m)}{venas}" fill="none" stroke="{nervio}" stroke-width="{n(grueso * .62)}" stroke-linecap="round"/>'
            f'<path d="M{n(-24 * m)} {n(-46 * m)}C{n(-24 * m)} {n(-62 * m)} {n(-14 * m)} {n(-76 * m)} {n(-5 * m)} {n(-84 * m)}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="{n(grueso * .8)}" stroke-linecap="round"/></g>')


def hoja_dorada(x, y, alto, giro=0):
    return hoja(x, y, alto, giro, 'url(#oro)', '#a4650c')


def rama(puntos, grueso, final=None, relleno='url(#raiz)', borde=TINTA, contorno=3):
    """Una rama o una raíz: una cinta que se adelgaza de `grueso` a `final` siguiendo esos puntos."""
    final = grueso * .25 if final is None else final
    izquierda, derecha = [], []
    for i, (x, y) in enumerate(puntos):
        antes, luego = puntos[max(0, i - 1)], puntos[min(len(puntos) - 1, i + 1)]
        dx, dy = luego[0] - antes[0], luego[1] - antes[1]
        largo = math.hypot(dx, dy) or 1
        medio = (grueso + (final - grueso) * i / (len(puntos) - 1)) / 2
        izquierda.append((x - dy / largo * medio, y + dx / largo * medio))
        derecha.append((x + dy / largo * medio, y - dx / largo * medio))
    centro = curva([(x - grueso * .12, y - grueso * .12) for x, y in puntos])
    return (f'<path d="{curva(izquierda + derecha[::-1], True)}" fill="{relleno}" stroke="{borde}" stroke-width="{n(contorno)}" stroke-linejoin="round"/>'
            f'<path d="{centro}" fill="none" stroke="#e3b67c" stroke-opacity=".55" stroke-width="{n(max(1, grueso * .14))}" stroke-linecap="round"/>')


def anillo(cx, cy, rx, ry, azar, temblor=.02, puntos=18):
    """Un anillo de tronco: casi una elipse, con el pulso de la madera."""
    ruido = [azar.uniform(-temblor, temblor) for _ in range(puntos)]
    return curva([(cx + rx * (1 + ruido[i]) * math.cos(2 * math.pi * i / puntos), cy + ry * (1 + ruido[i]) * math.sin(2 * math.pi * i / puntos))
                  for i in range(puntos)], True)


def rodaja(cx, cy, radio, semilla=7, corteza=.1, anillos=5):
    """Una rodaja de tronco con su corteza y sus anillos."""
    azar = random.Random(semilla)
    dentro = radio * (1 - corteza)
    piezas = [f'<path d="{anillo(cx, cy, radio, radio, azar, .018)}" fill="url(#raiz)" stroke="{TINTA}" stroke-width="{n(radio * .035)}"/>',
              f'<path d="{anillo(cx, cy, dentro, dentro, azar, .008)}" fill="url(#disco)" stroke="{MADERA_HONDA}" stroke-width="{n(radio * .02)}"/>']
    for i in range(1, anillos + 1):
        r = dentro * (1 - i / (anillos + 1.2))
        piezas.append(f'<path d="{anillo(cx, cy, r, r, azar, .02)}" fill="none" stroke="#9a6231" stroke-opacity=".55" stroke-width="{n(radio * .018)}"/>')
    return ''.join(piezas)


def carta(cx, cy, ancho, giro, color, hondo, figura=''):
    """Una carta de la baraja, vista de frente."""
    alto = ancho * 1.4
    return (f'<g transform="translate({n(cx)} {n(cy)}) rotate({n(giro)})"><rect x="{n(-ancho / 2)}" y="{n(-alto / 2)}" width="{n(ancho)}" height="{n(alto)}" rx="{n(ancho * .13)}" fill="{CREMA}" stroke="{TINTA}" stroke-width="{n(ancho * .055)}"/>'
            f'<rect x="{n(-ancho * .39)}" y="{n(-alto / 2 + ancho * .11)}" width="{n(ancho * .78)}" height="{n(alto - ancho * .22)}" rx="{n(ancho * .07)}" fill="{color}" stroke="{hondo}" stroke-width="{n(ancho * .035)}"/>{figura}</g>')


def estrella(cx, cy, radio, relleno='url(#oro)', borde=TINTA, grueso=None, dentro=.48):
    puntas = [(cx + (radio if i % 2 == 0 else radio * dentro) * math.sin(math.pi * i / 5), cy - (radio if i % 2 == 0 else radio * dentro) * math.cos(math.pi * i / 5)) for i in range(10)]
    trazo = 'M' + 'L'.join(f'{n(x)} {n(y)}' for x, y in puntas) + 'Z'
    return f'<path d="{trazo}" fill="{relleno}" stroke="{borde}" stroke-width="{n(grueso or radio * .09)}" stroke-linejoin="round"/>'
