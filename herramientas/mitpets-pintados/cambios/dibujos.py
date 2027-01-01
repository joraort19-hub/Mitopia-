"""Los Mitpets que JROV pintó con un pincel: cada dibujo, limpio y a su medida, en el lugar del Mitpet de siempre.

``datos/dibujos.json`` dice de qué archivo suyo sale cada uno («<especie>-<pincel>»). Por cada dibujo:

 1. ``img/especies/pintados/<especie>-<pincel>.webp``, sin lo transparente de alrededor.
 2. Su caja en la tabla ``N24P`` de los cuatro motores: con ella el Mitpet sale así en todo el sitio cuando trae ese pincel.
 3. El pincel en la ficha de la especie, en la Enciclopedia.
"""
import io
import os
import re
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image

from comun import imagenes, parches
from comun.sitio import Sitio

from cambios import acomodo, dato, limpieza

CARPETA = 'img/especies/pintados'
MOTORES = ('motor/arte-w.js', 'motor/arte.html', 'motor/juegos.html', 'motor/motor.html')
TABLA = 'var N24P='
ALTO = 900                          # el mayor tamaño en que se ve un Mitpet es de unos 450 puntos: esto es el doble
_LUGAR = re.compile(r'N22\.(\w+)=\{i:\[([^\]]+)\]')       # las especies que llegaron después van en su propio renglón


def configura(argumentos) -> None:
    argumentos.add_argument('--jrov', required=True, help='la carpeta con los dibujos de JROV, como vienen de su computadora')
    argumentos.add_argument('--solo', nargs='+', metavar='ESPECIE-PINCEL', help='nada más estos')


def lugares_de_siempre(motor: str) -> dict[str, list[float]]:
    """La caja del dibujo de siempre de cada especie."""
    lugares = {especie: datos['i'] for especie, datos in parches.lee_tabla(motor, 'N22=').items()}
    for especie, caja in _LUGAR.findall(motor):
        lugares[especie] = [float(medida) for medida in caja.split(',')]
    return lugares


def _a_lo_alto(imagen: Image.Image, alto: int) -> Image.Image:
    return imagen.resize((round(imagen.width * alto / imagen.height), alto), Image.LANCZOS)


def _prepara(tarea: tuple[str, str, str, list[float]]) -> tuple[str, bytes, list, bool]:
    """(nombre, original, dibujo de siempre, su caja) → (nombre, archivo WebP, caja nueva, si se acomodó por sus rasgos)."""
    nombre, original, ruta_de_siempre, lugar = tarea
    limpio = Image.fromarray(limpieza.limpia(np.asarray(imagenes.abre(original, 'RGBA'))))
    de_siempre = _a_lo_alto(imagenes.abre(ruta_de_siempre, 'RGBA'), acomodo.ALTO)
    donde = acomodo.acomoda(np.asarray(_a_lo_alto(limpio, acomodo.ALTO)), np.asarray(de_siempre))
    orillas = limpio.getbbox()
    escala = acomodo.ALTO / limpio.height
    pintado = (orillas[0] * escala, orillas[1] * escala, (orillas[2] - orillas[0]) * escala, (orillas[3] - orillas[1]) * escala)
    recortado = limpio.crop(orillas)
    salida = io.BytesIO()
    _a_lo_alto(recortado, min(ALTO, recortado.height)).save(salida, 'WEBP', quality=imagenes.CALIDAD_WEBP, method=6)
    return nombre, salida.getvalue(), acomodo.caja(donde, pintado, de_siempre.width, lugar), donde.por_rasgos


def con_cajas(motor: str, cajas: dict[str, list]) -> str:
    """El motor con las cajas nuevas («<especie>|<pincel>») en su tabla, en orden."""
    def pon(tabla: dict) -> None:
        juntas = {**tabla, **cajas}
        tabla.clear()
        tabla.update(sorted(juntas.items()))
    return parches.cambia_tabla(motor, TABLA, pon)


def _sumados(los_de_hoy: str, nuevos: set[str]) -> str:
    return ','.join(sorted(nuevos | set(filter(None, los_de_hoy.split(',')))))


def con_pinceles(pagina: str, pinceles: dict[str, set[str]]) -> str:
    """La Enciclopedia con los pinceles nuevos de cada especie en su ficha."""
    for especie, nuevos in pinceles.items():
        ficha = re.compile(r'(<a class="mp245" id="%s"[^>]*? data-pint=")([^"]*)(")' % re.escape(especie))
        pagina, veces = ficha.subn(lambda hallada: hallada[1] + _sumados(hallada[2], nuevos) + hallada[3], pagina)
        if veces != 1:
            raise parches.ParcheNoAplica('la ficha de «%s» aparece %d veces y se esperaba 1' % (especie, veces))
    return pagina


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    lugares = lugares_de_siempre(sitio.lee(MOTORES[0]))
    dibujos = {nombre: archivo for nombre, archivo in dato('dibujos').items() if not opciones.solo or nombre in opciones.solo}
    tareas = []
    for nombre, archivo in dibujos.items():
        especie = nombre.split('-')[0]
        tareas.append((nombre, os.path.join(opciones.jrov, archivo), sitio.ruta('img/especies/%s.webp' % especie), lugares[especie]))
    cajas, pinceles, de_otra_pose, nuevos = {}, {}, [], 0
    with ProcessPoolExecutor() as equipo:
        for nombre, contenido, caja, por_rasgos in equipo.map(_prepara, tareas):
            especie, pincel = nombre.split('-')
            nuevos += sitio.escribe_bytes('%s/%s.webp' % (CARPETA, nombre), contenido)
            cajas['%s|%s' % (especie, pincel)] = caja
            pinceles.setdefault(especie, set()).add(pincel)
            if not por_rasgos:
                de_otra_pose.append(nombre)
    for motor in MOTORES:
        sitio.cambia(motor, lambda texto: con_cajas(texto, cajas))
    sitio.cambia('especies.html', lambda texto: con_pinceles(texto, pinceles))
    print('dibujos: %d, %d nuevos o cambiados; en otra pose, %d: %s' % (len(dibujos), nuevos, len(de_otra_pose), ', '.join(de_otra_pose)))
