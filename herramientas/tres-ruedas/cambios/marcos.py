"""Los marcos de las tres ruedas, sin restos de su hoja: lo blanco que quedó sobre el adorno y el pedazo de otro dibujo, abajo a la izquierda.

JROV dibujó las ruedas juntas en una hoja y ``../ruedas-regalo-cofre`` las separó. Aquí no se dibuja nada: el tramo manchado se cubre
con otro del mismo aro, en espejo o girado, y arriba se recorta el adorno por su contorno. ``datos/marcos.json`` dice, de cada marco:

  adorno   el contorno de lo que sobresale del aro, arriba: su mitad izquierda y el eje en que se repite
  tramo    entre qué grados se cubre (0 es arriba, como las manecillas) y de dónde sale: su «espejo» o los grados que «gira»
  orilla   el radio de la parte de abajo, cuando es menor, y entre qué grados se llega a él

Parte siempre de los marcos como estaban antes de la 35.1:

    git archive 85a4f880 img/ruedas | tar -x -C <carpeta>
    python3 -I aplica.py marcos --antes <carpeta>/img/ruedas
"""
import json
import os

import cv2
import numpy as np
from PIL import Image

from comun.sitio import Sitio

from cambios import CARPETA, dato

ANCHO, CALIDAD = 1200, 88                 # los de ruedas-regalo-cofre/exporta.py
ORILLA_SUAVE = 3.0                        # grados en que un tramo se funde con el de junto
MEDIDAS = os.path.join(CARPETA, '..', 'ruedas-regalo-cofre', 'ruedas.json')


def configura(argumentos) -> None:
    argumentos.add_argument('--antes', required=True, help='carpeta con los marcos de antes de la 35.1 (marco-<rueda>-2x.webp)')


class Marco:
    """Un marco a 1200 de ancho, con el centro y el radio de su aro."""

    def __init__(self, imagen: np.ndarray, medidas: dict):
        self.imagen = imagen.astype(np.float32)
        escala = ANCHO / medidas['w']
        self.cx, self.cy, self.radio, self.cara = (medidas[cual] * escala for cual in ('cx', 'cy', 'Ro', 'R'))
        alto, ancho = imagen.shape[:2]
        y, x = np.mgrid[0:alto, 0:ancho].astype(np.float32)
        self.dx, self.dy = x - self.cx, y - self.cy
        self.r = np.hypot(self.dx, self.dy)
        self.grados = np.degrees(np.arctan2(self.dx, -self.dy)) % 360

    def cubre(self, de: float, a: float, espejo: bool = False, gira: float = 0) -> None:
        """Cubre el aro entre ``de`` y ``a`` grados con su espejo o con el tramo que está ``gira`` grados más adelante."""
        if espejo:
            x, y = self.cx - self.dx, self.cy + self.dy
        else:
            vuelta = np.radians(gira)
            x = self.cx + self.dx * np.cos(vuelta) - self.dy * np.sin(vuelta)
            y = self.cy + self.dx * np.sin(vuelta) + self.dy * np.cos(vuelta)
        otro = cv2.remap(self.imagen, x.astype(np.float32), y.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT)
        cuanto = np.clip(np.minimum(self.grados - de, a - self.grados) / ORILLA_SUAVE, 0, 1) * (self.r > self.cara - 12)
        self.imagen += (otro - self.imagen) * cuanto[..., None]

    def recorta_la_orilla(self, abajo: float, desde: float, hasta: float) -> None:
        """El radio baja poco a poco hasta ``abajo``, de los dos lados, en vez de dar un escalón."""
        desde_arriba = np.minimum(self.grados, 360 - self.grados)
        avance = np.clip((desde_arriba - desde) / (hasta - desde), 0, 1)
        limite = self.radio + (abajo - self.radio) * avance * avance * (3 - 2 * avance)
        self.imagen[..., 3] *= np.where(avance > 0, np.clip(limite - self.r + 1, 0, 1), 1)

    def recorta_el_adorno(self, eje: float, silueta: list[list[float]]) -> None:
        """Arriba solo sobresale el adorno, con su contorno entero: sin el papel que lo rodeaba ni los hilos de los lados."""
        izquierda, abajo = silueta[0]
        mitad = [[izquierda, abajo + 20], *silueta]              # sigue por dentro del aro, para que ahí no se vea la orilla
        arriba = self.imagen[:int(abajo)]
        dentro = _rellena(np.array(mitad + [[2 * eje - x, y] for x, y in reversed(mitad)]), arriba.shape[:2])
        colores, alfa = arriba[..., :3], arriba[..., 3]
        huecos = (dentro > 0) & (alfa < 128)
        colores[:] = cv2.inpaint(colores.clip(0, 255).astype(np.uint8), huecos.astype(np.uint8), 3, cv2.INPAINT_TELEA)
        junto = np.abs(np.arange(ANCHO) - eje) < eje - izquierda + 6
        alfa[:, junto] = dentro[:, junto] * 255
        self.imagen[..., 3] *= (self.r <= self.radio + 1) | ((self.dy < 0) & junto)


def _rellena(contorno: np.ndarray, tamano: tuple[int, int], finura: int = 4) -> np.ndarray:
    """Cuánto de cada punto queda dentro del contorno, de 0 a 1: la orilla es suave y va un punto adentro, sin el filo del papel."""
    alto, ancho = tamano
    lienzo = np.zeros((alto * finura, ancho * finura), np.uint8)
    cv2.fillPoly(lienzo, [np.round(contorno * finura).astype(np.int32)], 255)
    lienzo = cv2.GaussianBlur(lienzo, (0, 0), 1.5 * finura).astype(np.float32) / 255
    return cv2.resize((lienzo - .7) * 3 + .5, (ancho, alto), interpolation=cv2.INTER_AREA).clip(0, 1)


def limpio(imagen: np.ndarray, medidas: dict, arreglo: dict) -> np.ndarray:
    marco = Marco(imagen, medidas)
    marco.cubre(**arreglo['tramo'])
    if 'orilla' in arreglo:
        marco.recorta_la_orilla(**arreglo['orilla'])
    marco.recorta_el_adorno(**arreglo['adorno'])
    return marco.imagen.clip(0, 255).round().astype(np.uint8)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    with open(MEDIDAS, encoding='utf-8') as archivo:
        medidas = json.load(archivo)
    for rueda, arreglo in dato('marcos').items():
        antes = Image.open(os.path.join(opciones.antes, 'marco-%s-2x.webp' % rueda)).convert('RGBA')
        grande = Image.fromarray(limpio(np.array(antes), medidas[rueda], arreglo))
        for imagen, apellido in ((grande, '-2x'), (grande.resize((ANCHO // 2, round(grande.height / 2)), Image.LANCZOS), '')):
            imagen.save(sitio.ruta('img/ruedas/marco-%s%s.webp' % (rueda, apellido)), 'WEBP', quality=CALIDAD, method=6)
        print('marcos: %s' % rueda)
