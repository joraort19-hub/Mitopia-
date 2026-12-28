"""Los módulos de las pociones: la carpeta ``tesoros/pociones/`` del sitio.

 1. Copia ``recursos/pociones/`` tal cual: un archivo por asunto y su hoja de estilos. Cada página pide solo los suyos (la
    lista está en ``portal/src/tesoros/tesoros.js``).
 2. Arma ``libro.js`` con las recetas, los acertijos y los cuentos de ``datos/``.
 3. Deja al día ``portal/src/datos/pociones.json``: lo que de cada poción hace falta en todas las páginas. Si cambió, hay que
    volver a armar el portal.
"""
import json
import os
import re

from comun import parches
from comun.sitio import Sitio

from cambios import CARPETA, dato, sin_opciones

configura = sin_opciones

EN_EL_SITIO = 'tesoros/pociones'
FUENTE = os.path.join(CARPETA, 'recursos', 'pociones')
TABLA_DEL_PORTAL = 'herramientas/portal/src/datos/pociones.json'
EN_TODAS_PARTES = ('nombre', 'clase', 'dura', 'pide', 'aqui', 'hace', 'colores')
SOLO_EN_EL_LIBRO = ('id', 'nombre', 'clase', 'tierra', 'fruto', 'familia', 'reliquia', 'pociones', 'acertijo', 'queja', 'hace', 'porque', 'colores')

_LIBRO = '''// Mitopía · pociones: las recetas, los acertijos y los cuentos.
// Lo arma herramientas/pociones/aplica.py (paso «modulos») con lo que hay en herramientas/pociones/datos/: se cambia allá.
(function (tesoros) {
  'use strict';
  const RECETAS = %s;
  const CUENTOS = %s;
  tesoros.libro = () => ({ RECETAS, CUENTOS });
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
'''


def el_libro() -> str:
    con_gala = {pocion for pocion, numeros in dato('dibujos')['de_jrov'].items() if 'gala' in numeros}
    recetas = [{**{parte: pocion[parte] for parte in SOLO_EN_EL_LIBRO if pocion.get(parte)}, **({'gala': 1} if pocion['id'] in con_gala else {})}
               for pocion in dato('pociones')]
    return _LIBRO % (parches.json_compacto(recetas), parches.json_compacto(dato('cuentos')))


def la_tabla_del_portal() -> str:
    tabla = {pocion['id']: {parte: pocion[parte] for parte in EN_TODAS_PARTES} for pocion in dato('pociones')}
    texto = json.dumps(tabla, ensure_ascii=False, indent=2)
    return re.sub(r'\[\s+([^\]]+?)\s+\]', lambda lista: '[%s]' % re.sub(r'\s+', ' ', lista.group(1)), texto) + '\n'


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.carpeta(EN_EL_SITIO)
    archivos = {'%s/libro.js' % EN_EL_SITIO: el_libro(), TABLA_DEL_PORTAL: la_tabla_del_portal()}
    for nombre in sorted(os.listdir(FUENTE)):
        with open(os.path.join(FUENTE, nombre), encoding='utf-8') as fuente:
            archivos['%s/%s' % (EN_EL_SITIO, nombre)] = fuente.read()
    cambiados = [archivo for archivo, contenido in archivos.items() if sitio.escribe(archivo, contenido)]
    print('modulos: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
