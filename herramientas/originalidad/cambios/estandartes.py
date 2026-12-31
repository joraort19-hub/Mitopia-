"""El lema, en los estandartes que traían pintado otro: «Un mundo de criaturas digitales».

Borra ese renglón y escribe el lema con la misma curva de su listón (datos/estandartes.json, medida en un estandarte de 2640 de ancho).

Es un arreglo mientras JROV dibuja el estandarte nuevo, con Mitpets que sí existen: está en el Word de ilustraciones desde cero.
Un estandarte ya rotulado no se vuelve a guardar: se reconoce porque su renglón está en datos/huellas.json.
"""
import io

import numpy as np
from PIL import Image

from comun.sitio import Sitio

from cambios import dato, huellas, letra

ANCHO, CENTRO = 2640, 1320            # las medidas de datos/estandartes.json
TRAZO = 15                            # más ancho que cualquier trazo de la letra: al cerrar la imagen con esto, la letra desaparece
MARGEN = 8                            # lo que se limpia a los lados del renglón
CALIDAD = 88


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _borra(puntos: np.ndarray, curva: np.poly1d, desde: float, hasta: float, alto: tuple[float, float], lisa: bool) -> None:
    """Quita el renglón: cada punto de letra toma el color del listón que tiene alrededor."""
    columnas = np.arange(int(desde - MARGEN), int(hasta + MARGEN))
    apoyo = curva(columnas)
    y0, y1 = int(apoyo.min() - alto[0] - 30), min(int(apoyo.max() + alto[1] + 12), puntos.shape[0])
    zona = puntos[y0:y1, columnas[0]:columnas[-1] + 1, :3].astype(float)
    renglones = np.arange(y0, y1)[:, None]
    hueco = (renglones > apoyo - alto[0]) & (renglones < apoyo + alto[1])
    if not lisa:
        es_letra, limpia = letra.donde_hay_letra(zona, TRAZO)
        hueco &= es_letra
        zona[hueco] = limpia[hueco]
    letra.difumina(zona, hueco, 1500 if lisa else 250)
    puntos[y0:y1, columnas[0]:columnas[-1] + 1, :3] = zona.round().astype(np.uint8)


def rotula(imagen: Image.Image, estilo: dict, lema: str) -> Image.Image:
    """El estandarte con el lema en lugar de lo que decía."""
    escala, centro = imagen.width / ANCHO, imagen.width / 2
    apoyos = [[(x - CENTRO) * escala + centro, y * escala] for x, y in estilo['curva']]      # en las medidas de esta copia
    curva, puntos = letra.curva_por(apoyos), np.asarray(imagen).copy()
    _borra(puntos, curva, apoyos[0][0], apoyos[-1][0], tuple(medida * escala for medida in estilo['alto']), estilo.get('lisa', False))
    nueva = Image.fromarray(puntos, 'RGBA')
    letra.escribe(nueva, lema, estilo['letra'], estilo['tinta'], estilo['ancho'] * escala, curva, centro, estilo.get('contorno'))
    return nueva


def ejecuta(opciones) -> None:
    sitio, lema, hechas = Sitio(opciones.sitio), dato('identidad')['lema'], huellas.lee()
    rotulados = []
    for tema, estilo in dato('estandartes').items():
        relativa = 'img/pieles/%s-1320.webp' % tema
        if hechas.get(relativa) == huellas.de(sitio, relativa):
            continue
        with Image.open(sitio.ruta(relativa)) as abierta:
            nueva, salida = rotula(abierta.convert('RGBA'), estilo, lema), io.BytesIO()
        nueva.save(salida, 'WEBP', quality=CALIDAD, method=6)
        sitio.escribe_bytes(relativa, salida.getvalue())
        hechas[relativa] = huellas.de(sitio, relativa)
        rotulados.append(relativa)
    huellas.guarda(hechas)
    print('estandartes: %s' % (', '.join(rotulados) or 'todo estaba al día'))
