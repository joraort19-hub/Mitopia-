"""Los marcos de avatar, dibujados con código: un SVG por marco, con el centro vacío.

El avatar ocupa un círculo de radio 72 en el centro; el marco va encima y sus adornos llegan hasta el radio 110. El lado del SVG
mide entonces 1.528 veces el diámetro del avatar: es la medida que usa recursos/marcos.css.
Uso:  python3 -I marcos.py <carpeta de salida>
"""
import math
import os
import sys

TINTA = '#3b2416'
CENTRO = 100


def punto(radio: float, grados: float) -> tuple[float, float]:
    """Cero grados es arriba; se avanza como las manecillas."""
    angulo = math.radians(grados - 90)
    return CENTRO + radio * math.cos(angulo), CENTRO + radio * math.sin(angulo)


def en(radio: float, grados: float, dibujo: str, giro: float | None = None, escala: float = 1) -> str:
    """Coloca un dibujo hecho alrededor de (0, 0), con la cabeza hacia afuera."""
    x, y = punto(radio, grados)
    return '<g transform="translate(%.1f %.1f) rotate(%.1f) scale(%.3g)">%s</g>' % (x, y, grados if giro is None else giro, escala, dibujo)


def alrededor(cuantos: int, radio: float, dibujo, desde: float = 0, hasta: float = 360, **mas) -> str:
    """Reparte un dibujo (texto o función del número) en el arco."""
    pasos = cuantos if hasta - desde >= 360 else cuantos - 1
    return ''.join(en(radio, desde + (hasta - desde) * n / pasos, dibujo(n) if callable(dibujo) else dibujo, **mas) for n in range(cuantos))


def aro(radio: float, ancho: float, color: str, orilla: float = 2.2, mas: str = '') -> str:
    contorno = '<circle cx="100" cy="100" r="%g" fill="none" stroke="%s" stroke-width="%g"/>' % (radio, TINTA, ancho + orilla * 2) if orilla else ''
    return contorno + '<circle cx="100" cy="100" r="%g" fill="none" stroke="%s" stroke-width="%g"%s/>' % (radio, color, ancho, mas)


def degradado(nombre: str, *colores: str, giro: int = 60) -> str:
    paradas = ''.join('<stop offset="%.2f" stop-color="%s"/>' % (n / (len(colores) - 1), color) for n, color in enumerate(colores))
    return '<linearGradient id="%s" gradientTransform="rotate(%d .5 .5)">%s</linearGradient>' % (nombre, giro, paradas)


def forma(camino: str, color: str, ancho: float = 2) -> str:
    return '<path d="%s" fill="%s" stroke="%s" stroke-width="%g" stroke-linejoin="round" stroke-linecap="round"/>' % (camino, color, TINTA, ancho)


def raya(camino: str, color: str = TINTA, ancho: float = 2) -> str:
    return '<path d="%s" fill="none" stroke="%s" stroke-width="%g" stroke-linejoin="round" stroke-linecap="round"/>' % (camino, color, ancho)


def bola(radio: float, color: str, brillo: str = '#fff', ancho: float = 2, x: float = 0, y: float = 0) -> str:
    return ('<circle cx="%g" cy="%g" r="%g" fill="%s" stroke="%s" stroke-width="%g"/><circle cx="%.2f" cy="%.2f" r="%.2f" fill="%s" opacity=".85"/>'
            % (x, y, radio, color, TINTA, ancho, x - radio * .3, y - radio * .35, radio * .27, brillo))


def hoja(largo: float, ancho: float, color: str, nervio: str = '#ffffff70') -> str:
    return forma('M0 0C%g %g %g %g 0 %gC%g %g %g %g 0 0Z' % (ancho, -largo * .25, ancho * .8, -largo * .8, -largo, -ancho * .8, -largo * .8, -ancho, -largo * .25), color) + \
        raya('M0 -2V%g' % (-largo * .72), nervio, 1.4)


def estrella(radio: float, color: str, picos: int = 5, hondo: float = .48, ancho: float = 2) -> str:
    puntos = []
    for n in range(picos * 2):
        lado, angulo = radio if n % 2 == 0 else radio * hondo, math.pi * n / picos - math.pi / 2
        puntos.append('%.2f %.2f' % (lado * math.cos(angulo), lado * math.sin(angulo)))
    return forma('M' + 'L'.join(puntos) + 'Z', color, ancho)


def gema(lado: float, color: str, claro: str) -> str:
    return forma('M0 %g L%g 0 L0 %g L%g 0Z' % (-lado, lado * .8, lado, -lado * .8), color) + \
        '<path d="M0 %g L%g 0 L%g 0Z" fill="%s" opacity=".85"/>' % (-lado * .72, lado * .32, -lado * .52, claro)


def corazon(lado: float, color: str) -> str:
    return forma('M0 {0:.2f}C{1:.2f} {2:.2f} {3:.2f} {4:.2f} 0 {5:.2f}C{6:.2f} {4:.2f} {7:.2f} {2:.2f} 0 {0:.2f}Z'.format(
        lado * .85, -lado * 1.5, -lado * .1, -lado * .75, -lado * 1.15, -lado * .35, lado * .75, lado * 1.5), color) + \
        '<ellipse cx="%.2f" cy="%.2f" rx="%.2f" ry="%.2f" fill="#fff" opacity=".7"/>' % (-lado * .42, -lado * .35, lado * .17, lado * .12)


def flor(radio: float, petalos: int, color: str, centro: str) -> str:
    petalo = '<ellipse cx="0" cy="%g" rx="%g" ry="%g" fill="%s" stroke="%s" stroke-width="1.6"/>' % (-radio * .62, radio * .36, radio * .42, color, TINTA)
    return ''.join('<g transform="rotate(%g)">%s</g>' % (360 * n / petalos, petalo) for n in range(petalos)) + bola(radio * .32, centro, ancho=1.6)


def laurel(color: str, claro: str, cuantas: int = 8, radio: float = 83, largo: float = 19) -> str:
    """Dos ramas que suben desde abajo y dejan libre la parte de arriba."""
    salida = ''
    for lado in (1, -1):
        for n in range(cuantas):
            grados = 180 - lado * (16 + n * 134 / (cuantas - 1))
            x, y = punto(radio, grados)
            hacia = grados - lado * 90
            for afuera in (1, -1):
                salida += '<g transform="translate(%.1f %.1f) rotate(%.1f)">%s</g>' % (x, y, hacia + lado * afuera * 34, hoja(largo, largo * .3, color if afuera > 0 else claro))
    return salida


# ---- los marcos

def ramita():
    verdes = ['#6fbf5a', '#8fd46f', '#4f9d4a']
    def par(n):
        return '<g transform="rotate(62)">%s</g><g transform="rotate(118)">%s</g>' % (hoja(18, 6, verdes[n % 3]), hoja(16, 5.5, verdes[(n + 1) % 3]))
    return '', aro(79, 5, '#a8713d') + alrededor(17, 81, par) + alrededor(5, 80, bola(5, '#e5484d', ancho=1.8), desde=36) + en(82, 180, flor(13, 6, '#fff', '#ffd23f'))


def metal(claro, medio, oscuro, adornos):
    nombre = 'm'
    return degradado(nombre, claro, medio, oscuro, claro, medio), aro(81, 13, 'url(#m)') + aro(81, 1.6, '#fff9', 0) + adornos


def bronce():
    return metal('#ffd9b0', '#cf8548', '#8f4f22', alrededor(20, 81, bola(2.8, '#ffe2c2', ancho=1.4)) + en(84, 180, estrella(13, '#f0a566')))


def plata():
    return metal('#fff', '#b9c6d8', '#7f90a8', laurel('#dbe5f2', '#f6faff', 7, 84, 17) + en(85, 180, bola(11, '#8fb7ff')) + en(85, 180, estrella(6, '#fff', ancho=1.2)))


def oro():
    corona = forma('M-19 6 L-22 -13 L-10 -4 L0 -19 L10 -4 L22 -13 L19 6Z', '#ffd23f') + bola(3, '#ff6fa5', x=0, y=-2, ancho=1.4) + bola(2.4, '#4dabf7', x=-11, y=0, ancho=1.2) + bola(2.4, '#4dabf7', x=11, y=0, ancho=1.2)
    return metal('#fff3bd', '#ffc93c', '#c98512', laurel('#ffd95a', '#fff0a8', 8, 84, 19) + en(86, 0, corona, giro=0) + en(86, 180, gema(12, '#e5484d', '#ffb3b8'), giro=0))


def isla():
    trenza = ''.join(raya('M%.1f %.1fQ%.1f %.1f %.1f %.1f' % (*punto(75, n * 15), *punto(94, n * 15 + 9), *punto(78, n * 15 + 19)), color, 6) for n in range(24) for color in ('#7a4a24',))
    farol = raya('M0 -13V-7', TINTA, 2) + forma('M-7 -7H7L8 6Q0 11 -8 6Z', '#ffd86b') + forma('M-8 -7Q0 -13 8 -7Z', '#c0572f') + '<circle cy="0" r="3.4" fill="#fffbe0"/>'
    hojas = alrededor(9, 88, lambda n: '<g transform="rotate(%d)">%s</g>' % (40 if n % 2 else -40, hoja(16, 6, '#7ccf5f' if n % 2 else '#58ab4b')), desde=-68, hasta=68)
    return '', aro(80, 10, '#9a6234') + trenza + aro(80, 2, '#c98f54', 0) + hojas + ''.join(en(90, grados, farol, giro=0) for grados in (125, 180, 235))


def aurora():
    copo = ''.join('<g transform="rotate(%d)">%s</g>' % (60 * n, raya('M0 0V-12M0 -7L-4 -11M0 -7L4 -11', '#fff', 4.6) + raya('M0 0V-12M0 -7L-4 -11M0 -7L4 -11', '#5aa9e6', 2)) for n in range(6))
    cristal = forma('M0 -17L6 -4L0 6L-6 -4Z', '#cdf3ff') + '<path d="M0 -13L2.5 -4L0 2Z" fill="#fff"/>'
    return degradado('a', '#7ef0d0', '#6ab8ff', '#a98bff', '#7ef0d0'), aro(80, 11, 'url(#a)') + aro(77, 1.8, '#ffffffb0', 0) + \
        alrededor(12, 87, cristal, desde=15, hasta=345) + ''.join(en(82, grados, bola(13, '#eafcff', ancho=2) + copo, giro=0) for grados in (0, 120, 240))


def caldera():
    diente = forma('M-7 4L-5.5 -10H5.5L7 4Z', '#d98044')
    llama = forma('M0 13C-13 9 -12 -4 -5 -9C-5 -4 -2 -3 -1 -5C-3 -12 2 -17 6 -20C5 -12 13 -8 12 2C12 9 6 13 0 13Z', '#ff8a2a') + '<path d="M0 10C-6 7 -5 0 0 -5C5 0 7 6 0 10Z" fill="#ffe27a"/>'
    return degradado('c', '#f7bd84', '#c9682e', '#8a3f1a', '#f0a566'), alrededor(18, 88, diente) + aro(81, 13, 'url(#c)') + aro(75.6, 1.8, '#ffe0bd', 0) + \
        alrededor(12, 81, bola(2.7, '#ffe6c9', ancho=1.4), desde=15, hasta=345) + en(86, 180, llama, giro=0)


def cempasuchil():
    def petalo(color, largo, ancho):
        return forma('M0 4C%g 0 %g %g 0 %gC%g %g %g 0 0 4Z' % (ancho, ancho, -largo, -largo, -ancho, -largo, -ancho), color, 1.7)
    vela = forma('M-4 8V-4H4V8Z', '#fff6e0', 1.8) + forma('M0 -4C-4 -7 -2 -11 0 -14C2 -11 4 -7 0 -4Z', '#ffd23f', 1.6)
    return '', alrededor(26, 81, petalo('#f07818', 15, 9.5)) + alrededor(26, 78, petalo('#ff9a1f', 11, 8.5), desde=7, hasta=367) + \
        alrededor(30, 75.5, petalo('#ffc233', 7, 7)) + ''.join(en(88, grados, vela, giro=0) for grados in (156, 180, 204)) + en(87, 0, flor(12, 9, '#a53ad1', '#ffd23f'))


def coralina():
    coral = raya('M0 6V-12M0 -2L-7 -9M0 -4L7 -12M-7 -9V-14', TINTA, 7.5) + raya('M0 6V-12M0 -2L-7 -9M0 -4L7 -12M-7 -9V-14', '#ff7f8f', 4)
    return degradado('o', '#b8f2f0', '#3fb8c9', '#1f7fae', '#8fe3e6'), ''.join(en(84, grados, coral) for grados in (38, 62, 118, 142, 218, 242, 298, 322)) + \
        aro(79, 10, 'url(#o)') + alrededor(24, 79, bola(4.2, '#fff7f0', '#fff', 1.5)) + en(83, 180, estrella(17, '#ffb648', hondo=.55) + ''.join(bola(1.3, '#fff0c9', ancho=.1, x=x, y=y) for x, y in ((0, -7), (-5, -1), (5, -1), (-3, 6), (3, 6))), giro=0) + \
        en(84, 0, forma('M0 12C-16 8 -19 -6 -13 -13C-9 -9 -7 -13 -4 -16C-2 -12 2 -12 4 -16C7 -13 9 -9 13 -13C19 -6 16 8 0 12Z', '#ffd1dc') + raya('M0 10L-9 -9M0 10L-3 -12M0 10L3 -12M0 10L9 -9', '#e98ba6', 1.6), giro=0)


def draco():
    escama = lambda n: forma('M-8 5C-9 -6 -4 -12 0 -13C4 -12 9 -6 8 5Z', '#5fc28a' if n % 2 else '#3a9a78', 1.8) + raya('M0 2V-8', '#c9ffdf90', 1.6)
    cuerno = forma('M-8 6C-7 -8 -14 -14 -20 -17C-6 -19 8 -10 8 6Z', '#fff0c4') + raya('M-6 -3L3 -6M-9 -9L-2 -12', '#c9a95f', 1.8)
    otro = '<g transform="scale(-1 1)">%s</g>' % cuerno
    return degradado('d', '#8a5bd6', '#5a35a8', '#a77bf0'), alrededor(30, 83, escama) + aro(77, 7, 'url(#d)') + en(84, 330, cuerno) + en(84, 30, otro) + \
        en(84, 180, gema(15, '#ff5470', '#ffc2cc'), giro=0)


def dulce():
    borde, fin = [], 28
    for n in range(fin):
        radio = 70 if n % 2 else 78
        borde.append((radio, 360 * n / fin))
    onda = 'M%.1f %.1f' % punto(74, 0) + ''.join('Q%.1f %.1f %.1f %.1f' % (*punto(radio, grados + 360 / fin / 2), *punto(74, grados + 360 / fin)) for radio, grados in borde) + 'Z'
    crema = '<path d="M%.1f 100A92 92 0 1 0 192 100A92 92 0 1 0 8 100Z%s" fill="#ff9ec7" fill-rule="evenodd" stroke="%s" stroke-width="2.2"/>' % (8, onda, TINTA)
    colores = ['#fff', '#ffe066', '#7fd8ff', '#b8f28a', '#c9a6ff']
    chispas = ''.join(en(83 + (n * 7 % 11) - 5, n * 13.9 + 5, '<rect x="-1.8" y="-4.6" width="3.6" height="9.2" rx="1.8" fill="%s" stroke="%s" stroke-width="1"/>' % (colores[n % 5], TINTA), giro=n * 67) for n in range(26))
    cereza = raya('M2 -9C4 -16 9 -18 13 -18', '#4f9d4a', 3) + bola(10.5, '#e5294d')
    return '', crema + aro(89, 2.4, '#ffd0e4', 0) + chispas + en(85, 0, cereza, giro=0) + en(85, 180, corazon(12, '#ff5f9e'), giro=0)


def heroes():
    escudo = forma('M0 -17C6 -13 12 -12 16 -12C16 4 10 13 0 18C-10 13 -16 4 -16 -12C-12 -12 -6 -13 0 -17Z', '#3f6fd8') + '<path d="M0 -13V14C-8 9 -12 3 -12 -8C-7 -9 -3 -11 0 -13Z" fill="#7fa6ff"/>' + estrella(7, '#ffd23f', ancho=1.6)
    return degradado('h', '#ffe9a6', '#e0a72c', '#b87a14', '#ffe9a6'), aro(80, 12, '#2f56b8') + aro(86.4, 2.4, 'url(#h)', 0) + aro(74, 2.4, 'url(#h)', 0) + \
        laurel('#ffd45e', '#ffeeb0', 8, 82, 18) + en(84, 180, escudo, giro=0) + en(87, 0, estrella(12, '#ffd23f'), giro=0)


def oasis():
    tonos = ['#1fa3a3', '#ffb347', '#f4f0dc', '#e4703a']
    paso = 360 / 32
    mosaico = ''.join(forma('M%.1f %.1fL%.1f %.1fL%.1f %.1fL%.1f %.1fZ' % (*punto(74, n * paso), *punto(89, n * paso), *punto(89, (n + 1) * paso), *punto(74, (n + 1) * paso)), tonos[n % 4], 1.5) for n in range(32))
    sol = ''.join('<g transform="rotate(%d)">%s</g>' % (n * 36, forma('M-3 -10L0 -18L3 -10Z', '#ffc93c', 1.6)) for n in range(10)) + bola(10.5, '#ffd95a')
    arco = forma('M-13 11V-3C-13 -10 -5 -12 0 -18C5 -12 13 -10 13 -3V11Z', '#f7e3b0') + forma('M-7 11V-1C-7 -6 -3 -7 0 -11C3 -7 7 -6 7 -1V11Z', '#1f6f8f', 1.8) + '<circle cx="2" cy="0" r="2.4" fill="#fff6c9"/>'
    return '', aro(81.5, 17, '#fff', 1) + mosaico + aro(90.5, 2.6, '#e0a72c', 1.4) + aro(72.8, 2.2, '#e0a72c', 1.2) + en(86, 0, sol, giro=0) + en(87, 180, arco, giro=0)


def explorador():
    marcas = ''.join(raya('M%.1f %.1fL%.1f %.1f' % (*punto(76, n * 10), *punto(80 if n % 3 else 84, n * 10)), '#ffe9a6', 1.8) for n in range(36))
    punta = forma('M0 -18L7 3L0 0Z', '#e5484d') + forma('M0 -18L-7 3L0 0Z', '#ff8f93')
    otra = forma('M0 -13L5.5 3L0 0Z', '#e0a72c') + forma('M0 -13L-5.5 3L0 0Z', '#ffe9a6')
    return degradado('e', '#3b5fa8', '#1d2f66', '#4a74c9'), aro(81, 14, 'url(#e)') + aro(88.5, 2, '#ffd86b', 0) + marcas + en(85, 0, punta) + ''.join(en(85, grados, otra) for grados in (90, 180, 270)) + \
        alrededor(4, 85, bola(3.6, '#ffd86b', ancho=1.6), desde=45, hasta=405)


def secretos():
    llave = raya('M0 -2V14M0 13H6M0 8H5', TINTA, 6.4) + raya('M0 -2V14M0 13H6M0 8H5', '#ffd23f', 3) + '<circle cy="-8" r="6.4" fill="none" stroke="%s" stroke-width="6.4"/><circle cy="-8" r="6.4" fill="none" stroke="#ffd23f" stroke-width="3"/>' % TINTA
    ojo = forma('M-15 -13H15V8C15 14 6 17 0 19C-6 17 -15 14 -15 8Z', '#ffd86b') + '<path d="M0 -7A5 5 0 0 1 3 1L5 10H-5L-3 1A5 5 0 0 1 0 -7Z" fill="%s"/>' % TINTA
    return degradado('s', '#8a5bd6', '#4a2a86', '#b08af0'), aro(81, 13, 'url(#s)') + aro(75.4, 1.6, '#e7d6ff', 0) + alrededor(9, 81, '<g transform="scale(.62)">%s</g>' % llave, desde=40, hasta=320) + \
        en(84, 180, ojo, giro=0) + en(86, 0, estrella(12, '#ffe066', 4, .34), giro=0)


def cumbre():
    enredadera = ''.join(en(81, n * 20 + 10, '<g transform="rotate(%d)">%s</g>' % (55 if n % 2 else -55, hoja(15, 6, '#7ccf5f' if n % 2 else '#b6e57d'))) for n in range(18))
    nube = '<path d="M-22 8C-30 8 -30 -3 -21 -3C-20 -11 -8 -13 -4 -7C2 -15 16 -11 15 -3C25 -4 27 8 18 8Z" fill="#fff" stroke="%s" stroke-width="2"/>' % TINTA
    bandera = raya('M0 8V-20', TINTA, 3) + forma('M1 -20L19 -14L1 -7Z', '#ff6fa5')
    return degradado('u', '#8fd8ff', '#4f9bdc', '#c9f0ff'), aro(80, 11, 'url(#u)') + enredadera + en(86, 180, nube, giro=0) + en(86, 122, nube, giro=0, escala=.62) + en(86, 238, nube, giro=0, escala=.62) + \
        en(80, 0, bandera, giro=0) + en(83, 0, forma('M-20 9L-7 -6L-2 0L4 -8L20 9Z', '#8a6b4f') + '<path d="M4 -8L9 -2L4 0L0 -3Z" fill="#fff"/>', giro=0)


def misterio():
    grados = [22, 48, 75, 108, 140, 218, 250, 282, 312, 338]
    radios = [85, 78, 86, 79, 85, 84, 77, 86, 79, 85]
    puntos = [punto(radio, giro) for radio, giro in zip(radios, grados)]
    lineas = ''.join(raya('M%.1f %.1fL%.1f %.1f' % (*puntos[n], *puntos[n + 1]), '#a9c4ff', 1.5) for n in range(len(puntos) - 1) if n != 4)
    estrellas = ''.join('<g transform="translate(%.1f %.1f)">%s</g>' % (*donde, estrella(6.6 if n % 2 else 4.8, '#fff3a8', 4, .38, 1.2)) for n, donde in enumerate(puntos))
    luna = forma('M6 -15A16 16 0 1 0 14 10A13 13 0 0 1 6 -15Z', '#ffe58a')
    return degradado('n', '#1f2a5c', '#3d2f7a', '#17335e'), aro(81, 16, 'url(#n)') + lineas + estrellas + en(84, 0, luna, giro=0) + \
        en(85, 180, forma('M0 -14C10 -8 10 6 0 14C-10 6 -10 -8 0 -14Z', '#7ef0d0') + '<ellipse cx="-2.5" cy="-3" rx="2" ry="4" fill="#fff" opacity=".8"/>', giro=0)


def amistad():
    liston = raya('M%.1f %.1f' % punto(80, 0) + ''.join('Q%.1f %.1f %.1f %.1f' % (*punto(90 if n % 2 else 70, n * 18 + 9), *punto(80, n * 18 + 18)) for n in range(20)), TINTA, 10.4) + \
        raya('M%.1f %.1f' % punto(80, 0) + ''.join('Q%.1f %.1f %.1f %.1f' % (*punto(90 if n % 2 else 70, n * 18 + 9), *punto(80, n * 18 + 18)) for n in range(20)), '#ff9ec7', 6)
    mono = forma('M0 0C-10 -14 -25 -12 -24 0C-25 12 -10 13 0 0Z', '#ff6fa5') + forma('M0 0C10 -14 25 -12 24 0C25 12 10 13 0 0Z', '#ff6fa5') + forma('M-5 -6H5V6H-5Z', '#ffc2dc')
    return '', aro(80, 7, '#fff') + liston + alrededor(9, 81, lambda n: corazon(7.4, '#ff5f7e' if n % 2 else '#ffb1cb'), desde=40, hasta=320) + en(85, 180, mono, giro=0) + en(84, 0, corazon(14, '#ff3f6c'), giro=0)


def copa():
    """El de la primera Copa del Gran Árbol: hojas doradas sobre madera de raíz."""
    dos = lambda n: hoja(21, 9, '#f2b632' if n % 2 else '#ffd968', '#8f5f0090')
    carta = forma('M-8 -11h16a2 2 0 0 1 2 2v18a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-18a2 2 0 0 1 2 -2Z', '#1f5a41')
    par = en(88, 0, '<g transform="translate(-8 0) rotate(-14)">%s</g><g transform="translate(8 0) rotate(14)">%s</g>' % (carta, carta.replace('#1f5a41', '#b3322b')), giro=0)
    return '', aro(80, 12, '#8a5a2b') + aro(80, 3, '#e3b67c', 0) + alrededor(16, 80, dos, 26, 334) + par + en(84, 0, hoja(23, 11, '#ffd968', '#8f5f0090'), giro=0)


def corona():
    """El de quien ganó las tres copas: la Corona del Gran Árbol, de raíz, hojas y tres estrellas."""
    puntas = forma('M-26 9 L-31 -14 Q-20 -6 -15 -16 Q-8 -8 0 -24 Q8 -8 15 -16 Q20 -6 31 -14 L26 9Z', '#ffd23f') + ''.join(bola(3.2, color, x=x, y=1, ancho=1.4) for x, color in ((-14, '#1f5a41'), (0, '#b3322b'), (14, '#3c8dd9')))
    hojas = lambda n: hoja(22, 9, '#2f8a5b' if n % 2 else '#1f5a41')
    return degradado('ma', '#fff3bd', '#ffc93c', '#c98512'), aro(80, 13, 'url(#ma)') + alrededor(12, 80, hojas, 42, 318) + ''.join(en(86, grados, estrella(11, '#ffe58a'), giro=0) for grados in (120, 180, 240)) + en(83, 0, puntas, giro=0)


MARCOS = [ramita, bronce, plata, oro, isla, aurora, caldera, cempasuchil, coralina, draco, dulce, heroes, oasis, explorador, secretos, cumbre, misterio, amistad, copa, corona]


def dibuja(marco) -> str:
    definiciones, cuerpo = marco()
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220">%s%s</svg>\n' % ('<defs>%s</defs>' % definiciones if definiciones else '', cuerpo)


def main() -> None:
    salida = sys.argv[1]
    os.makedirs(salida, exist_ok=True)
    for marco in MARCOS:
        with open(os.path.join(salida, marco.__name__ + '.svg'), 'w', encoding='utf-8') as archivo:
            archivo.write(dibuja(marco))
    print('%d marcos' % len(MARCOS))


if __name__ == '__main__':
    main()
