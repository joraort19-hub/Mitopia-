"""Dibuja el arte de la Copa que no viene de JROV: el emblema, la hoja, el reverso, la mesa, las copas y los estandartes.

    python3 -I herramientas/copa/dibujos/dibuja.py [--solo <nombre>]

Escribe cada SVG en recursos/img; los que llevan grano de madera los pasa a webp `pinta.cjs`. Las piezas provisionales
son las que esperan un dibujo de JROV: su ficha está en herramientas/taller/datos/pendientes.json.
"""
import argparse
import math
import os
import random
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)

from trazos import (CREMA, GRANATE, GRANATE_HONDO, MADERA_HONDA, ORO, ORO_CLARO, ORO_HONDO, TINTA, VERDE, VERDE_CLARO, VERDE_HONDO,  # noqa: E402
                    anillo, carta, curva, degradado, documento, estrella, halo, hoja, hoja_dorada, n, rama, rodaja)

SALIDA = os.path.join(os.path.dirname(AQUI), 'recursos', 'img')


def emblema():
    """El emblema: una rodaja del Gran Árbol, dos cartas cruzadas y la hoja dorada; dos raíces la abrazan."""
    raices = ''.join([
        rama([(60, 196), (30, 206), (12, 184), (18, 158), (34, 160)], 20, 5),
        rama([(180, 196), (210, 206), (228, 184), (222, 158), (206, 160)], 20, 5),
        rama([(78, 204), (74, 226), (52, 230), (40, 220)], 16, 4),
        rama([(162, 204), (166, 226), (188, 230), (200, 220)], 16, 4),
        rama([(120, 206), (118, 222), (124, 234)], 16, 4),
    ])
    hojas = ''.join(hoja(x, y, alto, giro) for x, y, alto, giro in
                    ((34, 160, 28, -34), (28, 200, 24, -70), (206, 160, 28, 34), (212, 200, 24, 70)))
    cartas = (carta(80, 104, 66, -24, VERDE, VERDE_HONDO, estrella(-8, -16, 15, ORO, VERDE_HONDO)) +
              carta(160, 104, 66, 24, GRANATE, GRANATE_HONDO, estrella(8, -16, 15, ORO, GRANATE_HONDO)))
    return documento(240, 240, raices + rodaja(120, 112, 96, 11, .12, 5) + hojas + cartas + hoja_dorada(120, 170, 104, 0))


def hoja_suelta():
    """La hoja dorada: lo que se gana en cada ronda."""
    return documento(64, 64, hoja_dorada(27, 59, 54, 12))


def reverso():
    """El reverso de las cartas."""
    ancho, alto = 250, 350
    azar = random.Random(4)
    filigrana = []
    for lado in (-1, 1):
        for abajo in (-1, 1):
            punto = lambda x, y: (ancho / 2 + lado * x, alto / 2 + abajo * y)  # noqa: E731
            filigrana.append(rama([punto(6, 60), punto(16, 92), punto(46, 104), punto(66, 126), punto(94, 132)], 11, 3, 'url(#oro-hondo)', VERDE_HONDO, 2))
            filigrana.append(rama([punto(20, 94), punto(20, 124), punto(38, 146), punto(62, 150)], 7, 2, 'url(#oro-hondo)', VERDE_HONDO, 2))
            filigrana.append(rama([punto(56, 114), punto(84, 98), punto(94, 72), punto(88, 50)], 6, 2, 'url(#oro-hondo)', VERDE_HONDO, 2))
            for x, y, largo, giro in ((94, 132, 24, 78), (62, 150, 22, 96), (88, 50, 24, 8), (40, 104, 20, 24), (76, 128, 18, 150)):
                px, py = punto(x, y)
                filigrana.append(hoja(px, py, largo, (giro if abajo < 0 else 180 - giro) * lado, 'url(#verde)', '#17492f', VERDE_HONDO))
    puntos = ''.join(f'<circle cx="{n(azar.uniform(26, 224))}" cy="{n(azar.uniform(26, 324))}" r="{n(azar.uniform(.8, 2.2))}" fill="{ORO_CLARO}" fill-opacity=".5"/>' for _ in range(46))
    cuerpo = (f'<rect width="{ancho}" height="{alto}" fill="url(#noche)"/>{puntos}'
              f'<rect x="11" y="11" width="{ancho - 22}" height="{alto - 22}" rx="16" fill="none" stroke="url(#oro)" stroke-width="4"/>'
              f'<rect x="19" y="19" width="{ancho - 38}" height="{alto - 38}" rx="11" fill="none" stroke="{ORO}" stroke-opacity=".5" stroke-width="1.5"/>'
              + ''.join(filigrana) + rodaja(ancho / 2, alto / 2, 62, 11, .13, 4) + hoja_dorada(ancho / 2, alto / 2 + 46, 92))
    return documento(ancho, alto, cuerpo, halo('noche', [(0, '#3a8a64', 1), (.6, VERDE, 1), (1, '#0f2f21', 1)]))


def mesa():
    """La Mesa Raíz: una tabla cortada a lo largo del Gran Árbol. Se usa en nueve partes: esquinas fijas y centro que se estira."""
    ancho, alto = 1600, 900
    azar = random.Random(23)

    def orilla(margen, temblor, pasos=(18, 10)):
        """El borde de la tabla: un rectángulo de esquinas redondas, con el pulso de la corteza."""
        x0, y0, x1, y1, r = margen, margen, ancho - margen, alto - margen, 74
        puntos = []
        for i in range(pasos[0]):
            puntos.append((x0 + r + (x1 - x0 - 2 * r) * i / (pasos[0] - 1), y0))
        for i in range(pasos[1]):
            puntos.append((x1, y0 + r + (y1 - y0 - 2 * r) * i / (pasos[1] - 1)))
        for i in range(pasos[0]):
            puntos.append((x1 - r - (x1 - x0 - 2 * r) * i / (pasos[0] - 1), y1))
        for i in range(pasos[1]):
            puntos.append((x0, y1 - r - (y1 - y0 - 2 * r) * i / (pasos[1] - 1)))
        return [(x + azar.uniform(-temblor, temblor), y + azar.uniform(-temblor, temblor)) for x, y in puntos]

    raices = []
    for lado in (-1, 1):
        for abajo in (-1, 1):
            punto = lambda x, y: (ancho / 2 + lado * (ancho / 2 - x), alto / 2 + abajo * (alto / 2 - y))  # noqa: E731
            raices += [rama([punto(210, 66), punto(140, 34), punto(82, 44), punto(38, 86), punto(26, 132)], 46, 10, contorno=5),
                       rama([punto(66, 210), punto(30, 150), punto(42, 92), punto(88, 50), punto(140, 24)], 42, 9, contorno=5),
                       rama([punto(52, 238), punto(22, 216), punto(16, 182)], 22, 6, contorno=5)]
            for x, y, largo, giro in ((30, 128, 46, -20), (144, 26, 44, 62), (20, 182, 36, -40)):
                px, py = punto(x, y)
                raices.append(hoja(px, py, largo, (giro if abajo > 0 else giro) * -lado, borde=TINTA, grueso=3.5))
    corteza, albura, corazon = orilla(26, 7), orilla(50, 3), orilla(66, 3)
    vetas = []
    for i in range(1, 15):
        parte = i / 15
        rx, ry = (ancho / 2 - 74) * (1 - parte * .94), (alto / 2 - 74) * (1 - parte)
        vetas.append(f'<path d="{anillo(ancho / 2, alto / 2, rx * 1.04, ry * 1.02, azar, .018, 26)}" fill="none" stroke="#7d4c22" stroke-opacity="{n(.24 + .12 * (i % 3))}" stroke-width="{3 + (i % 3)}"/>')
    nudos = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="26" ry="13" fill="#8a5428" stroke="#6b3f1d" stroke-width="4"/><ellipse cx="{x}" cy="{y}" rx="12" ry="5" fill="#5d3617"/>'
                    for x, y in ((330, 300), (1240, 640)))
    cuerpo = (f'<path d="{curva(corteza, True)}" fill="url(#raiz)" stroke="{TINTA}" stroke-width="7"/>'
              f'<path d="{curva(albura, True)}" fill="#efcf97" stroke="{MADERA_HONDA}" stroke-width="5"/>'
              f'<g clip-path="url(#dentro)"><rect width="{ancho}" height="{alto}" fill="url(#tabla)"/>{"".join(vetas)}{nudos}'
              f'<rect width="{ancho}" height="{alto}" filter="url(#grano)" opacity=".5"/><rect width="{ancho}" height="{alto}" fill="url(#sombra)"/></g>'
              f'<path d="{curva(corazon, True)}" fill="none" stroke="#7a4a20" stroke-opacity=".7" stroke-width="4"/>' + ''.join(raices))
    definiciones = (degradado('tabla', [(0, '#d9a868'), (.5, '#c48d4e'), (1, '#a8713a')]) +
                    halo('sombra', [(.55, '#3b2416', 0), (1, '#3b2416', .42)], r=.72) +
                    f'<clipPath id="dentro"><path d="{curva(corazon, True)}"/></clipPath>'
                    '<filter id="grano" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".004 .16" numOctaves="4" seed="8"/>'
                    '<feColorMatrix values="0 0 0 0 .3  0 0 0 0 .17  0 0 0 0 .07  0 0 0 -1.5 1.05"/></filter>')
    return documento(ancho, alto, cuerpo, definiciones)


def _copa(copa, asas, pie, adorno, definiciones=''):
    """Una copa sobre su base de tronco: `asas` detrás, `adorno` delante."""
    base = (f'<path d="M70 226C70 212 86 206 120 206C154 206 170 212 170 226Z" fill="url(#raiz)" stroke="{TINTA}" stroke-width="5" stroke-linejoin="round"/>'
            f'<path d="M86 219C100 214 140 214 154 219" fill="none" stroke="#e3b67c" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>')
    return documento(240, 240, asas + base + pie + copa + adorno, definiciones)


def copa_de_la_raiz():
    asas = rama([(78, 150), (40, 140), (26, 100), (44, 72), (66, 80)], 16, 7) + rama([(162, 150), (200, 140), (214, 100), (196, 72), (174, 80)], 16, 7)
    pie = rama([(120, 150), (118, 176), (104, 196), (82, 210)], 26, 10) + rama([(120, 150), (122, 176), (136, 196), (158, 210)], 26, 10) + rama([(120, 146), (120, 180), (121, 212)], 24, 14)
    copa = (f'<path d="M58 58C60 116 82 160 120 160C158 160 180 116 182 58Z" fill="url(#tazon)" stroke="{TINTA}" stroke-width="6" stroke-linejoin="round"/>'
            f'<ellipse cx="120" cy="58" rx="62" ry="15" fill="#5d3617" stroke="{TINTA}" stroke-width="6"/><ellipse cx="120" cy="60" rx="48" ry="8" fill="#3b2416"/>'
            '<path d="M74 78C78 112 90 136 106 148" fill="none" stroke="#f6d9a6" stroke-opacity=".8" stroke-width="7" stroke-linecap="round"/>'
            '<path d="M150 92C148 112 142 128 134 140M166 82C164 100 160 112 156 122" fill="none" stroke="#7d4c22" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>')
    adorno = hoja(60, 78, 34, -58) + hoja(180, 78, 34, 58) + hoja_dorada(120, 146, 62) + hoja(98, 54, 40, -28) + hoja(142, 54, 40, 28) + hoja(120, 52, 48, 0)
    return _copa(copa, asas, pie, adorno, degradado('tazon', [(0, '#d49a58'), (.6, '#a8713a'), (1, '#6b3f1d')], 0, 0, .8, 1))


def copa_de_la_rama():
    asas = ''.join(rama([(120 + s * 40, 146), (120 + s * 78, 138), (120 + s * 90, 98), (120 + s * 72, 64), (120 + s * 84, 38)], 13, 5) for s in (-1, 1))
    pie = f'<path d="M108 156H132L138 200H102Z" fill="url(#plata)" stroke="{TINTA}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="120" cy="176" rx="20" ry="8" fill="url(#oro)" stroke="{TINTA}" stroke-width="4"/>'
    copa = (f'<path d="M62 54C62 118 86 162 120 162C154 162 178 118 178 54Z" fill="url(#plata)" stroke="{TINTA}" stroke-width="6" stroke-linejoin="round"/>'
            f'<ellipse cx="120" cy="54" rx="58" ry="14" fill="#dfeef5" stroke="{TINTA}" stroke-width="6"/><ellipse cx="120" cy="56" rx="45" ry="8" fill="#6f8fa1"/>'
            '<path d="M76 76C78 110 90 134 106 148" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="7" stroke-linecap="round"/>'
            f'<path d="M66 86C90 100 150 100 174 86" fill="none" stroke="url(#oro)" stroke-width="8"/><path d="M66 82C90 96 150 96 174 82M67 91C91 105 149 105 173 91" fill="none" stroke="{TINTA}" stroke-width="2.5"/>')
    flores = ''.join(''.join(f'<circle cx="{n(x + 7 * math.cos(a * 1.2566))}" cy="{n(y + 7 * math.sin(a * 1.2566))}" r="6" fill="#ffc2dc" stroke="{TINTA}" stroke-width="2"/>' for a in range(5)) +
                     f'<circle cx="{x}" cy="{y}" r="5" fill="{ORO}" stroke="{TINTA}" stroke-width="2"/>' for x, y in ((47, 68), (193, 68), (32, 106), (208, 106)))
    adorno = (hoja(36, 42, 34, -14) + hoja(204, 42, 34, 14) + hoja(31, 88, 26, -40) + hoja(209, 88, 26, 40) + flores + hoja_dorada(112, 150, 44, -24) + hoja_dorada(128, 150, 44, 24))
    return _copa(copa, asas, pie, adorno, degradado('plata', [(0, '#ffffff'), (.4, '#cfe3ec'), (1, '#6f93a8')], 0, 0, .8, 1))


def copa_de_la_estrella():
    asas = ''.join(rama([(120 + s * 42, 152), (120 + s * 92, 146), (120 + s * 104, 104), (120 + s * 84, 74), (120 + s * 60, 82)], 15, 8, 'url(#oro)') for s in (-1, 1))
    pie = f'<path d="M106 156H134L144 208H96Z" fill="url(#oro)" stroke="{TINTA}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="120" cy="180" rx="24" ry="9" fill="#fff2b0" stroke="{TINTA}" stroke-width="4"/>'
    copa = (f'<path d="M60 74C60 132 84 166 120 166C156 166 180 132 180 74Z" fill="url(#oro)" stroke="{TINTA}" stroke-width="6" stroke-linejoin="round"/>'
            f'<ellipse cx="120" cy="74" rx="60" ry="14" fill="#fff2b0" stroke="{TINTA}" stroke-width="6"/><ellipse cx="120" cy="76" rx="47" ry="8" fill="{ORO_HONDO}"/>'
            '<path d="M74 94C78 124 90 144 106 154" fill="none" stroke="#fffbe0" stroke-width="7" stroke-linecap="round"/>')
    rayos = ''.join(f'<path d="M120 46L{n(120 + 74 * math.sin(a))} {n(46 - 74 * math.cos(a))}" stroke="{ORO_CLARO}" stroke-width="7" stroke-linecap="round" stroke-dasharray="0 54 14 60"/>' for a in [math.radians(g) for g in (-104, -74, -52, 52, 74, 104)])
    adorno = rayos + estrella(120, 44, 40, grueso=5) + ''.join(estrella(x, y, r, ORO_CLARO, grueso=2.5) for x, y, r in ((22, 48, 10), (218, 48, 10), (38, 18, 8), (202, 18, 8)))
    adorno += estrella(120, 122, 21, CREMA, grueso=4) + hoja(78, 212, 34, -72) + hoja(162, 212, 34, 72)
    return _copa(copa, asas, pie, adorno)


def corona():
    """La Corona del Gran Árbol: ramas doradas trenzadas, hojas y tres gemas."""
    puntas = ''.join(rama(puntos, 15, 5, 'url(#oro)') for puntos in (
        [(52, 176), (40, 130), (46, 92), (28, 62)], [(86, 178), (82, 132), (92, 92), (80, 52)], [(120, 180), (120, 130), (120, 84), (120, 34)],
        [(154, 178), (158, 132), (148, 92), (160, 52)], [(188, 176), (200, 130), (194, 92), (212, 62)]))
    cruces = ''.join(rama(puntos, 10, 6, 'url(#oro)') for puntos in (
        [(46, 136), (66, 112), (88, 120)], [(86, 122), (102, 98), (120, 108)], [(154, 122), (138, 98), (120, 108)], [(194, 136), (174, 112), (152, 120)]))
    aro = (f'<path d="M38 170C60 190 180 190 202 170L198 206C176 224 64 224 42 206Z" fill="url(#oro)" stroke="{TINTA}" stroke-width="6" stroke-linejoin="round"/>'
           '<path d="M52 184C80 198 150 199 180 187" fill="none" stroke="#fffbe0" stroke-width="5" stroke-linecap="round"/>')
    gema = lambda x, y, r, color, claro: (f'<path d="M{x} {y - r}L{n(x + r * .82)} {y}L{x} {y + r}L{n(x - r * .82)} {y}Z" fill="{color}" stroke="{TINTA}" stroke-width="4" stroke-linejoin="round"/>'  # noqa: E731
                                          f'<path d="M{x} {n(y - r * .6)}L{n(x - r * .45)} {y}" stroke="{claro}" stroke-width="4" stroke-linecap="round"/>')
    hojas = ''.join(hoja(x, y, alto, giro) for x, y, alto, giro in ((28, 66, 36, -24), (80, 56, 38, -10), (160, 56, 38, 10), (212, 66, 36, 24), (46, 126, 26, -70), (194, 126, 26, 70)))
    return documento(240, 240, puntas + cruces + hojas + hoja_dorada(120, 42, 36) + aro + gema(120, 201, 17, '#3cc47c', '#d9ffe8') + gema(76, 198, 12, '#e0503f', '#ffd9d2') + gema(164, 198, 12, '#4a8fe0', '#d9ecff'))


def banderin():
    """El banderín de quien jugó la primera Copa."""
    cuerpo = (rama([(40, 20), (38, 120), (42, 226)], 13, 11) + f'<circle cx="40" cy="18" r="11" fill="url(#oro)" stroke="{TINTA}" stroke-width="4"/>'
              f'<path d="M46 40C90 30 150 60 222 100C160 124 104 152 48 156Z" fill="url(#tela)" stroke="{TINTA}" stroke-width="6" stroke-linejoin="round"/>'
              f'<path d="M58 54C96 48 142 72 192 99C146 116 104 138 60 143Z" fill="none" stroke="{ORO}" stroke-width="4" stroke-linejoin="round"/>'
              + hoja_dorada(80, 134, 66, 26) + estrella(138, 98, 15, ORO_CLARO, grueso=3)
              + f'<path d="M48 166C64 172 66 188 58 204M44 168C52 182 48 196 42 208" fill="none" stroke="{GRANATE}" stroke-width="6" stroke-linecap="round"/>')
    return documento(240, 240, cuerpo, degradado('tela', [(0, VERDE_CLARO), (1, VERDE_HONDO)], 0, 0, .8, 1))


DIBUJOS = {
    'emblema': emblema, 'hoja': hoja_suelta, 'reverso': reverso, 'mesa': mesa, 'copa-raiz': copa_de_la_raiz, 'copa-rama': copa_de_la_rama,
    'copa-estrella': copa_de_la_estrella, 'corona': corona, 'banderin': banderin,
}


def main():
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    argumentos.add_argument('--solo', choices=sorted(DIBUJOS))
    solo = argumentos.parse_args().solo
    os.makedirs(SALIDA, exist_ok=True)
    for nombre, dibuja in DIBUJOS.items():
        if solo in (None, nombre):
            with open(os.path.join(SALIDA, nombre + '.svg'), 'w', encoding='utf-8') as archivo:
                archivo.write(dibuja())


if __name__ == '__main__':
    main()
