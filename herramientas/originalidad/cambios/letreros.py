"""Los letreros pintados en los interiores del Centro: sale la palabra «Interior» y dos estrenan nombre.

En los veinte interiores más viejos el letrero decía «Banco - Interior». Se quita todo el renglón y se vuelve a poner el nombre, con sus mismas
letras, en medio del letrero. La Rama que Regala y la Poza de los Tintes no tenían esas letras: se escriben, ahí y en el cartel de quien atiende.

Las medidas (datos/letreros.json) son del tamaño más grande de cada ilustración. ``curva``: tres puntos donde se apoya el renglón entero.
``nombre``: de dónde a dónde va el nombre, si se conserva; ``dice``: lo que se escribe, si es nuevo. ``quita``: el segundo renglón, si lo hay.
Un letrero ya arreglado se reconoce porque su huella está en datos/huellas.json, y no se vuelve a guardar.

Los interiores se van a dibujar de nuevo, atendidos por Mitpets: están en el Word de ilustraciones desde cero.
"""
import io

import cv2
import numpy as np
from PIL import Image

from comun.sitio import Sitio

from cambios import dato, huellas, letra

TRAZO = 29                            # más ancho que cualquier trazo de la letra: al limpiar con esto, la letra desaparece
ARRIBA, ABAJO = 78, 22                # desde el apoyo: lo que sube una mayúscula con acento y lo que baja una «g»
ORILLA = 14                           # lo que se limpia a los lados
ALREDEDOR = 11                        # la letra tiene un borde suave: se limpia con todo y él
TINTA = 75                            # desde qué diferencia con el fondo es letra y no veta de la madera
CALIDAD = {'webp': {'quality': 88, 'method': 6}, 'avif': {'quality': 66, 'speed': 5}}


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _banda(forma: tuple[int, int], curva: np.poly1d, desde: float, hasta: float, alto: tuple[int, int]) -> np.ndarray:
    renglones, columnas = np.mgrid[:forma[0], :forma[1]]
    apoyo = curva(columnas)
    return (columnas > desde) & (columnas < hasta) & (renglones > apoyo - alto[0]) & (renglones < apoyo + alto[1])


def _solo_letras(tinta: np.ndarray, banda: np.ndarray) -> np.ndarray:
    """Las letras que están enteras en la banda, con lo que las rodea. Una argolla o una veta que se asoma desde afuera se queda."""
    _, pedazos = cv2.connectedComponents(tinta.astype(np.uint8), connectivity=4)
    enteras = tinta & ~np.isin(pedazos, np.unique(pedazos[tinta & ~banda]))
    return letra.ensancha(enteras, ALREDEDOR) & banda


def _al_centro(capa: Image.Image, curva: np.poly1d, de: float, a: float) -> Image.Image:
    """Corre un pedazo del renglón a lo largo de su curva, que es casi un arco: girar alrededor de su centro lo deja bien apoyado."""
    apertura = curva.coeffs[0] if curva.order == 2 else 0
    if abs(apertura) < 1e-6:
        return capa.transform(capa.size, Image.AFFINE, (1, 0, de - a, 0, 1, 0), Image.BICUBIC)
    radio, medio = 1 / (2 * apertura), -curva.coeffs[1] / (2 * apertura)
    return capa.rotate(-np.degrees(np.arcsin((a - de) / radio)), Image.BICUBIC, center=(medio, curva(medio) + radio))


def arregla(imagen: Image.Image, letrero: dict) -> Image.Image:
    """La ilustración con el nombre solo, en medio de su letrero."""
    curva = letra.curva_por(letrero['curva'])
    desde, hasta = letrero['curva'][0][0], letrero['curva'][-1][0]
    alto = tuple(letrero.get('alto', (ARRIBA, ABAJO)))
    abajo = int(max(y for _, y in letrero['curva']) + letrero.get('segundo', 0) + 60)
    x0, x1 = int(desde - 60), int(hasta + 60)
    zona = np.asarray(imagen.crop((x0, 0, x1, abajo))).astype(float)
    aqui = np.poly1d(np.polyfit([x - x0 for x, _ in letrero['curva']], [y for _, y in letrero['curva']], 2))
    tinta = letra.contraste(zona, letrero.get('trazo', TRAZO), letrero.get('claras', False)) > TINTA
    renglon = _solo_letras(tinta, _banda(tinta.shape, aqui, desde - x0 - ORILLA, hasta - x0 + ORILLA, alto))
    hueco = renglon.copy()
    if 'segundo' in letrero:
        hueco |= _solo_letras(tinta, _banda(tinta.shape, aqui + letrero['segundo'], desde - x0 - ORILLA, hasta - x0 + ORILLA, alto))
    fondo = zona.copy()
    letra.rellena(fondo, hueco)
    nueva = Image.fromarray(fondo.round().astype(np.uint8))
    centro = (desde + hasta) / 2 - x0
    if 'dice' in letrero:
        letra.escribe(nueva, letrero['dice'], letrero['letra'], letrero['tinta'], letrero['ancho'], aqui, centro)
    else:
        principio, fin = (x - x0 for x in letrero['nombre'])
        columnas = np.arange(tinta.shape[1])
        suyas = renglon & (columnas > principio - 5) & (columnas < fin + 5)
        # Las letras viajan con lo que las rodea ya transparente: su color, y qué tanto se separa del fondo.
        fuerza = np.clip(np.abs(zona - fondo).max(axis=2) / 40, 0, 1) * suyas
        capa = np.dstack([zona, fuerza * 255]).round().astype(np.uint8)
        corrida = _al_centro(Image.fromarray(capa, 'RGBA'), aqui, (principio + fin) / 2, centro)
        baja = letrero.get('segundo', 0) // 2
        nueva.paste(corrida, (0, baja), corrida)
    resultado = imagen.copy()
    resultado.paste(nueva, (x0, 0))
    return resultado


def ejecuta(opciones) -> None:
    sitio, hechas = Sitio(opciones.sitio), huellas.lee()
    arreglados = []
    for dibujo, letrero in dato('letreros').items():
        medidas = sorted({int(archivo.rsplit('-', 1)[1].split('.')[0]) for archivo in sitio.archivos('img/%s-*.avif' % dibujo)})
        grande = 'img/%s-%d.webp' % (dibujo, medidas[-1])
        if hechas.get(grande) == huellas.de(sitio, grande):
            continue
        with Image.open(sitio.ruta(grande)) as abierta:
            nueva = arregla(abierta.convert('RGB'), letrero)
        for medida in medidas:
            for formato, calidad in CALIDAD.items():
                relativa = 'img/%s-%d.%s' % (dibujo, medida, formato)
                with Image.open(sitio.ruta(relativa)) as antes:
                    tamano = antes.size
                salida = io.BytesIO()
                (nueva if tamano == nueva.size else nueva.resize(tamano, Image.LANCZOS)).save(salida, formato.upper(), **calidad)
                sitio.escribe_bytes(relativa, salida.getvalue())
        hechas[grande] = huellas.de(sitio, grande)
        arreglados.append(dibujo)
    huellas.guarda(hechas)
    print('letreros: %s' % (', '.join(arreglados) or 'todo estaba al día'))
