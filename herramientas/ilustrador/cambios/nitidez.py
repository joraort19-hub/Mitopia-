"""Ningún dibujo pintado se ve cuadriculado.

Queda en la hoja del portal una regla de cuando los iconos eran de pixeles: pintaba así todo archivo cuyo nombre terminara en
«estrella», «moneda», «logo»… Esos iconos ya no existen y la regla solo alcanzaba dibujos: el frasco y la piñata de estrella de
JROV, la moneda y la Copa de la Estrella.
"""
import re

from comun.sitio import Sitio

from cambios import sin_opciones

configura = sin_opciones

REGLA = re.compile(r'(?:/\* íconos de pixel art:[^*]*\*/\n)?img\[src\^="img/web/i-"\][^{}]*\{image-rendering:pixelated\}\n?')


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    hoja = sitio.unico('portal.[0-9a-f]*.css')
    print('nitidez: %s' % ('sin la regla de pixeles' if sitio.cambia(hoja, lambda texto: REGLA.sub('', texto)) else 'sin cambios'))
