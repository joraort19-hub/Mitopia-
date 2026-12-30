"""Piezas para rematar los objetos de JROV a su misma manera: el lado que se refleja, los colores que se funden, caños, ruedas y copos."""
import cv2
import numpy as np

from lamina import Lamina, curva, densa, elipse, hexa, normales, vuelta
from personaje import cel, gajo, raya, tinte


def refleja(L, eje, lado):
    """Pinta un lado con `lado(L)` y lo pone junto con su reflejo sobre la vertical `eje`."""
    medio = L.capa()
    lado(medio)
    M = np.float32([[-1, 0, 2 * (eje - L.o[0]) * L.e - 1], [0, 1, 0]])
    for c in (cv2.warpAffine(medio.c, M, (L.W, L.H), flags=cv2.INTER_LINEAR), medio.c):
        L.c = L.c * (1 - c[..., 3:]) + c
    L.caja = (0, 0, L.W, L.H)


def dos_lados(ancho, alto, origen, eje, lado, px, *encima):
    """Un dibujo simétrico completo: el lado, su reflejo y al final lo del centro."""
    L = Lamina(ancho, alto, px, 2, origen=origen)
    refleja(L, eje, lado)
    for pinta in encima:
        pinta(L)
    return L.encuadra()


def dentro_de(p, cuanto):
    """El contorno, metido hacia adentro (o hacia afuera, si es negativo)."""
    p = densa(p, True, cada=8)
    return p - normales(p, True) * cuanto * np.sign(vuelta(p))


def mezcla(L, z, manchas):
    """Color que cambia suave de un punto a otro: cada mancha es (x, y, alcance, color)."""
    X, Y = z.xy
    peso = suma = 0
    for x, y, r, color in manchas:
        w = np.exp(-((X - x)**2 + (Y - y)**2) / (2 * r * r))[..., None] + 1e-7
        peso, suma = peso + w, suma + w * hexa(color)
    L.pon(z, suma / peso)


def _hacia_la_luz(p, cerrada=False):
    """Las normales de una línea, todas del lado de la luz y sin saltos."""
    n = normales(p, cerrada)
    n *= np.where(n @ [-.45, -.9] > 0, 1, -1)[:, None]
    return np.stack([np.convolve(np.pad(n[:, i], 12, 'wrap' if cerrada else 'edge'), np.ones(25) / 25, 'valid') for i in (0, 1)], 1)


def cano(L, eje, ancho, claro, medio, oscuro, tinta, linea, cae=None):
    """Tubo que sigue `eje`: una franja de luz del lado de arriba y otra de sombra del de abajo, como los de JROV."""
    p = densa(curva(np.array(eje, float)), cada=6)
    n = _hacia_la_luz(p)
    z = cel(L, gajo(p, ancho), medio, medio, tinta, linea, cae=cae)
    L.tinta(p - n * ancho * .33, ancho * .30, oscuro, dentro=z, punta=None, vivo=0)
    L.tinta(p + n * ancho * .16, ancho * .26, claro, dentro=z, punta=None, vivo=0)
    return z


def aro(L, p, ancho, claro, medio, oscuro, tinta, linea):
    """El mismo tubo, cerrado sobre sí."""
    p = densa(p, True, cada=6)
    n = _hacia_la_luz(p, True)
    L.tinta(p, ancho + linea * 2, tinta, cerrada=True, vivo=0)
    L.tinta(p, ancho, medio, cerrada=True, vivo=0)
    L.tinta(p - n * ancho * .33, ancho * .32, oscuro, cerrada=True, vivo=0)
    L.tinta(p + n * ancho * .16, ancho * .26, claro, cerrada=True, vivo=0)


def rueda(L, x, y, r, dientes, colores, linea, giro=0, hueco=.42, cae=(3, 8, 6, .35)):
    """Engrane de frente: dientes parejos de esquina suave, cara con sombra abajo y buje al centro."""
    claro, oscuro, sombra, tinta, luz = colores
    p = []
    for i in range(dientes):
        a = 2 * np.pi * i / dientes + np.radians(giro)
        paso = 2 * np.pi / dientes
        for t, k in ((-.30, .80), (-.21, 1.0), (.21, 1.0), (.30, .80)):
            p.append([x + r * k * np.sin(a + t * paso), y - r * k * np.cos(a + t * paso)])
    p = curva(np.array(p), True, 5, tuple(range(len(p))))
    z = cel(L, p, claro, oscuro, tinta, linea, (-r * .10, -r * .13, sombra, .8), (r * .05, r * .07, luz, .8), cae=cae)
    cel(L, elipse(x, y, r * hueco), oscuro, claro, tinta, linea * .85, (r * .05, r * .07, sombra, .7))
    cel(L, elipse(x, y, r * hueco * .42), claro, oscuro, tinta, linea * .7)
    return z


def copo(L, x, y, r, giro=0, claro='#dff4fd', oscuro='#a8dcf2', tinta='#5b8fb0', ancho=.17, linea=.045):
    """Copo de nieve de seis brazos, de cristal gordito y completo."""
    formas = [elipse(x, y, r * .16)]
    for i in range(6):
        a = np.radians(giro + i * 60)
        u, v = np.array([np.sin(a), -np.cos(a)]), np.array([np.cos(a), np.sin(a)])
        o = np.array([x, y])
        formas.append(gajo([o + u * r * t for t in np.linspace(0, 1, 9)], [r * ancho * .92, r * ancho]))
        for lado in (-1, 1):
            for desde, largo in ((.40, .27), (.64, .24)):
                b = o + u * r * desde
                formas.append(gajo([b + (u * .62 + v * lado * .78) * r * largo * t for t in np.linspace(0, 1, 7)], [r * ancho * .80, r * ancho * .72]))
    fuera = L.mancha(formas[0], *formas[1:])
    L.contorno(fuera, r * linea, tinta, (r * .03, r * .06, r * .05, .3), vivo=.2)
    tinte(L, fuera, claro, oscuro)
    for i in range(6):
        a = np.radians(giro + i * 60)
        u = np.array([np.sin(a), -np.cos(a)])
        raya(L, [np.array([x, y]) + u * r * .1, np.array([x, y]) + u * r * .92], r * .04, '#ffffff', (.2, .5), dentro=fuera, opaco=.85)
    return fuera
