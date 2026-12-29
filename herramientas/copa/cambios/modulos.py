"""Los módulos de la Copa: la carpeta ``tesoros/copa/`` del sitio.

 1. Copia ``recursos/copa/`` tal cual: un archivo por asunto y su hoja de estilos. Cada página pide solo los suyos (la lista
    está en ``portal/src/tesoros/tesoros.js``).
 2. Arma ``diez.js`` con quiénes son Los Diez (``datos/combatientes.json``).
 3. Copia a ``img/duelo/`` la mesa y los paisajes de ``recursos/img/``. Los hacen ``dibujos/dibuja.py`` y ``dibujos/pinta.cjs``; el
    resto de esa carpeta lo pone herramientas/ilustrador.
 4. Deja al día ``portal/src/datos/copa.json``: lo que de la Copa hace falta en todas las páginas (fechas, torneos, premios y
    el programa de los duelos en vivo). Si cambió, hay que volver a armar el portal.
"""
import os

from comun import parches
from comun.sitio import Sitio

from cambios import CARPETA, dato, sin_opciones

configura = sin_opciones

EN_EL_SITIO, LOS_DIBUJOS = 'tesoros/copa', 'img/duelo'
FUENTE, FUENTE_DE_LOS_DIBUJOS = os.path.join(CARPETA, 'recursos', 'copa'), os.path.join(CARPETA, 'recursos', 'img')
TABLA_DEL_PORTAL = 'herramientas/portal/src/datos/copa.json'
SOLO_PARA_PINTAR = ('mesa.svg',)          # de ese SVG sale el webp: al sitio va el webp
DE_CADA_QUIEN_EN_EL_PORTAL = ('clave', 'nombre', 'apodo', 'tierra', 'colores', 'porra')

_LOS_DIEZ = '''// Mitopía · la Copa del Gran Árbol: quiénes son Los Diez.
// Lo arma herramientas/copa/aplica.py (paso «modulos») con herramientas/copa/datos/combatientes.json: se cambia allá.
(function (tesoros) {
  'use strict';
  const DIEZ = %s;
  tesoros.diez = () => DIEZ;
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
'''


def los_diez() -> str:
    renglones = ',\n'.join('    ' + parches.json_compacto(uno) for uno in dato('combatientes'))
    return _LOS_DIEZ % ('[\n%s,\n  ]' % renglones)


def la_tabla_del_portal() -> str:
    tabla = {**dato('copa'), 'programa': dato('programa'), 'diez': [{parte: uno[parte] for parte in DE_CADA_QUIEN_EN_EL_PORTAL} for uno in dato('combatientes')]}
    return parches.json_legible(tabla)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.carpeta(EN_EL_SITIO)
    sitio.carpeta(LOS_DIBUJOS)
    archivos = {'%s/diez.js' % EN_EL_SITIO: los_diez(), TABLA_DEL_PORTAL: la_tabla_del_portal()}
    for nombre in sorted(os.listdir(FUENTE)):
        with open(os.path.join(FUENTE, nombre), encoding='utf-8') as fuente:
            archivos['%s/%s' % (EN_EL_SITIO, nombre)] = fuente.read()
    cambiados = [archivo for archivo, contenido in archivos.items() if sitio.escribe(archivo, contenido)]
    for nombre in sorted(os.listdir(FUENTE_DE_LOS_DIBUJOS)):
        if nombre in SOLO_PARA_PINTAR:
            continue
        with open(os.path.join(FUENTE_DE_LOS_DIBUJOS, nombre), 'rb') as dibujo:
            if sitio.escribe_bytes('%s/%s' % (LOS_DIBUJOS, nombre), dibujo.read()):
                cambiados.append('%s/%s' % (LOS_DIBUJOS, nombre))
    print('modulos: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
