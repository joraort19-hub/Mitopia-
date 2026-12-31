"""Los temas pintados pieza por pieza: la hoja de estilos de cada uno.

``piel-<tema>.css`` lleva sus piezas con sus medidas, que se escriben solas de ``datos/temas/<tema>.json``; los colores y lo que solo
tiene ese tema (``recursos/temas/<tema>.css``); el montaje, igual para todos (``recursos/temas/montaje.css``), y, si trae sus piezas
nuevas (escenario, medidores, emblema…), los acabados (``recursos/temas/acabados.css``). ``pref.js``
pide la hoja solo cuando ese tema está puesto (``herramientas/pieles``). Los dibujos los corta antes ``cose.py``.
"""
import os

from comun.sitio import Sitio

import temas
from cambios import recurso, sin_opciones

configura = sin_opciones


def piezas(tema: str, datos: dict) -> list[str]:
    """Una variable por pieza: «--b-…» es un «border-image» entero, «--g-…» el grueso de un marco y «--z-…» la dirección de un dibujo."""
    lineas = ['--b-%s:%s' % (nombre, temas.borde_de_banda(tema, nombre, pieza)) for nombre, pieza in datos['bandas'].items()]
    for nombre, pieza in datos['marcos'].items():
        lineas += ['--b-%s:%s' % (nombre, temas.borde_de_marco(tema, nombre, pieza)), '--g-%s:calc(%dpx*var(--e))' % (nombre, pieza['borde'])]
    enteros = list(datos['sueltos']) + [archivo for pieza in datos['fondos'].values() for archivo in pieza['altos']]
    return lineas + ['--z-%s:url(%s)' % (nombre, temas.direccion(tema, nombre)) for nombre in enteros]


def hoja(tema: str, datos: dict) -> str:
    partes = ['montaje', 'acabados'] if 'escenario' in datos['fondos'] else ['montaje']
    return '/* Tema %s. Lo arma herramientas/ilustrador (paso «temas»): no se edita aquí. */\nhtml[data-piel=%s]{\n %s}\n%s%s' % (
        datos['nombre'], tema, ';\n '.join(piezas(tema, datos)), recurso('temas/%s.css' % tema), ''.join(recurso('temas/%s.css' % parte) for parte in partes))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    for tema, datos in temas.temas().items():
        faltan = [d for d in (temas.direccion(tema, n) for n in (*datos['bandas'], *datos['marcos'], *datos['sueltos'])) if not os.path.exists(sitio.ruta(d))]
        if faltan:
            raise SystemExit('Faltan dibujos del tema %s; córtalos con cose.py: %s' % (datos['nombre'], ', '.join(faltan)))
        sitio.escribe('piel-%s.css' % tema, hoja(tema, datos))
    print('temas: %s' % ', '.join(datos['nombre'] for datos in temas.temas().values()))
